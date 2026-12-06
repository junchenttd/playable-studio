(function () {
  'use strict';

  /* Nav state + mobile menu */
  const nav = document.getElementById('nav');
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  const onScroll = () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (menuBtn && mobileMenu) {
    const setMenu = (open) => {
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      mobileMenu.hidden = !open;
      document.body.classList.toggle('menu-open', open);
    };
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  }

  /* Scroll reveal */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* Decorative mini playable: random pairs open, clickable */
  const miniGrid = document.getElementById('miniGrid');
  if (miniGrid) {
    const tiles = Array.from(miniGrid.querySelectorAll('.mini-tile'));
    const openSet = new Set();
    const maxOpen = 3;
    let timer = null;

    const setOpen = (tile, open) => {
      tile.classList.toggle('is-open', open);
    };

    const randomStep = () => {
      if (document.hidden) return;
      const closed = tiles.filter((t) => !t.classList.contains('is-open'));
      const open = tiles.filter((t) => t.classList.contains('is-open'));
      if (closed.length && (open.length < maxOpen || Math.random() > 0.55)) {
        const pick = closed[Math.floor(Math.random() * closed.length)];
        setOpen(pick, true);
      } else if (open.length && Math.random() > 0.25) {
        const pick = open[Math.floor(Math.random() * open.length)];
        setOpen(pick, false);
      }
    };

    const start = () => {
      if (timer) return;
      timer = setInterval(randomStep, 950);
    };
    const stop = () => {
      if (timer) { clearInterval(timer); timer = null; }
    };

    tiles.forEach((tile) => {
      tile.addEventListener('click', () => {
        const next = !tile.classList.contains('is-open');
        setOpen(tile, next);
      });
    });

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      start();
      document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    }
  }

  /* Keep one FAQ item open at a time on small screens — optional, not enforced */
  const faq = document.querySelector('.faq-list');
  if (faq) {
    faq.querySelectorAll('details').forEach((item) => {
      item.addEventListener('toggle', () => {
        if (!item.open) return;
        faq.querySelectorAll('details').forEach((other) => {
          if (other !== item) other.open = false;
        });
      });
    });
  }
})();
