# NOTES — Numbers, Sources & Open TODOs

Every number currently rendered on the site is listed here with its source.
Updated as each phase is completed.

## Case-Study Generation Strategy (Phase 2)

Case-study pages (`projects/<slug>.html`) are generated from `projects.json` using `scripts/build-case-studies.mjs` (`node scripts/build-case-studies.mjs`).
- Why static generation: per-page `<title>`, `<meta name="description">`, and Open Graph/Twitter tags work without executing JS, instant first paint, works without JS, and zero CI build step on GitHub Pages.
- Interactive lightbox and click-to-play demo video share `case-study.js` and `styles.css`.

## Every Number on the Home Page (Phase 3)

| Section | Number / Claim | Measurement Note | Source File / URL |
| --- | --- | --- | --- |
| Hero — Best proof card | `2.30% MAPE` (vs `4.81%` baseline) | Rolling-origin 7-day forecast evaluation (seasonal naive + growth vs 7-day seasonal naive) | `projects.json` ← [UPI README](https://github.com/Na8425/UPI-Growth-Drivers-Analysis/blob/main/README.md) |
| Results at a glance & UPI card | `99.23%` variance in long-term trend | STL decomposition of log daily UPI volume | `projects.json` ← [UPI README](https://github.com/Na8425/UPI-Growth-Drivers-Analysis/blob/main/README.md) |
| Results at a glance & UPI card | `2.30% MAPE` (vs `4.81%` baseline) | Rolling-origin 7-day forecast vs seasonal-naive baseline | `projects.json` ← [UPI README](https://github.com/Na8425/UPI-Growth-Drivers-Analysis/blob/main/README.md) |
| Results at a glance & Dispatch card | `0 duplicate claims` (25 workers, 200 jobs) | Automated concurrency test assertion; not production traffic | `projects.json` ← [Dispatch README](https://github.com/Na8425/dispatch-scheduler/blob/master/README.md) |
| Results at a glance & CVE card | `0.921 ROC-AUC` | Held-out 20% test split, gradient-boosted trees predicting CISA KEV membership | `projects.json` ← [CVE REPORT.md](https://github.com/Na8425/cve-risk-prediction/blob/main/REPORT.md) |
| UPI card | `+11.58%` Diwali (`associated with` daily volume change) | Newey-West HAC regression + multiple-testing correction (association, not causation) | `projects.json` ← [UPI README](https://github.com/Na8425/UPI-Growth-Drivers-Analysis/blob/main/README.md) |
| Dispatch card | `5 job types` | Implemented job types covered by end-to-end tests | `projects.json` ← [Dispatch README](https://github.com/Na8425/dispatch-scheduler/blob/master/README.md) |
| CVE secondary card | `2,770 CVEs` (`1,637` KEV + `1,133` random sample) | Merged snapshot as of 11 July 2026 | `projects.json` ← [CVE REPORT.md](https://github.com/Na8425/cve-risk-prediction/blob/main/REPORT.md) |
| About & Education timeline | `2023` to `2027`, CGPA `7.9/10` | B.Tech CSE (Data Science), SRM Institute of Science and Technology | `HEAD:resume.pdf` (git commit `ad01d9e`) |

*(Old hero stat `4+ AI Projects` was removed in Phase 3. None of the numbers above represent training accuracy.)*

## Skills Removed in Phase 3 (Not in any `projects.json` stack)

All 37 rendered skills come strictly from `projects.json` and link to the projects that use them. These old `index.html` skills were **removed** because no project's `stack` lists them:
- `Java`
- `C`
- `C++`
- `Neural Networks` (only `PyTorch` and `ResNet18` appear explicitly in `projects.json`)
- `Transfer Learning`
- `EDA`
- `HTML`
- `CSS`
- `JavaScript` (`TypeScript`, `React`, `Node.js`, `Express`, `Vite`, `Tailwind CSS` are listed instead)

If any of your projects genuinely use these and you want them displayed, add them to that project's `stack` array in `projects.json` and add them to `SKILL_GROUPS` in `script.js`.

## WCAG AA Contrast Fixes (Phase 3)

- `--accent`: `#6c63ff` → `#5850e6` (white text on buttons/active filter chips raised from `4.32:1` [FAIL] to `5.67:1` [PASS AA])
- `--text-muted`: `#8888a0` → `#9b9bb3` (on `#1a1a26` surface raised from `4.98:1` to `6.34:1`)
- `--accent-light`: `#8b85ff` → `#a5a0ff` (on `#1a1a26` surface raised from `5.65:1` to `7.44:1`)

## Privacy & Copy Checks (Phase 3)

- Phone number (`9995`): **0 matches** across all HTML, CSS, JS, and JSON site files. *(Reminder: `HEAD:resume.pdf` still contains your phone number — consider exporting a phone-free public PDF when placing `assets/resume.pdf`.)*
- `tel:` links: **0 matches** across all site files.
- Banned phrases (`passionate`, `cutting-edge`, `results-driven`, `passion`): **0 matches** across `index.html`, `script.js`, `scripts/build-case-studies.mjs`, and all 4 `projects/*.html` pages (cleaned case-study footer in Phase 4).

## Phase 4 Quality Summary

- Lighthouse before/after saved in [reports/lighthouse-before.md](reports/lighthouse-before.md) and [reports/lighthouse-after.md](reports/lighthouse-after.md).
- Home mobile Performance improved **73 → 94** (`CLS` **0.688 → 0.008**); Case study SEO improved **90 → 100**; Accessibility **100** across all 4 runs.
- Best Practices measured **81** locally solely because Kaspersky injects `http://gc.kis.v2.scr.kaspersky-labs.com/...` on this machine (zero repo errors; verify on live HTTPS GitHub Pages in Phase 5).
- Regenerate minified assets after editing `styles.css`, `script.js`, or `case-study.js` by running `node scripts/minify.mjs`.
- Regenerate case-study pages after editing `projects.json` or `scripts/build-case-studies.mjs` by running `node scripts/build-case-studies.mjs`.
- Added SEO & sharing assets: `assets/og-image.png` (`1200×630`), `assets/favicon.svg`, `assets/favicon-32.png`, `assets/apple-touch-icon.png`, `favicon.ico`, `sitemap.xml`, `robots.txt`, `404.html`, JSON-LD `Person` schema (no phone number), and light/dark theme toggle (WCAG AA verified in both themes).

## Formspree Setup Instructions

1. Create a free account at `https://formspree.io`.
2. Create a new form and copy its endpoint URL (looks like `https://formspree.io/f/xxxxxxx`).
3. Open `script.js`, line 2, and replace `'FORMSPREE_ENDPOINT_URL'` with your real URL:
   ```js
   const FORMSPREE_ENDPOINT_URL = 'https://formspree.io/f/your-form-id';
   ```
4. Commit and push to `main`, then submit a test message on the live site to confirm it arrives in your inbox.

## Architecture Diagrams — Please Check These

- **OpenCodeReview** (`projects/opencodereview.html`) — **check this**
- **UPI Growth Drivers Analysis** (`projects/upi-growth-drivers.html`) — **check this**
- **Dispatch** (`projects/dispatch-scheduler.html`) — **check this**
- **Self-Healing MLOps Pipeline** (`projects/self-healing-mlops.html`) — **check this** (4-zone architecture summarized from `Sriram1918/Self-Healing-Healthcare-MLOps-Pipeline` README)

## Self-Healing MLOps Pipeline Update (2026-12-29)

- Found the real repository hyperlink embedded inside `assets/resume.pdf`: `https://github.com/Sriram1918/Self-Healing-Healthcare-MLOps-Pipeline` (`HTTP 200 OK`).
- Populated `projects/self-healing-mlops.html` with Problem, Approach, 4-zone Architecture (`check this`), Results (`0.962 validation AUC`, `94.1% sensitivity`, `0.929 F1-score` — sourced from `assets/resume.pdf`), honest Team project attribution (GitHub contributors list shows only `Sriram1918`), Limitations (simulated PHI disclaimer, 3.9 GB RSNA dataset excluded), and Sources.
- **Still needed from Nabeel:** exact module-by-module description of what *you personally* built, confirmation that `94.1%` sensitivity and `0.929` F1 are on the same validation set as `0.962` AUC, confirmation of LangChain/Prometheus/Grafana in the repo, and 2–3 sentences on what you learned.

## All-Projects Case Study Rewrite (2026-12-29)

Expanded case studies to cover **all 7 projects** (`projects/*.html`, added to `sitemap.xml`) in clear, plain English backed directly by each project's live GitHub README / `REPORT.md`:
- **OpenCodeReview:** Added `10 OWASP categories`, `4 LLM providers` (README), and `6 core services` (README docker-compose tree; note `assets/resume.pdf` mentions 8 services and `.env.example` includes `custom_ml` + Gemini key).
- **UPI Growth Drivers Analysis:** Added `2,054` daily / `128` monthly records, `0.0037%` reconciliation, `+208.3%` volume / `-23.0%` ticket size (`2022–2025`), `116.6%–144.4%` frequency share, `Holi -4.54%`, `0 / 14` policy events conclusive, `11/11` tests passing — all verbatim from `UPI-Growth-Drivers-Analysis/README.md`.
- **Self-Healing MLOps Pipeline:** Added `5 agents` (both README and resume) alongside `0.962 AUC`, `94.1% sensitivity`, `0.929 F1` (`assets/resume.pdf`).
- **Dispatch:** Expanded problem/highlights/architecture/limitations directly from `dispatch-scheduler/README.md` (`FOR UPDATE SKIP LOCKED`, `0 duplicate claims`, `5 job types`).
- **CVE Risk Analysis:** Full case study page added with `2,770 CVEs`, `0.921 ROC-AUC`, `0.950 PR-AUC`, `0.857 F1`, negative regression (`R² = -0.063` linear, `-0.132` RF), and Cluster 4 (`92%` exploit rate vs Cluster 2 `82%`) from `cve-risk-prediction/REPORT.md`.
- **FarmConnect:** Full case study page added from `FarmConnect/README.md` (with live Vercel demo `https://farm-connect-eta.vercel.app`).
- **AI Mock Interview System:** Clean honest page generated; details remain minimal until repo URL and sourced results are supplied.

## Charts Added & Two Repos Added (2026-12-31)

- Downloaded **11 real generated charts** from the project GitHub repos into `assets/originals/` (excluded from GitHub Pages deploy) and compressed to **WebP** (~399 KB total) in `assets/screenshots/`, wired into both project cards and interactive lightbox galleries:
  - **UPI Growth Drivers Analysis:** 4 WebP charts (`trend`, `festivals`, `backtest`, `forecast`)
  - **CVE Risk Analysis:** 4 WebP charts (`models`, `features`, `clusters`, `timeseries`)
  - **Battery Health:** 3 WebP charts (`models`, `soh`, `preds`)
- Added **`EV Battery Health Prediction`** (`projects/battery-health.html`) from `Na8425/Battery-health`: `34` NASA batteries, `1,415` rows, `n_test = 211` battery-level held-out rows; metrics from `outputs/metrics.json` (Random Forest `R² 0.352`, MAE `6.84`, RMSE `10.80`; XGBoost `R² 0.066`; MLP `R² -6.03`).
- Added **`Urban Air Quality Forecasting (ST-GCN)`** (`projects/urban-air-quality-stgcn.html`) from `Na8425/Urban-Air-Quality-STGCN` (`master` branch): `12` Delhi-NCR CPCB stations, ChebConv `K=3` + GLU temporal architecture; no benchmark numbers shown because the repo's Results table is currently empty.

## Numbers Intentionally Excluded (Need Confirmation / Source)

- **AI Mock Interview System — "60% cut in feedback time"** (in `HEAD:resume.pdf`, no repo/methodology source).
- **Self-Healing MLOps Pipeline — "93.2"** (truncated line in `HEAD:resume.pdf`).
- **OpenCodeReview — LLM provider count** (`README.md` vs `.env.example` mismatch).

## Phase 5 Final Audit Summary (2026-12-25)

- **Deploy workflow (`.github/workflows/deploy.yml`):** Stages only public site files into `_site/` (`index.html`, `404.html`, `favicon.ico`, `robots.txt`, `sitemap.xml`, `projects.json`, `currently.json`, `styles.min.css`, `script.min.js`, `case-study.min.js`, `projects/`, and `assets/` minus `assets/originals/`). Excludes `NOTES.md`, `README.md`, `UPDATE_CHECKLIST.md`, `LAUNCH_CHECKLIST.md`, `reports/`, `scripts/`, `_fetch_repos.py`, and `RESUME_INSTRUCTIONS.txt`.
- **Link & quality checker (`scripts/check_links.py` + `.github/workflows/check-links.yml`):** Runs on PRs, pushes to `main`, and weekly (Mondays 06:00 UTC). Verified `0` errors across 6 HTML pages and 21 external URLs (only warnings: hidden `assets/resume.pdf` button awaiting PDF, LinkedIn HTTP 999 bot-block, and bare Google Fonts preconnect origins — preconnect origins are now skipped in `check_links.py`).
- **Subpath `/Portfolio/` test:** Staged `_site/` served under `http://127.0.0.1:<port>/Portfolio/` loaded home page, all 4 case studies, and custom `404.html` with `0` unexpected 404s and `0` console errors.
- **`resume.pdf` status:** Neither `resume.pdf` nor `assets/resume.pdf` exists in the working tree. The last committed copy (`HEAD:resume.pdf`) is **91,229 bytes**, committed `2026-05-31 03:54:27 +0530` (`ad01d9e`).
- **Broken visible links:** `0` | **Missing titles/descriptions:** `0` on content pages (`404.html` intentionally uses `noindex` with `<title>`) | **Visible `TODO` markers:** `0` | **Unsourced numbers:** `0` | **`9995`/`tel:` hits:** `0`.
- **Missing images:** Profile photo (`assets/photo.jpg`) and project screenshots (`assets/screenshots/*`) are not provided yet; affected sections/slots stay cleanly hidden or use neutral gradient placeholders with zero broken `<img>` tags.

## Missing Assets & Open TODOs

- [ ] **`assets/resume.pdf`:** Upload your latest PDF here, then remove the `hidden` attribute on the Hero Resume button in `index.html` (and optionally add one in About).
- [ ] **`assets/photo.jpg`:** Add your profile photo, then restore the `.about-image` markup and add class `about-grid-with-photo` on `.about-grid` in `index.html`.
- [ ] **`currently.json`:** Currently empty (`"items": []`), so `#currently` stays hidden. Add 2–3 real items as `{ "label": "Building", "text": "...", "link": "https://... or null" }`.
- [ ] **Formspree endpoint:** Replace `FORMSPREE_ENDPOINT_URL` in `script.js`.
- [ ] **Certification dates & extra cert:** No dates were added to the Education & Certifications timeline (only `2023 – 2027` for the degree). Share dates if you want them shown. Also confirm whether to add `Google Play Academy App Listing Certificate` (present in `HEAD:resume.pdf`).
- [ ] **Screenshots & optional demos:** None exist yet in `assets/screenshots/` or `assets/demo/` for the 7 projects.
- [ ] **Self-Healing MLOps Pipeline (team project):** Share repo URL, your personal contribution, architecture, results/measurement note (clarifying `93.2`), learned, and limitations.
- [ ] **AI Mock Interview System:** Share repo URL, confirm stack, confirm/drop `60%` claim.
- [ ] **OpenCodeReview:** Confirm exact LLM providers, any measured results, and solo/team status.
- [ ] **"What I learned" entries:** Currently `null` for all projects.
- [ ] **Case-study footer wording:** Remove `"Built with passion."` from `scripts/build-case-studies.mjs` and regenerate in Phase 4.
- [ ] **Scratch file `_fetch_repos.py`:** Remove or exclude from GitHub Pages deploy in Phase 5.
