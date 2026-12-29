import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));
const projectsPath = join(rootDir, 'projects.json');
const outDir = join(rootDir, 'projects');

const data = JSON.parse(readFileSync(projectsPath, 'utf-8'));
const allProjects = [...data.projects].sort((a, b) => (a.order || 0) - (b.order || 0));
const caseStudies = allProjects.filter(p => p.links && p.links.caseStudy === `projects/${p.slug}.html`);

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function isSafeHttpUrl(url) {
  return typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://'));
}

function resolveAssetPath(path) {
  if (!path || typeof path !== 'string') return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('../')) {
    return path;
  }
  return `../${path.replace(/^\//, '')}`;
}

function renderArchitecture(arch) {
  if (!arch) return '';
  if (arch.image) {
    const w = Number.isInteger(arch.width) ? arch.width : 880;
    const h = Number.isInteger(arch.height) ? arch.height : 440;
    const caption = arch.caption
      ? `<figcaption class="cs-arch-caption">${esc(arch.caption)}</figcaption>`
      : '';
    return `
      <section class="cs-section" aria-labelledby="arch-heading">
        <h2 id="arch-heading">Architecture</h2>
        <figure class="cs-arch-figure">
          <img src="${esc(resolveAssetPath(arch.image))}" alt="${esc(arch.alt || 'Architecture diagram')}" width="${w}" height="${h}" loading="lazy" decoding="async">
          ${caption}
        </figure>
      </section>`;
  }

  if (Array.isArray(arch.nodes) && arch.nodes.length) {
    const steps = arch.nodes
      .map((node, index) => {
        const arrow =
          index < arch.nodes.length - 1
            ? '<span class="cs-arch-arrow" aria-hidden="true">&#8594;</span>'
            : '';
        return `
          <li class="cs-arch-step">
            <div class="cs-arch-box">
              <strong>${esc(node.title)}</strong>
              <span>${esc(node.detail)}</span>
            </div>
            ${arrow}
          </li>`;
      })
      .join('');

    const sourceLink = isSafeHttpUrl(arch.source)
      ? ` <a class="cs-link" href="${esc(arch.source)}" target="_blank" rel="noopener noreferrer">Source README &#8599;</a>`
      : '';

    return `
      <section class="cs-section" aria-labelledby="arch-heading">
        <h2 id="arch-heading">Architecture</h2>
        <figure class="cs-arch-figure">
          <ol class="cs-arch-flow" aria-label="Architecture flow">
            ${steps}
          </ol>
          <figcaption class="cs-arch-caption">${esc(arch.caption || '')}${sourceLink}</figcaption>
        </figure>
      </section>`;
  }

  return '';
}

function renderResults(results) {
  if (!Array.isArray(results) || !results.length) return '';
  const cards = results
    .map(r => {
      const measureHtml = r.measurement
        ? `<p class="cs-result-measure">${esc(r.measurement)}</p>`
        : '';
      const sourceHtml = isSafeHttpUrl(r.source)
        ? `<a class="cs-link" href="${esc(r.source)}" target="_blank" rel="noopener noreferrer">${esc(r.sourceLabel || 'Source')} &#8599;</a>`
        : (r.sourceLabel ? `<span class="cs-source-note">Source: ${esc(r.sourceLabel)}</span>` : '');
      return `
        <div class="cs-result-card">
          <span class="cs-result-value">${esc(r.value)}</span>
          <p class="cs-result-label">${esc(r.label)}</p>
          ${measureHtml}
          ${sourceHtml}
        </div>`;
    })
    .join('');

  return `
    <section class="cs-section" aria-labelledby="results-heading">
      <h2 id="results-heading">Results</h2>
      <div class="cs-results-grid">${cards}</div>
    </section>`;
}

function renderGallery(gallery) {
  if (!Array.isArray(gallery) || !gallery.length) return '';
  const items = gallery
    .map((item, idx) => {
      const w = Number.isInteger(item.width) ? item.width : 1280;
      const h = Number.isInteger(item.height) ? item.height : 800;
      const src = resolveAssetPath(item.src);
      const caption = item.caption || item.alt || '';
      return `
        <button type="button" class="gallery-item" data-lightbox-index="${idx}" data-src="${esc(src)}" data-caption="${esc(caption)}" aria-label="Open screenshot ${idx + 1}: ${esc(item.alt || caption)}">
          <img src="${esc(src)}" alt="${esc(item.alt || caption)}" width="${w}" height="${h}" loading="lazy" decoding="async">
          ${caption ? `<span class="gallery-caption">${esc(caption)}</span>` : ''}
        </button>`;
    })
    .join('');

  return `
    <section class="cs-section" aria-labelledby="gallery-heading">
      <h2 id="gallery-heading">Screenshots</h2>
      <div class="cs-gallery-grid">${items}</div>
    </section>
    <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Screenshot gallery viewer" hidden>
      <div class="lightbox-dialog">
        <div class="lightbox-toolbar">
          <span class="lightbox-counter" id="lightboxCounter" aria-live="polite"></span>
          <button type="button" class="lightbox-btn" id="lightboxClose" aria-label="Close gallery">Close &#215;</button>
        </div>
        <div class="lightbox-stage">
          <button type="button" class="lightbox-btn" id="lightboxPrev" aria-label="Previous screenshot">&#8592;</button>
          <img class="lightbox-image" id="lightboxImage" src="" alt="">
          <button type="button" class="lightbox-btn" id="lightboxNext" aria-label="Next screenshot">&#8594;</button>
        </div>
        <p class="lightbox-caption" id="lightboxCaption"></p>
      </div>
    </div>`;
}

function renderDemo(project) {
  if (!project.demoClip) return '';
  const src = resolveAssetPath(project.demoClip);
  const poster = project.demoPoster ? resolveAssetPath(project.demoPoster) : '';
  const posterHtml = poster
    ? `<img class="demo-poster" src="${esc(poster)}" alt="${esc(project.name)} demo preview" width="1280" height="720" loading="lazy" decoding="async">`
    : '';
  return `
    <section class="cs-section" aria-labelledby="demo-heading">
      <h2 id="demo-heading">Demo clip</h2>
      <div class="demo-player" data-demo-player data-demo-src="${esc(src)}" data-demo-poster="${esc(poster)}" data-demo-title="${esc(project.name)} demo">
        ${posterHtml}
        <button type="button" class="demo-play-btn" data-demo-play aria-label="Play ${esc(project.name)} demo clip">
          <span class="demo-play-icon" aria-hidden="true">&#9654;</span>
          <span>Play demo</span>
        </button>
      </div>
    </section>`;
}

function formatSourceLabel(url) {
  try {
    const u = new URL(url);
    if (u.hostname === 'github.com') {
      const parts = u.pathname.split('/').filter(Boolean);
      const repo = parts[1] || 'Repository';
      if (parts.length >= 5 && parts[2] === 'blob') {
        const filePath = parts.slice(4).join('/');
        return `${repo} — ${filePath}`;
      }
      return `${repo} — GitHub repository`;
    }
    return u.hostname + (u.pathname && u.pathname !== '/' ? u.pathname : '');
  } catch {
    return url;
  }
}

function renderSources(sources) {
  const urls = (Array.isArray(sources) ? sources : []).filter(isSafeHttpUrl);
  if (!urls.length) return '';
  const items = urls
    .map(url => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(formatSourceLabel(url))}</a></li>`)
    .join('');
  return `
    <section class="cs-section" aria-labelledby="sources-heading">
      <h2 id="sources-heading">Sources</h2>
      <ul class="cs-sources">${items}</ul>
    </section>`;
}

function renderHighlights(highlights) {
  if (!Array.isArray(highlights) || !highlights.length) return '';
  const items = highlights.map(item => `<li>${esc(item)}</li>`).join('');
  return `
    <section class="cs-section" aria-labelledby="highlights-heading">
      <h2 id="highlights-heading">Key highlights</h2>
      <ul class="cs-highlights">${items}</ul>
    </section>`;
}

function buildPage(project, index) {
  const prev = caseStudies[(index - 1 + caseStudies.length) % caseStudies.length];
  const next = caseStudies[(index + 1) % caseStudies.length];
  const categories = Array.isArray(project.categories) ? project.categories : [];
  const badges = [
    project.featured
      ? '<span class="project-badge project-badge-featured">Featured</span>'
      : '<span class="project-badge">Project</span>',
    ...(project.team === true ? ['<span class="project-badge project-badge-team">Team project</span>'] : []),
    ...categories.map(c => `<span class="project-category-label">${esc(c)}</span>`)
  ].join('');

  const links = project.links || {};
  const actionButtons = [];
  if (isSafeHttpUrl(links.github)) {
    actionButtons.push(`<a class="btn btn-primary" href="${esc(links.github)}" target="_blank" rel="noopener noreferrer">GitHub &#8599;</a>`);
  }
  if (isSafeHttpUrl(links.live)) {
    actionButtons.push(`<a class="btn btn-outline" href="${esc(links.live)}" target="_blank" rel="noopener noreferrer">Live demo &#8599;</a>`);
  }
  if (isSafeHttpUrl(links.dashboard)) {
    actionButtons.push(`<a class="btn btn-outline" href="${esc(links.dashboard)}" target="_blank" rel="noopener noreferrer">Dashboard &#8599;</a>`);
  }

  const stackTags = (Array.isArray(project.stack) ? project.stack : [])
    .map(tag => `<span>${esc(tag)}</span>`)
    .join('');

  const todoComment = Array.isArray(project.todos) && project.todos.length
    ? `<!-- TODO:\n${project.todos.map(t => `  - ${t.replaceAll('--', '-')}`).join('\n')}\n-->`
    : '';

  const ogImageUrl = project.screenshot
    ? (project.screenshot.startsWith('http')
        ? project.screenshot
        : `https://na8425.github.io/Portfolio/${project.screenshot.replace(/^\//, '')}`)
    : 'https://na8425.github.io/Portfolio/assets/og-image.png';
  const ogImage = `\n  <meta property="og:image" content="${esc(ogImageUrl)}">\n  <meta property="og:image:width" content="1200">\n  <meta property="og:image:height" content="630">`;
  const twitterCard = 'summary_large_image';

  const teamBanner = project.team === true && !project.contribution
    ? `<p class="cs-notice"><strong>Team project.</strong></p>`
    : '';

  const demoNoteBanner = !isSafeHttpUrl(links.live) && project.demoNote
    ? `<p class="cs-demo-note">${esc(project.demoNote)}</p>`
    : '';

  const contributionSection = project.contribution
    ? `<section class="cs-section" aria-labelledby="contribution-heading">
        <h2 id="contribution-heading">What I built</h2>
        <div class="cs-callout${project.team === true ? ' cs-callout-team' : ''}">
          ${project.team === true ? '<span class="cs-callout-label">Team project</span>' : ''}
          <p>${esc(project.contribution)}</p>
        </div>
      </section>`
    : '';

  const problemSection = project.problem
    ? `<section class="cs-section" aria-labelledby="problem-heading">
        <h2 id="problem-heading">Problem</h2>
        <p>${esc(project.problem)}</p>
      </section>`
    : '';

  const approachSection = project.approach
    ? `<section class="cs-section" aria-labelledby="approach-heading">
        <h2 id="approach-heading">Approach</h2>
        <p>${esc(project.approach)}</p>
      </section>`
    : '';

  const learnedSection = project.learned
    ? `<section class="cs-section" aria-labelledby="learned-heading">
        <h2 id="learned-heading">What I learned</h2>
        <p>${esc(project.learned)}</p>
      </section>`
    : '';

  const limitationsSection = project.limitations
    ? `<section class="cs-section" aria-labelledby="limitations-heading">
        <h2 id="limitations-heading">Limitations</h2>
        <p>${esc(project.limitations)}</p>
      </section>`
    : '';

  const pageTitle = `${project.name} — Case Study | Nabeel Ahamed V K`;
  const description = project.summary || `Case study for ${project.name} by Nabeel Ahamed V K.`;
  const pageUrl = `https://na8425.github.io/Portfolio/projects/${project.slug}.html`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(pageUrl)}">
  <meta name="theme-color" content="#0a0a0f">
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="../assets/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="../assets/apple-touch-icon.png">
  <meta property="og:title" content="${esc(pageTitle)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${esc(pageUrl)}">${ogImage}
  <meta name="twitter:card" content="${twitterCard}">
  <meta name="twitter:title" content="${esc(pageTitle)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(ogImageUrl)}">
  <script>
    (function(){try{var t=localStorage.getItem('portfolio-theme');var d=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.setAttribute('data-theme',t==='light'||t==='dark'?t:d);}catch(e){}})();
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap" onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet"></noscript>
  <link rel="stylesheet" href="../styles.min.css">
</head>
<body>
  <a href="#main-content" class="skip-link">Skip to main content</a>
  <div class="bg-gradient"></div>
  <div class="bg-grid"></div>

  <header class="header cs-header">
    <nav class="nav container" aria-label="Primary">
      <a href="../index.html" class="logo">N<span>.</span><span class="visually-hidden"> — Home</span></a>
      <div class="nav-end">
        <ul class="nav-links">
          <li><a href="../index.html#projects">Projects</a></li>
          <li><a href="../index.html#about">About</a></li>
          <li><a href="../index.html#contact">Contact</a></li>
        </ul>
        <button type="button" class="theme-toggle" id="themeToggle" aria-label="Light mode (switch theme)" aria-pressed="false">Light</button>
      </div>
    </nav>
  </header>

  <main id="main-content" class="cs-main">
    <article class="cs-container">
      ${todoComment}
      <nav class="cs-breadcrumb" aria-label="Breadcrumb">
        <a href="../index.html">Home</a>
        <span aria-hidden="true">/</span>
        <a href="../index.html#projects">Projects</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">${esc(project.name)}</span>
      </nav>

      <header class="cs-hero">
        <div class="project-meta">${badges}</div>
        <h1 class="cs-title">${esc(project.name)}</h1>
        <p class="cs-summary">${esc(project.summary || '')}</p>
        ${teamBanner}
        ${actionButtons.length ? `<div class="cs-actions">${actionButtons.join('')}</div>` : ''}
        ${demoNoteBanner}
        ${stackTags ? `<div class="cs-tags" aria-label="Tech stack">${stackTags}</div>` : ''}
      </header>

      ${problemSection}
      ${renderHighlights(project.highlights)}
      ${approachSection}
      ${renderArchitecture(project.architecture)}
      ${renderResults(project.results)}
      ${contributionSection}
      ${learnedSection}
      ${limitationsSection}
      ${renderGallery(project.gallery)}
      ${renderDemo(project)}
      ${renderSources(project.sources)}

      <nav class="cs-pager" aria-label="Case study navigation">
        <a class="cs-pager-prev" href="${esc(prev.slug)}.html">
          <span class="cs-pager-label">&#8592; Previous project</span>
          <span class="cs-pager-title">${esc(prev.name)}</span>
        </a>
        <a class="btn btn-outline cs-pager-home" href="../index.html#projects">Back to projects</a>
        <a class="cs-pager-next" href="${esc(next.slug)}.html">
          <span class="cs-pager-label">Next project &#8594;</span>
          <span class="cs-pager-title">${esc(next.name)}</span>
        </a>
      </nav>
    </article>
  </main>

  <footer class="footer">
    <div class="container footer-content">
      <p>&copy; 2026 Nabeel Ahamed V K.</p>
      <div class="footer-links">
        <a href="https://github.com/Na8425" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="https://www.linkedin.com/in/nabeel-ahamed-v-k-216730305/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="#main-content">Back to top</a>
      </div>
    </div>
  </footer>

  <script src="../case-study.min.js" defer></script>
</body>
</html>
`;
}

mkdirSync(outDir, { recursive: true });

caseStudies.forEach((project, idx) => {
  const outPath = join(outDir, `${project.slug}.html`);
  writeFileSync(outPath, buildPage(project, idx), 'utf-8');
  console.log(`Generated ${outPath}`);
});
