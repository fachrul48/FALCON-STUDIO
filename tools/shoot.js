const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const url = 'file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');

  const shots = [
    { name: 'desktop-light', w: 1440, h: 900, theme: 'light' },
    { name: 'desktop-dark', w: 1440, h: 900, theme: 'dark' },
    { name: 'mobile-light', w: 390, h: 844, theme: 'light' },
    { name: 'tablet-dark', w: 834, h: 1112, theme: 'dark' },
  ];

  for (const s of shots) {
    const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error') errors.push(`[${s.name}] console: ${m.text()}`); });
    page.on('pageerror', e => errors.push(`[${s.name}] pageerror: ${e.message}`));
    await page.addInitScript(t => { try { localStorage.setItem('falcon-theme', t); } catch(e){} }, s.theme);
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    // trigger all reveals
    await page.evaluate(async () => {
      const step = Math.round(window.innerHeight * 0.7);
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise(r => setTimeout(r, 160));
      }
      await new Promise(r => setTimeout(r, 400));
    });
    await page.waitForTimeout(1200);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    await page.screenshot({ path: `.shots/${s.name}.png`, fullPage: true });

    // layout audit
    const audit = await page.evaluate(() => {
      const out = { overflow: [], tiny: [], visible: {} };
      const de = document.documentElement;
      out.hScroll = de.scrollWidth - de.clientWidth;
      out.docH = de.scrollHeight;
      // find elements wider than viewport
      document.querySelectorAll('body *').forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && (r.right > de.clientWidth + 2 || r.left < -2)) {
          const cs = getComputedStyle(el);
          if (cs.position === 'fixed') return;
          out.overflow.push(el.tagName + '.' + (el.className || '').toString().split(' ')[0] + ' L:' + Math.round(r.left) + ' R:' + Math.round(r.right));
        }
      });
      out.overflow = out.overflow.slice(0, 12);
      // contrast-ish sample: count text nodes with color alpha 0
      document.querySelectorAll('.rv').forEach(el => {
        if (getComputedStyle(el).opacity !== '1') out.tiny.push('hidden rv: ' + el.className);
      });
      out.panels = [...document.querySelectorAll('[data-panel]')].filter(p => !p.hidden).map(p => p.id);
      out.theme = de.getAttribute('data-theme');
      out.h1 = getComputedStyle(document.querySelector('.hero h1')).fontSize;
      out.bodyFont = getComputedStyle(document.body).fontFamily;
      return out;
    });
    console.log(`\n=== ${s.name} (${s.w}px, ${s.theme}) ===`);
    console.log(JSON.stringify(audit, null, 1));

    // interactive checks on first run only
    if (s.name === 'desktop-light') {
      await page.locator('#harga').scrollIntoViewIfNeeded();
      await page.waitForTimeout(1600);
      await page.click('#tab-ecom');
      await page.waitForTimeout(300);
      const p = await page.evaluate(() => [...document.querySelectorAll('[data-panel]')].filter(x => !x.hidden).map(x => x.id));
      console.log('after click ecom -> visible panels:', p);
      const sel = await page.getAttribute('#tab-ecom', 'aria-selected');
      console.log('tab-ecom aria-selected:', sel);
      await page.screenshot({ path: '.shots/desktop-ecom-tab.png', clip: { x: 0, y: 0, width: 1440, height: 900 } });

      // theme toggle
      await page.click('[data-theme-toggle]');
      await page.waitForTimeout(200);
      console.log('after toggle -> theme:', await page.evaluate(() => document.documentElement.dataset.theme));
      await page.click('[data-theme-toggle]');
    }
    await ctx.close();
  }

  // mobile menu check
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('mobile pageerror: ' + e.message));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  await page.click('[data-menu-btn]');
  await page.waitForTimeout(300);
  console.log('\nmenu hidden after open =', await page.evaluate(() => document.querySelector('[data-menu]').hidden));
  console.log('aria-expanded =', await page.getAttribute('[data-menu-btn]', 'aria-expanded'));
  await page.screenshot({ path: '.shots/mobile-menu.png' });
  await page.click('[data-menu] a[href="#harga"]');
  await page.waitForTimeout(400);
  console.log('menu hidden after link =', await page.evaluate(() => document.querySelector('[data-menu]').hidden));
  await ctx.close();

  console.log('\n=== ERRORS ===');
  console.log(errors.length ? errors.join('\n') : 'none');
  await browser.close();
})();
