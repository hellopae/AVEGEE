// FB12-C (owner 25 Dec, evening): four fixes, one test each at least.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

globalThis.localStorage ??= { getItem:() => null, setItem() {}, removeItem() {} };

test('Y1: on the zone 3 and zone 4 dais Yama stands down and left of the throne; zones 1, 2 and the camera are as before', async () => {
  const { stagePlaces, DAIS_BACK, DAIS_HERO, DAIS_NIRA } = await import('../src/talk-stage.js');
  const { daisFloorAt, DAIS_GEOMETRY } = await import('../src/town-dais-geometry.js');
  const { TOWN_DAIS, applyTownZoneLayout } = await import('../src/town-layout.js');
  // floor = whose drawing is walked on; zone = whose own step for Yama is used ('' = the plain straight-back step every zone had)
  const at = (zone, floor = zone, ids = ['soul', 'nira']) => stagePlaces({ ids, hero:DAIS_HERO, nira:DAIS_NIRA, dais:true, zone,
    canStand:(applyTownZoneLayout(floor), (x, y) => daisFloorAt(x, y, floor, TOWN_DAIS) && y < 1000) });
  assert.deepEqual(at('asia').hero, { x:1823, y:961 }, 'zone 2 unchanged');
  assert.deepEqual(at('th').hero, { x:DAIS_HERO.x + DAIS_BACK.yama[0], y:DAIS_HERO.y + DAIS_BACK.yama[1] }, 'zone 1 unchanged');
  for (const [zone, spot, was] of [['west', { x:1815, y:960 }, { x:1840, y:962 }], ['cyberhell', { x:1818, y:950 }, { x:1840, y:942 }]]) {
    const places = at(zone), old = at('', zone);
    assert.deepEqual(old.hero, was, zone + ': where he stood before');
    assert.deepEqual(places.hero, spot, zone);
    assert.ok(daisFloorAt(spot.x, spot.y, zone, TOWN_DAIS), zone + ': on walkable floor');
    // his whole body (about 17 map units wide) is left of the throne's footprint on that drawing
    const scale = 1536 / TOWN_DAIS.w, throne = DAIS_GEOMETRY[zone].solids[0];
    assert.ok((spot.x + 8.5 - TOWN_DAIS.x) * scale + 768 < throne[0], zone + ': beside the throne, not on it');
    assert.deepEqual(places.framed, was, zone + ': the camera frames the spot it framed before');
    for (const p of places) {
      assert.ok(Math.hypot(p.x - spot.x, (p.y - spot.y) * 1.6) > 30, `${zone}: ${p.id} is not on him`);
      const before = old.find(one => one.id === p.id);
      assert.deepEqual([p.x, p.y], [before.x, before.y], `${zone}: ${p.id} keeps their place`);
    }
  }
});

test('Y2: the way-back arrow of border 1-2 points into its gate; the exit point and reach are as before', async () => {
  const { junctionLayout } = await import('../src/route-blockout/layout.js');
  const { routeRow } = await import('../src/route-geometry.js');
  const { DUNGEON_START_REACH, ROUTE_ARROW_SIZE } = await import('../src/dungeon-view.js');
  const row = routeRow('th:asia'), layout = junctionLayout(row, '?blockout=1');
  const { tip, tail } = layout.startArrow, w = 4224, h = 2377;
  const dx = (tip[0] - tail[0]) * w, dy = (tip[1] - tail[1]) * h;
  assert.ok(dy < 0 && Math.abs(dx) < Math.abs(dy) * .3, 'up into the opening, not sideways at the left lion');
  // the three chevrons as drawExitMarker lays them out (u = the map height, size = ROUTE_ARROW_SIZE)
  const k = .55 * ROUTE_ARROW_SIZE, s = h * .022 * k, step = h * .03 * k, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const start = [layout.corridor[0][0] * w, layout.corridor[0][1] * h];
  // Yama on the start, as measured on the 1920x1080 picture: the spire of his crown 77 px above his feet, his head no wider than 20 px each side below it
  const onYama = (x, y) => { const down = y - (start[1] - 77), across = Math.abs(x - (start[0] - 1)); return down > -2 && across < Math.min(20, down * .65) + 3; };
  for (let i = 0; i < 3; i++) {
    const back = (2 - i) * step, apex = [tip[0] * w - ux * back, tip[1] * h - uy * back];
    const ends = [1, -1].map(side => [apex[0] - 2 * s * ux - uy * s * 1.6 * side, apex[1] - 2 * s * uy + ux * s * 1.6 * side]);
    for (const end of ends) for (let f = 0; f <= 1; f += .05) {
      const x = apex[0] + (end[0] - apex[0]) * f, y = apex[1] + (end[1] - apex[1]) * f;
      assert.ok(x > 392 && x < 490, `chevron ${i} between the two pillars: ${x}`);
      assert.ok(y >= 399, `chevron ${i} on the floor, not on the wall behind: ${y}`);
      assert.ok(!onYama(x, y), `chevron ${i} is not under Yama: ${[x, y]}`);
    }
  }
  assert.deepEqual(layout.corridor, row.corridor, 'exit point unchanged');
  assert.equal(DUNGEON_START_REACH, .026);
});

// ---- Y3: a tiny stand-in for the page - enough for the two press bars and the pause button, with a clock the test moves by hand
function node(tag) {
  const n = { tagName:tag, children:[], attrs:{}, style:{ setProperty(k, v) { this[k] = v; } }, dataset:{}, className:'', parentElement:null,
    setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k]; },
    append(...all) { for (const c of all) { c.parentElement = n; n.children.push(c); } }, appendChild(c) { n.append(c); return c; },
    insertBefore(c, before) { c.parentElement = n; const i = n.children.indexOf(before); n.children.splice(i < 0 ? n.children.length : i, 0, c); },
    querySelector(sel) { return all(n).find(c => c.className.split(' ').includes(sel.slice(1))) || null; },
    remove() { const p = n.parentElement; if (p) p.children.splice(p.children.indexOf(n), 1); n.parentElement = null; }, blur() { n.blurred = true; } };
  n.classList = { contains:c => n.className.split(' ').includes(c), add:c => { if (!n.classList.contains(c)) n.className = (n.className + ' ' + c).trim(); },
    remove:c => { n.className = n.className.split(' ').filter(x => x !== c).join(' '); }, toggle:(c, on) => { n.classList[on ? 'add' : 'remove'](c); } };
  if (tag === 'canvas') n.getContext = () => ({clearRect(){},drawImage(){}});
  return n;
}
const all = n => n.children.flatMap(c => [c, ...all(c)]);
function withPage(run) {
  const before = { Image:globalThis.Image, document:globalThis.document, raf:globalThis.requestAnimationFrame, caf:globalThis.cancelAnimationFrame, now:performance.now };
  let now = 1000, next = null;
  performance.now = () => now;
  globalThis.Image = class {};
  globalThis.document = { createElement:node, documentElement:{} };
  globalThis.requestAnimationFrame = fn => { next = fn; return 1; };
  globalThis.cancelAnimationFrame = () => { next = null; };
  const tick = (ms, step = 50) => { for (let t = 0; t < ms; t += step) { now += step; const fn = next; next = null; fn?.(now); } };
  return Promise.resolve(run(tick)).finally(() => { performance.now = before.now; globalThis.Image = before.Image; globalThis.document = before.document;
    globalThis.requestAnimationFrame = before.raf; globalThis.cancelAnimationFrame = before.caf; });
}

for (const [file, round, value] of [['lan', 19000, root => root.querySelector('.mg-lan-rock').style.left],
  ['lokan', 16000, root => root.querySelector('.mg-bar').children[0].style.width]]) {
  test(`Y3: ${file} - paused, the clock and the bar stay; a tap scores nothing; it goes on from there`, () => withPage(async tick => {
    const game = (await import(`../src/minigames/${file}.js`)).default;
    const host = node('div'), done = [];
    let paused = false;
    game.run(host, { level:0, alive:() => true, held:() => paused, onWin:() => done.push('win'), onLose:() => done.push('lose') });
    const tap = host.querySelector(`.mg-${file}-tap`);
    const time = () => all(host).filter(n => n.className === 'mg-bar-fill').pop().style.width;
    for (let i = 0; i < 6; i++) tap.onclick();
    tick(1000);
    const held = [time(), value(host)];
    paused = true; tick(3000);
    for (let i = 0; i < 40; i++) tap.onclick();
    assert.deepEqual([time(), value(host)], held, 'nothing moved, nothing scored');
    tick(round); assert.deepEqual(done, [], 'a pause longer than the round does not end it');
    paused = false; tick(50);
    assert.ok(Math.abs(parseFloat(time()) - (parseFloat(held[0]) - 5000 / round)) < .01, 'only the 50 ms played since: ' + time() + ' / ' + held[0]);
    tick(round); assert.deepEqual(done, ['lose']);
  }));
}

test('Y3: the pause button holds and releases, gives the hold back when the window goes, and stands left of the close button', () => withPage(async () => {
  const { mountMgPause } = await import('../src/minigames/mg-pause.js');
  const window_ = node('div'), head = node('div'), title = node('b'), close = node('button'), holds = [];
  close.className = 'mg-x'; window_.append(head); head.append(title, close);
  const pause = mountMgPause(head, { hold:on => holds.push(on) });
  const button = head.querySelector('.mg-pause');
  assert.equal(head.children.indexOf(button), 1, 'between the name and the close button');
  assert.match(button.children[0].src, /icon-pause\.webp/);
  button.onclick({ detail:1 });
  assert.equal(pause.paused(), true); assert.equal(button.attrs['aria-pressed'], 'true'); assert.match(button.children[0].src, /icon-play\.webp/);
  assert.ok(window_.classList.contains('mg-held')); assert.ok(button.blurred, 'Space right after a click does not pause again');
  button.onclick({ detail:0 }); assert.equal(pause.paused(), false);
  button.onclick(); pause.end();   // closed while paused
  assert.deepEqual(holds, [true, false, true, false]); assert.equal(pause.paused(), false); assert.equal(head.querySelector('.mg-pause'), null);
  pause.end(); assert.equal(holds.length, 4);
}));

test('Y3: the four windows that had no pause get one; the training and the document puzzle keep their own', async () => {
  const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8'), qte = await readFile(new URL('../src/minigames/krata-qte.js', import.meta.url), 'utf8');
  assert.match(ui, /if \(sk === 'lan' \|\| sk === 'lokan'\) mgPause = minigamePause\(/);
  assert.match(ui, /runKrataQte\(ov,\{[^}]*mountPause:minigamePause\}/);
  assert.match(qte, /frozen=\(\)=>g\.paused \|\| document\.hidden \|\| !!pause\?\.paused\(\)/);
  assert.match(qte, /pause\?\.end\(\)/);
  assert.match(ui, /else if \(!g\.over && !g\.bossWalk && !pauseDlg\.open && \(mine\(\) \|\| !dlg\.open\)\) g\.paused = userPaused;/);
});

// ---- Y4: a word with Guan Yu in the gate court
test('Y4: what he says is his own approved sentence from the night he accepted Yama, in both languages', async () => {
  const { KEEPER_TALK, GATE_TEXT } = await import('../src/z2-gate.js');
  const source = await readFile(new URL('../src/z2-gate.js', import.meta.url), 'utf8');
  const win = source.slice(source.indexOf("'z2-guanyu-win':{"));
  for (const lang of ['th', 'en']) assert.ok(win.includes(KEEPER_TALK[lang]), lang);
  assert.ok(!KEEPER_TALK.th.includes('ข้ามีเรื่องจะขอ'));
  assert.ok(GATE_TEXT);
});

test('Y4: the button is for Zone 2 with Guan Yu really standing there and nothing waiting to happen', async () => {
  const { keeperTalkReady, nearFrontierKeeper, frontierAnchors } = await import('../src/frontier.js');
  const court = (over = {}) => ({ zone:'asia', guanyuEarned:true, guard:null, battle:null, pendingReward:null, storyQueue:[], zoneEvents:{},
    zoneEventStatus:() => 'locked', breachPending:() => null, breachMarch:() => null, ...over });
  assert.equal(keeperTalkReady(court()), true);
  assert.equal(keeperTalkReady(court({ guard:{ k:'guard' }, guanyuEarned:false })), true, 'hired = he stands at his post');
  for (const [why, over] of Object.entries({ 'not beaten':{ guanyuEarned:false }, 'resting':{ guard:{ k:'guard', recoverUntil:1 } },
    'in the tea house':{ guard:{ k:'guard', teaRest:true } }, 'down':{ guard:{ k:'guard', morale:0 } }, 'a fight':{ battle:{} },
    'a reward due':{ pendingReward:{} }, 'a story due':{ storyQueue:[{}] }, 'demons at the gate':{ breachPending:() => ({}) }, 'demons marching':{ breachMarch:() => ({}) } }))
    assert.equal(keeperTalkReady(court(over)), false, why);
  for (const zone of ['th', 'west', 'cyberhell']) assert.equal(keeperTalkReady(court({ zone, guard:{ k:'guard' }, cerberusGuarding:() => true, zoneEventStatus:() => 'cleared', bossCleared:{ th:true } })), false, zone);
  const { GUARD } = frontierAnchors('asia');
  assert.equal(nearFrontierKeeper({ x:GUARD[0], y:GUARD[1] + .065 }, 'asia'), true);
  assert.equal(nearFrontierKeeper({ x:GUARD[0], y:GUARD[1] + .2 }, 'asia'), false);
});

test('Y4: the fight prompt comes first, the talk only opens a window, and the walk opens again when it closes', async () => {
  const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8'), frontier = await readFile(new URL('../src/frontier.js', import.meta.url), 'utf8');
  assert.match(frontier, /nearFrontierKeeper\(P, g\.zone\) && !invasion\.length && \(!fab \|\| fab\.hidden\) && \(!challenge \|\| challenge\.hidden\) && \(!guide \|\| guide\.hidden\) && keeperTalkReady\(g\)/);
  const talk = ui.slice(ui.indexOf('function openKeeperTalk()'), ui.indexOf('/** 28A', ui.indexOf('function openKeeperTalk()')));
  assert.match(talk, /KEEPER_TALK\[lang\]/);
  assert.match(talk, /addEventListener\('close', back\)/);
  assert.match(talk, /openFrontierWalk\(\)/);
  assert.doesNotMatch(talk, /g\.(save|coin|order|karma|queueStory|queueNotice|sideQuests|zoneEvents)/);
});
