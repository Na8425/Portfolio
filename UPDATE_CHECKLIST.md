# Update Checklist (After Finishing a New Project)

Use this one-page checklist every time you finish a new project.

1. **Add the project to `projects.json`**
   - Fill `slug`, `name`, `featured`, `order`, `team`, `categories`, `summary`, `problem`, `approach`, `stack`, `links`, `contribution`, `learned`, `limitations`, and `sources`.
   - Include only real, measured numbers in `results`, each with a `measurement` note (never training accuracy) and a source URL.
   - Use `"associated with"` rather than `"caused by"` for statistical findings.
2. **Add visuals**
   - Save raw images in `assets/originals/` (excluded from deploy).
   - Export compressed WebP screenshots to `assets/screenshots/<slug>-*.webp`.
   - Update `screenshot`, `screenshotAlt`, `screenshotWidth`, `screenshotHeight`, and `gallery` in `projects.json`.
   - Optional: add a short demo clip in `assets/demo/<slug>.mp4` plus `demoPoster` (plays only on click).
3. **Sync Skills (if new tools were used)**
   - If you added a new tag to `stack`, place it under the right group in `SKILL_GROUPS` inside `script.js`.
4. **Update `currently.json`**
   - Swap out finished items for what you are building or learning next (or leave `items: []` to hide the section).
5. **Update `assets/resume.pdf`**
   - Export your latest resume (consider omitting your phone number) to `assets/resume.pdf`.
   - Confirm the Resume button in `index.html` is visible (not `hidden`).
6. **Rebuild generated files**
   ```bash
   node scripts/build-case-studies.mjs
   node scripts/minify.mjs
   ```
7. **Update `NOTES.md` and `sitemap.xml`**
   - Record every new number and its source in `NOTES.md`.
   - If adding a new featured case study, add its URL to `sitemap.xml`.
8. **Run checks locally**
   ```bash
   python scripts/check_links.py
   ```
9. **Commit and push to `main`**
   - Confirm both GitHub Actions workflows (Deploy + Check Links) turn green.
10. **Update external profiles**
    - Add or update your portfolio link and new project highlight on LinkedIn (Featured / Projects), your GitHub profile README, and your resume header.
