"""Niptara FastAPI backend — credit-guarded Sarvam AI pipeline + instant cached presets."""

import asyncio
import hashlib
import io
import json
import re
import time
from collections import defaultdict
from typing import Any

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from pypdf import PdfReader

from fixtures import SAMPLE_MAP, SAMPLES
from sarvam_client import (
    LANG_CONFIG,
    answer_followup_105b,
    decode_with_105b,
    parse_document_ai,
    synthesize_bulbul_v4_pro,
    transcribe_saaras,
    translate_mayura,
    triage_with_prism,
)

app = FastAPI(title="Niptara API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Guardrails: 5 live uploads per IP per hour
MAX_FILES = 5
MAX_FILE_BYTES = 4 * 1024 * 1024  # Safe ceiling under Vercel's 4.5 MB serverless body limit
ALLOWED_TYPES = {"application/pdf", "image/jpeg", "image/png"}
_rate_buckets: dict[str, list[float]] = defaultdict(list)

# In-memory cache so repeat Mayura/TTS clicks cost 0 credits
_translate_cache: dict[tuple[str, str], dict[str, Any]] = {}
_audio_cache: dict[tuple[str, str, str], dict[str, Any]] = {}


def _has_valid_magic(raw: bytes, ctype: str) -> bool:
    if ctype == "application/pdf":
        return raw.startswith(b"%PDF-")
    if ctype == "image/jpeg":
        return len(raw) >= 3 and raw[:3] == b"\xff\xd8\xff"
    if ctype == "image/png":
        return len(raw) >= 8 and raw[:8] == b"\x89PNG\r\n\x1a\n"
    return False


def _get_client_ip(request: Request) -> str:
    xff = request.headers.get("x-forwarded-for", "")
    if xff:
        first = xff.split(",")[0].strip()
        if first:
            return first
    return request.client.host if request.client else "local"


def _safe_float(value: Any, default: float = 0.0) -> float:
    try:
        return float(value) if value is not None else default
    except (TypeError, ValueError):
        return default


def _should_block_non_notice(prism: dict[str, Any] | None) -> bool:
    """High-confidence non-notice guard (null-safe; never blocks high-action notices)."""
    if not isinstance(prism, dict):
        return False
    not_notice_score = _safe_float(prism.get("not_a_notice"), 0.0)
    fin_risk = _safe_float(prism.get("financial_risk"), 0.0)
    action_req = _safe_float(prism.get("action_required"), 0.0)
    return (
        (not_notice_score >= 0.92 and fin_risk < 0.30 and action_req < 0.50)
        or (not_notice_score >= 0.85 and fin_risk < 0.30 and action_req < 0.35)
    )


def _check_rate_limit(ip: str) -> None:
    now = time.time()
    recent = [t for t in _rate_buckets[ip] if now - t < 3600]
    if len(recent) >= 5:
        raise HTTPException(
            status_code=429,
            detail={
                "code": "rate_limit",
                "title": "Hourly upload limit reached",
                "body": "You can try again shortly, or explore any of the 4 instant sample notices below.",
            },
        )
    recent.append(now)
    _rate_buckets[ip] = recent


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "niptara-backend"}


@app.get("/api/samples")
def list_samples() -> list[dict[str, Any]]:
    return SAMPLES


@app.get("/api/samples/{sample_id}")
def get_sample(sample_id: str) -> dict[str, Any]:
    s = SAMPLE_MAP.get(sample_id)
    if not s:
        raise HTTPException(
            status_code=404,
            detail={
                "code": "not_found",
                "title": "Sample not found",
                "body": "That sample notice isn't available.",
            },
        )
    return s


def _verify_highlight(quote: str, full_text: str) -> str:
    """Only keep highlight_text if it actually exists in the extracted document."""
    q = " ".join((quote or "").split())
    if len(q) < 8:
        return ""
    hay = " ".join((full_text or "").split()).lower()
    if q.lower() in hay:
        return quote.strip()
    return ""


_SCAM_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    (
        "Asks for an OTP, PIN, or CVV",
        re.compile(r"\b(share|send|enter|confirm|verify|tell|provide)\b.{0,35}\b(otp|one[- ]time password|upi pin|atm pin|cvv|mpin|password)\b", re.I),
    ),
    (
        "Requests urgent payment to a personal account or UPI ID",
        re.compile(r"\b(personal account|personal upi|google pay|phonepe|paytm)\b.{0,45}\b(urgent|immediately|today|within \d+ hour|pay|transfer|send)\b|\b(pay|transfer|send)\b.{0,45}\b(personal account|personal upi|gift card|crypto)\b", re.I),
    ),
    (
        "Threatens immediate arrest, SIM block, or disconnection",
        re.compile(r"\b(digital arrest|warrant issued|arrest warrant|sim (?:will be )?block|connection (?:will be )?(?:cut|disconnected) (?:tonight|today|in \d+ hour)|police action within \d+)\b", re.I),
    ),
    (
        "Contains a suspicious shortened link or APK download",
        re.compile(r"(bit\.ly/|tinyurl\.com/|rb\.gy/|t\.ly/|\.apk\b)", re.I),
    ),
    (
        "Pushes an urgent KYC update or unexpected prize link",
        re.compile(r"\b(kyc (?:will expire|suspended|blocked)|won a (?:prize|lottery|jackpot)|claim your reward)\b", re.I),
    ),
]


def _detect_scam_signals(full_text: str) -> list[str]:
    """Deterministic scam / fake-notice check (zero extra API credits)."""
    text = " ".join((full_text or "").split())
    if not text:
        return []
    flags: list[str] = []
    for label, pattern in _SCAM_PATTERNS:
        if pattern.search(text):
            flags.append(label)
    return flags


_AMOUNT_RE = re.compile(r"(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)", re.I)
_REF_ID_RE = re.compile(r"\b[A-Z]{2,6}[-/]\d{2,6}(?:[-/]\d{2,8})+\b", re.I)


def _normalize_amount_num(raw: str) -> str:
    cleaned = (raw or "").replace(",", "").strip()
    if not cleaned:
        return ""
    if "." in cleaned:
        cleaned = cleaned.rstrip("0").rstrip(".")
    return cleaned


def _extract_reply_facts(text: str) -> list[tuple[str, str]]:
    """Return (display_value, normalized_key) for amounts and reference IDs in text."""
    seen: set[str] = set()
    facts: list[tuple[str, str]] = []
    for m in _AMOUNT_RE.finditer(text or ""):
        norm_num = _normalize_amount_num(m.group(1))
        if norm_num and norm_num != "0":
            key = f"amt:{norm_num}"
            if key not in seen:
                seen.add(key)
                facts.append((m.group(0).strip(), key))
    for m in _REF_ID_RE.finditer(text or ""):
        val = m.group(0).strip()
        key = f"id:{val.upper()}"
        if key not in seen:
            seen.add(key)
            facts.append((val, key))
    return facts


def _verify_reply_facts(replies: dict[str, str] | Any, source_text: str) -> dict[str, dict[str, Any]]:
    """Verify every rupee amount and reference ID in generated replies against the extracted text."""
    safe_replies = replies if isinstance(replies, dict) else {}
    src_upper = (source_text or "").upper()
    src_amounts = {
        norm
        for m in _AMOUNT_RE.finditer(source_text or "")
        if (norm := _normalize_amount_num(m.group(1)))
    }
    out: dict[str, dict[str, Any]] = {}
    for tone in ("polite", "firm", "whatsapp"):
        raw_draft = safe_replies.get(tone, "")
        draft = raw_draft if isinstance(raw_draft, str) else ""
        facts = _extract_reply_facts(draft)
        unverified: list[str] = []
        for display, key in facts:
            if key.startswith("amt:"):
                num = key[4:]
                if num not in src_amounts:
                    unverified.append(display)
            elif key.startswith("id:"):
                rid = key[3:]
                if rid not in src_upper:
                    unverified.append(display)
        out[tone] = {
            "checked": len(facts),
            "matched": len(facts) - len(unverified),
            "unverified": unverified,
        }
    return out


@app.post("/api/analyze")
async def analyze(request: Request, files: list[UploadFile] = File(...)) -> dict[str, Any]:
    if not files:
        raise HTTPException(status_code=400, detail={"code": "no_file", "title": "No file selected", "body": "Drop a PDF or up to 5 photos."})
    if len(files) > MAX_FILES:
        raise HTTPException(status_code=400, detail={"code": "too_many_pages", "title": "Too many pages", "body": "Niptara handles up to 5 pages right now. Upload just the main notice or bill page."})

    has_pdf = any(f.content_type == "application/pdf" for f in files)
    if has_pdf and len(files) > 1:
        raise HTTPException(status_code=400, detail={"code": "mixed_types", "title": "Pick PDF or photos", "body": "Upload either one PDF (up to 5 pages) or up to 5 photos of the same document."})

    buffered: list[tuple[bytes, str, str]] = []
    md_parts: list[str] = []
    first_name = files[0].filename or "document"
    page_count = len(files)

    for uf in files:
        ctype = uf.content_type or ""
        if ctype not in ALLOWED_TYPES:
            raise HTTPException(status_code=400, detail={"code": "unsupported", "title": "Unsupported file type", "body": "Please upload a PDF, JPG, or PNG file."})
        raw = await uf.read()
        if len(raw) > MAX_FILE_BYTES:
            raise HTTPException(
                status_code=413,
                detail={
                    "code": "too_large",
                    "title": "File is too large",
                    "body": "Keep each file under 4 MB (or upload a clear phone photo — we compress photos automatically).",
                },
            )
        if not _has_valid_magic(raw, ctype):
            raise HTTPException(
                status_code=400,
                detail={
                    "code": "parse_failed",
                    "title": "Couldn't read that file",
                    "body": "This file looks corrupted or renamed. Try uploading the original PDF or a fresh photo.",
                },
            )

        if ctype == "application/pdf":
            try:
                pages = len(PdfReader(io.BytesIO(raw)).pages)
            except Exception:
                pages = 1
            if pages > MAX_FILES:
                raise HTTPException(status_code=400, detail={"code": "too_many_pages", "title": "Too many pages", "body": "Niptara handles up to 5 pages right now. Upload just the main notice or bill page."})
            page_count = pages
        buffered.append((raw, uf.filename or "page", ctype))

    _check_rate_limit(_get_client_ip(request))

    for raw, fname, ctype in buffered:
        try:
            parsed = await parse_document_ai(raw, fname, ctype)
        except TimeoutError:
            raise HTTPException(status_code=504, detail={"code": "timeout", "title": "Taking longer than usual", "body": "Your document didn't finish decoding in time. Please try again."})
        except Exception as e:
            raise HTTPException(status_code=502, detail={"code": "parse_failed", "title": "Couldn't read that clearly", "body": f"Try taking the photo on a flat surface in good light. ({e})"})
        md_parts.append(parsed)

    combined_md = "\n\n---\n\n".join(md_parts).strip()
    page_texts = [part.strip() for chunk in md_parts for part in chunk.split("\n\n---\n\n") if part.strip()]
    if page_texts:
        page_count = max(page_count, len(page_texts))
    if len(combined_md) < 25:
        raise HTTPException(status_code=422, detail={"code": "unreadable", "title": "Couldn't read that clearly", "body": "Try taking the photo on a flat surface in good light, cropped close to the text."})

    prism = await triage_with_prism(combined_md)
    if _should_block_non_notice(prism):
        raise HTTPException(
            status_code=422,
            detail={
                "code": "not_a_notice",
                "title": "This doesn't look like a notice or bill",
                "body": "Niptara works best on bills, bank or insurance letters, rent notices, and circulars.",
            },
        )
    decoded = await decode_with_105b(combined_md, prism)

    return _build_verdict_payload(first_name, page_count, combined_md, page_texts, prism, decoded)


def _build_verdict_payload(
    first_name: str,
    page_count: int,
    combined_md: str,
    page_texts: list[str],
    prism: dict[str, Any] | None,
    decoded: dict[str, Any] | None,
) -> dict[str, Any]:
    prism = prism if isinstance(prism, dict) else {}
    decoded = decoded if isinstance(decoded, dict) else {}
    doc_hash = hashlib.sha256(combined_md.encode("utf-8")).hexdigest()[:12]
    scam_flags = _detect_scam_signals(combined_md)
    mode = prism.get("recommended_mode") or "dispute_reply"
    action_prob = _safe_float(prism.get("action_required"), 0.5)
    risk_prob = _safe_float(prism.get("financial_risk"), 0.5)
    pct = int(round(max(risk_prob, action_prob) * 100))
    if len(scam_flags) >= 2:
        stamp_label, stamp_tone = f"Scam alert · {max(pct, 90)}%", "dispute"
    elif mode == "read_and_ignore" or (action_prob < 0.35 and risk_prob < 0.35):
        mode = "read_and_ignore"
        stamp_label, stamp_tone = f"FYI only · {max(70, 100 - pct)}%", "settled"
    elif mode == "dispute_reply":
        stamp_label, stamp_tone = f"Dispute this · {pct}%", "dispute"
    else:
        stamp_label, stamp_tone = f"Action needed · {pct}%", "action"

    urgency_pip = min(5, max(1, int(round(_safe_float(prism.get("urgency"), 2.0) + 1))))

    raw_replies = decoded.get("replies")
    if isinstance(raw_replies, dict):
        replies = {
            "polite": str(raw_replies.get("polite") or ""),
            "firm": str(raw_replies.get("firm") or ""),
            "whatsapp": str(raw_replies.get("whatsapp") or ""),
        }
    else:
        replies = {"polite": "", "firm": "", "whatsapp": ""}

    return {
        "id": f"live-{doc_hash}",
        "filename": first_name,
        "page_count": page_count,
        "verdict": {
            "stamp_label": stamp_label,
            "stamp_tone": stamp_tone,
            "recommended_mode": mode,
            "urgency": urgency_pip,
            "due": decoded.get("due", "No deadline"),
            "category": decoded.get("category", prism.get("category", "Notice")),
            "headline": decoded.get("headline", "Here is what this document actually asks for."),
            "extracted_markdown": combined_md,
            "pages": page_texts,
            "highlight_text": _verify_highlight(decoded.get("highlight_text", ""), combined_md),
            "summary": decoded.get("summary", []),
            "checklist": decoded.get("checklist", []),
            "escalation": decoded.get("escalation", ""),
            "replies": replies,
            "scam_flags": scam_flags,
            "reply_fact_check": _verify_reply_facts(replies, combined_md),
            "parents_en": decoded.get("parents_en", {}),
            "prism_raw": prism,
        },
    }


@app.post("/api/analyze/stream")
async def analyze_stream(request: Request, files: list[UploadFile] = File(...)) -> StreamingResponse:
    """SSE streaming variant of /api/analyze so S2 shows real backend stage progress."""
    def _sse(obj: dict[str, Any]) -> str:
        return f"data: {json.dumps(obj, ensure_ascii=False)}\n\n"

    if not files:
        raise HTTPException(status_code=400, detail={"code": "no_file", "title": "No file selected", "body": "Drop a PDF or up to 5 photos."})
    if len(files) > MAX_FILES:
        raise HTTPException(status_code=400, detail={"code": "too_many_pages", "title": "Too many pages", "body": "Niptara handles up to 5 pages right now. Upload just the main notice or bill page."})
    has_pdf = any(f.content_type == "application/pdf" for f in files)
    if has_pdf and len(files) > 1:
        raise HTTPException(status_code=400, detail={"code": "mixed_types", "title": "Pick PDF or photos", "body": "Upload either one PDF (up to 5 pages) or up to 5 photos of the same document."})

    buffered: list[tuple[bytes, str, str]] = []
    page_count = len(files)
    first_name = files[0].filename or "document"
    for uf in files:
        ctype = uf.content_type or ""
        if ctype not in ALLOWED_TYPES:
            raise HTTPException(status_code=400, detail={"code": "unsupported", "title": "Unsupported file type", "body": "Please upload a PDF, JPG, or PNG file."})
        raw = await uf.read()
        if len(raw) > MAX_FILE_BYTES:
            raise HTTPException(status_code=413, detail={"code": "too_large", "title": "File is too large", "body": "Keep each file under 4 MB (or upload a clear phone photo — we compress photos automatically)."})
        if not _has_valid_magic(raw, ctype):
            raise HTTPException(status_code=400, detail={"code": "parse_failed", "title": "Couldn't read that file", "body": "This file looks corrupted or renamed. Try uploading the original PDF or a fresh photo."})
        if ctype == "application/pdf":
            try:
                pages = len(PdfReader(io.BytesIO(raw)).pages)
            except Exception:
                pages = 1
            if pages > MAX_FILES:
                raise HTTPException(status_code=400, detail={"code": "too_many_pages", "title": "Too many pages", "body": "Niptara handles up to 5 pages right now. Upload just the main notice or bill page."})
            page_count = pages
        buffered.append((raw, uf.filename or "page", ctype))

    _check_rate_limit(_get_client_ip(request))

    async def event_gen():
        nonlocal page_count
        try:
            yield _sse({"stage": "parse"})
            md_parts: list[str] = []
            for raw, fname, ctype in buffered:
                md_parts.append(await parse_document_ai(raw, fname, ctype))

            combined_md = "\n\n---\n\n".join(md_parts).strip()
            page_texts = [p.strip() for chunk in md_parts for p in chunk.split("\n\n---\n\n") if p.strip()]
            if page_texts:
                page_count = max(page_count, len(page_texts))
            if len(combined_md) < 25:
                yield _sse({"stage": "error", "detail": {"code": "unreadable", "title": "Couldn't read that clearly", "body": "Try taking the photo on a flat surface in good light, cropped close to the text."}})
                return

            yield _sse({"stage": "prism"})
            prism = await triage_with_prism(combined_md)

            # High-confidence non-notice guard (saves a wasted 105B call while keeping weird real docs safe)
            if _should_block_non_notice(prism):
                yield _sse(
                    {
                        "stage": "error",
                        "detail": {
                            "code": "not_a_notice",
                            "title": "This doesn't look like a notice or bill",
                            "body": "Niptara works best on bills, bank or insurance letters, rent notices, and circulars.",
                        },
                    }
                )
                return

            yield _sse({"stage": "decode"})
            decoded = await decode_with_105b(combined_md, prism)

            result = _build_verdict_payload(first_name, page_count, combined_md, page_texts, prism, decoded)
            yield _sse({"stage": "done", "data": result})
        except TimeoutError:
            yield _sse({"stage": "error", "detail": {"code": "timeout", "title": "Taking longer than usual", "body": "Your document didn't finish decoding in time. Please try again."}})
        except Exception as e:
            yield _sse({"stage": "error", "detail": {"code": "parse_failed", "title": "Couldn't read that clearly", "body": f"Try taking the photo on a flat surface in good light. ({e})"}})

    return StreamingResponse(
        event_gen(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


class ParentsRequest(BaseModel):
    doc_id: str
    language_code: str = "hi-IN"
    status_pill: str
    what_it_is: str
    next_steps: list[str]
    voice_script: str = ""


@app.post("/api/parents/translate")
async def parents_translate(req: ParentsRequest) -> dict[str, Any]:
    cache_key = (req.doc_id, req.language_code)
    if cache_key in _translate_cache:
        return {**_translate_cache[cache_key], "cached": True}

    sample = SAMPLE_MAP.get(req.doc_id)
    if sample and req.language_code == "hi-IN" and sample["verdict"].get("parents_hi"):
        hi = sample["verdict"]["parents_hi"]
        _translate_cache[cache_key] = hi
        return {**hi, "cached": True}

    if req.language_code not in LANG_CONFIG:
        raise HTTPException(
            status_code=400,
            detail={
                "code": "unsupported_language",
                "title": "Unsupported language",
                "body": "Please choose one of the supported Indian languages.",
            },
        )

    script_src = req.voice_script or f"{req.what_it_is} {' '.join(req.next_steps[:2])}"
    steps_src = req.next_steps[:2]
    translated = await asyncio.gather(
        translate_mayura(req.status_pill, req.language_code),
        translate_mayura(req.what_it_is, req.language_code),
        translate_mayura(script_src, req.language_code),
        *(translate_mayura(s, req.language_code) for s in steps_src),
    )
    status_t, what_t, script_t = translated[0], translated[1], translated[2]
    steps_t = list(translated[3:])

    result = {
        "status_pill": status_t,
        "what_it_is": what_t,
        "next_steps": steps_t,
        "voice_script": script_t,
    }
    _translate_cache[cache_key] = result
    return {**result, "cached": False}


class AudioRequest(BaseModel):
    doc_id: str
    language_code: str = "hi-IN"
    text: str


@app.post("/api/parents/audio")
async def parents_audio(req: AudioRequest) -> dict[str, Any]:
    text_hash = hashlib.sha256(req.text.encode("utf-8")).hexdigest()[:10]
    cache_key = (req.doc_id, req.language_code, text_hash)
    if cache_key in _audio_cache:
        return {**_audio_cache[cache_key], "cached": True}

    try:
        res = await synthesize_bulbul_v4_pro(req.text, req.language_code)
    except Exception as e:
        print(f"[parents_audio] error: {e}")
        raise HTTPException(
            status_code=502,
            detail={"code": "audio_failed", "title": "Couldn't load voice note", "body": "Your summary is safe. Please try again in a moment."},
        )
    _audio_cache[cache_key] = res
    return {**res, "cached": False}


@app.post("/api/parents/ask")
async def parents_ask(
    audio: UploadFile = File(...),
    language_code: str = Form("hi-IN"),
    doc_context: str = Form(""),
) -> dict[str, Any]:
    """Accept a short spoken question, transcribe with Saaras v3, and answer calmly with 105B."""
    if language_code not in LANG_CONFIG:
        language_code = "hi-IN"
    raw = await audio.read()
    if not raw:
        raise HTTPException(status_code=400, detail={"code": "empty_audio", "title": "No audio recorded", "body": "Hold the mic and ask a short question."})
    if len(raw) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail={"code": "audio_too_large", "title": "Recording is too long", "body": "Keep voice questions under 15 seconds."})

    raw_ct = (audio.content_type or "audio/webm").split(";")[0].strip().lower()
    if raw_ct in ("audio/x-m4a", "audio/m4a"):
        raw_ct = "audio/mp4"

    try:
        transcript = await transcribe_saaras(
            raw,
            filename=audio.filename or "question.webm",
            content_type=raw_ct,
            language_code=language_code,
        )
    except Exception as e:
        print(f"[parents_ask:stt] error ({raw_ct}): {e}")
        raise HTTPException(status_code=502, detail={"code": "stt_failed", "title": "Couldn't hear that clearly", "body": "Try speaking closer to the mic for 2–3 seconds."})

    if not transcript:
        raise HTTPException(status_code=422, detail={"code": "no_speech", "title": "Didn't catch any words", "body": "Tap Try again and speak a short question."})

    try:
        answer = await answer_followup_105b(transcript, doc_context, language_code)
    except Exception as e:
        print(f"[parents_ask:105b] error: {e}")
        raise HTTPException(status_code=502, detail={"code": "qa_failed", "title": "Couldn't answer right now", "body": "Please try asking again in a moment."})

    return {
        "transcript": transcript,
        "answer": answer,
        "language_code": language_code,
    }
