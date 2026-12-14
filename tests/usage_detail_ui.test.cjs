const assert = require("node:assert/strict");
const {test} = require("node:test");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "../ui/index.html"), "utf8");
const agentSource = html.slice(html.indexOf("function renderQuotaDisclosure("), html.indexOf("let qcfgState = "));
const detailSource = html.slice(html.indexOf("// USAGE_DETAIL_START"), html.indexOf("// USAGE_DETAIL_END"));

function fmtNum(n) {
  if (n == null || Number.isNaN(n)) return "—";
  n = Number(n);
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return Math.round(n).toString();
}

function loadAgents() {
  const nodes = {};
  const scope = vm.createContext({
    document: {getElementById(id) { return nodes[id] ||= {querySelectorAll: () => []}; }},
    state: {tool: "all"},
    localStorage: {getItem: () => null, setItem() {}},
    esc: (value) => String(value ?? ""),
    fmtNum: String,
    fmtCostRich: () => "$1",
    splitNumUnit: (value) => String(value),
    fmtResetTime: () => "1h",
  });
  vm.runInContext(agentSource, scope);
  scope.nodes = nodes;
  return scope;
}

function loadDetail() {
  const scope = vm.createContext({
    document: {
      getElementById() { return null; },
      addEventListener() {},
    },
    state: {range: "yesterday", tool: "all", data: null},
    localStorage: {getItem: () => null, setItem() {}},
    esc(value) {
      return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
      }[ch]));
    },
    fmtNum,
    fmtResetTime: () => "3h19m",
    harnessIcon: (tool) => `<svg data-icon="${tool}"></svg>`,
    BUNNY_TIERS: [{svg: "<g data-bunny></g>"}],
  });
  vm.runInContext(detailSource, scope);
  return scope;
}

function tool(partial) {
  return {
    tool: "opencode", label: "OpenCode", accent: "#d97706", tokens: 100, requests: 1,
    cache_hit: 96, cost: 1, tps: 40, ttft_p50: 2, quota: null, ...partial,
  };
}

function rates() {
  return {in: 3, out: 2, cr: 0.15, cw: 1};
}

function model(partial) {
  return {
    model: "gemini-4-neon", tokens: 100, in: 10, out: 5, cr: 80, cw: 0, reason: 5,
    cache_hit: 88.9, cost: 1, requests: 4, tps: 101, ttft_p50: 7.25, ttft_p95: 13.45,
    unit_rates: rates(), perf_samples: 4, ...partial,
  };
}

test("upper card opens usage detail and the blank stays outside that hit target", () => {
  const scope = loadAgents();
  scope.renderAgents({
    kpi: {tokens: 300},
    tools: [
      tool({tool: "opencode", label: "OpenCode"}),
      tool({tool: "qoder", label: "Qoder CLI", quota: {source: "qoder_cli", credit_buckets: [{label: "组织", remaining: 1, total: 2}]}}),
    ],
    quota_status: {},
  });
  const markup = scope.nodes.agentList.innerHTML;
  const cards = markup.split('class="agent-item agent-usage"').slice(1);
  const open = cards.find((part) => part.includes('data-tool="opencode"'));
  const qoder = cards.find((part) => part.includes('data-tool="qoder"'));
  const openButton = open.slice(open.indexOf('class="usage-detail-open"'), open.indexOf("</button>"));
  const qoderButton = qoder.slice(qoder.indexOf('class="usage-detail-open"'), qoder.indexOf("</button>"));
  assert.match(openButton, /data-usage-tool="opencode"/);
  assert.match(openButton, /agent-top/);
  assert.match(openButton, /agent-stats/);
  assert.doesNotMatch(openButton, /agent-blank|data-blank-peek|quota-detail-open|quota-edit-btn|quota-fold-btn/);
  assert.match(open.slice(open.indexOf("</button>")), /data-blank-peek/);
  assert.match(open.slice(open.indexOf("</button>")), /agent-peek-rabbit/);
  assert.doesNotMatch(qoderButton, /quota-detail-open|quota-battery-tray|data-blank-peek/);
  assert.match(qoder.slice(qoder.indexOf("</button>")), /quota-detail-open|quota-battery-tray|qoder-credit-slot/);
  const rule = html.slice(html.indexOf(".usage-detail-open {"), html.indexOf(".usage-detail-open:hover"));
  assert.match(rule, /flex:\s*0\s*0\s*auto/);
  assert.doesNotMatch(rule, /flex:\s*1\b/);
  assert.equal(scope.usageCardTarget, undefined);
});

test("click routing keeps peek, quota, and controls off the usage target", () => {
  const {usageCardTarget} = loadDetail();
  const chain = (cls, parent) => ({
    cls,
    closest(selector) {
      const parts = selector.split(",").map((part) => part.trim().replace(/^\./, "").replace(/\[.*?\]/, ""));
      let current = this;
      while (current) {
        if (parts.includes(current.cls)) return current;
        current = current.parent;
      }
      return null;
    },
    parent,
  });
  const blank = chain("agent-blank", chain("agent-item"));
  const rabbit = chain("agent-peek-rabbit", blank);
  const quota = chain("quota-detail-open", chain("quota-battery-tray", chain("agent-item")));
  const edit = chain("quota-edit-btn", chain("quota-row"));
  const fold = chain("quota-fold-btn", chain("agent-item"));
  const usage = chain("usage-detail-open", chain("agent-item"));
  assert.equal(usageCardTarget(blank), "peek");
  assert.equal(usageCardTarget(rabbit), "peek");
  assert.equal(usageCardTarget(quota), "quota");
  assert.equal(usageCardTarget(chain("quota-battery-tray")), "quota");
  assert.equal(usageCardTarget(edit), "control");
  assert.equal(usageCardTarget(fold), "control");
  assert.equal(usageCardTarget(usage), "usage");
});

test("detail page uses telemetry fields and leaves holes empty", () => {
  const api = loadDetail();
  const data = {
    generated_at: "2026-12-14 10:37:00",
    range: "yesterday",
    kpi: {
      tokens: 200, in: 20, out: 10, cr: 160, cw: 0, reason: 10,
      cache_hit: 88.9, cost: 4, requests: 1010, sessions: 36,
      tps: 99.7, ttft_p50: 6.74, ttft_p95: 13.43, perf_samples: 903,
    },
    available_tools: [
      {tool: "antigravity", label: "Antigravity", accent: "#E54826", tokens: 200},
      {tool: "codex", label: "Codex CLI", tokens: 200},
    ],
    hourly: Array.from({length: 24}, (_, hour) => ({
      hour, tokens: hour === 12 ? 80 : hour < 12 ? 10 : 0, requests: hour === 12 ? 9 : 1, cost: hour === 12 ? 1.5 : 0.1,
    })),
    models: [
      model({model: "gemini-4-neon", tokens: 150, requests: 821, cache_hit: 95.9, tps: 101, ttft_p50: 7.25, ttft_p95: 13.45, cost: 3}),
      model({model: "gemini-4-hydrogen", tokens: 30, requests: 149, tps: null, ttft_p50: null, ttft_p95: null, cost: 0.5}),
      model({model: "claude-opus", tokens: 12, cost: 0.3}),
      model({model: "other-model", tokens: 8, cost: 0.2}),
    ],
    ttft_histogram: [
      {label: "<1s", count: 0}, {label: "1–2s", count: 35}, {label: "2–3s", count: 90},
      {label: "3–5s", count: 157}, {label: "5–8s", count: 399}, {label: "8–16s", count: 291}, {label: "16s+", count: 21},
    ],
    projects: [{name: "tootoo", path: "/src/tootoo", tokens: 120, requests: 10, sessions: 2, cost: 1.2}],
    recent_calls: [{time: "12-13 18:45:22", model: "gemini-4-neon", tps: 80, ttft: null, cost: 0.14}],
    tools: [{tool: "antigravity", label: "Antigravity", accent: "#E54826", quota: {buckets: [{key: "5h", label: "Gemini 5h", used_percent: 49}]}}],
  };
  const page = api.usageDetailHtml("antigravity", data, {range: "yesterday", view: "usage", sort: "tokens", more: false, trend: "tokens"});
  const order = ["费用构成", "模型分布", "昨日分时趋势", "响应表现", "工作区消耗", "最近调用"];
  let cursor = 0;
  for (const heading of order) {
    const at = page.indexOf(heading, cursor);
    assert.ok(at > cursor, heading);
    cursor = at;
  }
  assert.match(page, /200/);
  assert.match(page, /1,010/);
  assert.match(page, /36/);
  assert.match(page, /\$4\.00/);
  assert.match(page, /50%/); // 200 of 400
  assert.match(page, /gemini-4-neon/);
  assert.match(page, /95\.9%/);
  assert.match(page, /查看全部 4 个模型/);
  assert.match(page, /高峰 12–13 时/);
  assert.match(page, /99\.7<em>tok\/s<\/em>/);
  assert.match(page, /6\.74<em>s<\/em>/);
  assert.match(page, /13\.43<em>s<\/em>/);
  assert.match(page, /速度样本 903 次/);
  assert.match(page, /<span class="dim">—<\/span>/);
  assert.match(page, /data-bunny/);
  assert.doesNotMatch(page, /<details[^>]*open/);
  const ring = page.slice(page.indexOf('data-usage-ring'), page.indexOf("ud-ring-center"));
  assert.equal(ring.split("<circle").length - 1, 2);
  assert.doesNotMatch(ring, /r="[0-3]"|tick/);
  const wheel = page.slice(page.indexOf('data-usage-wheel'), page.indexOf("ud-wheel-center"));
  const circles = wheel.split("<circle").slice(1);
  assert.ok(circles.length >= 2);
  assert.ok(circles.every((circle) => circle.includes("data-slice")));
  assert.equal(api.usageShareRatio(data), 50);
  const today = api.usageTrendRows("today", {...data, generated_at: "2026-12-14 10:00:00"});
  assert.equal(today[10].tokens, 10);
  assert.equal(today[11].tokens, undefined);
  assert.match(api.usageDetailHtml("antigravity", data, {range: "yesterday", view: "quota", sort: "tokens"}), /Gemini 5h/);
  assert.match(api.usageDetailHtml("antigravity", data, {range: "yesterday", view: "quota", sort: "tokens"}), /51\.0%|51%/);
});

test("missing prices and speed stay empty instead of invented numbers", () => {
  const api = loadDetail();
  const data = {
    generated_at: "2026-12-14 10:37:00",
    kpi: {tokens: 50, in: 50, out: 0, cr: 0, cw: 0, reason: 0, cache_hit: 0, cost: 1.2, requests: 2, sessions: 1, tps: null, ttft_p50: null, ttft_p95: null, perf_samples: 0},
    available_tools: [],
    models: [{model: "plain", tokens: 50, in: 50, out: 0, cr: 0, cw: 0, reason: 0, requests: 2, cost: 1.2, tps: null, ttft_p50: null, ttft_p95: null}],
    hourly: [{hour: 1, tokens: 50, requests: 2, cost: 1.2}],
    ttft_histogram: [],
    projects: [],
    recent_calls: [],
    tools: [{tool: "opencode", label: "OpenCode"}],
  };
  const page = api.usageDetailHtml("opencode", data, {range: "yesterday", view: "usage", sort: "tokens", more: false, trend: "tokens"});
  assert.match(page, /暂无分项单价/);
  assert.match(page, /缓存命中率 <b>0\.0%<\/b>/);
  assert.doesNotMatch(page, /data-usage-ring/);
  assert.doesNotMatch(page, /响应表现/);
  assert.doesNotMatch(page, /工作区消耗|最近调用/);
  assert.match(page, /<span class="dim">—<\/span>/);
  assert.match(api.usageDetailHtml("opencode", {kpi: {tokens: 0, requests: 0}, models: [], tools: []}, {range: "week", view: "usage"}), /这个范围没有使用记录/);
  const estimate = api.usageCostEstimate("codex", {
    kpi: {cost: 10},
    models: [model({in: 1e6, out: 0, cr: 0, cw: 0, reason: 0, unit_rates: {in: 2, out: 4, cr: 1, cw: 1}})],
  });
  assert.equal(estimate.parts.length, 1);
  assert.equal(estimate.parts[0].label, "输入");
  assert.ok(Math.abs(estimate.parts[0].value - 10) < 1e-9);
});
