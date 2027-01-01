// TF1 — owner's comments on Trailer V9 (25 Dec): items 1, 2, 4, 5 and 6 of the brief. (Item 7 is in sword-ring.test.mjs.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const store = {};
globalThis.Image = class { set src(value) {} };
globalThis.localStorage = { getItem:k => store[k] ?? null, setItem:(k, v) => { store[k] = v; }, removeItem:k => { delete store[k]; } };
const { createGame } = await import('../src/game.js');
const { CREW } = await import('../src/data.js');
const { whoLooksWhere, figureFor } = await import('../src/talk-stage.js');
const { setMapChat, mapChat, teamFace } = await import('../src/talk.js');
const { COL } = await import('../src/z4b-colosseum.js');

const text = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const ZONES = ['th', 'asia', 'west', 'cyberhell'], MATES = ['taan', 'plerng', 'kan', 'boon', 'dam', 'guard'];

test('TF1-1: the fire game shows a still picture of the trainee - no frame sheet, no per-frame change to it', () => {
  const src = text('src/minigames/krata-qte.js');
  assert.doesNotMatch(src, /fire-cast|g5-casting|objectPosition/);
  assert.doesNotMatch(src, /\.g5-portrait'\)[^;\n]*\.(style|src)/);
  assert.match(text('index.html'), /@media\(prefers-reduced-motion:no-preference\)\{\.g5-orb img\{animation:g5Flame/);
  assert.match(text('index.html'), /\.g5-closeup\{flex:0 0 auto;max-height:none;margin:14dvh 0 auto;width:100%\}/, 'portrait: the picture hangs from the top, it does not slide as the lines under it change');
});

test('TF1-2: the reaper beside the soul keeps facing the soul while speaking, in every zone; others speaking turn everybody to them', () => {
  for (const zone of ZONES) for (const key of MATES) {
    const mate = `${key}-${zone}`, people = [{ id:'yama', x:0 }, { id:mate, x:25 }, { id:'soul', x:57 }, { id:'nira', x:84 }];
    for (const listener of ['', 'yama', 'soul', 'nira']) {
      const looks = whoLooksWhere(people, { speaker:mate, listener });
      assert.equal(looks.get(mate), 'R', `${mate} after ${listener || 'nobody'}`);
      assert.equal(looks.get('soul'), 'L'); assert.equal(looks.get('yama'), 'R'); assert.equal(looks.get('nira'), 'L');
    }
    const nira = whoLooksWhere(people, { speaker:'nira' });
    assert.deepEqual([nira.get(mate), nira.get('soul'), nira.get('yama')], ['R', 'R', 'R']);
    // the table of which way each drawing is made, looked at picture by picture: the Guards and Zone 3 face right, everybody else left
    assert.equal(figureFor(mate, { zone }).face, key === 'guard' || zone === 'west' ? 'R' : 'L', mate);
  }
});

// ---- TF1-4: the name on an enemy's move card
const ui = text('src/ui.js');
const cardFrom = ui.indexOf('function playActionCutscene('), card = ui.slice(cardFrom, ui.indexOf('\n}\n', cardFrom) + 2);
const pickFrom = ui.indexOf("        const arenaMove = b.skillNotice?.phase === 'use'"), pickCard = ui.slice(pickFrom, ui.indexOf('\n', ui.indexOf('const foeCard = b.ultimate', pickFrom)));
/** the game's own card builder -> the small line over the move name */
function nameOnCard(ultimate) {
  const made = [];
  const context = vm.createContext({ g:{ zone:'west', battle:null }, dlg:{ open:true, querySelector:() => null, appendChild:n => made.push(n) }, ultimate,
    battleCutscenes:{ image:() => ({}), warm:async () => {} }, ACTION_CUTSCENE_PRESENTATION:{}, tx:s=>s,txName:s=>s,esc:String, revisedImageUrl:s => s, getLang:() => 'th', foeCutsceneNeedsMirror:() => false,
    BOSS_ULTIMATE_VOICE:{}, YAMA_CARD_VOICE:[], playSkillVoice() {}, playYamaVoice() {}, fitCutsceneImage() {}, ACTION_CUT_MS:1, setTimeout:() => 0, powerName:() => '', CREW_POWER:{}, actionCutsceneLabel:k => k,
    document:{ createElement:() => ({ dataset:{}, classList:{ add() {} }, prepend() {}, insertAdjacentHTML() {}, remove() {} }) } });
  vm.runInContext(`let castCueHoldUntil=0;\n${card}\nplayActionCutscene('boss', ultimate);`, context);
  assert.equal(made.length, 1);
  return /<small>(.*?)<\/small>/.exec(made[0].innerHTML)[1];
}

test('TF1-4: every move card of every Colosseum bout is signed with the fighter\'s name, never "ศัตรู"', () => {
  const seen = [];
  for (let n = 1; n <= COL.bouts; n++) {
    const g = createGame(); g.save = () => true; g.onChange = () => {}; g.zone = 'west'; g.level = 10; g.hp = g.hpMax = 100000;
    g.home67Guest = () => true; g.colosseumDue = () => true; g.colosseumNext = () => n;
    const b = g.startColosseumBout(); assert.ok(b, `bout ${n}`);
    b.prepStarted = true;
    const foe = b.foes[0];
    foe.sk = { turns:6, pending:`colMove${n}`, used:{}, lastUse:{}, spawned:0 };
    g.beginBattleTurns(); b.turnQueue.remaining = [{ id:foe.id, side:'foe' }, { id:'you', side:'ally' }];
    assert.ok(g.runEnemyTurn(), `bout ${n} enemy turn`);
    const attacker = foe, foeCard = vm.runInNewContext(`${pickCard}\nfoeCard`, { b, attacker });
    if (!foeCard?.image) continue;   // a move without a picture has no card
    const name = nameOnCard(JSON.parse(JSON.stringify(foeCard)));
    assert.equal(name, foe.who, `bout ${n}`); assert.notEqual(name, 'ศัตรู');
    seen.push(`${n}:${b.skillNotice.skillId}:${b.ultimate ? 'group' : 'single'}`);
  }
  assert.ok(seen.some(s => s.endsWith('single')) && seen.some(s => s.endsWith('group')), seen.join(' '));
  assert.ok(seen.length >= 4, seen.join(' '));
});

test('TF1-4: the branch head\'s verdict card and the warning fireball are signed too', () => {
  assert.match(text('src/game.js'), /if \(dad\) B\.ultimate = \{ name:'คำพิพากษาของหัวหน้าสาขา', by:B\.who,/);
  assert.match(ui, /name:en\?'Warning fireball':'ลูกไฟตักเตือน',by:en\?HEAD_NAME_EN\[g\.zone\]:auth\.full\}/);
  assert.equal(nameOnCard({ name:'ลูกไฟตักเตือน', image:'img/x.webp', by:'หัวหน้าสาขา' }), 'หัวหน้าสาขา');
});

// ---- TF1-5: E on a team member on the map
function town(zone) {
  const g = createGame(); g.save = () => true; g.zone = zone;
  if (!g.crew.some(c => c.k === 'taan')) g.crew.push({ ...CREW.find(c => c.k === 'taan'), x:0, y:0 });
  return g;
}

test('TF1-5: whoever Yama chats with, the two look at each other - crew and Guard, either side, every zone', () => {
  let pairs = 0, guards = 0;
  for (const zone of ZONES) {
    const g = town(zone);
    g.guard = { k:'guard', name:'guard', x:600, y:600, hp:10, hpMax:10, morale:100, hunger:100 };
    for (const dx of [-40, 40]) {
      Object.assign(g.player, { x:600 - dx, y:600 }); setMapChat(g, 'guard:0');
      const chat = mapChat(g); if (!chat) continue;
      assert.deepEqual([chat.kind, chat.hero, chat.other], ['guard', dx > 0 ? 1 : -1, dx > 0 ? -1 : 1], `${zone} guard`); assert.equal(g.chatHold, null); guards++;
    }
    for (const c of g.crew.filter(c => c.k !== 'nira')) for (const dx of [-40, 40]) {
      Object.assign(c, { x:600, y:600, at:null, mealSeq:null, escort:null, cook:null, buildK:null }); Object.assign(g.player, { x:600 - dx, y:600 });
      setMapChat(g, `crew:${c.k}`);
      const chat = mapChat(g);
      if (!chat) continue;   // that one's body is not on the map right now
      assert.deepEqual([chat.kind, chat.key, chat.hero, chat.other], ['crew', c.k, dx > 0 ? 1 : -1, dx > 0 ? -1 : 1], `${zone} ${c.k}`);
      assert.equal(g.chatHold, c.k); pairs++;
    }
  }
  assert.ok(pairs >= 8 && guards === 8, `${pairs} crew / ${guards} guard chats checked`);
  const g = town('th'); setMapChat(g, 'worker:x'); assert.equal(mapChat(g), null); assert.equal(g.chatHold, null);
  setMapChat(g); assert.equal(mapChat(g), null); assert.equal(g.chatHold, null);
});

test('TF1-5: the face handed to the map picture turns each drawing the right way', () => {
  // [zone, kind, pose] -> the side the file is drawn facing (checked on contact sheets of every picture)
  const drawn = (zone, kind, pose) => kind === 'guard' ? 'R' : pose === 'work' ? 'L' : pose === 'supervise' ? (zone === 'th' ? 'L' : 'R') : zone === 'west' ? 'R' : 'L';
  for (const zone of ZONES) for (const kind of MATES) for (const pose of ['', 'eat', 'work', 'supervise']) for (const look of [1, -1]) {
    const face = teamFace(look, zone, kind, pose), side = drawn(zone, kind, pose), shown = face < 0 ? (side === 'R' ? 'L' : 'R') : side;
    assert.equal(shown, look > 0 ? 'R' : 'L', `${zone} ${kind} ${pose}`);
  }
  const scene = text('src/scene.js');
  assert.match(scene, /const chat = mapChat\(g\);/);
  assert.match(scene, /if \(chat && t >= heroMovingUntil\) \{ P\.face = chat\.hero; heroDirection = chat\.hero < 0 \? 'left' : 'right'; \}/);
});

test('TF1-5: the one spoken to stops strolling until the chat closes, and nothing of it is saved', () => {
  const g = town('th'); g.onChange = () => {};
  const c = g.crew.find(c => c.k === 'taan'), step = () => { for (let i = 0; i < 600; i++) g.stepWorld(50); };
  const roam = () => Object.assign(c, { at:null, buildK:null, cook:null, escort:null, mealSeq:null, path:null, wait:0 });
  roam(); step(); roam();
  setMapChat(g, 'crew:taan');
  const at = [c.x, c.y]; step();
  assert.deepEqual([c.x, c.y], at);
  assert.doesNotMatch(JSON.stringify(g.snapshot()), /chatHold/);
  setMapChat(g);
  let moved = false; for (let i = 0; i < 600 && !moved; i++) { g.stepWorld(50); moved = c.x !== at[0] || c.y !== at[1]; }
  assert.ok(moved, 'he strolls again');
});

// ---- TF1-6: the code [PHANTOM-404] on the AI Scam case's record
test('TF1-6: by the time the AI Scam case can appear, the game has already told the player the code [PHANTOM-404]; the unmasked name is not in the case', async () => {
  const { CASE_AISCAM, Z4_STORY_CASES } = await import('../src/z4c-cases.js');
  const { Z4A_STORIES } = await import('../src/z4a-border.js');
  assert.equal(Z4_STORY_CASES.find(r => r.k === 'aiscam').needsEvent, 'cyberRescue');
  assert.ok(JSON.stringify(Z4A_STORIES).includes('[PHANTOM-404]'), 'HOME-67 says the code during cyberRescue');
  assert.ok(JSON.stringify(CASE_AISCAM).includes('[PHANTOM-404]'));
  assert.doesNotMatch(JSON.stringify(CASE_AISCAM), /AI Scammer/);
});
