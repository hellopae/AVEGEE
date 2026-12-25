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

test('TK2: the dais group is drawn at 80% and the camera still frames it at full size', async () => {
  const { DAIS_FIGURE_SCALE } = await import('../src/talk-stage.js');
  assert.equal(DAIS_FIGURE_SCALE, .8);
  const town = read('src/talk-stage-town.js');
  assert.match(town, /size:dais \? DAIS_FIGURE_SCALE : 1/);
  assert.match(town, /HERO_H \*= size; CREW_H \*= size;/);
  assert.match(town, /const tall = p\.fig\.unit \* fullUnit/);
  assert.match(town, /let minY = hero\.y - fullHero/);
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

test('YA3: Yama is 88% beside the soul, on the desk and in the talk scene, feet where they were', async () => {
  const { COURT_YAMA } = await import('../src/talk-stage-view.js');
  assert.equal(COURT_YAMA, .88);
  assert.match(read('src/talk-stage-view.js'), /move\(you, 'yama', \.8 \* COURT_YAMA\)/);
  assert.match(read('src/interrogation-ui.css'), /\.trial-comment8 \.fig\.you>img:not\(\.fx\)\{scale:\.88;transform-origin:50% 100%\}/);
});

test('YA2: left alone he dozes, the head sinks and he jolts awake; a choice makes him nod', async () => {
  const m = await import('../src/yama-trial-idle.js');
  const { trialFrame, DOZE_AFTER_MS:A, DOZE_CYCLE_MS:C } = m, at = (idle, nod, have) => trialFrame(100000 + idle, 100000, nod, have);
  for (const t of [0, 3000, A - 1]) assert.match(at(t), /^pose[012]$/, 'the blink loop until 12 s');
  assert.equal(A, 12000);
  assert.deepEqual([50, 1000, 1500, 1900, 2500].map(t => at(A + t)), ['pose2', 'shut3', 'shut6', 'shut9', 'shut12']);
  assert.equal(at(A + 3400), 'pose0', 'awake at once, eyes open');
  assert.equal(at(A + C + 2500), 'shut12', 'and again later');
  assert.match(at(A + C - 100), /^pose/);
  const nod = { at:100000 + 2000, pose:'point' };
  assert.deepEqual([2050, 2200, 2400].map(t => at(t, nod)), ['open4', 'open9', 'open4']);
  assert.match(at(2600, nod), /^pose/);
  // a drawn pose replaces the stand-in as soon as it has a file; until then nothing is requested
  assert.deepEqual(Object.keys(m.TRIAL_POSE_FILES), ['think', 'scratch', 'point', 'thumbsUp', 'doze']);
  assert.ok(Object.values(m.TRIAL_POSE_FILES).every(file => file === null));
  assert.equal(at(2050, nod, name => name === 'point'), 'point0');
  assert.equal(at(A + 100, null, name => name === 'doze'), 'doze0');
  assert.equal(at(5100, null, name => name === 'think'), 'think0');
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    const chin = m.TRIAL_CHIN[zone];
    assert.ok(chin.every(([x, y], i) => y > 260 && y < 320 && (!i || x > chin[i - 1][0])), zone);
  }
  // the head drop always covers what the tilt lifts at the chin's edge (55 px from the middle)
  for (const [, drop] of [...m.DOZE_STEPS, ...m.NOD_STEPS]) if (drop) assert.ok(Math.sin(drop * .45 * Math.PI / 180) * 55 < drop);
  const src = read('src/yama-trial-idle.js');
  assert.match(src, /prefers-reduced-motion: reduce\)'\)\.matches\) return;/);
  assert.match(read('src/ui.js'), /yama-trial-idle\.js\?v=n2-fb12/);
});
