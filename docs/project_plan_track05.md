# Niptara (निपटारा) — Track 05 Project Spec

**Tagline:** *Settle any scary paper in 15 seconds.*
**Track:** Resolution 05 · **Stop Procrastinating** (*"Build an agent that gets everyday tasks done for you."*)
**Mode:** Solo · **Credits:** 1,100 · **Started:** Dec 25, 2026 · **00:00 AM IST** *(official site kickoff; double-check Discord on repo creation time)* · **Hard Close:** Dec 30, 12:00 AM IST *(Dec 29 is the last full day)*
**Hackathon Reference:** [sarvam_year_end_hackathon.md](./sarvam_year_end_hackathon.md)

---

## Target Audience
- **Primary — Young Urban Indians (22–32) · *"The Adulting-Avoiders"***
  - Procrastinates on rent deposit deductions, credit card penalties/fees, health insurance claim rejections, RWA/society notices, tax/HR fine print.
  - Default experience: calm English editorial split-pane (`Original Paper` left → `Verdict & Closure` right), crisp Prism probabilities, micro-step checklist, and 1-click reply drafts (`Polite` / `Firm` / `WhatsApp`).
- **Secondary — Tier-2/3 Families & Parents (45–65+) · *"Share with Parents" Mode***
  - When a notice affects parents or family (hospital bill, insurance letter, bank notice), one click switches to a **large-type, zero-jargon regional view** (`Mayura`) + **20s calm voice explainer** (`Bulbul`), ready to play or forward on WhatsApp.

## Why This Concept Wins
Most Track 05 entries will be generic todo lists, Pomodoro timers, or chat-based planners. This project tackles **what people actually procrastinate on for weeks or months**: dense, intimidating, or multilingual Indian paperwork—insurance claim rejections, bank/credit-card notices, hospital bills, rent deposit deductions, RWA/society circulars, and school/government letters.

**Promise:** Drop a photo or PDF → get **unblocked in 15 seconds** with calibrated urgency probabilities, plain-language explanation, a micro-step checklist, a ready-to-send reply, and a 1-click **"Share with Parents"** regional audio summary.

---

## Architecture & Pipeline

```mermaid
flowchart LR
    U["Photo / PDF Upload<br/>(or 1-click Demo Preset)"] --> D["Document AI<br/>(sarvam-vision-v1)<br/>Async Parse → md"]
    D --> P["Sarvam Prism<br/>(sarvam-prism)<br/>Probabilistic Triage"]
    D --> L["Sarvam 105B<br/>(sarvam-105b)<br/>Decode, Checklist & Draft Reply"]
    P --> UI["Unblocked Result View"]
    L --> UI
    UI -. "On click (language)" .-> M["Mayura<br/>(mayura:v1)<br/>Translate Summary"]
    UI -. "On click (audio)" .-> B["Latest TTS Model<br/>20s Voice Explainer"]
```

> [!TIP]
> **Leaderboard product cap:** `Document AI` + `Sarvam Prism` + `Mayura` already hits the **3-product (30 pt) cap**. Including `Sarvam 105B` and `Bulbul` strengthens the **90% judge score** while keeping `Mayura` and `Bulbul` strictly **on-demand**.

---

## `Sarvam Prism` Triage Schema (`POST /v2/systemone`)

`sarvam-prism` returns calibrated probabilities with zero output token cost. Proposed questions evaluated in one single call per document:

| Key | Type | Instructions | Options / Scale |
|---|---|---|---|
| `action_required` | `noul` | Does the recipient need to take a specific action or reply? | Yes / No probability |
| `financial_risk` | `noul` | Is there a late fee, penalty, claim denial, or money at stake? | Yes / No probability |
| `hard_deadline` | `noul` | Does the document state a specific deadline or expiry date? | Yes / No probability |
| `urgency` | `score` | How urgently must the recipient act? | 1 (FYI / Archive) → 5 (Act Today) |
| `category` | `choice` | What kind of document is this? | `bank_notice`, `insurance_claim`, `hospital_bill`, `lease_property`, `rwa_circular`, `govt_tax`, `school_office`, `other` |
| `recommended_mode` | `choice` | Best immediate next step? | `pay_now`, `dispute_reply`, `submit_docs`, `schedule_call`, `read_and_ignore` |

---

## Verified API Endpoints & Cost Budget

All requests use header `api-subscription-key: YOUR_SARVAM_API_KEY`. **Python SDK:** `pip install "sarvamai==0.1.54a1"`.

| Product | Endpoint | Model ID | Key Gotchas | Cost (Pay-as-you-go) |
|---|---|---|---|---|
| **Document AI** | `POST /doc-ai/v1/job/parse` → poll `/status` → `/results` | `sarvam-vision-v1` | `multipart/form-data`. Pass `output_format: "md"` (not `"markdown"`). `content_type`: `printed` / `handwritten` / `mixed`. | **₹0.50 / page** |
| **Sarvam Prism** | `POST /v2/systemone` | `sarvam-prism` | Text only (no images). Sync JSON only. 32,768 tokens/question, 60s timeout. | **₹4.00 / 1M in**, **₹0 out** |
| **Sarvam 105B** | `POST /v2/chat/completions` | `sarvam-105b` | OpenAI-compatible V2. Reasoning tokens bill as output. | **₹10 / 1M in**, **₹25 / 1M out** |
| **Mayura** | `POST /translate` | `mayura:v1` | **1,000-char limit/request** (chunk longer text). Formal/colloquial/code-mixed styles. | **~₹2.00 / 1,000 chars** |
| **Latest TTS Model** | `POST /text-to-speech` *(REST)* | `latest TTS model` | **500-char limit**. Set **`timeout=90`** (default 60s). Always pass `speaker` + `language_code`. Write Indic words in **native script** & dates like `3 January`. Log `warnings` & `request_id`. | Check Indus |

### Per-Run Cost & Guardrails
- Core pipeline (1-page Parse + Prism + 105B): **~₹0.55 / run** (~2,000 runs on 1,100 credits)
- Full 5-product run (+ on-demand Mayura + Bulbul): **~₹2.65 / run** (~400 runs on 1,100 credits)
- 5-page PDF, full 5-product run: **~₹4.65 / run** (~230 runs on 1,100 credits)

### Input Limits & Live-Link Guardrails

*Sarvam `Document AI Parse` officially allows up to 20 pages, 100 MiB, and `.pdf/.png/.jpg/.jpeg/.tiff/.docx/.zip` (no `.gif`). Our MVP sets tighter, faster consumer limits:*

| Setting | Niptara MVP Limit | Why |
|---|---|---|
| **Accepted formats** | `.pdf`, `.jpg`, `.jpeg`, `.png` | Clean, universal (skip `.docx`/`.zip`/`.tiff`/`.gif` for MVP) |
| **Max pages / photos** | **5** (1 PDF ≤ 5 pages **or** up to 5 photos of one doc) | Covers 99% of notices/bills; caps parse cost at **₹2.50/run** & keeps wait ~6–12s |
| **Max file size** | **4 MB per file** | Fits cleanly under Vercel's `4.5 MB` serverless payload ceiling; photos auto-resize >2000px in-browser |
| **Mixing files** | One PDF **or** 1–5 photos per run (don't mix) | Keeps left-pane pager & `Document AI` job predictable |
| **Parse polling / timeout** | Poll every `1.5s` · hard timeout **45s** | Fails cleanly with retry hint instead of hanging spinner |
| **Live-link rate limit** | **5 live uploads / IP / hour** *(applied after cheap validation)* | Protects your 1,100 credits *(4 demo presets are unlimited & 0 credits)* |
| **Non-notice guardrail (`S2c`)** | `not_a_notice` `noul` inside existing `sarvam-prism` call | Blocks resumes, comics, menus, study notes, memes, etc. before `105B` runs (0 extra round-trips) |
| **`Mayura` / TTS / `Saaras` cap** | On-demand only · cache per `(doc_hash, lang)` · audio script **≤400 chars** (~20–25s) | Caps translation+voice once per language |
| **Languages (shipped)** | **10 Indian languages:** `hi`, `ta`, `te`, `mr`, `bn`, `kn`, `ml`, `gu`, `pa`, `od` | End-to-end across `Mayura`, latest TTS model, and `Saaras v3` |
| **Privacy / retention** | Temp memory only · nothing stored + `"How it works"` modal | Zero database, login, or tracking scripts |

**Dropzone helper copy:** `PDF, JPG, or PNG · Up to 5 pages · 4 MB max`

---

## 4 Killer Demo Presets (Zero-Credit Judge Testing)

Judges will click a preset before uploading their own file. Pick unmistakable, relatable Indian documents:
1. **Health Insurance Claim Rejection** — partial rejection citing "pre-existing waiting period" → flags high `financial_risk`, extracts policy clause, drafts appeal email.
2. **Bank / Credit Card Penalty Notice** — annual fee + late interest + GST buried in jargon → catches exact ₹ amount & deadline, drafts waiver request.
3. **Hindi / Regional Official Letter or RWA Circular** — dense maintenance/compliance circular → parses Devanagari/regional script, translates plain-language summary & action checklist.
4. **Landlord Rent Deposit Deduction Note** — arbitrary painting/repair deductions → flags dispute opportunity, generates polite-but-firm counter-reply.

---

## Design Plan (Paper MCP)

Design these 4 screens in **Paper** before coding tomorrow at 11 AM:
1. **Landing / Dropzone + Demo Presets** — dead-simple upload box, 4 clickable sample cards, clear 1-line value prop.
2. **Processing Pipeline State** — live progress stepper (*Parsing document → Scoring urgency with Prism → Decoding & drafting reply*).
3. **Unblocked Result View** —
   - Top bar: Prism probability chips (*Action Required 94%*, *Financial Risk 81%*, *Urgency 4/5*, *Deadline: 3 days*)
   - Left/Main: **3-bullet plain-language summary** + **Micro-step checklist** (interactive checkboxes!) + **Draft Reply** (copy/tone toggle: Polite / Firm / WhatsApp)
   - Utility bar: On-demand **Language switcher** (`English`, `हिन्दी`, `தமிழ்`, `తెలుగు`, `मराठी`, `বাংলা`, `ಕನ್ನಡ`) + **"Play 20s explainer"** audio bar (`Bulbul`)
4. **Mobile View** — thumb-friendly camera upload flow for real physical letters/bills.

---

## 5-Day Solo Build Plan

| Day | Focus | Daily Commit & Leaderboard Goal |
|---|---|---|
| **Day 1 · Dec 25 (after 11 AM IST)** | **Create public GitHub repo strictly *after* 11:00 AM IST** *(per Discord mod/admin rule)*. Finalize Paper screens + build core backend pipeline (`Document AI` → `Prism` → `105B`) on 2–3 real sample docs & save fixture JSONs. | Commit Day 1 · Submit `Started` (+5 pts) |
| **Day 2 · Dec 26** | Implement UI from Paper export: dropzone, demo presets, processing stepper, Prism badges, checklist, draft reply composer + on-demand `Mayura` translation. | Commit Day 2 · Social Post #1 (+10 pts) |
| **Day 3 · Dec 27** | Add on-demand `Bulbul` 20s audio explainer, upload guardrails (5-page cap, rate limit), deploy live link. Test all 4 presets + mobile view. | Commit Day 3 · Submit `Building` (+15 pts) |
| **Day 4 · Dec 28** | Polish edge cases (blurry photo, multi-page, Hindi/regional doc, error states). Submit detailed Tally product feedback. | Commit Day 4 · Feedback (+10 pts) · Post #2 (+10 pts) |
| **Day 5 · Dec 29** | Record tight **60–90s demo video** (ugly PDF → triaged → translated → voice explainer → reply copied). Clean README + architecture diagram. **Submit before Dec 30, 12 AM IST.** | Commit Day 5 · `Shipped` (+25 pts) · **Target: 100/100** |

---

## Open Decisions & Build Log
- [x] **Started:** **Dec 25, 2026 · 00:00 AM IST** *(site confetti + update form live)*
- [x] **Working name:** **Niptara (निपटारा)** — *"Settle any scary paper in 15 seconds."*
- [x] **Target audience:** Primary **Urban 22–32** · Secondary **Parents 45–65+** (*"Share with Parents"* mode)
- [x] **Platform:** **Responsive Web App** (Desktop + Mobile Web — zero install, instant judge link, `<input capture>` camera upload on phones)
- [x] **Tech stack:** **Vite/React + Python FastAPI** *(uses `sarvamai==0.1.54a1`)*
- [x] **API smoke test (00:03 AM IST):** `sarvam-105b`, `sarvam-prism`, `mayura:v1` (`modern-colloquial`), and latest TTS model all passed `200 OK`
- [x] **Design system in Paper (`Sarvam Hackathon`):** `S1`–`S4b`, `S2b`/`S2c`, `DS · 01`–`DS · 05` (Foundations, Core Components w/ tactile `3px` press lip, Patterns & Mascot, 7 hand-authored Thappa-family icons, Thappa Craft Lab)
- [x] **Full-stack app shipped & live:** `https://niptara.vercel.app` (6 Sarvam AI products: Document AI, Prism, 105B, Mayura, latest TTS model, Saaras v3; 10 Indian languages; zero-credit samples)
- [x] **Checkpoint 3 Stranger Test (Dec 27):** Tested on a crumpled sideways handwritten receipt; shipped mobile wrap/label polish, S1 subtitle clarification, and 3-zone `dvh` mobile sheet
- [x] **Behavioral QA audit (Dec 27):** 17 issues found & fixed locally (ready for Dec 28 `00:00` push)
- [ ] **Dec 28–29:** Push midnight streak commit, finish Day 4 & Day 5 checkpoints, final `Shipped` submission before Dec 30, 12:00 AM IST
