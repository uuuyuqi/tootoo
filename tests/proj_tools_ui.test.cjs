const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

const root = join(__dirname, "..");
const html = readFileSync(join(root, "ui/index.html"), "utf8");
const scanner = readFileSync(join(root, "scanner.py"), "utf8");

function quotedMap(source, startToken) {
  const start = source.indexOf(startToken);
  const end = source.indexOf("\n};", start);
  const body = source.slice(start, end);
  return Object.fromEntries([...body.matchAll(/^\s*([a-z0-9]+):\s*"([^"]*)"/gm)].map(m => [m[1], m[2]]));
}

function scannerLabels(source) {
  const start = source.indexOf("TOOL_META = {");
  const end = source.indexOf("\n}", start);
  return Object.fromEntries([...source.slice(start, end).matchAll(/"([a-z0-9]+)":\s*\{"label":\s*"([^"]*)"/g)].map(m => [m[1], m[2]]));
}

const labels = quotedMap(html, "const TOOL_LABELS = {");
const colors = quotedMap(html, "const TOOL_COLORS = {");
const themeInk = {
  qoder: "var(--qoder-accent)",
  opencode: "var(--opencode-accent)",
  cline: "var(--cline-accent)",
  devin: "var(--devin-accent)",
};
function shownColor(id) {
  return themeInk[id] || colors[id];
}
function scannerAccents(source) {
  const start = source.indexOf("TOOL_META = {");
  const end = source.indexOf("\n}", start);
  return Object.fromEntries([...source.slice(start, end).matchAll(/"([a-z0-9]+)":\s*\{[^}]*"accent":\s*"([^"]*)"/g)].map(m => [m[1], m[2]]));
}

function kit() {
  const proj = { innerHTML: "" };
  const models = { innerHTML: "" };
  const tape = { innerHTML: "" };
  const ctx = vm.createContext({
    document: {
      getElementById: id => ({ projList: proj, modelList: models, tapeBody: tape }[id] || null),
    },
    shouldAnimateCharts: false,
    isPopover: true,
    state: { modelSort: "tokens" },
    lastSeenCallTs: 0,
    esc: value => String(value).replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[ch])),
    fmtNum: n => {
      n = Number(n);
      if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
      if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
      return String(Math.round(n));
    },
    fmtCost: v => "$" + Number(v).toFixed(Number(v) >= 100 ? 0 : 2),
  });
  const slice = (start, end) => html.slice(html.indexOf(start), html.indexOf(end));
  vm.runInContext(
    slice("const TOOL_COLORS = {", "const TOOL_LABELS = {")
    + slice("const TOOL_LABELS = {", "function fmtNum(")
    + slice("const GROK_HARNESS_MARK", "function fmtCycleParts(")
    + slice("function renderModelList(", "function renderHistogram(")
    + "let lastSeenCallTs = 0;\n"
    + slice("function renderTape(", "function projectToolMark(")
    + slice("function projectToolMark(", "// Event bindings"),
    ctx,
  );
  ctx.proj = proj;
  ctx.models = models;
  ctx.tape = tape;
  ctx.el = proj;
  return ctx;
}

test("workspace ranking labels stay in sync with scanner display names", () => {
  assert.deepEqual(labels, scannerLabels(scanner));
  assert.deepEqual(Object.keys(labels).sort(), Object.keys(colors).sort());
});

test("reviewed tool accents stay in sync and near-black tools keep a light dark-mode ink", () => {
  const accents = scannerAccents(scanner);
  const reviewed = {
    opencode: "#1F1F1F",
    cline: "#1C1C24",
    devin: "#0D0D09",
    qwencode: "#082DFF",
    gemini: "#217BFE",
    kimicode: "#1783FF",
    hermes: "#0000F2",
    mimocode: "#FB8348",
    pi: "#4D9ABF",
    antigravity: "#E54826",
    codex: "#5B53CE",
    omp: "#DB2777",
    qoder: "#171614",
    copilot: "#4F46E5",
    droid: "#EA580C",
    claude: "#D97757",
    mcode: "#E72A51",
  };
  for (const [id, hex] of Object.entries(reviewed)) {
    assert.equal(colors[id], hex, id);
    assert.equal(accents[id], hex, id);
  }
  assert.equal(colors.grok, "var(--grok-accent)");
  assert.equal(colors.grokbuild, "var(--grokbuild-accent)");
  assert.equal(accents.grok, "#28282E");
  assert.equal(accents.grokbuild, "#3B3847");
  for (const id of ["opencode", "cline", "devin", "qoder"]) {
    assert.match(html, new RegExp(`if \\(tool === "${id}"\\) return "var\\(--${id}-accent\\)"`));
  }
  assert.match(html, /--opencode-accent:\s*#1F1F1F/);
  assert.match(html, /--cline-accent:\s*#1C1C24/);
  assert.match(html, /--devin-accent:\s*#0D0D09/);
  assert.match(html, /\[data-theme="dark"\][\s\S]*--opencode-accent:\s*#f3f3f3/);
  assert.match(html, /\[data-theme="dark"\][\s\S]*--cline-accent:\s*#f3f3f3/);
  assert.match(html, /\[data-theme="dark"\][\s\S]*--devin-accent:\s*#f3f3f3/);
  assert.match(html, /function usageBrandSwatch[\s\S]*opencode", "cline", "devin"[\s\S]*#e0dedc/);
  const card = html.slice(html.indexOf("  .agent-item.agent-usage {\n    --card-face:"), html.indexOf("  .agent-item.agent-usage:hover"));
  assert.match(card, /border:\s*1px solid color-mix\(in srgb, var\(--tool-ink\) 30%, var\(--border\)\)/);
  assert.match(card, /radial-gradient\(ellipse 120% 135% at 98% -10%, color-mix\(in srgb, var\(--tool-ink\) 36%, transparent\) 0%, color-mix\(in srgb, var\(--tool-ink\) 14%, transparent\) 36%, transparent 68%\)/);
  assert.match(card, /linear-gradient\(150deg, color-mix\(in srgb, var\(--tool-ink\) 11%, var\(--card-face\)\) 0%, color-mix\(in srgb, var\(--tool-ink\) 3%, var\(--card-face\)\) 42%, var\(--card-face\) 78%\)/);
  assert.match(card, /\[data-theme="dark"\] \.agent-item\.agent-usage[\s\S]*radial-gradient\(ellipse 122% 138% at 98% -10%, color-mix\(in srgb, var\(--tool-ink\) 48%, transparent\) 0%, color-mix\(in srgb, var\(--tool-ink\) 18%, transparent\) 38%, transparent 70%\)/);
  assert.match(card, /linear-gradient\(150deg, color-mix\(in srgb, var\(--tool-ink\) 16%, var\(--card-face\)\) 0%, color-mix\(in srgb, var\(--tool-ink\) 5%, var\(--card-face\)\) 44%, var\(--card-face\) 80%\)/);
  assert.match(card, /body\.popover-mode #agentCardPop \.agent-item\.agent-usage[\s\S]*--card-face:\s*var\(--surface\)/);
  assert.doesNotMatch(card, /tone-good|tone-cost|quota-batt/);
  const pillStart = html.indexOf("  .agent-usage .agent-share-pill {\n    font-size: 9.5px;");
  const pill = html.slice(pillStart, html.indexOf("  .agent-usage .quota-badge {", pillStart));
  assert.match(pill, /background:\s*color-mix\(in srgb, #fff 82%, var\(--tool-ink\)\)/);
  assert.match(pill, /border-color:\s*color-mix\(in srgb, var\(--tool-ink\) 30%, transparent\)/);
  assert.match(pill, /color:\s*color-mix\(in srgb, var\(--tool-ink\) 82%, #1a1a1a\)\s*!important/);
  assert.match(pill, /\[data-theme="dark"\] \.agent-usage \.agent-share-pill[\s\S]*background:\s*color-mix\(in srgb, #1c1c22 28%, #f3f1ec\)/);
  assert.match(pill, /border-color:\s*color-mix\(in srgb, var\(--tool-ink\) 40%, transparent\)/);
  assert.match(pill, /color:\s*color-mix\(in srgb, var\(--tool-ink\) 55%, #111\)\s*!important/);
  assert.doesNotMatch(pill, /var\(--tool-ink\) 11%, transparent/);
});

test("workspace ranking rows use colored 13px harness icons instead of text tags", () => {
  const ctx = kit();
  const tools = Object.keys(labels).sort();
  ctx.renderProjects({
    projects: [{
      name: "qwenwork",
      path: "/Users/qihuai/qh_workdir/dev_proj/qwenwork",
      tokens: 45.37e9,
      cost: 20663,
      tools: [...tools, "not-a-harness"],
    }],
  });
  const htmlOut = ctx.el.innerHTML;
  assert.match(htmlOut, /<strong>qwenwork<\/strong>/);
  assert.match(htmlOut, /45\.37B · \$20663/);
  assert.match(htmlOut, /title="\/Users\/qihuai\/qh_workdir\/dev_proj\/qwenwork"/);
  assert.match(htmlOut, /class="race-track" style="flex:1;height:4\.5px"/);
  assert.match(htmlOut, /class="race-bar" style="--d:0ms;width:100%;background:var\(--teal\)"/);
  assert.doesNotMatch(htmlOut, /class="tag"/);
  assert.equal(htmlOut.includes(">AGY<"), false);
  assert.equal(htmlOut.includes(">OPENCODE<"), false);

  for (const id of tools) {
    const mark = htmlOut.match(new RegExp(`<span class="proj-tool"[^>]*data-tool="${id}"[\\s\\S]*?<\\/span>`));
    assert.ok(mark, id);
    const chip = mark[0];
    const name = labels[id];
    assert.match(chip, new RegExp(`title="${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    assert.match(chip, new RegExp(`aria-label="${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    assert.match(chip, /role="img"/);
    assert.match(chip, /<svg width="13" height="13" viewBox="0 0 24 24"/);
    assert.equal(chip.includes(ctx.harnessIcon(id, false, 13)), true, id);
    const color = shownColor(id);
    assert.match(chip, new RegExp(`style="color:${color.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
  }
  const unknown = htmlOut.match(/<span class="proj-tool"[^>]*data-tool="not-a-harness"[\s\S]*?<\/span>/);
  assert.ok(unknown);
  assert.match(unknown[0], /title="NOT-A-HARNESS"/);
  assert.match(unknown[0], /aria-label="NOT-A-HARNESS"/);
  assert.match(unknown[0], /style="color:#6B7280"/);
  assert.match(unknown[0], /<circle cx="12" cy="12" r="3.25"\/>/);
});

test("model ranking and live tape use the same colored harness icons", () => {
  const ctx = kit();
  ctx.renderModelList({
    models: [{
      model: "gemini-4-neon",
      tools: ["antigravity", "opencode", "qoder"],
      tokens: 159.23e6,
      requests: 665,
      cache_hit: 95,
      cost: 58,
      out: 1,
      tps: 80,
      ttft_p50: 2,
      ttft_p95: 4,
      perf_samples: 10,
    }],
  });
  ctx.renderTape({
    recent_calls: [{
      time: "12-13 18:30:44",
      ts: 10,
      tool: "codex",
      tool_short: "CODEX",
      accent: "#ff00ff",
      model: "gpt-6.3-astra",
      out: 1200,
      gen: 2,
      ttft: null,
      tps: 38.4,
    }, {
      time: "12-13 18:27:40",
      ts: 9,
      tool: "not-a-harness",
      tool_short: "NOPE",
      accent: "#111111",
      model: "mystery",
      out: 10,
      gen: null,
      ttft: 1.2,
      tps: null,
    }],
  });
  const modelHtml = ctx.models.innerHTML;
  const tapeHtml = ctx.tape.innerHTML;
  assert.match(modelHtml, /gemini-4-neon/);
  assert.match(modelHtml, /159\.23M/);
  assert.match(modelHtml, /665 次 · 缓存 95% · \$58\.00/);
  assert.match(modelHtml, /class="model-tools"/);
  assert.doesNotMatch(modelHtml, /class="tag"/);
  assert.equal(modelHtml.includes(">AGY<"), false);
  assert.equal(modelHtml.includes(">OPENCODE<"), false);
  assert.equal(modelHtml.includes(">QODER<"), false);
  for (const id of ["antigravity", "opencode", "qoder"]) {
    const chip = modelHtml.match(new RegExp(`<span class="proj-tool"[^>]*data-tool="${id}"[\\s\\S]*?<\\/span>`));
    assert.ok(chip, id);
    const name = labels[id];
    assert.match(chip[0], new RegExp(`title="${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    assert.match(chip[0], new RegExp(`aria-label="${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    assert.equal(chip[0].includes(ctx.harnessIcon(id, false, 13)), true, id);
    const color = shownColor(id);
    assert.match(chip[0], new RegExp(`style="color:${color.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
  }

  assert.match(tapeHtml, /class="tape-tool"/);
  assert.match(tapeHtml, /18:30:44/);
  assert.match(tapeHtml, /gpt-6\.3-astra/);
  assert.match(tapeHtml, /38\.4\/s/);
  assert.doesNotMatch(tapeHtml, /class="tag"|CODEX|NOPE|#ff00ff/);
  const codex = tapeHtml.match(/<span class="proj-tool"[^>]*data-tool="codex"[\s\S]*?<\/span>/);
  assert.ok(codex);
  assert.match(codex[0], /title="Codex CLI"/);
  assert.match(codex[0], /aria-label="Codex CLI"/);
  assert.match(codex[0], /style="color:#5B53CE"/);
  assert.equal(codex[0].includes(ctx.harnessIcon("codex", false, 13)), true);
  const unknown = tapeHtml.match(/<span class="proj-tool"[^>]*data-tool="not-a-harness"[\s\S]*?<\/span>/);
  assert.ok(unknown);
  assert.match(unknown[0], /title="NOT-A-HARNESS"/);
  assert.match(unknown[0], /aria-label="NOT-A-HARNESS"/);
  assert.match(unknown[0], /style="color:#6B7280"/);

  const chips = html.slice(html.indexOf("function renderToolChips("), html.indexOf("function pickCodexQuotaBucket("));
  assert.match(chips, /class="mark"/);
  assert.match(chips, /\$\{esc\(lbl\)\}/);
  assert.match(chips, /harnessIcon\(t\.tool, false, 13\)/);
  assert.doesNotMatch(chips, /projectToolMark|class="tag"/);
  assert.match(html, /function blankPeekMarkup\(\)/);
  assert.equal(html.split("function projectToolMark(").length, 2);
  assert.match(html, /\(p\.tools \|\| \[\]\)\.map\(projectToolMark\)/);
  assert.match(html, /m\.tools\.map\(projectToolMark\)/);
  assert.match(html, /class="tape-tool">\$\{projectToolMark\(c\.tool\)\}/);
  assert.doesNotMatch(html, /class="tag"/);
});
