// T4 step 4 - the Mirror Tower refills the three treasures and (temporarily) upgrades the lamp; Kan explains the lamp once (R2 A 2.1 / 2.4 / 2.5).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { storyOf } from '../src/story.js';
import * as L from '../src/lamp.js';
import { STATIONS } from '../src/data.js';
import { mirrorSolution } from '../src/mirror-charge.js';
import { lt } from '../src/lamp-text.js';
globalThis.document = { documentElement:{} };
globalThis.Image = class { set src(value) {} };

test('g.rechargeMagic: refills only what is spent, free, saves; "all" does the three', () => {
  const g = createGame(); g.giveLamp(); g.powerLocked = () => false;
  const p = g.powerOf('mirror'); p.ammo = 0; L.spendSummon(g, 'hanuman');
  assert.deepEqual(g.rechargeMagic('clock'), [], 'no clock yet - nothing happens (text: "ยังไม่ได้รับนาฬิกาวิเศษ")');
  const coin = g.coin;
  assert.deepEqual(g.rechargeMagic('all'), ['mirror', 'lamp']); assert.equal(g.coin, coin, 'free');
  assert.equal(p.ammo, p.max); assert.equal(L.summonUsesLeft(g, 'hanuman'), 1);
  assert.deepEqual(g.rechargeMagic('all'), [], 'already full');
});

test('g.upgradeLampDev: zone 1 tower confirms level 1, zone 2/3/4 lift it to 2/3/4, each tower once, never without the lamp', () => {
  const g = createGame();
  assert.equal(g.upgradeLampDev('th'), 'noLamp');
  g.giveLamp();
  assert.equal(g.upgradeLampDev('th'), ''); assert.equal(L.lampSlotCount(g), 1); assert.equal(g.upgradeLampDev('th'), 'already');
  for (const [z, n] of [['asia', 2], ['west', 3], ['cyberhell', 4]]) { assert.equal(g.upgradeLampDev(z), ''); assert.equal(L.lampSlotCount(g), n, z); }
});

test('the legacy dev upgrade respects its flag and the tower uses earned upgrades', async () => {
  const { readFileSync } = await import('node:fs');
  const lampUrl = new URL('../src/lamp.js', import.meta.url);
  const lamp = readFileSync(lampUrl, 'utf8');
  const disabled = lamp.replace(/(const LAMP_DEV_UPGRADE_BUTTON = )true/, '$1false')
    .replace(/(from ')\.\/([^']+)'/g, (_, prefix, path) => `${prefix}${new URL(path, lampUrl)}'`);
  const off = await import(`data:text/javascript,${encodeURIComponent(disabled)}`);
  const g = createGame(); g.giveLamp();
  const before = structuredClone(g.magic.lamp);
  assert.equal(off.devUpgradeLamp(g, 'asia'), 'off');
  assert.deepEqual(g.magic.lamp, before);
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.doesNotMatch(ui, /data-lamp-dev-upgrade|\.upgradeLampDev\(/);
  assert.match(ui, /k==='krajok'\?LAMP\.lampSlotCount\(g\):drillRank\(g,k\)/);
});

test('z1-kan-lamp: Kan\'s lecture is the revised three lines, one page, and plays once', () => {
  const s = storyOf('z1-kan-lamp'); assert.equal(s.pages.length, 1);
  assert.deepEqual(s.pages[0].line.split('\n'), [
    'บรรยาย: กานต์มองของวิเศษในมือยามาอยู่ครู่หนึ่ง',
    'กานต์: "หอส่องกรรมรับแสงมาจากสวรรค์มาเติมพลังให้ได้ครับ ไม่ใช่แค่กระจกวิเศษ ตะเกียงก็เติมได้ นาฬิกาก็เติมได้ถ้าท่านมี ถ้าไฟริบเมื่อไหร่ กลับมาที่นี่"',
    'นิรา: "ดิฉันจดไว้แล้วค่ะ ท่านคะ ไฟดับกลางศึกไม่ใช่ความผิดของใคร แต่ของวิเศษที่ไม่ได้เติมเป็นความผิดของคนถือ"',
  ]);
  const g = createGame(); g.queueStory('z1-kan-lamp'); g.completeStory(); g.queueStory('z1-kan-lamp');
  assert.deepEqual(g.storyQueue, [], 'seen once, never queued again');
});

test('tower texts: TH + EN exactly as Rae wrote them', () => {
  assert.equal(lt('tower.doneOne', { item:'กระจกวิเศษ' }, 'th'), 'กระจกวิเศษ พลังเต็มแล้ว');
  assert.equal(lt('tower.doneAll', null, 'en'), 'All treasures are fully charged.');
  assert.equal(lt('tower.upDone', { n:3 }, 'en'), 'The Lamp burns brighter · it now holds 3 helpers.');
  assert.equal(lt('tower.noItem', { item:'นาฬิกาวิเศษ' }, 'th'), 'ยังไม่ได้รับนาฬิกาวิเศษ');
});

test('g.placeHelper (the bag tab): only unlocked helpers, only inside the lamp level, one slot each, can be emptied', () => {
  const g = createGame(); g.giveLamp(); g.unlockHelper('kumanthong');
  assert.equal(g.placeHelper(1, 'kumanthong'), false, 'slot 2 is locked at level 1');
  assert.equal(g.placeHelper(0, 'thor'), false, 'not met');
  g.upgradeLampDev('asia');
  assert.equal(g.placeHelper(1, 'kumanthong'), true); assert.deepEqual(g.magic.lamp.slots.slice(0, 2), ['hanuman', 'kumanthong']);
  assert.equal(g.placeHelper(0, 'kumanthong'), true); assert.deepEqual(g.magic.lamp.slots.slice(0, 2), ['kumanthong', 'hanuman'], 'moving him swaps, never two copies');
  assert.equal(g.placeHelper(0, null), true); assert.deepEqual(L.slottedSummoners(g), ['hanuman']);
  assert.equal(L.lampSlotCount(g), 2);
});

test('M1: an aligned beam recharges only the placed treasure at a built tower', () => {
  const g = createGame(); g.giveLamp(); g.powerLocked = () => false;
  const p = g.powerOf('mirror'); p.ammo = 0; L.spendSummon(g, 'hanuman');
  const st = { def:STATIONS.find(row => row.k === 'krajok'), build:1 };
  g.stations.push(st);
  const aligned = mirrorSolution();
  assert.equal(g.chargeTowerTreasure('lamp', aligned), false);
  st.build = 0;
  assert.equal(g.chargeTowerTreasure('lamp', aligned + 20), false);
  assert.equal(g.chargeTowerTreasure('all', aligned), false);
  assert.equal(g.chargeTowerTreasure('lamp', aligned), true);
  assert.equal(g.chargeTowerTreasure('lamp', aligned), false);
  assert.equal(L.summonUsesLeft(g, 'hanuman'), L.SUMMON_USES);
  assert.equal(p.ammo, 0);
  assert.equal(g.chargeTowerTreasure('mirror', aligned), true);
  assert.equal(p.ammo, p.max);
});
