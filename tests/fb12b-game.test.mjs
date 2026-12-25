// FB12-B (owner 25 Dec): leftovers of FB12 and the comments on trailer V9.2
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('X1: any open minigame window in a station room has none of the room HUD on it', () => {
  const rule = read('index.html').match(/^\.st-hud:has\(#mg-ov:not\(\[hidden\]\)\) :is\(([^)]*)\)\{visibility:hidden\}$/m);
  assert.ok(rule, 'the rule hangs on the window itself, not on one kind of game (the press-bar games have no .mg-train)');
  assert.deepEqual(rule[1].split(','), ['#st-left', '#st-actions', '#st-alert', '#st-right', '#st-npc', '.st-bottom-left', '.st-controls']);
  const ui = read('src/ui.js');
  // every opener uses that one window, and each of them hides it again when it closes
  for (const name of ['openTraining', 'openStationDrill', 'openKrata', 'openMinigame']) {
    const body = ui.slice(ui.indexOf(`function ${name}(`));
    assert.match(body.slice(0, 600), /#mg-ov/, name);
  }
});

test('X2: the jump rope counter stops at 7/7; beats, score, reward condition and finish time are what they were', async () => {
  const context = new Proxy({}, { get:(o, k) => k in o ? o[k] : (() => {}), set:(o, k, v) => (o[k] = v, true) });
  const element = tag => ({ tag, dataset:{}, style:{}, textContent:'', className:'', focus() {}, getContext:() => context,
    getBoundingClientRect:() => ({ left:700, top:520, width:520, height:195 }) });
  const before = { document:globalThis.document, Image:globalThis.Image };
  globalThis.document = { createElement:element, documentElement:{}, querySelector:() => null, querySelectorAll:() => [], addEventListener() {} };
  globalThis.Image = class { naturalWidth = 0; };
  try {
    const { drills, createExercise } = await import('../src/minigames/station-drills.js');
    let parts = [];
    const host = { replaceChildren:(...c) => { parts = c; }, parentElement:{ getBoundingClientRect:() => ({ left:0, top:0, width:1900, height:1010 }) } };
    const engine = createExercise('lokan');
    const panel = drills.lokan.ui(host, engine, { art:{ zone:'th', hero:'img/hero-yama.webp' }, listen() {}, input() {} });
    const status = parts[2], counted = [];
    let next = 1.5, doneAt = 0;
    for (let i = 1; i <= 1600 && !doneAt; i++) {
      const view = engine.view();
      if (view.time >= next - 1e-9 && next <= 1.5 + 1.25 * 9 + 1e-9) { engine.input('tap'); next += 1.25; }
      engine.step(.01);
      panel.update(engine.view(), false);
      counted.push(Number(status.textContent.match(/In sync (\d+)\/7/)[1]));
      if (engine.view().done) doneAt = engine.view().time;
    }
    assert.deepEqual([...new Set(counted)], [0, 1, 2, 3, 4, 5, 6, 7], 'one by one up to the target, never past it');
    assert.equal(engine.view().hits, 10, 'every beat still counts for the score');
    assert.equal(engine.score(), 100);
    assert.equal(engine.completed(), true);
    assert.ok(Math.abs(doneAt - 13.45) < .02, `the game still ends at 13.45 s, not at the seventh pass (${doneAt})`);
  } finally { Object.assign(globalThis, before); }
});

test('X3: the portrait shrinks on a short screen so it stands below Yama\'s feet, and is unchanged at 1080', () => {
  const css = read('src/interrogation-ui.css');
  const rule = css.match(/@media\(min-width:701px\) and \(min-height:501px\)\{\.trial-comment8 \.hud-bottom \.port\.you img\{width:clamp\((\d+)px,calc\((\d+)vh - (\d+)px\),(\d+)px\);height:clamp\(\1px,calc\(\2vh - \3px\),\4px\)\}\}/);
  assert.ok(rule, 'square portrait, sized from the screen height');
  const [min, vh, less, max] = rule.slice(1).map(Number), size = h => Math.min(max, Math.max(min, h * vh / 100 - less));
  assert.equal(size(1080), 115, '1920x1080 as before');
  // measured in the browser: at 768 high the portrait column (image + 80px of name and bars) has to be 144px or less to clear the feet
  assert.ok(size(768) + 80 <= 144, `${size(768)}px`);
  assert.match(read('src/trial-comment8.css'), /\.trial-comment8 \.port\.you img\{width:115px;height:115px\}/, 'the size it grows back to');
  assert.match(read('src/interrogation-ui.js'), /interrogation-ui\.css\?v=[\w-]*\bfb12b\b/);
});

test('X4: borders 2-3 and 3-4 draw the way-back arrow where the owner drew it, pointing up-left; the reach and border 1-2 are as before', async () => {
  const { drawExitMarker } = await import('../src/exit-marker.js');
  const draw = extra => {
    const points = [], arcs = [], moves = [];
    const ctx = new Proxy({ createRadialGradient:() => ({ addColorStop() {} }), arc:(x, y, r) => arcs.push(r), translate:(x, y) => moves.push([x, y]),
      moveTo:(x, y) => points.push([x, y]), lineTo:(x, y) => points.push([x, y]) }, { get:(o, k) => k in o ? o[k] : () => {}, set:(o, k, v) => (o[k] = v, true) });
    drawExitMarker(ctx, 557, 512, { rx:110, ry:62, dir:[-40, -32], u:2377, reduced:true, size:.5, ...extra });
    return { points, arcs, moves };
  };
  const plain = draw(), placed = draw({ tip:[512, 436] });
  assert.deepEqual(placed.moves, plain.moves, 'the glow ring stays on the exit point');
  assert.deepEqual(placed.arcs, plain.arcs);
  const front = placed.points.at(-2);   // the last polyline: wing, tip, wing
  assert.ok(Math.hypot(front[0] - 512, front[1] - 436) < .01, `front tip ${front}`);
  assert.equal(placed.points.length, plain.points.length);
  for (const [file, tip, tail] of [['asia-west-view', [512, 436], [551, 468]], ['west-cyberhell-view', [460, 416], [489, 450]]]) {
    const src = read(`src/route-blockout/${file}.js`);
    assert.ok(src.includes(`startArrow:{tip:[${tip[0]}/4224,${tip[1]}/2377],tail:[${tail[0]}/4224,${tail[1]}/2377]}`), file);
    assert.ok(tip[0] < tail[0] && tip[1] < tail[1], 'up and to the left');
  }
  const view = read('src/dungeon-view.js');
  assert.match(view, /const mark=viewLayout\(routeId\)\.startArrow/);
  assert.doesNotMatch(read('src/route-geometry.js'), /startArrow/, 'the road without the redrawn map (and 1-2) keeps the old arrow');
  const { DUNGEON_START_REACH } = await import('../src/dungeon-view.js');
  assert.equal(DUNGEON_START_REACH, .026);
});

test('X5: only where the ferryman is met at the pier does Yama look straight out; every other talk keeps its facing', async () => {
  const before = { document:globalThis.document, Image:globalThis.Image };
  globalThis.Image = class {}; globalThis.document = { documentElement:{} };
  try {
    const { layoutTownStage } = await import('../src/talk-stage-town.js');
    const { stageCast } = await import('../src/talk-stage.js');
    for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
      const g = { zone, crew:[{ k:'nira' }], niraRest:null, harbourPoint:() => ({ x:600, y:600 }) };
      const lay = (sceneId, lines) => layoutTownStage(g, { ...stageCast({ sceneId, lines }) }, () => true);
      assert.ok(lay('boatman-first', [{ who:'ลุงแจว', actor:'boatman', speaker:'npc' }]).boat, `${zone}: the ferryman stays in his boat - this is what turns Yama`);
      assert.equal(lay('boss-guide-th-welcome', [{ who:'ยมทัต', actor:'yomathat', speaker:'npc' }]).boat, null, `${zone}: another talk at the pier`);
    }
  } finally { Object.assign(globalThis, before); }
  const town = read('src/talk-stage-town.js');
  assert.match(town, /const front = !!stage\.town\.boat;/);
  assert.match(town, /const heroLooks = !front && looks\.get\('yama'\) === 'L' \? -1 : 1;/);
  assert.match(town, /front \? 'down' : heroLooks < 0 \? 'left' : 'right'/);
});

test('X6: on zone 2 dais Yama stands down and left of the throne; the other zones and the camera are as before', async () => {
  const before = { document:globalThis.document, Image:globalThis.Image };
  globalThis.Image = class {}; globalThis.document = { documentElement:{} };
  try {
    const { layoutTownStage } = await import('../src/talk-stage-town.js');
    const { stagePlaces, DAIS_BACK, DAIS_BACK_YAMA } = await import('../src/talk-stage.js');
    const hero = { x:1840, y:967 }, nira = { x:1924, y:961 };
    const at = zone => stagePlaces({ ids:['soul'], hero, nira, canStand:() => true, dais:true, zone });
    const old = { x:hero.x + DAIS_BACK.yama[0], y:hero.y + DAIS_BACK.yama[1] };
    assert.deepEqual(Object.keys(DAIS_BACK_YAMA), ['asia']);
    for (const zone of ['th', 'west', 'cyberhell']) { assert.deepEqual(at(zone).hero, old, zone); assert.deepEqual(at(zone).framed, old, zone); }
    const asia = at('asia');
    assert.deepEqual(asia.hero, { x:1823, y:961 }, 'where the owner drew him');
    assert.deepEqual(asia.framed, old, 'the screen does not slide because he moved');
    const spot = (list, id) => { const p = list.find(one => one.id === id); return [p.x, p.y]; };
    assert.deepEqual(spot(asia, 'soul'), spot(at('th'), 'soul'), 'everybody else keeps their place');
    const g = { zone:'asia', crew:[{ k:'nira' }], niraRest:null };
    const town = layoutTownStage(g, { place:'dais', absent:[], ids:['soul'], soulArt:'img/soul-deva-v2.webp' }, () => true);
    assert.deepEqual(town.hero, { x:1823, y:961 }, 'the game passes its zone on');
    assert.deepEqual(town.framed, { x:1840, y:952 }, 'the spot he had before on this floor');
  } finally { Object.assign(globalThis, before); }
});
