import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {join} from 'node:path';
import {foeCombatKeys, foeIsControlled, foeModeChain, resolveFoePose, foePoseFace} from '../src/foe-combat.js';
import {bossSpriteKey} from '../src/combat-sprites.js';
import {withNiraFoePoses} from '../src/nira-foe-pose.js';
import {foeAtlasFace, teamAtlasFace, FOE_SIDE_CREW_IDLE_FACE} from '../src/battle-facing.js';
import {niraCombatSheet} from '../src/nira-combat.js';
import {ZONE_EVENTS} from '../src/data.js';
import {createGame} from '../src/game.js';

// FA2e: our own team under a spell (Signal reapers, the gate guards, Poena / Noir / Nira in Valdric's wave 4) fights as an enemy with the crew atlases that already exist.
const root = new URL('..', import.meta.url).pathname;
const sprites = withNiraFoePoses(JSON.parse(readFileSync(join(root, 'img/combat-animation-v1/manifest.json'), 'utf8')).sprites);
const ui = readFileSync(join(root, 'src/ui.js'), 'utf8');

// the standing picture each zone really shows for each teammate (img/<this>.webp)
const STANDING = {
  th:   {taan:'crew-taan', plerng:'crew-plerng', kan:'crew-kan', boon:'crew-boon', dam:'crew-dam', guard:'crew-guard-v2'},
  asia: {taan:'Asia/crew-taan-asia', plerng:'Asia/crew-plerng-asia', kan:'Asia/crew-kan-asia', boon:'Asia/crew-boon-asia', dam:'Asia/crew-dam-asia', guard:'Asia/crew-guard-asia-v2'},
  west: {taan:'West/crew-taan-west', plerng:'West/crew-plerng-west', kan:'West/crew-kan-west', boon:'West/crew-boon-west-f', dam:'West/crew-dam-west', guard:'z3-events/guard-vanhelsing-west', nira:'West/crew-nira-west'},
};

test('FA2e: foeIsControlled - hypno (Signal), controlled (no green look) and crewK (fights saved before the flag) all count; a plain foe does not', () => {
  assert.equal(foeIsControlled({hypno:true}), true);
  assert.equal(foeIsControlled({controlled:true}), true);
  assert.equal(foeIsControlled({crewK:'dam'}), true, 'a fight saved in the middle of wave 4 has no `controlled` flag yet');
  assert.equal(foeIsControlled({sp:'mob-pret', boss:true}), false);
  assert.equal(foeIsControlled(null), false);
});

test('FA2e: controlled teammates use their own poses except for the intact Guan Yu thrust, with a real file behind each record', () => {
  for (const [zone, list] of Object.entries(STANDING)) for (const [id, stem] of Object.entries(list)) {
    const src = `img/${stem}.webp`, keys = foeCombatKeys(src, zone, true);
    assert.equal(keys[0], `crew:${zone}:${id}`, `${zone}/${id} -> ${keys}`);
    for (const mode of ['attack', 'hurt', 'ko']) {
      const pick = resolveFoePose(sprites, keys, [mode]);
      const thrust = keys[0] === 'crew:asia:guard' && mode === 'attack';
      assert.equal(pick?.key, thrust ? 'foe:boss-guanyu-asia' : keys[0], `${zone}/${id} ${mode}`);
      assert.ok(existsSync(join(root, pick.rec.src.split('?')[0])), `${zone}/${id} ${mode}: ${pick.rec.src}`);
    }
    assert.notEqual(foeCombatKeys(src, zone, false)[0], keys[0], `${zone}/${id}: an ordinary (not controlled) foe is untouched`);
  }
});

test('FA2e: the ko record is the `crew:<zone>:<id>:ko` one (not the old foe:crew-...:ko)', () => {
  for (const [zone, list] of Object.entries(STANDING)) for (const id of Object.keys(list)) {
    const pick = resolveFoePose(sprites, foeCombatKeys(`img/${list[id]}.webp`, zone, true), ['ko']);
    assert.ok(sprites[`crew:${zone}:${id}:ko`]?.modes?.ko, `${zone}/${id}`);
    assert.equal(pick.rec, sprites[`crew:${zone}:${id}:ko`]);
    assert.ok(!sprites[`foe:crew-${id}:ko`], 'no foe:crew-...:ko record exists to fall back on');
  }
});

test('FA2e: facing - crew actions face left on the enemy side, including the borrowed thrust', () => {
  for (const [zone, list] of Object.entries(STANDING)) for (const id of Object.keys(list)) {
    const keys = foeCombatKeys(`img/${list[id]}.webp`, zone, true);
    for (const mode of ['attack', 'hurt', 'ko']) {
      const pick = resolveFoePose(sprites, keys, [mode]);
      assert.equal(foePoseFace(pick, foeAtlasFace), pick.key === 'foe:boss-guanyu-asia' ? 1 : -1, `${zone}/${id} ${mode}`);
    }
  }
  assert.equal(foeAtlasFace('crew:asia:taan', 'idle'), 1, 'the Eastern idle pictures are drawn facing left = toward our team');
  assert.equal(foeAtlasFace('crew:west:taan', 'idle'), -1);
});

test('FA2e: Nira - an attack and a hurt record come from her own v2 combat sheet, added in memory (the manifest is not changed), idle loops the first row', () => {
  const raw = JSON.parse(readFileSync(join(root, 'img/combat-animation-v1/manifest.json'), 'utf8')).sprites;
  assert.equal(raw['crew:west:nira'], undefined, 'the manifest itself has no Nira attack');
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    const rec = sprites[`crew:${zone}:nira`];
    assert.equal(rec.src, niraCombatSheet(zone));
    assert.ok(existsSync(join(root, rec.src)));
    assert.deepEqual([rec.frameWidth, rec.frameHeight, rec.cols, rec.rows], [320, 320, 4, 4]);
    assert.deepEqual(rec.modes.attack.frames, [4, 5, 6, 7]);
    assert.deepEqual(rec.modes.hurt.frames, [8, 9, 10, 11]);
    assert.deepEqual(rec.modes.idle, { frames:[0,1,2,3], durations:[150,150,150,150], loop:true });
    assert.equal(foeAtlasFace(`crew:${zone}:nira`, 'idle'), -1);
    assert.ok(sprites[`crew:${zone}:nira:ko`]?.modes?.ko, 'her drawn KO is already there');
  }
  const keys = foeCombatKeys('img/West/crew-nira-west.webp', 'west', true);
  assert.equal(resolveFoePose(sprites, keys, foeModeChain({attacking:true})).mode, 'attack');
  assert.equal(resolveFoePose(sprites, keys, foeModeChain({struck:true})).mode, 'hurt');
  assert.equal(resolveFoePose(sprites, keys, foeModeChain({})).mode, 'idle');
  const copy = {'crew:west:nira': {mine: true}};
  assert.equal(withNiraFoePoses(copy)['crew:west:nira'].mine, true, 'a record the manifest has is never replaced');
  assert.equal(withNiraFoePoses(null), null);
});

test('FA2e: bossSpriteKey still ignores the same files when the foe is not controlled, and still never touches the Signal boss key', () => {
  assert.equal(bossSpriteKey('img/West/crew-nira-west.webp', 'west'), null);
  assert.equal(bossSpriteKey('img/West/crew-nira-west.webp', 'west', true), 'crew:west:nira');
  assert.equal(bossSpriteKey('img/crew-nira.webp', 'th', true), 'crew:th:nira');
  assert.deepEqual(foeCombatKeys('img/story-sig/boss-frontier-th-signal-idle.webp', 'th', true), ['foe:boss-frontier-th-signal-idle'], 'FA15 owns this key');
});

test('FA2e route: west wave 4 (Poena, Noir, Nira, Cerberus) - controlled, crew keys, but NO `hypno` (no green scan lines, same look and story as before)', () => {
  const g = createGame(); g.zone = 'west';
  const ev = ZONE_EVENTS.west.find(e => e.k === 'westVampireBreach'), foes = g.zoneEventFoes(ev, 4);
  assert.deepEqual(foes.map(f => f.crewK), ['taan', 'dam', 'nira', 'cerberus']);
  for (const f of foes) { assert.equal(foeIsControlled(f), true, f.sp); assert.equal(!!f.hypno, false, 'the look must not change'); assert.equal(f.controlled, true); }
  const stem = {taan:'crew:west:taan', dam:'crew:west:dam', nira:'crew:west:nira'};
  for (const f of foes.filter(f => stem[f.crewK])) {
    const keys = foeCombatKeys(`img/West/${f.sp}.webp`, 'west', foeIsControlled(f));
    assert.equal(keys[0], stem[f.crewK]);
    for (const mode of ['attack', 'hurt', 'ko']) assert.ok(resolveFoePose(sprites, keys, [mode]), `${f.sp} ${mode}`);
  }
  const cerberus = foes.find(f => f.crewK === 'cerberus');
  assert.deepEqual(foeCombatKeys('img/West/boss-cerberus-west.webp', 'west', foeIsControlled(cerberus)), ['foe:boss-cerberus-west'], 'Cerberus keeps his own foe atlas');
  assert.equal(foes.length, 4);
});

test('FA2e route: the Signal events (th / asia / west) - the five controlled reapers pick their crew atlas in the zone they fight in, the look flag (hypno) is unchanged', () => {
  const g = createGame();
  for (const [zone, key] of [['th', 'signalTh'], ['asia', 'signalAsia'], ['west', 'signalWest']]) {
    g.zone = zone;
    const ev = ZONE_EVENTS[zone].find(e => e.k === key), foes = g.zoneEventFoes(ev, 1);
    assert.deepEqual(foes.map(f => f.sp), ['crew-taan', 'crew-plerng', 'crew-kan', 'crew-boon', 'crew-dam']);
    foes.forEach((f, i) => {
      assert.equal(f.hypno, true); assert.equal(foeIsControlled(f), true);
      const id = ['taan', 'plerng', 'kan', 'boon', 'dam'][i];
      assert.equal(foeCombatKeys(`img/${Object.values(STANDING[zone])[i]}.webp`, zone, foeIsControlled(f))[0], `crew:${zone}:${id}`);
    });
  }
});

test('FA2e route: the gate guard of the return trip (hypno) keeps crew:<zone>:guard; Zone 2 guard TEST is a duel, not a spell, and stays as it was', () => {
  const g = createGame();
  for (const zone of ['th', 'asia', 'west']) {
    g.zone = zone;
    const ev = ZONE_EVENTS[zone].find(e => e.returnGuard), guard = g.zoneEventFoes(ev, 1).find(f => f.sp === 'crew-guard');
    assert.equal(foeIsControlled(guard), true, zone);
    assert.equal(foeCombatKeys(`img/${STANDING[zone].guard}.webp`, zone, true)[0], `crew:${zone}:guard`);
  }
  g.zone = 'asia';
  const test_ = g.zoneEventFoes(ZONE_EVENTS.asia.find(e => e.k === 'asiaGuardTest'), 1)[0];
  assert.equal(foeIsControlled(test_), false, 'the story says "he is no enemy" - not a controlled fight (see the note: one-line switch if the owner wants his crew poses there)');
});

test('FA2e: ui.js asks "controlled?" from foeIsControlled / data-controlled and keeps the green look on `hypno` only', () => {
  assert.match(ui, /class="fig foe\$\{f\.hypno \? ' signal-controlled' : ''\}/);
  assert.match(ui, /class="fig foe\$\{hp\?\.foes\?\.\[0\]\?\.hypno \? ' signal-controlled' : ''\}/);
  assert.equal((ui.match(/data-controlled="1"/g) || []).length, 2, 'both the group and the single-foe figure carry it');
  assert.equal((ui.match(/classList\.contains\('signal-controlled'\)/g) || []).length, 0, 'no pose lookup reads the look class any more');
  assert.equal((ui.match(/dataset\.controlled\s*===\s*'1'/g) || []).length, 2, 'the arena paint and the move lookup');
  assert.equal((ui.match(/foeIsControlled\(/g) || []).length >= 6, true);
});

test('FA2e: facing - the two gate guards whose idle atlas did not match their standing picture on the enemy side; our side and every other crew idle are unchanged', () => {
  assert.deepEqual({...FOE_SIDE_CREW_IDLE_FACE}, {'crew:west:guard': 1});
  assert.equal(foeAtlasFace('crew:asia:guard', 'idle'), 1);
  assert.equal(foeAtlasFace('crew:west:guard', 'idle'), 1);
  assert.equal(foeAtlasFace('crew:th:guard', 'idle'), -1, 'unchanged');
  for (const k of ['crew:asia:guard', 'crew:west:guard']) assert.equal(foeAtlasFace(k, 'attack'), -1, 'attack / hurt / ko stay mirrored');
  assert.equal(teamAtlasFace('crew:asia:guard', 'idle'), -1, 'our side: unchanged (listed as drawn facing left)');
  assert.equal(teamAtlasFace('crew:west:guard', 'idle'), 1, 'our side: unchanged');
});
