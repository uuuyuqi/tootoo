const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const root = join(__dirname, "..");
const html = readFileSync(join(root, "ui/index.html"), "utf8");
const swift = readFileSync(join(root, "macos/main.swift"), "utf8");
const top = html.slice(html.indexOf("function pickCodexQuotaBucket("), html.indexOf("const numAnimState"));
const tone = html.slice(html.indexOf("function quotaBatteryTone("), html.indexOf("function quotaBatteryPools("));
const renderer = html.slice(html.indexOf("function renderQuotaDisclosure("), html.indexOf("let qcfgState = "));

function toneOf(remain) {
  return remain <= 10 ? "bad" : remain <= 40 ? "warn" : "good";
}
function colorOf(remain, shortWindow = false) {
  const toneName = toneOf(remain);
  return toneName === "bad" ? "var(--bad)" : toneName === "warn" ? "var(--warn)" : shortWindow ? "var(--quota-short)" : "var(--teal)";
}

test("pinned battery stays in the original bar slot beside the countdown", () => {
  const header = html.slice(html.indexOf('id="topQuota"'), html.indexOf('class="controls"'));
  const top = header.slice(header.indexOf('class="tq-top"'), header.indexOf('class="tq-bot"'));
  const bot = header.slice(header.indexOf('class="tq-bot"'));
  assert.doesNotMatch(top, /id="tqRst"/);
  assert.match(bot, /id="tqRst"/);
  assert.match(html, /align-items: flex-end/);
  assert.match(html, /\.top-quota \.quota-batt-meter \{ flex: none; width: 68px/);
  assert.match(html, /body\.popover-mode \.top-quota \.quota-batt-meter \{ width: 58px/);
  assert.match(html, /\.top-quota \.quota-batt-shell \{\s*flex: none;\s*width: 65px;\s*height: 4px/);
  assert.match(html, /grid-template-columns: repeat\(11, 5px\)/);
  assert.match(html, /body\.popover-mode \.top-quota \.quota-batt-shell \{ width: 55px; grid-template-columns: repeat\(8, 6px\)/);
  assert.match(html, /\.top-quota \.quota-batt-shell \{\s*flex: none;\s*width: 65px;[\s\S]*?gap: 1px/);
  assert.doesNotMatch(html, /max-width:\s*420px|min-width:\s*96px|flex-wrap: wrap; row-gap: 6px|gap: 0\.5px/);
});

test("remaining quota uses one 10/40 boundary everywhere it is colored", () => {
  assert.match(tone, /remain <= 10 \? "bad" : remain <= 40 \? "warn" : "good"/);
  assert.match(top, /remPct <= 10 \? "var\(--bad\)" : remPct <= 40 \? "var\(--warn\)" : "var\(--teal\)"/);
  assert.match(html, /quotaRemainColor\(remaining, shortWindow\)/);
  assert.match(html, /const col = quotaRemainColor\(remPct\)/);
  assert.doesNotMatch(html, /<= 15 \? "bad"|<= 35 \? "warn"|<= 15 \? "var\(--bad\)"|<= 30 \? "var\(--warn\)"/);
  assert.match(swift, /if pct <= 10 \{/);
  assert.match(swift, /\} else if pct <= 40 \{/);
  assert.doesNotMatch(swift, /pct <= 15|pct <= 30/);
});

test("battery tone and short-window color keep the healthy side above 40", () => {
  const ctx = vm.createContext({});
  vm.runInContext(tone, ctx);
  for (const remain of [0, 10, 10.1, 25, 40, 40.4, 41, 60, 100]) {
    assert.equal(ctx.quotaBatteryTone(remain), toneOf(remain), String(remain));
    assert.equal(ctx.quotaRemainColor(remain, false), colorOf(remain, false), String(remain));
    assert.equal(ctx.quotaRemainColor(remain, true), colorOf(remain, true), "short " + remain);
    const meter = ctx.quotaBattery(remain, 12, "", true);
    assert.match(meter, new RegExp("quota-batt-" + toneOf(remain)));
    assert.equal((meter.match(/<i\b/g) || []).length, 12);
    assert.match(meter, /quota-batt-shell/);
    assert.match(meter, /aria-hidden="true"/);
  }
  assert.match(ctx.quotaRemainColor(60, true), /--quota-short/);
  assert.match(ctx.quotaRemainColor(40, true), /--warn/);
  assert.match(ctx.quotaRemainColor(10, true), /--bad/);
});

test("pinned quota text and segmented meter follow the displayed remaining percent", () => {
  const nodes = Object.fromEntries(["topQuota", "tqName", "tqPct", "tqRst", "tqMeter"].map(id => [id, {
    style: {}, textContent: "", innerHTML: "", title: "",
    classList: { add() {}, remove() {} }, removeAttribute() {},
  }]));
  const ctx = vm.createContext({
    menuBarQuotaBar: "codex",
    document: { getElementById: id => nodes[id] || null },
    fmtResetTime: () => "6天14h",
  });
  vm.runInContext(tone + "\n" + top, ctx);
  const paint = used => {
    ctx.renderTopQuota({ quotas: { codex: { primary: { used_percent: used, window_minutes: 10080, resets_at: 1 } } } });
    const remain = Math.max(0, Math.min(100, Math.round(100 - used)));
    assert.equal(nodes.tqPct.textContent, `剩 ${remain}%`);
    assert.equal(nodes.tqPct.style.color, colorOf(remain));
    const snapped = ctx.quotaBattery(remain, 11, "", true).replace(/--batt-fill:(\d+)%/g, (_, pct) => {
      return `--batt-fill:${Math.round(5 * Number(pct) / 100)}px`;
    });
    assert.equal(nodes.tqMeter.innerHTML, snapped);
    assert.equal((nodes.tqMeter.innerHTML.match(/<i\b/g) || []).length, 11);
    assert.equal(nodes.tqRst.textContent, "6天14h");
    assert.equal(nodes.tqName.textContent, "Codex 周");
  };
  paint(40);
  paint(59.6);
  paint(60);
  paint(90);
  paint(4);
  assert.equal(ctx.quotaBatteryTone(40.4), "good");
  assert.match(nodes.tqMeter.innerHTML, /quota-batt-good/);
});

test("folded short windows stay indigo only while remaining is above 40", () => {
  const ctx = vm.createContext({
    localStorage: { getItem: () => "1" },
    esc: value => String(value),
  });
  vm.runInContext(tone + "\n" + html.slice(html.indexOf("function renderQuotaDisclosure("), html.indexOf("function quotaDisclosureMinutes(")), ctx);
  const folded = (remain, shortWindow) => ctx.renderQuotaDisclosure("kimi", "Kimi", "5h 剩", remain, "2h", "", shortWindow);
  assert.match(folded(60, true), /background:var\(--quota-short\)/);
  assert.match(folded(40.4, true), /background:var\(--quota-short\)/);
  assert.match(folded(40, true), /background:var\(--warn\)/);
  assert.match(folded(25, true), /background:var\(--warn\)/);
  assert.match(folded(10, true), /background:var\(--bad\)/);
  assert.match(folded(60, false), /background:var\(--teal\)/);
  assert.match(folded(60, true), /aria-expanded="false"/);
});

test("local estimate bars and one-decimal Grok Bot batteries use the same bands", () => {
  const lists = [{}, {}].map(() => ({ querySelectorAll: () => [] }));
  const ctx = vm.createContext({
    state: { tool: "all" },
    document: { getElementById: id => id === "agentList" ? lists[0] : id === "agentListPop" ? lists[1] : null },
    localStorage: { getItem: () => null },
    esc: value => String(value),
    fmtResetTime: () => "2h",
    fmtNum: String,
    splitNumUnit: String,
    fmtCostRich: String,
  });
  vm.runInContext(top + "\n" + renderer, ctx);
  const now = Date.now() / 1000 + 10_000;
  const draw = used => {
    ctx.renderAgents({
      kpi: { tokens: 5 },
      tools: [{
        tool: "kimi", label: "Kimi", tokens: 5, cache_hit: 0, tps: 1, ttft_p50: 1, cost: 0,
        quota: { source: "local", primary: { key: "kimi", window_minutes: 300, used_percent: used, limit_value: 100, used_value: used } },
      }],
    });
    return lists[0].innerHTML;
  };
  const healthy = draw(40);
  assert.match(healthy, /background:var\(--quota-short\)/);
  assert.match(healthy, /background:var\(--teal\)/);
  assert.match(draw(60), /background:var\(--warn\)/);
  assert.doesNotMatch(draw(60), /background:var\(--quota-short\)|background:var\(--teal\)/);
  assert.match(draw(90), /background:var\(--bad\)/);
  const bot = ctx.renderGrokBotAgent({ sessions: 1 }, {
    source: "local_cache", expires_at: now, read_at: now - 10,
    buckets: [{ key: "grokbot:weekly", used_percent: 59.6, resets_at: now }],
  });
  assert.match(bot, /40\.4%/);
  assert.match(bot, /quota-batt-good/);
  const low = ctx.renderGrokBotAgent({ sessions: 1 }, {
    source: "local_cache", expires_at: now, read_at: now - 10,
    buckets: [{ key: "grokbot:weekly", used_percent: 90, resets_at: now }],
  });
  assert.match(low, /quota-batt-bad/);
});
