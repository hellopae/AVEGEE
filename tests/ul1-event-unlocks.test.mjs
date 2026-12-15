import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { STATIONS, ZONE_EVENTS } from '../src/data.js';
import { setLang } from '../src/i18n.js';
import { drawTownGround } from '../src/town-map.js';
import { BUILD_PLAN, buildLockLabel, waitingBuildEvent } from '../src/unlocks.js';
import { NOTICES } from '../src/z1-events.js';

globalThis.Image ??= class {};
globalThis.document ??= { documentElement:{} };

const eventGates = { dab:'prisonBreak', sawan:'devaTest', ngiw:'frontierBreach', lan:'frontierBreach' };
const keys = [...Object.keys(eventGates), 'lokan'];
const game = () => {
  const g = createGame();
  g.save = () => true;
  g.zoneEvents.th = {};
  return g;
};
const buildNotices = g => g.notices.filter(id => id.startsWith('build-open-'));
const reload = g => {
  const loaded = game();
  assert.equal(loaded.restore(JSON.parse(JSON.stringify(g.snapshot()))), true);
  return loaded;
};
const unlockLogs = g => g.logs.filter(row => row.text.startsWith('🔓 ปลดล็อก'));

test('UL1: Zone 1 event gates and the verdict gate all open at rank 1', () => {
  const g = game();
  assert.equal(g.level, 1);
  for (const k of ['krata', 'tea']) assert.equal(g.buildLocked(k), false, k);
  for (const k of keys) assert.equal(g.buildLocked(k), true, k);
  for (const [k, event] of Object.entries(eventGates)) {
    assert.equal(BUILD_PLAN.find(p => p.k === k).ev, event);
    g.zoneEvents.th[event] = 'active';
    assert.equal(g.buildLocked(k), true, k);
    assert.equal(waitingBuildEvent(g, k).k, event);
    g.zoneEvents.th[event] = 'cleared';
    assert.equal(g.buildLocked(k), false, k);
    assert.equal(waitingBuildEvent(g, k), undefined);
  }
  assert.equal(BUILD_PLAN.find(p => p.k === 'lokan').cases, 11);
  g.zoneCases.th = 10;
  assert.equal(g.buildLocked('lokan'), true);
  g.zoneCases.th++;
  assert.equal(g.buildLocked('lokan'), false);
});

test('UL1: both languages use event titles and the current Zone 1 verdict count', () => {
  const g = game();
  g.zoneCases = { th:10, asia:30 };
  const drawn = [];
  const ctx = new Proxy({
    fillText: text => drawn.push(text),
    measureText: text => ({ width:text.length * 8 }),
    createLinearGradient: () => ({ addColorStop() {} }),
  }, { get: (target, key) => target[key] ?? (() => {}) });
  try {
    for (const lang of ['th', 'en']) {
      setLang(lang);
      drawn.length = 0;
      drawTownGround(ctx, g, 0);
      for (const k of keys) assert.ok(!drawn.includes(buildLockLabel(g, k)), k);
      for (const [k, event] of Object.entries(eventGates)) {
        const title = ZONE_EVENTS.th.find(e => e.k === event).title[lang];
        assert.equal(buildLockLabel(g, k), lang === 'th' ? `เปิดหลังเหตุการณ์ "${title}"` : `Opens after "${title}"`);
      }
      assert.equal(buildLockLabel(g, 'lokan'), lang === 'th'
        ? 'เปิดเมื่อตัดสินครบ 11 คดีในโซนแรก (10/11)'
        : 'Opens after 11 verdicts in the first zone (10/11)');
    }
  } finally {
    setLang('th');
  }
});

test('UL1: the eleventh verdict queues Lokantara once and survives save and acknowledgement', () => {
  const g = game();
  g.zoneCases.th = 9;
  g.zoneCases.asia = 25;
  const verdict = { score:70, tham:70, ked:70, karma:0, short:0, over:0 };
  g.applyVerdict({ ...verdict }, { id:10 });
  assert.equal(g.zoneCases.th, 10);
  assert.equal(g.buildLocked('lokan'), true);
  assert.deepEqual(buildNotices(g), []);
  g.applyVerdict({ ...verdict }, { id:11 });
  assert.equal(g.zoneCases.th, 11);
  assert.equal(g.buildLocked('lokan'), false);
  assert.deepEqual(buildNotices(g), ['build-open-lokan']);

  const loaded = reload(g);
  assert.deepEqual(buildNotices(loaded), ['build-open-lokan']);
  loaded.ackNotice('build-open-lokan');
  loaded.applyVerdict({ ...verdict }, { id:12 });
  assert.deepEqual(buildNotices(reload(loaded)), []);
  const notice = NOTICES['build-open-lokan'];
  assert.equal(notice.text, 'ตอนนี้สร้างโลกันตนรกได้แล้ว เดินไปที่ป้ายก่อสร้างบนแผนที่แล้วกดสร้างได้เลย');
  assert.equal(notice.en.text, 'You can build Lokantara Hell now. Walk to its building spot on the map and press build.');
});

function defeatWave(g) {
  for (const foe of g.battle.foes) {
    foe.hp = 1;
    foe.atk = [0, 0];
  }
  for (const foe of g.battle.foes) {
    assert.equal(g.selectFoe(foe.id), true);
    assert.equal(g.battleAct('atk'), true);
  }
}

function winPrisonBreak(g) {
  g.zoneEvents.th.prisonBreak = 'pending';
  assert.ok(g.startPrisonBreak());
  defeatWave(g);
  assert.equal(g.battle.over, 'win');
  assert.equal(g.zoneEvents.th.prisonBreak, 'cleared');
}

test('UL1: deva and frontier victories queue their stations at the clear, including the unbuilt canteen', () => {
  const g = game();
  g.zoneCases.th = 9;
  g.zoneEvents.th = { prisonBreak:'cleared', devaTest:'pending' };
  assert.ok(g.startDevaTest());
  assert.deepEqual(buildNotices(g), []);
  defeatWave(g);
  assert.equal(g.level, 1);
  assert.equal(g.zoneEvents.th.devaTest, 'cleared');
  assert.deepEqual(buildNotices(g), ['build-open-sawan']);
  g.endBattle();
  g.ackNotice('build-open-sawan');

  assert.ok(g.startFrontierBreach());
  for (let wave = 1; wave <= 3; wave++) {
    defeatWave(g);
    assert.deepEqual(buildNotices(g), []);
    assert.equal(g.advanceFrontierBreachWave(), true);
  }
  defeatWave(g);
  assert.equal(g.battle.breachFinale, 'ready');
  assert.deepEqual(buildNotices(g), []);
  assert.equal(g.completeBattleInterlude(), true);
  assert.equal(g.breachFinaleStrike(), true);
  assert.equal(g.zoneEvents.th.frontierBreach, 'cleared');
  assert.deepEqual(buildNotices(g), ['build-open-ngiw', 'build-open-lan', 'build-open-canteen']);
  assert.equal(NOTICES['build-open-canteen'].title, 'สร้างโรงอาหารได้แล้ว');
  assert.equal(g.has('canteen'), false);
  assert.equal(g.buildLocked('canteen'), false);
  g.endBattle();
  assert.equal(g.pendingReward.background, null);
  assert.equal(reload(g).has('canteen'), false);
});

test('UL1: winning the event and reaching its fallback rank in the same fight queues and logs one unlock', () => {
  const g = game();
  g.exp = 80;
  winPrisonBreak(g);
  assert.equal(g.level, 2);
  assert.deepEqual(buildNotices(g), ['build-open-dab']);
  assert.equal(unlockLogs(g).length, 1);
  assert.doesNotMatch(unlockLogs(g)[0].text, /ขั้น/);
});

test('UL1: a fallback rank can open a station first and the later event stays quiet', () => {
  const g = game();
  g.exp = 119;
  g.gainExp(1, 'test');
  assert.equal(g.zoneEvents.th.prisonBreak, undefined);
  assert.equal(g.buildLocked('dab'), false);
  assert.deepEqual(buildNotices(g), ['build-open-dab']);
  g.ackNotice('build-open-dab');
  winPrisonBreak(g);
  assert.deepEqual(buildNotices(g), []);
  assert.equal(unlockLogs(g).length, 1);
  assert.equal(g.storySeen['notice:build-open-dab'], true);
});

test('UL1: either boss flag or the old rank works, and built stations stay usable', () => {
  for (const fallback of [
    g => { g.level = 5; },
    g => { g.bossCleared.th = true; g.zone = 'asia'; },
    g => { g.zoneEvents.th.thBorderBoss = 'cleared'; },
  ]) {
    const g = game();
    fallback(g);
    for (const k of keys) assert.equal(g.buildLocked(k), false, k);
    assert.equal(g.buildLocked('krajok'), true);
  }
  const g = game();
  g.stations.push(...keys.map(k => ({ def:STATIONS.find(s => s.k === k) })));
  for (const k of keys) assert.equal(g.buildLocked(k), false, k);
});

test('UL1: older saves with existing unlocks stay quiet through later rank-ups', () => {
  for (const g of [
    Object.assign(game(), { level:5 }),
    Object.assign(game(), {
      zoneEvents:{ th:{ prisonBreak:'cleared', devaTest:'cleared', frontierBreach:'cleared' } },
      zoneCases:{ th:11 },
    }),
    Object.assign(game(), { bossCleared:{ th:true } }),
  ]) {
    const loaded = reload(g);
    for (const k of keys) assert.equal(loaded.buildLocked(k), false, k);
    assert.deepEqual(buildNotices(loaded), []);
    loaded.gainExp(1000, 'test');
    assert.deepEqual(buildNotices(loaded), []);
    assert.deepEqual(unlockLogs(loaded), []);
  }
});

test('UL1: the tower still needs the lamp, and the canteen keeps both existing routes', () => {
  const g = game();
  assert.equal(g.buildLocked('krajok'), true);
  assert.equal(g.buildLocked('canteen'), true);
  g.zoneEvents.th.frontierBreach = 'cleared';
  assert.equal(g.buildLocked('canteen'), false);
  delete g.zoneEvents.th.frontierBreach;
  g.bossCleared.th = true;
  assert.equal(g.buildLocked('canteen'), false);
  assert.equal(g.buildLocked('krajok'), true);
  assert.equal(g.giveLamp(), true);
  assert.equal(g.buildLocked('krajok'), false);
  assert.deepEqual(buildNotices(g), []);
});
