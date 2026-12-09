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
  assert.doesNotMatch(detail, /quota-local-week-range|→|至|起|止/);
  assert.equal((detail.match(/class="quota-local-week"/g) || []).length, 1);
  assert.doesNotMatch(detail, /quota-detail-group--cycle-share/);
  const rows = detail.split('<div class="quota-detail-row"').slice(1).map(chunk => chunk.split("</div>")[0]);
  assert.equal(rows.length, 2);
  assert.ok(rows.every(row => !row.includes("本周期本机")));
  assert.doesNotMatch(rows[0], /quota-cycle-ends/);
  assert.match(rows[1], /<span class="quota-cycle-ends"><span class="quota-cycle-end quota-cycle-end--start"><strong>\d{2}\/\d{2}<\/strong><small>\d{2}:\d{2}<\/small><\/span><span class="quota-cycle-end quota-cycle-end--end"><strong>\d{2}\/\d{2}<\/strong><small>\d{2}:\d{2}<\/small><\/span><\/span>/);
  assert.match(detail, /<\/div><\/div><p class="quota-local-week">本周期本机 <strong>1\.84M<\/strong> Token<\/p>/);
  const css = html.slice(html.indexOf(".quota-local-week {"), html.indexOf(".quota-detail-pin {"));
  assert.doesNotMatch(css, /quota-local-week-range/);
  assert.match(css, /\.quota-cycle-ends \{[^}]*position:\s*absolute[^}]*left:\s*0[^}]*right:\s*0[^}]*display:\s*flex[^}]*justify-content:\s*space-between/);
  assert.match(css, /\.quota-cycle-end strong \{[^}]*font:\s*700 10px\/1\.4 var\(--font-mono\)/);
  const timeRule = css.match(/\.quota-cycle-end small \{[^}]*\}/)[0];
  assert.match(timeRule, /position:\s*absolute/);
  assert.match(timeRule, /font:\s*500 8px\/1 var\(--font-mono\)/);
  assert.match(timeRule, /color:\s*var\(--ink-soft\)/);
  assert.match(css, /\.quota-local-week \{[^}]*margin:\s*0 12px 8px/);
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
  const zeroEnds = ctx.quotaCycleEndsHtml({start: 1_764_695_200, end: 1_765_300_000, tokens: 0});
  assert.match(unknown, /本周期本机 <strong>—<\/strong>/);
  assert.doesNotMatch(unknown, /Token|quota-cycle-end/);
  assert.equal(ctx.quotaCycleEndsHtml({start: null, end: null, tokens: null}), "");
  assert.match(zero, /本周期本机 <strong>0<\/strong> Token/);
  assert.doesNotMatch(zero, /quota-cycle-end|→/);
  assert.match(zeroEnds, /quota-cycle-end--start[\s\S]*<small>\d{2}:\d{2}<\/small>[\s\S]*quota-cycle-end--end/);
  assert.doesNotMatch(zeroEnds, /→|至|—/);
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
  assert.match(detail, /quota-detail-group--cycle-share/);
  assert.match(detail, /quota-cycle-end--start/);
  assert.match(detail, /quota-cycle-end--end/);
  assert.doesNotMatch(detail, /→/);
});

test("five-hour-only quotas keep the cell and do not grow a detail", () => {
  const ctx = kit();
  const markup = ctx.renderQuotaBattery("codex", "Codex", ctx.quotaBatteryPools([
    {key: "five", window_minutes: 300, used_percent: 8},
  ], false, "Codex"));
  assert.doesNotMatch(markup, /本周期本机|data-quota-tool|quota-detail-open/);
});
