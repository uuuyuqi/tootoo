const assert = require('node:assert/strict');
const {test} = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname,'../ui/index.html'),'utf8');
const source = html.slice(html.indexOf('function renderQuotaDisclosure('), html.indexOf('let qcfgState = '));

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
  const scope = vm.createContext({esc:String,fmtNum:String});
  vm.runInContext(source,scope);
  const quota = {source:'qoder_cli',credit_buckets:[
    {label:'套餐',remaining:0,total:100},
    {label:'加购',remaining:12.5,total:20},
    {label:'组织',remaining:49254,total:50000},
  ]};
  const markup = scope.renderQoderCredits({quota,credits:70.977});
  assert.equal((markup.match(/quota-row/g) || []).length, 1);
  assert.match(markup,/Qoder 积分 · 剩余 49,266\.5 \/ 50,120/);
  assert.doesNotMatch(markup,/已耗|套餐|加购|组织/);
  assert.match(scope.renderQoderCredits({
    quota:{source:'qoder_cli',credit_buckets:[{label:'组织',remaining:49254,total:50000}]},
    credits:70.977,
  }), /Qoder 积分 · 剩余 49,254 \/ 50,000/);
  assert.doesNotMatch(scope.renderQoderCredits({
    quota:{source:'qoder_cli',credit_buckets:[{label:'组织',remaining:49254,total:50000}]},
    credits:70.977,
  }), /已耗/);
  assert.match(scope.renderQoderCredits({quota:null,credits:70.977}), /Qoder 积分 · 已耗 70\.977/);
  assert.doesNotMatch(scope.renderQoderCredits({quota:null,credits:70.977}), /剩余/);
  assert.match(scope.renderQoderCredits({quota:{source:'qoder_cli',credit_buckets:[]},credits:4}), /已耗 4/);
  assert.match(scope.renderQoderCredits({quota:{source:'other',credit_buckets:[{remaining:1,total:2}]},credits:4}), /已耗 4/);
});

test('Qoder credit total skips missing caps and keeps full numbers', () => {
  const scope = vm.createContext({esc:String,fmtNum:String});
  vm.runInContext(source,scope);
  const partial = scope.renderQoderCredits({quota:{source:'qoder_cli',credit_buckets:[
    {label:'套餐',remaining:1234,total:5000},
    {label:'组织',remaining:1500},
    {label:'坏',remaining:null,total:9},
    {label:'文本',remaining:'20',total:30},
  ]},credits:70.977});
  assert.match(partial,/Qoder 积分 · 剩余 2,734 \/ 5,000/);
  assert.doesNotMatch(partial,/NaN|已耗|套餐|组织/);
  const open = scope.renderQoderCredits({quota:{source:'qoder_cli',credit_buckets:[
    {remaining:1500},{remaining:20.5},
  ]},credits:1});
  assert.match(open,/Qoder 积分 · 剩余 1,520\.5(?! \/)/);
  assert.doesNotMatch(open,/已耗|NaN/);
  assert.equal(scope.formatCredits(49254),'49.25K');
  assert.equal(scope.formatCredits(70.977),'70.977');
  assert.match(scope.renderQoderCredits({quota:null,credits:1500}),/已耗 1\.5K/);
});
