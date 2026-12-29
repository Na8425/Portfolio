(() => {
  // Theme toggle (shared with home page)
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

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('portfolio-theme');
  } catch {}
  applyTheme(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : (lightSchemeQuery.matches ? 'light' : 'dark'));

  themeToggle?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem('portfolio-theme', next);
    } catch {}
    applyTheme(next);
  });

  // Accessible screenshot lightbox (keyboard navigation + focus trap + focus restore)
  const galleryButtons = Array.from(document.querySelectorAll('[data-lightbox-index]'));
  const lightbox = document.getElementById('lightbox');

  if (galleryButtons.length && lightbox) {
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxCounter = document.getElementById('lightboxCounter');
    const closeBtn = document.getElementById('lightboxClose');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');

    const slides = galleryButtons.map(button => {
      const img = button.querySelector('img');
      return {
        src: button.dataset.src || img?.getAttribute('src') || '',
        alt: img?.getAttribute('alt') || '',
        caption: button.dataset.caption || img?.getAttribute('alt') || ''
      };
    });

    let currentIndex = 0;
    let lastTrigger = null;

    function getFocusable() {
      return Array.from(
        lightbox.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
      ).filter(el => !el.hidden && el.offsetParent !== null);
    }

    function updateSlide(index) {
      currentIndex = (index + slides.length) % slides.length;
      const slide = slides[currentIndex];
      lightboxImage.src = slide.src;
      lightboxImage.alt = slide.alt;
      lightboxCaption.textContent = slide.caption;
      lightboxCounter.textContent = `${currentIndex + 1} / ${slides.length}`;
      const showNav = slides.length > 1;
      prevBtn.hidden = !showNav;
      nextBtn.hidden = !showNav;
    }

    function openLightbox(index, trigger) {
      lastTrigger = trigger || document.activeElement;
      updateSlide(index);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
      document.addEventListener('keydown', onKeyDown);
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
        return;
      }
      if (event.key === 'ArrowRight' && slides.length > 1) {
        event.preventDefault();
        updateSlide(currentIndex + 1);
        return;
      }
      if (event.key === 'ArrowLeft' && slides.length > 1) {
        event.preventDefault();
        updateSlide(currentIndex - 1);
        return;
      }
      if (event.key === 'Tab') {
        const focusable = getFocusable();
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    galleryButtons.forEach((button, idx) => {
      button.addEventListener('click', () => openLightbox(idx, button));
    });

    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', () => updateSlide(currentIndex - 1));
    nextBtn.addEventListener('click', () => updateSlide(currentIndex + 1));

    lightbox.addEventListener('click', event => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
  }

  // Click-to-play demo clip (no autoplay, loads media only on click)
  document.querySelectorAll('[data-demo-player]').forEach(container => {
    const playBtn = container.querySelector('[data-demo-play]');
    if (!playBtn) return;

    playBtn.addEventListener('click', () => {
      const src = container.dataset.demoSrc;
      const title = container.dataset.demoTitle || 'Project demo';
      const poster = container.dataset.demoPoster || '';
      if (!src) return;

      const lower = src.toLowerCase();
      if (lower.endsWith('.gif') || lower.endsWith('.webp') || lower.endsWith('.png')) {
        const img = document.createElement('img');
        img.src = src;
        img.alt = title;
        img.className = 'demo-video';
        container.innerHTML = '';
        container.appendChild(img);
        return;
      }

      const video = document.createElement('video');
      video.src = src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.className = 'demo-video';
      video.setAttribute('aria-label', title);
      if (poster) video.poster = poster;

      container.innerHTML = '';
      container.appendChild(video);
      video.focus();
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    });
  });
})();
