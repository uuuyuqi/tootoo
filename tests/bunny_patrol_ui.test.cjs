const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const html = readFileSync(join(__dirname, "../ui/index.html"), "utf8");
const start = html.indexOf("function makeBunnyPatrolRoute(");
const end = html.indexOf("\n// ---- Hero KPI Double-Click Signature Easter Eggs ----");
assert(start >= 0 && end > start);
const source = html.slice(start, end);
assert(!source.includes("patrolBtn"));
assert(!html.includes('id="patrolBtn"'));
assert(!html.includes('getElementById("patrolBtn")'));
assert(html.includes('petCombo === 15 && typeof summonBunnyPatrol === "function"'));

function setup(reduce = false) {
  const frames = new Map();
  let nextId = 0, rewards = 0, now = 0;
  const writes = [];
  function node() {
    const classes = new Set();
    return {
      children: [], style: {},
      classList: {
        add: name => classes.add(name), remove: name => classes.delete(name),
        contains: name => classes.has(name),
        toggle: (name, on) => on ? classes.add(name) : classes.delete(name),
      },
      setAttribute() {}, addEventListener(event, fn) { this[event] = fn; },
      appendChild(child) { child.parent = this; this.children.push(child); },
      remove() { this.parent.children = this.parent.children.filter(n => n !== this); },
    };
  }
  const avatar = node(), body = node();
  avatar.getBoundingClientRect = () => ({left: 14, top: 18, width: 36, height: 36});
  const context = vm.createContext({
    window: {innerWidth: 452, innerHeight: 640, matchMedia: () => ({matches: reduce})},
    document: {
      body, createElement: node,
      getElementById: id => ({bunnyMascot: avatar})[id],
      querySelector: selector => body.children.find(n => "." + n.className === selector),
    },
    getBunnyTier: () => ({level: 1}), getEffectiveTodayTokens: () => 0,
    getActiveTierInnateSvg: () => "", getAvatarWearOverlaySvg: () => "",
    getTierVisual: () => ({svg: ""}), getTodayKey: () => "today",
    requestAnimationFrame: cb => (frames.set(nextId, cb), nextId++),
    cancelAnimationFrame: id => frames.delete(id),
    performance: {now: () => now}, setTimeout() {}, playSfx() {},
    localStorage: {getItem: () => null, setItem: (...args) => writes.push(args)},
    debugState: {active: false}, spawnPatrolCapsule: () => rewards++,
  });
  vm.runInContext(source, context);
  const route = context.makeBunnyPatrolRoute(452, 640, 32, 36);
  function frame(at) {
    now = at;
    const [[id, cb]] = frames;
    frames.delete(id);
    cb(at);
  }
  return {context, route, avatar, body, frames, frame, writes, rewards: () => rewards};
}

test("patrol exits and re-enters the 452px panel in the three requested lanes", () => {
  const {route, body, avatar, frame, rewards, writes, frames, context} = setup();
  context.summonBunnyPatrol();
  context.summonBunnyPatrol();
  assert.equal(frames.size, 1, "repeated clicks do not start another patrol");
  assert(avatar.classList.contains("is-away"));
  const runner = body.children[0].children[0];
  const pos = () => runner.style.transform.match(/-?\d+(?:\.\d+)?(?=px)/g).map(Number);
  assert.deepEqual(pos(), [32, 36]);
  let t = 0;
  for (const [i, leg] of route.entries()) {
    frame(t + 1);
    assert(!runner.hidden);
    const [x, y] = pos();
    assert.equal(y, [36, 282, 557, 36][i]);
    if (i > 0) assert(i === 1 ? x > 452 + 17 : x < -17, "enter from beyond the clip");
    assert.equal(runner.classList.contains("facing-left"), i === 1);
    frame(t + leg.duration - 1);
    if (i < 3) {
      assert(i === 1 ? pos()[0] < -17 : pos()[0] > 452 + 17, "entire rabbit leaves before turning");
      frame(t + leg.duration + leg.pause / 2);
      assert(runner.hidden, "rabbit spends time outside");
      assert(avatar.classList.contains("is-away"));
      assert.equal(rewards(), 0, "reward only on return home");
    } else {
      assert(Math.abs(pos()[0] - 32) < 1);
    }
    t += leg.duration + leg.pause;
  }
  frame(t + 1);
  assert.equal(body.children.length, 0);
  assert(!avatar.classList.contains("is-away"));
  assert.equal(rewards(), 1);
  assert.equal(writes.length, 1);
  assert.equal(frames.size, 0);
});

test("closing the popover removes the entire patrol without a reward (even RAF ID 0)", () => {
  const {context, body, avatar, frames, rewards} = setup();
  context.summonBunnyPatrol();
  context.cancelBunnyPatrol();
  assert.equal(frames.size, 0);
  assert.equal(body.children.length, 0);
  assert(!avatar.classList.contains("is-away"));
  assert.equal(rewards(), 0);
});

test("reduced motion keeps the avatar still and preserves reward timing", () => {
  const {route, context, body, avatar, frame, rewards} = setup(true);
  context.summonBunnyPatrol();
  assert.equal(body.children.length, 0);
  assert(!avatar.classList.contains("is-away"));
  frame(1000);
  assert.equal(rewards(), 0);
  frame(route.reduce((sum, leg) => sum + leg.duration + leg.pause, 1));
  assert.equal(rewards(), 1);
});
