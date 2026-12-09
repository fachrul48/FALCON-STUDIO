const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const root = path.resolve(__dirname, '..');
const pages = ['index.html', 'privacy.html', 'terms.html', '404.html'];

(async () => {
  const b = await chromium.launch();
  const allErrors = [];

  for (const file of pages) {
    const url = 'file:///' + path.join(root, file).split(path.sep).join('/');
    for (const theme of ['light', 'dark']) {
      for (const vp of [{ w: 1440, h: 900 }, { w: 390, h: 844 }]) {
        const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h } });
        await ctx.addInitScript(t => { try { localStorage.setItem('falcon-theme', t); } catch (e) {} }, theme);
        const p = await ctx.newPage();
        p.on('console', m => { if (m.type() === 'error') allErrors.push(`${file}/${theme}/${vp.w}: ${m.text()}`); });
        p.on('pageerror', e => allErrors.push(`${file}/${theme}/${vp.w} PAGEERROR: ${e.message}`));
        p.on('requestfailed', r => {
          if (r.url().startsWith('file://')) allErrors.push(`${file}: FAILED REQUEST ${r.url()}`);
        });
        await p.goto(url, { waitUntil: 'load' });
        await p.evaluate(() => document.querySelectorAll('.rv').forEach(e => e.classList.add('in', 'rv-done')));
        await p.waitForTimeout(500);

        const r = await p.evaluate(() => {
          const de = document.documentElement;
          const broken = [];
          document.querySelectorAll('a[href]').forEach(a => {
            const h = a.getAttribute('href');
            if (!h || h.startsWith('#') || h.startsWith('http') || h.startsWith('mailto:')) return;
            broken.push(h);
          });
          return {
            hScroll: de.scrollWidth - de.clientWidth,
            theme: de.getAttribute('data-theme'),
            localLinks: [...new Set(broken)],
            cssApplied: getComputedStyle(document.body).fontFamily.includes('Montserrat'),
            hdSticky: getComputedStyle(document.querySelector('.hd')).position,
          };
        });
        if (r.hScroll !== 0) allErrors.push(`${file}/${theme}/${vp.w}: HORIZONTAL SCROLL ${r.hScroll}px`);
        if (!r.cssApplied) allErrors.push(`${file}/${theme}/${vp.w}: CSS NOT APPLIED`);
        if (r.theme !== theme) allErrors.push(`${file}/${theme}: THEME NOT APPLIED (${r.theme})`);
        if (r.hdSticky !== 'sticky') allErrors.push(`${file}: header not sticky (${r.hdSticky})`);

        // check local link targets exist
        for (const l of r.localLinks) {
          const target = l.split('#')[0];
          if (!target) continue;
          if (!fs.existsSync(path.join(root, target))) allErrors.push(`${file}: DEAD LINK -> ${l}`);
        }
        await ctx.close();
      }
    }
    console.log(`✓ checked ${file}`);
  }

  // dead anchor check on index
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.goto('file:///' + path.join(root, 'index.html').split(path.sep).join('/'), { waitUntil: 'load' });
  const anchors = await p.evaluate(() => {
    const ids = new Set([...document.querySelectorAll('[id]')].map(e => e.id));
    return [...document.querySelectorAll('a[href^="#"]')]
      .map(a => a.getAttribute('href').slice(1))
      .filter(h => h && !ids.has(h));
  });
  if (anchors.length) allErrors.push('DEAD ANCHORS: ' + anchors.join(', '));
  console.log('dead anchors:', anchors.length ? anchors : 'none');

  // no-JS fallback
  const noJs = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const np = await noJs.newPage();
  await np.goto('file:///' + path.join(root, 'index.html').split(path.sep).join('/'), { waitUntil: 'load' });
  await np.waitForTimeout(400);
  const nj = await np.evaluate(() => ({
    panelsVisible: [...document.querySelectorAll('[data-panel]')].filter(x => !x.hidden).length,
    heroVisible: getComputedStyle(document.querySelector('.hero h1')).opacity,
    contentH: document.body.scrollHeight,
  }));
  console.log('no-JS:', JSON.stringify(nj));
  if (nj.contentH < 5000) allErrors.push('no-JS: content collapsed (h=' + nj.contentH + ')');

  console.log('\n=== SUMMARY ===');
  console.log(allErrors.length ? allErrors.join('\n') : '✓ ALL CHECKS PASSED');
  await b.close();
})();
