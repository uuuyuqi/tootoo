const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

const html = readFileSync(join(__dirname, "../ui/index.html"), "utf8");
const renderer = html.slice(html.indexOf("function renderAgents("), html.indexOf("let qcfgState = "));

test("quota folds away entirely, keeps its heading control, and stays synced after refresh", () => {
  const prefs = new Map();
  const views = Array.from({ length: 2 }, () => {
    const row = {};
    let expanded;
    const button = {
      dataset: { qfoldBtn: "codex" },
      closest: () => ({ querySelector: () => row }),
      getAttribute: () => expanded,
      setAttribute: (_, value) => { expanded = value; },
      addEventListener: (_, click) => { button.click = () => click({ stopPropagation() {} }); },
    };
    return {
      button, row,
      querySelectorAll: selector => selector === ".quota-fold-btn" ? [button] : [],
      set innerHTML(markup) {
        this.markup = markup;
        expanded = markup.match(/aria-expanded="([^"]+)"/)[1];
        row.hidden = /class="quota-row" hidden/.test(markup);
      },
    };
  });
  const ctx = vm.createContext({
    state: { tool: "all" },
    document: {
      getElementById: id => id === "agentList" ? views[0] : id === "agentListPop" ? views[1] : null,
      querySelectorAll: selector => {
        assert.equal(selector, '.quota-fold-btn[data-qfold-btn="codex"]');
        return views.map(view => view.button);
      },
    },
    localStorage: { getItem: key => prefs.get(key), setItem: (key, val) => prefs.set(key, val) },
    CSS: { escape: String },
    esc: String, fmtNum: String, splitNumUnit: String, fmtCostRich: String, fmtResetTime: () => "6天13h",
  });
  vm.runInContext(renderer, ctx);
  const draw = () => ctx.renderAgents({ kpi: { tokens: 5 }, tools: [{
    tool: "codex", label: "Codex CLI", tokens: 5, quota: {
      source: "session_log", primary: { window_minutes: 10080, used_percent: 6, resets_at: 123 },
    },
  }] });
  draw();
  assert.match(views[0].markup, /agent-name">Codex CLI<\/span>\s*<span class="agent-vol">[^]*?agent-share-pill[^]*?100%<\/span>\s*<button[^]*?quota-fold-btn[^]*?<svg/);
  assert.match(views[0].markup, /周额度[^]*本地日志[^]*6天13h[^]*quota-pct-label">剩<\/span> <span class="quota-pct-value">94%/);
  assert.match(html, /\.quota-row\[hidden\]\s*\{\s*display:\s*none/);
  views[1].button.click();
  const check = collapsed => {
    for (const view of views) {
      assert.equal(view.row.hidden, collapsed);
      assert.equal(view.button.getAttribute("aria-expanded"), String(!collapsed));
    }
  };
  check(true);
  assert.equal(prefs.get("tootoo_qfold_codex"), "1");
  draw();
  check(true);
  views[0].button.click();
  check(false);
  assert.equal(prefs.get("tootoo_qfold_codex"), "0");
});
