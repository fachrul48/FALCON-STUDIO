/* ═══════════════════════════════════════════════════════════════════
   FALCON STUDIO   main.js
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

  /* ───────────── 9. Carousel hero ───────────── */
  (function () {
    var root_ = document.querySelector('[data-carousel]');
    if (!root_) return;

    var slides = Array.prototype.slice.call(root_.querySelectorAll('.car-slide'));
    var dotsBox = root_.querySelector('[data-car-stage]');
    var dotsWrap = root_.querySelector('[data-car-dots]');
    var btnPrev = root_.querySelector('[data-car-prev]');
    var btnNext = root_.querySelector('[data-car-next]');
    var btnToggle = root_.querySelector('[data-car-toggle]');
    if (slides.length < 2) return;

    var DELAY = 5200;
    var index = 0;
    var timer = null;
    var userPaused = rm.matches;   /* hormati prefers-reduced-motion sejak awal */
    var hovering = false;
    var focused = false;

    /* dots */
    var dots = slides.map(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'car-dot';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', 'Proyek ' + (i + 1) + ' dari ' + slides.length);
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      b.addEventListener('click', function () { go(i); restart(); });
      if (dotsWrap) dotsWrap.appendChild(b);
      return b;
    });

    function render(prev) {
      slides.forEach(function (s, i) {
        s.classList.toggle('is-active', i === index);
        s.classList.toggle('is-prev', i === prev);
        s.setAttribute('aria-hidden', i === index ? 'false' : 'true');
      });
      dots.forEach(function (d, i) {
        d.setAttribute('aria-selected', i === index ? 'true' : 'false');
        d.tabIndex = i === index ? 0 : -1;
      });
    }

    function go(next) {
      var prev = index;
      index = (next + slides.length) % slides.length;
      render(prev);
    }

    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    function start() {
      stop();
      if (userPaused || hovering || focused || document.hidden) return;
      timer = setInterval(function () { go(index + 1); }, DELAY);
    }

    function restart() { start(); }

    render(-1);
    start();

    if (btnPrev) btnPrev.addEventListener('click', function () { go(index - 1); restart(); });
    if (btnNext) btnNext.addEventListener('click', function () { go(index + 1); restart(); });

    if (btnToggle) {
      btnToggle.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
      btnToggle.addEventListener('click', function () {
        userPaused = !userPaused;
        btnToggle.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
        btnToggle.setAttribute('aria-label', userPaused ? 'Lanjutkan animasi otomatis' : 'Jeda animasi otomatis');
        restart();
      });
    }

    /* jeda saat hover / fokus keyboard / tab tidak aktif */
    root_.addEventListener('mouseenter', function () { hovering = true; stop(); });
    root_.addEventListener('mouseleave', function () { hovering = false; start(); });
    root_.addEventListener('focusin', function () { focused = true; stop(); });
    root_.addEventListener('focusout', function () { focused = false; start(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });

    /* navigasi keyboard */
    root_.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); restart(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); restart(); }
    });

    /* geser / swipe di layar sentuh */
    var x0 = null;
    var stage = root_.querySelector('[data-car-stage]') || root_;
    stage.addEventListener('touchstart', function (e) {
      x0 = e.touches[0].clientX;
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(index + (dx < 0 ? 1 : -1)); restart(); }
      x0 = null;
    }, { passive: true });

    /* hormati perubahan setting OS secara live */
    if (rm.addEventListener) {
      rm.addEventListener('change', function (e) {
        userPaused = e.matches;
        if (btnToggle) btnToggle.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
        restart();
      });
    }
  })();

  /* ───────────── 10. Maskot robot: mata mengikuti kursor ───────────── */
  (function () {
      var bot = document.querySelector('[data-bot]');
      if (!bot || rm.matches) return;
      var eyes = bot.querySelector('.bot-eyes');
      var bubble = bot.querySelector('[data-bot-bubble]');
      var hero = document.getElementById('hero');
      if (!eyes) return;

      var ticking = false;
      var px = 0, py = 0;

      function apply() {
        ticking = false;
        var r = bot.getBoundingClientRect();
        if (!r.width) return;
        var cx = r.left + r.width / 2;
        var cy = r.top + r.height * 0.42;
        var dx = Math.max(-1, Math.min(1, (px - cx) / 260));
        var dy = Math.max(-1, Math.min(1, (py - cy) / 260));
        eyes.style.setProperty('--eye-x', (dx * 5).toFixed(2) + 'px');
        eyes.style.setProperty('--eye-y', (dy * 4).toFixed(2) + 'px');
      }

      window.addEventListener('pointermove', function (e) {
        px = e.clientX; py = e.clientY;
        if (!ticking) { ticking = true; requestAnimationFrame(apply); }
      }, { passive: true });

      /* balon sapaan: muncul sekali saat hero terlihat, hilang setelah 5 detik */
      if (bubble && hero && 'IntersectionObserver' in window) {
        var bo = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              setTimeout(function () { bubble.classList.add('is-on'); }, 900);
              setTimeout(function () { bubble.classList.remove('is-on'); }, 6200);
              bo.disconnect();
            }
          });
        }, { threshold: 0.35 });
        bo.observe(hero);
      }
  })();

  /* ───────────── 11. Maskot robot merespon slide carousel ───────────── */
  (function () {
      var carousel = document.querySelector('[data-carousel]');
      var bot = document.querySelector('[data-bot]');
      if (!carousel || !bot || rm.matches) return;

      var slides = Array.prototype.slice.call(carousel.querySelectorAll('.car-slide'));
      if (slides.length < 2) return;

      /* class responsif: saat slide aktif, robot memberi indikasi */
      function reactToSlide(index) {
        bot.classList.add('bot-react');
        /* hapus class setelah animasi selesai */
        setTimeout(function () { bot.classList.remove('bot-react'); }, 800);
      }

      /* hook ke fungsi render carousel */
      var _render = null;
      var intervalId = null;

      /* override go() untuk tangkap slide change */
      var _oldGo = null;
      var carouselRoot = carousel;

      /* pasang observer ke slide changes */
      var ro = new MutationObserver(function (mutations) {
        /* cek apakah ada slide yang aktif */
        var active = carouselRoot.querySelector('.car-slide.is-active');
        if (!active) return;
        var idx = Array.from(slides).indexOf(active);
        if (idx >= 0) {
          reactToSlide(idx);
        }
      });

      ro.observe(carouselRoot, { childList: true, subtree: true });

      /* juga hook ke tombol navigasi */
      var btnPrev = carouselRoot.querySelector('[data-car-prev]');
      var btnNext = carouselRoot.querySelector('[data-car-next]');
      var btnToggle = carouselRoot.querySelector('[data-car-toggle]');

      if (btnPrev) {
        btnPrev.addEventListener('click', function () { reactToSlide((slides.indexOf(carouselRoot.querySelector('.car-slide.is-active')) - 1 + slides.length) % slides.length); });
      }
      if (btnNext) {
        btnNext.addEventListener('click', function () { reactToSlide((slides.indexOf(carouselRoot.querySelector('.car-slide.is-active')) + 1) % slides.length); });
      }
      if (btnToggle) {
        btnToggle.addEventListener('click', function () {
          var wasPlaying = btnToggle.getAttribute('aria-pressed') === 'false';
          btnToggle.setAttribute('aria-pressed', String(!wasPlaying));
        });
      }
  })();

})();
