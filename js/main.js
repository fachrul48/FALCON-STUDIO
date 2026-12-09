/* ═══════════════════════════════════════════════════════════════════
   FALCON STUDIO — main.js
   Vanilla, tanpa dependensi. Semua fitur punya fallback tanpa JS.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var root = document.documentElement;
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)');

  root.classList.remove('no-js');
  root.classList.add('js-rv');

  /* ───────────── 1. Theme toggle (light / dark) ───────────── */
  var THEME_KEY = 'falcon-theme';
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  var themeBtns = document.querySelectorAll('[data-theme-toggle]');
  var themeLabel = document.querySelector('[data-theme-label]');

  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    if (metaTheme) metaTheme.setAttribute('content', t === 'dark' ? '#0D0D0D' : '#F5F5F7');
    themeBtns.forEach(function (b) {
      var next = t === 'dark' ? 'light' : 'dark';
      b.setAttribute('aria-label', b.getAttribute('data-to-' + next) || 'Ganti tema');
    });
    if (themeLabel) themeLabel.textContent = t === 'dark' ? 'Mode terang' : 'Mode gelap';
  }

  themeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  });
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  /* ───────────── 2. Mobile menu ───────────── */
  var menu = document.querySelector('[data-menu]');
  var menuBtn = document.querySelector('[data-menu-btn]');
  var hd = document.querySelector('[data-hd]');

  function closeMenu() {
    if (!menu || !menuBtn) return;
    menu.hidden = true;
    hd.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Buka menu');
  }
  function openMenu() {
    if (!menu || !menuBtn) return;
    menu.hidden = false;
    hd.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Tutup menu');
  }

  if (menu && menuBtn) {
    menuBtn.addEventListener('click', function () {
      if (menu.hidden) openMenu(); else closeMenu();
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { closeMenu(); menuBtn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (menu.hidden) return;
      if (menu.contains(e.target) || menuBtn.contains(e.target)) return;
      closeMenu();
    });
    var mq = window.matchMedia('(min-width: 1025px)');
    (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function (ev) {
      if (ev.matches) closeMenu();
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 1024) closeMenu(); });
  }

  /* ───────────── 3. Header solid + scroll progress + WA float ───────────── */
  var progress = document.querySelector('.progress');
  var bar = document.querySelector('[data-progress]');
  var head = document.querySelector('[data-progress-head]');
  var waFloat = document.querySelector('[data-wa-float]');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (hd) hd.classList.toggle('is-solid', y > 12);
    if (waFloat) waFloat.classList.toggle('on', y > window.innerHeight * 0.6);

    if (bar) {
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var p = docH > 0 ? Math.min(y / docH, 1) : 0;
      var pct = (p * 100).toFixed(2) + '%';
      bar.style.width = pct;
      if (head) {
        head.style.left = pct;
        if (progress) progress.classList.toggle('is-on', y > 40);
      }
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ───────────── 4. Harga: tab switcher ───────────── */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-tab]'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-panel]'));

  function selectTab(tab, focusIt) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) {
      p.hidden = p.id !== tab.getAttribute('aria-controls');
    });
    if (focusIt) tab.focus();
    /* panel yang baru tampil: reset animasi reveal-nya */
    var shown = document.getElementById(tab.getAttribute('aria-controls'));
    if (shown) {
      shown.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
    }
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(tab), next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        next = tabs[(i + 1) % tabs.length]; e.preventDefault();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        next = tabs[(i - 1 + tabs.length) % tabs.length]; e.preventDefault();
      } else if (e.key === 'Home') {
        next = tabs[0]; e.preventDefault();
      } else if (e.key === 'End') {
        next = tabs[tabs.length - 1]; e.preventDefault();
      }
      if (next) selectTab(next, true);
    });
  });

  /* deep-link: /#paket-ecom membuka tab terkait */
  (function () {
    var h = window.location.hash;
    if (!h) return;
    var target = document.querySelector(h);
    if (target && target.hasAttribute('data-panel')) {
      var tab = document.querySelector('[aria-controls="' + h.slice(1) + '"]');
      if (tab) selectTab(tab);
    }
  })();

  /* ───────────── 5. Reveal on scroll ───────────── */
  var revealEls = document.querySelectorAll('.rv');

  if (!('IntersectionObserver' in window) || rm.matches) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('in');
        io.unobserve(el);
        /* setelah transisi selesai, lepas filter blur agar hover tetap tajam & murah */
        var delay = (parseInt(getComputedStyle(el).getPropertyValue('--i'), 10) || 0) * 70 + 820;
        setTimeout(function () { el.classList.add('rv-done'); }, delay);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ───────────── 6. Counter statistik hero ───────────── */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1500, start = null;

    function fmt(v) {
      var s = dec > 0 ? v.toFixed(dec) : Math.round(v).toString();
      if (dec === 0) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return s + suffix;
    }

    if (rm.matches) { el.textContent = fmt(target); return; }

    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        cio.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ───────────── 7. Year di footer ───────────── */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ───────────── 8. FAQ: hanya satu terbuka sekaligus ───────────── */
  var faqDetails = document.querySelectorAll('.faq-list details');
  faqDetails.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      faqDetails.forEach(function (other) { if (other !== d) other.open = false; });
    });
  });

})();
