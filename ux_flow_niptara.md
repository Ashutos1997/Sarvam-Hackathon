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
- Big centered upload box: **Drop a PDF or photo** *(on phone: **Take Photo**)*.
- Right below: **4 sample cards** (`Insurance Rejection`, `Credit Card Fee`, `Hindi RWA Notice`, `Rent Deposit`) so anyone can click and see Step 3 immediately.
- One tiny privacy note under the box: *"Not stored after decoding."*

### Step 2 · Scanning *(~10 seconds, auto-advances)*
- Shows a preview of their doc with 3 ticks lighting up:
  1. Reading text (`Document AI`)
  2. Checking urgency & money risk (`Sarvam Prism`)
  3. Writing summary & reply (`Sarvam 105B`)
- Auto-opens Step 3 when done. *(No button to click.)*

### Step 3 · Verdict & Closure *(Main screen)*
- **Desktop:** Original paper on the **left** · Everything you need on the **right**.
- **Mobile:** Simple `Verdict` / `Original` toggle tabs at the top.
- **Right side, top to bottom (4 blocks only):**
  1. **Verdict bar** — Stamp (`DISPUTE THIS · 88%` / `PAY & CLOSE` / `FYI ONLY`), 1 calm sentence (*"₹14,200 at stake — disputable, not a legal threat"*), deadline pill.
  2. **What this actually says** — 3 short bullets (click a quote chip to highlight the line on the left).
  3. **Clear this in ~8 minutes** — 3–4 checkboxes (checking the last one flips status to **`Settled ✓`**). Includes escalation path (*e.g., Grievance Officer → Bima Bharosa → Ombudsman*) for disputes.
  4. **Reply draft** — `Polite` / `Firm` / `WhatsApp` tabs + **Copy** button.
- **One secondary button:** **`Share with parents`** → opens the optional sheet below.

---

## Optional Sheet · Share with Parents
Only opens when the user clicks **`Share with parents`** on Step 3 *(keeps `Mayura` + `Bulbul` strictly on-demand so you don't waste credits)*.
1. Pick a language (`हिन्दी`, `தமிழ்`, `తెలుగు`, `मराठी`, `বাংলা`, `ಕನ್ನಡ`).
2. Shows a big, plain **everyday-language card** (*What it is · Pay or wait? · What to do*).
3. Click **Play 20s voice note** (`Bulbul v4-flash`) or **Copy for WhatsApp**.

---

## Edge Cases *(Only Shown If Something Goes Wrong)*
| Situation | What happens |
|---|---|
| PDF > 5 pages / wrong file | Tiny inline message on Step 1: *"Up to 5 pages — upload just the main notice page."* |
| Blurry / empty photo | Simple retry box: *"Couldn't read that clearly — try flat surface & good light."* |
| Harmless / FYI letter | Step 3 still opens with a calm green **`FYI ONLY`** stamp so the user feels relief immediately. |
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
