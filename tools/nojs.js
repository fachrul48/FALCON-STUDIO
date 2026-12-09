const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const p = await ctx.newPage();
  await p.goto('file:///' + path.join(path.resolve(__dirname, '..'), 'index.html').split(path.sep).join('/'), { waitUntil: 'load' });
  await p.waitForTimeout(2500);  // beri waktu animasi .hl selesai
  console.log(await p.evaluate(() => ({
    h1Opacity: getComputedStyle(document.querySelector('.hero h1')).opacity,
    heroSubOpacity: getComputedStyle(document.querySelector('.hero-sub')).opacity,
    statsVisible: getComputedStyle(document.querySelector('.stat b')).opacity,
    statText: document.querySelector('.stat b').textContent,
    rvOpacity: getComputedStyle(document.querySelector('.sec-head')).opacity,
    h2Visible: getComputedStyle(document.querySelector('.sec-head .hx')).opacity,
    tablistHidden: getComputedStyle(document.querySelector('.tablist')).display,
    panelVisible: getComputedStyle(document.querySelector('#paket-lp')).display,
    allPlansReadable: document.querySelectorAll('.plan').length,
  })));
  await b.close();
})();
