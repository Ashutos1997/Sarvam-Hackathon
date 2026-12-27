# Niptara — UX Flow (Simplified)

## The Whole App in 3 Steps

It starts on one clean page (**Landing Desk**). There is no login, no dashboard, no onboarding.

```mermaid
flowchart LR
    A["1. Landing Desk<br/>Drop a PDF/photo<br/>(or click a sample)"] --> B["2. Scanning (~10s)<br/>Reads & scores the doc"]
    B --> C["3. Verdict & Closure<br/>Plain summary · Checklist · Reply"]
```

That's the entire main flow. Everything else is optional:
- **Samples** skip Step 2 and open Step 3 instantly.
- **"Share with parents"** is just an optional button on Step 3 (opens a simple sheet with regional language + 20s voice note).
- **Settled ✓** isn't even a new screen — checking the last checkbox on Step 3 simply turns the status badge green.

---

## Step by Step (What the User Actually Sees)

### Step 1 · Landing Desk *(Start here)*
- Top line: `Niptara (निपटारा)` — *"Stop putting off scary paperwork."*
- Subtitle: *"Upload a bill, notice, or receipt. We explain it, list next steps & draft your reply."*
- Big centered upload box: **Drop your PDF or photos** *(on phone: **Take a photo**)*.
- Right below: **4 sample cards** (`Claim rejection notice`, `Penalty & fee statement`, `Maintenance circular`, `Deduction breakdown`) with hand-authored Thappa-family vector icons so anyone can click and see Step 3 immediately.
- One tiny privacy note under the box: *"Deleted right after decoding. Nothing is stored. · **How it works**"* (opens a compact data-handling disclosure modal).

### Step 2 · Scanning *(~10–15 seconds, auto-advances)*
- Shows a doc-scan animation (`doc_scan`) with 3 steps lighting up:
  1. Reading text and tables (`Vision` / `Document AI`)
  2. Checking urgency & risk (`Prism` / `Sarvam Prism` — includes `not_a_notice` guardrail)
  3. Writing summary & reply (`105B` / `Sarvam 105B`)
- Auto-opens Step 3 when done. *(No button to click.)*

### Step 3 · Verdict & Closure *(Main screen)*
- **Desktop:** Original paper on the **left** · Everything you need on the **right**.
- **Mobile:** Simple `Verdict` / `Original` toggle tabs at the top.
- **Right side, top to bottom (4 blocks only):**
  1. **Verdict bar** — Tilted ink stamp (`SCAM ALERT · 94%` / `DISPUTE THIS · 88%` / `ACTION NEEDED · 79%` / `FYI ONLY · 90%`), category label, 1 calm sentence (*"₹14,200 was denied for a waiting-period clause — you can dispute this in writing."*), plus 3 tone-matched key-fact cards (amount/notice, urgency, deadline).
  2. **What this actually says** — 3 short bullets (click a quote chip to highlight the line on the left).
  3. **Clear this in ~8 minutes** — 3–4 checkboxes (checking the last one flips status to **`Settled ✓`**). Includes escalation path (*e.g., Grievance Officer → Bima Bharosa → Ombudsman*) for disputes.
  4. **Reply draft** — `Polite` / `Firm` / `WhatsApp` tabs + live fact-check badge + **Copy reply** button *(auto-collapsed on `FYI ONLY` / `pay_now`, always open on `dispute_reply`)*.
- **One secondary button:** **`Share with parents`** → opens the optional sheet below.

---

## Optional Sheet · Share with Parents (`S4` & `S4b`)
Only opens when the user clicks **`Share with parents`** on Step 3 *(keeps `Mayura`, latest TTS model & `Saaras v3` strictly on-demand so you don't waste credits)*. Uses a **3-zone `dvh` layout** (pinned header + scrollable body + pinned footer CTA) so the drag handle and **Copy for WhatsApp** button never clip on mobile or short laptops.
1. Pick any of **10 Indian languages** (`हिन्दी`, `தமிழ்`, `తెలుగు`, `मराठी`, `বাংলা`, `ಕನ್ನಡ`, `മലയാളം`, `ગુજરાતી`, `ਪੰਜਾਬੀ`, `ଓଡ଼ିଆ`).
2. **Audio-first voice note capsule** — 60fps Ink-Navy waveform scrubber (`VoiceWaveScrubber`) with amber handle, Play/Pause, keyboard arrow seeking, and optional **Save MP3**.
3. **WhatsApp preview card** with corner crop marks (*What it is · Pay or wait? · What to do*), synced to checked steps.
4. **Ask by voice (`S4b`):** Speak a follow-up question in any of 10 languages (`Saaras v3` STT → `Sarvam 105B` grounded answer).
5. **Copy for WhatsApp** (always pinned at the bottom — *you press send*).

---

## Edge Cases *(Only Shown If Something Goes Wrong)*
| Situation | What happens |
|---|---|
| PDF > 5 pages / wrong file | Tiny inline message on Step 1: *"Up to 5 pages — upload just the main notice page."* |
| Non-notice upload (`S2c`) | Resumes, comics, menus, study notes, memes, code, etc. trigger a calm amber **`This doesn't look like a notice or bill`** overlay before `105B` runs (`Upload another` + `Try a sample`). |
| Blurry / empty photo (`S2b`) | Simple retry overlay: *"Couldn't read that clearly — try flat surface & good light."* |
| Harmless / FYI letter | Step 3 still opens with a calm green **`FYI ONLY`** stamp and *"All clear — nothing to send."* card so the user feels relief immediately. |
| Translation/audio fails | Only the Share sheet shows a retry; Step 3 English view stays fine. |
| Live-link rate limit | Friendly note pointing to the 4 instant sample cards. |

---

## Copy Rules (Calm > Scary)

| Don't write | Write instead |
|---|---|
| `CRITICAL ALERT: ACTION REQUIRED` | `Needs a reply · Due in 3 days` |
| `AI Summary` | `What this actually says` |
| `Suggested Actions` | `Clear this in ~8 minutes` |
| `Translate Document` | `Share with parents` |
| `Mark Complete` | `Settled ✓` |

---

## Screens to Build in Paper Tomorrow (11 AM)
Just **3 desktop screens + 1 mobile view**:
1. **Step 1** · Landing Desk
2. **Step 3** · Verdict & Closure *(with Step 2 scanning as a small variant)*
3. **Optional Sheet** · Share with Parents
4. **Mobile** · Step 3 Verdict tab
