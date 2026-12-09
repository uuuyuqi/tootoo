const assert = require("node:assert/strict");
const {test} = require("node:test");
const {readFileSync} = require("node:fs");
const {join} = require("node:path");
const vm = require("node:vm");

const html = readFileSync(join(__dirname, "../ui/index.html"), "utf8");
const renderer = html.slice(html.indexOf("function renderQuotaDisclosure("), html.indexOf("let qcfgState = "));

function kit() {
  const ctx = vm.createContext({
    state: {tool: "all"},
    document: {getElementById: () => null},
    localStorage: {getItem: () => null, setItem() {}},
    esc: value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;"),
    fmtResetTime: value => `reset:${value}`,
    fmtNum: value => {
      const n = Number(value);
      if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
      if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
      return String(Math.round(n));
    },
    splitNumUnit: String,
    fmtCostRich: String,
  });
  vm.runInContext(renderer, ctx);
  return ctx;
}

const week = (extra = {}) => ({
  key: "week", window_minutes: 10080, used_percent: 20, resets_at: 1_765_300_000,
  local_week: {start: 1_764_695_200, end: 1_765_300_000, tokens: 1_840_000, ...extra},
});

test("the quota cell stays free of the local week line", () => {
  const ctx = kit();
  const markup = ctx.renderQuotaBattery("codex", "Codex", ctx.quotaBatteryPools([
    week(),
    {key: "five", window_minutes: 300, used_percent: 8, resets_at: 1_765_010_000},
  ], false, "Codex"));
  const [cell, detail] = markup.split("<template");
  assert.doesNotMatch(cell, /本周期本机/);
  assert.match(cell, /class="quota-detail-open"/);
  assert.match(detail, /本周期本机 <strong>1\.84M<\/strong> Token/);
  assert.match(detail, /quota-local-week-range/);
  assert.equal((detail.match(/class="quota-local-week"/g) || []).length, 1);
  const rows = detail.split('<div class="quota-detail-row"').slice(1).map(chunk => chunk.split("</div>")[0]);
  assert.equal(rows.length, 2);
  assert.ok(rows.every(row => !row.includes("本周期本机")));
  assert.match(detail, /<\/div><\/div><p class="quota-local-week">本周期本机 <strong>1\.84M<\/strong> Token<span class="quota-local-week-range">/);
  const css = html.slice(html.indexOf(".quota-local-week {"), html.indexOf(".quota-detail-pin {"));
  assert.match(css, /\.quota-local-week-range \{[^}]*display:\s*inline/);
  assert.doesNotMatch(css, /display:\s*block/);
  assert.match(html, /\.quota-detail-pair:has\(> \.quota-detail-row:only-child\) > \.quota-detail-row \{[^}]*grid-column:\s*1 \/ -1/);
  const rowCss = html.slice(html.indexOf(".quota-detail-row {"), html.indexOf(".quota-local-week {"));
  assert.match(rowCss, /grid-template-areas:\s*"label label" "value meta" "meter meter"/);
  assert.match(rowCss, /\.quota-detail-row \.quota-batt-value \{[^}]*grid-area:\s*value/);
  assert.match(rowCss, /\.quota-detail-row \.quota-batt-meter \{[^}]*grid-area:\s*meter/);
  assert.match(rowCss, /\.quota-detail-row \.quota-batt-meta \{[^}]*grid-area:\s*meta[^}]*justify-self:\s*end/);
  assert.match(rowCss, /\.quota-detail-row \.quota-batt-meta \{[^}]*text-align:\s*right/);
  assert.doesNotMatch(rowCss, /\.quota-detail-row \.quota-batt-meta \{[^}]*text-align:\s*left/);
  assert.match(html, /\.quota-detail-pin \{ position:absolute; top:0; right:8px;/);
});

test("an unknown week renders an em dash and a covered zero stays zero", () => {
  const ctx = kit();
  const unknown = ctx.quotaLocalWeekHtml({start: null, end: null, tokens: null});
  const zero = ctx.quotaLocalWeekHtml({start: 1_764_695_200, end: 1_765_300_000, tokens: 0});
  assert.match(unknown, /本周期本机 <strong>—<\/strong>/);
  assert.doesNotMatch(unknown, /Token|quota-local-week-range/);
  assert.match(zero, /本周期本机 <strong>0<\/strong> Token/);
  assert.match(zero, /quota-local-week-range/);
});

test("a single weekly window can open its detail without printing the line on the cell", () => {
  const ctx = kit();
  const markup = ctx.renderQuotaBattery("grok", "Grok CLI", [{name: "Grok CLI", items: [{
    key: "grok:weekly", period: "周", remain: 70, resetAt: "2天3h",
    localWeek: {start: 1_764_695_200, end: 1_765_300_000, tokens: null},
  }]}]);
  const [cell, detail] = markup.split("<template");
  assert.match(cell, /quota-battery-line--single quota-battery-line--detail/);
  assert.doesNotMatch(cell, /本周期本机/);
  assert.match(detail, /本周期本机 <strong>—<\/strong>/);
  assert.doesNotMatch(detail, /本周期本机 <strong>—<\/strong> Token/);
});

test("five-hour-only quotas keep the cell and do not grow a detail", () => {
  const ctx = kit();
  const markup = ctx.renderQuotaBattery("codex", "Codex", ctx.quotaBatteryPools([
    {key: "five", window_minutes: 300, used_percent: 8},
  ], false, "Codex"));
  assert.doesNotMatch(markup, /本周期本机|data-quota-tool|quota-detail-open/);
});
