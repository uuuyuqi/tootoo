const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

const root = join(__dirname, "..");
const html = readFileSync(join(root, "ui/index.html"), "utf8");
const scanner = readFileSync(join(root, "scanner.py"), "utf8");
const renderer = html.slice(html.indexOf("function renderQuotaDisclosure("), html.indexOf("let qcfgState = "));
const toolChipsFn = html.slice(html.indexOf("function renderToolChips("), html.indexOf("function pickCodexQuotaBucket("));

function objectKeys(source, startToken, indent) {
  const start = source.indexOf(startToken);
  const end = source.indexOf("\n}", start);
  const re = new RegExp(`^${indent}(?:"([a-z0-9]+)"|([a-z0-9]+))\\s*:`, "gm");
  return [...source.slice(start, end).matchAll(re)].map(match => match[1] || match[2]);
}

const scannerIds = objectKeys(scanner, "TOOL_META = {", "    ");
const colorIds = objectKeys(html, "const TOOL_COLORS = {", "  ");
const harnessIds = [...new Set([...scannerIds, ...colorIds, "grokbot"])].sort();
const markOf = (ctx, id) => {
  const svg = ctx.harnessIcon(id);
  return svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
};

function kit() {
  const ctx = vm.createContext({
    localStorage: { getItem: () => null },
    esc: value => String(value).replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[ch])),
  });
  vm.runInContext(renderer, ctx);
  return ctx;
}

const pools = [
  { name: "Gemini", items: [{ key: "week", period: "周", remain: 58, resetAt: "2天21小时", title: "Gemini Models · Weekly" }] },
  { name: "Claude / GPT", items: [{ key: "hour", period: "5h", remain: 90, resetAt: "2小时32分" }] },
];

test("the icon set covers every scanner and UI harness, including Grok Bot", () => {
  assert.deepEqual(scannerIds.sort(), colorIds.sort());
  assert.equal(scannerIds.length, 19);
  const ctx = kit();
  const fallback = markOf(ctx, "not-a-harness");
  const seen = new Map();
  for (const id of harnessIds) {
    const mark = markOf(ctx, id);
    assert.notEqual(mark, fallback, id);
    assert.doesNotMatch(mark, /#[0-9A-Fa-f]{3,8}|<image\b|url\(/, id);
    const cursorPair = id === "codex" || id === "grokbuild";
    if (cursorPair) {
      const cursorMark = markOf(ctx, "codex");
      assert.equal(mark, cursorMark, `${id} should use the Cursor harness mark`);
    } else {
      assert.equal(seen.has(mark), false, `${id} repeats ${seen.get(mark)}`);
    }
    if (!cursorPair) seen.set(mark, id);
  }
  assert.equal(seen.size, harnessIds.length - 2);
  assert.equal(markOf(ctx, "grokbuild"), markOf(ctx, "codex"));
  assert.notEqual(markOf(ctx, "grokbot"), markOf(ctx, "grok"));
  assert.ok(markOf(ctx, "grokbot").includes("M2.250 12"));
  assert.doesNotMatch(markOf(ctx, "grokbot"), /M8\.05 16\.55/);
});

test("marks share one currentColor frame instead of an Antigravity-only path", () => {
  const ctx = kit();
  assert.doesNotMatch(html, /M5 30 16 10|viewBox="0 0 40 40"|tool==="antigravity" \? '<span class="quota-detail-icon"/);
  for (const id of ["antigravity", "codex", "cline", "grokbot", "unknown-tool"]) {
    const svg = ctx.harnessIcon(id);
    assert.match(svg, /^<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1\.8" stroke-linecap="round" stroke-linejoin="round">/);
    assert.match(svg, /<\/svg>$/);
    const chipSvg = ctx.harnessIcon(id, false, 13);
    assert.match(chipSvg, /^<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1\.8" stroke-linecap="round" stroke-linejoin="round">/);
    assert.match(chipSvg, /<\/svg>$/);
  }
  assert.match(ctx.harnessIcon("antigravity", true), /width="22" height="22".*data-harness-icon="antigravity"|data-harness-icon="antigravity".*width="22" height="22"/);
  assert.match(ctx.harnessIcon("not-a-harness", true), /data-harness-icon="unknown"/);
  assert.ok(markOf(ctx, "antigravity").includes("M3.2 19.1"));
  assert.doesNotMatch(markOf(ctx, "antigravity"), /q4-7|M5 30/);
});

test("every multi-window detail header renders its shared mark", () => {
  const ctx = kit();
  const single = ctx.renderQuotaBattery("codex", "Codex", [pools[0]]);
  assert.doesNotMatch(single, /quota-detail-icon|data-harness-icon|<template/);
  for (const id of harnessIds) {
    const markup = ctx.renderQuotaBattery(id, id === "antigravity" ? "Antigravity (agy)" : id, pools);
    const detail = markup.split("<template")[1];
    assert.ok(detail.includes(ctx.harnessIcon(id, true)), id);
    assert.equal(detail.includes(markOf(ctx, "antigravity")), id === "antigravity", id);
    assert.match(detail, new RegExp(`data-harness-icon="${id}"`));
  }
  const agy = ctx.renderQuotaBattery("antigravity", "Antigravity (agy)", pools, "AGY CLI");
  assert.match(agy, /quota-detail-title">Antigravity<\/h3><p class="quota-detail-caption">模型额度明细/);
  assert.match(agy, /data-quota-pin="week"/);
  assert.doesNotMatch(agy, /M5 30|q4-7 8 0/);
});

test("overview tool chips render 13px harness marks and keep dot for All", () => {
  for (const isPopover of [false, true]) {
    const bar = { innerHTML: "", querySelectorAll: () => [] };
    const ctx = vm.createContext({
      localStorage: { getItem: () => null },
      document: {
        getElementById: id => (id === "toolBar" ? bar : null),
        body: { classList: { toggle() {} } },
      },
      state: { tool: "all" },
      isPopover,
      fmtNum: String,
      esc: value => String(value).replace(/[&<>"']/g, ch => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
      }[ch])),
    });
    vm.runInContext(renderer + toolChipsFn, ctx);
    ctx.renderToolChips({
      available_tools: [
        { tool: "antigravity", label: "AGY", short: "AGY", accent: "#E54826", tokens: 5550000, requests: 100 },
        { tool: "codex", label: "Codex", short: "CODEX", accent: "#5B53CE", tokens: 18150000, requests: 50 },
        { tool: "grok", label: "Grok CLI", short: "GROK", accent: "#28282E", tokens: 0, requests: 5 },
      ],
      grokbot: { sessions: 1 },
    });
    const chipOf = id => {
      const m = bar.innerHTML.match(new RegExp(`<button[^>]*data-tool="${id}"[\\s\\S]*?<\\/button>`));
      assert.ok(m, `missing chip ${id}`);
      return m[0];
    };
    const allChip = chipOf("all");
    assert.match(allChip, /<span class="dot" style="background:currentColor"><\/span>/);
    assert.doesNotMatch(allChip, /class="mark"|<svg/);

    const agyChip = chipOf("antigravity");
    assert.match(agyChip, /class="mark" style="color:#E54826"/);
    assert.match(agyChip, /<svg width="13" height="13"[\s\S]*M3\.2 19\.1/);
    assert.doesNotMatch(agyChip, /class="dot"/);

    const codexChip = chipOf("codex");
    assert.match(codexChip, /class="mark" style="color:#5B53CE"/);
    assert.match(codexChip, /<svg width="13" height="13"/);

    const grokChip = chipOf("grok");
    assert.match(grokChip, /class="mark" style="color:var\(--grok-accent\)"/);
    assert.match(grokChip, /<svg width="13" height="13"[\s\S]*M8\.05 16\.55/);

    const botChip = chipOf("grokbot");
    assert.match(botChip, /class="mark" style="color:var\(--grok-accent\)"/);
    assert.match(botChip, /<svg width="13" height="13"[\s\S]*M2\.250 12/);
    assert.doesNotMatch(botChip, /M8\.05 16\.55|class="dot"/);
  }
});

test("tool cards use the same 13px harness mark instead of a status dot", () => {
  const ctx = kit();
  const samples = [
    ["antigravity", "Antigravity (agy)", "M3\\.2 19\\.1"],
    ["codex", "Codex CLI", "M8\\.086\\.457"],
    ["grok", "Grok CLI", "M8\\.05 16\\.55"],
    ["grokbot", "Grok Bot", "M2\\.250 12"],
  ];
  for (const [id, label, path] of samples) {
    const identity = ctx.renderAgentIdentity(label, null, id);
    assert.match(identity, /class="mark" style="color:var\(--tool-ink\)"/);
    assert.match(identity, new RegExp(`<svg width="13" height="13"[\\s\\S]*${path}`));
    assert.equal(identity.includes(markOf(ctx, id)), true, id);
  }
  assert.doesNotMatch(html, /\.agent-usage \.agent-name::before\s*\{[^}]*border-radius:\s*50%/);
  assert.doesNotMatch(ctx.renderAgentIdentity("Antigravity (agy)", {plan: "Google AI Ultra"}), /class="mark"/);
});
