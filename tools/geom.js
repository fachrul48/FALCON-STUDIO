const { chromium } = require('playwright');
const path = require('path');

// Geometry audit: overlap detection, vertical rhythm, element sizes
(async () => {
  const b = await chromium.launch();
  const url = 'file:///' + path.resolve(__dirname, '..', 'index.html').split(path.sep).join('/');
  for (const theme of ['light', 'dark']) {
    for (const vp of [{ w: 1440, h: 900, n: 'desktop' }, { w: 768, h: 1024, n: 'tablet' }, { w: 390, h: 844, n: 'mobile' }]) {
      const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h } });
      await ctx.addInitScript(t => { try { localStorage.setItem('falcon-theme', t); } catch (e) {} }, theme);
      const p = await ctx.newPage();
      await p.goto(url, { waitUntil: 'load' });
      // reveal everything
      await p.evaluate(async () => {
        document.querySelectorAll('.rv').forEach(e => e.classList.add('in', 'rv-done'));
        await new Promise(r => setTimeout(r, 300));
      });
      await p.waitForTimeout(400);

      const r = await p.evaluate(() => {
        const de = document.documentElement;
        const out = { overlaps: [], clippedText: [], tinyTouch: [], sections: [] };

        // 1. sibling overlap inside grids/flex rows
        const containers = document.querySelectorAll('.why-grid, .pf-grid, .team-grid, .steps, .tst-grid, .plans, .stats, .tablist, .hero-ctas, .cta-actions, .ft-in, .panel-head, .plan-top');
        containers.forEach(c => {
          const kids = [...c.children].map(k => ({ el: k, r: k.getBoundingClientRect() }));
          for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
            const a = kids[i].r, d = kids[j].r;
            const ox = Math.min(a.right, d.right) - Math.max(a.left, d.left);
            const oy = Math.min(a.bottom, d.bottom) - Math.max(a.top, d.top);
            if (ox > 2 && oy > 2) {
              out.overlaps.push(`${c.className.split(' ')[0]}: ${kids[i].el.tagName} & ${kids[j].el.tagName} overlap ${Math.round(ox)}x${Math.round(oy)}`);
            }
          }
        });

        // 2. clipped text (scrollWidth > clientWidth on text elements)
        document.querySelectorAll('h1,h2,h3,p,span,b,small,summary,li,a,button').forEach(el => {
          if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
          const cs = getComputedStyle(el);
          if (cs.overflow === 'visible' && cs.textOverflow !== 'ellipsis') return;
          if (el.scrollWidth > el.clientWidth + 2 && cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 2) {
            // allowed for marquee/url only
            if (!el.classList.contains('mock-url')) out.clippedText.push((el.className || el.tagName) + ' ' + Math.round(el.scrollWidth) + '>' + Math.round(el.clientWidth));
          }
        });

        // 3. touch targets < 44px on interactive
        document.querySelectorAll('a,button,summary').forEach(el => {
          const rr = el.getBoundingClientRect();
          if (rr.width === 0 || rr.height === 0) return;
          const cs = getComputedStyle(el);
          if (cs.position === 'absolute' && cs.opacity === '0') return;
          if (rr.height < 40 || rr.width < 24) {
            out.tinyTouch.push((el.className || el.tagName).toString().split(' ')[0] + ' ' + Math.round(rr.width) + 'x' + Math.round(rr.height));
          }
        });
        const uniq = a => [...new Set(a)];
        out.tinyTouch = uniq(out.tinyTouch).slice(0, 8);
        out.overlaps = out.overlaps.slice(0, 8);

        // 4. section rhythm
        out.sections = [...document.querySelectorAll('main > section, main > div.marquee, footer')].map(s => {
          const rr = s.getBoundingClientRect();
          const cs = getComputedStyle(s);
          return `${(s.id || s.className.split(' ')[0]).slice(0, 12)}:h=${Math.round(rr.height)} pad=${cs.paddingTop}/${cs.paddingBottom}`;
        });
        out.hScroll = de.scrollWidth - de.clientWidth;
        return out;
      });
      console.log(`\n=== ${theme} / ${vp.n} ${vp.w}px ===`);
      console.log('hScroll:', r.hScroll);
      console.log('overlaps:', r.overlaps.length ? r.overlaps : 'none');
      console.log('clippedText:', r.clippedText.length ? r.clippedText : 'none');
      console.log('tinyTouch:', r.tinyTouch.length ? r.tinyTouch : 'none');
      if (theme === 'light' && vp.n === 'desktop') console.log('sections:\n ' + r.sections.join('\n '));
      await ctx.close();
    }
  }
  await b.close();
})();
