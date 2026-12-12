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
  assert.match(placed, /blankPeekTransform\(pose\.tilt, pose\.mirror\)/);
  assert.doesNotMatch(placed, /rotate\(\s*-?90/);
  const steps = html.slice(html.indexOf("const steps = ["), html.indexOf("for (const [from, to, ms, easing]"));
  const moves = [...steps.matchAll(/\["[^"]+", "(left|right|bottom|rest)", \d+, (?!null)/g)].map((match) => match[1]);
  assert.deepEqual(moves, ["left", "right", "bottom", "rest"]);
  const grokFn = html.slice(html.indexOf("function renderGrokBotAgent"), html.indexOf("function formatCredits"));
  assert.doesNotMatch(grokFn, /blankPeek|agent-blank|agent-peek/);
});

test("v4 A peeks tilt into the card and rest sits upright in the middle", () => {
  const {blankPeekPoses, blankPeekFits, blankPeekHoldTilt, blankPeekTransform} = load();
  const w = 200;
  const h = 64;
  const rw = 29;
  const rh = 29;
  const poses = blankPeekPoses(w, h, rw, rh);
  const faceLeft = rw * 6.5 / 36;
  assert.equal(poses.left.y, poses.rest.y);
  assert.equal(poses.right.y, poses.rest.y);
  assert.ok(poses.left.x + faceLeft < -4, "left edge hides part of the face");
  assert.ok(poses.left.x + rw > rw * 0.5, "the left peek still shows the face");
  assert.equal(poses.left.tilt, 14);
  assert.equal(poses.left.mirror, false);
  assert.equal(poses.left.earL, -4);
  assert.equal(poses.left.earR, 0);
  const rightOverflow = poses.right.x + rw - w;
  assert.ok(rightOverflow > 8 && rightOverflow < rw * 0.55, "right peek is clipped by the edge");
  assert.equal(poses.right.y, poses.left.y);
  assert.equal(poses.right.tilt, -14);
  assert.equal(poses.right.mirror, true);
  assert.equal(poses.right.earL, 0);
  assert.equal(poses.right.earR, 4);
  assert.ok(Math.abs(poses.right.tilt) < 30, "right peek stays a tilted face, not a sideways head");
  assert.equal(poses.bottom.x, poses.rest.x);
  assert.equal(poses.bottom.tilt, -5);
  assert.equal(poses.bottom.mirror, false);
  const bottomShown = (h - poses.bottom.y) / rh;
  assert.ok(Math.abs(bottomShown - 0.84) < 1e-9, "bottom peek shows 84% of the bunny above the edge");
  assert.ok(poses.bottom.y + rh > h, "the bottom edge still clips the lower sliver");
  assert.equal(poses.rest.tilt, 0);
  assert.equal(poses.rest.mirror, false);
  const gap = h - (poses.rest.y + rh);
  assert.ok(gap > 12, "resting rabbit keeps clear space above the card bottom");
  assert.ok(Math.abs(poses.rest.y - (h - rh) / 2) < 0.01);
  assert.ok(Math.abs(blankPeekHoldTilt("left", 0) - 14) < 1e-9);
  assert.ok(Math.abs(blankPeekHoldTilt("left", 0.25) - 17) < 1e-9);
  assert.ok(Math.abs(blankPeekHoldTilt("right", 0) + 14) < 1e-9);
  assert.ok(Math.abs(blankPeekHoldTilt("right", 0.25) + 17) < 1e-9);
  assert.ok(Math.abs(blankPeekHoldTilt("bottom", 0) + 5) < 1e-9);
  assert.ok(Math.abs(blankPeekHoldTilt("bottom", 0.25) - (-5 + 1.8)) < 1e-9);
  assert.ok(Math.abs(blankPeekHoldTilt("rise", 0) + 5) < 1e-9);
  assert.ok(Math.abs(blankPeekHoldTilt("rise", 1)) < 1e-9);
  assert.equal(blankPeekHoldTilt("rest", 0.3), 0);
  assert.equal(blankPeekTransform(0, false), "none");
  assert.equal(blankPeekTransform(14, false), "rotate(14deg)");
  assert.equal(blankPeekTransform(-14, true), "rotate(-14deg) scaleX(-1)");
  assert.doesNotMatch(blankPeekTransform(-14, true), /-90|90deg/);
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

function peekNode(className, extra = {}) {
  const self = {
    className,
    id: extra.id || "",
    dataset: extra.dataset || {},
    style: {},
    children: extra.children || [],
    parentElement: null,
    isConnected: true,
    clientTop: 0,
    rect: extra.rect || {top: 0, height: 0, bottom: 0, left: 0, right: 0, width: 0},
    clickCount: 0,
    listeners: [],
    get clientWidth() {
      return this.style.left === "0" && this.style.right === "0" ? 192 : 0;
    },
    get clientHeight() {
      return this.style.bottom === "0" && String(this.style.top || "") !== "" ? 56 : 0;
    },
    getBoundingClientRect() { return this.rect; },
    matches(sel) {
      return sel.startsWith(".") && this.className.split(/\s+/).includes(sel.slice(1));
    },
    closest(sel) {
      let cur = this;
      while (cur) {
        if (cur.matches(sel)) return cur;
        cur = cur.parentElement;
      }
      return null;
    },
    querySelector(sel) {
      return this.querySelectorAll(sel)[0] || null;
    },
    querySelectorAll(sel) {
      const out = [];
      const walk = (n) => {
        for (const child of n.children) {
          if (child.matches(sel)) out.push(child);
          walk(child);
        }
      };
      walk(this);
      return out;
    },
    addEventListener(_type, fn) {
      this.listeners.push((event) => {
        this.clickCount += 1;
        return fn(event);
      });
    },
  };
  for (const child of self.children) child.parentElement = self;
  return self;
}

function openCodeBlank(cardRect, statsRect) {
  const stats = peekNode("agent-stats", {rect: statsRect});
  const blank = peekNode("agent-blank", {dataset: {phase: "idle"}});
  const card = peekNode("agent-item agent-usage", {
    dataset: {tool: "opencode"},
    children: [stats, blank],
    rect: cardRect,
  });
  const list = peekNode("agent-list", {id: "agentList", children: [card]});
  return {list, card, stats, blank};
}

test("the bottom rise rebounds five times and the pop keeps the rabbit whole", () => {
  const {blankPeekRiseFrames, blankPeekRabbitPopPose, blankPeekPoses} = load();
  assert.match(html, /const BLANK_PEEK_RISE_MS = 2210;/);
  assert.match(html, /const BLANK_POP_MS = 440;/);
  assert.match(html, /const BLANK_POP_RABBIT_H = 52;/);
  const poses = blankPeekPoses(200, 56, 29, 29);
  const drop = poses.bottom.y - poses.rest.y;
  assert.ok(drop > 8 && drop < 24, "rise distance is the 84% bottom peek, not the old half clip");
  const frames = blankPeekRiseFrames(drop, poses.rest.y);
  assert.ok(Math.abs(frames[0].dy - drop) < 0.01, "rise starts at the bottom hold");
  const peaks = [];
  let above = false;
  for (const frame of frames) {
    if (frame.dy < -1) {
      if (!above) {
        above = true;
        peaks.push(frame.dy);
      } else if (frame.dy < peaks[peaks.length - 1]) peaks[peaks.length - 1] = frame.dy;
    } else if (frame.dy > -0.5) above = false;
  }
  assert.equal(peaks.length, 5);
  for (let i = 1; i < peaks.length; i++) assert.ok(peaks[i] > peaks[i - 1], "rebounds get lower");
  assert.ok(Math.abs(frames.at(-1).dy) < 0.01);
  assert.ok(frames.some(frame => frame.sy < 0.9 && frame.sx > 1), "landings squash a little");
  const popSrc = html.slice(html.indexOf("function blankPeekPopClamp"), html.indexOf("function moveBlankRabbit"));
  assert.match(popSrc, /138, 130, 118/);
  assert.match(popSrc, /158, 150, 138/);
  assert.match(popSrc, /217, 209, 195/);
  assert.match(popSrc, /tSpawn:132/);
  assert.match(popSrc, /angleDeg:-32/);
  assert.doesNotMatch(popSrc, /#E54826|#EC4899|#F59E0B|M15\.7 25\.5|agent-peek-face/);
  const inflate = blankPeekRabbitPopPose(118);
  assert.ok(inflate.alpha > 0.99 && inflate.sx > 1.08 && inflate.sy > 1.08);
  assert.equal(blankPeekRabbitPopPose(150).alpha, 0);
  assert.equal(blankPeekRabbitPopPose(160), null);
  const popFn = html.slice(html.indexOf("function blankPeekApplyRabbitPop"), html.indexOf("function watchBlankPeekLayout"));
  assert.match(popFn, /pop\.style\.visibility = "hidden"/);
  assert.match(popFn, /duration: 80/);
  assert.match(html, /prefers-reduced-motion: reduce[\s\S]*agent-peek-pop \{ transform: none !important; \}/);
});

test("an idle blank is laid out before the first click and again when the card grows", () => {
  const scope = load();
  const observers = [];
  scope.ResizeObserver = class {
    constructor(cb) { this.cb = cb; this.nodes = []; observers.push(this); }
    observe(node) { this.nodes.push(node); }
    disconnect() { this.disconnected = true; }
  };
  const sized = openCodeBlank(
    {top: 183, height: 154, bottom: 337, left: 0, right: 210, width: 210},
    {top: 200, height: 80, bottom: 280, left: 0, right: 210, width: 210},
  );
  assert.equal(sized.blank.clientWidth, 0);
  assert.equal(sized.blank.clientHeight, 0);
  scope.mountBlankPeeks(sized.list);
  assert.equal(sized.blank.clickCount, 0);
  assert.equal(sized.blank.style.top, "97px");
  assert.equal(sized.blank.clientWidth, 192);
  assert.equal(sized.blank.clientHeight, 56);

  const growing = openCodeBlank(
    {top: 0, height: 0, bottom: 0, left: 0, right: 0, width: 0},
    {top: 0, height: 0, bottom: 0, left: 0, right: 0, width: 0},
  );
  const before = observers.length;
  scope.mountBlankPeeks(growing.list);
  assert.equal(growing.blank.clientWidth, 0);
  assert.equal(growing.blank.clientHeight, 0);
  assert.ok(observers.length > before, "a size change must lay the idle blank out again");
  const watch = observers[observers.length - 1];
  assert.ok(watch.nodes.includes(growing.card));
  growing.card.rect = {top: 183, height: 154, bottom: 337, left: 0, right: 210, width: 210};
  growing.stats.rect = {top: 200, height: 80, bottom: 280, left: 0, right: 210, width: 210};
  watch.cb();
  assert.equal(growing.blank.clickCount, 0);
  assert.equal(growing.blank.style.top, "97px");
  assert.equal(growing.blank.clientWidth, 192);
  assert.equal(growing.blank.clientHeight, 56);
});
