<p align="left">
  <img src="./assets/thappa/thappa-idle-animated.svg" alt="Thappa — Niptara animated mascot" width="68" />
</p>

# Niptara (निपटारा)

**Stop putting off scary paperwork.**  
Drop any Indian notice, bill, or letter and get a plain-language verdict, next steps, reply draft, and parent-friendly voice note in 15 seconds.

**Live:** [https://niptara.vercel.app](https://niptara.vercel.app) · **Repo:** [github.com/Ashutos1997/Sarvam-Hackathon](https://github.com/Ashutos1997/Sarvam-Hackathon) · **Demo:** [78s video (EN + HI)](./assets/niptara-demo.mp4)  
Built solo for the **Sarvam AI Year-End Hackathon** (Dec 25–30, 2026) · **Track 05 — Stop Procrastinating**.

<p align="center">
  <a href="https://raw.githubusercontent.com/Ashutos1997/Sarvam-Hackathon/main/assets/niptara-demo.mp4">
    <img src="./assets/niptara-demo-poster.jpg" alt="Watch the 78s Niptara demo — Thappa narrated with Sarvam TTS (English + live Hindi voice note)" width="100%" />
  </a>
  <br />
  <sub>Click to watch the <strong>78s demo with sound</strong> — Thappa talks using Sarvam's latest TTS model + plays a live Hindi parent voice note.</sub>
</p>

---

## Why Niptara?

People avoid intimidating or multilingual paperwork — health insurance rejections, credit card penalty notices, rent deposit deductions, and Hindi/regional RWA circulars. Niptara lowers the activation energy to zero:

1. **Upload once (S1 → S2):** Drop a PDF or photo (up to 5 pages, 4 MB max) — or click one of **4 zero-credit instant samples**. Nothing is stored after decoding.
2. **Bounded verdict & closure (S3):**
   - Calibrated verdict stamp (`Dispute this · 88%`, urgency, deadline)
   - Split-view **original notice** with editorial hairline rule & pen underline tied to the matched clause
   - 3-column key-fact strip (`At stake`, `Urgency`, `Deadline`) with inline citation links
   - Plain-code **scam signs warning** + **reply fact-check** (`✓ Facts checked`)
   - Micro-step checklist ending in a calm **`Settled`** state + **Thappa** rubber-stamp animation
   - Real Indian escalation ladders (`IRDAI` / `RBI` / rent deposit norms) and `Polite` / `Firm` / `WhatsApp` reply drafts
3. **Share with parents (S4):** On-demand colloquial translation + **20-second voice note** in **10 Indian languages** (**Hindi, Tamil, Telugu, Marathi, Bengali, Kannada, Malayalam, Gujarati, Punjabi, and Odia**), ready to forward on WhatsApp.

---

## UI Screens

### Desktop (`1440×900`)

| S1 · Landing Desk | S2 · Scanning State |
|---|---|
| ![Desktop S1 Landing Desk](./assets/screens/desktop-s1-landing.jpg) | ![Desktop S2 Scanning State](./assets/screens/desktop-s2-scanning.jpg) |
| **S3 · Verdict & Closure** | **S4 · Share with Parents** |
| ![Desktop S3 Verdict & Closure](./assets/screens/desktop-s3-verdict.jpg) | ![Desktop S4 Share with Parents](./assets/screens/desktop-s4-parents.jpg) |

### Mobile (`390×844`)

| S1 · Landing | S2 · Scanning | S3 · Verdict | S4 · Share with Parents |
|---|---|---|---|
| ![Mobile S1 Landing](./assets/screens/mobile-s1-landing.jpg) | ![Mobile S2 Scanning](./assets/screens/mobile-s2-scanning.jpg) | ![Mobile S3 Verdict](./assets/screens/mobile-s3-verdict.jpg) | ![Mobile S4 Share with Parents](./assets/screens/mobile-s4-parents.jpg) |

### How One Paper Flows

![How One Paper Flows — 5-Step Sarvam AI Pipeline](./assets/screens/how-one-paper-flows.jpg)

### Adaptive FYI / Paid / Action States *(Smart Bottom Card)*

![S3 FYI / Paid Bill / Action Needed States (Desktop & Mobile)](./assets/screens/s3-fyi-no-reply.jpg)

### Scam Warning & Reply Fact-Check *(Plain-Code Guardrails)*

![S3 Scam Warning & Reply Fact-Check (Desktop & Mobile)](./assets/screens/s3-scam-fact-check.jpg)

### Ask by Voice States *(Saaras v3 STT → 105B)*

| S4b · Ask by Voice (Desktop) | Mobile · S4b Ask by Voice |
|---|---|
| ![S4b Ask by Voice Desktop](./assets/screens/desktop-s4b-voice.jpg) | ![Mobile S4b Ask by Voice](./assets/screens/mobile-s4b-voice.jpg) |

![S4b Ask by Voice States (Desktop & Mobile)](./assets/screens/s4b-voice-states.jpg)

### UX Flow & UI Kit

![Niptara UX Flow](./assets/screens/ux-flow.jpg)

<details>
<summary><strong>Components · Niptara UI Kit (full sheet)</strong></summary>

![Components · Niptara UI Kit](./assets/screens/components-ui-kit.jpg)

</details>

---

## Target Audiences

- **Primary — Young urban Indians (22–32):** Avoiding dense or intimidating notices (health insurance rejections, credit card penalty fees, rent deposit deductions, telecom bills, RWA circulars) — want a calm bounded verdict, micro-step checklist, and ready written reply in 15 seconds.
- **Secondary — Tier-2/3 families & parents (45–65+):** Reached via 1-click **Share with parents** (no login or new app needed). Receives a WhatsApp-ready colloquial explanation (`Mayura`) plus a calm **20-second voice note** (latest TTS model) structured as *what it is → pay/wait reassurance → next step*.

## Real-World Use Cases

| Use Case | What happens in Niptara |
|---|---|
| **Family WhatsApp Group ("Beta, dekh ke bata")** | A parent or elder drops a blurry bill or notice photo in the family group. You run it through Niptara, copy the plain-language **WhatsApp summary**, download the **20s voice note MP3**, and drop both straight back into the group — no app install, no squinting at English jargon. |
| **Health Insurance Claim Rejection** | Flags waiting-period / non-disclosure disputes under IRDAI's 5-year (60-month) moratorium rule, marks the exact declined clause with a clean hairline rule & pen underline, and drafts a written Grievance Officer appeal (`Grievance Officer → Bima Bharosa → Insurance Ombudsman`). |
| **Credit Card Penalty / Late Fee Notice** | Catches late fees caused by failed auto-debit or bank-end errors under RBI rules and drafts a fee-waiver email (`Nodal Officer → Principal Nodal Officer → RBI Ombudsman`). |
| **Rent Deposit Deduction Breakdown** | Separates normal wear-and-tear from valid deductions, drafts a firm itemized-bill request before you accept a reduced refund, and tracks your move-out checklist. |
| **Routine Paid / Monthly Bills (e.g. Airtel Black)** | `Sarvam Prism` tags it **`FYI only`** — **hides the Reply box automatically** and shows a calm *"All clear — nothing to send"* closure card with key dates, amount paid, and clean per-page text. |
| **Hindi / Regional RWA & Society Circulars** | Parses Devanagari or regional-script PDFs/photos, confirms whether action is required, and translates key dates and rules into everyday language with optional audio. |

---

## Positioning Maps

*Interactive version: [niptara_positioning_map.html](./niptara_positioning_map.html)*

### 1. Audience × Closure

```mermaid
quadrantChart
    title Audience vs Closure
    x-axis Chat / Q&A --> Verdict & Closure
    y-axis Lawyers / Enterprise --> Consumers & Parents
    quadrant-1 Winning zone
    quadrant-2 Q&A only
    quadrant-3 Literal tools
    quadrant-4 Pro / B2B
    Niptara: [0.90, 0.89]
    "ChatGPT / Claude": [0.14, 0.79]
    "LegalAware / Kanoon-AI": [0.32, 0.68]
    "PDF Translators": [0.13, 0.45]
    "JuniorLawyer / NyayaAI": [0.65, 0.27]
    "Vidur AI / Lexlegis": [0.73, 0.18]
    "Enterprise Notice CLMs": [0.84, 0.11]
```

### 2. India × Domain Depth

```mermaid
quadrantChart
    title India vs Domain Depth
    x-axis English / Literal --> Colloquial Indic + Voice
    y-axis Generic / Untailored --> Regulator-Aware IRDAI / RBI
    quadrant-1 Sarvam moat
    quadrant-2 English legal
    quadrant-3 Untailored
    quadrant-4 Literal Indic
    Niptara: [0.91, 0.90]
    "Enterprise Notice CLMs": [0.16, 0.78]
    "Vidur AI / Lexlegis": [0.29, 0.84]
    "JuniorLawyer / NyayaAI": [0.68, 0.74]
    "LegalAware / Kanoon-AI": [0.35, 0.63]
    "ChatGPT / Claude": [0.38, 0.21]
    "PDF Translators": [0.59, 0.13]
```

---

## Sarvam AI Pipeline (6 Products)

| Stage | Sarvam Product | Endpoint | Notes |
|---|---|---|---|
| **1. Parse** | **Document AI Parse** | `POST /doc-ai/v1/job/parse` | Uses `output_format: "md"` (fast PDF/image OCR to markdown) |
| **2. Triage** | **Sarvam Prism** (`sarvam-prism`) | `POST /v2/systemone` | Calibrated urgency, money-at-stake & action probabilities |
| **3. Decode & Draft** | **Sarvam 105B** (`sarvam-105b`) | `POST /v2/chat/completions` | Plain-language verdict, escalation ladder, checklist, replies & `parents_en` script |
| **4. Translate** | **Mayura** (`mayura:v1`) | `POST /translate` | `mode: "modern-colloquial"`, cached per `(doc_id, language)` |
| **5. Voice Note** | **Latest TTS Model** | `POST /text-to-speech` | Native Indic MP3 audio, 500-char safe chunking, SHA-256 cached |
| **6. Voice Q&A** | **Saaras** (`saaras:v3`) | `POST /speech-to-text` | Lets parents ask a spoken follow-up question in any of 10 languages, answered by `105B` |

**Why Sarvam and not one big chatbot?** Real Indian paperwork mixes English legalese, Devanagari/regional notices, and colloquial family voice notes. Splitting the job lets **Document AI** handle scanned layouts, **Prism** return calibrated probabilities we can threshold (so routine/paid bills automatically hide Reply), **105B** apply IRDAI/RBI/deposit norms, **Mayura + latest TTS model** speak to parents in everyday speech across **10 Indian languages**, and **Saaras** transcribe spoken follow-up questions cleanly.

---

## What We Measured

Live checks against `https://niptara.vercel.app`:

| Check | Result |
|---|---|
| `Mayura` translation (10 Indic languages) | **10/10 `200 OK`** (`hi`, `ta`, `te`, `mr`, `bn`, `kn`, `ml`, `gu`, `pa`, `od`) · parallelized with `asyncio.gather()` · **`333ms` cached** (20× faster, 0 credits) |
| Latest TTS model voice note (`hi`, `ta`, `ml`, `gu`, `pa`, `od`) | **6/6 verified `200 OK`**, `~2.7s` cold MP3 · **`428ms` cached** (6× faster, 0 credits) |
| `Saaras` v3 voice Q&A (`POST /api/parents/ask`) | Verified live on Hindi audio → crisp transcription + grounded `105B` reply in 1–2 sentences |
| Scam & reply fact-check (plain code) | Catches **5/5** synthetic scam flags + verifies rupee amounts & policy/claim IDs with 0 extra credits |
| 10× concurrent burst (`/health` + `/api/samples`) | **10/10 `200 OK`** · min `329ms` · **p50 `347ms`** · max `377ms` |
| Bad-file guardrails (`.txt`, 6 PNGs, mixed, `4.3 MB` PDF) | **4/4 clean JSON errors** (safe under Vercel's `4.5 MB` body cap) |
| Corrupt/spoofed `.jpg` magic-byte check | Blocked in **`661ms` (`400`)** with 0 credits burned *(down from `12s` bogus `200 OK`)* |
| Real 5-page Airtel Black PDF | Decoded end-to-end live with clean per-page text & smart reply hiding |

### Live API Integration Findings
- **`sarvam-prism`:** `score` expects `criteria` as an **array**, and `choice` expects `criteria` as a **dictionary `{key: description}`** (not `options`).
- **`sarvam-105b`:** Emits ~2,000–2,500 `reasoning_tokens` on structured JSON extraction; `max_tokens` is set to `6144` with an automatic `8192` retry (and `3072` for short `Saaras` voice Q&A replies — `300` starved `content`). (`reasoning_effort: "low"` did not lower reasoning token usage.)
- **`saaras:v3`:** Browser `MediaRecorder` emits `audio/webm;codecs=opus`, which returns `400 Invalid file type`. Stripping `;codecs=...` to clean `audio/webm` (and mapping `audio/m4a` → `audio/mp4`) returned `200 OK` in **`~0.52s`**.
- **`Document AI Parse`:** Expects `output_format: "md"` rather than `"markdown"`.
- **Latest TTS model:** Powers the **20-second parent-friendly voice note** inside *Share with parents*. REST endpoint is capped at 500 chars with longer timeout headroom (`timeout=90`); we write native Indic scripts, pass `speaker` + `language_code`, and cache generated MP3s by `(doc_id, language_code, text_hash)`.

---

## Design System & Craft

- **Palette:** Crisp Neutral + **Deep Pine (`#1B4332`)** across every primary CTA, focus ring, and active state.
  - Desk `#F8FAFC` · Surface `#FFFFFF` · Tray `#F1F5F9` · Hairline `#E2E8F0`
  - Ink `#0F172A` · Muted `#475569` · Subtle `#526074`
  - Semantic stamps: Dispute `#9E2A2B`, Action `#92400E`, Settled `#1B4332`
- **Typography:** `Newsreader` editorial serif headlines + `Inter` UI + `IBM Plex Mono` numbers/citations + `Noto Sans Devanagari` *(other Indic scripts — Tamil, Telugu, Kannada, Bengali, Malayalam, Gujarati, Gurmukhi, Oriya — load lazily when opening Share with parents)*.
- **Motion (0 KB WASM):** Rive-authored `scene.rml` artboards (**Thappa** 4 moods + **`doc_scan`** sequential OCR line light-up) ported 1:1 to pure CSS/SVG cubic-eased keyframes, plus fanned S1 dropzone crop marks, S3 stamp ink-ring slam, and closure checkmark stroke-draw (`prefers-reduced-motion` respected).
- **Radius & spacing:** Strict even scale (`4 / 8 / 12 / 16 / full`), single-viewport desktop framing (`0` page scroll).
- **Mascot — Thappa:** Hand-authored pure geometric vector SVG rubber-stamp mascot (`idle`, `scanning`, `error`, `settled`) — **zero genAI**.

| Idle | Scanning | Error | Settled |
|:---:|:---:|:---:|:---:|
| <img src="./assets/thappa/thappa-idle-animated.svg" alt="Thappa idle" width="48" /> | <img src="./assets/thappa/thappa-scanning-animated.svg" alt="Thappa scanning" width="48" /> | <img src="./assets/thappa/thappa-error-animated.svg" alt="Thappa error" width="48" /> | <img src="./assets/thappa/thappa-settled-animated.svg" alt="Thappa settled" width="48" /> |

<p align="left">
  <img src="./assets/thappa-showcase.gif" alt="Thappa 4-state Rive animation showcase (idle, scanning, error, settled)" width="420" />
  <br />
  <sub>Rendered with Rive CLI + ffmpeg · <a href="./assets/thappa-showcase.mp4">Download 1080×1080 MP4</a></sub>
</p>

- **Accessibility (WCAG 2.1 AA/AAA):** Every text token verified `≥ 5.19:1` (`11.08:1` white-on-Pine, `17.85:1` ink-on-white), `Escape` closes modals, keyboard-accessible dropzone, `role="dialog"` / `aria-modal`, `role="alert"` / `aria-live="polite"`, `role="checkbox"`, `aria-pressed`, and unified Deep Pine `focus-visible` outlines.
- **Lightweight bundle:** `73.49 KB` JS gzipped · `9.75 KB` CSS gzipped · `1.6 KB` SVG favicon · `0 KB` WASM.

---

## What It Can't Do Yet

- **4 MB / 5-page limit:** Kept intentionally tight for Vercel's `4.5 MB` serverless payload cap and credit budget (phone photos are auto-compressed in-browser first).
- **Handwritten cursive notes:** Printed notices, bills, and crisp scans work best; messy handwriting still produces noisy OCR.
- **Not legal or financial advice:** Escalation ladders cite common IRDAI/RBI/deposit norms as a calm starting point, not counsel.
- **Early real-world testing:** Tested on real telecom bills and curated fixtures — needs a broader cohort of Indian households and parents across all 10 languages.

---

## Tech Stack

- **Frontend:** Vite + React + TypeScript + Tailwind CSS v4 + `@phosphor-icons/react` (`frontend/`)
- **Backend:** Python FastAPI + `httpx` + `pypdf` (`backend/` + `api/index.py` serverless wrapper for Vercel)
- **Hosting:** Vercel (auto-deploys from `main`, `SARVAM_API_KEY` stored as a Production Secret)
- **Design Source:** [Paper (`Sarvam Hackathon`)](https://app.paper.design/file/01MAPRAD56HZ3V4GG7W73TAV2T/Pa1) — UI Kit, UX Flow, 5-Step Pipeline, Desktop & Mobile screens (including S3 Scam/Fact-Check & S4b Ask by Voice)

---

## Project Structure

```text
├── api/                  # Vercel serverless FastAPI entrypoint & requirements
├── assets/
│   ├── screens/          # Desktop & mobile UI screen previews
│   ├── thappa/           # Hand-crafted vector SVG mascot states (static + animated)
│   └── thappa-rive/      # Rive CLI source (scene.rml) with cubic-eased keyframes
├── backend/              # FastAPI app, Sarvam API client & zero-credit demo fixtures
├── frontend/             # Vite + React + TypeScript + Tailwind v4 app
├── project_plan_track05.md
├── research_niptara.md
├── ux_flow_niptara.md
├── ux_writing_niptara.md
└── mobbin_research_niptara.md
```

---

## Local Setup

```bash
# 1. Configure environment
cp .env.example .env      # add your SARVAM_API_KEY

# 2. Run FastAPI backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# 3. Run Vite frontend (in a second terminal)
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Demo samples work with **zero API credits**; real PDF/image uploads, `Mayura` translation, and voice note audio (latest TTS model) use `SARVAM_API_KEY`.

---

## Docs

- [Project Spec & API Budget](./project_plan_track05.md)
- [Product & User Research](./research_niptara.md)
- [UX Flow](./ux_flow_niptara.md)
- [UX Writing & Microcopy](./ux_writing_niptara.md)
- [Mobbin UI References](./mobbin_research_niptara.md)
- [Hackathon Notes](./sarvam_year_end_hackathon.md)

---

*Informational guide, not legal or financial advice.*
