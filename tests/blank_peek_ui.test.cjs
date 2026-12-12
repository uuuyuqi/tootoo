const assert = require("node:assert/strict");
const {test} = require("node:test");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "../ui/index.html"), "utf8");
const source = html.slice(html.indexOf("function renderQuotaDisclosure("), html.indexOf("let qcfgState = "));

function load() {
  const nodes = {};
  const scope = vm.createContext({
    document: {getElementById(id) { return nodes[id] ||= {querySelectorAll: () => []}; }},
    state: {tool: "all"},
    localStorage: {getItem: () => null, setItem() {}},
    esc: String,
    fmtNum: String,
    fmtCostRich: () => "$1",
    splitNumUnit: (value) => String(value),
    fmtResetTime: () => "1h",
  });
  vm.runInContext(source, scope);
  scope.nodes = nodes;
  return scope;
}

function tool(partial) {
  return {
    tool: "opencode", label: "OpenCode", accent: "#d97706", tokens: 100, requests: 1,
    cache_hit: 96, cost: 1, tps: 40, ttft_p50: 2, quota: null, ...partial,
  };
}

test("pale line rabbit keeps the level-1 drawing and drops the vivid fills", () => {
  const scope = load();
  const svg = scope.blankPeekRabbitSvg();
  assert.match(svg, /#8A8276/);
  assert.match(svg, /#D9D1C3/);
  assert.match(svg, /fill="var\(--peek-face\)"/);
  assert.match(svg, /rotate\(-9 13 15\)/);
  assert.match(svg, /rotate\(13 23 15\)/);
  assert.match(svg, /M15\.7 25\.5 Q16\.8 26\.8 18 25\.4/);
  assert.doesNotMatch(svg, /#E54826|#181715|#F59E0B|#EC4899|cheek/i);
  assert.doesNotMatch(svg, /cy="24\.2"/);
  assert.doesNotMatch(svg, /rotate\((?:-?(?:8\d|9\d|[1-9]\d{2,}))/);
  assert.match(html, /\.agent-blank\s*\{[^}]*overflow:\s*hidden/);
  assert.match(html, /\.agent-peek-rabbit\s*\{[^}]*width:\s*29px;\s*height:\s*29px/);
  assert.match(html, /const BLANK_PEEK_SIZE = 29;/);
  assert.match(html, /const BLANK_PEEK_ORDER = \["left", "right", "bottom", "rest"\];/);
  const placed = html.slice(html.indexOf("function placeBlankRabbit"), html.indexOf("function showBlankPeekRest"));
  assert.doesNotMatch(placed, /rotate|scaleX/);
  const steps = html.slice(html.indexOf("const steps = ["), html.indexOf("for (const [from, to, ms, easing]"));
  const moves = [...steps.matchAll(/\["[^"]+", "(left|right|bottom|rest)", \d+, (?!null)/g)].map((match) => match[1]);
  assert.deepEqual(moves, ["left", "right", "bottom", "rest"]);
  const grokFn = html.slice(html.indexOf("function renderGrokBotAgent"), html.indexOf("function formatCredits"));
  assert.doesNotMatch(grokFn, /blankPeek|agent-blank|agent-peek/);
});

test("peeks stay upright and the rest pose sits in the middle of the blank", () => {
  const {blankPeekPoses, blankPeekFits} = load();
  const w = 200;
  const h = 64;
  const rw = 29;
  const rh = 29;
  const poses = blankPeekPoses(w, h, rw, rh);
  assert.equal(poses.left.y, poses.rest.y);
  assert.equal(poses.right.y, poses.rest.y);
  assert.ok(poses.left.x < 0 && poses.left.x + rw > rw * 0.7, "left peek keeps most of the upright face inside");
  const rightOverflow = poses.right.x + rw - w;
  assert.ok(rightOverflow > 4 && rightOverflow < rw * 0.32, "right peek is clipped by the edge without turning");
  assert.equal(poses.right.y, poses.left.y);
  assert.equal(poses.bottom.x, poses.rest.x);
  assert.ok(poses.bottom.y < h && poses.bottom.y + rh > h, "bottom peek is clipped by the bottom edge");
  const gap = h - (poses.rest.y + rh);
  assert.ok(gap > 12, "resting rabbit keeps clear space above the card bottom");
  assert.ok(Math.abs(poses.rest.y - (h - rh) / 2) < 0.01);
  assert.equal(blankPeekFits(9, rh), false);
  assert.equal(blankPeekFits(rh + 16, rh), true);
});

test("only a click on the blank starts it, and only the settled rabbit pops", () => {
  const {blankPeekAction} = load();
  assert.equal(blankPeekAction("idle", "blank"), "play");
  assert.equal(blankPeekAction("idle", "rabbit"), "ignore");
  assert.equal(blankPeekAction("play", "blank"), "ignore");
  assert.equal(blankPeekAction("play", "rabbit"), "ignore");
  assert.equal(blankPeekAction("rest", "blank"), "ignore");
  assert.equal(blankPeekAction("rest", "rabbit"), "pop");
  assert.equal(blankPeekAction("pop", "rabbit"), "ignore");
  assert.equal(blankPeekAction("idle", "blank"), "play");
});

test("quota-less overview cards get the blank, quota cards stay unchanged", () => {
  const scope = load();
  const qoderQuota = {
    source: "qoder_cli",
    credit_buckets: [{label: "组织", remaining: 49254, total: 50000}],
  };
  scope.renderAgents({
    kpi: {tokens: 300},
    tools: [
      tool({tool: "opencode", label: "OpenCode"}),
      tool({tool: "claude", label: "Claude Code", quota: {}}),
      tool({tool: "qoder", label: "Qoder CLI", credits: 70, quota: qoderQuota}),
      tool({tool: "codex", label: "Codex CLI", quota: null, credits: undefined}),
    ],
    quota_status: {},
  });
  for (const id of ["agentList", "agentListPop"]) {
    const markup = scope.nodes[id].innerHTML;
    const cards = markup.split('class="agent-item agent-usage"').slice(1);
    assert.equal(cards.length, 4);
    for (const [index, name] of [["opencode", "OpenCode"], ["claude", "Claude Code"], ["codex", "Codex CLI"]]) {
      const card = cards.find((part) => part.includes(`data-tool="${index}"`));
      assert.ok(card, name);
      assert.match(card, /data-blank-peek/);
      assert.match(card, /agent-peek-rabbit/);
      assert.doesNotMatch(card, /quota-battery-tray|quota-row|quota-fold-btn/);
    }
    const qoder = cards.find((part) => part.includes('data-tool="qoder"'));
    assert.match(qoder, /quota-battery-tray/);
    assert.doesNotMatch(qoder, /data-blank-peek|agent-peek-rabbit/);
  }
});
