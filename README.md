<h1>
  <img src="./assets/thappa/thappa-idle-animated.svg" alt="Thappa — Niptara animated mascot" width="44" align="absmiddle" />
  &nbsp;Niptara (निपटारा)
</h1>

### Stop putting off scary paperwork.

**An anti-procrastination tool for Indian households — not a PDF chatbot.**  
Drop a scary insurance denial, bank penalty, or deposit deduction and get a calm verdict, 3 tiny steps, a fact-checked reply grounded in real **IRDAI / RBI** rules, and a WhatsApp-ready voice note for parents in **10 Indian languages** — in **~15 seconds**.

**Live:** [niptara.vercel.app](https://niptara.vercel.app) · **Repo:** [Ashutos1997/Sarvam-Hackathon](https://github.com/Ashutos1997/Sarvam-Hackathon)  
**Demo:** [6m 07s walkthrough](https://youtu.be/9mEg8STl2PU) · [26s reel](https://x.com/ashhan97/status/2137635477155090723) · [15s live clip](https://youtu.be/TbrFW0RBdK0) · **Design:** Paper (`Sarvam Hackathon`)  
Built solo for the **Sarvam AI Year-End Hackathon** (Dec 25–30, 2026) · **Track 05 — Stop Procrastinating** · MIT License

<p align="left">
  <img src="./assets/tools/sarvam.svg" alt="Sarvam AI" height="32" />&nbsp;
  <img src="./assets/tools/paper.svg" alt="Paper" height="32" />&nbsp;
  <img src="./assets/tools/antigravity.svg" alt="Antigravity" height="32" />&nbsp;
  <img src="./assets/tools/mobbin.svg" alt="Mobbin — MCP for research" height="32" />&nbsp;
  <img src="./assets/tools/rive.svg" alt="Rive" height="32" />&nbsp;
  <img src="./assets/tools/vercel.svg" alt="Vercel" height="32" />&nbsp;
  <img src="./assets/tools/github.svg" alt="GitHub" height="32" />
</p>

<p align="center">
  <a href="https://youtu.be/9mEg8STl2PU">
    <img src="./assets/niptara-youtube-thumbnail.png" alt="Watch the 6m 07s Niptara walkthrough on YouTube — Thappa narrated with Sarvam TTS (English + live Hindi voice note & Q&A)" width="100%" />
  </a>
  <br />
  <sub>Click to watch the <strong>6m 07s walkthrough on YouTube</strong> — research, UX flow, live demo, live Hindi voice note &amp; Q&amp;A, benchmarks, and honest limits.</sub>
</p>

<p align="center">
  <a href="https://x.com/ashhan97/status/2137635477155090723">
    <img src="./assets/niptara-reel-poster.jpg" alt="Watch the 26s Niptara product reel on X (zero genAI visuals)" width="100%" />
  </a>
  <br />
  <sub>Click to watch the <strong>26s product reel on X</strong> (<a href="./assets/niptara-hybrid-reel.mp4">download MP4, 4.9 MB</a>). Zero genAI visuals.</sub>
  <br />
  <sub>Audio credits: &ldquo;Clean Soul&rdquo; Kevin MacLeod (<a href="https://incompetech.com">incompetech.com</a>), licensed under <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. UI SFX: <a href="https://kenney.nl">Kenney Interface Sounds</a> (CC0).</sub>
</p>

<p align="center">
  <a href="#how-it-works">How it works</a> ·
  <a href="#product-tour">Screens</a> ·
  <a href="#benchmarks--engineering-notes">Benchmarks</a> ·
  <a href="#photo-stress-tests--edge-case-fixes">Stress tests</a> ·
  <a href="#who-its-for--use-cases">Use cases</a> ·
  <a href="#design-system--motion">Design</a> ·
  <a href="#local-setup">Setup</a>
</p>

---

## At a Glance

| Track | Sarvam AI Stack | Parent Languages | Footprint |
|---|---|---|---|
| **Track 05 · Stop Procrastinating** | **6 products:** Document AI, Prism, 105B, Mayura, latest TTS model, Saaras v3 | **10 Indian languages** (`hi`, `ta`, `te`, `mr`, `bn`, `kn`, `ml`, `gu`, `pa`, `od`) | **`83.71 KB`** JS gz · **`11.94 KB`** CSS gz · lazy Rive chunk |

### Try It in 15 Seconds (Zero Credits)

<table>
  <tr>
    <td>
      Open <a href="https://niptara.vercel.app">niptara.vercel.app</a> and click any of the <strong>4 built-in samples</strong> — or drop your own PDF/photo (up to <strong>5 pages / 4 MB</strong>, nothing stored after decoding).<br /><br />
      <strong>You press send.</strong> Niptara reads, explains, and drafts fact-checked replies — it never emails, pays, or submits anything on your behalf.
    </td>
    <td align="center" width="128">
      <a href="https://niptara.vercel.app">
        <img src="./assets/niptara-qr.svg" alt="Scan to open Niptara on your phone" width="96" height="96" />
      </a>
      <br />
      <sub>Scan on phone</sub>
    </td>
  </tr>
</table>

| Sample Card | Real Indian Scenario |
|---|---|
| **Claim rejection notice** | Waiting-period denial letter (`₹14,200`, IRDAI 5-year moratorium) |
| **Penalty & fee statement** | Credit card late fee after failed auto-debit (`₹1,450`, RBI rules) |
| **Maintenance circular** | Devanagari housing society / RWA notice |
| **Deduction breakdown** | Rent deposit painting & wear-and-tear claim |

---

## How It Works

![How One Paper Flows — 5-Step Sarvam AI Pipeline](./assets/screens/how-one-paper-flows.jpg)
<sub>Step 6 runs on demand inside <em>Share with parents</em>: <strong>Saaras v3</strong> transcribes a parent's spoken follow-up in any of 10 languages and <strong>Sarvam 105B</strong> answers strictly from the notice.</sub>

### 6-Product Sarvam AI Pipeline

| Stage | Sarvam Product | Endpoint | Role |
|---|---|---|---|
| **1. Parse** | **Document AI Parse** | `POST /doc-ai/v1/job/parse` | Fast PDF/image OCR to markdown (`output_format: "md"`) |
| **2. Triage** | **Sarvam Prism** (`sarvam-prism`) | `POST /v2/systemone` | Calibrated urgency, money-at-stake, non-notice & action probabilities |
| **3. Decode & Draft** | **Sarvam 105B** (`sarvam-105b`) | `POST /v2/chat/completions` | Verdict, escalation ladder, checklist, replies & `parents_en` script |
| **4. Translate** | **Mayura** (`mayura:v1`) | `POST /translate` | `mode: "modern-colloquial"`, cached per `(doc_id, language)` |
| **5. Voice Note** | **Latest TTS Model** | `POST /text-to-speech` | 20s native Indic MP3, 500-char safe chunking, SHA-256 cached |
| **6. Voice Q&A** | **Saaras** (`saaras:v3`) | `POST /speech-to-text` | Spoken follow-up question in any of 10 languages, answered by `105B` |

**Why 6 products instead of one big chatbot?** Real Indian paperwork mixes English legalese, Devanagari/regional notices, and colloquial family voice notes. **Document AI** reads scanned layouts, **Prism** produces calibrated probabilities we can threshold (hiding the Reply box automatically on paid/FYI bills), **105B** applies IRDAI/RBI/deposit norms, **Mayura + the latest TTS model** explain calmly to parents across 10 languages on demand (protecting API credits), and **Saaras** lets parents ask follow-ups aloud instead of typing.

---

## Product Tour

### Desktop (`S1–S4`)

| S1 · Landing Desk | S2 · Scanning State |
|---|---|
| ![Desktop S1 Landing Desk](./assets/screens/desktop-s1-landing-v2.jpg) | ![Desktop S2 Scanning State](./assets/screens/desktop-s2-scanning.jpg) |
| **S3 · Verdict & Closure** | **S4 · Share with Parents** |
| ![Desktop S3 Verdict & Closure](./assets/screens/desktop-s3-verdict-v3.jpg) | ![Desktop S4 Share with Parents](./assets/screens/desktop-s4-parents-v2.jpg) |

### Mobile (`S1–S4`)

| S1 · Landing | S2 · Scanning | S3 · Verdict | S4 · Share with Parents |
|---|---|---|---|
| ![Mobile S1 Landing](./assets/screens/mobile-s1-landing-v2.jpg) | ![Mobile S2 Scanning](./assets/screens/mobile-s2-scanning.jpg) | ![Mobile S3 Verdict](./assets/screens/mobile-s3-verdict-v2.jpg) | ![Mobile S4 Share with Parents](./assets/screens/mobile-s4-parents-v2.jpg) |

### Deep Dives & Edge States

<details open>
<summary><strong>S2b &amp; S2c · Unreadable &amp; Non-Notice Guardrails (Desktop &amp; Mobile)</strong></summary>

Unreadable photos stop with clear retake tips, and non-notice test uploads (resumes, comics, code, tweets, study notes, recipes) stop right at `sarvam-prism` triage with a calm amber overlay (zero wasted `105B` call).

| Desktop · S2b Error Overlay | Desktop · S2c Not a Notice |
|---|---|
| ![Desktop S2b Error Overlay](./assets/screens/desktop-s2b-error.jpg) | ![Desktop S2c Not a Notice](./assets/screens/desktop-s2c-not-a-notice.jpg) |

| Mobile · S2b Error Overlay | Mobile · S2c Not a Notice |
|---|---|
| ![Mobile S2b Error Overlay](./assets/screens/mobile-s2b-error.jpg) | ![Mobile S2c Not a Notice](./assets/screens/mobile-s2c-not-a-notice.jpg) |

</details>

<details>
<summary><strong>Adaptive S3 · FYI / Paid / Action States &amp; Scam Fact-Check</strong></summary>

**Adaptive FYI / Paid / Action Bottom Card** — routine bills hide the Reply composer automatically.

![S3 FYI / Paid Bill / Action Needed States (Desktop & Mobile)](./assets/screens/s3-fyi-no-reply.jpg)

**Scam Warning & Reply Fact-Check** — plain-code guardrails (0 extra credits) flag OTP/UPI/digital-arrest patterns and verify rupee amounts and policy/claim IDs inside drafts.

![S3 Scam Warning & Reply Fact-Check (Desktop & Mobile)](./assets/screens/s3-scam-fact-check.jpg)

</details>

<details>
<summary><strong>S4b · Ask by Voice (<code>Saaras v3</code> → <code>105B</code>) &amp; States Sheet</strong></summary>

| Desktop | Mobile |
|---|---|
| ![S4b Ask by Voice Desktop](./assets/screens/desktop-s4b-voice-v2.jpg) | ![Mobile S4b Ask by Voice](./assets/screens/mobile-s4b-voice-v2.jpg) |

![S4b Ask by Voice States (Desktop & Mobile)](./assets/screens/s4b-voice-states.jpg)

</details>

<details>
<summary><strong>UX Flow (S1 → S2 → S3 → S4 → S4b, error &amp; credit-safe branches)</strong></summary>

![Niptara UX Flow](./assets/screens/ux-flow.jpg)

</details>

<details>
<summary><strong>Design System · 6 organized boards (Foundations, Core Components, Patterns &amp; Mascot, Custom Icons, Craft Lab, Ref Study)</strong></summary>

#### 01 · Foundations (Colors, Typography, Spacing, Surfaces)
![Design System — 01 Foundations](./assets/screens/ds-01-foundations-v2.jpg)

#### 02 · Core Components (Buttons, Badges, Citations, Cards, StepRow, Checklist)
![Design System — 02 Core Components](./assets/screens/ds-02-components-v2.jpg)

#### 03 · Patterns & Mascot (Adaptive S3, Guardrails, Voice Q&A, Thappa)
![Design System — 03 Patterns & Mascot](./assets/screens/ds-03-patterns-mascot-v2.jpg)

#### 04 · Custom Icons (Thappa Family · 7 hand-authored vector icons, 0 genAI)
![Design System — 04 Custom Icons](./assets/screens/ds-04-custom-icons.jpg)

#### 05 · Thappa Craft Lab (Ink Stamp, Press Lip, Dropzone Icon, Crop Marks &amp; Settled Seal)
![Design System — 05 Thappa Craft Lab](./assets/screens/ds-05-craft-lab.jpg)

#### 06 · Blood-Lang Ref Study (Marker-Swipe Highlight, Opt-in Stamp SFX &amp; Editorial Proof List — Desktop + Mobile)
![Design System — 06 Blood-Lang Ref Study](./assets/screens/ds-06-blood-lang-study.jpg)
<sub>Inspired by <a href="https://blood-lang.org/">blood-lang.org</a> — tactile highlighter swipes, quiet optional Web Audio feedback, and left-rail editorial hierarchy.</sub>

</details>

---

## Benchmarks & Engineering Notes

Live checks run against `https://niptara.vercel.app`:

| Check | Measured Result |
|---|---|
| `Mayura` translation (`10` languages) | **10/10 `200 OK`** (`hi`, `ta`, `te`, `mr`, `bn`, `kn`, `ml`, `gu`, `pa`, `od`) · parallel `asyncio.gather()` · **`333ms` cached** (20× faster, 0 credits) |
| Latest TTS model (`hi`, `ta`, `ml`, `gu`, `pa`, `od`) | **6/6 verified `200 OK`** · `~2.7s` cold MP3 · **`428ms` cached** (6× faster, 0 credits) |
| `Saaras` v3 voice Q&A (`POST /api/parents/ask`) | **`~2.1s`** total on live Hindi audio (**`~0.52s`** STT + **`~1.60s`** grounded `105B` reply) |
| Plain-code guardrails (scam + fact-check) | **5/5** synthetic scam flags caught + rupee amounts & ref IDs verified (`0` extra credits) |
| 10× concurrent burst (`/health` + `/api/samples`) | **10/10 `200 OK`** · min `329ms` · **p50 `347ms`** · max `377ms` |
| Bad-file checks (`.txt`, 6 PNGs, mixed, `4.3 MB` PDF) | **4/4 clean JSON errors** (safe inside Vercel's `4.5 MB` body cap) |
| Spoofed `.jpg` magic-byte check | Blocked in **`661ms` (`400`)**, 0 credits burned *(down from `12s` bogus `200 OK`)* |
| Real 5-page Airtel Black PDF | Decoded end-to-end live with clean per-page text & smart reply hiding |

### Photo Stress Tests & Edge-Case Fixes

Tested 3 difficult public-domain photos live on `niptara.vercel.app` (all returned `HTTP 200` in `15–21s` end-to-end):

| Test | Challenge | Result |
|---|---|---|
| Outdoor bank notice (`1.0 MB`) | White text on blue, dense 2-col table, glare & tape | `2,980` chars extracted · `FYI only · 88%` · exact highlight verified |
| Branch closure sign (`1.0 MB`) | Shot behind reflective glass, sky glare, skew, fine print | Read through glare · `Action needed · 51%` · extracted `28 July 2022` deadline |
| Out-of-domain Chinese VAT invoice (`224 KB`) | Non-Latin script, QR code, heavy red official stamps | `1,109` chars extracted · surfaced 3 subtle bugs below (fixed in `1241444`) |
| Scam / phishing PDF | OTP + personal UPI + digital arrest + APK link | All **4/4 scam flags** triggered · warned *"Report to 1930 immediately"* (`14.8s`) |
| Blurry skewed Hindi photo | `3.5°` tilt, blur, dim tint, mixed Devanagari/English | Nailed `₹3,200`, `10 जनवरी 2027`, `₹250` late fee · `Action needed · 94%` (`18.1s`) |
| 5-page dense PDF (`10,493` chars) | Multi-page timeout & extraction check | **`12.3s` total** (Parse `3.65s` · Prism `0.57s` · 105B `8.10s`) · `highlight_verified` |
| Multi-photo stitching (`2 JPGs`) | Separate phone photos merged into one verdict | `pages=2` · `Dispute this · 95%` · `Due 8 Jan` · crisp 13-word headline (`31.6s`) |
| Guardrails & bad inputs | `.txt`, 6 files, fake `.pdf`, `>4 MB`, mixed PDF+JPG, silent audio, rate limit | Clean `400` / `413` / `422` / `429` JSON messages · zero 500s |
| All 10 Indian languages (live) | Translate + TTS MP3 across `hi`, `ta`, `te`, `mr`, `bn`, `kn`, `ml`, `gu`, `pa`, `od` | **10/10 pass** (`1.7–5.5s`, valid MP3 audio) |
| Spoken Hindi `Ask by voice` | Real `.webm/opus` audio → Saaras v3 → 105B | **`4.40s`** · accurate transcript & grounded answer *(refused to hallucinate without context)* |

**Non-notice guardrails via `sarvam-prism` (`08ffa4d`, 10/10 live):**
- Rather than adding a separate pre-OCR classifier, Niptara asks a single extra `noul` question (`not_a_notice`) inside the existing **`sarvam-prism`** triage call — **zero extra round-trip**.
- Triggers the calm amber **`S2c · Not a Notice`** overlay (skipping `105B` completely) only when `(not_a_notice >= 0.92 and financial_risk < 0.30)` or `(not_a_notice >= 0.85 and financial_risk < 0.30 and action_required < 0.35)`. That extra branch stops comic dialogue questions (`action_required: 0.74`) from slipping through while keeping weird real paperwork safe.
- **10/10 live separation:** non-notices scored **`0.97–0.98`** (resume, comic strip, source code, tweet, study notes, recipe), while real/tricky docs scored **`0.02–0.03`** (hospital claim denial, handwritten rent note, Chinese VAT fapiao, society circular).

**Edge cases caught & fixed:**
- **Contradictory low-risk stamp (`1241444`):** When `sarvam-prism` scored `action_required < 0.35` and `financial_risk < 0.35` alongside `recommended_mode: "pay_now"`, the UI showed `Action needed · 9%`. Fixed to override cleanly to `FYI only · 90%` (`settled`).
- **Raw `<ocr>` XML tags (`1241444`):** `sarvam-vision-v1` wrapped non-Latin OCR blocks in `<ocr>...</ocr>`. Now stripped in `_extract_text_from_results`.
- **Currency symbol conversion (`1241444`):** `105B` occasionally converted foreign symbols (e.g. `¥1` → `₹1`) in reply drafts. Prompt now preserves the document's original currency symbol.
- **Scam stamp clarity:** Docs with `>= 2` scam flags now stamp **`Scam alert · {pct}%`** (crimson `dispute` tone) instead of `Dispute this`.
- **Headline brevity:** `decode_with_105b` prompt tightened to `<= 18 words` so multi-page headlines stay scannable.
- **Non-Hindi progress sync:** `effectiveParentsData` in `frontend/src/App.tsx` previously fell back to English progress text on the 9 non-Hindi languages when checklist boxes were ticked — now localized across all 10 Indian languages.

### Live API Integration Findings

- **`sarvam-prism`:** `score` takes `criteria` as an **array**; `choice` takes `criteria` as a **dictionary `{key: description}`** (not `options`).
- **`sarvam-105b`:** Uses ~2,000–2,500 `reasoning_tokens` on structured JSON extraction. `max_tokens` is set to `6144` with an `8192` retry (and `3072` for short voice Q&A replies — `300` starved `content`). `reasoning_effort: "low"` did not cut reasoning tokens.
- **`saaras:v3`:** Browser `MediaRecorder` emits `audio/webm;codecs=opus`, causing `400 Invalid file type`. Stripping `;codecs=...` to clean `audio/webm` (and mapping `audio/m4a` → `audio/mp4`) returns `200 OK` in **`~0.52s`**.
- **`Document AI Parse`:** Expects `output_format: "md"` rather than `"markdown"`.
- **Latest TTS model:** Capped at 500 chars with longer timeout headroom (`timeout=90`); MP3s are SHA-256 cached by `(doc_id, language_code, text_hash)`.

---

## Who It's For & Use Cases

- **Young urban Indians (22–32):** Facing dense notices they keep putting off. Niptara turns an unopened PDF into a calibrated stamp (`Dispute this · 88%`), cited facts with hairline pen-underlined source quotes, a live-synced checklist, and `Polite` / `Firm` / `WhatsApp` drafts ending in **`Settled`**.
- **Parents & elders (45–65+):** Reached via 1-click **Share with parents** (no login or app install). Delivers a colloquial WhatsApp message + 20-second voice note structured as *what it is → pay/wait reassurance → next step*, plus voice Q&A.

| Use Case | What happens in Niptara |
|---|---|
| **Family WhatsApp ("Beta, dekh ke bata")** | Drop a blurry forwarded notice photo → copy the plain-language summary + 20s MP3 straight back into the group. |
| **Health insurance claim denial** | Flags waiting-period disputes under IRDAI's 5-year (60-month) moratorium rule and drafts the escalation (`Grievance Officer → Bima Bharosa → Insurance Ombudsman`). |
| **Credit card penalty / late fee** | Catches fees caused by failed auto-debit or bank errors under RBI rules (`Nodal Officer → Principal Nodal Officer → RBI Ombudsman`). |
| **Rent deposit deduction** | Separates normal wear-and-tear from valid charges and drafts an itemized-bill request. |
| **Routine paid bills (e.g. Airtel Black)** | `Sarvam Prism` tags it **`FYI only`**, hides Reply, and renders an *"All clear — nothing to send"* closure card. |
| **Hindi / regional RWA circulars** | Reads Devanagari and regional scripts, confirms if action is needed, and explains dates/amounts in everyday speech. |

<details>
<summary><strong>Positioning Maps (Audience × Closure &amp; India × Domain Depth)</strong></summary>

*Interactive version: [docs/niptara_positioning_map.html](./docs/niptara_positioning_map.html)*

### Audience × Closure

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

### India × Domain Depth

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

</details>

---

## Design System & Motion

> **Why this UI looks so quiet:** Niptara is kept simple on purpose so pages load fast (`83.71 KB` JS gz, lazy-loaded Indic fonts, `0 KB` WASM on the core loop) and answers stay easy to read. **Thappa** and the `Newsreader` + deep pine pairing give it a clear identity without extra weight.

- **Color & typography:** Crisp Neutral (`#F8FAFC` desk, `#FFFFFF` surface, `#F1F5F9` tray, `#E2E8F0` hairline) + **Deep Pine (`#1B4332`)** primary actions, `Newsreader` serif headlines, `Inter` UI, `IBM Plex Mono` numbers/citations, and `Noto Sans Devanagari` *(other Indic fonts lazy-load inside Share with parents)*. Semantic stamps: Dispute `#9E2A2B`, Action `#92400E`, Settled `#1B4332`.
- **Accessibility (WCAG 2.1 AA/AAA):** Every text token verified **`≥ 5.19:1`** (`11.08:1` white-on-Pine, `17.85:1` ink-on-white), `Escape` closes modals, keyboard-accessible dropzone, `role="dialog"` / `aria-modal`, `role="alert"` / `aria-live="polite"`, `role="checkbox"`, `aria-pressed`, and `focus-visible` outlines.
- **Rive-authored motion (`0 KB` WASM):** `scene.rml` artboards (**Thappa** 4 moods, **`thappa_loop`** seamless 8s 4-state transition loop, and **`doc_scan`** OCR line light-up) ported 1:1 to pure CSS/SVG cubic-eased keyframes, plus fanned S1 dropzone crop marks, S3 stamp ink-ring slam, and closure checkmark stroke-draw (`prefers-reduced-motion` respected).
- **Mascot — Thappa:** Pure hand-authored vector SVG rubber stamp — **zero genAI**.

| Idle | Scanning | Error | Settled |
|:---:|:---:|:---:|:---:|
| <img src="./assets/thappa/thappa-idle-animated.svg" alt="Thappa idle" width="48" /> | <img src="./assets/thappa/thappa-scanning-animated.svg" alt="Thappa scanning" width="48" /> | <img src="./assets/thappa/thappa-error-animated.svg" alt="Thappa error" width="48" /> | <img src="./assets/thappa/thappa-settled-animated.svg" alt="Thappa settled" width="48" /> |

<p align="left">
  <img src="./assets/thappa-loop.gif" alt="Thappa seamless 8s 4-state Rive loop (idle → scanning → error → settled → idle)" width="360" />
  <br />
  <sub>Seamless 8s Rive loop (<code>idle → scanning → error → settled → idle</code>) · zero genAI · <a href="./assets/thappa-loop.mp4">Download 640×640 MP4</a> · <a href="./assets/thappa-showcase.gif">4-state grid GIF</a></sub>
</p>

---

## What to Know First

| Boundary | What Niptara does |
|---|---|
| **● On its own** | Reads your paper in memory over HTTPS, explains it in plain language, verifies cited facts, and drafts your reply. |
| **◐ When you approve** | Creates a family voice note or translation, copies a draft, or opens your email app. **You always press send.** |
| **◌ Never** | Saves a copy, requires an account, files anything for you, or replaces legal, medical, or financial advice. |

- **Reads paperwork, doesn't fill forms:** Niptara explains existing bills, notices, circulars, and receipts and drafts a reply. It does not auto-fill blank forms or submit anything for you — **you always press send**.
- **Nothing is stored:** Uploads are decoded in memory and sent over HTTPS to Sarvam AI APIs. There is no database, login, or tracking script — tap **Privacy** in the footer (or **How it works** on desktop) to view the data-handling modal/bottom sheet with links to [Sarvam AI's privacy policy](https://www.sarvam.ai/privacy-policy) and contact details.
- **4 MB / 5-page cap:** Keeps uploads safely under Vercel's `4.5 MB` serverless payload ceiling and protects API credits (phone photos are auto-compressed in-browser first).
- **Handwritten cursive notes:** Printed notices, bills, and crisp scans work best; messy handwriting still produces noisier OCR.
- **Informational guide only:** Escalation ladders cite common IRDAI/RBI/deposit norms as a calm starting point, not legal or financial advice.
- **Early real-world testing:** Verified on real bills (including a crumpled sideways handwritten receipt in our stranger test) and curated fixtures — needs a broader cohort of households across all 10 languages.

## Final QA & Craft Pass (Dec 27–29)

- **Stranger Test (Checkpoint 3):** Tested on a real crumpled, sideways handwritten society receipt; fixed mobile key-fact wrapping/tone color, shortened S2 scan labels, and clarified the S1 subtitle.
- **17-bug behavioral QA audit:** Fixed Sample 2 `dispute_reply` composer & dead `Hide reply` link, `Escape`/focus traps on all 3 dialogs, clipboard fallback, offline error reporting, `not_a_notice` guardrail parity & null safety, post-validation rate limiting, and decimal/currency fact-checking.
- **Live TTS evaluation (Checkpoint 4):** Verified 5 live edge cases transcribed back with `saaras:v3` (hard 500-char limit, unsupported cue readback, English term check, clean Tamil mix + dates/amounts).
- **Tactile polish:** Cursor-following `idle` Thappa eyes, ragged marker-swipe clause highlight, opt-in Web Audio stamp SFX (`0 KB` files), `Cmd/Ctrl+V` paste on `S1`, feathered CSS-masked edge blur on `S4` & `ScrollFadeArea`, hairline trust ledger in the Privacy modal, 3-zone `dvh` mobile sheets with matched enter/exit drawer motion, and **`हिन्दी · Share`** mobile header label.

---

## Tech Stack & Project Structure

- **Frontend:** Vite + React + TypeScript + Tailwind CSS v4 + `@phosphor-icons/react` (`frontend/`)
- **Backend:** Python FastAPI + `httpx` + `pypdf` (`backend/` + `api/index.py` serverless wrapper)
- **Hosting:** Vercel (auto-deploys from `main`, `SARVAM_API_KEY` stored as a Production Secret)
- **Design Source:** Paper (`Sarvam Hackathon`) — organized into `App Screens`, `States & Flows`, `Design System`, and `Video Explorations`

```text
├── api/                          # Vercel serverless FastAPI entrypoint & requirements
├── assets/
│   ├── screens/                  # Desktop & mobile UI screen previews
│   ├── thappa/                   # Hand-authored vector SVG mascot states
│   ├── thappa-rive/              # Rive CLI source (scene.rml) — Thappa, thappa_loop & doc_scan
│   ├── niptara-youtube-thumbnail.png # 1280×720 YouTube thumbnail for 6m 07s walkthrough
│   ├── niptara-reel-poster.jpg       # 1280×720 clickable poster for 26s product reel
│   ├── niptara-hybrid-reel.mp4       # 26s zero-genAI product reel (Clean Soul + Kenney CC0 SFX)
│   ├── niptara-demo.mp4              # Earlier 78s talking-Thappa clip (EN + HI)
│   ├── thappa-loop.gif           # Seamless 8s 4-state looping Rive animation (+ .mp4)
│   └── thappa-showcase.gif       # 4-state Thappa Rive showcase grid
├── backend/                      # FastAPI app, Sarvam API client & 4 zero-credit fixtures
├── docs/                         # Research, UX flow/writing, spec, positioning map & sprint notes
├── frontend/                     # Vite + React + TypeScript + Tailwind v4 app
├── sample_docs/                  # Synthetic sample PDF for local upload testing
├── LICENSE                       # MIT License
└── README.md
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

# 3. Run Vite frontend (second terminal)
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The **4 built-in samples** work with **zero API credits**; real PDF/image uploads, `Mayura` translation, voice notes (latest TTS model), and `Saaras` voice Q&A require `SARVAM_API_KEY`.

---

## Docs

- [Project Spec & API Budget](./docs/project_plan_track05.md)
- [Product & User Research](./docs/research_niptara.md)
- [UX Flow](./docs/ux_flow_niptara.md)
- [UX Writing & Microcopy](./docs/ux_writing_niptara.md)
- [Mobbin UI References](./docs/mobbin_research_niptara.md)
- [Interactive Positioning Map](./docs/niptara_positioning_map.html)
- [Hackathon Notes](./docs/sarvam_year_end_hackathon.md)

---

*Informational guide, not legal or financial advice.*
