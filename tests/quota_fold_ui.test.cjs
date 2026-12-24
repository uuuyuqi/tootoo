const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

const html = readFileSync(join(__dirname, "../ui/index.html"), "utf8");
const renderer = html.slice(html.indexOf("function renderQuotaDisclosure("), html.indexOf("let qcfgState = "));
const kit=()=>{
  const prefs=new Map(), lists=[{},{}].map(()=>({querySelectorAll:()=>[]}));
  const ctx=vm.createContext({
    state:{tool:"all"}, document:{getElementById:id=>id==="agentList" ? lists[0] : id==="agentListPop" ? lists[1] : null},
    localStorage:{getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)},
    esc:s=>String(s).replaceAll('"','&quot;').replaceAll('<','&lt;'), fmtResetTime:String,
    fmtNum:String, splitNumUnit:String, fmtCostRich:String
  });
  vm.runInContext(renderer,ctx);
  return {ctx,prefs,lists};
};
const buckets=[
  {window_minutes:43200,window:"monthly",used_percent:72},
  {window_minutes:10080,used_percent:12,resets_at:123},
  {window_minutes:300,used_percent:5},
];

test("single quota uses a fixed battery; multiple windows use a separate detail view",()=>{
  const {ctx,prefs}=kit();
  const draw=b=>ctx.renderQuotaBattery("codex","Codex",ctx.quotaBatteryPools(b,false,"Codex"),"本地日志");
  const single=draw([buckets[1]]);
  assert.match(single,/quota-battery-line--single">[\s\S]*class="quota-batt-label">周<[\s\S]*--batt-fill:56%[\s\S]*周额度剩余 88%[\s\S]*123/);
  assert.doesNotMatch(single,/data-qb-(?:action|foldable)|quota-batt-windows/);
  prefs.set("tootoo_qfold_codex","1");
  assert.equal(draw([buckets[1]]),single, "a stored fold preference does not alter single quotas");
  prefs.delete("tootoo_qfold_codex");
  const multi=draw(buckets);
  assert.match(multi,/class="quota-detail-open"/);
  assert.deepEqual([...multi.matchAll(/aria-label="([^"]+额度剩余 \d+%)"/g)].map(x=>x[1]),["月额度剩余 28%","5 小时额度剩余 95%","每周额度剩余 88%","每月额度剩余 28%"]);
  assert.equal([...multi.matchAll(/title="额度重置/g)].length,1);
  assert.match(multi,/template data-quota-detail/);
  assert.equal(ctx.quotaLedgerPeriod({window_minutes:43200}),"30天");
});

test("overview uses the tightest quota by default and honors the saved pin on both surfaces",()=>{
  const {ctx,prefs,lists}=kit();
  const draw=()=>{
    ctx.renderAgents({kpi:{tokens:5},tools:[{tool:"codex",label:"Codex",tokens:5,quota:{buckets,source:"session_log"}}]});
    assert.equal(lists[0].innerHTML,lists[1].innerHTML);
    return lists[0].innerHTML.split("<template")[0];
  };
  assert.match(draw(),/quota-batt-label">月<[\s\S]*28%/);
  prefs.set("tootoo_qpin_codex","10080");
  assert.match(draw(),/quota-batt-label">周<span class="quota-batt-pin-mark"[\s\S]*88%[\s\S]*123/);
  prefs.delete("tootoo_qpin_codex");
  assert.match(draw(),/quota-batt-label">月<[\s\S]*28%/);
  prefs.set("tootoo_qpin_codex","missing");
  assert.match(draw(),/quota-batt-label">月<[\s\S]*28%/);
});

test("loading, expired, and exhausted look distinct without inventing remaining percentages",()=>{
  const {ctx}=kit();
  for (const mode of ["loading","expired"]) {
    const result=ctx.renderQuotaBatteryStatus("周额度",mode==="expired"?"缓存过期":"读取中…",mode);
    assert.match(result,new RegExp("quota-batt-meter--"+mode));
    assert.doesNotMatch(result,/0%/);
  }
  assert.doesNotMatch(ctx.quotaBattery(0,8),/is-lit/);
  assert.match(ctx.quotaBattery(1,8),/is-lit/);
  assert.match(ctx.quotaBattery(100,8),/quota-batt-good/);
});

test("detail pins have an explicit state and do not replace reset timers",()=>{
  const {ctx,prefs}=kit();
  prefs.set("tootoo_qpin_codex","10080");
  const markup=ctx.renderQuotaBattery("codex","Codex",ctx.quotaBatteryPools(buckets,false,"Codex")).split("<template")[1];
  assert.equal((markup.match(/class="quota-detail-pin"/g)||[]).length,3);
  assert.match(markup,/class="quota-batt-meta" title="额度重置：123">123<\/span>\s*<button[^>]*data-quota-pin="10080"[^>]*aria-pressed="true"/);
  assert.match(markup,/class="quota-batt-meta">未提供重置时间<\/span>\s*<button[^>]*data-quota-pin="300"/);
  assert.doesNotMatch(markup,/quota-batt-reveal/);
});

test("all official harnesses share short period labels in both card states",()=>{
  const {ctx,prefs,lists}=kit();
  const toolNames=["codex","claude","antigravity","kimi","omp","pi","opencode","qoder"];
  for (const tool of toolNames) {
    for (const folded of ["0","1"]) {
      prefs.set(`tootoo_qfold_${tool}`,folded);
      for (const [bucket,period] of [[{id:"weekly",label:"周额度"},"周"],[{window_minutes:300,label:"5 小时额度"},"5h"],[{id:"monthly",window_minutes:44640,label:"月额度"},"月"],[{window_minutes:43200},"30天"]]) {
        const q={...bucket,used_percent:23};
        const markup=ctx.renderQuotaBattery(tool,tool,ctx.quotaBatteryPools([q],tool==="antigravity",tool));
        assert.ok(markup.includes(`class="quota-batt-label">${period}<`), `${tool} ${folded} ${period}`);
      }
    }
  }
  ctx.renderAgents({kpi:{tokens:5},tools:[{tool:"kimi",label:"Kimi",tokens:5,quota:{source:"local",primary:{...buckets[1],label:"周额度"}}}]});
  assert.ok(lists[0].innerHTML.includes('class="quota-label-name">周</span>'));
  assert.equal(lists[0].innerHTML,lists[1].innerHTML);
});

test("tool headers share the plan badge; sources stay out of the battery text", () => {
  const {ctx,prefs,lists}=kit();
  for (const folded of ["0","1"]) {
    for (const tool of ["antigravity","codex"]) prefs.set(`tootoo_qfold_${tool}`,folded);
    ctx.renderAgents({kpi:{tokens:4},tools:[
      {tool:"antigravity",label:"Antigravity (agy)",tokens:3,quota:{source:"cli",buckets:[
        {...buckets[1],key:"gemini_7d"},{...buckets[2],key:"cg_5h"}]}},
      {tool:"codex",label:"Codex CLI",tokens:1,quota:{source:"app_server",plan:"pro",buckets:[buckets[1]]}},
    ]});
    const result=lists[0].innerHTML;
    assert.equal(result,lists[1].innerHTML);
    assert.equal((result.match(/class="quota-badge agent-plan"/g)||[]).length,1);
    assert.match(result,/Codex CLI<\/span><\/span><span class="quota-badge agent-plan" title="Pro">Pro<\/span>/);
    assert.match(result,/title="来源：当前 CLI 账号"/);
    assert.match(result,/title="来源：AGY CLI · Gemini 周"/);
    assert.doesNotMatch(result,/>AGY CLI<|>当前 CLI 账号</);
    assert.match(ctx.renderAgentIdentity("Antigravity (agy)",{plan:"Google AI Ultra"}),/>Google AI Ultra</);
    assert.doesNotMatch(ctx.renderAgentIdentity("Grok Bot",{plan:"Grok Bot"}),/agent-plan/);
  }
});
