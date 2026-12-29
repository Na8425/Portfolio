# Nabeel Ahamed V K — Portfolio

Static portfolio site built with plain HTML, CSS, and JavaScript (no frameworks, no runtime dependencies, no CI build step). Deployed on GitHub Pages at:

**https://na8425.github.io/Portfolio/**

## Repository Layout

- `index.html` — Home page (Hero, Results at a glance, About, project-backed Skills, Currently, Projects, Education & Certifications, Contact).
- `projects/*.html` — Generated static case-study pages for the 4 featured projects.
- `projects.json` — Single source of truth for all project cards, results, skills mapping, and case studies.
- `currently.json` — Editable "Currently" items (section stays hidden while `items` is empty).
- `styles.css` / `script.js` / `case-study.js` — Readable source files.
- `styles.min.css` / `script.min.js` / `case-study.min.js` — Minified assets loaded by the site.
- `assets/` — Icons, `og-image.png`, and where you place `photo.jpg`, `resume.pdf`, `screenshots/`, and optional `demo/` clips. Keep raw originals in `assets/originals/` (excluded from deployment).
- `scripts/build-case-studies.mjs` — Generates `projects/*.html` from `projects.json`.
- `scripts/minify.mjs` — Generates `*.min.css` and `*.min.js`.
- `scripts/check_links.py` — Link, anchor, metadata, privacy (`9995`/`tel:`), and visible-`TODO` checker.
- `.github/workflows/deploy.yml` — Stages only public site files into `_site/` and deploys to GitHub Pages on push to `main`.
- `.github/workflows/check-links.yml` — Runs `check_links.py` on PRs, pushes to `main`, and weekly on Mondays (06:00 UTC).

## Run Locally

Serve the repo over HTTP (required so `fetch('projects.json')` works):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/`.

## Add or Update a Project

1. Add or edit the entry in `projects.json` (fields: `slug`, `name`, `featured`, `order`, `team`, `categories`, `summary`, `problem`, `approach`, `architecture`, `stack`, `results`, `links`, `contribution`, `learned`, `limitations`, `screenshot`, `screenshotAlt`, `screenshotWidth`, `screenshotHeight`, `gallery`, `demoClip`, `demoPoster`, `sources`, `todos`).
2. Save raw screenshots to `assets/originals/` and compressed WebP versions to `assets/screenshots/<slug>-*.webp`. Optional demo clips go in `assets/demo/<slug>.mp4` (with a poster image).
3. Regenerate case studies and (if you changed CSS/JS) minified assets:
   ```bash
   node scripts/build-case-studies.mjs
   node scripts/minify.mjs
   ```
4. Note: Any skill added to `stack` in `projects.json` appears in the Skills section once it is also placed in `SKILL_GROUPS` inside `script.js` (then re-run `node scripts/minify.mjs`).

## Update Resume & Profile Photo

- **Resume:** Put your latest PDF at `assets/resume.pdf` (recommended: omit your phone number from the public PDF). Remove the `hidden` attribute on the Resume link in `index.html`.
- **Profile photo:** Put your image at `assets/photo.jpg`, restore the `.about-image` markup inside `#about`, and add class `about-grid-with-photo` on `.about-grid` in `index.html`.

## Update the "Currently" Section

Edit `currently.json`:

```json
{
  "items": [
    {
      "label": "Building",
      "text": "Short factual update",
      "link": "https://example.com"
    }
  ]
}
```

Use `"link": null` if no link applies. When `items` is empty, the section hides automatically.

## Configure the Formspree Contact Form

1. Create a free form at https://formspree.io and copy its endpoint URL (`https://formspree.io/f/...`).
2. Replace `'FORMSPREE_ENDPOINT_URL'` on line 2 of `script.js`.
3. Re-run `node scripts/minify.mjs` so `script.min.js` picks up the endpoint.
4. Commit and push to `main`, then submit a test message on the live site.

## Run Checks

```bash
python scripts/check_links.py
# Or skip external HTTP checks while offline:
python scripts/check_links.py --no-external
```

Internal broken links, missing anchors, missing `<title>` / `<meta name="description">`, `9995`, `tel:`, and visible `TODO` text fail with exit code `1`. External failures are warnings only.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which copies only public site files into `_site/` (excluding `NOTES.md`, `reports/`, `scripts/`, markdown docs, `_fetch_repos.py`, and `assets/originals/`) and deploys to GitHub Pages.
