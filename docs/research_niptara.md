# Niptara — Product & User Research

> Research foundation before UX flow and Paper design.

---

## 1. Competitive Landscape (India)

| Segment | Players | Focus | Gap Niptara Owns |
|---|---|---|---|
| **Lawyer / CA workspaces** | `Vidur AI`, `Lexlegis.ai`, `JuniorLawyer`, `NyayaAI`, `Lexentia` | Case files, court formats, statutes, corporate notices | Built *for professionals*, dense interfaces, wrong mental model for an anxious consumer |
| **Corporate notice management** | `Docupliannce`, enterprise CLMs | GST / SEBI / EPFO show-cause notice routing | B2B pricing & workflows |
| **Consumer legal awareness** | `LegalAware.ai`, `Kanoon-AI` | Asking legal questions, understanding rights | Q&A / chat focused — doesn't close the loop from *scary PDF → calm verdict → ready escalation → parent voice note* |
| **General LLMs** | ChatGPT / Claude | Free-form summarization | Generic UX (chatbot wall of text), weak multilingual Indian OCR, doesn't enforce structured escalation paths or calibrated triage |

### Positioning Takeaway
**Don't position Niptara as "legal tech" or "AI PDF chat."** Position it as an **anti-procrastination closure tool** built for everyday Indian notices—fast, calm, citation-grounded, and regulator-aware.

### 2×2 Positioning Map *(Interactive: [niptara_positioning_map.html](./niptara_positioning_map.html))*

**Lens 1 — Audience × Closure** *(X: `Chat / Q&A` ↔ `Verdict & Closure` · Y: `Lawyers / Enterprise` ↔ `Consumers & Parents`)*

| Quadrant | Who sits here | Why |
|---|---|---|
| **Top-Right *(Winning Zone)*** | **Niptara** | Built for everyday consumers & parents; closes the loop with a calm verdict, checklist, IRDAI/RBI reply & voice note. |
| **Top-Left** | ChatGPT / Claude, LegalAware / Kanoon-AI | Consumer-accessible, but stays in Q&A / chat wall of text without triage stamps or closure. |
| **Bottom-Right** | Vidur AI / Lexlegis, JuniorLawyer / NyayaAI, Enterprise Notice CLMs | Strong drafting/routing workflows, but built for lawyers, CAs, and corporate legal teams. |
| **Bottom-Left** | Generic PDF Translators | Word-for-word translation with no calm triage, escalation ladder, or action checklist. |

**Lens 2 — India × Domain Depth** *(X: `English / Literal` ↔ `Colloquial Indic + Voice` · Y: `Generic / Untailored` ↔ `Regulator-Aware (IRDAI / RBI)`)*
- **Top-Right *(Sarvam Moat)***: **Niptara** — pairs Sarvam's colloquial Indic translation + voice (`Mayura` + `Bulbul`) with real Indian escalation ladders (`IRDAI`, `RBI`, rent norms).
- **Top-Left**: Enterprise Notice CLMs, Vidur AI / Lexlegis — India/regulation-aware, mostly English & professional-facing.
- **Bottom-Left / Center**: ChatGPT / Claude, Generic PDF Translators — untailored, literal or English-first.

---

## 2. Psychology: Why People Procrastinate on Notices

From behavioral economics & psychology research on the **Ostrich Effect** and **administrative procrastination**:

- **Two jobs of information:** A notice tells you *(1) what action to take* and *(2) how to feel*. When people expect bad news (fees, rejections, penalties), the brain chooses short-term ignorance to dodge anxiety and shame.
- **The Anxiety-Avoidance Cycle:** Trigger (scary envelope/PDF) → threat spike → swipe away / "deal with later" → immediate relief → brain learns avoidance "works."
- **Uncertainty amplifies dread:** An unopened notice becomes a worst-case story in your head. *Reversed Zeigarnik effect:* keeping it "unopened" feels like a pause button until a penalty hits.
- **Executive overload:** A dense notice isn't one task—it's an obstacle course (parse jargon, verify rules, figure out who to contact, write a formal reply, follow up).

### Direct UX Implications for Niptara
1. **Break the freeze in the first 3 seconds:** Lead with a *bounded, calm verdict* (*"Disputable · ₹14,200 at stake · Not a legal notice"*), never a scary red alarm or wall of text.
2. **Replace paragraphs with tiny wins:** Max 3 short bullets + 3–4 concrete micro-steps (`~2 min each`) so starting feels trivially easy.
3. **Always leave a paper trail:** Remind users gently *not* to waste time on phone support—give them the **written email/escalation** immediately.
4. **Visible closure:** Crossing off the final step flips status to `Settled ✓` (*niptara*), replacing open cognitive tension with completion relief.

---

## 3. Real Indian Domain Knowledge (High-Leverage Edge)

Sourced from common consumer grievances across `r/personalfinanceindia`, `r/LegalAdviceIndia`, and `r/InsuranceAdviceIndia`. Baking these **real escalation paths** into `Sarvam 105B` prompts makes Niptara dramatically smarter than generic AI summaries:

| Document Type | Common Confusion | What Actually Resolves It |
|---|---|---|
| **Health Insurance Claim Rejection** | People assume cashless/reimbursement denial is final, or that *any* past condition voids unrelated claims. | **5-year (60-month) moratorium rule** (IRDAI) limits non-disclosure rejections except fraud. Watch for **proportionate room-rent deductions**. Escalation ladder: **Insurer Grievance Officer (email) → Bima Bharosa (IRDAI) → Insurance Ombudsman**. |
| **Credit Card Penalty / Fee Notice** | Users call customer care and accept late fees even when auto-debit/network failed. | Under **RBI Credit Card Rules**, banks cannot charge late fees for bank/system failures. Unauthorized txns reported within **3–7 days** have zero liability (if no OTP/PIN shared). Escalation: **Nodal Officer / Principal Nodal Officer → RBI Ombudsman**. |
| **Rent Deposit Deduction** | Landlords deduct large sums for painting, deep cleaning, or minor wear-and-tear. | **Normal wear-and-tear** isn't a valid arbitrary deduction unless explicitly contracted. Decisive factors: **Leave & License clause + timestamped move-in/move-out photos**. Draft a polite-but-firm itemized-bill request. |
| **Hindi / Regional Official or RWA Circular** | Mixed-script PDFs/scans are hard to skim and easy to ignore until a fine arrives. | Parse exact dates/amounts/rules, verify *FYI vs action*, and surface a clean summary in the user's preferred language. |

---

## 4. "Share with Parents" UX Research (Secondary Audience)

Key findings on older Indian adults handling health & finance documents:

- **The "JPEG Graveyard":** Families already dump blurry bills, prescriptions, and policy PDFs into WhatsApp groups where they become unreadable and unsearchable.
- **The family-group reply loop:** When a parent or elder sends a photo asking *"beta, dekh ke bata kya hai,"* the adult child drops it into Niptara, copies the plain-language **WhatsApp summary**, downloads the **20s voice note MP3**, and sends both right back into the family group — closing the loop without forcing parents onto a phone call or a new app.
- **Avoid new apps for parents:** Don't ask parents to log in or understand dashboards. Produce a **WhatsApp-ready summary + audio note** the adult child can share (or play directly on their phone).
- **Colloquial > literal translation:** Formal/literal regional translations of terms like *"copayment liability"* alienate elders. Use **`Mayura`'s colloquial / code-mixed tone**:
  - *Bad (literal):* "धारा 4B के अंतर्गत आपका सह-भुगतान दायित्व बढ़ गया है।"
  - *Good (human):* "Aapko is bill mein se ₹2,000 khud dene hain, baaki insurance company degi."
- **Voice note structure (20 seconds, not reading the PDF):**
  1. **What this paper is** (1 sentence)
  2. **Should you pay / worry right now?** (clear yes/no reassurance)
  3. **What to do next** (*"Abhi pay mat kijiye — pehle apne bete/beti ko bhej dijiye."*)

---

## 5. Key Risks & Trust Signals to Build In
- **Not legal/financial advice disclaimer:** Subtle, honest 1-line footer — never a scary blocking popup.
- **Citation grounding:** Always quote the **exact line/clause/amount/date** from the uploaded document (`Document AI`) next to the decoded bullet so users can *trust and verify* in 2 seconds.
- **Privacy reassurance:** Clear micro-copy on the upload zone explaining how documents are processed (and never stored permanently on public servers for the demo).

---

## Next Step
Map the **exact UX flow** (step-by-step screens, states, edge cases, and transitions) based on these research findings → *then* move to Paper design at 11 AM.

---

## 6. Mobbin UI References & Design Takeaways

Moved to its own dedicated doc: **[mobbin_research_niptara.md](./mobbin_research_niptara.md)** (verified web + iOS Mobbin references and distilled design/UX good practices).
