/* ===========================
   AURORA — script.js
   =========================== */

/* ===== AURORA CANVAS ANIMATION ===== */
(function initAurora() {
  const canvas = document.getElementById('aurora-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, blobs;

  const BLOBS = [
    { x: 0.2,  y: 0.4,  r: 0.5,  hue: 108, alpha: 0.18 }, // sage green
    { x: 0.8,  y: 0.55, r: 0.45, hue: 205, alpha: 0.14 }, // steel blue
    { x: 0.5,  y: 0.25, r: 0.38, hue: 130, alpha: 0.10 }, // light green
    { x: 0.15, y: 0.75, r: 0.3,  hue: 195, alpha: 0.10 }, // pale blue
    { x: 0.88, y: 0.3,  r: 0.32, hue: 90,  alpha: 0.09 }, // yellow-green
  ];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = canvas.parentElement.offsetHeight || window.innerHeight;
    blobs = BLOBS.map(b => ({
      ...b,
      cx: b.x * W, cy: b.y * H,
      rx: b.r * W, ry: b.r * H,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0003 + Math.random() * 0.0004,
    }));
  }

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    t++;

    for (const b of blobs) {
      // Slow organic drift
      const ox = Math.sin(t * b.speed + b.phase) * W * 0.12;
      const oy = Math.cos(t * b.speed * 0.7 + b.phase + 1) * H * 0.08;
      const x = b.cx + ox;
      const y = b.cy + oy;

      // Pulsing size
      const pulse = 1 + 0.08 * Math.sin(t * b.speed * 2 + b.phase);
      const rx = b.rx * pulse;
      const ry = b.ry * pulse;

      const grad = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
      grad.addColorStop(0,   `hsla(${b.hue}, 90%, 60%, ${b.alpha})`);
      grad.addColorStop(0.4, `hsla(${b.hue}, 80%, 50%, ${b.alpha * 0.5})`);
      grad.addColorStop(1,   `hsla(${b.hue}, 70%, 40%, 0)`);

      ctx.save();
      ctx.filter = 'blur(60px)';
      ctx.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
      ctx.beginPath();
      ctx.arc(x / (rx / Math.max(rx, ry)), y / (ry / Math.max(rx, ry)), Math.max(rx, ry), 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize);
  draw();
})();


/* ===== STICKY NAVBAR ===== */
(function initNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
})();


/* ===== MOBILE HAMBURGER ===== */
(function initHamburger() {
  const btn = document.getElementById('hamburger');
  const links = document.getElementById('nav-links');
  if (!btn || !links) return;

  btn.addEventListener('click', () => {
    const open = btn.classList.toggle('open');
    links.classList.toggle('mobile-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close on link click
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      btn.classList.remove('open');
      links.classList.remove('mobile-open');
      document.body.style.overflow = '';
    });
  });
})();


/* ===== SMOOTH SCROLL (anchor links) ===== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80; // navbar height
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ===== SCROLL REVEAL ===== */
(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => observer.observe(el));
})();


/* ===== ANIMATED COUNTERS ===== */
(function initCounters() {
  const counters = document.querySelectorAll('.counter[data-target]');
  if (!counters.length) return;

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const animate = (el, target, duration = 1800) => {
    const start = performance.now();
    const update = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const value = Math.round(easeOut(progress) * target);
      el.textContent = value >= 1000
        ? value.toLocaleString()
        : value;
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        animate(el, target, target > 1000 ? 2200 : 1200);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();


/* ===== COPY BUTTON ===== */
(function initCopyBtn() {
  const btn = document.getElementById('copy-btn');
  if (!btn) return;

  const code = btn.closest('.cta-code')?.querySelector('pre code')?.innerText
    || btn.closest('.cta-code')?.querySelector('pre')?.innerText
    || '';

  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.trim());
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M20 6L9 17l-5-5"/></svg>`;
      btn.style.color = '#00f5c4';
      btn.style.borderColor = 'rgba(0,245,196,0.4)';
      setTimeout(() => {
        btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>`;
        btn.style.color = '';
        btn.style.borderColor = '';
      }, 2000);
    } catch {
      // Clipboard not available (file:// protocol)
    }
  });
})();


/* ===== FEATURE CARD HOVER GLOW TRACKING ===== */
(function initCardGlow() {
  document.querySelectorAll('.feature-card, .model-card, .pricing-card, .stat-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mouse-x', `${x}%`);
      card.style.setProperty('--mouse-y', `${y}%`);
    });
  });
})();


/* ===== ACTIVE NAV LINK ON SCROLL ===== */
(function initActiveLink() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();


/* ===== VIDEO MODAL ===== */
function openVideoModal() {
  const modal = document.getElementById('videoModal');
  const iframe = document.getElementById('videoIframe');
  if (!modal || !iframe) return;
  iframe.src = 'https://www.youtube-nocookie.com/embed/343zo4YIZ1M';
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeVideoModal(e) {
  const modal = document.getElementById('videoModal');
  const iframe = document.getElementById('videoIframe');
  if (!modal || !iframe) return;
  // Close only if clicking overlay bg or close button, not the video itself
  if (e && e.target !== modal && !e.target.closest('.video-modal-close')) return;
  modal.classList.remove('active');
  iframe.src = '';
  document.body.style.overflow = '';
}

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const modal = document.getElementById('videoModal');
    if (modal && modal.classList.contains('active')) {
      modal.classList.remove('active');
      document.getElementById('videoIframe').src = '';
      document.body.style.overflow = '';
    }
  }
});
