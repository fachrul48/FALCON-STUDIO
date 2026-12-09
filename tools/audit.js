const { chromium } = require('playwright');
const path = require('path');

// Audit: contrast, overlap, font loading, a11y basics
(async () => {
  const b = await chromium.launch();
  const url = 'file:///' + path.resolve(__dirname, '..', 'index.html').split(path.sep).join('/');
  for (const vp of [{ w: 1440, h: 900, n: 'desktop' }, { w: 390, h: 844, n: 'mobile' }]) {
    const p = await b.newPage({ viewport: { width: vp.w, height: vp.h } });
    await p.goto(url, { waitUntil: 'load' });
    await p.waitForTimeout(1200);
    const res = await p.evaluate(() => {
      const parse = c => {
        const m = c.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 1];
      };
      const lum = ([r, g, b]) => {
        const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      // composite semua background ber-alpha dari el ke atas
      const over = (top, bot) => {
        const a = top[3] === undefined ? 1 : top[3];
        return [0, 1, 2].map(i => Math.round(top[i] * a + bot[i] * (1 - a))).concat([1]);
      };
      const bgOf = el => {
        const layers = [];
        let n = el;
        while (n && n !== document.documentElement) {
          const c = getComputedStyle(n).backgroundColor;
          if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') layers.push(parse(c));
          n = n.parentElement;
        }
        const bodyBg = parse(getComputedStyle(document.body).backgroundColor);
        let acc = bodyBg;
        for (let i = layers.length - 1; i >= 0; i--) acc = over(layers[i], acc);
        return acc;
      };
      const ratio = (a, b) => {
        const l1 = lum(a), l2 = lum(b);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      };
      const bad = [];
      const sel = 'p, span, h1, h2, h3, h4, li, a, b, small, summary, blockquote, button';
      document.querySelectorAll(sel).forEach(el => {
        const txt = (el.innerText || '').trim();
        if (!txt || txt.length < 2) return;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none') return;
        // lewati elemen dekoratif (aria-hidden) — bukan konten yang dibaca AT
        let anc = el, hidden = false;
        while (anc && anc !== document.body) {
          if (anc.getAttribute && anc.getAttribute('aria-hidden') === 'true') { hidden = true; break; }
          anc = anc.parentElement;
        }
        if (hidden) return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        // ukur hanya jika elemen punya direct text node (bukan hanya wrapper)
        const hasOwnText = [...el.childNodes].some(nd => nd.nodeType === 3 && nd.textContent.trim().length > 1);
        if (!hasOwnText) return;
        let fg = parse(cs.color);
        fg = over(fg, bgOf(el));
        const bg = bgOf(el);
        const cr = ratio(fg, bg);
        const size = parseFloat(cs.fontSize);
        const bold = parseInt(cs.fontWeight, 10) >= 700;
        const large = size >= 24 || (size >= 18.66 && bold);
        const need = large ? 3 : 4.5;
        if (cr < need) {
          bad.push({ t: txt.slice(0, 40), cr: +cr.toFixed(2), need, size, cls: (el.className || '').toString().slice(0, 30) });
        }
      });
      // dedupe by text
      const seen = new Set(); const out = [];
      bad.forEach(x => { const k = x.t + x.cls; if (!seen.has(k)) { seen.add(k); out.push(x); } });
      return { contrastIssues: out.slice(0, 15), count: out.length };
    });
    console.log(`\n=== ${vp.n} ${vp.w}px ===`);
    console.log(JSON.stringify(res, null, 1));

    // font check
    const fonts = await p.evaluate(() => ({
      mont: document.fonts.check('700 16px Montserrat'),
      mono: document.fonts.check('700 12px "JetBrains Mono"'),
      loaded: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family).filter((v, i, a) => a.indexOf(v) === i)
    }));
    console.log('fonts:', JSON.stringify(fonts));

    // a11y
    const a11y = await p.evaluate(() => {
      const noAlt = [...document.querySelectorAll('img:not([alt])')].length;
      const noLabel = [...document.querySelectorAll('a,button')].filter(el => {
        const t = (el.innerText || '').trim();
        return !t && !el.getAttribute('aria-label') && !el.querySelector('[aria-label]');
      }).map(el => el.tagName + '.' + (el.className || '').toString().split(' ')[0]);
      const h = [...document.querySelectorAll('h1,h2,h3,h4')].map(x => +x.tagName[1]);
      let skips = [];
      for (let i = 1; i < h.length; i++) if (h[i] - h[i - 1] > 1) skips.push(h[i - 1] + '->' + h[i]);
      return { noAlt, unlabeled: noLabel, headings: h.join(''), headingSkips: skips, h1count: h.filter(x => x === 1).length };
    });
    console.log('a11y:', JSON.stringify(a11y));
    await p.close();
  }
  await b.close();
})();
