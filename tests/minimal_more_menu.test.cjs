const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");

const html = readFileSync(join(__dirname, "../ui/index.html"), "utf8");

test("popover minimal mode puts the magnifying glass where the more button was", () => {
  assert.match(html, /body\.popover-mode\.minimal-mode #moreMenuBtn \{\s*display: none !important;\s*\}/);
  assert.match(html, /body\.popover-mode\.minimal-mode \.more-menu-panel\[hidden\] \{\s*display: inline-flex !important;\s*\}/);
  assert.match(html, /function moreMenuDirectExpand\(\) \{\n  return minimalMode && document\.body\.classList\.contains\("popover-mode"\);\n\}/);
  assert.match(html, /if \(moreMenuDirectExpand\(\)\) \{\n    moreMenuPanelEl\.hidden = false;/);
  assert.match(html, /body\.minimal-mode:not\(\.popover-mode\) \.more-menu-wrap \{\s*display: none;\s*\}/);
  assert.doesNotMatch(html, /id="patrolBtn"/);
  assert.match(html, /petCombo === 15 && typeof summonBunnyPatrol === "function"/);
});
