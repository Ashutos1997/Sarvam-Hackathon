# Niptara — UX Writing & Microcopy Guide

> Ready-to-paste copy for **Paper** and the React UI. Built from [research_niptara.md](./research_niptara.md) (anti-Ostrich calm) and [ux_flow_niptara.md](./ux_flow_niptara.md).

---

## 1. Voice & Tone

**Persona:** A calm, sharp friend (or trusted CA) sitting beside you helping you clear a scary pile of mail in 5 minutes.

| Principle | What it sounds like | What it never sounds like |
|---|---|---|
| **Bounded, not panicked** | `₹14,200 at stake — disputable, not a legal threat.` | `CRITICAL: Financial Risk Detected!` |
| **Plain, not bureaucratic** | `What this actually says` | `AI-Generated Document Summary` |
| **Tiny, doable actions** | `Clear this in ~8 minutes` | `Recommended Action Plan` |
| **Written-first, realistic** | `Email the Grievance Officer — skip phone support.` | `Contact customer care for assistance.` |
| **Human Indic, not textbook** | `Abhi pay mat kijiye — pehle appeal email bhejein.` | `कृपया इस देयक का भुगतान स्थगित रखें।` |

**Formatting rules:**
- Use **sentence case** everywhere except tiny `STAMP` pills (`DISPUTE THIS · 88%`).
- Always show Indian currency properly (`₹14,200`, never `Rs. 14200` or `INR 14200`).
- Never mention "LLM", "tokens", "OCR", or "inference" in user-facing copy. Product attribution (`Powered by Sarvam AI`) stays subtle in the footer or `How it works`.

---

## 2. Screen-by-Screen Copy

### Step 1 · Landing Desk
- **Wordmark:** `Niptara` · subtle subtitle `निपटारा`
- **Nav link:** `How it works`
- **Headline:** `Stop putting off scary paperwork.`
- **Subline:** `Upload a bill, notice, or receipt. We explain it, list next steps & draft your reply.`
- **Dropzone (Desktop):**
  - Title: `Drop your PDF or photos`
  - Action button: `Choose files` *(single keyboard focus stop, `3px` pine press lip)*
  - Limit line: `PDF, JPG, or PNG · Up to 5 pages · 4 MB max`
- **Dropzone (Mobile):**
  - Primary CTA: `Take a photo`
  - Secondary link: `Upload PDF or gallery image`
  - Limit line: `Up to 5 pages · 4 MB max`
- **Privacy line (below dropzone):** `Deleted right after decoding. Nothing is stored. · How it works` *(opens data-handling modal)*
- **Sample cards label:** `Try a sample`
  1. `Health Insurance` — **Claim rejection notice** · `₹14,200 waiting-period denial`
  2. `Credit Card` — **Penalty & fee statement** · `Late fee after failed auto-debit`
  3. `Hindi RWA` — **Maintenance circular** · `Society notice in Devanagari`
  4. `Rent Deposit` — **Deduction breakdown** · `Painting & wear-and-tear claim`

---

### Step 2 · Scanning State
- **Heading:** `Reading your paper…`
- **Step 1:** `Reading text and tables` *(meta: `Vision` / `Done`)*
- **Step 2:** `Checking urgency & risk` *(meta: `Prism` / `Done`)*
- **Step 3:** `Writing summary & reply` *(meta: `105B`)*
- **Footer note:** `Usually takes 8–12 seconds.`
- **Cancel link:** `Cancel`

---

### Step 3 · Verdict & Closure Split-Desk
- **Left pane toggle:** `Original` | `Extracted text`
- **Left pane pager (multi-page):** `Page 1 of 3`
- **Back link:** `← New paper`

#### Block 1 · Verdict Bar
- **Stamp options (from `Sarvam Prism`):**
  - `DISPUTE THIS · {pct}%` *(terracotta)*
  - `ACTION NEEDED · {pct}%` *(amber)*
  - `PAY & CLOSE · {pct}%` *(amber)*
  - `FYI ONLY · {pct}%` *(sage green)*
- **Metadata chips (tabular mono):**
  - `Urgency {score}/5`
  - `Due {date}` *(or `No deadline`)*
  - `{category}` *(e.g. `Insurance`, `Credit card`, `Rent`)*
- **Sample verdict lines (1 sentence, calm & bounded):**
  - *Insurance:* `₹14,200 was denied for a waiting-period clause — you can dispute this in writing.`
  - *Credit card:* `₹1,450 late fee + GST charged after a failed auto-debit — reversible under RBI rules.`
  - *Hindi RWA:* `Routine maintenance update — no penalty right now, payment due by the 10th.`
  - *Rent deposit:* `₹18,000 held for normal wear and tear — ask for itemized bills before agreeing.`

#### Block 2 · Summary
- **Heading:** `What this actually says`
- **Rule:** Exactly **3 bullets**, max ~15 words each, ending with a clickable quote chip (e.g. `Line 4 · "₹14,200"`).

#### Block 3 · Checklist
- **Heading:** `Clear this in ~8 minutes`
- **Progress counter:** `{done} of {total} done`
- **Escalation strip label (disputes only):** `If they ignore you → Escalation path`
  - *Insurance:* `Insurer Grievance Officer → Bima Bharosa (IRDAI) → Insurance Ombudsman`
  - *Credit card:* `Bank Nodal Officer → Principal Nodal Officer → RBI Ombudsman`
  - *Rent:* `Written itemized bill request → Society/mediation → Consumer forum`

#### Block 4 · Ready-to-Send Reply
- **Heading:** `Reply draft`
- **Tabs:** `Polite` | `Firm` | `WhatsApp`
- **Buttons:** `Copy reply` → `Copied ✓` · `Open in email`
- **Placeholder hint:** `Fill in the highlighted [brackets] before sending.`

#### Secondary Hook & Footer
- **Button:** `Share with parents` *(sublabel: `Simple language + 20s voice note`)*
- **Footer disclaimer:** `Informational guide, not legal or financial advice.`

---

### Optional Sheet · Share with Parents
- **Title:** `Share with parents`
- **Subtitle:** `Simple, everyday explanation — ready to play aloud or send on WhatsApp.`
- **Language label:** `Choose language`
- **Languages (10 Indian languages):** `हिन्दी` · `தமிழ்` · `తెలుగు` · `मराठी` · `বাংলা` · `ಕನ್ನಡ` · `മലയാളം` · `ગુજરાતી` · `ਪੰਜਾਬੀ` · `ଓଡ଼ିଆ`
- **Card labels:**
  - `What this paper is`
  - `Pay or wait?` → e.g. `Wait — don't pay yet` / `Safe to pay` / `No action needed`
  - `What to do next` *(2 short bullets)*
- **Voice button states:**
  - Idle: `Play 20s voice note`
  - Loading: `Preparing voice note…`
  - Ready: `▶ 0:20` *(waveform pill)* + `Download audio`
- **Share button:** `Copy for WhatsApp` → `Copied for WhatsApp ✓`

#### 20-Second Voice Script Template *(latest TTS model, ≤400 chars, native script)*
Always follow 3 beats — **never read the raw notice aloud**:
1. **What it is** *(1 sentence)*
2. **Pay or wait reassurance** *(1 sentence)*
3. **Next step** *(1 warm instruction)*

**Voice script rules (latest TTS model):**
- Write Indic words in **native script** (not romanized Hinglish) — e.g. `आपका claim ₹14,200 का है`.
- Write dates as words (`3 January`, not `3/1`).
- Only use the **12 supported English tags** if needed (e.g. `<happy>` for good-news/relief beats; never SSML/HTML/`(calm)` or other words, which get spoken aloud!). Close emotion tags early if switching tone (`</happy>`).

> *Example (Hindi / Hinglish in Devanagari for latest TTS model):*
> *"नमस्ते, यह आपके health insurance का letter है। उन्होंने ₹14,200 का claim waiting period कह कर रोका है। <happy>घबराने की बात नहीं है, इस पर appeal हो सकती है।</happy> अभी खुद कुछ pay मत कीजिए; हमने email draft तैयार कर दिया है, पहले यह message अपने बेटे या बेटी को forward कर दीजिए।"*

---

### Settled State *(Same screen, no jarring modal)*
- **Top-right badge flips:** `Pending` → `Settled ✓` *(sage green)*
- **Inline banner:** `All steps cleared. That's off your desk.`
- **Link button:** `Settle another paper`

---

## 3. Error & Edge-Case Copy

| Case | Title | Body | Action |
|---|---|---|---|
| **PDF > 5 pages** | `Too many pages` | `Niptara handles up to 5 pages right now. Upload just the main notice or bill page.` | `Choose another file` |
| **Unsupported type** | `Unsupported file type` | `Please upload a PDF, JPG, or PNG file.` | `Choose another file` |
| **Non-notice upload (`S2c`)** | `This doesn't look like a notice or bill` | `Niptara works best on bills, bank or insurance letters, rent notices, and circulars.` | `Upload another` / `Try a sample` |
| **File > 4 MB** | `File is too large` | `Keep each file under 4 MB. A normal phone photo or screenshot works great.` | `Choose another file` |
| **Mixed PDF + photos** | `Pick PDF or photos` | `Upload either one PDF (up to 5 pages) or up to 5 photos of the same document.` | `Clear & retry` |
| **Blurry / unreadable** | `Couldn't read that clearly` | `Try taking the photo on a flat surface in good light, cropped close to the text.` | `Retake photo` |
| **Parse timeout (45s)** | `Taking longer than usual` | `Your document didn't finish decoding in time. Please try again.` | `Try again` |
| **Offline** | `You're offline` | `Check your internet connection and try uploading again.` | `Try again` |
| **Audio / translate failed** | `Couldn't load translation` | `Your English summary is safe. Try this language again in a moment.` | `Retry` |
| **Rate limit hit** | `Hourly upload limit reached` | `You can try again shortly, or explore any of the 4 instant sample notices below.` | `View samples` |

---

## 4. Quick Do / Don't Dictionary

| Don't write | Write instead |
|---|---|
| `CRITICAL ALERT` | `Needs a reply · Due in 3 days` |
| `Potential legal liability` | `₹14,200 at stake — disputable, not a legal threat` |
| `AI Summary` / `Key Takeaways` | `What this actually says` |
| `Recommended Actions` | `Clear this in ~8 minutes` |
| `Translate Document` | `Share with parents` |
| `Generate Audio` | `Play 20s voice note` |
| `Mark Complete` | `Settled ✓` |
| `Upload failed (ERR_422)` | `Couldn't read that clearly` |
| `Powered by LLM` | *(leave off main UI)* |

---

## 5. `Mayura` Translation Prompt Rules
1. Use **colloquial / everyday** style — never formal legal or textbook translations.
2. Keep **₹ amounts, dates, policy numbers, and brand/hospital names** unchanged in digits/familiar form.
3. Shorten sentences when translating so buttons/pills stay readable and don't overflow.
4. Preserve warm, respectful pronouns (*aap*, *aapke* in Hindi; polite equivalents in Tamil/Telugu/Marathi/Bengali/Kannada).
