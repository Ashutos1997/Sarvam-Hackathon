# Niptara — Day 2 Backlog (Performance · UI · UX)

> Created at **04:56 AM IST, Dec 25, 2026** (end of Night 1 sprint · live at [niptara.vercel.app](https://niptara.vercel.app), commit `5f1723d`).

---

## 1. Performance & Reliability

- [x] **Client-side image compression before upload:** Resize raw phone photos (`>2000px` wide) in-browser before `POST /api/analyze` so mobile uploads stay fast on 4G/5G and well below the 10 MB limit.
- [x] **Server-side caching for `Mayura` & TTS audio:** Cache translations and generated MP3s per `(doc_id, language, text_hash)` so reopening **Share with parents** or replaying audio costs **0 extra credits** and returns instantly.
- [ ] **Faster S2 feedback & real stage status:** Replace timed `2.2s / 4.8s` stepper transitions with real backend phase updates (or SSE/polling) so users never see `"Reading text and tables"` stuck after it already finished.
- [ ] **Dynamic `Sarvam Prism` prompt tuning for bills:** Verify how `FYI ONLY` vs `ACTION NEEDED` behaves on unpaid vs paid telecom/electricity/card bills so an *unpaid* bill always surfaces a due-date action card rather than hiding Reply.
- [ ] **Clean up unused `SampleCard` import/component** in `frontend/src/components/UI.tsx` if no longer referenced on S1, trimming a few extra bytes from the JS bundle.
- [ ] **Verify cold-start & timeout margins on Vercel:** Confirm `api/index.py` handles 5-page PDFs + `sarvam-105b` retry within Vercel's serverless function timeout.

---

## 2. UI Polish

- [ ] **Mobile S3 vertical rhythm audit:** Test on a real `390×844` (and `360px` small Android) screen after the Reply Composer v2 + collapsible escalation accordion + FYI closure card changes — tune padding/gaps if anything feels tight.
- [ ] **Distinct `ACTION NEEDED` bottom card on S3:** Right now `DISPUTE THIS` shows Reply Composer v2 and `FYI ONLY` hides it. Give `ACTION NEEDED` (e.g. unpaid bill / submit KYC) a cleaner **Quick Action** emphasis (amount + due date prominently framed above a collapsed or compact reply option).
- [ ] **Subtle indicator on active citation links:** Clicking `Line 4` / `Mar 2021` / `14 days` on S3 switches to the notice tab — make the matched text briefly flash/scroll into view on mobile and long multi-page PDFs.
- [ ] **Sync `Paper` `S3 · Verdict & Closure` mobile & desktop spacing** after any live mobile tweaks (keep **Paper first** rule).
- [ ] **Dark-mode check for `favicon.svg` & OG image:** Add a dedicated `1200×630` Open Graph preview image (`public/og-image.png`) so WhatsApp/Twitter/X link shares look extra sharp.

---

## 3. UX & Real-World Edge Cases

- [ ] **Test live `Share with parents` end-to-end on the 5-page Airtel bill:** Verify `Mayura` colloquial translation across all 6 languages (`hi`, `ta`, `te`, `mr`, `bn`, `kn`) + **latest TTS model** 20s MP3 playback & download on both desktop Chrome and mobile Safari/Chrome.
- [x] **Test live error states deliberately (automated stress test caught & fixed 2 real bugs!):**
  - Magic-byte check rejects corrupt/spoofed files in `<5ms` with 0 credits burned (previously returned `200 OK` after 12s).
  - Vercel 4.5 MB payload limit handled cleanly (`4 MB` PDF cap + safe `413` / non-JSON handling in `App.tsx`).
  - Verified `unsupported` (`.txt`), `too_many_pages` (6 PNGs), `mixed_types`, invalid language, and `10/10` parallel burst (`p50 347ms`).
- [x] **Live multi-page PDF keyword search / highlight:** On uploaded PDFs (`source_header` absent), highlight `doc.verdict.highlight_text` inside the clean extracted text of the matching page (and auto-jump to that page!).
- [ ] **Verify S4 voice note sync when toggling checkboxes:** Check 1 step, open **Share with parents**, play audio, confirm spoken script reflects progress cleanly.
- [x] **Clearer `"Download MP3"` label + WhatsApp share helper:** Add native Web Share API (`navigator.share`) on mobile so users can share the MP3 + summary directly to a WhatsApp family group in one tap (fallback to `Copy for WhatsApp` + `Download MP3`).
- [ ] **Check Devanagari & regional script expansion on S3/S4:** Ensure Tamil/Telugu/Bengali/Kannada translations never overflow or clip on `390px` mobile.

---

## 4. Hackathon Submission & Day 2 Checklist

- [x] Log **Day 2 commit** (keep the 5-day streak!).
- [ ] Post **Social Post #1** (`@SarvamAI` `@SarvamForDevs` `#SarvamYearEndHackathon`) with the **Family WhatsApp Group *"Beta, dekh ke bata"* → 20s MP3** story + live link.
- [ ] Start scripting the **60–90s demo video** (Insurance claim rejection OR real 5-page Airtel bill → FYI smart hide → Share with parents MP3).
