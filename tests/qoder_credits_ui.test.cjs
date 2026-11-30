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
