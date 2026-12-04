// Run with Playwright WebKit installed in the release runner, not in TooToo.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const {webkit} = require('playwright');

(async () => {
  const html = readFileSync('ui/index.html', 'utf8');
  const css = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const render = vm.createContext({
    localStorage: {getItem: key => key === 'tootoo_qpin_antigravity' ? 'gemini_5h' : null},
    esc: s => String(s).replaceAll('"', '&quot;'),
  });
  vm.runInContext(html.slice(html.indexOf('function quotaBatteryTone('), html.indexOf('function renderGrokCliQuota(')), render);
  const tray = render.renderQuotaBattery('antigravity', 'AGY', [
    {name:'Gemini',short:'Gemini',items:[{key:'gemini_5h',period:'5h',remain:95,resetAt:'1h30m'}]},
    {name:'Claude / GPT',short:'C/G',items:[{key:'cg_7d',period:'周',remain:80,resetAt:'2天'}]},
  ]);
  const browser = await webkit.launch();
  try {
    const page = await browser.newPage({viewport:{width:452,height:300}});
    await page.setContent('<meta charset="utf-8"><style>' + css +
      '</style><body class="popover-mode"><button id="outside">outside</button>' + tray + '</body>');
    const pin = page.locator('.quota-batt-pin[aria-pressed="true"]');
    const row = page.locator('.quota-batt-window', {has:pin});
    const appearance = () => row.evaluate(r => {
      const timer = getComputedStyle(r.querySelector('.quota-batt-meta'));
      const icon = getComputedStyle(r.querySelector('.quota-batt-pin'));
      return [timer.visibility, icon.opacity, icon.pointerEvents];
    });
    const neutralTimer = page.locator('.quota-batt-window', {
      has:page.locator('.quota-batt-pin[aria-pressed="false"]')
    }).locator('.quota-batt-meta');
    const marker = row.locator('.quota-batt-pin-mark');
    for (const theme of ['light', 'dark']) {
      await page.evaluate(t=>{document.documentElement.dataset.theme=t;}, theme);
      assert.equal(await row.locator('.quota-batt-meta').evaluate(n=>getComputedStyle(n).color),
        await neutralTimer.evaluate(n=>getComputedStyle(n).color));
      assert.equal(await marker.isVisible(),true);
    }
    const idle = ['visible', '0', 'none'], reveal = ['hidden', '1', 'auto'];
    const outside = page.locator('#outside');
    await outside.hover();
    assert.deepEqual(await appearance(), idle);
    await row.hover();
    assert.deepEqual(await appearance(), reveal);
    assert.equal(await marker.isVisible(),false);
    await outside.hover();
    assert.deepEqual(await appearance(), idle);
    await pin.focus();
    assert.deepEqual(await appearance(), reveal);
    assert.equal(await marker.isVisible(),false);
    await outside.focus();
    assert.deepEqual(await appearance(), idle);
    console.log('PASS: 452px WebKit countdown/pinned icon swap on hover and keyboard focus');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
