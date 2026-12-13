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

function kit() {
  const el = { innerHTML: "" };
  const ctx = vm.createContext({
    document: { getElementById: id => (id === "projList" ? el : null) },
    shouldAnimateCharts: false,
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
    + slice("function projectToolMark(", "// Event bindings"),
    ctx,
  );
  ctx.el = el;
  return ctx;
}

test("workspace ranking labels stay in sync with scanner display names", () => {
  assert.deepEqual(labels, scannerLabels(scanner));
  assert.deepEqual(Object.keys(labels).sort(), Object.keys(colors).sort());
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
    const color = id === "qoder" ? "var(--qoder-accent)" : colors[id];
    assert.match(chip, new RegExp(`style="color:${color.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
  }
  const unknown = htmlOut.match(/<span class="proj-tool"[^>]*data-tool="not-a-harness"[\s\S]*?<\/span>/);
  assert.ok(unknown);
  assert.match(unknown[0], /title="NOT-A-HARNESS"/);
  assert.match(unknown[0], /aria-label="NOT-A-HARNESS"/);
  assert.match(unknown[0], /style="color:#6B7280"/);
  assert.match(unknown[0], /<circle cx="12" cy="12" r="3.25"\/>/);
});

test("tool tags outside the workspace ranking stay text labels", () => {
  const model = html.slice(html.indexOf("function renderModelList("), html.indexOf("function renderModelList(") + 1800);
  const tape = html.slice(html.indexOf("function renderTape("), html.indexOf("function projectToolMark("));
  assert.match(model, /class="tag" style="background:\$\{TOOL_COLORS\[t\] \|\| "#6B7280"\}"/);
  assert.match(model, /t === "antigravity" \? "AGY" : t\.toUpperCase\(\)/);
  assert.doesNotMatch(model, /proj-tool|harnessIcon/);
  assert.match(tape, /class="tag" style="background:\$\{esc\(c\.accent\)\}"/);
  assert.doesNotMatch(tape, /proj-tool|harnessIcon/);
  assert.match(html, /function blankPeekMarkup\(\)/);
  assert.equal(html.split("function projectToolMark(").length, 2);
  assert.match(html, /\(p\.tools \|\| \[\]\)\.map\(projectToolMark\)/);
});
