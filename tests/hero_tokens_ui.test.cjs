const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const { test } = require('node:test');
const assert = require('node:assert/strict');

const html = readFileSync(join(__dirname, '../ui/index.html'), 'utf8');

const slice = (a, b) => html.slice(html.indexOf(a), html.indexOf(b));
const formatters = slice('function fmtNum(', 'function initTheme(')
  + slice('function splitNumUnit(', 'function fmtResetTime(');

test('the day and night banner follows today’s tier, bonus XP and equipped avatar', () => {
  const banner = slice('<header class="mountain-banner">', '</header>');
  assert.match(banner, /viewBox="0 0 230 54" shape-rendering="crispEdges"/);
  assert.match(banner, /class="day-sky"[^]*?class="night-sky"/);
  assert.equal([...banner.matchAll(/class="logo-ch"[^>]*>(.)</g)].map(m => m[1]).join(''), 'TooToo');
  assert.doesNotMatch(banner, /topQuota|tqMeter/);
  assert.match(html, /\.landscape \{[^}]*width:460px; height:108px/);
  assert.match(html, /#xpWrap \{[^}]*width:132px/);
  assert.match(html, /\.growth-track \{[^}]*height:5px/);
  const nodes = {};
  const document = {getElementById(id) {
    return nodes[id] ??= {dataset: {}, style: {}, classList: {contains: () => false, toggle() {}}, removeAttribute() {}};
  }};
  let bonus = 0, wear = '';
  const state = {range: 'week', tool: 'codex', data: {today_tokens: 21840000, kpi: {tokens: 9e9}}};
  const source = formatters + slice('const warmupPixels', 'const SECRET_SKINS')
    + slice('function getTierVisual(', 'const debugState =')
    + slice('function getVisibleTodayXpBoostTokens(', 'function applyDebugOverride(')
    + slice('const STAR_STEP_TOKENS', 'function renderStarSvg(')
    + slice('function renderBunnyState(', 'const TIER_FX_PALETTES');
  const draw = runInNewContext(source + '\n() => renderBunnyState(getEffectiveTodayTokens())', {
    document, state, debugState: {}, readTodaySeenRank: () => ({lv: 9, stars: 0}),
    getTodayXpBoostTokens: () => bonus, getAvatarWearSig: () => wear, getAvatarWearOverlaySvg: () => wear,
  });
  draw();
  assert.equal(nodes.bunnyMood.innerHTML, '<b>Lv.2</b> 热身兔');
  // Lv.2 热身兔与其他等级统一使用矢量形象，不再切换像素版 warmupPixels
  assert.doesNotMatch(nodes.bunnySvg.innerHTML, /crispEdges/);
  assert.match(nodes.bunnySvg.innerHTML, /rotate\(-11 13 15\)/);
  assert.equal(nodes.growthPercent.textContent, '73%');
  assert.equal(nodes.xpFill.style.width, '73%');
  wear = '<g id="hat"/>';
  draw();
  assert.ok(nodes.bunnySvg.innerHTML.endsWith(wear));
  bonus = 8160000;
  draw();
  assert.equal(nodes.bunnyMood.innerHTML, '<b>Lv.3</b> 认真兔');
  assert.equal(nodes.xpFill.style.width, '30%');
  assert.equal(state.data.today_tokens, 21840000);
});

test('total usage shows one cache hit rate alongside input and output', () => {
  const card = html.match(/<section [^>]*id="telemetryDeck"[^]*?<\/section>/)[0];
  // 中控大盘 v2：总用量单元内依次是 数字 → 构成条 → 命中率
  assert.match(card, /id="kpiTokens"[^]*?id="tokenStack"[^]*?命中率 <b id="kpiCache"/);
  assert.doesNotMatch(card, /cachePill|mix-legend|mix-more|构成 ›/);
  assert.match(card, /class="hero4"/);
  const elements = new Map();
  const document = { getElementById(id) {
    if (!elements.has(id)) elements.set(id, {style: {}, setAttribute(name, value) { this[name] = value; }});
    return elements.get(id);
  }};
  const draw = runInNewContext(formatters + slice('const numAnimState', 'function drawHourBars(') + '\nrenderHero', {
    document, performance: {now: () => 0}, requestAnimationFrame: callback => callback(340),
  });
  const kpi = {cost: 42.18, tokens: 446960000, in: 24290000, out: 1170000, cr: 420210000, cache_hit: 94.5, requests: 2286, sessions: 88};
  draw({kpi});
  assert.equal(elements.get('kpiTokens').innerHTML, '446.96<em class="u">M</em>');
  assert.equal(elements.get('kpiCost').innerHTML, '<em class="u pre">$</em>42.18');
  assert.equal(elements.get('kpiInOut').innerHTML, '输入 24.29M<i></i>输出 1.17M');
  assert.equal(elements.get('kpiCache').textContent, '94.5%');
  assert.equal(elements.get('kpiCache').title, '缓存命中 420.21M Token');
  assert.equal(elements.get('kpiReqs').textContent, '2,286');
  assert.equal(elements.get('kpiSessions').textContent, '88');
  const stack = elements.get('tokenStack');
  assert.match(stack.innerHTML, /width:94.02%.*缓存命中 420.21M/);
  assert.match(stack['aria-label'], /缓存命中 420.21M · 输入 24.29M · 输出 1.17M/);
  draw({kpi: {...kpi, tokens: 100, cr: 40, in: 25, out: 15, reason: 10, cw: 10}});
  assert.equal((stack.innerHTML.match(/<i /g) || []).length, 5);
  assert.match(stack.innerHTML, /width:10.00%.*缓存写入 10/);
  draw({kpi: {...kpi, tokens: 0, cr: 0, in: 0, out: 0, cache_hit: 0}});
  assert.equal(stack.innerHTML, '');
  assert.equal(stack.title, '暂无 Token 用量构成');
  assert.equal(elements.get('kpiCache').textContent, '0.0%');
});

test('output speed card drops only the speed-blade hover hint', () => {
  const card = html.match(/<div[^>]*data-kpi="tps"[\s\S]+?(?=<div[^>]*data-kpi="ttft")/)[0];
  assert.doesNotMatch(card, /\btitle=/);
  assert.doesNotMatch(card, /极速风刃/);
  assert.match(html, /data-kpi="tokens"[^>]*title="双击触发算力洪流并同步最新用量"/);
  assert.match(html, /data-kpi="cost"[^>]*title="双击触发金币雨彩蛋"/);
  assert.match(html, /data-kpi="ttft"[^>]*title="双击触发首字破壳瞬爆彩蛋"/);
  const egg = html.slice(html.indexOf('else if (kind === "tps")'), html.indexOf('else if (kind === "ttft")'));
  assert.match(egg, /fx-speedline/);
});

test('compact overview goes directly from expandable composition to performance', () => {
  const panel = html.match(/<section [^>]*id="telemetryDeck"[^]*?<\/section>/)[0];
  assert.match(panel, /总用量[^]*?tokenStack[^]*?kpiCache[^]*?估算费用[^]*?kpiReqs[^]*?kpiSessions[^]*?kpiTps[^]*?tpsGauge[^]*?fastestPill[^]*?kpiTtft[^]*?heroTtftStack[^]*?p95Pill[^]*?cacheRead[^]*?reasonTokens[^]*?cacheWrite/);
  assert.match(panel, /id="heroLedger" hidden/);
  assert.doesNotMatch(panel, /加权均值 ·|中位数 ·|中位<\/|details class="extra"/);
  assert.doesNotMatch(panel, /分时趋势|每日趋势|趋势指标|class="plot|class="tooltip"/);
  // 分时用量只在桌面宽屏双列大屏里出现；Popover 里不展示
  assert.match(html, /id="deskTrendCard"/);
  assert.match(html, /\.desk-only[^{]*\{ display:none/);
  const popHidden = html.includes('desk-only');
  assert.ok(popHidden);
  assert.doesNotMatch(panel, /preserveAspectRatio="none"|id="ttftStack"/);
  assert.match(html, /\.two \.num\s*\{[^}]*font-size:32px/);
  assert.match(html, /\.two \.cost\s*\{[^}]*font-size:26px/);
  assert.match(html, /\.rate strong\s*\{[^}]*font-size:17px/);
  assert.match(html, /#tokenStack\s*\{[^}]*height:\s*5px/);
  assert.match(html, /\.two\s*\{[^}]*grid-template-columns:\s*1\.15fr 1fr/);
});

test('rhythm keeps its 24 hourly bars, peak, tooltip and responsive width', () => {
  const rhythm = html.match(/<section [^>]*data-pop-panel="rhythm"[^]*?<\/section>/)[0];
  assert.match(rhythm, /24 小时活跃分布[^]*?class="trend" id="hourSvg" viewBox="0 0 398 72" height="72"[^]*?id="hourTip"/);
  assert.match(html, /\.trend\s*\{[^}]*height:\s*72px/);
  const hit = {
    dataset: {idx: '14'},
    addEventListener(name, handler) { this[name] = handler; },
    getBoundingClientRect: () => ({left: 230, width: 15}),
  };
  const svg = {
    clientWidth: 398,
    querySelectorAll: selector => selector === '.hit' ? [hit] : [],
    getBoundingClientRect: () => ({left: 0, top: 0, width: svg.clientWidth}),
    setAttribute(name, value) { this[name] = value; },
  };
  const hourTip = {style: {}, offsetWidth: 120, classList: new Set()};
  hourTip.classList.remove = hourTip.classList.delete;
  const elements = {hourSvg: svg, hourTip, hourActivePill: {}, periodStrip: {}};
  const document = {getElementById: id => elements[id]};
  const draw = runInNewContext(formatters + slice('function drawHourBars(', 'function renderHistogram(')
    + slice('function renderHours(', 'function splitNumUnit(') + '\nrenderHours', {document});
  const hourly = Array.from({length: 24}, (_, hour) => ({
    hour, tokens: hour === 14 ? 2920000 : hour < 17 ? 32000 : 0,
    requests: 12, cost: 3.7, tps: 20, ttft_p50: 0.5,
  }));
  draw({range: 'today', hourly});
  assert.equal(svg.viewBox, '0 0 398 72');
  assert.equal(elements.hourActivePill.textContent, '本地时间 · 高峰 14:00');
  assert.equal(svg.innerHTML.match(/class="bar\b/g).length, 24);
  assert.equal(svg.innerHTML.match(/class="bar future"/g).length, 7);
  assert.match(svg.innerHTML, /class="bar high"[^>]*width="10\.20"/);
  const ticks = () => [...svg.innerHTML.matchAll(/<text [^>]*>([^<]+)<\/text>/g)].map(m => m[1]);
  assert.deepEqual(ticks(), ['0', '1.5M', '3M', '00', '04', '08', '12', '16', '20', '23']);

  svg.clientWidth = 880;
  draw({range: 'week', hourly});
  assert.equal(svg.viewBox, '0 0 880 72');
  assert.deepEqual(ticks(), ['0', '1.5M', '3M', '00', '04', '08', '12', '16', '20', '23']);
  hit.mouseenter({clientY: 40});
  assert.ok(hourTip.classList.has('show'));
  assert.match(hourTip.innerHTML, /14:00.*用量 2\.92M.*请求 12 次.*速度 20 tok\/s.*首字 0\.5s/);
  hit.mouseleave();
  assert.ok(!hourTip.classList.has('show'));
});

test('both window modes use four horizontal icon and label tabs', () => {
  const nav = html.match(/<nav id="popTabs"[^]*?<\/nav>/)[0];
  const tabs = [...nav.matchAll(/data-tab="(\w+)"[^>]*><svg width="15" height="15".*?<\/svg>([^<]+)<\/button>/g)];
  assert.deepEqual(tabs.map(m => m.slice(1)), [
    ['overview', '总览'], ['projects', '项目'], ['rhythm', '节律'], ['live', '实时调用'],
  ]);
  assert.match(html, /#popTabs \{[^}]*height:46px/);
  assert.match(html, /#popTabs button \{[^}]*display:inline-flex; flex-direction:row; align-items:center;[^}]*gap:6px;[^}]*font-size:12px/);
  assert.match(html, /#popTabs button.active::after \{[^}]*height:2px/);
});
