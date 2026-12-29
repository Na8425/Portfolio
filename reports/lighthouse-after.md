# Lighthouse Report — Before vs After (Phase 4)

Measured on `2026-12-25` against a local HTTP server (`127.0.0.1`) using **Lighthouse 13.9.1** and headless Chrome.

## Before & After Scores

| Page | Mode | Perf (Before → After) | A11y (Before → After) | Best Practices (Before → After) | SEO (Before → After) | CLS (Before → After) | Total Bytes (Before → After) |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| `index.html` | Mobile | **73 → 94** | 100 → **100** | 77 → **81*** | 100 → **100** | **0.688 → 0.008** | 167,843 → **161,285 B** |
| `index.html` | Desktop | 99 → **100** | 100 → **100** | 77 → **81*** | 100 → **100** | 0.047 → **0.010** | 167,842 → **161,285 B** |
| `projects/upi-growth-drivers.html` | Mobile | 99 → **100** | 100 → **100** | 77 → **81*** | 90 → **100** | 0 → **0.037** | 125,035 → **119,893 B** |
| `projects/upi-growth-drivers.html` | Desktop | 100 → **100** | 100 → **100** | 77 → **81*** | 90 → **100** | 0.001 → **0.001** | 125,034 → **119,893 B** |

\* **Why Best Practices measured `81` locally:** Checking `categories['best-practices'].auditRefs` confirmed the **only** failing audit across all 4 runs is `is-on-https` flagging `http://gc.kis.v2.scr.kaspersky-labs.com/...` — a script injected locally by Kaspersky antivirus software on this Windows machine (not present in the repository). `errors-in-console` is now completely gone. Re-run Lighthouse against the live HTTPS GitHub Pages URL in Phase 5 to measure production Best Practices directly.

## Core Web Vitals (After)

| Page | Mode | FCP | LCP | CLS |
| --- | --- | --- | --- | ---: |
| `index.html` | Mobile | 1.4 s | 2.9 s | 0.008 |
| `index.html` | Desktop | 0.4 s | 0.6 s | 0.010 |
| `projects/upi-growth-drivers.html` | Mobile | 1.2 s | 1.2 s | 0.037 |
| `projects/upi-growth-drivers.html` | Desktop | 0.4 s | 0.4 s | 0.001 |

Home page weight is **161 KB** (well under the 1.5 MB target).

## Defects Found and Fixed

1. **Mobile `CLS = 0.688` → `0.008`:** Removed initial `hidden` attribute from `#bestProof` and `#resultsGlance` and reserved responsive `min-height` space so `projects.json` populates without shifting the page.
2. **Console 404 on `/favicon.ico`:** Added `favicon.ico`, `assets/favicon.svg`, `assets/favicon-32.png`, and `assets/apple-touch-icon.png`.
3. **Label/content name mismatch:** Updated header logo to `<span class="visually-hidden">` after visible `N.`, updated `.glance-source` `aria-label` to start with `"Source:"`, and aligned project card button `aria-label`s with visible labels.
4. **Non-descriptive link text (`SEO 90 → 100` on case studies):** Replaced raw GitHub URLs in the Sources list with readable labels (e.g., `UPI-Growth-Drivers-Analysis — README.md`).
5. **Render-blocking resources:** Converted Google Fonts to non-blocking `rel="preload" as="style"` with `onload` swap + `<noscript>` fallback, and added `defer` to JS tags.
6. **Unminified assets:** Added zero-dependency `scripts/minify.mjs` producing `styles.min.css` (37.4 KB → 28.6 KB), `script.min.js` (25.8 KB → 20.9 KB), and `case-study.min.js` (6.4 KB → 4.9 KB).
7. **Unused CSS & tap targets:** Removed obsolete `.avatar-placeholder` / `.about-badge` rules, enforced `min-height: 44px` on buttons/chips/toggles/header links, and added `visibility: hidden` on closed mobile nav so offscreen links aren't keyboard-focusable.
8. **SEO & sharing:** Added canonical URLs, `1200×630` `assets/og-image.png`, Open Graph & Twitter card meta, `sitemap.xml`, `robots.txt`, JSON-LD `Person` schema (no phone number), and custom `404.html`.
9. **Case-study footer wording defect:** Removed `"Built with passion."` from `scripts/build-case-studies.mjs` and regenerated all 4 case-study pages.
10. **Optional light/dark theme toggle:** Implemented with `localStorage` persistence (`portfolio-theme`), `prefers-color-scheme` default, zero-FOUC inline init script, and WCAG AA-verified palettes (`>= 5.7:1` across tested pairs in both themes).

## Responsive Check (`360`, `414`, `768`, `1024`, `1440px`)

Tested all 6 pages (`index.html`, all 4 `projects/*.html`, `404.html`) at all 5 widths in headless Chrome: **0 horizontal overflows across 30 checks**, single `<h1>` per page, mobile nav opens & closes on `Escape`, theme toggle persists cleanly, **0 console errors**, **0 page errors**.

## Known Issues / Limitations

- `unused-css-rules` (~12–21 KiB) remains because one shared `styles.min.css` covers both the home page and case-study pages (worth keeping for single-stylesheet caching across navigation).
- `cache-insight` and `document-latency-insight` reflect the simple local Python/Node test server having no `Cache-Control` or gzip headers; GitHub Pages adds CDN compression and caching automatically.
- **Important:** Automated tools (Lighthouse/axe) catch only part of accessibility issues. Manual testing on a real phone and keyboard/screen-reader walk-through are still recommended.
