const assert = require('node:assert/strict');
const {test} = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname,'../ui/index.html'),'utf8');
const slice=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b));
const top=slice('function pickCodexQuotaBucket(', 'const numAnimState');
const tools=slice('function renderToolChips(', 'function pickCodexQuotaBucket(');
const renderer=slice('function renderQuotaDisclosure(', 'let qcfgState = ');
const chips=slice('let menuBarFields = ', 'const state = {');
const now=Date.now()/1000;
function quota(age=2000,p=100,reset=now+2000) {
  return {source:'local_cache',cached:true,read_at:now-500,expires_at:now+age,
    would_refuse_send:true,plan:'Grok Bot Plan',plan_tier:'Premium',buckets:[{key:'grokbot:weekly',used_percent:p,resets_at:reset}]};
}
function fixture(isPopover=false) {
  const nodes=Object.fromEntries(['tqName','tqPct','tqFill','tqRst','topQuota','agentList','agentCountPill','agentListPop','agentCountPillPop','toolBar']
    .map(key=>[key,{style:{},classList:{add(){},remove(){},toggle(){}},removeAttribute(){},querySelectorAll:()=>[]}]));
  const mkBtn=(dataset)=>({dataset,classList:{toggle(){}},hidden:true});
  const field=mkBtn({field:'q_grokbot'}), pin=mkBtn({qbar:'grokbot'});
  const actions=[];
  const handlers=new Map(), classes=new Set();
  nodes.toolBar.querySelectorAll=()=>Array.from(nodes.toolBar.innerHTML.matchAll(/data-tool="([^"]+)"/g), ([,tool])=>({
    dataset:{tool}, classList:{add(){},remove(){}},
    addEventListener(event,fn){if(event==='click') handlers.set(tool,fn);},
  }));
  const doc={body:{classList:{toggle(name,on){if(on) classes.add(name); else classes.delete(name);}}},
    getElementById:id=>nodes[id],querySelectorAll:s=>s.includes('QuotaBar')?[pin]:[field]};
  const w={};
  const state={data:null,tool:'all'};
  const ctx=vm.createContext({state, window:w, document:doc, localStorage:{getItem:()=>null}, isPopover,
    lastSeenCallTs:0, shouldAnimateCharts:false, fetchTelemetry:()=>actions.push(['fetch',state.tool]),
    connectStream:()=>actions.push(['stream',state.tool]),
    fmtNum:String, esc:String, fmtCostRich:String, splitNumUnit:String, fmtResetTime:()=> '2h'});
  vm.runInContext(top+renderer+chips+tools,ctx);
  return {ctx,nodes,field,pin,window:w,actions,classes,click:tool=>handlers.get(tool)()};
}
test('Grok Bot config, explicit and automatic pin use valid official local quota only', () => {
  const f=fixture();
  f.ctx.renderMenuBarCfgChips();
  assert.equal(f.field.hidden,true);
  assert.equal(f.pin.hidden,true);
  const data={quotas:{grokbot:quota()}};
  f.ctx.state.data=data;
  f.ctx.renderTopQuota(data);
  assert.equal(f.field.hidden,false); assert.equal(f.pin.hidden,false);
  assert.equal(f.nodes.tqName.textContent,'Grok Bot 周');
  assert.equal(f.nodes.tqPct.textContent,'剩 0%');
  data.quotas.codex={secondary:{used_percent:40,window_minutes:10080}};
  f.ctx.renderTopQuota(data);
  assert.equal(f.nodes.tqName.textContent,'Codex 周');
  f.window.__onMenuBarFields(['tokens','q_grokbot'],'grokbot');
  assert.equal(f.nodes.tqName.textContent,'Grok Bot 周');
  data.quotas.grokbot=quota(-1);
  f.ctx.renderTopQuota(data);
  assert.equal(f.nodes.tqPct.textContent,'待刷新');
  assert.equal(f.field.hidden,false); assert.equal(f.pin.hidden,false);
  f.window.__onMenuBarFields(['tokens'],'auto');
  assert.equal(f.field.hidden,true); assert.equal(f.pin.hidden,true);
  assert.equal(f.nodes.tqName.textContent,'Codex 周');
});
test('Grok Bot activity stays distinct from token and cost telemetry, including quota-only and expired', () => {
  const f=fixture();
  const data={kpi:{tokens:0},tools:[],grokbot:{sessions:2,total_sessions:7,user_messages:5,bot_replies:4,reply_latency_p50:3.12,latency_samples:2,last_active_ts:now-60},quotas:{grokbot:quota()}};
  f.ctx.renderAgents(data);
  const card=()=>f.nodes.agentList.innerHTML;
  assert.match(card(),/Grok Bot[\s\S]*>2<em[^>]*>个会话[\s\S]*提问<\/span><strong[^>]*>5[\s\S]*回复<\/span><strong[^>]*>4[\s\S]*回复中位<\/span><strong[^>]*>3.12s/);
  assert.match(card(),/class="quota-batt-label">周<\/span>/);
  assert.match(card(),/已用 100\.0% · 本地缓存 · 读取 [^"]* · 不计总 Token[\s\S]*quota-batt-meter--empty[\s\S]*aria-label="周额度剩余 0%"[\s\S]*>2h 重置<\/span>[\s\S]*拒绝发送/);
  assert.match(card(),/class="agent-identity"><span class="agent-name">[\s\S]*?<span class="agent-name-text">Grok Bot<\/span><\/span><span class="quota-badge agent-plan"[^>]*>Grok Bot Plan · Premium<\/span>\s*<\/div>\s*<span class="agent-vol"/);
  assert.match(card(),/data-agent="grokbot"[\s\S]*?class="mark" style="color:var\(--tool-ink\)"[\s\S]*?<svg width="18" height="18"[\s\S]*?M2\.250 12/);
  assert.match(card(),/class="bot-note">不计入总 Token/);
  assert.doesNotMatch(card(),/云端推理不落盘/);
  assert.doesNotMatch(card(),/stat-lbl">(?:费用|Token|模型)|暂无本地会话数据/);
  data.grokbot=null;
  f.ctx.renderAgents(data);
  assert.doesNotMatch(card(),/data-agent="grokbot"/);
  data.grokbot={sessions:2,user_messages:5,bot_replies:4,reply_latency_p50:3.12,latency_samples:2,last_active_ts:now-60};
  for (const [invalid,label] of [
    [quota(-1),/缓存过期/],[quota(2000,0,now-10),/缓存过期/],[quota(0),/缓存过期/],
    [{...quota(),state:"expired",buckets:[]},/缓存过期/],[quota(100,'0'),/暂无可用周额度/],
  ]) {
    data.quotas.grokbot=invalid;
    f.ctx.renderAgents(data);
    assert.match(card(),label); assert.doesNotMatch(card(),/剩 \d+%|本地缓存|拒绝发送/);
  }
});


test('tool chips filter consistently in both layouts; Grok Bot is last in All', () => {
  const tools = ['antigravity', 'codex', 'gemini', 'omp', 'pi', 'droid'].map((tool,i) =>
    ({tool, short:tool.toUpperCase(), label:tool === 'omp' ? 'Oh My Pi' : tool === 'pi' ? 'Pi' : tool,
      tokens:(6-i)*100, requests:1}));
  tools.find(t => t.tool === 'droid').credits = 120;
  const base = {kpi:{tokens:2100},available_tools:tools,grokbot:{sessions:1},quotas:{grokbot:quota()}};
  for (const isPopover of [false,true]) {
    const f=fixture(isPopover);
    const lists=()=>[f.nodes.agentList.innerHTML,f.nodes.agentListPop.innerHTML];
    const counts=()=>[f.nodes.agentCountPill.textContent,f.nodes.agentCountPillPop.textContent];
    f.ctx.renderToolChips(base);
    f.ctx.renderAgents({...base, tools});
    for (const html of lists()) assert.match(html,/agent-name-text">antigravity[\s\S]*agent-name-text">droid[\s\S]*data-agent="grokbot"/);
    for (const t of tools) {
      f.click(t.tool);
      assert.deepEqual(f.actions.slice(-2),[['fetch',t.tool],['stream',t.tool]]);
      f.ctx.renderToolChips(base);
      assert.ok(f.nodes.toolBar.innerHTML.includes(`chip active" data-tool="${t.tool}"`));
      f.ctx.renderAgents({...base, tools:[t]});
      for (const html of lists()) {
        assert.doesNotMatch(html,/data-agent="grokbot"/);
        if (t.tool === 'pi' || t.tool === 'omp') {
          const other = tools.find(row => row.tool === (t.tool === 'pi' ? 'omp' : 'pi'));
          assert.ok(html.includes(`agent-name-text">${t.label}</`));
          assert.ok(!html.includes(`agent-name-text">${other.label}</`));
        }
      }
      assert.deepEqual(counts(),['1 个活跃','1 个活跃']);
    }
    f.click('grokbot');
    assert.deepEqual(f.actions.slice(-2),[['fetch','grokbot'],['stream','grokbot']]);
    f.ctx.renderToolChips(base);
    assert.match(f.nodes.toolBar.innerHTML,/chip active" data-tool="grokbot"/);
    assert.equal(f.classes.has('grokbot-view'), true);
    f.ctx.renderAgents({...base, tools:[]});
    for (const html of lists()) {
      assert.match(html,/data-agent="grokbot"/);
      assert.equal((html.match(/class="agent-item(?: [^"]*)?"/g)||[]).length,1);
    }
    assert.deepEqual(counts(),['1 个活跃','1 个活跃']);
    f.ctx.renderAgents({...base, tools:[], grokbot:null});
    assert.deepEqual(counts(),['0 个活跃','0 个活跃']);
    for (const html of lists()) {
      assert.doesNotMatch(html,/data-agent="grokbot"/);
      assert.match(html,/暂无本地会话数据/);
    }
    const quiet = {...base, grokbot:{sessions:0,user_messages:0,bot_replies:0}};
    f.ctx.state.tool = 'grokbot';
    f.ctx.renderToolChips(quiet);
    assert.equal(f.ctx.state.tool, 'all');
    assert.deepEqual(f.actions.at(-1), ['fetch','all']);
    assert.doesNotMatch(f.nodes.toolBar.innerHTML, /data-tool="grokbot"/);
    f.ctx.renderAgents(quiet);
    for (const html of lists()) assert.doesNotMatch(html,/data-agent="grokbot"/);
    f.click('all');
    f.ctx.renderToolChips(base);
    f.ctx.renderAgents({...base, tools});
    assert.equal(f.classes.has('grokbot-view'), false);
    assert.deepEqual(counts(),['7 个活跃','7 个活跃']);
  }
});

test('tool branding stays distinct from quota status in chips and cards', () => {
  const f = fixture(true);
  const colors = {pi:'#A052AA', codex:'#5B53CE', grok:'#28282E'};
  const tools = Object.entries(colors).map(([tool,accent]) =>
    ({tool, accent, label:tool, short:tool.toUpperCase(), tokens:100, requests:1}));
  const data = {kpi:{tokens:300}, available_tools:tools, tools, grokbot:{sessions:1}, quotas:{grokbot:quota()}};
  f.ctx.renderToolChips(data);
  f.ctx.renderAgents(data);
  const chips = f.nodes.toolBar.innerHTML;
  const cards = f.nodes.agentListPop.innerHTML;
  for (const [tool, color] of Object.entries(colors)) {
    const tone = tool === 'grok' ? 'var(--grok-accent)' : color;
    assert.ok(chips.split(`data-tool="${tool}"`)[1].split('</button>')[0].includes(tone));
    assert.ok(cards.includes(`class="agent-item agent-usage" style="--tool-ink:${tone}"`));
  }
  assert.ok(chips.split('data-tool="grokbot"')[1].includes('color:var(--grok-accent)'));
  assert.ok(cards.includes('data-agent="grokbot" style="--tool-ink:var(--grok-accent)"'));
  assert.ok(cards.includes('quota-batt-bad'));
});

function cliQuota(used=22, reset=now+1000, plan='SuperGrok') {
  return {source:'session_log', ts:now-10, plan, unified_billing:true, buckets:[
    {id:'weekly', key:'grok:weekly', label:'周额度', window_minutes:10080, resets_at:reset, used_percent:used},
  ]};
}

test('Grok CLI renders plan in the card header and official percentage in the battery', () => {
  for (const isPopover of [false,true]) {
    const f=fixture(isPopover);
    const t={tool:'grok',label:'Grok CLI',tokens:30,requests:1,quota:cliQuota()};
    const data={kpi:{tokens:30},tools:[t],quotas:{grok:t.quota}};
    f.ctx.renderAgents(data);
    const card=()=>f.nodes[isPopover ? 'agentListPop' : 'agentList'].innerHTML;
    assert.match(card(),/class="quota-batt-label">周<\/span>/);
    assert.match(card(),/agent-name-text">Grok CLI<\/span><\/span><span class="quota-badge agent-plan"[^>]*>SuperGrok<\/span>/);
    const battery = card().slice(card().indexOf('class="quota-battery-tray"'));
    assert.match(battery,/统一计费周池[\s\S]*aria-label="周额度剩余 78%"/);
    assert.doesNotMatch(battery,/SuperGrok|>本地日志</);
    f.ctx.renderTopQuota(data);
    assert.equal(f.nodes.tqName.textContent,'Grok CLI 周');
    t.quota=cliQuota(0,now+1000,'');
    f.ctx.renderAgents(data);
    assert.match(card(),/来源：本地日志[\s\S]*aria-label="周额度剩余 100%"/);
    assert.doesNotMatch(card(),/agent-plan|>本地日志</);
    t.quota=cliQuota(22,now-1);
    f.ctx.renderAgents(data);
    assert.match(card(),/class="quota-batt-label">周<[\s\S]*quota-batt-meter--expired[\s\S]*缓存过期/);
    assert.doesNotMatch(card(),/额度剩余 78%/);
    t.quota=cliQuota();
    Object.assign(t.quota.buckets[0],{id:"monthly",label:"月额度",window_minutes:43200});
    f.ctx.renderAgents(data);
    assert.match(card(),/class="quota-batt-label">月<\/span>/);
  }
});

test('auto top quota treats matching unified CLI and Bot readings as one pool', () => {
  const f=fixture();
  const reset=Math.floor(now+2000);
  const bot=quota(2000,33,reset);
  const cli=cliQuota(22,reset+0.123);
  const data={quotas:{grok:cli,grokbot:bot}};
  f.ctx.renderTopQuota(data);
  assert.equal(f.nodes.tqName.textContent,'Grok 周');
  assert.equal(f.nodes.tqPct.textContent,'剩 78%');
  assert.match(f.nodes.topQuota.title,/统一计费周池/);
  bot.read_at=now;
  f.ctx.renderTopQuota(data);
  assert.equal(f.nodes.tqName.textContent,'Grok 周');
  assert.equal(f.nodes.tqPct.textContent,'剩 67%');
  cli.buckets[0].resets_at=reset+1;
  f.ctx.renderTopQuota(data);
  assert.equal(f.nodes.tqName.textContent,'Grok Bot 周');
  cli.buckets[0].resets_at=reset;
  cli.unified_billing=false;
  f.ctx.renderTopQuota(data);
  assert.equal(f.nodes.tqName.textContent,'Grok Bot 周');
  f.ctx.state.data=data;
  f.window.__onMenuBarFields(['tokens'],'grokbot');
  assert.equal(f.nodes.tqName.textContent,'Grok Bot 周');
});

test('MiniMax Code renders and filters like other tools without inventing a quota', () => {
  const tool = {tool:'mcode', label:'MiniMax Code', short:'MCODE', accent:'#E72A51',
    tokens:175, requests:1, cost:0.025, cache_hit:26.7, quota:null};
  for (const isPopover of [false,true]) {
    const f = fixture(isPopover);
    const data = {kpi:{tokens:175}, tools:[tool], available_tools:[tool], quotas:{}};
    f.ctx.renderToolChips(data);
    assert.match(f.nodes.toolBar.innerHTML, /data-tool="mcode"[\s\S]*(?:MCODE|MiniMax Code)/);
    f.click('mcode');
    assert.deepEqual(f.actions.slice(-2), [['fetch','mcode'],['stream','mcode']]);
    f.ctx.renderAgents(data);
    for (const node of ['agentList','agentListPop']) {
      const card = f.nodes[node].innerHTML;
      assert.match(card, /agent-name-text">MiniMax Code[\s\S]*26\.7<em class="u">%/);
      assert.doesNotMatch(card, /quota-batt|Grok Bot/);
      assert.match(card, /title="所选范围内没有可匹配的 MiniMax Code 解码计时">—/);
      assert.match(card, /title="MiniMax Code 未提供可直接核实的首字时间">—/);
    }
  }
});

test('MiniMax card displays measured output speed without inventing first-token delay', () => {
  const f = fixture(true);
  const tool = {tool:'mcode', label:'MiniMax Code', tokens:100, requests:1, tps:25};
  f.ctx.renderAgents({kpi:{tokens:100},tools:[tool]});
  const card = f.nodes.agentListPop.innerHTML;
  assert.match(card, /25[.]0<em class="u">[/]s<[/]em>/);
  assert.doesNotMatch(card, /没有可匹配的 MiniMax Code 解码计时/);
  assert.match(card, /title="MiniMax Code 未提供可直接核实的首字时间">—/);
});

test('MiniMax card uses official window data, not the local usage percentage', () => {
  const f = fixture(true);
  const tool = {tool:'mcode', label:'MiniMax Code', tokens:100, requests:1, cost:0,
    quota:{source:'mmx_cli', plan:'Plus', buckets:[
      {key:'mcode::300', window_minutes:300, used_percent:27},
      {key:'mcode::10080', window_minutes:10080, used_percent:100},
    ]}};
  f.ctx.renderAgents({kpi:{tokens:2000},tools:[tool]});
  const card = f.nodes.agentListPop.innerHTML;
  assert.match(card, /agent-plan" title="Plus"/);
  assert.match(card, /aria-label="5 小时额度剩余 73%"/);
  assert.match(card, /aria-label="周额度剩余 0%"/);
  assert.match(card, /MiniMax 官方额度/);
});


test('MiniMax quota no longer prompts TooToo users for an API key', () => {
  assert.doesNotMatch(html, /(?:minimaxQuotaEdit|editMinimaxQuota|配置套餐 Key)/);
});
