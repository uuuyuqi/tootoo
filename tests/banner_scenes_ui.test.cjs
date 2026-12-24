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
  assert.match(html, /renderProjects\(d\);\n\s*renderModelList\(d\);\n\s*renderDeskBento\(d\);\n\s*renderBannerScene\(\);/);
  const s0 = html.indexOf("function saveActiveHomeState(");
  assert.match(html.slice(s0, s0 + 600), /renderBannerScene\(\)/);
  const sync = html.slice(html.indexOf("async function syncCarrotFromDisk("), html.indexOf("function persistCarrotPatch("));
  assert.match(sync, /renderBannerScene\(\)/);
  // 昼夜改由真实时间驱动：夜景由 .banner-night 决定，不再跟随界面主题
  assert.match(html, /\.mountain-banner\.banner-night \.night-scene, \.mountain-banner\.banner-night \.night-sky \{ display:inline; \}/);
  assert.doesNotMatch(html, /\[data-theme="dark"\] \.day-scene \{ display:none; \}/);
});

test("minimal mode strips banner ground/sky fills and hides bunny raising gameplay", () => {
  const bStart = html.indexOf("body.minimal-mode .mountain-banner {");
  assert.ok(bStart > 0);
  const bBlock = html.slice(bStart, html.indexOf("}", bStart));
  assert.match(bBlock, /height:52px/);
  assert.match(bBlock, /background:transparent !important/);
  assert.match(bBlock, /background-image:none !important/);
  assert.match(html, /body\.minimal-mode \.mountain-banner::before,\s*body\.minimal-mode \.mountain-banner::after \{ display:none !important; \}/);
  const start = html.indexOf("body.minimal-mode .mountain-banner .landscape");
  assert.ok(start > 0);
  const block = html.slice(start, html.indexOf("}", start));
  assert.match(block, /body\.minimal-mode \.mountain-banner \.level/);
  assert.match(block, /body\.minimal-mode \.mountain-banner #xpWrap/);
  assert.match(block, /display:none !important/);
  assert.match(html, /body\.minimal-mode #cabinBtn/);
  assert.match(html, /body\.minimal-mode #tokenCarrotBtn/);
});

test("pixel weather overlays render all 6 conditions and exempt underwater/space houses", () => {
  assert.deepEqual([...scenes.WEATHER_CONDITIONS], ["clear", "cloudy", "rain", "snow", "thunder", "fog"]);
  assert.equal(scenes.weatherOverlay("clear", false, "street"), "");
  assert.equal(scenes.renderWeather("clear", "street"), "");
  for (const cond of ["cloudy", "rain", "snow", "thunder", "fog"]) {
    const day = scenes.weatherOverlay(cond, false, "street");
    const night = scenes.weatherOverlay(cond, true, "street");
    assert.ok(day.includes("<path") || day.includes("<rect"), cond + " day empty");
    assert.ok(night.includes("<path") || night.includes("<rect"), cond + " night empty");
    assert.notEqual(day, night, cond + " day/night must differ");
    const wrapped = scenes.renderWeather(cond, "street");
    assert.match(wrapped, /<g class="day-scene"/);
    assert.match(wrapped, /<g class="night-scene"/);
  }
  for (const exempt of ["atlantis", "obsidian_fortress", "lunar_base", "rocket", "mars_dome", "saturn_ring_station", "dyson_sphere", "quantum_mirror", "wormhole", "galactic_core", "singularity_court", "secret_palace"]) {
    assert.equal(scenes.supportsWeather(exempt), false, exempt + " should be weather-exempt");
    assert.equal(scenes.weatherOverlay("rain", false, exempt), "");
    assert.equal(scenes.renderWeather("thunder", exempt), "");
  }
  assert.equal(scenes.supportsWeather("street"), true);
  assert.equal(scenes.supportsWeather("moganshan_cabin"), true);
  assert.match(html, /<g id="bannerWeather"><\/g>/);
  assert.match(html, /id="dbgBannerWeatherChips"/);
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

test("banner day/night follows real time, weather is_day and debug override", () => {
  assert.match(html, /function resolveBannerNight\(\)/);
  assert.match(html, /bannerWeatherIsDayFresh\(\)/);
  assert.match(html, /bannerClockIsNight\(\)/);
  assert.match(html, /setInterval\(applyBannerDayNight, 60 \* 1000\)/);
  assert.match(html, /id="dbgBannerDayNightChips"/);
  assert.match(html, /data-bdn="auto"[\s\S]*?data-bdn="day"[\s\S]*?data-bdn="night"/);
  assert.match(html, /\.mountain-banner\.banner-night \.identity h1[^{]*\{ color:#f3f8fa; \}/);
  assert.match(html, /\[data-theme="dark"\] \.mountain-banner\.banner-day \.identity h1[^{]*\{ color:#142329;/);
  assert.match(html, /body\.minimal-mode \.mountain-banner\.banner-night \.identity h1/);
});

test("desktop wide window hides the banner and merges tabs into one workbench bar", () => {
  assert.match(html, /document\.body\.classList\.add\("desktop-workspace"\)/);
  assert.match(html, /body\.desktop-workspace \.mountain-banner\{display:none !important\}/);
  assert.match(html, /class="desk-brand"/);
  assert.match(html, /brand\.after\(tabs\)/);
  assert.match(html, /body\.desktop-workspace #agentList\{display:flex;flex-wrap:wrap\}/);
});

test("range switcher, tool filter and telemetry stay nested inside .day-controls and .shell", () => {
  const VOID = new Set(["area","base","br","col","embed","hr","img","input","link","meta","source","track","wbr"]);
  const body = html.slice(html.indexOf("<body"));
  const stack = [];
  const parents = {};
  const re = /<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g;
  let m;
  while ((m = re.exec(body))) {
    const [, close, rawTag, attrs, selfClose] = m;
    const tag = rawTag.toLowerCase();
    if (tag === "script" || tag === "style") {
      if (!close) {
        const end = body.indexOf("</" + tag, re.lastIndex);
        if (end >= 0) re.lastIndex = end;
      }
      continue;
    }
    if (VOID.has(tag) || selfClose) continue;
    if (close) {
      for (let i = stack.length - 1; i >= 0; i--) if (stack[i].tag === tag) { stack.length = i; break; }
      continue;
    }
    const id = /\sid="([^"]+)"/.exec(attrs);
    const cls = /\sclass="([^"]+)"/.exec(attrs);
    const keys = [];
    if (id) keys.push("#" + id[1]);
    if (cls) for (const c of cls[1].split(/\s+/)) keys.push("." + c);
    for (const k of keys) if (!(k in parents)) parents[k] = stack.flatMap(e => e.keys);
    stack.push({ tag, keys });
  }
  for (const k of ["#rangeSeg", "#toolFilter", ".day-actions"]) {
    assert.ok(parents[k] && parents[k].includes(".day-controls"), `${k} must stay inside .day-controls`);
  }
  for (const k of [".day-controls", "#deskToolStrip", "#telemetryDeck", "#popTabs"]) {
    assert.ok(parents[k] && parents[k].includes(".shell"), `${k} must stay inside .shell`);
  }
});
