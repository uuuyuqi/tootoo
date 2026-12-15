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

function trendClasses(page) {
  return [...page.matchAll(/<i class="(ud-bar[^"]*)"/g)].map((match) => match[1].replace(/\s+$/, ""));
}

test("hours without a record stay thin markers and the bunny keeps an even 24-hour slot", () => {
  const api = loadDetail();
  const hourly = Array.from({length: 24}, (_, hour) => {
    if (hour === 10) return {hour, tokens: 13585202, requests: 44, cost: 6.47};
    if (hour === 11) return {hour, tokens: 31500180, requests: 105, cost: 11.14};
    if (hour === 14) return {hour, tokens: 514834, requests: 1, cost: 1.55};
    if (hour === 15) return {hour, tokens: 5300266, requests: 10, cost: 2.47};
    return {hour, tokens: 0, requests: 0, cost: 0};
  });
  const data = {
    generated_at: "2026-12-14 15:08:17",
    kpi: {tokens: 50900482, cost: 21.63, requests: 160, sessions: 4, cache_hit: 93.4, tps: 105.2, ttft_p50: 7.52, ttft_p95: 17.45, perf_samples: 156},
    hourly,
    daily: [
      {day: "2026-12-08", tokens: 1000, requests: 1, cost: 0.1},
      {day: "2026-12-14", tokens: 50900482, requests: 160, cost: 21.63},
    ],
    models: [model()],
    tools: [tool({tokens: 50900482, requests: 160, cost: 21.63})],
    available_tools: [tool({tokens: 50900482, requests: 160, cost: 21.63})],
  };
  const today = api.usageDetailHtml("opencode", data, {range: "today", view: "usage", sort: "tokens", more: false, trend: "tokens"});
  const todayBars = trendClasses(today);
  assert.equal(todayBars.length, 24);
  assert.equal(todayBars[11], "ud-bar peak");
  assert.equal(todayBars[10], "ud-bar");
  assert.equal(todayBars[9], "ud-bar zero");
  assert.equal(todayBars[15], "ud-bar");
  for (let hour = 16; hour < 24; hour++) assert.equal(todayBars[hour], "ud-bar unrecorded");
  assert.doesNotMatch(today, /ud-bar empty/);
  const slot = 100 * (11 + 0.5) / 24;
  assert.match(today, new RegExp(`--bx:${slot}%`));
  assert.match(today, /高峰 11–12 时/);

  const yesterday = api.usageDetailHtml("opencode", data, {range: "yesterday", view: "usage", sort: "tokens", more: false, trend: "tokens"});
  const yesterdayBars = trendClasses(yesterday);
  assert.equal(yesterdayBars.filter((cls) => cls === "ud-bar unrecorded").length, 0);
  assert.equal(yesterdayBars[11], "ud-bar peak");
  assert.match(yesterday, /昨日分时趋势/);
  assert.match(yesterday, new RegExp(`--bx:${slot}%`));

  const week = api.usageDetailHtml("opencode", data, {range: "week", view: "usage", sort: "tokens", more: false, trend: "tokens"});
  const weekBars = trendClasses(week);
  assert.equal(weekBars.length, 7);
  assert.equal(weekBars.filter((cls) => cls === "ud-bar unrecorded").length, 6);
  assert.equal(weekBars[0], "ud-bar peak");
  assert.doesNotMatch(week, /ud-bar empty/);
  assert.match(week, new RegExp(`--bx:${100 * 0.5 / 7}%`));

  const month = api.usageDetailHtml("opencode", data, {range: "month", view: "usage", sort: "tokens", more: false, trend: "tokens"});
  const monthBars = trendClasses(month);
  assert.equal(monthBars.length, 14);
  assert.equal(monthBars[7], "ud-bar");
  assert.equal(monthBars[13], "ud-bar peak");
  assert.equal(monthBars.filter((cls) => cls === "ud-bar unrecorded").length, 12);
  assert.doesNotMatch(month, /ud-bar empty/);

  const rule = html.slice(html.indexOf("#usageDetail .ud-bar.unrecorded"), html.indexOf("#usageDetail .ud-bunny"));
  assert.match(rule, /height:\s*1px/);
  assert.match(rule, /background:\s*var\(--border\)/);
  assert.doesNotMatch(rule, /padding/);
  assert.doesNotMatch(html, /ud-bar\.empty/);
  const emptyState = html.slice(html.indexOf("\n  .empty {"), html.indexOf("\n  .mb-cfg-bar"));
  assert.match(emptyState, /padding:\s*24px 12px/);
});

test("grok bot detail shows the brand badge, local conversation, and weekly cache", () => {
  const api = loadDetail();
  const active = new Date(2026, 11, 15, 15, 27, 0);
  const reset = new Date(2026, 11, 20, 10, 36, 0);
  const hourly = Array.from({length: 24}, (_, hour) => ({
    hour, messages: hour === 9 ? 39 : hour === 10 ? 4 : 0,
  }));
  const daily = [
    {day: "2026-12-01", messages: 2},
    {day: "2026-12-14", messages: 460},
    {day: "2026-12-15", messages: 20},
  ];
  const data = {
    generated_at: "2026-12-15 15:27:00",
    kpi: {tokens: 999, cost: 12, requests: 40},
    models: [{model: "grok-4", tokens: 999, cost: 12}],
    hourly: [{hour: 1, tokens: 999, requests: 9, cost: 3}],
    daily: [{day: "2026-12-15", tokens: 999, requests: 40, cost: 12}],
    grokbot: {
      sessions: 10, total_sessions: 18, user_messages: 88, bot_replies: 120,
      reply_latency_p50: 7.29, latency_samples: 40, last_active_ts: active.getTime() / 1000,
      hourly, daily,
      quota: {
        source: "local_cache", plan: "Grok Bot Plan", plan_tier: "Ultra",
        buckets: [{key: "grokbot:weekly", label: "Grok Bot 周", used_percent: 27.2, resets_at: reset.getTime() / 1000}],
      },
    },
  };
  const today = api.usageDetailHtml("grokbot", data, {range: "today", view: "usage", sort: "tokens", trend: "tokens"});
  assert.match(today, /<span>Grok Bot<\/span><small>今日<\/small>/);
  assert.match(today, /class="ud-mark"><svg data-icon="grokbot"><\/svg><\/span><span>活跃会话<\/span>/);
  assert.match(today, /--brand:#2c2c33;--dark-brand:#e0dedc/);
  assert.match(today, /活跃会话[\s\S]*?<b>10<\/b>/);
  assert.match(today, /用户提问[\s\S]*?<b>88<\/b>/);
  assert.match(today, /Bot 回复[\s\S]*?<b>120<\/b>/);
  assert.match(today, /回复延迟中位[\s\S]*?7\.29<em>s<\/em>/);
  assert.match(today, /对话情况/);
  assert.match(today, /最近活跃[\s\S]*?<b>15:27<\/b>/);
  assert.match(today, /本地会话[\s\S]*?<b>18<\/b>/);
  assert.match(today, /每会话提问[\s\S]*?<b>8\.8<\/b>/);
  assert.match(today, /今日分时趋势/);
  assert.match(today, /高峰 09–10 时/);
  assert.match(today, />39 条</);
  assert.match(today, /按提问和回复条数统计/);
  assert.match(today, /周额度/);
  assert.match(today, /Grok Bot Plan · Ultra/);
  assert.match(today, /剩余 <b>72\.8%<\/b>/);
  assert.match(today, /已用 27\.2% · 12\/20 10:36 重置 · 本地缓存，不随日期范围变化/);
  assert.doesNotMatch(today, /延迟样本/);
  assert.doesNotMatch(today, /999|grok-4|Token|估算费用|tok\/s/);
  const todayBars = trendClasses(today);
  assert.equal(todayBars.length, 24);
  assert.equal(todayBars[9], "ud-bar peak");
  assert.equal(todayBars[10], "ud-bar");
  assert.equal(todayBars[0], "ud-bar zero");
  for (let hour = 16; hour < 24; hour++) assert.equal(todayBars[hour], "ud-bar unrecorded");
  assert.match(today, /--bx:39\.583333333333336%/);

  const yesterday = api.usageDetailHtml("grokbot", data, {range: "yesterday", view: "usage"});
  assert.match(yesterday, /昨天分时趋势/);
  assert.equal(trendClasses(yesterday).filter((cls) => cls.includes("unrecorded")).length, 0);

  const month = api.usageDetailHtml("grokbot", data, {range: "month", view: "usage"});
  assert.match(month, /<span>Grok Bot<\/span><small>这月<\/small>/);
  assert.match(month, /这月每日趋势/);
  assert.match(month, /最高 12\/14/);
  assert.match(month, />460 条</);
  const monthBars = trendClasses(month);
  assert.equal(monthBars.length, 15);
  assert.equal(monthBars[0], "ud-bar");
  assert.equal(monthBars[13], "ud-bar peak");
  assert.equal(monthBars[14], "ud-bar");
  assert.equal(monthBars.filter((cls) => cls === "ud-bar unrecorded").length, 12);
  assert.match(month, />12\/01</);
  assert.match(month, />12\/15</);

  const week = api.usageDetailHtml("grokbot", data, {range: "week", view: "usage"});
  assert.match(week, /这周每日趋势/);
  const weekBars = trendClasses(week);
  assert.equal(weekBars.length, 7);
  assert.equal(weekBars[0], "ud-bar peak");
  assert.equal(weekBars[1], "ud-bar");

  const everything = api.usageDetailHtml("grokbot", data, {range: "all", view: "usage"});
  assert.match(everything, /全部每日趋势/);
  assert.equal(trendClasses(everything).length, 3);
  assert.equal(trendClasses(everything)[1], "ud-bar peak");

  const ratio = api.usageDetailHtml("grokbot", {
    ...data,
    grokbot: {...data.grokbot, sessions: 15, user_messages: 472, bot_replies: 823},
  }, {range: "month", view: "usage"});
  assert.match(ratio, /每会话提问[\s\S]*?<b>31\.5<\/b>/);

  const idle = api.usageDetailHtml("grokbot", {
    generated_at: "2026-12-15 15:27:00",
    kpi: {tokens: 80, requests: 2},
    grokbot: {sessions: 0, total_sessions: 18, user_messages: 0, bot_replies: 0, reply_latency_p50: 1, latency_samples: 0, hourly: [], daily: []},
  }, {range: "today", view: "usage"});
  const perSession = idle.slice(idle.indexOf("每会话提问"), idle.indexOf("每会话提问") + 90);
  assert.match(perSession, /<span class="dim">—<\/span>/);
  assert.doesNotMatch(idle, /分时趋势|每日趋势|延迟样本/);
  assert.match(idle, /暂无可用周额度 · 本地缓存，不随日期范围变化/);

  const expired = api.usageDetailHtml("grokbot", {
    grokbot: {
      sessions: 1, total_sessions: 1, user_messages: 1, bot_replies: 0, hourly: [], daily: [],
      quota: {state: "expired", plan: "Grok Bot Plan", buckets: []},
    },
  }, {range: "today", view: "usage"});
  assert.match(expired, /周额度缓存已过期 · 本地缓存，不随日期范围变化/);
  assert.doesNotMatch(expired, /剩余 <b>/);

  const quota = api.usageDetailHtml("grokbot", data, {range: "today", view: "quota"});
  assert.match(quota, /使用统计/);
  assert.match(quota, /额度明细/);
  assert.match(quota, /Grok Bot 周/);
  assert.doesNotMatch(quota, /Token|估算费用|999/);
  assert.match(html, /\[data-theme="dark"\] #usageDetail \[style\*="--brand"\]/);
  assert.match(html, /grokbot: `<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M2\.250 12/);
});
