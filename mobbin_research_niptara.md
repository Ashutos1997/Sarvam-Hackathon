# Niptara — Mobbin Research & Design Takeaways

> Verified **Mobbin** references (web & iOS) plus distilled good practices to carry straight into **Paper** and code at **11:00 AM IST, Dec 25**.

---

## 1. Verified Mobbin References

### Step 1 · Upload Dropzone (Web)
- [Mistral AI](https://mobbin.com/screens/ffb1720e-c182-42ed-944f-042f5cc5e539?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) — Crisp dashed dropzone with clean PDF file rows underneath.
- [Lindy](https://mobbin.com/screens/7dcd57a7-d2e9-4742-bb0f-9e7b364c139b?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) — Soft neutral surface with explicit limit copy (`20MB maximum` → our `Up to 5 pages`).
- [SchoolAI](https://mobbin.com/screens/e40a4971-0fdf-41ea-babe-4b6c6beeedc5?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) — Clean centered picker pattern showing quick alternative sources neatly inside/under the dropzone (great for our 4 sample cards).

### Step 2 · Scanning / Processing Progress (Web)
- [Flodesk](https://mobbin.com/screens/c5e80c16-98da-4f70-a36a-4d1586bdca1f?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) — **Top pick for Niptara:** calm editorial hairline step list (muted past steps, crisp `→` active step, zero spinning clutter).
- [Elicit](https://mobbin.com/screens/b4ecf955-9b87-4bd6-916c-c6e1ca74c6d9?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) — Subtle progress bar and completed checkmark state right inside the upload card.
- [PandaDoc](https://mobbin.com/screens/6e7783c1-2ce2-4ba2-832d-bab89ec45f67?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) — Minimal top stepper + clear `Cancel` action.

### Step 3 · Split-View Summary & Citations (Web)
- [Dropbox Dash](https://mobbin.com/screens/a94ad93b-ac99-4755-95dd-77fc641083c8?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) — **Key pattern:** compact inline citation chips at the end of every summary bullet with a hover/click source preview popover (matches our right-bullet → left-paper highlight).
- [Langdock](https://mobbin.com/screens/2e08531d-644d-4ea8-8537-a21d04dd19a6?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) — Calm light-mode split-pane canvas with hairline divider, generous whitespace, and clear section hierarchy.
- [Fey](https://mobbin.com/screens/722cfa03-de86-4f01-aa4b-ab0f0c13af0b?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) — Editorial document-reading column paired with compact source navigation *(structure reference; Niptara stays light mode)*.

### Mobile Camera Scan & "Share with Parents" Audio Sheet (iOS references)
- [Google Drive](https://mobbin.com/screens/1e8afd16-6fe4-420f-b810-dca6f8234a5f?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) *(iOS)* — Clear page auto-crop frame overlay + minimal `Cancel / Flash / Auto` top bar.
- [Apple Notes](https://mobbin.com/screens/5cd8064c-c8c7-4be0-b342-ddc364ab9fae?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) *(iOS)* — Clean `"Position the document in view."` prompt with simple shutter & `Flash / Filters` controls.
- [ElevenLabs](https://mobbin.com/screens/afe6f3d0-1e04-47f3-969b-bfda655f04d3?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) *(iOS)* — **Top pick for the `Bulbul` 20s voice note:** light pill-shaped inline waveform buttons (`▶ |||||||||`).
- [Noom](https://mobbin.com/screens/f594bb06-ab76-4f76-ab13-79a1d2b4dea6?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) *(iOS)* — Calm bottom sheet with serif headline and generous `-10 / Play / +10` controls *(fits zero-jargon parent mode)*.
- [Substack](https://mobbin.com/screens/5e4a8ad8-5a22-4eb0-a89b-cf2204199511?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp) *(iOS)* — Compact floating audio pill docked above a readable summary sheet.

---

## 2. Distilled Takeaways & Good Practices

### UX & Layout Takeaways
- **One obvious dropzone, zero clutter on Step 1** *(Mistral AI, Lindy, SchoolAI)*: show the file/page limit right inside the dropzone (`PDF, JPG, PNG · Up to 5 pages`), and put the **4 sample cards** right underneath so judges never hunt for an upload.
- **Calm step list over spinners** *(Flodesk, PandaDoc)*: during the ~10s scan, use a clean hairline list with muted completed steps, a crisp `→` active step, and a quiet `Cancel` link. No bouncing loaders or fake percentages.
- **Ground every claim with inline citation chips** *(Dropbox Dash)*: end each summary bullet with a tiny clickable source chip that highlights/previews the exact line in the left paper pane.
- **Generous whitespace split-pane** *(Langdock, Fey)*: keep the left (`Original`) / right (`Verdict`) divider hairline-thin and let the right column breathe. No chatbot sidebar or follow-up box cluttering the verdict.
- **Tactile pill audio for `Bulbul`** *(ElevenLabs, Noom, Substack)*: render the 20s voice explainer as a soft pill-shaped waveform (`▶ |||||||||`) inside a calm, large-type sheet — approachable for parents who don't want to read walls of text.
- **Keep mobile scanning stupid simple** *(Google Drive, Apple Notes)*: on phone web, default to a single clear prompt + `Take Photo` primary CTA + minimal retry tips if a photo is blurry.

### Product & Psychology Good Practices
- **Lead with bounded relief, not panic** *(Ostrich Effect)*: open the verdict with *"₹14,200 at stake — disputable, not a legal threat"* rather than red warning banners.
- **Bake in real Indian escalation ladders**: go straight to written **Grievance Officer → Bima Bharosa → Insurance Ombudsman** (insurance), **Nodal Officer → RBI Ombudsman** (credit cards), and **written itemized bill requests** (rent deposit).
- **Colloquial > literal for parents**: use `Mayura`'s **colloquial/code-mixed** tone and structure the 20s `Bulbul` audio as *what it is → pay/don't pay → what to do next* (never read the PDF aloud).
- **Design for Indic script expansion**: give Hindi/Tamil/Telugu text generous line-height (`1.65+`) and wrapping room so badges never clip.
- **Build visible closure**: checking off the last micro-step flips the status badge to **`Settled ✓`** — ending the loop instead of leaving another open tab.

### Hackathon Execution Good Practices
- **Repo rule:** create the **public GitHub repo strictly after 11:00 AM IST** tomorrow (per Discord mods).
- **Credit guardrails:** 5-page cap, **on-demand** `Mayura` + `Bulbul` calls cached per `(doc_id, language)`, and **0-credit cached fixtures** for all 4 demo presets.
- **Leaderboard hygiene:** commit every day (Dec 25–29) for the 5-day streak, hit the 3-product cap naturally, send 2 social posts + 1 Tally feedback form — **then spend your energy on the 90% judge score**.
