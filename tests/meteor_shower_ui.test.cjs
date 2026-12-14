const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");

const html = readFileSync(join(__dirname, "../ui/index.html"), "utf8");
const world = readFileSync(join(__dirname, "../ui/tootoo_world_engine.js"), "utf8");

function sliceBetween(source, start, end) {
  const a = source.indexOf(start);
  const b = source.indexOf(end, a + start.length);
  assert.notEqual(a, -1, start);
  assert.notEqual(b, -1, end);
  return source.slice(a, b);
}

test("catalog meteors stay on the diagonal shooting-star pose while their stagger delay is running", () => {
  const rule = sliceBetween(html, ".fx-meteor {", "@keyframes fxMeteorFly");
  const frames = sliceBetween(html, "@keyframes fxMeteorFly", ".fx-cursor-orb");
  // The bar itself is horizontal. The 32deg tilt has to be present before
  // fxMeteorFly is in its active interval, because spawnMeteorShowerFx
  // staggers each meteor with animation-delay.
  assert.match(rule, /width:\s*68px/);
  assert.match(rule, /height:\s*3px/);
  assert.match(rule, /opacity:\s*0/);
  assert.match(rule, /transform:\s*translate\(0,\s*0\)\s*rotate\(32deg\)\s*scaleX\(0\.3\)/);
  assert.match(rule, /animation:\s*fxMeteorFly\s+var\(--dur,\s*0\.85s\)\s+cubic-bezier\(0\.2,\s*0\.6,\s*0\.4,\s*1\)\s+both/);
  assert.doesNotMatch(rule, /\bforwards\b/);
  assert.match(frames, /0%\s*\{[^}]*opacity:\s*0;[^}]*rotate\(32deg\)/);
  assert.match(frames, /100%\s*\{[^}]*rotate\(32deg\)/);
  assert.match(html, /m\.className = "fx-meteor"/);
  assert.match(html, /m\.style\.animationDelay = \(i \* 0\.09\) \+ "s"/);
});

test("house and canvas meteors are already diagonal strokes, with no stagger delay", () => {
  const spawn = sliceBetween(world, "function spawnShootingStar", "function spawnCosmicVisitor");
  assert.match(spawn, /y2="\$\{\(sy - len \* 0\.42\)\.toFixed\(1\)\}"/);
  assert.match(spawn, /"h-meteor-fly"/);
  assert.doesNotMatch(spawn, /animationDelay|animation-delay/);
  const canvas = sliceBetween(html, "meteors.push({", "});");
  assert.match(canvas, /vx:\s*-260 - Math\.random\(\) \* 240/);
  assert.match(canvas, /vy:\s*340 \+ Math\.random\(\) \* 280/);
  assert.match(html, /ctx\.lineTo\(m\.x - m\.vx \* 0\.14, m\.y - m\.vy \* 0\.14\)/);
});
