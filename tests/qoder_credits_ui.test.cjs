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

test('Qoder separates live credit balances from local credits spent', () => {
  const scope = vm.createContext({esc:String,fmtNum:String});
  vm.runInContext(source,scope);
  const quota = {source:'qoder_cli',credit_buckets:[
    {label:'套餐',remaining:0,total:100},
    {label:'加购',remaining:12.5,total:20},
  ]};
  const markup = scope.renderQoderCredits({quota,credits:4});
  assert.match(markup,/套餐积分 · 剩余 0 \/ 100/);
  assert.match(markup,/加购积分 · 剩余 12\.5 \/ 20/);
  assert.match(markup,/Qoder 积分 · 已耗 4/);
  assert.doesNotMatch(scope.renderQoderCredits({quota:null,credits:4}),/剩余/);
});

test('Qoder credit buckets use full numbers with thousands separators', () => {
  const scope = vm.createContext({esc:String,fmtNum:String});
  vm.runInContext(source,scope);
  const quota = {source:'qoder_cli',credit_buckets:[
    {label:'套餐',remaining:1234567.5,total:2000000},
    {label:'加购',remaining:12.5,total:20000},
    {label:'组织',remaining:49254,total:50000},
    {label:'缺总额',remaining:1500},
  ]};
  const markup = scope.renderQoderCredits({quota,credits:70.977});
  assert.match(markup,/套餐积分 · 剩余 1,234,567\.5 \/ 2,000,000/);
  assert.match(markup,/加购积分 · 剩余 12\.5 \/ 20,000/);
  assert.match(markup,/组织积分 · 剩余 49,254 \/ 50,000/);
  assert.match(markup,/缺总额积分 · 剩余 1,500(?! \/)/);
  assert.match(markup,/Qoder 积分 · 已耗 70\.977/);
  assert.doesNotMatch(markup,/[\d.][KMB]/);
  assert.equal(scope.formatCredits(49254),'49.25K');
  assert.equal(scope.formatCredits(70.977),'70.977');
  assert.match(scope.renderQoderCredits({quota:null,credits:1500}),/已耗 1\.5K/);
});
