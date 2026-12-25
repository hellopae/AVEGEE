// FB9-T4 (owner 24 Dec): in every talk scene the people who speak also stand in the picture behind it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

globalThis.Image = class {};
globalThis.document = { documentElement:{} };
const root = new URL('../', import.meta.url);
const { createGame } = await import('../src/game.js');
const { storyOf } = await import('../src/story.js');
const { storySteps, noticeLines } = await import('../src/talk-script.js');
const { NOTICES } = await import('../src/z1-events.js');
const { STAGE_ACTORS, STAGE_SCENES, NO_STAGE_ART, sceneRule, stageCast, figureFor, partnerOf, openStage, talkStage, closeStage, stagePlaces, closePair, whoLooksWhere } = await import('../src/talk-stage.js');
const { layoutTownStage, townStage } = await import('../src/talk-stage-town.js');
const { cloudPose, CLOUD, figureUrl, roadPeople, roadLooks, standSign, stageAim, courtPlaces, COURT_SPOTS } = await import('../src/talk-stage-view.js');
const { daisFloorAt } = await import('../src/town-dais-geometry.js');
const { TOWN_DAIS } = await import('../src/town-layout.js?v=k1d');

const ZONES = ['th', 'asia', 'west', 'cyberhell'];
const sources = readdirSync(new URL('src/', root)).filter(f => f.endsWith('.js')).map(f => readFileSync(new URL('src/' + f, root), 'utf8')).join('\n');
const KEYS = new Set([...sources.matchAll(/['"`]([a-z][a-zA-Z0-9]*(?:-[a-zA-Z0-9]+)*)['"`]/g)].map(m => m[1]));
function everyScene(zone) {
  const ctx = { zone, heroZone:zone, lang:'th' }, out = [];
  for (const id of KEYS) {
    let story; try { story = storyOf(id); } catch { continue; }
    const lines = story?.pages && storySteps(story, ctx);
    if (lines) out.push({ id, lines, partner:'' });
  }
  for (const [id, notice] of Object.entries(NOTICES)) {
    const lines = noticeLines(id, notice, ctx);
    if (lines) out.push({ id:`notice:${id}`, lines, partner:/-arrive$/.test(id) || id.startsWith('kin-') ? partnerOf(notice.art) : '' });
  }
  return out;
}

test('every talk scene in all four zones: each speaker stands, or is in the exception list', () => {
  for (const zone of ZONES) {
    const scenes = everyScene(zone);
    assert.ok(scenes.length > 150, `${zone} walked ${scenes.length} scenes`);
    for (const { id, lines, partner } of scenes) {
      const cast = stageCast({ sceneId:id, lines, partner });
      for (const line of lines) {
        if (line.card || line.speaker === 'none' || !line.who && !line.actor || /^(?:จดหมาย|Letter)/.test(line.who)) continue;
        assert.ok(line.actor, `${zone} ${id}: "${line.who}" has no actor id`);
        const actor = sceneRule(id).disguise?.[line.actor] || line.actor;
        assert.ok(actor === 'yama' || cast.ids.includes(actor) || cast.absent.includes(actor) || actor in NO_STAGE_ART, `${zone} ${id}: ${actor} is nowhere`);
      }
      for (const missing of cast.missing) assert.ok(missing in NO_STAGE_ART, `${zone} ${id}: ${missing} has no drawing and is not listed`);
      for (const actor of cast.ids) {
        const figure = figureFor(actor, { zone, soulArt:'img/soul-deva-v2.webp' });
        assert.ok(figure, `${zone} ${id}: ${actor}`);
        if (figure.url) assert.ok(existsSync(new URL(figure.url, root)), `${figure.url} (${actor})`);
      }
    }
  }
});

test('every drawing in the actor table is a file in the game, never a half portrait', () => {
  for (const [id, spec] of Object.entries(STAGE_ACTORS)) {
    if (spec.crew) continue;
    assert.ok(!spec.url.startsWith('img/talk/'), id);
    assert.ok(existsSync(new URL(spec.url, root)), `${id}: ${spec.url}`);
  }
  for (const zone of ZONES) for (const key of ['nira', 'taan', 'plerng', 'kan', 'boon', 'dam', 'guard']) {
    const url = figureUrl(figureFor(key === 'nira' ? key : `${key}-${zone}`, { zone })).split('?')[0];
    assert.ok(existsSync(new URL(url, root)), url);
  }
});

test('on the dais of every zone: on the floor, nobody on top of anybody, facing Yama, and the game is not touched', () => {
  for (const zone of ZONES) {
    const g = createGame(); g.zone = zone;
    const state = () => JSON.stringify([g.player.x, g.player.y, g.player.tx, g.crew, g.guard, g.queue, g.afterlifeWalks, g.storyQueue]);
    const before = state();
    const stage = { place:'dais', absent:[], ids:['wukong', `kan-${zone}`, `taan-${zone}`, 'soul', `dam-${zone}`], soulArt:'img/soul-deva-v2.webp' };
    const town = layoutTownStage(g, stage, () => true);
    assert.deepEqual(town.people.map(p => p.id), [...stage.ids, 'nira'], 'Nira stands with him even without a line');
    const all = [{ id:'yama', ...town.hero }, ...town.people];
    for (const p of all) assert.ok(daisFloorAt(p.x, p.y, zone, TOWN_DAIS), `${zone}: ${p.id} at ${p.x|0},${p.y|0} is not on the floor`);
    for (const a of all) for (const b of all) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 14, `${zone}: ${a.id} on ${b.id}`);
    for (const p of town.people) assert.equal(p.face, p.x >= town.hero.x ? 'L' : 'R', p.id);
    assert.equal(state(), before, `${zone}: display only`);
  }
});

test('the person on stage is not drawn twice, and everything comes back when the window goes (skip, Esc, closing)', () => {
  const g = createGame(); g.zone = 'asia';
  let open = true;
  openStage({ sceneId:'x', where:'map', lines:[{ who:'คุโร', speaker:'npc', actor:'taan-asia' }, { who:'โกคุ', speaker:'npc', actor:'guard-asia' }], alive:() => open });
  const on = townStage(g, () => true);
  for (const key of ['taan', 'guard', 'nira']) assert.equal(on.hides(key), true, key);
  assert.equal(on.hides('kan'), false);
  open = false;
  assert.equal(talkStage(), null);
  assert.equal(townStage(g, () => true), null);
  closeStage();
});

test('people the story keeps away stay away; the ferryman and the two faces of Lupin', () => {
  const lines = [{ who:'x', speaker:'npc', actor:'kuroha' }, { who:'จดหมาย', speaker:'npc', actor:'nira' }, { who:'', speaker:'npc', actor:'guard-th' }];
  assert.deepEqual(stageCast({ sceneId:'deva-asia', lines }).absent, ['kuroha']);
  assert.deepEqual(stageCast({ sceneId:'deva-asia', lines }).ids, ['guard-th'], 'a letter is not a person; a voice-only page still is');
  assert.deepEqual(stageCast({ sceneId:'boatman-verse-asia', lines:[] }), { ids:['boatman'], absent:[], missing:[], place:'harbor' });
  assert.deepEqual(stageCast({ sceneId:'notice:z2-ape-phantom', lines:[], partner:'phantom404' }).ids, []);
  assert.deepEqual(stageCast({ sceneId:'z4-lupin-catch', lines:[{ who:'x', speaker:'npc', actor:'worker' }] }).ids, ['lupin-worker']);
  assert.equal(STAGE_SCENES['z4-reveal'].unmasks, 'phantom404');
});

test('road and court add only who the picture does not draw, without sharing a spot', () => {
  const stage = { ids:['nira', `kan-th`, 'cerberus'] };
  const people = roadPeople(stage, id => figureFor(id, { zone:'th' }), id => id === 'nira');
  assert.deepEqual(people.map(p => p.id), ['kan-th', 'cerberus']);
  assert.notDeepEqual([people[0].dx, people[0].dy], [people[1].dx, people[1].dy]);
});

test('the camera frames the whole group above the talk box, at every checked screen size', () => {
  for (const [width, height] of [[1440, 900], [1792, 1008], [1280, 720], [390, 844]]) {
    const view = { width, height }, box = { top:height * .68 };
    const figures = [{ left:0, right:width * .17, top:height * .5, bottom:height }, { left:width * .83, right:width, top:height * .5, bottom:height }];
    const group = { x0:1790, y0:930, x1:1940, y1:990 }, scale = { x:1.4, y:1.4 };
    const aim = stageAim({ group, scale, view, box, figures, maxZoom:3 });
    const screen = (x, y) => [(x - aim.x) * scale.x * aim.z + width / 2, (y - aim.y) * scale.y * aim.z + height / 2];
    const [left, top] = screen(group.x0, group.y0), [right, bottom] = screen(group.x1, group.y1);
    assert.ok(left >= 0 && right <= width && top >= 0 && bottom <= box.top, `${width}x${height}: ${[left, top, right, bottom].map(Math.round)}`);
  }
});

test('SA4 Guanyin: half of Yama above the floor, a slow drift of a few pixels, still under reduced motion, down on arrival and up on leaving', () => {
  const heroPx = 100, at = t => cloudPose({ t, age:5000, heroPx, screenScale:2 });
  const lifts = [0, 500, 1000, 1500, 2000, 3000].map(t => at(t).lift);
  assert.ok(lifts.every(l => Math.abs(l - 50) <= CLOUD.drift / 2 + 1e-9));
  assert.equal(CLOUD.period, 4000);
  assert.deepEqual(cloudPose({ t:1000, age:0, heroPx, reduced:true }), { lift:50, alpha:1 });
  assert.ok(cloudPose({ t:0, age:0, heroPx }).alpha === 0 && cloudPose({ t:0, age:0, heroPx }).lift > 100);
  const leaving = cloudPose({ t:0, leaving:CLOUD.leaveMs, heroPx });
  assert.ok(leaving.alpha === 0 && leaving.lift > 100);
  assert.equal(figureFor('guanyin').url, 'img/z2-events/char-guanyin-cloud-asia.webp');
});

test('places: an unwalkable slot slides to free floor', () => {
  const places = stagePlaces({ ids:['wukong', 'nira'], hero:{ x:0, y:0 }, canStand:x => x < 30 });
  assert.ok(places.every(p => p.id === 'nira' || p.x < 30));
});

test('places: on a narrow pier Nira stands on the planks too, never on the water', () => {
  const pier = x => Math.abs(x) < 62;
  const [nira] = stagePlaces({ ids:['nira'], hero:{ x:0, y:0 }, canStand:pier });
  assert.ok(pier(nira.x) && nira.x < -30, `nira at ${nira.x}`);
  const [open] = stagePlaces({ ids:['nira'], hero:{ x:0, y:0 } });   // where there is room she keeps her own post
  assert.deepEqual([open.x, open.y], [-90, -8]);
});

test('FB9-T4: the step up of a court / battle talk never takes the feet off the painted floor', async () => {
  const { readFileSync } = await import('node:fs');
  const view = readFileSync(new URL('../src/talk-stage-view.js', import.meta.url), 'utf8');
  assert.match(view, /floorLine\(world\.style\.backgroundImage, ground\.width, ground\.height\)/);
  assert.match(view, /Math\.min\(need, room, floor, innerHeight \* \.3\)/);
  const { warmSpriteBox } = await import('../src/battle-scale.js');
  assert.equal(await warmSpriteBox(null), null);   // a fight drawn again before its pictures were asked for
});

test('FB9-T4: the group steps up once - positions are measured with the easing off, and an unchanged lift is never replayed', async () => {
  const { readFileSync } = await import('node:fs');
  const view = readFileSync(new URL('../src/talk-stage-view.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/talk-box.css', import.meta.url), 'utf8');
  const raise = view.slice(view.indexOf('const raise ='), view.indexOf('function liftNeeded'));
  assert.ok(raise.indexOf("classList.add('tk-still')") < raise.indexOf('liftNeeded()'));
  assert.match(raise, /Math\.abs\(lift - lifted\) > 3/);
  assert.match(css, /\.tk-people\.tk-still[^{]*\{ transition: none !important; \}/);
  assert.match(css, /trial-talking \.cam-world > \.scene-atmosphere:not\(\.scene-atmosphere-ground\)[^{]*\{ opacity: \.25; \}/);
});

// ---------------------------------------------------------------- FB10 (owner 24 Dec)
test('FB10 court talk: the owner\'s own spots and sizes in Zone 2, and on the floor of every court', async () => {
  const { floorLine } = await import('../src/battle-floor.js');
  // read off the owner's drawing: middle x, feet y, height - all as fractions of the picture
  const drawn = { yama:[.498, .391, .084], nira:[.571, .429, .105], 'boon-asia':[.406, .498, .109], spirit:[.535, .696, .119] }, tall = { yama:.8, spirit:.95, nira:.95, 'boon-asia':1 };
  const W = 1382, H = 845, asia = courtPlaces({ width:W, height:H, line:H * .37 });
  for (const [id, [x, y, h]] of Object.entries(drawn)) {
    const p = asia.spot(id);
    assert.ok(Math.abs(p.x / W - x) < .015, `${id} x ${p.x / W}`); assert.ok(Math.abs(p.y / H - y) < .01, `${id} y ${p.y / H}`);
    assert.ok(Math.abs(p.unit * tall[id] / H - h) < .012, `${id} height ${p.unit * tall[id] / H}`);
  }
  for (const url of ['img/map-zone1/arena-v1.webp', ...ZONES.slice(1).map(z => `img/theme-v4/arena-${z}.webp`)]) for (const [w, h] of [[1382, 845], [1720, 960], [1230, 670], [380, 800]]) {
    const line = floorLine(url, w, h), low = h * .76, plan = courtPlaces({ width:w, height:h, line, low });
    for (const id of ['yama', 'nira', 'kan-th', 'spirit', 'dam-th', 'guard-th']) {
      const p = plan.spot(id);
      assert.ok(p.y >= Math.min(line, low) - .5 && p.y <= low + .5, `${url} ${w}x${h} ${id} ${p.y}`);
      assert.ok(p.x > 0 && p.x < w, `${id} ${p.x}`);
    }
  }
  assert.ok(COURT_SPOTS.spirit[1] > COURT_SPOTS.nira[1]);
});

test('FB10: people who talk face each other - all look at the speaker, the answer goes to whoever spoke before', () => {
  const people = [{ id:'yama', x:0 }, { id:'boon-asia', x:25 }, { id:'soul', x:56 }, { id:'nira', x:84 }];
  const look = (speaker, listener) => Object.fromEntries(whoLooksWhere(people, { speaker, listener }));
  assert.deepEqual(look('', ''), { yama:'R', 'boon-asia':'R', soul:'L', nira:'L' }, 'the bowl of soup: the two of them face each other');
  // TF1 (owner 25 Dec, trailer t13-t15: "the reaper still faces the wrong way"): the relative who stands beside the soul speaks to the soul, not back over to Yama
  assert.equal(look('boon-asia', '')['boon-asia'], 'R', 'he speaks of the soul beside him and keeps looking at them');
  assert.equal(look('boon-asia', '').soul, 'L', 'and the soul looks back');
  assert.equal(look('boon-asia', 'soul')['boon-asia'], 'R', 'he answers his sister');
  assert.deepEqual(look('soul', 'nira'), { yama:'R', 'boon-asia':'R', soul:'R', nira:'L' });
  assert.deepEqual(look('nira', ''), { yama:'R', 'boon-asia':'R', soul:'R', nira:'L' });
  assert.deepEqual(look('yama', 'boon-asia'), { yama:'R', 'boon-asia':'L', soul:'L', nira:'L' });
  const handle = openStage({ sceneId:'x', where:'map', lines:[] });
  handle.speak('soul').speak('').speak('yama'); assert.equal(handle.stage.speaker, 'yama');
  handle.speak('nira'); assert.equal(handle.stage.listener, 'yama');
  handle.close();
});

test('FB10: a relative stands beside the soul in every zone, between Yama and them, on the floor', () => {
  assert.deepEqual(closePair(['boon-asia', 'soul', 'nira']), { soul:'soul', mate:'boon-asia' });
  assert.equal(closePair(['nira', 'soul']), null);
  assert.equal(closePair(['tanthasura', 'yomathat']), null);
  for (const zone of ZONES) for (const key of ['taan', 'plerng', 'kan', 'boon', 'dam', 'guard']) {
    const g = createGame(); g.zone = zone;
    const { hero, people } = layoutTownStage(g, { place:'dais', absent:[], ids:[`${key}-${zone}`, 'soul'], soulArt:'img/soul-deva-v2.webp' }, () => true);
    const mate = people.find(p => p.id !== 'soul' && p.id !== 'nira'), soul = people.find(p => p.id === 'soul');
    assert.ok(hero.x < mate.x && mate.x < soul.x && soul.x - mate.x < 45, `${zone} ${key}`);
    assert.ok(mate.y > soul.y && daisFloorAt(mate.x, mate.y, zone, TOWN_DAIS), `${zone} ${key}`);
  }
});

test('FB10: which way each officer is drawn is the same answer as the battle table', async () => {
  const { TEAM_DRAWN_FACING_RIGHT } = await import('../src/battle-facing.js');
  for (const key of ['taan', 'plerng', 'kan', 'boon', 'dam']) for (const zone of ZONES)
    assert.equal(figureFor(`${key}-${zone}`, { zone:'th' }).face, TEAM_DRAWN_FACING_RIGHT.has(`crew-${key}-${zone}`) ? 'R' : 'L', `${key} ${zone}`);
  for (const zone of ZONES) { assert.equal(figureFor(`guard-${zone}`).face, 'R'); assert.equal(figureFor('nira', { zone }).face, 'L'); }
});

test('FB10 road: everybody looks at the speaker - Yama, the added people and those the road draws itself (Nira, the guide, the keeper)', () => {
  const people = roadPeople({ ids:['kan-th', 'cerberus'] }, id => figureFor(id, { zone:'th' }));
  const look = (speaker, listener = '') => Object.fromEntries(roadLooks({ speaker, listener }, people, { nira:2.4 }));
  const [kan, dog] = people.map(p => p.dx);
  assert.ok(dog < 0 && kan > 0 && kan < 2.4, 'the dog on the left of Yama, Kan on the right, Nira behind Kan');
  assert.deepEqual(look('cerberus', 'nira'), { yama:'L', 'kan-th':'L', cerberus:'R', nira:'L' });
  assert.deepEqual(look('nira', 'kan-th'), { yama:'R', 'kan-th':'R', cerberus:'R', nira:'L' });
  assert.deepEqual(look('kan-th'), { yama:'R', 'kan-th':'L', cerberus:'R', nira:'L' });
  assert.equal(roadLooks({ speaker:'nira' }, [], { nira:-3 }).get('yama'), 'L');
  assert.equal(roadLooks({ speaker:'yama', listener:'nira' }, [], { nira:2 }).get('yama'), 'R');
  assert.deepEqual([standSign('L', 'L'), standSign('R', 'L'), standSign('L', 'R'), standSign(null, 'R', -1)], [1, -1, -1, -1]);
});
