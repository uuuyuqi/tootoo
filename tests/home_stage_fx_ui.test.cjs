const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const html = readFileSync(join(__dirname, "../ui/index.html"), "utf8");
const catalog = readFileSync(join(__dirname, "../ui/tootoo_catalog.js"), "utf8");
const engine = readFileSync(join(__dirname, "../ui/tootoo_world_engine.js"), "utf8");
const housesArt = readFileSync(join(__dirname, "../ui/tootoo_art_houses.js"), "utf8");
const wondersArt = readFileSync(join(__dirname, "../ui/tootoo_art_wonders.js"), "utf8");

function extractBalanced(src, startToken) {
  const start = src.indexOf(startToken);
  assert.notEqual(start, -1, startToken);
  const paramsEnd = src.indexOf(")", start);
  const brace = src.indexOf("{", paramsEnd);
  let depth = 0;
  for (let i = brace; i < src.length; i++) {
    const ch = src[i];
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return src.slice(start, i + 1);
    }
  }
  throw new Error("unbalanced " + startToken);
}

function extractFromTo(src, startToken, endToken) {
  const start = src.indexOf(startToken);
  const end = src.indexOf(endToken, start);
  assert.ok(start >= 0 && end > start, startToken);
  return src.slice(start, end);
}

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function particleHarness() {
  const wrap = {
    children: [],
    appendChild(child) {
      child.parent = this;
      this.children.push(child);
    },
  };
  const document = {
    getElementById: (id) => (id === "homeStageWrap" ? wrap : null),
    createElement: () => {
      const el = {
        className: "",
        dataset: {},
        style: {
          setProperty(k, v) { this[k] = v; },
        },
        innerHTML: "",
        textContent: "",
        remove() {
          if (this.parent) this.parent.children = this.parent.children.filter((n) => n !== this);
        },
      };
      return el;
    },
  };
  const scope = vm.createContext({ document, setTimeout() {} });
  const source = extractFromTo(html, "const STAGE_PARTICLE_KINDS", "function showStageBanner(");
  vm.runInContext(source, scope);
  return { scope, wrap };
}

function catalogHouses() {
  const scope = vm.createContext({});
  vm.runInContext(catalog, scope);
  return scope.TooTooRegistry;
}

function walkHarness() {
  const registry = catalogHouses();
  const scope = vm.createContext({
    TOOTOO_REG: registry,
    homeBunnyPos: { x: 210, y: 183 },
    homeCamera: { x: 0 },
    hasHouseWeather: (id) => {
      const h = registry.getHouse(id);
      return !!(h && (h.weatherMode === "terrace" || h.weatherMode === "shelter" || h.weatherMode === "outdoor" || id === "street"));
    },
  });
  const source = [
    extractBalanced(html, "function getHomeMainOriginX("),
    extractBalanced(html, "function getHomeIndoorBounds("),
    extractBalanced(html, "function getHomeTerraceRanges("),
    extractBalanced(html, "function getHomeTerraceDoorways("),
    extractBalanced(html, "function isHomeIndoorX("),
    extractBalanced(html, "function getHomeTerraceCrossingDoors("),
    extractBalanced(html, "function resolveHomeTerraceDoorClick("),
    extractBalanced(html, "function isHomeSofaSitTarget("),
    extractBalanced(html, "function isHomeStarFloorIndoorX("),
    extractBalanced(html, "function shouldShowTerraceOutdoorArrival("),
    extractBalanced(html, "function terraceOutdoorParticleTokens("),
    extractBalanced(html, "function isHomeBunnyOutdoors("),
    extractBalanced(html, "function buildHomeWalkPath("),
    extractBalanced(html, "function getShelterSolidEnvelope("),
  ].join("\n");
  vm.runInContext(source, scope);
  return { scope, registry };
}

test("spawnStageParticles renders SVG vectors and never raw emoji text", () => {
  const { scope, wrap } = particleHarness();
  const cases = [
    { tokens: ["sparkle", "petal", "star", "dot"], label: "terrace" },
    { tokens: ["drop", "dot", "sparkle", "drop"], label: "pool" },
    { tokens: ["sparkle", "star", "diamond", "sparkle"], label: "build" },
    { tokens: ["✨", "🌇", "❤️"], label: "legacy-terrace" },
    { tokens: ["💧", "🫧", "✨", "🌊"], label: "legacy-pool" },
    { tokens: ["🏙️", "✨", "🌇", "🎉", "🏠"], label: "legacy-build" },
    { tokens: ["🪟", "✨"], label: "legacy-hotspot-window" },
    { tokens: ["📻", "🎵", "🎶", "✨"], label: "legacy-hotspot-radio" },
    { tokens: ["🧱", "✨"], label: "legacy-hotspot-brick" },
    { tokens: ["🎁", "✨", "🌟", "🌇", "🎉"], label: "legacy-gift-icon" },
  ];
  for (const c of cases) {
    wrap.children = [];
    scope.spawnStageParticles(c.tokens, 42, 58, { palette: "sunset" });
    assert.ok(wrap.children.length === c.tokens.length, c.label);
    for (const el of wrap.children) {
      assert.match(el.className, /home-fx-part/);
      assert.match(el.innerHTML, /<svg[\s\S]*<\/svg>/);
      assert.equal(el.textContent, "");
      assert.equal(EMOJI_RE.test(el.innerHTML), false, c.label + " " + el.innerHTML);
      assert.ok(el.dataset.kind);
    }
  }
});

test("legacy scenery emoji tokens map to vector kinds instead of text stickers", () => {
  const { scope } = particleHarness();
  for (const glyph of ["🌇", "🌊", "🏛️", "🧱", "🪟", "📻", "🏠", "🎁"]) {
    const spec = scope.resolveStageParticleToken(glyph, 0, {});
    assert.ok(["sparkle", "star", "dot", "drop", "heart", "leaf", "petal", "diamond", "ring", "steam", "note"].includes(spec.kind), glyph);
    assert.match(scope.stageParticleSvgMarkup(spec.kind), /<svg/);
  }
});

test("terrace outdoor arrival only triggers on indoor to outdoor transition", () => {
  const { scope, registry } = walkHarness();
  const heanju = registry.getHouse("heanju");
  const regent = registry.getHouse("regent_intl");
  assert.equal(scope.shouldShowTerraceOutdoorArrival(heanju, false, true), true);
  assert.equal(scope.shouldShowTerraceOutdoorArrival(heanju, true, true), false);
  assert.equal(scope.shouldShowTerraceOutdoorArrival(heanju, true, false), false);
  assert.equal(scope.shouldShowTerraceOutdoorArrival(regent, false, true), true);
  assert.equal(scope.shouldShowTerraceOutdoorArrival(regent, true, true), false);
  assert.equal(JSON.stringify(scope.terraceOutdoorParticleTokens("rain")), JSON.stringify(["drop", "drop", "dot", "sparkle"]));
  assert.equal(JSON.stringify(scope.terraceOutdoorParticleTokens("snow")), JSON.stringify(["dot", "sparkle", "dot", "drop"]));
  assert.equal(JSON.stringify(scope.terraceOutdoorParticleTokens("sunny")), JSON.stringify(["sparkle", "petal", "star", "dot"]));
  const walkSrc = extractBalanced(html, "function walkHomeBunnyTo(");
  assert.match(walkSrc, /shouldShowTerraceOutdoorArrival/);
  assert.match(walkSrc, /Already on the balcony/);
  const spotSrc = extractBalanced(html, "function triggerHomeSpotReaction(");
  assert.doesNotMatch(spotSrc, /spawnStageParticles\(house\.tier >= 6/);
});

test("heanju left balcony and standard right terrace keep distinct doorway, sofa, outdoor clamp, and star-floor bounds", () => {
  const { scope, registry } = walkHarness();
  const heanju = registry.getHouse("heanju");
  const regent = registry.getHouse("regent_intl");
  const xixi = registry.getHouse("xixi");
  const yunqi = registry.getHouse("yunqi_rose");

  assert.equal(scope.getHomeTerraceDoorways(heanju)[0].doorX, 340);
  assert.equal(scope.getHomeTerraceDoorways(regent)[0].doorX, 416);
  assert.equal(JSON.stringify(scope.getHomeTerraceDoorways(xixi).map((d) => d.doorX)), JSON.stringify([250, 670]));
  assert.equal(JSON.stringify(scope.getHomeTerraceDoorways(yunqi).map((d) => d.doorX)), JSON.stringify([250, 670]));

  const heanjuCross = scope.buildHomeWalkPath(heanju, 550, 160, 180, 160);
  assert.ok(heanjuCross.some((p) => p.x === 340), JSON.stringify(heanjuCross));
  const regentCross = scope.buildHomeWalkPath(regent, 210, 160, 500, 160);
  assert.ok(regentCross.some((p) => p.x === 416), JSON.stringify(regentCross));

  const heanjuDoor = scope.resolveHomeTerraceDoorClick(heanju, 350, 340, 550);
  assert.equal(heanjuDoor.tx, 278);
  const regentDoor = scope.resolveHomeTerraceDoorClick(regent, 400, 0, 210);
  assert.equal(regentDoor.tx, 478);
  const regentMiss = scope.resolveHomeTerraceDoorClick(regent, 300, 0, 210);
  assert.equal(regentMiss, null);

  assert.equal(scope.isHomeSofaSitTarget(heanju, 120, 140), false);
  assert.equal(scope.isHomeSofaSitTarget(heanju, 400, 140), true);
  assert.equal(scope.isHomeSofaSitTarget(regent, 120, 140), true);
  assert.equal(scope.isHomeSofaSitTarget(regent, 200, 140), false);

  assert.equal(scope.isHomeBunnyOutdoors("heanju", 120, 180), true);
  assert.equal(scope.isHomeBunnyOutdoors("heanju", 500, 180), false);
  assert.equal(scope.isHomeBunnyOutdoors("regent_intl", 500, 180), true);
  assert.equal(scope.isHomeBunnyOutdoors("regent_intl", 210, 180), false);

  assert.equal(scope.isHomeStarFloorIndoorX(heanju, 400), true);
  assert.equal(scope.isHomeStarFloorIndoorX(heanju, 120), false);
  assert.equal(scope.isHomeStarFloorIndoorX(regent, 200), true);
  assert.equal(scope.isHomeStarFloorIndoorX(regent, 500), false);

  const walkSrc = extractBalanced(html, "function walkHomeBunnyTo(");
  assert.match(walkSrc, /isHomeBunnyOutdoors\(house\.id, tx, ty\)/);
  assert.match(walkSrc, /isHomeStarFloorIndoorX\(house, tx\)/);
  assert.match(walkSrc, /isHomeSofaSitTarget\(house, tx, rawClickY\)/);
  assert.doesNotMatch(walkSrc, /tx <= 148/);
  assert.doesNotMatch(walkSrc, /tx >= 416/);
  assert.doesNotMatch(walkSrc, /tx < 416/);
});

test("hotspot flash uses click origin and scene SVGs no longer embed the 11 raw emoji labels", () => {
  assert.match(engine, /particleOrigin/);
  assert.match(engine, /originX/);
  assert.match(engine, /originY/);
  assert.doesNotMatch(engine, /spawnParticles\(glyphs, 50, 44\)/);
  assert.match(html, /getHotspotStagePercent\(hs\)/);
  assert.match(html, /particleOrigin/);

  const blobs = [html, engine, housesArt, wondersArt].join("\n");
  assert.doesNotMatch(blobs, /FRAGILE · 🥕/);
  assert.doesNotMatch(blobs, /HANDLE WITH 🥕/);
  assert.doesNotMatch(blobs, /LOFT ⚡/);
  assert.doesNotMatch(blobs, /☕喝热水/);
  assert.doesNotMatch(blobs, /text-anchor="middle">🥕<\/text>/);
  assert.doesNotMatch(blobs, />🥕 TOOTOO</);
});
