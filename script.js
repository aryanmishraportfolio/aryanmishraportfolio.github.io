/* Aryan Mishra — Interactive Controls, Filters, Reader Modal & Lightbox */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileNav();
  initRevealAnimations();
  initImagePlaceholders();
  initFilterableGrid('blog-search', 'blog-filters', '.article-card', 'blog-empty');
  initFilterableGrid('interview-search', 'interview-filters', '.interview-card', 'interview-empty');
  initFilterableGrid('resource-search', 'resource-filters', '.resource-card', 'resource-empty');
  initFilterableGrid(null, 'gallery-filters', '.gallery-item', 'gallery-empty');
  initReaderModal();
  initLightbox();
  initContactForm();
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});

/* Light & Dark Mode */
function initTheme() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = saved || (prefersDark ? 'dark' : 'light');

  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      toggleBtn.textContent = theme === 'dark' ? '☀' : '☾';
    }
  };

  applyTheme(initialTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem('theme', next);
    });
  }
}

/* Mobile Menu */
function initMobileNav() {
  const btn = document.getElementById('menu-toggle');
  const nav = document.getElementById('nav-links');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(isOpen));
    btn.textContent = isOpen ? '✕' : '☰';
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = '☰';
    });
  });
}

/* Smooth Scroll Reveal */
function initRevealAnimations() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  items.forEach(el => observer.observe(el));
}

/* Clean Placeholders Until You Upload Your Own Photos */
function initImagePlaceholders() {
  const escapeXml = (str) => String(str).replace(/[<>&'"]/g, c => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;'
  }[c]));

  document.querySelectorAll('img').forEach(img => {
    const applyFallback = () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = 'true';
      const label = img.getAttribute('data-placeholder') || img.getAttribute('src') || 'Add Image';
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520">
          <rect width="800" height="520" fill="#E8F0EC"/>
          <rect x="24" y="24" width="752" height="472" fill="none" stroke="#1B4332" stroke-opacity="0.25" stroke-width="2" stroke-dasharray="8 6"/>
          <text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" fill="#1B4332" font-family="Georgia, serif" font-size="26" font-weight="600">Photograph Placeholder</text>
          <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" fill="#4A5568" font-family="sans-serif" font-size="18">Add photo: ${escapeXml(label)}</text>
        </svg>`;
      img.src = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
    };

    img.addEventListener('error', applyFallback);
    if (img.complete && img.naturalWidth === 0) applyFallback();
  });
}

/* Search & Category Filtering */
function initFilterableGrid(searchId, filterWrapId, itemSelector, emptyId) {
  const items = Array.from(document.querySelectorAll(itemSelector));
  if (!items.length) return;

  const searchInput = searchId ? document.getElementById(searchId) : null;
  const filterWrap = filterWrapId ? document.getElementById(filterWrapId) : null;
  const emptyState = emptyId ? document.getElementById(emptyId) : null;
  let activeCategory = 'all';

  const applyFilter = () => {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    let visibleCount = 0;

    items.forEach(item => {
      const categories = (item.dataset.category || '').toLowerCase().split(',').map(s => s.trim());
      const text = item.textContent.toLowerCase();
      const matchesCat = activeCategory === 'all' || categories.includes(activeCategory);
      const matchesQuery = !query || text.includes(query);

      const show = matchesCat && matchesQuery;
      item.style.display = show ? '' : 'none';
      if (show) visibleCount++;
    });

    if (emptyState) emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
  };

  if (filterWrap) {
    filterWrap.querySelectorAll('.pill').forEach(pill => {
      pill.addEventListener('click', () => {
        filterWrap.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeCategory = (pill.dataset.filter || 'all').toLowerCase();
        applyFilter();
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyFilter);
  }
}

/* Built-in Reader Modal for Articles & Interviews */
function initReaderModal() {
  const modal = document.getElementById('reader-modal');
  const titleEl = document.getElementById('reader-title');
  const metaEl = document.getElementById('reader-meta');
  const bodyEl = document.getElementById('reader-body');
  const closeBtn = document.getElementById('reader-close');
  if (!modal) return;

  document.querySelectorAll('.reader-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      titleEl.textContent = btn.dataset.title || '';
      metaEl.textContent = btn.dataset.meta || '';
      bodyEl.innerHTML = '';
      const paragraphs = (btn.dataset.body || '').split('||');
      paragraphs.forEach(text => {
        const p = document.createElement('p');
        p.textContent = text.trim();
        bodyEl.appendChild(p);
      });
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    });
  });

  const close = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  };

  if (closeBtn) closeBtn.addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

/* Gallery Lightbox */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbTitle = document.getElementById('lightbox-title');
  const lbDesc = document.getElementById('lightbox-desc');
  const closeBtn = document.getElementById('lightbox-close');
  if (!lightbox || !lbImg) return;

  document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbTitle.textContent = item.dataset.title || '';
      lbDesc.textContent = item.dataset.caption || '';
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  const close = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  };

  if (closeBtn) closeBtn.addEventListener('click', close);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

/* Contact Form (Formspree-ready with email fallback) */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (!form || !status) return;

  form.addEventListener('submit', async e => {
    const action = form.getAttribute('action') || '';
    const isConfiguredFormspree = action.includes('formspree.io/f/') && !action.includes('YOUR_FORM_ID');

    if (isConfiguredFormspree) {
      e.preventDefault();
      status.textContent = 'Sending your message...';
      try {
        const res = await fetch(action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });
        if (res.ok) {
          status.textContent = 'Thank you. Your message has been sent successfully.';
          form.reset();
        } else {
          status.textContent = 'Submission failed. Please email aryan6392581329@gmail.com directly.';
        }
      } catch {
        status.textContent = 'Network error. Please email aryan6392581329@gmail.com directly.';
      }
    } else {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const topic = document.getElementById('topic').value;
      const message = document.getElementById('message').value.trim();
      const subject = encodeURIComponent(`[Website Inquiry: ${topic}] from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\nMessage:\n${message}`);
      window.location.href = `mailto:aryan6392581329@gmail.com?subject=${subject}&body=${body}`;
      status.textContent = 'Opening your email app to send the message.';
    }
  });
}