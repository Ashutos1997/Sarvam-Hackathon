# Niptara — Day 3 Backlog

> Started Dec 25, 2026 (`b218955`) · Live: [niptara.vercel.app](https://niptara.vercel.app)

---

## 1. Real-Time Pipeline Feedback & Reliability
- [x] **Real SSE progress on S2 (`POST /api/analyze/stream`):** Replaced timed `2.2s / 4.8s` guesses with real `parse` → `prism` → `decode` → `done` backend stage events (`/api/analyze` kept intact for curl/batch callers).
- [x] **Test unpaid vs paid bill triage (`Sarvam Prism`):** Live-tested on synthetic PDFs via `/api/analyze/stream`:
  - `fake_unpaid_bescom.pdf` → `Action needed · 94%` (`mode=pay_now`, `Due 29 Dec`, `highlight_verified=True`, `14.49s`).
  - `fake_paid_act_receipt.pdf` → `FYI only · 97%` (`mode=read_and_ignore`, `No deadline`, `highlight_verified=True`, `15.44s`).
  - *Note:* Vercel's Python runtime buffers SSE chunks until completion, so events flush together at the end (still works cleanly with 0 errors).
- [ ] **Verify Vercel cold-start & timeout margin:** Confirm a 5-page PDF + `sarvam-105b` retry completes comfortably inside Vercel's serverless timeout.

## 2. Mobile Parity & Regional Script QA
- [x] **Align `Mobile · S3 Verdict` Paper artboard** so `"If they ignore you"` accordion sits above Reply (matching live code & Desktop) and switch stamp to sentence case (`Dispute · 88%`).
- [ ] **S4 voice note sync + script overflow check:** Check 1–2 checklist steps, open **Share with parents**, verify spoken script reflects progress, and test `ta-IN` / `te-IN` / `bn-IN` / `kn-IN` on `360px` / `390px`.

## 3. Demo & Social Launch
- [ ] Post **Social Post #1** from [day2_launch_kit.md](./day2_launch_kit.md) with [thappa-showcase.mp4](./assets/thappa-showcase.mp4) (`@SarvamAI` `@SarvamForDevs` `#SarvamYearEndHackathon`).
- [ ] Record the **60–90s demo video** (sound on for the 20s Indic voice note!) and embed link at the top of `README.md`.
