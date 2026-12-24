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
    assert.equal(seen.has(mark), false, `${id} repeats ${seen.get(mark)}`);
    seen.set(mark, id);
  }
  assert.equal(seen.size, harnessIds.length);
  assert.notEqual(markOf(ctx, "grokbuild"), markOf(ctx, "codex"));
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

test("tool cards use an 18px harness mark instead of a status dot", () => {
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
    assert.match(identity, new RegExp(`<svg width="18" height="18"[\\s\\S]*${path}`));
    assert.equal(identity.includes(markOf(ctx, id)), true, id);
  }
  assert.doesNotMatch(html, /\.agent-usage \.agent-name::before\s*\{[^}]*border-radius:\s*50%/);
  assert.doesNotMatch(ctx.renderAgentIdentity("Antigravity (agy)", {plan: "Google AI Ultra"}), /class="mark"/);
  assert.match(ctx.renderAgentIdentity("Antigravity (agy)", {plan: "Google AI Ultra"}, "antigravity"),
    />Antigravity<\/span><\/span><span class="quota-badge agent-plan" title="Google AI Ultra">Ultra<\/span>/);
});

test("a single card on the final row spans the grid and lays out its metrics horizontally", () => {
  for (const columns of [2, 3, 4, 5]) {
    assert.ok(html.includes('.agent-item:last-child:nth-child(' + columns + 'n+1) { grid-column:1/-1; }'));
  }
  const wide = html.match(/@container \(min-width:355px\) \{[^]*?\n  \}/)[0];
  assert.match(wide, /\.usage-detail-open \{\s*display:flex; align-items:center; justify-content:space-between/);
  assert.match(wide, /\.agent-stats \{ width:212px/);
  assert.match(html, /\.agent-vol \{\s*font-size:24px; line-height:30px/);
  assert.match(html, /\.agent-stats \{ display:grid; grid-template-columns:repeat\(2,minmax\(0,1fr\)\); gap:4px 14px/);
});

test("Grok Bot eyes stay a readable face at the 13px filter, 18px card and 14px detail header", () => {
  const ctx = kit();
  const mark = markOf(ctx, "grokbot");
  assert.match(mark, /fill-rule="evenodd"/);
  assert.match(mark, /stroke="none"/);
  assert.match(mark, /M2\.250 12 A9\.750 9\.750 0 1 1 21\.750 12 A9\.750 9\.750 0 1 1 2\.250 12 Z/);
  assert.doesNotMatch(mark, /M8\.05 16\.55/);
  const eyes = [...mark.matchAll(/M([0-9.]+) ([0-9.]+) A([0-9.]+) ([0-9.]+) ([0-9.]+) 1 1 ([0-9.]+) ([0-9.]+) A\3 \4 \5 1 1 \1 \2 Z/g)]
    .map(match => ({
      x1: Number(match[1]), y1: Number(match[2]),
      rx: Number(match[3]), ry: Number(match[4]), rot: Number(match[5]),
      x2: Number(match[6]), y2: Number(match[7]),
    }))
    .filter(eye => eye.ry < 8)
    .map(eye => ({...eye, cx: (eye.x1 + eye.x2) / 2, cy: (eye.y1 + eye.y2) / 2}))
    .sort((a, b) => a.cx - b.cx);
  assert.equal(eyes.length, 2);
  const [left, right] = eyes;
  const px = (units, size) => units * size / 24;
  for (const eye of eyes) {
    assert.ok(px(eye.ry * 2, 13) >= 1.2, `minor axis ${px(eye.ry * 2, 13).toFixed(2)}px at 13`);
    assert.ok(px(eye.rx * 2, 13) >= 2.4, `major axis ${px(eye.rx * 2, 13).toFixed(2)}px at 13`);
    assert.ok(eye.cy < 11, "eyes sit in the upper half of the face");
    const rad = eye.rot * Math.PI / 180;
    const ca = Math.cos(rad), sa = Math.sin(rad);
    for (let i = 0; i < 48; i++) {
      const t = 2 * Math.PI * i / 48;
      const x = eye.rx * Math.cos(t), y = eye.ry * Math.sin(t);
      const pxX = eye.cx + x * ca - y * sa;
      const pxY = eye.cy + x * sa + y * ca;
      const dist = Math.hypot(pxX - 12, pxY - 12);
      assert.ok(dist <= 9.4, `eye leaves the circle at ${dist.toFixed(2)}`);
    }
  }
  assert.ok(right.cx > left.cx + 2);
  assert.ok(right.cy < left.cy);
  assert.ok(left.ry > right.ry);
  const samples = (eye) => {
    const rad = eye.rot * Math.PI / 180;
    const ca = Math.cos(rad), sa = Math.sin(rad);
    return Array.from({length: 24}, (_, i) => {
      const t = 2 * Math.PI * i / 24;
      const x = eye.rx * Math.cos(t), y = eye.ry * Math.sin(t);
      return [eye.cx + x * ca - y * sa, eye.cy + x * sa + y * ca];
    });
  };
  const gap = Math.min(...samples(left).flatMap(a => samples(right).map(b => Math.hypot(a[0] - b[0], a[1] - b[1]))));
  assert.ok(gap > 0.7, `eyes collide, gap ${gap.toFixed(2)}`);
  assert.match(ctx.harnessIcon("grokbot", false, 14), /width="14" height="14"[\s\S]*A2\.730 1\.505 66/);
  assert.match(ctx.harnessIcon("grokbot", false, 13), /width="13" height="13"[\s\S]*A2\.380 1\.190 58/);
  assert.match(html, /function usageNav\(tool, data, ui\) \{[\s\S]*?harnessIcon\(tool, false, 14\)/);
  assert.match(html, /function renderAgentIdentity\(label, quota, tool = ""\) \{[\s\S]*?harnessIcon\(tool, false, 18\)/);
  for (const id of ["codex", "grok", "claude", "antigravity"]) {
    assert.equal(markOf(ctx, id).includes("A2.730 1.505"), false, id);
  }
});

test("tool cards carry a Variant A oversized harness watermark on a solid surface", () => {
  const ctx = kit();
  const watermarkFn = html.slice(html.indexOf("function agentUsageWatermark("), html.indexOf("function fmtCycleParts("));
  vm.runInContext(watermarkFn, ctx);

  const cardCss = html.slice(html.indexOf("  .agent-item.agent-usage {\n    --card-face:"), html.indexOf("  .agent-item.agent-usage:hover"));
  assert.match(cardCss, /position:\s*relative/);
  assert.match(cardCss, /overflow:\s*hidden/);
  assert.match(cardCss, /background:\s*var\(--card-face\)/);
  assert.match(cardCss, /--card-face:\s*var\(--surface\)/);
  assert.match(cardCss, /border:\s*1px solid color-mix\(in srgb, var\(--tool-ink\) 17%, var\(--border\)\)/);
  assert.match(cardCss, /\[data-theme="dark"\] \.agent-item\.agent-usage[\s\S]*border-color:\s*color-mix\(in srgb, var\(--tool-ink\) 22%, var\(--border\)\)/);
  assert.doesNotMatch(cardCss, /radial-gradient|linear-gradient|mask-image|fade/);

  const markCss = html.slice(html.indexOf("  .agent-usage-watermark {"), html.indexOf("  .agent-item.agent-usage:hover"));
  assert.match(markCss, /\.agent-usage-watermark \{[\s\S]*position:\s*absolute/);
  assert.match(markCss, /top:\s*var\(--top, -54px\)/);
  assert.match(markCss, /right:\s*var\(--right, -82px\)/);
  for (const [tool, top, right] of [
    ["codex", -54, -87], ["claude", -60, -80], ["antigravity", -61, -78],
    ["opencode", -49, -82], ["grokbot", -73, -43],
  ]) {
    const rule = cardCss.split('.agent-item[data-tool="' + tool + '"]')[1].split("}")[0];
    assert.ok(rule.includes('--top:' + top + 'px; --right:' + right + 'px;'), tool);
  }
  assert.match(markCss, /width:\s*var\(--tool-watermark-size\)/);
  assert.match(markCss, /height:\s*var\(--tool-watermark-size\)/);
  assert.match(cardCss, /--tool-watermark-size:\s*256px/);
  assert.match(markCss, /opacity:\s*0\.048/);
  assert.match(markCss, /pointer-events:\s*none/);
  assert.match(markCss, /z-index:\s*-1/);
  assert.match(markCss, /\[data-theme="dark"\] \.agent-usage-watermark \{[\s\S]*color:\s*color-mix\(in srgb, var\(--tool-ink\) 70%, #ffffff\)/);
  assert.match(markCss, /\[data-theme="dark"\] \.agent-usage-watermark \{[\s\S]*opacity:\s*0\.11/);
  assert.match(cardCss, /isolation:\s*isolate/);
  assert.doesNotMatch(markCss, /mask-image|linear-gradient|radial-gradient/);

  for (const id of harnessIds) {
    const mark = ctx.agentUsageWatermark(id);
    assert.match(mark, /^<span class="agent-usage-watermark" aria-hidden="true">/);
    assert.equal(mark.includes(ctx.harnessIcon(id, false, 256)), true, id);
    assert.match(mark, /width="256" height="256"/);
  }
  const fallback = ctx.agentUsageWatermark("not-a-harness");
  assert.equal(fallback.includes(ctx.harnessIcon("not-a-harness", false, 256)), true);
  assert.match(fallback, /<circle cx="12" cy="12" r="3.25"\/>/);

  assert.match(html, /function renderGrokBotAgent\([\s\S]*?agentUsageWatermark\("grokbot"\)/);
  assert.match(html, /\$\{agentUsageWatermark\(t\.tool\)\}/);
  assert.match(html, /class="agent-share-pill"/);
});
