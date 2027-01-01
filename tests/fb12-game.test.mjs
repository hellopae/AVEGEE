// FB12-G (owner 25 Dec, trailer V9.1 comments)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('MP1: the marker over a soul does not wear the queue card panel', () => {
  const html = read('index.html');
  assert.match(html, /^\.soul\{background:/m, 'the queue card rule that leaked onto the marker is still there');
  assert.match(html, /#ov \.mark\.soul \{ background:none; border-color:transparent; \}/);
});

test('MP2: the border road arrow is half size, the exit reach and the other arrows are untouched', async () => {
  const { drawExitMarker } = await import('../src/exit-marker.js');
  const draw = size => {
    const points = [], arcs = [], widths = [];
    const ctx = new Proxy({ createRadialGradient:() => ({ addColorStop() {} }), arc:(x, y, r) => arcs.push(r),
      moveTo:(x, y) => points.push([x, y]), lineTo:(x, y) => points.push([x, y]) },
      { get:(o, k) => k in o ? o[k] : () => {}, set:(o, k, v) => { if (k === 'lineWidth') widths.push(v); o[k] = v; return true; } });
    drawExitMarker(ctx, 500, 500, { rx:80, ry:60, dir:[0, 1], u:2000, reduced:true, ...(size ? { size } : {}) });
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    return { w:Math.max(...xs) - Math.min(...xs), h:Math.max(...ys) - Math.min(...ys), arcs, widths };
  };
  const full = draw(), half = draw(.5);
  assert.ok(Math.abs(half.w / full.w - .5) < .01 && Math.abs(half.h / full.h - .5) < .01, `${half.w / full.w} ${half.h / full.h}`);
  assert.deepEqual(half.arcs, full.arcs, 'the ring shows the reach that really leaves');
  assert.ok(half.widths[0] < full.widths[0]);
  const road = read('src/dungeon-view.js');
  assert.match(road, /ROUTE_ARROW_SIZE=\.5;/);
  assert.match(road, /size:ROUTE_ARROW_SIZE/);
  for (const file of ['src/frontier.js', 'src/room.js']) assert.doesNotMatch(read(file), /drawExitMarker\([^;]*size:/s, file);
});

test('TK1: on the dais Yama and Nira stand back, on real floor, and nobody in front of them moved', async () => {
  const { stagePlaces, DAIS_HERO, DAIS_NIRA, whoLooksWhere } = await import('../src/talk-stage.js');
  const { daisFloorAt } = await import('../src/town-dais-geometry.js');
  const { TOWN_DAIS } = await import('../src/town-layout.js');
  const crowd = ['plerng-th', 'guard-asia', 'guard-west', 'guard-cyberhell', 'nira'], quest = ['dam-th', 'soul', 'nira'];
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) for (const ids of [crowd, quest]) {
    const canStand = (x, y) => daisFloorAt(x, y, zone, TOWN_DAIS) && y < 1000;
    const args = { ids, hero:{ ...DAIS_HERO }, nira:{ ...DAIS_NIRA }, canStand };
    const before = stagePlaces(args), after = stagePlaces({ ...args, dais:true });
    const nira = after.find(p => p.id === 'nira');
    assert.ok(after.hero.y < DAIS_HERO.y && nira.y < DAIS_NIRA.y && nira.x < DAIS_NIRA.x, `${zone}: both step back, Nira to the left`);
    assert.ok(canStand(after.hero.x, after.hero.y) && after.every(p => canStand(p.x, p.y)), `${zone}: every foot on the dais floor`);
    for (const p of after) if (p.id !== 'nira') {
      const was = before.find(q => q.id === p.id);
      assert.deepEqual([p.x, p.y], [was.x, was.y], `${zone} ${p.id} keeps its place`);
      assert.ok(p.y > after.hero.y && p.y > nira.y, `${zone} ${p.id} is in front of Yama and Nira`);
    }
    // TK2: the owner said the facing is right already - the new places must not turn anybody
    for (const speaker of ['', ...ids]) {
      const looks = (places, hero) => [...whoLooksWhere([{ id:'yama', x:hero.x }, ...places], { speaker })];
      assert.deepEqual(looks(after, after.hero), looks(before, DAIS_HERO), `${zone} facing while ${speaker || 'nobody'} speaks`);
    }
  }
});

test('TK2: the dais group uses an 80% baseline and the camera still frames it at full size', async () => {
  const { DAIS_FIGURE_SCALE } = await import('../src/talk-stage.js');
  assert.equal(DAIS_FIGURE_SCALE, .8);
  const town = read('src/talk-stage-town.js');
  assert.match(town, /size:dais \? DAIS_FIGURE_SCALE : 1/);
  assert.match(town, /HERO_H \*= size; CREW_H \*= size;/);
  assert.match(town, /const tall = p\.fig\.unit \* fullUnit/);
  assert.match(town, /let minY = framed\.y - fullHero/);   // FB12B-X6: the framed spot, not where Yama was moved to
});

test("TX1: the ferryman's greeting is the owner's own line", async () => {
  const src = read('src/i18n.js');
  assert.ok(src.includes("'harbour.greeting': 'ลุงได้ยินเสียงระฆังแล้ว จะให้ลุงพาไปที่ไหนดีล่ะ?',"));
  assert.ok(src.includes("'harbour.greeting': 'I heard your bell. So, where shall I take you?',"));
});

test('BG1: the focus follows the chosen bag tab and rings only for the keyboard', async () => {
  const { bindMenuTabs, focusQuietly } = await import('../src/menu-ui.js');
  const had = globalThis.document;
  globalThis.document = { activeElement:null };
  try {
    const buttons = ['items', 'outfits', 'weapons'].map(key => ({ dataset:{ menuTab:key }, rings:null,
      focus() { const was = document.activeElement; if (was === this) return; document.activeElement = this; was?.onblur?.(); } }));
    let chosen = '';
    bindMenuTabs({ querySelectorAll:() => buttons }, '[data-menu-tab]', key => chosen = key);
    const [items, outfits, weapons] = buttons, quiet = b => b.dataset.quiet !== undefined;
    focusQuietly(items);                                   // the window opened
    outfits.onclick({ detail:1 });                         // mouse (Safari leaves the focus behind by itself)
    assert.equal(chosen, 'outfits'); assert.equal(document.activeElement, outfits); assert.ok(quiet(outfits));
    weapons.onclick({ detail:0 });                         // click() from a script while the focus was quiet
    assert.equal(document.activeElement, weapons); assert.ok(quiet(weapons));
    weapons.onkeydown({ key:'ArrowRight', preventDefault() {} });
    assert.equal(document.activeElement, items); assert.ok(!quiet(items), 'the keyboard sees the ring');
    outfits.onclick({ detail:0 });                         // Enter / Space keeps the ring
    assert.ok(document.activeElement === outfits && !quiet(outfits));
  } finally { globalThis.document = had; }
});

test('BG1/BG2: the bag opens on its open tab, written in gold', () => {
  assert.match(read('src/ui.js'), /focusQuietly\(d\.querySelector\(`\[data-menu-tab="\$\{bagSection\}"\]`\)\)/);
  const css = read('src/menu-ui.css');
  assert.match(css, /\.bag \.menu-tabs \[aria-selected=true\]\{[^}]*color:var\(--gold\)/);
  assert.match(css, /\.bag \.menu-tabs \[role=tab\]\[data-quiet\]:focus-visible\{outline:none\}/);
});

test('CT1: the Plerng ultimate shows one picture (the release), for as long as the others', async () => {
  const { SKILL_SCENES, skillScenes } = await import('../src/combat-skill-assets.js');
  for (const zone of ['th', 'asia', 'west', 'cyberhell'])
    assert.deepEqual(SKILL_SCENES[zone].copperInferno, ['img/skills-v1/th/plerng-copperInferno-cut-02.webp'], zone);
  assert.ok(skillScenes('copperInferno', 'th').every(src => existsSync(new URL('../' + src, import.meta.url))));
  assert.doesNotMatch(read('src/ui.js'), /copperInferno' \? 900/);
});

test('YA3 / FB13 TK1: keep the desk at 88%, enlarge only the court talk pose', async () => {
  const { COURT_YAMA } = await import('../src/talk-stage-view.js');
  assert.equal(COURT_YAMA, .88 * 1.2);
  assert.match(read('src/talk-stage-view.js'), /add\('yama', \{id:'yama', [^}]+unit:\.8 \* COURT_YAMA\}/);
  assert.match(read('src/interrogation-ui.css'), /\.trial-comment8 \.fig\.you>img:not\(\.fx\)\{scale:\.88;transform-origin:50% 100%\}/);
});

test('YA2: without the drawn poses, left alone he dozes and jolts awake, and a choice makes him nod', async () => {
  const m = await import('../src/yama-trial-idle.js');
  const { trialFrame, DOZE_AFTER_MS:A, DOZE_CYCLE_MS:C } = m, at = (idle, act) => trialFrame(100000 + idle, 100000, act);
  for (const t of [0, 3000, 5100, 8600, A - 1]) assert.match(at(t), /^pose[012]$/, 'the blink loop until 12 s');
  assert.equal(A, 12000);
  assert.deepEqual([50, 1000, 1500, 1900, 2500].map(t => at(A + t)), ['pose2', 'shut3', 'shut6', 'shut9', 'shut12']);
  assert.equal(at(A + 3400), 'pose0', 'awake at once, eyes open');
  assert.equal(at(A + C + 2500), 'shut12', 'and again later');
  assert.match(at(A + C - 100), /^pose/);
  for (const pose of ['nod', 'thumbsUp']) {
    const act = { at:100000 + 2000, pose };
    assert.deepEqual([2050, 2200, 2400].map(t => at(t, act)), ['open4', 'open9', 'open4'], pose);
    assert.match(at(2600, act), /^pose/);
  }
  assert.match(at(100, { at:100000 + 50, pose:'wake' }), /^pose/, 'no drawing, no wake frame');
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    const chin = m.TRIAL_CHIN[zone];
    assert.ok(chin.every(([x, y], i) => y > 260 && y < 320 && (!i || x > chin[i - 1][0])), zone);
  }
  // the head drop always covers what the tilt lifts at the chin's edge (55 px from the middle)
  for (const [, drop] of [...m.DOZE_STEPS, ...m.NOD_STEPS]) if (drop) assert.ok(Math.sin(drop * .45 * Math.PI / 180) * 55 < drop);
  const src = read('src/yama-trial-idle.js');
  assert.match(src, /prefers-reduced-motion: reduce\)'\)\.matches\) \{[^\n]*\n(?:    .*\n){2}    return;/);   // C1226-FIX: the still painting is shown (with its book readable), no animation
  assert.match(read('src/ui.js'), /yama-trial-idle\.js\?v=n2-fb12/);
});

test('YA1c: the four drawn poses of every outfit are wired and there is no pointing', async () => {
  const { TRIAL_POSE_FILES, POSE_STEPS } = await import('../src/yama-trial-idle.js');
  assert.deepEqual(Object.keys(TRIAL_POSE_FILES), ['think', 'scratch', 'thumbsUp', 'doze']);
  for (const [name, file] of Object.entries(TRIAL_POSE_FILES)) for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    const path = file.replace('{style}', zone);
    assert.equal(path, `img/yama-animation-v1/${zone}/trial-${name}.webp`);
    assert.ok(existsSync(new URL('../' + path, import.meta.url)), path);
  }
  for (const [name, steps] of Object.entries(POSE_STEPS))
    assert.deepEqual([...new Set(steps.map(([, f]) => f))].sort(), [0, 1, 2, 3], name + ' uses all four drawings');
  const total = name => POSE_STEPS[name].reduce((sum, [ms]) => sum + ms, 0);
  for (const name of ['think', 'scratch']) assert.ok(total(name) >= 1800 && total(name) <= 2400, `${name} ${total(name)}`);
  assert.ok(total('doze') >= 3000 && total('doze') <= 4000, `doze ${total('doze')}`);
  assert.ok(total('thumbsUp') <= 1500);
  assert.doesNotMatch(read('src/yama-trial-idle.js'), /point(?!er)\b|'point'/);
});

test('YA1c: the order - chin at 5 s, head scratch at 8.5 s, asleep from 12 s, woken, nod, thumb up', async () => {
  const m = await import('../src/yama-trial-idle.js');
  const all = () => true, at = (idle, act) => m.trialFrame(100000 + idle, 100000, act, all);
  const seen = [];
  for (let t = 0; t < m.DOZE_AFTER_MS + 3600; t += 70) {
    const key = at(t).replace(/^pose\d$/, 'idle');
    if (seen.at(-1) !== key) seen.push(key);
  }
  assert.deepEqual(seen.filter(k => k !== 'idle').map(k => k.slice(0, -1)).filter((k, i, a) => k !== a[i - 1]), ['think', 'scratch', 'doze']);
  assert.equal(at(4990).slice(0, 4), 'pose');
  assert.deepEqual([5000, 5500, 6500, 6900].map(t => at(t)), ['think0', 'think1', 'think2', 'think3']);
  assert.deepEqual([8500, 8700, 9000, 9300, 10400].map(t => at(t)), ['scratch0', 'scratch1', 'scratch2', 'scratch1', 'scratch3']);
  assert.match(at(11000), /^pose/);
  const A = m.DOZE_AFTER_MS, C = m.DOZE_CYCLE_MS;
  assert.deepEqual([0, 900, 2000, 3500].map(t => at(A + t)), ['doze0', 'doze1', 'doze2', 'doze3'], 'sinks, sleeps, starts up');
  assert.match(at(A + 4000), /^pose/);
  assert.equal(at(A + C + 2000), 'doze2', 'the cycle comes round');
  // woken by the player: the start-up drawing, then the blink loop (idle counts again from the move)
  const wake = { at:100000, pose:'wake' };
  assert.equal(at(10, wake), 'doze3');
  assert.match(at(m.WAKE_MS + 10, wake), /^pose/);
  // an issue: the head nods (code-drawn, there is no 'nod' sheet); an answer: thumb up - both from the first instant
  assert.deepEqual([0, 200, 400].map(t => at(t, { at:100000, pose:'nod' })), ['open4', 'open9', 'open4']);
  assert.deepEqual([0, 200, 700, 1100].map(t => at(t, { at:100000, pose:'thumbsUp' })), ['thumbsUp0', 'thumbsUp1', 'thumbsUp2', 'thumbsUp3']);
  // a choice in the middle of a thinking pose or a doze replaces it at once
  for (const idle of [5500, 9000, A + 2000]) assert.equal(at(idle, { at:100000 + idle, pose:'thumbsUp' }), 'thumbsUp0', String(idle));
});

test('YA1c: on the real page - issue rows nod, answers give a thumb up, a thinking pose is not replayed straight away', () => {
  const src = read('src/yama-trial-idle.js');
  assert.match(src, /const NOD_ON = '\[data-line\], \[data-justice-ask\]';/);
  assert.match(src, /const THUMB_ON = '\[data-pickkey\], #t-go, \[data-justice-choice\], #justice-sentence';/);
  assert.match(src, /chosen\.matches\(NOD_ON\) \? 'nod' : 'thumbsUp'/);
  assert.match(src, /now - p\.at >= REPEAT_MS/);
  assert.match(src, /else if \(owed\?\.hidden\) \{ act = \{ at:now, pose:'nod' \}; owed = null; \}/);   // swallowed by the camera / talk: once more at the desk
  assert.match(read('index.html'), /yama-trial-idle\.js\?v=20261022-fb12-c1226fix-ya1c-p2-forge2-fps44-fps55"/);
});

// ---- MG1 / MG2: light, floor shadows and gold lettering in the minigames ----
const fakeFloor = () => {
  const ellipses = [], state = { alpha:1 }, stack = [];
  const ctx = {
    get globalAlpha() { return state.alpha; }, set globalAlpha(v) { state.alpha = v; },
    save() { stack.push(state.alpha); }, restore() { state.alpha = stack.pop(); },
    beginPath() {}, fill() {}, set fillStyle(v) {},
    ellipse(x, y, rx) { ellipses.push({ x, y, rx, alpha:state.alpha }); },
  };
  return { ctx, ellipses };
};

test('FB12-MG1: a jumper\'s shadow stays under the feet, smaller and fainter the higher he is', async () => {
  const { floorShadow } = await import('../src/minigames/drill-light.js');
  const down = fakeFloor(), up = fakeFloor();
  floorShadow(down.ctx, null, null, 260, 120, 60, 0);
  floorShadow(up.ctx, null, null, 260, 120, 60, 1);
  assert.equal(down.ellipses.length, up.ellipses.length);
  assert.ok(down.ellipses.length > 0);
  assert.ok(Math.abs(up.ellipses[0].y - down.ellipses[0].y) < 1, 'the shadow does not rise with him');
  assert.ok(up.ellipses[0].rx < down.ellipses[0].rx);
  assert.ok(up.ellipses[0].alpha < down.ellipses[0].alpha && up.ellipses[0].alpha >= .5);
  assert.equal(up.ctx.globalAlpha, 1);
});

test('FB12-MG1: the jump rope and stone yard stand on their station room\'s lit floor in all four zones', async () => {
  const { roomLighting } = await import('../src/route-blockout/room-light.js');
  const { roomBlockout } = await import('../src/route-blockout/room-floor.js');
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) for (const key of ['lokan', 'lan']) {
    const lighting = roomLighting({ zone, key, width:1000, height:535 });
    assert.equal(typeof lighting.shadow, 'function', `${zone} ${key}`);
    assert.equal(typeof lighting.finish, 'function', `${zone} ${key}`);
  }
  assert.equal(roomBlockout('th', 'lokan', 'img/not-the-room.webp'), null);
  const ui = read('src/ui.js');
  const floor = "k==='lan'?'img/minigames/yard-'+zone+'.webp':stBg(k)";
  assert.ok(ui.includes("new URL("+floor+", document.baseURI)"),'the drill backdrop uses the zone floor');
  assert.ok(ui.includes("const light=k==='lokan'||k==='lan'?mountDrillLight(ov,zone,k,"+floor+"):null"),'lights use that same floor');
  assert.match(ui, /closed=true;stop\?\.\(\);light\?\.destroy\(\)/);
  const yard = read('src/minigames/stone-yard.js');
  assert.match(yard, /y=floorStart\+\(floorEnd-floorStart\)\*v\.distance;\s*under\(x,y,size\*\.9\);/);
  assert.match(yard, /under\(x,ground,rockSize\);/);
});

test('FB12-MG1/MG2: the rope drill throws three shadows on one floor line and says its cue in the page', async () => {
  const shadows = [], made = [];
  const context = new Proxy({}, { get:(o, k) => k in o ? o[k] : (() => {}), set:(o, k, v) => (o[k] = v, true) });
  const element = tag => {
    const el = { tag, dataset:{}, style:{}, textContent:'', className:'', focus() {}, getContext:() => context,
      getBoundingClientRect:() => ({ left:700, top:520, width:520, height:195 }) };
    made.push(el); return el;
  };
  const before = { document:globalThis.document, Image:globalThis.Image };
  globalThis.document = { createElement:element, documentElement:{}, querySelector:() => null, querySelectorAll:() => [], addEventListener() {} };
  globalThis.Image = class { naturalWidth = 0; };
  try {
    const { drills, createExercise } = await import('../src/minigames/station-drills.js');
    let order = [];
    const host = { replaceChildren:(...c) => { order = c; }, parentElement:{ getBoundingClientRect:() => ({ left:0, top:0, width:1900, height:1010 }) } };
    const light = { box:() => ({ ox:0, oy:0, w:1900, h:1016 }), shadow:(g, room, x, y, h, lift) => shadows.push({ x, y, h, lift }) };
    const engine = createExercise('lokan');
    const panel = drills.lokan.ui(host, engine, { art:{ zone:'th', hero:'img/hero-yama.webp', light }, listen() {}, input() {} });
    const cue = order[0];
    assert.equal(cue.className, 'mg-cue');
    assert.equal(cue.tag, 'p');
    panel.update(engine.view(), false);
    assert.equal(cue.textContent, 'เตรียม / READY');
    assert.equal(cue.dataset.cue, 'ready');
    assert.equal(shadows.length, 3);
    assert.ok(shadows.every(s => Math.abs(s.lift) < 1e-9), 'all three start on the floor');
    assert.equal(new Set(shadows.map(s => s.y)).size, 1);
    for (let t = 0; t < 1.5; t += .05) engine.step(.05);
    engine.input('tap');
    for (let t = 0; t < .25; t += .05) engine.step(.05);
    shadows.length = 0;
    panel.update(engine.view(), false);
    assert.equal(shadows[2].lift > .8, true, 'the jumper is high in the air');
    assert.equal(shadows[2].y, shadows[0].y, 'his shadow stays on the floor');
  } finally { Object.assign(globalThis, before); }
  assert.doesNotMatch(read('src/minigames/station-drills.js'), /fillText|sans-serif/);
});

test('FB12-MG2: minigame words use the title face inside the gold frame', () => {
  const css = read('src/minigames/training/training.css');
  const plate = css.match(/\.station-scene \.mg-stage>p,\.station-scene \.tr-dots,#mg-ov \.sword-score,\.g5-stoke \.g5-content\{([^}]*)\}/);
  assert.ok(plate, 'one shared plate for the minigames');
  assert.match(plate[1], /border:1px solid #ca9b53/);
  assert.match(plate[1], /font-family:var\(--font-display\)/);
  assert.match(css, /\.mg-cue\[data-cue=jump\]/);
  for (const file of ['src/minigames/stone-yard.js', 'src/minigames/training/sword-panel.js']) assert.doesNotMatch(read(file), /sans-serif/);
  const index = read('index.html');
  assert.match(index, /training\.css\?v=[\w-]*\bfb12\b/);
  assert.match(index, /"\.\/src\/minigames\/drill-light\.js": "[^"]*\?v=fb12-fps45"/);
});

