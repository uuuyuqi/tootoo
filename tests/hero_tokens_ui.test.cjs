const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const { test } = require('node:test');
const assert = require('node:assert/strict');

const html = readFileSync(join(__dirname, '../ui/index.html'), 'utf8');

test('total usage shows one cache hit rate alongside input and output', () => {
  const card = html.match(/<div class="card" data-kpi="tokens"[\s\S]+?(?=<div class="card" data-kpi="cost")/)[0];
  assert.match(card, /class="hero-sub token-summary">\s*<span id="kpiInOut">[^<]+<\/span>\s*<span id="kpiCache">[^<]+<\/span>\s*<\/div>/);
  assert.doesNotMatch(card, /cachePill/);
  const elements = new Map();
  const document = { getElementById(id) {
    if (!elements.has(id)) elements.set(id, {style: {}, setAttribute(name, value) { this[name] = value; }});
    return elements.get(id);
  }};
  const fmt = html.slice(html.indexOf('function fmtNum('), html.indexOf('function esc('));
  const render = html.slice(html.indexOf('function renderHero('), html.indexOf('function renderDailyChart('));
  const draw = runInNewContext(fmt + render + '\nrenderHero', {document, animateMetric() {}});
  const kpi = {tokens: 446960000, in: 24290000, out: 1170000, cr: 420210000, cache_hit: 94.5, requests: 2286, sessions: 88};
  draw({kpi});
  assert.equal(elements.get('kpiInOut').textContent, '输入24.29M · 输出1.17M');
  assert.equal(elements.get('kpiCache').textContent, '命中率94.5%');
  assert.equal(elements.get('kpiCache').title, '缓存命中 420.21M Token');
  assert.equal(elements.get('kpiReqs').textContent, '2,286');
  assert.equal(elements.get('kpiSessions').textContent, '88');
  const stack = elements.get('tokenStack');
  assert.match(stack.innerHTML, /width:94.02%.*缓存命中 420.21M/);
  assert.match(stack['aria-label'], /缓存命中 420.21M · 输入 24.29M · 输出 1.17M/);
  draw({kpi: {...kpi, tokens: 100, cr: 40, in: 25, out: 15, reason: 10, cw: 10}});
  assert.equal((stack.innerHTML.match(/<div /g) || []).length, 5);
  assert.match(stack.innerHTML, /width:10.00%.*缓存写入 10/);
  draw({kpi: {...kpi, tokens: 0, cr: 0, in: 0, out: 0, cache_hit: 0}});
  assert.equal(stack.innerHTML, '');
  assert.equal(stack.title, '暂无 Token 用量构成');
  assert.equal(elements.get('kpiCache').textContent, '命中率0%');
});

test('output speed card drops only the speed-blade hover hint', () => {
  const card = html.match(/<div class="card" data-kpi="tps"[\s\S]+?(?=<div class="card" data-kpi="ttft")/)[0];
  assert.doesNotMatch(card, /\btitle=/);
  assert.doesNotMatch(card, /极速风刃/);
  assert.match(html, /data-kpi="tokens"[^>]*title="双击触发算力洪流并同步最新用量"/);
  assert.match(html, /data-kpi="cost"[^>]*title="双击触发金币雨彩蛋"/);
  assert.match(html, /data-kpi="ttft"[^>]*title="双击触发首字破壳瞬爆彩蛋"/);
  const egg = html.slice(html.indexOf('else if (kind === "tps")'), html.indexOf('else if (kind === "ttft")'));
  assert.match(egg, /fx-speedline/);
});

test('the cost card uses its lower space for two real stats; other cards keep their charts', () => {
  const grid = html.match(/<section class="hero-grid">[\s\S]+?<\/section>/)[0];
  assert.equal((grid.match(/class="hero-sub\b/g) || []).length, 4);
  assert.doesNotMatch(grid, /class="hero-sub"\s+style=/);
  const [numeric, performance] = grid.split('<div class="card" data-kpi="tps"');
  const [usage, cost] = numeric.split('data-kpi="cost"');
  assert.match(usage, /class="stack-bar" id="tokenStack"/);
  assert.doesNotMatch(cost, /stack-bar|gauge-track|costSpark/);
  assert.match(cost, /cost-summary[^]*kpiReqs[^]*请求次数[^]*kpiSessions[^]*会话数/);
  assert.match(html, /\.hero-grid \.cost-summary\s*\{\s*grid-row: 3 \/ 5;/);
  assert.match(performance, /id="tpsGauge"/);
  assert.match(performance, /id="ttftStack"/);
  assert.match(html, /\.hero-grid \.card-head \{ grid-row: 1; \}/);
  assert.match(html, /\.hero-grid \.hero-val \{\s+grid-row: 2;/);
  assert.match(html, /\.hero-grid :is\(\.stack-bar, \.gauge-track\) \{ grid-row: 3; \}/);
  assert.match(html, /\.hero-grid \.hero-sub \{ grid-row: 4; \}/);
});
