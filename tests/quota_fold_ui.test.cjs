const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

const html = readFileSync(join(__dirname, "../ui/index.html"), "utf8");
const renderer = html.slice(html.indexOf("function renderQuotaDisclosure("), html.indexOf("let qcfgState = "));

test("quota folds away entirely, keeps its heading control, and stays synced after refresh", () => {
  const prefs = new Map();
  const views = Array.from({ length: 2 }, () => {
    const row = {};
    let expanded;
    const button = {
      dataset: { qfoldBtn: "codex" },
      nextElementSibling: row,
      getAttribute: () => expanded,
      setAttribute: (_, value) => { expanded = value; },
      addEventListener: (_, click) => { button.click = () => click({ stopPropagation() {} }); },
    };
    return {
      button, row,
      querySelectorAll: selector => selector === ".quota-fold-btn" ? [button] : [],
      set innerHTML(markup) {
        this.markup = markup;
        expanded = markup.match(/aria-expanded="([^"]+)"/)[1];
        row.hidden = /class="quota-row" hidden/.test(markup);
      },
    };
  });
  const ctx = vm.createContext({
    state: { tool: "all" },
    document: {
      getElementById: id => id === "agentList" ? views[0] : id === "agentListPop" ? views[1] : null,
      querySelectorAll: selector => {
        assert.equal(selector, '.quota-fold-btn[data-qfold-btn="codex"]');
        return views.map(view => view.button);
      },
    },
    localStorage: { getItem: key => prefs.get(key), setItem: (key, val) => prefs.set(key, val) },
    CSS: { escape: String },
    esc: String, fmtNum: String, splitNumUnit: String, fmtCostRich: String, fmtResetTime: () => "6天13h",
  });
  vm.runInContext(renderer, ctx);
  const draw = () => ctx.renderAgents({ kpi: { tokens: 5 }, tools: [{
    tool: "codex", label: "Codex CLI", tokens: 5, quota: {
      source: "session_log", primary: { window_minutes: 10080, used_percent: 6, resets_at: 123 },
    },
  }] });
  draw();
  assert.match(views[0].markup, /agent-share-pill[^]*?100%<\/span>\s*<\/span>/);
  assert.match(views[0].markup, /agent-stats[^]*quota-fold-btn[^]*周 剩<\/span><strong>94%/);
  assert.doesNotMatch(views[0].markup, /race-track/);
  assert.match(views[0].markup, /class="quota-item quota-ledger quota-ledger--separate"/);
  assert.match(views[0].markup, /Codex CLI[^]*本地日志[^]*aria-label="周额度剩余 94%"[^]*6天13h/);
  assert.match(html, /\.quota-row\[hidden\]\s*\{\s*display:\s*none/);
  views[1].button.click();
  const check = collapsed => {
    for (const view of views) {
      assert.equal(view.row.hidden, collapsed);
      assert.equal(view.button.getAttribute("aria-expanded"), String(!collapsed));
    }
  };
  check(true);
  assert.equal(prefs.get("tootoo_qfold_codex"), "1");
  draw();
  check(true);
  views[0].button.click();
  check(false);
  assert.equal(prefs.get("tootoo_qfold_codex"), "0");
});

test("compact quotas prioritize five hours, preserve model and period, and do not invent an ETA", () => {
  const view = { querySelectorAll: () => [] };
  const tools = [
    { tool: "antigravity", label: "AGY", quota: { source: "cli", buckets: [
      { key: "antigravity:gemini_7d", used_percent: 99 },
      { key: "antigravity:cg_5h", used_percent: 89, resets_at: 789 },
      { key: "antigravity:gemini_5h", used_percent: 3 },
    ] } },
    { tool: "codex", label: "Codex CLI", quota: {
      primary: { window_minutes: 10080, used_percent: 18 },
      secondary: { window_minutes: 300, used_percent: 4, resets_at: 456 },
    } },
    { tool: "claude", label: "Claude Code", quota: { primary: { window_minutes: 1440, used_percent: 15 } } },
    { tool: "omp", label: "Oh My Pi" },
  ].map(t => ({ tokens: 1, ...t }));
  const ctx = vm.createContext({
    state: { tool: "all" }, document: {getElementById: () => view},
    localStorage: {getItem: () => "1"},
    esc: String, fmtNum: String, fmtCostRich: String, splitNumUnit: String, fmtResetTime: String,
  });
  vm.runInContext(renderer, ctx);
  const descriptions = () => Array.from(view.innerHTML.matchAll(/class="quota-fold-summary"><span>([^<]+)<\/span><strong>(\d+)%<\/strong>([^]*?)<\/button>/g), m => [m[1], m[2], m[3].match(/· (\d+)/)?.[1]]);
  ctx.renderAgents({kpi:{tokens:4}, tools});
  assert.deepEqual(descriptions(), [["Gemini 5h 剩", "97", undefined], ["5h 剩", "96", "456"], ["日 剩", "85", undefined]]);
  assert.equal((view.innerHTML.match(/class="quota-row" hidden/g)||[]).length, 3);
  assert.doesNotMatch(view.innerHTML.split('>Oh My Pi</span>')[1], /quota-fold-btn/);
  tools[0].quota.buckets.pop();
  ctx.renderAgents({kpi:{tokens:4}, tools});
  assert.deepEqual(descriptions()[0], ["Claude / GPT 5h 剩", "11", "789"]);
});

test("official 5h, weekly and monthly quota windows stay in one row; lone windows use one cell", () => {
  const ctx = vm.createContext({ esc: String, fmtResetTime: String });
  vm.runInContext(renderer, ctx);
  const rows = ctx.renderOfficialQuotaLedger([
    { key: "antigravity:gemini_monthly", window: "monthly", used_percent: 35 },
    { key: "antigravity:gemini_7d", used_percent: 21, resets_at: 789 },
    { key: "antigravity:gemini_5h", used_percent: 4 },
    { key: "antigravity:cg_7d", used_percent: 40 },
  ], true, "AGY", "").split('<div class="quota-item quota-ledger">').slice(1);
  assert.equal(rows.length, 2);
  assert.equal((rows[0].match(/class="quota-ring-arc"/g) || []).length, 3);
  assert.equal((rows[1].match(/class="quota-ring-arc"/g) || []).length, 1);
  assert.deepEqual([...rows[0].matchAll(/class="quota-pct-label quota-ring-label">([^<]+)/g)].map(m => m[1]), ["5h", "周", "月"]);
  assert.equal((rows[0].match(/class="quota-rst"/g) || []).length, 1);
  assert.equal((rows[1].match(/class="quota-window quota-ring-cell"/g) || []).length, 1);
  assert.doesNotMatch(rows[1], /quota-rst/);
  assert.equal(ctx.quotaLedgerPeriod({window_minutes:43200}), "30天");
  assert.match(html, /\.quota-ring-groups--agy\s*\{[^}]*repeat\(2,/);
});

test("single-provider cards put 5h, week and month in independent rings on the same row", () => {
  const ctx = vm.createContext({ esc: String, fmtResetTime: () => "6天13h" });
  vm.runInContext(renderer, ctx);
  const render = (items, agy = false) => ctx.renderOfficialQuotaLedger(items, agy, agy ? "AGY" : "Codex");
  const windows = [
    { key: "gemini_monthly", window: "monthly", used_percent: 100 },
    { key: "gemini_7d", window_minutes: 10080, used_percent: 16, resets_at: 1 },
    { key: "gemini_5h", window_minutes: 300, used_percent: 0 },
  ];
  for (const agy of [false, true]) {
    const detail = render(windows, agy);
    assert.doesNotMatch(detail, /quota-ring-groups--agy/);
    assert.match(detail, /--quota-lanes:3;--quota-narrow-lanes:2/);
    assert.deepEqual([...detail.matchAll(/aria-label="([^"]+)"(?:[^]*?)class="quota-ring-center"[^>]*>([^<]+)</g)].map(m=>[m[1],m[2]]),
      [["5h额度剩余 100%", "100%"], ["周额度剩余 84%", "84%"], ["月额度剩余 0%", "0%"]]);
    assert.equal((detail.match(/class="quota-ring-track"/g) || []).length, 3);
    assert.equal((detail.match(/class="quota-rst"/g) || []).length, 1);
    const lone = render(windows.slice(1,2), agy);
    assert.match(lone, /--quota-lanes:1;--quota-narrow-lanes:1/);
    assert.equal((lone.match(/class="quota-ring-track"/g) || []).length, 1);
  }
});
