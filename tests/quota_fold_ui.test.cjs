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

test("single quota uses a one-line battery; multiple windows stay in one tray and retain exact periods",()=>{
  const {ctx}=kit();
  const draw=b=>ctx.renderQuotaBattery("codex","Codex",ctx.quotaBatteryPools(b,false,"Codex"),"本地日志");
  const single=draw([buckets[1]]);
  assert.match(single,/quota-battery-line">[\s\S]*class="quota-batt-label">周<[\s\S]*--batt-count:14[\s\S]*周额度剩余 88%[\s\S]*123/);
  assert.doesNotMatch(single,/data-qb-action="pin"|quota-batt-windows/);
  const multi=draw(buckets);
  assert.match(multi,/quota-batt-windows" style="--quota-lanes:3"/);
  assert.deepEqual([...multi.matchAll(/aria-label="([^"]+额度剩余 \d+%)"/g)].map(x=>x[1]),["5h额度剩余 95%","周额度剩余 88%","月额度剩余 28%"]);
  assert.equal([...multi.matchAll(/title="额度重置/g)].length,1);
  assert.equal(ctx.quotaLedgerPeriod({window_minutes:43200}),"30天");
});

test("folded battery chooses lowest by default, supports pin, unpin and cycling across both surfaces",()=>{
  const {ctx,prefs,lists}=kit();
  const draw=()=>{
    ctx.renderAgents({kpi:{tokens:5},tools:[{tool:"codex",label:"Codex",tokens:5,quota:{buckets,source:"session_log"}}]});
    assert.equal(lists[0].innerHTML,lists[1].innerHTML);
    return lists[0].innerHTML;
  };
  const keys=["300","10080","43200"];
  assert.match(draw(),/aria-expanded="true"/);
  ctx.updateQuotaBatteryPreference("codex","toggle","",keys);
  assert.equal(prefs.get("tootoo_qfold_codex"),"1");
  assert.match(draw(),/月<\/button>[\s\S]*28%[\s\S]*\+2项[\s\S]*aria-expanded="false"/);
  ctx.updateQuotaBatteryPreference("codex","cycle","",keys);
  assert.match(draw(),/5h<span class="quota-batt-pin-mark"[^>]*aria-label="已固定为折叠预览"[\s\S]*?<\/button>[\s\S]*95%/);
  ctx.updateQuotaBatteryPreference("codex","pin","10080",keys);
  assert.match(draw(),/周<span class="quota-batt-pin-mark"[^>]*aria-label="已固定为折叠预览"[\s\S]*?<\/button>[\s\S]*88%[\s\S]*123/);
  ctx.updateQuotaBatteryPreference("codex","pin","10080",keys);
  assert.match(draw(),/月<\/button>[\s\S]*28%/);
  prefs.set("tootoo_qpin_codex","missing");
  assert.match(draw(),/月<\/button>[\s\S]*28%/);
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

test("expanded timer and pin share a slot, including windows with no reset",()=>{
  const {ctx,prefs}=kit();
  prefs.set("tootoo_qpin_codex","10080");
  const markup=ctx.renderQuotaBattery("codex","Codex",ctx.quotaBatteryPools(buckets,false,"Codex"));
  assert.equal((markup.match(/class="quota-batt-reveal"/g)||[]).length,3);
  assert.match(markup, /class="quota-batt-reveal"><span class="quota-batt-meta" title="额度重置：123">123<\/span><button[^>]*data-qb-key="10080"[^>]*aria-pressed="true"/);
  assert.match(markup, /class="quota-batt-reveal"><span class="quota-batt-meta"><\/span><button/);
  assert.match(html, /\.quota-batt-pin \{[^}]*opacity:0; pointer-events:none/);
  assert.match(html, /\.quota-batt-window:hover[^}]*visibility:hidden/);
  assert.match(html, /\.quota-batt-window:focus-within[^}]*opacity:1; pointer-events:auto/);
  // Later theme styles must not make an already pinned button visible
  // while its countdown is still occupying the same grid cell.
  for (const [, declarations] of html.matchAll(/(?:^|\n)\s*\.quota-batt-pin\[aria-pressed="true"\]\s*\{([^}]*)\}/g)) {
    assert.doesNotMatch(declarations, /\b(?:opacity|visibility|pointer-events)\s*:/);
  }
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
        assert.ok(markup.includes(`class="quota-batt-label">${period}</span>`), `${tool} ${folded} ${period}`);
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
    assert.match(result,/title="来源：AGY CLI"/);
    assert.doesNotMatch(result,/>AGY CLI<|>当前 CLI 账号</);
    assert.match(ctx.renderAgentIdentity("Antigravity (agy)",{plan:"Google AI Ultra"}),/>Google AI Ultra</);
    assert.doesNotMatch(ctx.renderAgentIdentity("Grok Bot",{plan:"Grok Bot"}),/agent-plan/);
  }
});
