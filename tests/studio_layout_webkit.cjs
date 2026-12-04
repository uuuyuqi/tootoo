// Run with Playwright WebKit (a CI-only dependency).
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const {webkit} = require('playwright');

(async () => {
  const html = readFileSync('ui/index.html', 'utf8');
  const source = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const renderer = vm.createContext({
    localStorage: {getItem: key => ({
      tootoo_qpin_antigravity: 'gemini_week',
      tootoo_qfold_grok: '1',
    })[key] || null},
    esc: value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;'),
  });
  const fnSource = (start,end) => html.slice(html.indexOf(start), html.indexOf(end));
  vm.runInContext(fnSource('function quotaBatteryTone(', 'function renderGrokCliQuota('), renderer);
  const bucket = (key,period,remain,resetAt) => ({key,period,remain,resetAt});
  const gemini = {name:'Gemini',short:'Gemini',items:[bucket('gemini_week','周',64,'4天22h'),bucket('gemini_short','5h',42,'2h7m')]};
  const cg = {name:'Claude / GPT',short:'C/G',items:[bucket('cg_week','周',91,'5天1h'),bucket('cg_short','5h',80,'')]};
  const single = bucket('weekly','周',73,'5天12h');
  const tray = (tool,pools) => renderer.renderQuotaBattery(tool,tool,pools);
  const stats = '<div class="agent-stats">' + ['速','首','缓','费'].map((label,i) =>
    `<div class="stat-cell"><span class="stat-lbl">${label}</span><strong class="stat-val">${['128.4/s','0.73s','96%','$12.80'][i]}</strong></div>`).join('') + '</div>';
  const card = (name, quota) => `<div class="agent-item agent-usage"><div class="agent-top">
    <div class="agent-identity"><span class="agent-name">${name}</span></div>
    <span class="agent-vol"><span class="agent-vol-num">826.54<em class="u">M</em></span><span class="agent-share-pill">42%</span></span>
  </div>${stats}${quota}</div>`;
  const agents = [
    card('AGY',tray('antigravity',[gemini,cg])),
    card('Codex',tray('codex',[{name:'Codex',items:[single]}])),
    card('Grok CLI',tray('grok',[{name:'Grok',items:[single]}])),
    card('Factory Droid',`<div class="quota-row droid-credit-row"><div class="quota-head"><span class="quota-lbl">Factory 积分 · 已耗 92.3K</span>
      <button type="button" class="quota-edit-btn">编辑</button></div>${tray('droid',[{name:'Droid',items:[{...single,label:'7天预算'}]}])}</div>`),
  ].join('');
  const browser = await webkit.launch();
  try {
    const page = await browser.newPage({viewport:{width:452,height:900}});
    page.setDefaultTimeout(4000);
    await page.setContent(source);
    await page.evaluate(agents => {
      document.body.classList.add('popover-mode');
      document.body.classList.remove('is-booting');
      document.querySelector('#bootLoader').remove();
      document.querySelector('#toolBar').innerHTML =
        '<button class="chip active" data-tool="all"><span class="dot" style="background:currentColor"></span>全部</button>' +
        '<button class="chip" data-tool="codex"><span class="dot" style="background:#6555d9"></span>Codex</button>';
      document.querySelector('#kpiTokens').textContent = '826.54M';
      document.querySelector('#tokenCarrotBadge').textContent = '+83';
      document.querySelector('#tokenStack').innerHTML = '<div style="width:100%;background:var(--teal)"></div>';
      document.querySelector('#agentListPop').innerHTML = agents;
      document.querySelector('#agentList').innerHTML = agents;
    },agents);
    // Compare the settled visual state without waiting for color transitions.
    const noRailMotion = await page.addStyleTag({content:
      '#rangeSeg button, #popTabs button, #toolBar .chip {transition:none !important}'});
    for (const theme of ['light', 'dark']) {
      const styles = await page.evaluate(theme => {
        document.documentElement.dataset.theme = theme;
        const read = selector => {
          const style = getComputedStyle(document.querySelector(selector));
          return [style.backgroundColor, style.color, style.boxShadow];
        };
        const dot = () => read('#toolBar [data-tool="codex"] .dot')[0];
        const range = read('#rangeSeg button.active');
        const section = read('#popTabs button.active');
        const all = read('#toolBar [data-tool="all"]');
        const brandBefore = dot();
        const neutralDot = read('#toolBar [data-tool="all"] .dot')[0];
        const allChip = document.querySelector('#toolBar [data-tool="all"]');
        const codex = document.querySelector('#toolBar [data-tool="codex"]');
        allChip.classList.remove('active');
        codex.classList.add('active');
        const selectedTool = read('#toolBar [data-tool="codex"]');
        const unselected = read('#toolBar [data-tool="all"]');
        const brandAfter = dot();
        codex.classList.remove('active');
        allChip.classList.add('active');
        return {range, section, all, selectedTool, unselected, brandBefore, brandAfter, neutralDot};
      }, theme);
      assert.deepEqual(styles.all, styles.range, theme + ': All matches date selection');
      assert.deepEqual(styles.selectedTool, styles.section, theme + ': tools match section selection');
      assert.notEqual(styles.unselected[0], styles.selectedTool[0], theme + ': selected remains visible');
      assert.equal(styles.brandBefore, 'rgb(101, 85, 217)', 'provider color stays on the dot');
      assert.equal(styles.brandAfter, styles.brandBefore);
      assert.equal(styles.neutralDot, styles.all[1], 'All has no provider color');
    }
    await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    await noRailMotion.evaluate(el => el.remove());
    const tile = page.locator('.hero-grid > .card').first();
    const read = await page.locator('.hero-grid > .card').evaluateAll(cards => cards.map(c => {
      const {x,y,width,height} = c.getBoundingClientRect(); return {x,y,width,height};
    }));
    assert.equal(read.length,4);
    assert.ok(read.every(c=>c.y===read[0].y && c.height===read[0].height && c.height>=58 && c.height<=86),JSON.stringify(read));
    assert.ok(read.every((c,i)=>i===0 || c.x>=read[i-1].x+read[i-1].width-0.5),JSON.stringify(read));
    const dividers = await page.locator('.hero-grid > .card + .card').evaluateAll(cards =>
      cards.map(card=>getComputedStyle(card).borderLeftColor));
    assert.equal(new Set(dividers).size,1,'desktop-to-popover resize must not flash a dark divider');
    await tile.hover();
    assert.equal(await page.locator('.tc-label-full').isVisible(),false);
    assert.equal(await page.locator('.tc-label-short').isVisible(),true);
    const carrot = await page.locator('#tokenCarrotBtn').evaluate(b => {
      const tile = b.closest('.card').getBoundingClientRect();
      const rect = b.getBoundingClientRect();
      const label = b.querySelector('.tc-label-short').getBoundingClientRect();
      const badge = b.querySelector('.tc-badge').getBoundingClientRect();
      return rect.left>=tile.left && rect.right<=tile.right && label.left>=rect.left && badge.right<=rect.right;
    });
    assert.ok(carrot,'carrot hover button, text and badge must stay inside the first column');
    const list = page.locator('#agentListPop');
    const cards = list.locator(':scope > .agent-usage');
    const box = await cards.evaluateAll(nodes=>nodes.map(n=>{
      const {x,y,width}=n.getBoundingClientRect();return {x,y,width};
    }));
    assert.equal(box.length,4);
    assert.equal(box[0].y,box[1].y);
    assert.equal(box[0].x,box[2].x);
    assert.ok(box[1].x>box[0].x && box[1].width===box[0].width);
    const weekly = list.locator('.quota-batt-window', {has:page.locator('[aria-pressed="true"]')}).first();
    const pin = weekly.locator('.quota-batt-pin');
    const timer = weekly.locator('.quota-batt-meta');
    assert.equal(await pin.evaluate(n=>getComputedStyle(n).opacity),'0');
    const normalTimer = list.locator('.quota-batt-window', {
      has:page.locator('.quota-batt-pin[aria-pressed="false"]')
    }).locator('.quota-batt-meta').first();
    assert.equal(await timer.evaluate(n=>getComputedStyle(n).color),
      await normalTimer.evaluate(n=>getComputedStyle(n).color), 'fixed timer uses normal countdown color');
    const marker = weekly.locator('.quota-batt-pin-mark');
    assert.equal(await marker.isVisible(),true);
    assert.ok(await timer.evaluate(n=>n.scrollWidth <= n.clientWidth), 'countdown fits beside the pin and percentage');
    await weekly.hover();
    assert.equal(await pin.evaluate(n=>getComputedStyle(n).opacity),'1');
    assert.equal(await timer.evaluate(n=>getComputedStyle(n).visibility),'hidden');
    assert.equal(await marker.isVisible(),false);
    const narrow = await list.locator('.quota-battery-line:not(.quota-battery-line--status), .quota-batt-pool .quota-batt-window').evaluateAll(rows =>
      rows.every(row=>{
        const meter=row.querySelector('.quota-batt-meter').getBoundingClientRect();
        const label=row.querySelector('.quota-batt-label').getBoundingClientRect();
        const r=row.getBoundingClientRect();
        return meter.y>=label.bottom && Math.abs(meter.width-r.width)<0.7;
      }));
    assert.ok(narrow,'single, folded and multi-pool meters span the complete second row');
    await list.evaluate(n=>[...n.children].slice(1).forEach(c=>c.remove()));
    const cardWidth = (await cards.first().boundingBox()).width;
    assert.equal(cardWidth,(await list.boundingBox()).width);
    await page.evaluate(() => {
      document.body.classList.add('grokbot-view');
      document.documentElement.dataset.theme='dark';
    });
    assert.equal(await page.locator('.hero-grid').isVisible(),false);
    assert.equal(await page.locator('#toolBar').evaluate(n=>getComputedStyle(n).borderBottomWidth),'0px');

    await page.setViewportSize({width:1280,height:1000});
    await page.evaluate(()=>document.body.classList.remove('popover-mode','grokbot-view'));
    assert.equal(await page.locator('.tc-label-full').isVisible(),true);
    assert.equal(await page.locator('.tc-label-short').isVisible(),false);
    assert.ok((await page.locator('#agentList .agent-usage').nth(1).boundingBox()).x >
      (await page.locator('#agentList .agent-usage').first().boundingBox()).x);
    console.log('PASS: 452px telemetry deck, contained carrot, Bento quotas, pin swap, solo/filter, desktop dark layout');
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e); process.exitCode=1;});
