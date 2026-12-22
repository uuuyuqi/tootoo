const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");

const html = readFileSync(join(__dirname, "../ui/index.html"), "utf8");

test("expand-to-window lives inside the more menu, including minimal mode", () => {
  assert.doesNotMatch(html, /body\.minimal-mode \.more-menu-wrap \{\s*display: none;/);
  const actions = html.slice(html.indexOf('<div class="day-actions">'), html.indexOf('id="moreMenuWrap"'));
  assert.doesNotMatch(actions, /id="expandBtn"/);
  const menu = html.slice(html.indexOf('id="moreMenuPanel"'), html.indexOf('id="homeBtn"'));
  assert.match(menu, /id="expandBtn"[^>]*aria-label="打开完整窗口"/);
  assert.match(menu, /独立大窗打开/);
  assert.match(html, /getElementById\("expandBtn"\)\.addEventListener\("click"[^]*?postNative\("openWindow"\)/);
  assert.doesNotMatch(html, /id="patrolBtn"/);
  assert.match(html, /petCombo === 15 && typeof summonBunnyPatrol === "function"/);
});
