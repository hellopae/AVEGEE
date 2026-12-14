import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { foeAtlasFace, foeNeedsMirror, foeCutsceneNeedsMirror, teamPoseKey, teamAtlasFace } from '../src/battle-facing.js';
import { foeUnits } from '../src/battle-foe-size.js';
import { warmSpriteBox } from '../src/battle-scale.js';
import { battleRasterScale } from '../src/yama-sword.js';
import { COL, COL_EVENTS } from '../src/z4b-colosseum.js';
import { poseRecord } from '../src/combat-sprites.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const sprites = JSON.parse(read('img/combat-animation-v1/manifest.json')).sprites;
const ui = read('src/ui.js');

test('Battle keeps the defend hint and does not assign Yama a crew wind-up', () => {
  assert.doesNotMatch(ui + read('src/game.js') + read('src/lamp-text.js'),
    /ลงมือได้อีก|ตาของท่าน|เขาสวนกลับ|your turn|turns left|they counterattack/i);
  assert.match(ui, /phase === 'you' && fxNow\?\.key === 'defend' \? .*turnhint.*battle.defend.on/);
  assert.match(ui, /const usingAtk = act\?\.lunge === 'you' && fx\?\.side === 'foe' && !fx.crew/);
});

test('Bout 7 uses the same move name in the announcement and skill in both languages', () => {
  const skill = COL_EVENTS.find(e => e.colBout === 7).foe.skills[0];
  assert.deepEqual(skill.name, {th:'ลำแสงพิฆาต', en:'Annihilation Beam'});
  for (const lang of ['th','en']) assert.ok(skill.useText[lang].includes(skill.name[lang]));
  assert.equal(skill.kind, 'groupHit');
});

test('Standing, attacking and flinching enemies face left, including Severin’s mixed sheet', () => {
  assert.ok(foeNeedsMirror('img/West/zone-boss-west.webp'));
  const key = 'boss:west:zone-boss';
  for (const [mode, faces] of Object.entries({idle:[-1,-1,-1], attack:[-1,1,1,1,1,1], hurt:[1,-1,1]})) {
    assert.deepEqual(sprites[key].modes[mode].frames.map(i => foeAtlasFace(key,mode,i)), faces);
  }
  for (let n = 1; n <= 10; n++) {
    assert.ok(foeNeedsMirror('img/z4-events/' + COL.sprite(n) + '.webp'));
    for (const mode of ['attack','hurt',COL_EVENTS[n-1].foe.skills[0].kind === 'groupHit' ? 'group' : 'heavy']) {
      const k = 'foe:' + COL.sprite(n);
      for (const i of poseRecord(sprites,k,mode).modes[mode].frames) assert.equal(foeAtlasFace(k,mode,i),1);
    }
    assert.equal(foeCutsceneNeedsMirror(COL.card(n) + '?v=1'), n !== 6);
  }
  assert.equal(foeCutsceneNeedsMirror('img/summon/cut-thor-hammer-rules.webp'), false);
  assert.match(read('index.html'), /\.enemy-facing\.mirror-art > img\{scale:-1 1\}/);
});

test('The four featured colosseum bosses use zone-boss scale and C-8 is the tallest', () => {
  const units = n => foeUnits('img/z4-events/' + COL.sprite(n) + '.webp');
  for (const n of [4,9,10]) {
    assert.ok(units(n) >= foeUnits('img/Asia/zone-boss-asia.webp'));
    assert.ok(units(n) < units(8));
  }
  assert.equal(units(7),1);
});

test('Guan Yu uses a complete mirrored thrust at native aspect with unchanged timing', () => {
  const key = 'crew:asia:guard', attack = teamPoseKey(key,'attack');
  const r = poseRecord(sprites,attack,'attack');
  assert.equal(r.src,'img/foe-combat-v1/boss-guanyu-asia/attack.webp');
  assert.equal(r.frameWidth / r.frameHeight, 640 / 512);
  assert.deepEqual(r.modes.attack.durations,sprites[key].modes.attack.durations);
  assert.equal(teamAtlasFace(attack,'attack'),-1);
  for (const mode of ['idle','hurt','ko']) assert.equal(teamPoseKey(key,mode),key);
});

test('Small battle canvases retain detail without multiplying large high-DPI overlays', () => {
  assert.equal(battleRasterScale(64,1),5);
  assert.equal(battleRasterScale(180,3),3);
});

test('A cached alpha box must not allow a replacement image to be measured before load', async () => {
  const src = 'test://replacement.webp';
  const img = {src, naturalWidth:32, complete:true};
  await warmSpriteBox(img);
  let loaded, ready = false;
  const fresh = {src, naturalWidth:0, complete:false, addEventListener(name, fn) { if (name === 'load') loaded = fn; }};
  const done = warmSpriteBox(fresh).then(() => { ready = true; });
  await Promise.resolve();
  assert.equal(ready, false);
  fresh.naturalWidth = 32;
  loaded();
  await done;
  assert.equal(ready, true);
});
