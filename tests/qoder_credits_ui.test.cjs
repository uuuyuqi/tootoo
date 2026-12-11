const assert = require('node:assert/strict');
const {test} = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname,'../ui/index.html'),'utf8');
const source = html.slice(html.indexOf('function renderQuotaDisclosure('), html.indexOf('let qcfgState = '));

function loadRenderer(extra = {}) {
  const scope = vm.createContext({
    esc: String,
    fmtNum: String,
    localStorage: {getItem: () => null, setItem() {}},
    ...extra,
  });
  vm.runInContext(source, scope);
  return scope;
}

test('Qoder shows local credits, including fractional charges and zero, with no invented quota', () => {
  const nodes = {};
  const scope = vm.createContext({
    document:{getElementById(id){return nodes[id] ||= {querySelectorAll:()=>[]};}},
    state:{tool:'qoder'}, localStorage:{getItem:()=>null},
    esc:String,fmtNum:String,fmtCostRich:String,splitNumUnit:String,
  });
  vm.runInContext(source,scope);
  const tool = {tool:'qoder',label:'Qoder CLI',tokens:0,requests:0,cache_hit:0,quota:null};
  for (const [credits, label] of [[12.345,'已耗 12.345'],[0,'已耗 0'],[undefined,null]]) {
    scope.renderAgents({tools:[{...tool,credits}],kpi:{tokens:0}});
    for (const name of ['agentList','agentListPop']) {
      const markup=nodes[name].innerHTML;
      if (label) {
        assert.ok(markup.includes('Qoder 积分 · '+label));
        assert.match(markup,/来自本地 Qoder 会话日志，不是套餐余额/);
      } else assert.doesNotMatch(markup,/Qoder 积分/);
      assert.doesNotMatch(markup,/quota-battery-tray|剩 \d+%|设上限/);
    }
    assert.equal(nodes.agentCountPill.textContent,'0 个活跃');
  }
});

test('Qoder sums official buckets into one remaining line and hides local spend', () => {
  const scope = loadRenderer();
  const quota = {source:'qoder_cli',credit_buckets:[
    {label:'套餐',remaining:0,total:100},
    {label:'加购',remaining:12.5,total:20},
    {label:'组织',remaining:49254,total:50000},
  ]};
  const markup = scope.renderQoderCredits({quota,credits:70.977});
  assert.equal((markup.match(/quota-row/g) || []).length, 0);
  assert.match(markup,/Qoder 积分 · 剩余 49,266\.5 \/ 50,120/);
  assert.match(markup,/qoder-credit-slot[\s\S]*quota-battery-tray[\s\S]*quota-battery-line--single/);
  assert.match(markup,/class="quota-batt-label">积分</);
  assert.match(markup,/积分额度剩余 98\.3%[\s\S]*>98\.3%/);
  assert.match(markup,/>49,266\.5 \/ 50,120</);
  assert.match(markup,/--batt-count:12[\s\S]*--batt-fill:80%/);
  assert.doesNotMatch(markup,/已耗|套餐|加购|组织|设上限|明细/);
  const single = scope.renderQoderCredits({
    quota:{source:'qoder_cli',credit_buckets:[{label:'组织',remaining:49254,total:50000}]},
    credits:70.977,
  });
  assert.match(single, /Qoder 积分 · 剩余 49,254 \/ 50,000/);
  assert.match(single, /积分额度剩余 98\.5%/);
  assert.doesNotMatch(single, /已耗/);
  const local = scope.renderQoderCredits({quota:null,credits:70.977});
  assert.match(local, /Qoder 积分 · 已耗 70\.977/);
  assert.doesNotMatch(local, /剩余|quota-battery-tray/);
  assert.match(scope.renderQoderCredits({quota:{source:'qoder_cli',credit_buckets:[]},credits:4}), /已耗 4/);
  assert.doesNotMatch(scope.renderQoderCredits({quota:{source:'qoder_cli',credit_buckets:[]},credits:4}), /quota-battery-tray/);
  assert.match(scope.renderQoderCredits({quota:{source:'other',credit_buckets:[{remaining:1,total:2}]},credits:4}), /已耗 4/);
  assert.doesNotMatch(scope.renderQoderCredits({quota:{source:'other',credit_buckets:[{remaining:1,total:2}]},credits:4}), /quota-battery-tray/);
});

test('Qoder credit total skips missing caps and keeps full numbers', () => {
  const scope = loadRenderer();
  const partial = scope.renderQoderCredits({quota:{source:'qoder_cli',credit_buckets:[
    {label:'套餐',remaining:1234,total:5000},
    {label:'组织',remaining:1500},
    {label:'坏',remaining:null,total:9},
    {label:'文本',remaining:'20',total:30},
  ]},credits:70.977});
  assert.match(partial,/Qoder 积分 · 剩余 2,734 \/ 5,000/);
  assert.doesNotMatch(partial,/NaN|已耗|套餐|组织|quota-battery-tray/);
  const open = scope.renderQoderCredits({quota:{source:'qoder_cli',credit_buckets:[
    {remaining:1500},{remaining:20.5},
  ]},credits:1});
  assert.match(open,/Qoder 积分 · 剩余 1,520\.5(?! \/)/);
  assert.doesNotMatch(open,/已耗|NaN|quota-battery-tray/);
  assert.equal(scope.formatCredits(49254),'49.25K');
  assert.equal(scope.formatCredits(70.977),'70.977');
  assert.match(scope.renderQoderCredits({quota:null,credits:1500}),/已耗 1\.5K/);
});

test('Qoder credit battery uses remaining over total and does not invent a cap', () => {
  const scope = loadRenderer();
  const draw = buckets => scope.renderQoderCredits({
    label: 'Qoder CLI',
    quota: {source: 'qoder_cli', credit_buckets: buckets},
    credits: 9,
  });
  const live = draw([{remaining: 48886, total: 50000}]);
  assert.match(live, /Qoder 积分 · 剩余 48,886 \/ 50,000/);
  assert.match(live, /积分额度剩余 97\.8%[\s\S]*>97\.8%/);
  assert.match(live, /quota-batt-good[\s\S]*--batt-fill:74%/);
  assert.doesNotMatch(live, /2\.2%|已耗/);
  const empty = draw([{remaining: 0, total: 100}]);
  assert.match(empty, /积分额度剩余 0%/);
  assert.match(empty, /quota-batt-meter--empty/);
  assert.match(empty, />0 \/ 100</);
  assert.doesNotMatch(empty, /is-lit|is-partial/);
  const over = draw([{remaining: 120, total: 100}]);
  assert.match(over, /积分额度剩余 100%/);
  assert.match(over, /Qoder 积分 · 剩余 120 \/ 100/);
  assert.doesNotMatch(over, /120%/);
  const hair = draw([{remaining: 1, total: 50000}]);
  assert.match(hair, /积分额度剩余 <0\.1%/);
  assert.match(hair, /><0\.1%</);
  assert.match(hair, /--batt-fill:1%/);
  assert.match(hair, />1 \/ 50,000</);
  assert.doesNotMatch(hair, />0\.05%</);
  const negative = draw([{remaining: -2, total: 10}]);
  assert.match(negative, /quota-row[\s\S]*Qoder 积分 · 剩余 -2 \/ 10/);
  assert.doesNotMatch(negative, /quota-battery-tray/);
  const zeroCap = draw([{remaining: 4, total: 0}]);
  assert.match(zeroCap, /Qoder 积分 · 剩余 4 \/ 0/);
  assert.doesNotMatch(zeroCap, /quota-battery-tray/);
});
