"""Sarvam AI pipeline client verified live against production & preview endpoints."""

import base64
import json
import os
import re
import time
from pathlib import Path
from typing import Any
import httpx
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")
load_dotenv()

BASE_URL = "https://api.sarvam.ai"

# Language -> Bulbul v4 Pro speaker + BCP-47 code
LANG_CONFIG: dict[str, dict[str, str]] = {
    "hi-IN": {"name": "हिन्दी", "speaker": "ritu_hi_insurance"},
    "ta-IN": {"name": "தமிழ்", "speaker": "sanchita_en_insurance"},
    "te-IN": {"name": "తెలుగు", "speaker": "sanchita_en_insurance"},
    "mr-IN": {"name": "मराठी", "speaker": "ritu_hi_insurance"},
    "bn-IN": {"name": "বাংলা", "speaker": "ritu_hi_customer_warm"},
    "kn-IN": {"name": "ಕನ್ನಡ", "speaker": "sanchita_en_insurance"},
    "ml-IN": {"name": "മലയാളം", "speaker": "sanchita_en_insurance"},
    "gu-IN": {"name": "ગુજરાતી", "speaker": "ritu_hi_insurance"},
    "pa-IN": {"name": "ਪੰਜਾਬੀ", "speaker": "ritu_hi_insurance"},
    "od-IN": {"name": "ଓଡ଼ିଆ", "speaker": "ritu_hi_insurance"},
}


def _api_key() -> str:
    key = os.getenv("SARVAM_API_KEY", "").strip()
    if not key:
        raise RuntimeError("SARVAM_API_KEY is not set in .env")
    return key


def _headers() -> dict[str, str]:
    return {
        "api-subscription-key": _api_key(),
        "User-Agent": "Niptara/1.0",
    }


async def parse_document_ai(file_bytes: bytes, filename: str, content_type: str, language: str = "en-IN") -> str:
    """Async 3-step Document AI parse returning Markdown text."""
    async with httpx.AsyncClient(timeout=45.0) as client:
        files = [("file", (filename, file_bytes, content_type))]
        data = {
            "language": language,
            "output_format": "md",  # Must be "md", not "markdown"
            "content_type": "mixed",
            "model": "sarvam-vision-v1",
        }
        r = await client.post(f"{BASE_URL}/doc-ai/v1/job/parse", headers=_headers(), files=files, data=data)
        r.raise_for_status()
        job_id = r.json().get("job_id")
        if not job_id:
            raise RuntimeError("Document AI did not return a job_id")

        deadline = time.monotonic() + 45.0
        while time.monotonic() < deadline:
            await _async_sleep(1.5)
            sr = await client.get(f"{BASE_URL}/doc-ai/v1/job/{job_id}/status", headers=_headers())
            sr.raise_for_status()
            status = (sr.json().get("status") or "").lower()
            if status in ("completed", "partially_completed"):
                rr = await client.get(f"{BASE_URL}/doc-ai/v1/job/{job_id}/results", headers=_headers())
                rr.raise_for_status()
                return _extract_text_from_results(rr.json())
            if status in ("failed", "rejected"):
                raise RuntimeError(f"Document AI job {status}")

        raise TimeoutError("Document AI parse timed out after 45s")


async def _async_sleep(sec: float) -> None:
    import asyncio
    await asyncio.sleep(sec)


def _extract_pages_from_results(payload: dict[str, Any]) -> list[str]:
    """Extract clean human-readable markdown/text per page from Document AI results.

    Verified schema: payload["documents"][i]["pages"][j]["blocks"][k]["text"].
    Never returns raw JSON or signed S3 URLs (`source_file`).
    """
    if isinstance(payload.get("markdown"), str) and payload["markdown"].strip():
        return [payload["markdown"].strip()]
    if isinstance(payload.get("text"), str) and payload["text"].strip():
        return [payload["text"].strip()]

    pages_obj: list[Any] = []
    documents = payload.get("documents")
    if isinstance(documents, list):
        for doc in documents:
            if isinstance(doc, dict) and isinstance(doc.get("pages"), list):
                pages_obj.extend(doc["pages"])

    if not pages_obj:
        raw_pages = payload.get("pages")
        if not raw_pages and isinstance(payload.get("results"), dict):
            raw_pages = payload["results"].get("pages")
        if not raw_pages and isinstance(payload.get("results"), list):
            raw_pages = payload["results"]
        if isinstance(raw_pages, list):
            pages_obj = raw_pages

    extracted: list[str] = []
    for p in pages_obj:
        if isinstance(p, str) and p.strip():
            extracted.append(p.strip())
            continue
        if not isinstance(p, dict):
            continue
        direct = p.get("markdown") or p.get("md") or p.get("text")
        if isinstance(direct, str) and direct.strip():
            extracted.append(direct.strip())
            continue
        blocks = p.get("blocks")
        if isinstance(blocks, list):
            block_texts = [
                str(b.get("markdown") or b.get("md") or b.get("text") or "").strip()
                for b in blocks
                if isinstance(b, dict)
            ]
            joined = "\n\n".join(t for t in block_texts if t)
            if joined:
                extracted.append(joined)
    return extracted


def _extract_text_from_results(payload: dict[str, Any]) -> str:
    pages = _extract_pages_from_results(payload)
    joined = "\n\n---\n\n".join(pages).strip()
    return re.sub(r"</?ocr>", "", joined).strip()


async def triage_with_prism(text: str) -> dict[str, Any]:
    """Sarvam Prism System-1 decision scoring (uses `criteria`, 0-indexed score)."""
    body = {
        "model": "sarvam-prism",
        "state": text[:16000],
        "questions": {
            "action_required": {
                "type": "noul",
                "instructions": "Does the recipient need to take a specific action or reply?",
            },
            "financial_risk": {
                "type": "noul",
                "instructions": "Is there a late fee, penalty, claim denial, or money at stake?",
            },
            "hard_deadline": {
                "type": "noul",
                "instructions": "Does the document state a specific deadline or expiry date?",
            },
            "not_a_notice": {
                "type": "noul",
                "instructions": (
                    "Is this clearly NOT a practical administrative, financial, medical, legal, housing, "
                    "work, or school notice/bill? Examples that ARE NOT notices (answer yes): "
                    "resumes/CVs, portfolios, homework, lecture slides, exam papers, study notes, "
                    "source code screenshots, tweets/social feeds, casual chat screenshots, news/blog articles, "
                    "Wikipedia pages, marketing flyers/brochures, product catalogs, comic strips, memes, "
                    "novel/book pages, poems, song lyrics, recipes, restaurant menus, movie posters, maps, "
                    "selfies, food/pet/landscape photos, or blank pages. "
                    "DO NOT answer yes for real practical paperwork (answer no): bills, invoices, receipts "
                    "(even foreign-language ones), bank/card/UPI notices, insurance claims, hospital bills, "
                    "prescriptions/lab reports, rent/lease/deposit notes (even handwritten), RWA/society circulars, "
                    "govt/tax/challan/legal notices, warranty notices, or formal HR/school memos."
                ),
            },
            "urgency": {
                "type": "score",
                "instructions": "How urgently must the recipient act?",
                "criteria": [
                    "FYI only, no action needed",
                    "Low urgency, handle this month",
                    "Moderate, handle this week",
                    "High, reply within 3 days",
                    "Critical, act today",
                ],
            },
            "category": {
                "type": "choice",
                "instructions": "What kind of Indian document is this?",
                "criteria": {
                    "bank_notice": "Bank notice, credit card statement, penalty, or auto-debit failure letter",
                    "insurance_claim": "Health, motor, or general insurance claim approval, rejection, or query",
                    "hospital_bill": "Hospital invoice, discharge summary, or itemized medical bill",
                    "lease_property": "Residential or commercial rent agreement, eviction, or deposit deduction",
                    "rwa_circular": "Housing society, apartment association, or RWA maintenance circular",
                    "govt_tax": "Government, municipal, traffic challan, GST, or income tax notice",
                    "school_office": "School, college, university, or employer circular or memo",
                    "other": "Any other Indian administrative or personal document",
                },
            },
            "recommended_mode": {
                "type": "choice",
                "instructions": "Best immediate next step?",
                "criteria": {
                    "pay_now": "Valid charge or fee that should simply be paid before the deadline",
                    "dispute_reply": "Questionable, unfair, or disputable claim requiring a written reply",
                    "submit_docs": "Requires uploading or sending missing supporting documents",
                    "schedule_call": "Needs a follow-up call or visit after noting key details",
                    "read_and_ignore": "Informational FYI notice or draft agreement with no urgent action",
                },
            },
        },
    }
    async with httpx.AsyncClient(timeout=60.0) as client:
        r = await client.post(
            f"{BASE_URL}/v2/systemone",
            headers={**_headers(), "Content-Type": "application/json"},
            json=body,
        )
        r.raise_for_status()
        answers = r.json().get("answers", {})
        return {
            "action_required": answers.get("action_required", {}).get("noul", 0.5),
            "financial_risk": answers.get("financial_risk", {}).get("noul", 0.5),
            "hard_deadline": answers.get("hard_deadline", {}).get("noul", 0.5),
            "not_a_notice": answers.get("not_a_notice", {}).get("noul", 0.0),
            "urgency": answers.get("urgency", {}).get("score", 2.0),
            "category": answers.get("category", {}).get("choice", "other"),
            "recommended_mode": answers.get("recommended_mode", {}).get("choice", "dispute_reply"),
        }


async def decode_with_105b(text: str, prism: dict[str, Any]) -> dict[str, Any]:
    """Sarvam 105B plain-language decode + Indian escalation + reply drafts.

    Note: sarvam-105b uses reasoning_content, so max_tokens is set generously (2048).
    """
    system_prompt = (
        "You are Niptara, a calm, sharp Indian paperwork assistant. "
        "Break down notices to relieve anxiety (anti-Ostrich tone: bounded, practical, never scary). "
        "Use Indian consumer rules when applicable:\n"
        "- Health insurance: 60-month IRDAI moratorium rule; Grievance Officer -> Bima Bharosa (IRDAI) -> Insurance Ombudsman.\n"
        "- Credit cards: RBI rules bar late fees for bank-end failures; Nodal Officer -> Principal Nodal Officer -> RBI Ombudsman.\n"
        "- Rent deposit: normal wear and tear is not arbitrarily deductible; request itemized GST invoices.\n"
        "Preserve the document's original currency symbol (never convert ¥, $, £, or € to ₹).\n"
        "Return STRICT JSON ONLY with keys:\n"
        "headline (1 crisp calm sentence, <=18 words), due (e.g. 'Due 3 Jan' or 'No deadline'), category (short label), "
        "summary (array of 3 objects: {text (<=15 words), cite (short ref), cite_tone: 'dispute'|'action'|'settled'|'neutral'}), "
        "checklist (array of 3 objects: {id, label, done: false}), "
        "escalation (string ladder or empty string), "
        "replies ({polite, firm, whatsapp}), "
        "highlight_text (exact key sentence quoted from the doc), "
        "parents_en ({status_pill, what_it_is, next_steps: [2 short strings], voice_script (<=350 chars, 3 beats: what it is, pay/wait reassurance, next step)})."
    )
    user_prompt = f"Prism triage:\n{json.dumps(prism)}\n\nDocument text:\n{text[:12000]}"

    body = {
        "model": "sarvam-105b",
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "max_tokens": 6144,
        "temperature": 0.2,
    }
    async with httpx.AsyncClient(timeout=60.0) as client:
        r = await client.post(
            f"{BASE_URL}/v2/chat/completions",
            headers={**_headers(), "Content-Type": "application/json"},
            json=body,
        )
        r.raise_for_status()
        choice = r.json().get("choices", [{}])[0]
        content = choice.get("message", {}).get("content") or ""
        try:
            return _parse_json_block(content)
        except Exception:
            # One quick retry with higher token headroom if reasoning consumed the budget
            retry_body = {
                **body,
                "max_tokens": 8192,
                "messages": [
                    {"role": "system", "content": system_prompt + " Keep reasoning brief and output valid JSON immediately."},
                    {"role": "user", "content": user_prompt},
                ],
            }
            r2 = await client.post(
                f"{BASE_URL}/v2/chat/completions",
                headers={**_headers(), "Content-Type": "application/json"},
                json=retry_body,
            )
            r2.raise_for_status()
            content2 = r2.json().get("choices", [{}])[0].get("message", {}).get("content") or ""
            return _parse_json_block(content2)


def _parse_json_block(text: str) -> dict[str, Any]:
    cleaned = text.strip()
    if not cleaned:
        raise json.JSONDecodeError("Empty response", cleaned, 0)
    decoder = json.JSONDecoder()
    for i, ch in enumerate(cleaned):
        if ch == "{":
            try:
                obj, _ = decoder.raw_decode(cleaned, i)
                if isinstance(obj, dict):
                    return obj
            except json.JSONDecodeError:
                continue
    return json.loads(cleaned)


async def translate_mayura(text: str, target_lang: str, source_lang: str = "en-IN") -> str:
    """Mayura translation using modern-colloquial style (1,000 char chunk cap)."""
    if target_lang == source_lang or not text.strip():
        return text
    chunk = text[:980]
    async with httpx.AsyncClient(timeout=30.0) as client:
        r = await client.post(
            f"{BASE_URL}/translate",
            headers={**_headers(), "Content-Type": "application/json"},
            json={
                "input": chunk,
                "source_language_code": source_lang,
                "target_language_code": target_lang,
                "model": "mayura:v1",
                "mode": "modern-colloquial",
            },
        )
        r.raise_for_status()
        return r.json().get("translated_text", chunk)


async def synthesize_bulbul_v4_pro(text: str, language_code: str = "hi-IN") -> dict[str, Any]:
    """Bulbul v4 Pro REST synthesis (early preview, 500-char limit, timeout=90)."""
    cfg = LANG_CONFIG.get(language_code, LANG_CONFIG["hi-IN"])
    safe_text = text[:480]
    async with httpx.AsyncClient(timeout=90.0) as client:
        r = await client.post(
            f"{BASE_URL}/text-to-speech",
            headers={**_headers(), "Content-Type": "application/json"},
            json={
                "text": safe_text,
                "language_code": language_code,
                "model": "bulbul:v4-pro",
                "speaker": cfg["speaker"],
                "output_audio_codec": "mp3",
            },
        )
        r.raise_for_status()
        payload = r.json()
        audios = payload.get("audios") or []
        if not audios:
            raise RuntimeError("Bulbul v4 Pro returned no audio")
        return {
            "audio_base64": audios[0],
            "mime": "audio/mpeg",
            "warnings": payload.get("warnings"),
            "request_id": payload.get("request_id"),
            "speaker": cfg["speaker"],
            "model": "bulbul:v4-pro",
        }


async def transcribe_saaras(
    audio_bytes: bytes,
    filename: str = "question.webm",
    content_type: str = "audio/webm",
    language_code: str = "hi-IN",
) -> str:
    """Transcribe a short spoken parent question using Sarvam Saaras v3."""
    async with httpx.AsyncClient(timeout=30.0) as client:
        r = await client.post(
            f"{BASE_URL}/speech-to-text",
            headers=_headers(),
            files={"file": (filename, audio_bytes, content_type)},
            data={
                "model": "saaras:v3",
                "language_code": language_code,
            },
        )
        r.raise_for_status()
        return (r.json().get("transcript") or "").strip()


async def answer_followup_105b(question: str, doc_context: str, language_code: str = "hi-IN") -> str:
    """Return a calm, concise 1-2 sentence answer grounded strictly in the document."""
    cfg = LANG_CONFIG.get(language_code, LANG_CONFIG["hi-IN"])
    lang_label = cfg.get("name", "Hindi")
    prompt = (
        f"You are Niptara, a calm paperwork assistant helping a family understand a notice.\n"
        f"Answer the user's question in 1-2 short plain sentences strictly based on the notice context below.\n"
        f"If the notice does not state the answer, say so calmly.\n"
        f"Reply in the same language as the selected language ({lang_label}, code {language_code}).\n\n"
        f"Notice summary/context:\n{doc_context[:2400]}\n\n"
        f"User question: {question.strip()}"
    )
    async with httpx.AsyncClient(timeout=35.0) as client:
        r = await client.post(
            f"{BASE_URL}/v2/chat/completions",
            headers={**_headers(), "Content-Type": "application/json"},
            json={
                "model": "sarvam-105b",
                "temperature": 0.2,
                "max_tokens": 3072,
                "messages": [{"role": "user", "content": prompt}],
            },
        )
        r.raise_for_status()
        content = r.json().get("choices", [{}])[0].get("message", {}).get("content") or ""
        return content.strip()
