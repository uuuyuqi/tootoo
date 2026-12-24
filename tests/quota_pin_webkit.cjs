// Actual TooToo renderer and controller, with fixture-only inputs, on WebKit.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {webkit, chromium} = require('playwright');

(async () => {
  const html = readFileSync(process.env.TOOTOO_QUOTA_UI || 'ui/index.html', 'utf8');
  const css = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const code = html.slice(html.indexOf('function quotaCountdown('), html.indexOf('function renderGrokCliQuota('));
  const browser = await (process.env.TOOTOO_TEST_CHROMIUM ? chromium : webkit).launch();
  try {
    const page = await browser.newPage({viewport:{width:452,height:550}});
    await page.route('http://tootoo.test/',route=>route.fulfill({body:'<html></html>',contentType:'text/html'}));
    await page.goto('http://tootoo.test/');
    await page.setContent('<meta charset="utf-8"><style>'+css+'</style><main style="height:480px;overflow:auto" id="scroll"><div style="height:250px"></div><div id="filter" data-date="week" data-tool="all"></div><div id="telemetryDeck">Global numbers</div><nav id="popTabs">Tabs</nav><section id="agentCardPop"><div class="card-head">All tools</div><div class="agent-list" id="agentListPop"></div></section><section class="model-ranking" id="modelRanking">Model ranking</section><div style="height:250px"></div></main>');
    await page.evaluate(code=>{
      document.body.classList.add('popover-mode');
      document.body.dataset.popTab='overview';
      window.eval(code+`
        function esc(s){return String(s).replaceAll('"','&quot;').replaceAll('<','&lt;');}
        const windowData = (key,period,remain,resetAt)=>({key,period,remain,resetAt});
        const agyPools=[
          {name:'Gemini',short:'Gemini',items:[windowData('g5','5h',95,'1h30m'),windowData('gw','周',63,'3天14h')]},
          {name:'Claude / GPT',short:'C/G',items:[windowData('c5','5h',100,'7m'),windowData('cw','周',80,'5天')]}
        ];
        const list=document.getElementById('agentListPop');
        window.renderFixture=()=>{
          const current=list.querySelector('.quota-inspector :focus');
          const focus=current ? {back:current.matches('.quota-detail-back'),key:current.dataset.quotaPin} : null;
          const card=(title,qty)=>'<article class="agent-item agent-usage"><div class="agent-top"><span class="agent-name">'+title+'</span><span class="agent-vol-num">32M</span></div><div class="agent-stats"><div class="stat-cell"><span class="stat-lbl" title="速度">速</span><strong class="stat-val">94.2/s</strong></div></div>'+qty+'</article>';
          list.innerHTML=(document.querySelector('#filter').dataset.tool==='codex' ? '' : card('AGY',renderQuotaBattery('antigravity','Antigravity',agyPools)))+card('Codex',renderQuotaBattery('codex','Codex',[{name:'Codex',items:[windowData('week','周',95,'5天4h')]}]));
          mountQuotaDetails(list,window.renderFixture,focus);
        };
        localStorage.setItem('tootoo_qpin_antigravity','g5');
        window.renderFixture();
      `);
    },code);
    for (const theme of ['light','dark']) for (const width of [452,350]) {
      await page.setViewportSize({width,height:550});
      await page.evaluate(theme=>{document.documentElement.dataset.theme=theme;document.querySelector('#scroll').scrollTop=130;},theme);
      const list=page.locator('#agentListPop'), cards=list.locator('.agent-item'), trigger=list.locator('.quota-detail-open');
      const before=await cards.nth(1).boundingBox();
      assert.equal(await trigger.count(),1);
      assert.equal(await page.locator('#telemetryDeck').isVisible(),true);
      assert.equal(await page.locator('#modelRanking').isVisible(),true);
      assert.equal(await cards.nth(1).locator('.quota-batt-shell > i').count(),12);
      assert.equal(await cards.nth(1).locator('button').count(),0);
      const scroll=await page.locator('#scroll').evaluate(e=>e.scrollTop);
      await trigger.click();
      assert.equal(await cards.first().isVisible(),false);
      assert.equal(await list.locator(':scope > .quota-inspector').count(),1);
      assert.equal(await list.locator('.quota-detail-row').count(),4);
      for (const sel of ['#telemetryDeck','#popTabs','#modelRanking','#agentCardPop > .card-head']) {
        assert.equal(await page.locator(sel).isVisible(),false,sel+' must not surround the tool detail');
      }
      const rows=await list.locator('.quota-detail-row').evaluateAll(rows=>rows.map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top];}));
      assert.equal(rows[0][1],rows[1][1]);
      assert.equal(rows[2][1],rows[3][1]);
      assert.ok(rows[0][0]<rows[1][0] && rows[0][1]<rows[2][1]);
      assert.equal(await list.locator('.quota-detail-row .quota-batt-shell > i').count(),48);
      if (process.env.TOOTOO_QUOTA_SCREENSHOTS) await list.locator('.quota-inspector').screenshot({path:'/tmp/tootoo61-detail-'+width+'-'+theme+'.png'});

      const bounds=await list.locator(':scope > .quota-inspector').evaluate(panel=>{
        const rect=e=>e.getBoundingClientRect();
        const root=rect(panel), list=rect(panel.parentElement);
        const children=[...panel.children].filter(e=>!e.hidden).map(rect);
        const rows=[...panel.querySelectorAll('.quota-detail-row')].flatMap(e=>[e,...e.children]).map(rect);
        return {
          contained:root.left >= list.left-0.5 && root.right <= list.right+0.5 &&
            [...children,...rows].every(r=>r.left>=root.left-0.5 && r.right<=root.right+0.5),
          stacked:children.slice(1).every((r,i)=>r.top>=children[i].bottom-0.5),
          fits:panel.scrollWidth<=panel.clientWidth+1,
          count:children.length,
        };
      });
      assert.deepEqual(bounds,{contained:true,stacked:true,fits:true,count:4},
        'title, stats, all groups and the pin controls must fit and stack in the actual panel');
      assert.equal(await list.locator('.quota-detail-back:focus').count(),1);
      const timers=await list.locator('.quota-detail-row .quota-batt-meta').evaluateAll(xs=>xs.map(x=>getComputedStyle(x).color));
      assert.equal(new Set(timers).size,1);
      const choice=width===452?'gw':'g5';
      await list.locator('[data-quota-pin="'+choice+'"]').focus();
      await page.keyboard.press('Enter');
      assert.equal(await list.locator('[data-quota-pin="'+choice+'"]:focus').count(),1);
      assert.equal(await list.locator('[aria-pressed="true"][data-quota-pin="'+choice+'"]').count(),1);
      await page.keyboard.press('Escape');
      assert.equal(await trigger.isVisible(),true);
      assert.equal(await page.locator('#modelRanking').isVisible(),true);
      assert.equal(await list.locator('.quota-detail-open:focus').count(),1);
      assert.equal(await list.locator('.quota-inspector').count(),0);
      assert.equal(await page.locator('#scroll').evaluate(e=>e.scrollTop),scroll);
      assert.equal((await cards.nth(1).boundingBox()).x,before.x);
      assert.equal(await page.locator('#filter').getAttribute('data-date'),'week');
      assert.equal(await page.locator('#filter').getAttribute('data-tool'),'all');
      await cards.first().getByText(width===452?'63%':'95%',{exact:true}).waitFor();
    }
    await page.locator('.quota-detail-open').click();
    await page.evaluate(()=>{document.querySelector('#filter').dataset.tool='codex';window.renderFixture();});
    assert.equal(await page.locator('.quota-inspector').count(),0);
    assert.equal(await page.locator('.agent-item:not([hidden])').count(),1);
    console.log('PASS: 350/452px, light/dark; detail, keyboard, pin, scroll, filter and focus');
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
