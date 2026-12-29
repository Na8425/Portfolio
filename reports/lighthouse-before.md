# Lighthouse Baseline (Before Phase 4)

Measured on `2026-12-25` against a local HTTP server (`127.0.0.1`) using **Lighthouse 13.9.1** and headless Chrome before any Phase 4 changes.

| Page | Mode | Performance | Accessibility | Best Practices | SEO | FCP | LCP | CLS | Total Bytes |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- | ---: | ---: |
| `index.html` | Mobile | **73** | 100 | **77** | 100 | 1.5 s | 2.7 s | **0.688** | 167,843 B |
| `index.html` | Desktop | 99 | 100 | **77** | 100 | 0.5 s | 0.9 s | 0.047 | 167,842 B |
| `projects/upi-growth-drivers.html` | Mobile | 99 | 100 | **77** | 90 | 1.6 s | 1.6 s | 0 | 125,035 B |
| `projects/upi-growth-drivers.html` | Desktop | 100 | 100 | **77** | 90 | 0.5 s | 0.5 s | 0.001 | 125,034 B |

## Key Baseline Defects Found

1. **Cumulative Layout Shift (`CLS = 0.688` on mobile home page):** `#bestProof` and `#resultsGlance` started `hidden` and expanded when `projects.json` loaded, pushing page content down.
2. **Console 404 error (`Best Practices = 77` on all runs):** Missing `/favicon.ico` returned HTTP 404.
3. **Label/content name mismatch (`label-content-name-mismatch`):** Header logo `aria-label` did not contain visible `"N."`, and `.glance-source` `aria-label` did not contain visible `"Source"`.
4. **Non-descriptive link text (`SEO = 90` on case studies):** Raw GitHub URLs were used as link text inside the Sources list.
5. **Render-blocking resources (~875 ms):** Google Fonts stylesheet and synchronous `<script>` tags blocked initial render.
6. **Unminified assets:** `styles.css` (~8 KiB savings) and `script.js` (~5 KiB savings).
7. **Missing SEO/sharing assets:** No canonical URL, OG/Twitter 1200×630 share image, favicon, apple-touch-icon, `sitemap.xml`, `robots.txt`, JSON-LD `Person` schema, or custom `404.html`.

> Note on local environment: `is-on-https` flagged `http://gc.kis.v2.scr.kaspersky-labs.com/...` injected locally by Kaspersky antivirus software on this machine (not part of the repository). GitHub Pages serves the production site over HTTPS.
>
> Automated accessibility tools (Lighthouse/axe) catch only a subset of accessibility issues; manual keyboard and screen-reader testing is still required.
