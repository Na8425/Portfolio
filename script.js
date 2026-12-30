// Theme toggle (remembers choice in localStorage; follows system default otherwise)
const themeToggle = document.getElementById('themeToggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const lightSchemeQuery = window.matchMedia('(prefers-color-scheme: light)');

function applyTheme(theme) {
  const isLight = theme === 'light';
  document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');
  if (themeToggle) {
    themeToggle.textContent = isLight ? 'Dark' : 'Light';
    themeToggle.setAttribute('aria-pressed', isLight ? 'true' : 'false');
    themeToggle.setAttribute('aria-label', isLight ? 'Dark mode (switch theme)' : 'Light mode (switch theme)');
  }
  if (themeMeta) {
    themeMeta.setAttribute('content', isLight ? '#f6f7fb' : '#0a0a0f');
  }
}

function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem('portfolio-theme');
  } catch {}
  applyTheme(saved === 'light' || saved === 'dark' ? saved : (lightSchemeQuery.matches ? 'light' : 'dark'));

  themeToggle?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem('portfolio-theme', next);
    } catch {}
    applyTheme(next);
  });

  if (typeof lightSchemeQuery.addEventListener === 'function') {
    lightSchemeQuery.addEventListener('change', event => {
      let stored = null;
      try {
        stored = localStorage.getItem('portfolio-theme');
      } catch {}
      if (!stored) applyTheme(event.matches ? 'light' : 'dark');
    });
  }
}

initTheme();

// Configure your real Formspree endpoint URL before launching:
const FORMSPREE_ENDPOINT_URL = 'FORMSPREE_ENDPOINT_URL';

// Fixed hero roles (static when prefers-reduced-motion is enabled)
const roles = ['ML', 'MLOps', 'Data Analysis', 'Software'];
const typingEl = document.getElementById('typingText');
const typingCursor = document.getElementById('typingCursor');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let typingTimer = null;
let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;

function stopTyping() {
  if (typingTimer) {
    clearTimeout(typingTimer);
    typingTimer = null;
  }
}

function typeEffect() {
  if (!typingEl || reducedMotionQuery.matches) return;
  const current = roles[roleIndex];

  if (isDeleting) {
    typingEl.textContent = current.substring(0, charIndex - 1);
    charIndex--;
  } else {
    typingEl.textContent = current.substring(0, charIndex + 1);
    charIndex++;
  }

  let speed = isDeleting ? 65 : 105;

  if (!isDeleting && charIndex === current.length) {
    speed = 1800;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    speed = 350;
  }

  typingTimer = setTimeout(typeEffect, speed);
}

function initRoles() {
  if (!typingEl) return;
  stopTyping();
  if (reducedMotionQuery.matches) {
    typingEl.textContent = roles.join(' · ');
    if (typingCursor) typingCursor.hidden = true;
    return;
  }
  roleIndex = 0;
  charIndex = 0;
  isDeleting = false;
  if (typingCursor) typingCursor.hidden = false;
  typeEffect();
}

initRoles();
if (typeof reducedMotionQuery.addEventListener === 'function') {
  reducedMotionQuery.addEventListener('change', initRoles);
}

// Header scroll effect
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 50);
});

// Mobile navigation
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

function closeMobileNav() {
  navToggle.classList.remove('open');
  navLinks.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
}

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.classList.toggle('open', isOpen);
  navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMobileNav);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navLinks.classList.contains('open')) {
    closeMobileNav();
    navToggle.focus();
  }
});

// Active nav link on scroll
const sections = document.querySelectorAll('section[id]');

function highlightNav() {
  const scrollY = window.scrollY + 120;
  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');
    const link = document.querySelector(`.nav-links a[href="#${id}"]`);
    if (scrollY >= top && scrollY < top + height) {
      document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
      link?.classList.add('active');
    }
  });
}

window.addEventListener('scroll', highlightNav);

// Scroll reveal (skipped under prefers-reduced-motion)
const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  },
  { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
);

function watchReveal(elements) {
  elements.forEach(el => {
    if (reducedMotionQuery.matches) {
      el.classList.add('visible');
      return;
    }
    el.classList.add('reveal');
    observer.observe(el);
  });
}

watchReveal(document.querySelectorAll('.section-header, .about-grid, .timeline, .contact-grid'));

// Shared helpers
const bestProofEl = document.getElementById('bestProof');
const resultsGlanceSection = document.getElementById('resultsGlance');
const resultsGlanceGrid = document.getElementById('resultsGlanceGrid');
const skillsGridEl = document.getElementById('skillsGrid');
const currentlySection = document.getElementById('currently');
const currentlyList = document.getElementById('currentlyList');
const projectGroupsEl = document.getElementById('projectGroups');
const projectFilterStatus = document.getElementById('projectFilterStatus');
const filterButtons = document.querySelectorAll('.filter-chip');

// Skill grouping mapped strictly to tags that appear in projects.json.
// Any skill not used by at least one project is omitted automatically.
const SKILL_GROUPS = [
  {
    name: 'Programming',
    skills: ['Python', 'TypeScript', 'SQL']
  },
  {
    name: 'Machine Learning',
    skills: ['PyTorch', 'ResNet18', 'scikit-learn', 'XGBoost', 'joblib']
  },
  {
    name: 'MLOps',
    skills: ['Apache Airflow', 'MLflow', 'BentoML', 'Docker', 'FastAPI', 'Prometheus', 'Grafana', 'Ollama']
  },
  {
    name: 'Data & Analytics',
    skills: ['Pandas', 'NumPy', 'statsmodels', 'SciPy', 'PostgreSQL', 'MinIO', 'pydicom', 'Matplotlib', 'Seaborn', 'Plotly', 'Power BI', 'Streamlit', 'Jupyter']
  },
  {
    name: 'AI & LLMs',
    skills: ['LLMs', 'Generative AI', 'NLP', 'LangChain', 'MCP', 'pgvector']
  },
  {
    name: 'Web & Tools',
    skills: ['React', 'React Router', 'Leaflet', 'Node.js', 'Express', 'Vite', 'Tailwind CSS', 'Socket.IO', 'Recharts', 'Redis', 'MongoDB', 'Mongoose', 'JWT']
  }
];

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function isSafeUrl(url) {
  if (!url || typeof url !== 'string') return false;
  if (url.startsWith('http://') || url.startsWith('https://')) return true;
  if (url.startsWith('projects/') || url.startsWith('assets/')) return true;
  return false;
}

function renderBestProof(projects) {
  if (!bestProofEl) return;
  // Pick the strongest featured project that has a real sourced result and case study page
  const candidate =
    projects.find(p => p.slug === 'upi-growth-drivers' && p.results?.some(r => r.featuredStat) && isSafeUrl(p.links?.caseStudy)) ||
    projects.find(p => p.featured && p.results?.length && isSafeUrl(p.links?.caseStudy));

  if (!candidate) {
    bestProofEl.hidden = true;
    return;
  }

  const stat =
    candidate.results.find(r => r.value.includes('MAPE')) ||
    candidate.results.find(r => r.featuredStat) ||
    candidate.results[0];

  bestProofEl.innerHTML = `
    <span class="best-proof-tag" id="bestProofLabel">Featured proof</span>
    <span class="best-proof-value">${escapeHtml(stat.value)}</span>
    <p class="best-proof-label">${escapeHtml(stat.glanceLabel || stat.label)}</p>
    <p class="best-proof-project">${escapeHtml(candidate.name)}</p>
    <a class="best-proof-link" href="${escapeHtml(candidate.links.caseStudy)}">Read case study &#8594;</a>`;
  bestProofEl.hidden = false;
}

function renderResultsGlance(projects) {
  if (!resultsGlanceSection || !resultsGlanceGrid) return;

  const stats = [];
  projects.forEach(project => {
    const results = Array.isArray(project.results) ? project.results : [];
    results.forEach(result => {
      if (result && result.featuredStat && result.value && isSafeUrl(result.source)) {
        stats.push({
          value: result.value,
          label: result.glanceLabel || result.label || '',
          projectName: project.name,
          caseStudy: isSafeUrl(project.links?.caseStudy) ? project.links.caseStudy : null,
          source: result.source,
          sourceLabel: result.sourceLabel || 'Source'
        });
      }
    });
  });

  if (!stats.length) {
    resultsGlanceSection.hidden = true;
    return;
  }

  resultsGlanceGrid.innerHTML = stats.slice(0, 4).map(stat => {
    const primaryHref = stat.caseStudy || stat.source;
    const isExternal = !stat.caseStudy;
    const linkAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    const projectLink = `<a class="glance-project" href="${escapeHtml(primaryHref)}"${linkAttrs}>${escapeHtml(stat.projectName)}</a>`;

    return `
      <div class="glance-card">
        <span class="glance-value">${escapeHtml(stat.value)}</span>
        <p class="glance-label">${escapeHtml(stat.label)}</p>
        <div class="glance-meta">
          ${projectLink}
          <a class="glance-source" href="${escapeHtml(stat.source)}" target="_blank" rel="noopener noreferrer" aria-label="Source: ${escapeHtml(stat.sourceLabel)} (opens in new tab)">Source &#8599;</a>
        </div>
      </div>`;
  }).join('');

  resultsGlanceSection.hidden = false;
}

function renderSkills(projects) {
  if (!skillsGridEl) return;

  const skillToProjects = new Map();
  projects.forEach(project => {
    const stack = Array.isArray(project.stack) ? project.stack : [];
    stack.forEach(skill => {
      if (!skillToProjects.has(skill)) skillToProjects.set(skill, []);
      skillToProjects.get(skill).push(project);
    });
  });

  const groupCards = SKILL_GROUPS.map(group => {
    const items = group.skills
      .filter(skill => skillToProjects.has(skill) && skillToProjects.get(skill).length > 0)
      .map(skill => {
        const backing = skillToProjects.get(skill);
        const projectLinks = backing.map(project => {
          const href = isSafeUrl(project.links?.caseStudy)
            ? project.links.caseStudy
            : (isSafeUrl(project.links?.github) ? project.links.github : null);
          if (href) {
            const ext = href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
            return `<a class="skill-project-link" href="${escapeHtml(href)}"${ext}>${escapeHtml(project.name)}</a>`;
          }
          return `<span class="skill-project-name">${escapeHtml(project.name)}</span>`;
        }).join(', ');

        return `
          <li class="skill-item">
            <span class="skill-name">${escapeHtml(skill)}</span>
            <span class="skill-projects">${projectLinks}</span>
          </li>`;
      }).join('');

    if (!items) return '';
    return `
      <div class="skill-card">
        <h3>${escapeHtml(group.name)}</h3>
        <ul class="skill-list">${items}</ul>
      </div>`;
  }).filter(Boolean);

  skillsGridEl.innerHTML = groupCards.join('');
  watchReveal(skillsGridEl.querySelectorAll('.skill-card'));
}

function projectCard(project, imageIndex) {
  const categories = Array.isArray(project.categories) ? project.categories : [];
  const badges = [];
  if (project.featured) {
    badges.push('<span class="project-badge project-badge-featured">Featured</span>');
  }
  if (project.team === true) {
    badges.push('<span class="project-badge project-badge-team">Team project</span>');
  }
  categories.forEach(category => {
    badges.push(`<span class="project-category-label">${escapeHtml(category)}</span>`);
  });

  const results = (Array.isArray(project.results) ? project.results : []).slice(0, 3);
  const resultsHtml = results.length
    ? `<ul class="project-results">${results.map(result => {
        const hasSource = isSafeUrl(result.source);
        const content = `<strong>${escapeHtml(result.value)}</strong> <span>${escapeHtml(result.label)}</span>`;
        if (hasSource) {
          return `<li>
            <a href="${escapeHtml(result.source)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(`${result.value} ${result.label} — ${result.sourceLabel || 'source'}`)}">
              ${content}
            </a>
          </li>`;
        }
        return `<li>${content}</li>`;
      }).join('')}</ul>`
    : '';

  const tags = Array.isArray(project.stack) ? project.stack : [];
  const links = project.links || {};
  const actions = [];
  if (isSafeUrl(links.github)) {
    actions.push(`<a class="btn btn-outline project-btn" href="${escapeHtml(links.github)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub repository for ${escapeHtml(project.name)}">GitHub</a>`);
  }
  if (isSafeUrl(links.live)) {
    actions.push(`<a class="btn btn-outline project-btn" href="${escapeHtml(links.live)}" target="_blank" rel="noopener noreferrer" aria-label="Live demo for ${escapeHtml(project.name)}">Live demo</a>`);
  }
  if (isSafeUrl(links.dashboard)) {
    actions.push(`<a class="btn btn-outline project-btn" href="${escapeHtml(links.dashboard)}" target="_blank" rel="noopener noreferrer" aria-label="Dashboard for ${escapeHtml(project.name)}">Dashboard</a>`);
  }
  if (isSafeUrl(links.caseStudy)) {
    actions.push(`<a class="btn btn-primary project-btn" href="${escapeHtml(links.caseStudy)}" aria-label="Case study: ${escapeHtml(project.name)}">Case study</a>`);
  }

  const imgWidth = Number.isInteger(project.screenshotWidth) && project.screenshotWidth > 0 ? project.screenshotWidth : 640;
  const imgHeight = Number.isInteger(project.screenshotHeight) && project.screenshotHeight > 0 ? project.screenshotHeight : 400;
  const primaryCategory = categories[0] || 'Project';
  const mediaHtml = project.screenshot && isSafeUrl(project.screenshot)
    ? `<div class="project-image">
        <img src="${escapeHtml(project.screenshot)}" alt="${escapeHtml(project.screenshotAlt || `${project.name} screenshot`)}" width="${imgWidth}" height="${imgHeight}" loading="lazy" decoding="async">
      </div>`
    : `<div class="project-image project-image-placeholder project-image-${(imageIndex % 4) + 1}" aria-hidden="true">
        <span class="project-placeholder-label">${escapeHtml(primaryCategory)}</span>
      </div>`;

  return `
    <article class="project-card" data-categories="${escapeHtml(categories.join('|'))}">
      ${mediaHtml}
      <div class="project-content">
        <div class="project-meta">${badges.join('')}</div>
        <h4 class="project-title">${escapeHtml(project.name)}</h4>
        <p class="project-summary">${escapeHtml(project.summary || '')}</p>
        ${resultsHtml}
        <div class="project-tags">${tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join('')}</div>
        ${actions.length ? `<div class="project-actions">${actions.join('')}</div>` : ''}
      </div>
    </article>`;
}

function renderProjectGroup(title, projects, startIndex) {
  if (!projects.length) return '';
  const cards = projects.map((project, index) => projectCard(project, startIndex + index)).join('');
  return `
    <div class="project-group">
      <h3>${escapeHtml(title)}</h3>
      <div class="projects-grid">${cards}</div>
    </div>`;
}

function applyProjectFilter(filter) {
  document.querySelectorAll('.project-card').forEach(card => {
    const categories = (card.dataset.categories || '').split('|').filter(Boolean);
    const shouldHide = filter !== 'All' && !categories.includes(filter);
    card.hidden = shouldHide;
    if (!shouldHide && filter !== 'All') {
      card.classList.add('visible');
    }
  });

  document.querySelectorAll('.project-group').forEach(group => {
    group.hidden = !group.querySelector('.project-card:not([hidden])');
  });

  filterButtons.forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.filter === filter ? 'true' : 'false');
  });

  if (projectFilterStatus) {
    const count = document.querySelectorAll('.project-card:not([hidden])').length;
    projectFilterStatus.textContent = count
      ? (filter === 'All' ? `Showing all ${count} projects.` : `Showing ${count} ${filter} projects.`)
      : `No projects in ${filter}.`;
  }
}

async function loadProjects() {
  try {
    const response = await fetch('projects.json');
    if (!response.ok) throw new Error(`projects.json returned ${response.status}`);
    const data = await response.json();
    const projects = Array.isArray(data.projects) ? [...data.projects] : [];
    projects.sort((a, b) => (a.order || 0) - (b.order || 0));

    renderBestProof(projects);
    renderResultsGlance(projects);
    renderSkills(projects);

    if (projectGroupsEl) {
      const featured = projects.filter(project => project.featured);
      const secondary = projects.filter(project => !project.featured);

      projectGroupsEl.innerHTML = [
        renderProjectGroup('Featured', featured, 0),
        renderProjectGroup('More projects', secondary, featured.length)
      ].join('');

      watchReveal(projectGroupsEl.querySelectorAll('.project-card'));
      applyProjectFilter('All');
    }
  } catch (error) {
    if (bestProofEl) bestProofEl.hidden = true;
    if (resultsGlanceSection) resultsGlanceSection.hidden = true;
    if (projectGroupsEl) {
      projectGroupsEl.innerHTML = '<p class="projects-empty">Projects could not be loaded. Serve the site over HTTP so <code>projects.json</code> can be read.</p>';
    }
    if (skillsGridEl) {
      skillsGridEl.innerHTML = '<p class="projects-empty">Skills could not be loaded.</p>';
    }
    console.error(error);
  }
}

filterButtons.forEach(button => {
  button.addEventListener('click', () => applyProjectFilter(button.dataset.filter));
});

async function loadCurrently() {
  if (!currentlySection || !currentlyList) return;
  try {
    const response = await fetch('currently.json');
    if (!response.ok) {
      currentlySection.hidden = true;
      return;
    }
    const data = await response.json();
    const items = Array.isArray(data.items)
      ? data.items.filter(item => item && item.label && item.text)
      : [];

    if (!items.length) {
      currentlySection.hidden = true;
      return;
    }

    currentlyList.innerHTML = items.map(item => {
      const linkHtml = isSafeUrl(item.link)
        ? ` <a class="cs-link" href="${escapeHtml(item.link)}"${item.link.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}>Details &#8599;</a>`
        : '';
      return `
        <li class="currently-item">
          <span class="currently-label">${escapeHtml(item.label)}</span>
          <span class="currently-text">${escapeHtml(item.text)}${linkHtml}</span>
        </li>`;
    }).join('');
    currentlySection.hidden = false;
  } catch {
    currentlySection.hidden = true;
  }
}

loadProjects();
loadCurrently();

// Copy email button
const copyEmailBtn = document.getElementById('copyEmailBtn');
const copyEmailStatus = document.getElementById('copyEmailStatus');

if (copyEmailBtn && copyEmailStatus) {
  let copyTimer = null;
  copyEmailBtn.addEventListener('click', async () => {
    const email = copyEmailBtn.dataset.email || 'nabeelahamed105@gmail.com';
    let copied = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      const temp = document.createElement('textarea');
      temp.value = email;
      temp.setAttribute('readonly', '');
      temp.style.position = 'absolute';
      temp.style.left = '-9999px';
      document.body.appendChild(temp);
      temp.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      document.body.removeChild(temp);
    }

    copyEmailBtn.textContent = copied ? 'Copied' : 'Copy failed';
    copyEmailStatus.textContent = copied
      ? `Copied ${email} to clipboard.`
      : `Could not copy automatically. Email: ${email}`;
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyEmailBtn.textContent = 'Copy email';
      copyEmailStatus.textContent = '';
    }, 3500);
  });
}

// Formspree contact form with validation, loading state, honeypot and clear status messages
const contactForm = document.getElementById('contactForm');
const formNote = document.getElementById('formNote');
const contactSubmit = document.getElementById('contactSubmit');

function setFieldError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (input) {
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
  if (error) error.textContent = message || '';
}

function validateContactForm() {
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();
  let valid = true;

  if (!name) {
    setFieldError('name', 'nameError', 'Please enter your name.');
    valid = false;
  } else {
    setFieldError('name', 'nameError', '');
  }

  if (!email) {
    setFieldError('email', 'emailError', 'Please enter your email address.');
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFieldError('email', 'emailError', 'Please enter a valid email address.');
    valid = false;
  } else {
    setFieldError('email', 'emailError', '');
  }

  if (!message) {
    setFieldError('message', 'messageError', 'Please enter a message.');
    valid = false;
  } else if (message.length < 10) {
    setFieldError('message', 'messageError', 'Please write at least 10 characters.');
    valid = false;
  } else {
    setFieldError('message', 'messageError', '');
  }

  return valid;
}

if (contactForm && formNote && contactSubmit) {
  ['name', 'email', 'message'].forEach(id => {
    const field = document.getElementById(id);
    field?.addEventListener('input', () => setFieldError(id, `${id}Error`, ''));
  });

  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    formNote.textContent = '';
    formNote.className = 'form-note';

    // Honeypot check: bots fill hidden fields
    const trap = document.getElementById('website');
    if (trap && trap.value.trim() !== '') {
      formNote.textContent = 'Message sent.';
      formNote.classList.add('success');
      contactForm.reset();
      return;
    }

    if (!validateContactForm()) {
      formNote.textContent = 'Please fix the highlighted fields above.';
      formNote.classList.add('error');
      const firstInvalid = contactForm.querySelector('[aria-invalid="true"]');
      firstInvalid?.focus();
      return;
    }

    if (
      !FORMSPREE_ENDPOINT_URL ||
      FORMSPREE_ENDPOINT_URL === 'FORMSPREE_ENDPOINT_URL'
    ) {
      formNote.textContent = 'Contact form endpoint is not configured yet. Please email nabeelahamed105@gmail.com directly.';
      formNote.classList.add('error');
      return;
    }

    contactSubmit.disabled = true;
    contactSubmit.textContent = 'Sending…';

    try {
      const response = await fetch(FORMSPREE_ENDPOINT_URL, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(contactForm)
      });

      if (response.ok) {
        formNote.textContent = 'Message sent. Thanks for reaching out.';
        formNote.classList.add('success');
        contactForm.reset();
      } else {
        const data = await response.json().catch(() => null);
        const msg =
          data && Array.isArray(data.errors) && data.errors.length
            ? data.errors.map(err => err.message).join(' ')
            : 'Could not send message. Please email nabeelahamed105@gmail.com directly.';
        formNote.textContent = msg;
        formNote.classList.add('error');
      }
    } catch {
      formNote.textContent = 'Network error. Please email nabeelahamed105@gmail.com directly.';
      formNote.classList.add('error');
    } finally {
      contactSubmit.disabled = false;
      contactSubmit.textContent = 'Send message';
    }
  });
}
