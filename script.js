'use strict';

/* ─── HEADER SCROLL BEHAVIOR ─────────────────────────────── */
(function () {
  const header = document.getElementById('site-header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ─── BEFORE / AFTER SLIDER ──────────────────────────────── */
class BeforeAfterSlider {
  constructor(el) {
    this.el = el;
    this.after = el.querySelector('.ba-after');
    this.handle = el.querySelector('.ba-handle');
    this.isDragging = false;
    this.position = 50;

    this._onMouseMove = this._onMouseMove.bind(this);
    this._onMouseUp = this._onMouseUp.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onTouchEnd = this._onTouchEnd.bind(this);

    this._init();
  }

  _init() {
    this.handle.setAttribute('role', 'slider');
    this.handle.setAttribute('tabindex', '0');
    this.handle.setAttribute('aria-label', 'Tërhiq për të krahasuar Para / Pas');
    this.handle.setAttribute('aria-valuemin', '0');
    this.handle.setAttribute('aria-valuemax', '100');
    this.handle.setAttribute('aria-valuenow', '50');

    this._setPosition(50);

    this.el.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.el.classList.add('dragging');
      this._updateFromX(e.clientX);
      e.preventDefault();
    });

    this.el.addEventListener('touchstart', (e) => {
      this.isDragging = true;
      this.el.classList.add('dragging');
      this._updateFromX(e.touches[0].clientX);
    }, { passive: false });

    document.addEventListener('mousemove', this._onMouseMove);
    document.addEventListener('mouseup', this._onMouseUp);
    document.addEventListener('touchmove', this._onTouchMove, { passive: false });
    document.addEventListener('touchend', this._onTouchEnd);

    this._playHint();

    this.handle.addEventListener('keydown', (e) => {
      const step = 5;
      if (e.key === 'ArrowLeft') {
        this._setPosition(Math.max(0, this.position - step));
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        this._setPosition(Math.min(100, this.position + step));
        e.preventDefault();
      }
    });
  }

  _onMouseMove(e) {
    if (!this.isDragging) return;
    this._updateFromX(e.clientX);
  }

  _onMouseUp() {
    this.isDragging = false;
    this.el.classList.remove('dragging');
  }

  _onTouchMove(e) {
    if (!this.isDragging) return;
    e.preventDefault();
    this._updateFromX(e.touches[0].clientX);
  }

  _onTouchEnd() {
    this.isDragging = false;
    this.el.classList.remove('dragging');
  }

  _playHint() {
    const delay = 1000 + Math.random() * 600;
    setTimeout(() => {
      if (this.isDragging) return;
      this._setPosition(35);
      setTimeout(() => {
        if (this.isDragging) return;
        this._setPosition(65);
        setTimeout(() => {
          if (this.isDragging) return;
          this._setPosition(50);
        }, 380);
      }, 380);
    }, delay);
  }

  _updateFromX(clientX) {
    const rect = this.el.getBoundingClientRect();
    const x = clientX - rect.left;
    const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
    this._setPosition(pct);
  }

  _setPosition(pct) {
    this.position = pct;
    this.after.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    this.handle.style.left = `${pct}%`;
    this.handle.setAttribute('aria-valuenow', Math.round(pct));
  }

  destroy() {
    document.removeEventListener('mousemove', this._onMouseMove);
    document.removeEventListener('mouseup', this._onMouseUp);
    document.removeEventListener('touchmove', this._onTouchMove);
    document.removeEventListener('touchend', this._onTouchEnd);
  }
}

document.querySelectorAll('.before-after').forEach((el) => {
  new BeforeAfterSlider(el);
});

/* ─── SCROLL FADE-IN (IntersectionObserver) ──────────────── */
(function () {
  const els = document.querySelectorAll('.fade-up');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  els.forEach((el) => observer.observe(el));
})();

/* ─── SMOOTH ANCHOR NAV (offset for fixed header) ────────── */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const targetId = link.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (!target) return;
    e.preventDefault();

    const headerH = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--header-h'),
      10
    ) || 72;

    const top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});
