const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");

const html = readFileSync(join(__dirname, "../ui/index.html"), "utf8");

test("minimal mode keeps a direct expand button outside the hidden more menu", () => {
  assert.match(html, /body\.minimal-mode \.more-menu-wrap \{\s*display: none;\s*\}/);
  const row = html.slice(html.indexOf('<div class="day-actions">'), html.indexOf('id="moreMenuWrap"'));
  assert.match(row, /class="pop-only" id="expandBtn"[^>]*aria-label="打开完整窗口"/);
  assert.match(html, /getElementById\("expandBtn"\)\.addEventListener\("click"[^]*?postNative\("openWindow"\)/);
  assert.doesNotMatch(html, /id="patrolBtn"/);
  assert.match(html, /petCombo === 15 && typeof summonBunnyPatrol === "function"/);
});
