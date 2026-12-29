# Live-Site Launch Checklist

Run these checks on **https://na8425.github.io/Portfolio/** in a private/incognito window **after** pushing to `main` and waiting 1–2 minutes for GitHub Pages to deploy.

- [ ] **GitHub Actions green:** Both **Deploy to GitHub Pages** and **Check Links & Quality** succeed in the repository Actions tab.
- [ ] **Home page loads cleanly:** Hero, Featured proof card, Results at a glance (4 cards), About, Skills (all backed by projects), Projects (4 featured + 3 secondary), Education & Certifications, and Contact all render with zero console errors.
- [ ] **Filter chips:** Click `All`, `ML/MLOps`, `Data Analysis`, and `Software` and confirm counts (`7`, `4`, `2`, `3`).
- [ ] **Every case study opens:**
  - [ ] `/Portfolio/projects/opencodereview.html`
  - [ ] `/Portfolio/projects/upi-growth-drivers.html`
  - [ ] `/Portfolio/projects/self-healing-mlops.html` (shows **Team project** clearly)
  - [ ] `/Portfolio/projects/dispatch-scheduler.html`
  - [ ] Previous/Next and Back to projects links work on all four.
- [ ] **Contact form:** Submit a real test message via your configured Formspree endpoint and verify it arrives in your inbox. Also confirm empty-form and invalid-email errors show cleanly.
- [ ] **Copy email button:** Click it and confirm `"Copied nabeelahamed105@gmail.com to clipboard."` appears.
- [ ] **Resume download:** (Once `assets/resume.pdf` is uploaded and unhidden) download from the live site and confirm it opens and is your latest version.
- [ ] **No phone number visible:** Confirm your phone number does not appear anywhere on the live pages.
- [ ] **Mobile layout:** Open on a real phone, scroll every section, open/close the menu, test the light/dark theme toggle, and tap card buttons without hover.
- [ ] **Keyboard test:** Tab through the entire site (visible focus outlines on every control), open/close mobile menu with `Escape`, and (once screenshots exist) test lightbox `Esc`, arrows, and `Tab` trap.
- [ ] **Reduced motion:** Turn on reduced motion in OS settings and verify hero roles display static text (`ML · MLOps · Data Analysis · Software`).
- [ ] **Share preview:** Paste `https://na8425.github.io/Portfolio/` into LinkedIn Post Inspector (or WhatsApp) and confirm the `1200×630` preview image, title, and description render properly.
- [ ] **Custom 404 page:** Visit `https://na8425.github.io/Portfolio/does-not-exist` and confirm the custom 404 page renders with working **Go home** and **View projects** buttons.
- [ ] **Production Lighthouse check:** Run Chrome DevTools → Lighthouse on the live HTTPS URL to verify Best Practices reaches 90–100 without local antivirus injection.
- [ ] **External profiles updated:** Confirm your portfolio URL is listed in your resume header, LinkedIn Contact info/Featured section, and GitHub profile README.
