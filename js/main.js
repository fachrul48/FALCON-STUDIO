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

  /* ───────────── 0. Robot pendamping global ───────────── */
  /* Robot disuntik lewat JS agar cukup satu sumber kode untuk 4 halaman.
     Bersifat dekoratif + pembantu: bisa di-minimize, pesannya kontekstual. */
  var slideWatchers = [];
  function notifySlide(i) {
    slideWatchers.forEach(function (fn) { fn(i); });
  }

  (function () {
    var BOT_SVG = '' +
      '<svg class="bot-svg" viewBox="0 0 240 260" focusable="false">' +
        '<g class="bot-antenna">' +
          '<path d="M120 52V28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>' +
          '<circle class="bot-tip" cx="120" cy="22" r="7" fill="var(--lime)"/>' +
        '</g>' +
        '<rect x="24" y="112" width="16" height="40" rx="7" fill="currentColor" opacity=".55"/>' +
        '<rect x="200" y="112" width="16" height="40" rx="7" fill="currentColor" opacity=".55"/>' +
        '<rect x="44" y="52" width="152" height="132" rx="34" fill="var(--bot-shell)" stroke="currentColor" stroke-width="3"/>' +
        '<rect x="62" y="76" width="116" height="80" rx="22" fill="var(--bot-face)"/>' +
        '<g class="bot-eyes">' +
          '<ellipse class="bot-eye" cx="98" cy="112" rx="11" ry="14" fill="var(--lime)"/>' +
          '<ellipse class="bot-eye" cx="142" cy="112" rx="11" ry="14" fill="var(--lime)"/>' +
        '</g>' +
        '<rect class="bot-mouth" x="108" y="136" width="24" height="4" rx="2" fill="var(--lime)" opacity=".8"/>' +
        '<circle cx="80" cy="140" r="3.5" fill="var(--lime)" opacity=".45"/>' +
        '<circle cx="160" cy="140" r="3.5" fill="var(--lime)" opacity=".45"/>' +
        '<rect x="104" y="184" width="32" height="16" rx="6" fill="currentColor" opacity=".5"/>' +
        '<rect x="70" y="196" width="100" height="46" rx="18" fill="var(--bot-shell)" stroke="currentColor" stroke-width="3"/>' +
        '<circle class="bot-core" cx="120" cy="219" r="9" fill="var(--lime)"/>' +
        '<g class="bot-arm-l"><rect x="50" y="198" width="14" height="38" rx="7" fill="currentColor" opacity=".6"/></g>' +
        '<g class="bot-arm-r"><rect x="176" y="198" width="14" height="38" rx="7" fill="currentColor" opacity=".6"/></g>' +
      '</svg>';

    var MSG = {
      hero: 'Halo! Saya Falcon Bot 👋',
      layanan: 'Butuh website atau sistem?',
      portofolio: 'Ini proyek nyata kami.',
      harga: 'Bingung pilih paket? Tanya saja.',
      proses: 'Prosesnya jelas, tanpa drama.',
      kenapa: 'Kode & akses tetap milik Anda.',
      testimoni: 'Kata mereka tentang kami.',
      faq: 'Ada yang belum terjawab?',
      kontak: 'Yuk, mulai proyeknya!'
    };

    var MIN_KEY = 'falcon-bot-min';
    var host = document.createElement('div');
    host.className = 'bot-companion';
    host.setAttribute('data-bot-companion', '');
    host.innerHTML =
      '<div class="bot-companion-inner">' +
        '<p class="bot-bubble" data-companion-bubble aria-hidden="true">Halo! 👋</p>' +
        '<button class="bot-companion-btn" type="button" data-companion-toggle ' +
          'aria-label="Sembunyikan robot pendamping" aria-expanded="true">' +
          '<span class="bot" data-bot aria-hidden="true">' +
            '<span class="bot-float">' + BOT_SVG + '<span class="bot-shadow"></span></span>' +
          '</span>' +
          '<span class="bot-companion-min" aria-hidden="true">+</span>' +
        '</button>' +
      '</div>';
    document.body.appendChild(host);

    var bubble = host.querySelector('[data-companion-bubble]');
    var btn = host.querySelector('[data-companion-toggle]');
    var min = false;
    try { min = localStorage.getItem(MIN_KEY) === '1'; } catch (e) {}
    var hideTimer = null;
    var currentMsg = '';

    function pageMsg() {
      var p = window.location.pathname || '';
      if (/privacy/i.test(p)) return 'Data Anda kami jaga. 🔒';
      if (/terms/i.test(p)) return 'Syarat & ketentuan ada di sini.';
      if (/404/i.test(p)) return 'Halamannya tak ditemukan 🤖';
      return 'Ada yang bisa dibantu?';
    }

    function say(text) {
      if (min || !bubble || text === currentMsg) return;
      currentMsg = text;
      bubble.textContent = text;
      bubble.classList.add('is-on');
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(function () { bubble.classList.remove('is-on'); }, 4600);
    }

    function setMin(v, quiet) {
      min = v;
      host.classList.toggle('is-min', v);
      btn.setAttribute('aria-expanded', v ? 'false' : 'true');
      btn.setAttribute('aria-label', v ? 'Tampilkan robot pendamping' : 'Sembunyikan robot pendamping');
      try { localStorage.setItem(MIN_KEY, v ? '1' : '0'); } catch (e) {}
      if (!v && !quiet) { currentMsg = ''; say(pageMsg()); }
    }

    setMin(min, true);
    if (!min) setTimeout(function () {
      if (!min && !currentMsg) say(document.getElementById('hero') ? MSG.hero : pageMsg());
    }, 900);

    btn.addEventListener('click', function () {
      if (!min && bubble) bubble.classList.remove('is-on');
      setMin(!min);
    });

    /* pesan mengikuti section yang sedang terlihat */
    var ids = ['hero', 'layanan', 'portofolio', 'harga', 'proses', 'kenapa', 'testimoni', 'faq', 'kontak'];
    var els = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (els.length && 'IntersectionObserver' in window) {
      var ratios = {};
      var sio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          ratios[en.target.id] = en.isIntersecting ? en.intersectionRatio : 0;
        });
        var bestId = null, best = 0;
        ids.forEach(function (id) {
          var r = ratios[id] || 0;
          if (r > best) { best = r; bestId = id; }
        });
        if (bestId && MSG[bestId]) say(MSG[bestId]);
      }, { threshold: [0, 0.2, 0.4, 0.6, 0.8] });
      els.forEach(function (el) { sio.observe(el); });
    }

    /* reaksi kecil pada interaksi pengunjung */
    document.addEventListener('click', function (e) {
      if (min || !e.target || !e.target.closest) return;
      var t = e.target;
      if (t.closest('[data-theme-toggle]')) {
        say(root.getAttribute('data-theme') === 'dark' ? 'Mode terang aktif ☀️' : 'Mode gelap aktif 🌙');
        return;
      }
      var tab = t.closest('[data-tab]');
      if (tab) {
        var label = tab.querySelector('.ptab-t b');
        say(label ? label.textContent + ' — pilih paketnya!' : 'Pilih paket yang cocok.');
        return;
      }
      if (t.closest('.faq-list summary')) { say('Jawabannya terbuka 👍'); return; }
      if (t.closest('[data-wa]')) say('Kami balas lewat WhatsApp 🤝');
    });
  })();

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

  /* ───────────── 3. Header solid + WA float ───────────── */
  var waFloat = document.querySelector('[data-wa-float]');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (hd) hd.classList.toggle('is-solid', y > 12);
    if (waFloat) waFloat.classList.toggle('on', y > window.innerHeight * 0.6);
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
      notifySlide(index);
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
      var bots = [];
      document.querySelectorAll('[data-bot]').forEach(function (bot) {
        var eyes = bot.querySelector('.bot-eyes');
        if (eyes) bots.push({ bot: bot, eyes: eyes });
      });
      if (!bots.length || rm.matches) return;

      var heroBubble = null;
      bots.forEach(function (o) {
        var b = o.bot.querySelector('[data-bot-bubble]');
        if (b) heroBubble = b;
      });
      var hero = document.getElementById('hero');

      var ticking = false;
      var px = 0, py = 0;

      function apply() {
        ticking = false;
        bots.forEach(function (o) {
          var r = o.bot.getBoundingClientRect();
          if (!r.width) return;
          var cx = r.left + r.width / 2;
          var cy = r.top + r.height * 0.42;
          var dx = Math.max(-1, Math.min(1, (px - cx) / 260));
          var dy = Math.max(-1, Math.min(1, (py - cy) / 260));
          o.eyes.style.setProperty('--eye-x', (dx * 5).toFixed(2) + 'px');
          o.eyes.style.setProperty('--eye-y', (dy * 4).toFixed(2) + 'px');
        });
      }

      window.addEventListener('pointermove', function (e) {
        px = e.clientX; py = e.clientY;
        if (!ticking) { ticking = true; requestAnimationFrame(apply); }
      }, { passive: true });

      /* balon sapaan hero: muncul sekali saat hero terlihat */
      if (heroBubble && hero && 'IntersectionObserver' in window) {
        var bo = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              setTimeout(function () { heroBubble.classList.add('is-on'); }, 900);
              setTimeout(function () { heroBubble.classList.remove('is-on'); }, 6200);
              bo.disconnect();
            }
          });
        }, { threshold: 0.35 });
        bo.observe(hero);
      }
  })();

  /* ───────────── 11. Robot merespon slide carousel ───────────── */
  /* Berlangganan lewat notifySlide() dari carousel, bukan MutationObserver:
     pergantian slide hanya mengubah class, bukan childList. */
  (function () {
      if (rm.matches || !slideWatchers) return;
      var bots = Array.prototype.slice.call(document.querySelectorAll('[data-bot]'));
      if (!bots.length) return;

      var timers = [];
      function reactToSlide() {
        bots.forEach(function (bot, i) {
          bot.classList.add('bot-react');
          if (timers[i]) clearTimeout(timers[i]);
          timers[i] = setTimeout(function () { bot.classList.remove('bot-react'); }, 800);
        });
      }
      slideWatchers.push(reactToSlide);
  })();

  /* ───────────── 12. Mockup 3D (portofolio & carousel) mengikuti kursor ───────────── */
  (function () {
    if (rm.matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.querySelectorAll('.pf, .car-slide').forEach(function (card) {
      var scene = card.querySelector('.dv-scene');
      if (!scene) return;
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        scene.style.setProperty('--dv-ry', (x * 26).toFixed(1) + 'deg');
        scene.style.setProperty('--dv-rx', (-y * 12).toFixed(1) + 'deg');
      }, { passive: true });
      card.addEventListener('pointerleave', function () {
        scene.style.removeProperty('--dv-ry');
        scene.style.removeProperty('--dv-rx');
      });
    });
  })();

})();
