const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const root = join(__dirname, "..");
const html = readFileSync(join(root, "ui/index.html"), "utf8");
const scenes = require(join(root, "ui/tootoo_banner_scenes.js"));

function catalogHouses() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(root, "ui/tootoo_catalog.js"), "utf8"), ctx);
  return ctx.window.TooTooRegistry.houses;
}

test("every catalog house has a matching day and night banner scene", () => {
  const houses = catalogHouses();
  assert.equal(houses.length, 39);
  const missing = houses.filter(h => !scenes.has(h.id)).map(h => h.id);
  assert.equal(missing.length, 0, missing.join(",") + " " + "houses missing from ui/tootoo_banner_scenes.js (see AGENTS.md)");
  for (const h of houses) {
    const day = scenes.renderMode(h.id, false);
    const night = scenes.renderMode(h.id, true);
    assert.ok(day && day.includes("<path"), h.id + " day scene empty");
    assert.ok(night && night.includes("<path"), h.id + " night scene empty");
    if (h.id !== "moganshan_cabin") assert.notEqual(day, night, h.id + " day and night scenes must differ");
    const full = scenes.render(h.id);
    if (h.id === "moganshan_cabin") {
      assert.match(full, /class="day-sky"/);
      assert.match(full, /class="night-sky"/);
    } else {
      assert.match(full, /<g class="day-scene"/);
      assert.match(full, /<g class="night-scene"/);
    }
  }
});

test("different houses produce distinct banner scenes", () => {
  const houses = catalogHouses();
  const seen = new Map();
  for (const h of houses) {
    const key = scenes.renderMode(h.id, false) + "|" + scenes.renderMode(h.id, true);
    assert.ok(!seen.has(key), h.id + " duplicates " + seen.get(key));
    seen.set(key, h.id);
  }
  // unknown ids fall back to the starter house instead of breaking the banner
  assert.equal(scenes.render("no_such_house"), scenes.render("street"));
});

test("moganshan_cabin keeps the original 山间一日 cabin artwork", () => {
  assert.match(scenes.render("moganshan_cabin"), /<!-- Log cabin -->/);
  assert.match(scenes.render("moganshan_cabin"), /translate\(164 8\)/);
});

test("banner scene module is loaded and follows the equipped house", () => {
  assert.ok(html.includes('<script src="/ui/tootoo_banner_scenes.js">'));
  assert.match(html, /<svg class="scenery" id="bannerScenery" viewBox="0 0 230 54" shape-rendering="crispEdges"/);
  assert.match(html, /id="bannerScene"/);
  assert.match(html, /function renderBannerScene\(/);
  assert.match(html, /getActiveHomeState\(\) \|\| \{\}\)\.house/);
  assert.match(html, /renderProjects\(d\);\n\s*renderModelList\(d\);\n\s*renderBannerScene\(\);/);
  const s0 = html.indexOf("function saveActiveHomeState(");
  assert.match(html.slice(s0, s0 + 600), /renderBannerScene\(\)/);
  const sync = html.slice(html.indexOf("async function syncCarrotFromDisk("), html.indexOf("function persistCarrotPatch("));
  assert.match(sync, /renderBannerScene\(\)/);
  assert.match(html, /\.night-scene, \[data-theme="dark"\] \.day-scene \{ display:none; \}/);
});

test("minimal mode hides the top pixel banner and bunny raising gameplay", () => {
  assert.match(html, /body\.minimal-mode \.mountain-banner \{ height:52px; \}/);
  const start = html.indexOf("body.minimal-mode .mountain-banner .landscape");
  assert.ok(start > 0);
  const block = html.slice(start, html.indexOf("}", start));
  assert.match(block, /body\.minimal-mode \.mountain-banner \.level/);
  assert.match(block, /body\.minimal-mode \.mountain-banner #xpWrap/);
  assert.match(block, /display:none !important/);
  assert.match(html, /body\.minimal-mode #cabinBtn/);
});

test("模型排行 is rendered in 总览 below the tool cards", () => {
  const overview = html.slice(html.indexOf('<div data-pop-panel="overview"'), html.indexOf('<section class="panel" data-pop-panel="projects"'));
  assert.match(overview, /id="agentListPop"/);
  assert.ok(overview.indexOf('id="modelRanking"') > overview.indexOf('id="agentListPop"'));
  assert.match(overview, /<h2>模型排行<\/h2>/);
  for (const label of ["用量", "速度", "首字", "费用"]) assert.ok(overview.includes(">" + label + "</button>"), label);
  const t0 = html.indexOf('<nav id="popTabs"');
  const tabs = html.slice(t0, html.indexOf("</nav>", t0));
  assert.equal([...tabs.matchAll(/data-tab="([a-z]+)"/g)].map(m => m[1]).join(","), "overview,projects,rhythm,live");
  assert.match(html, /function renderModelList\(d\)/);
});

test("Grok Bot does not stretch across the Popover tool grid", () => {
  assert.match(html, /body\.popover-mode \.agent-list > \.agent-item:last-child:nth-child\(2n\+1\):not\(:only-child\) \{ grid-column:auto; \}/);
});

test("AGENTS.md documents the house banner sync rule", () => {
  const agents = readFileSync(join(root, "AGENTS.md"), "utf8");
  assert.match(agents, /ui\/tootoo_banner_scenes\.js/);
  assert.match(agents, /新增小家/);
});
