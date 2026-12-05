const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

const root = join(__dirname, "..");
const html = readFileSync(join(root, "ui/index.html"), "utf8");
const scanner = readFileSync(join(root, "scanner.py"), "utf8");
const renderer = html.slice(html.indexOf("function renderQuotaDisclosure("), html.indexOf("let qcfgState = "));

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
  assert.equal(scannerIds.length, 18);
  const ctx = kit();
  const fallback = markOf(ctx, "not-a-harness");
  const seen = new Map();
  for (const id of harnessIds) {
    const mark = markOf(ctx, id);
    assert.notEqual(mark, fallback, id);
    assert.doesNotMatch(mark, /#[0-9A-Fa-f]{3,8}|<image\b|url\(/, id);
    if (id === "grokbot") {
      assert.equal(mark, markOf(ctx, "grok"));
      continue;
    }
    assert.equal(seen.has(mark), false, `${id} repeats ${seen.get(mark)}`);
    seen.set(mark, id);
  }
  assert.equal(seen.size, harnessIds.length - 1);
});

test("marks share one currentColor frame instead of an Antigravity-only path", () => {
  const ctx = kit();
  assert.doesNotMatch(html, /M5 30 16 10|viewBox="0 0 40 40"|tool==="antigravity" \? '<span class="quota-detail-icon"/);
  for (const id of ["antigravity", "codex", "cline", "unknown-tool"]) {
    const svg = ctx.harnessIcon(id);
    assert.match(svg, /^<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1\.8" stroke-linecap="round" stroke-linejoin="round">/);
    assert.match(svg, /<\/svg>$/);
  }
  assert.match(ctx.harnessIcon("antigravity", true), /data-harness-icon="antigravity"/);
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
