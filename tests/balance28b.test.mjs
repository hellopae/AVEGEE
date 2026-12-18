import { ENCOUNTER_BALANCE } from '../src/encounter-balance.js';
// ชุด 28B คุณเป้ 2 ต.ค. 2569 — ศัตรูเก่งขึ้นตามโซน · บอสอึดขึ้น · น้ำมนต์เติม MP · สรุปรางวัลหลังชนะ
import test from 'node:test';
import assert from 'node:assert/strict';
import { merchantStock } from '../src/progression.js';
import { createGame } from '../src/game.js';
import { win } from './final-event-helpers.mjs';
import { BATTLE, BOSS_BALANCE, FOE_SCALE, ITEMS, LEVELS, MERCHANT, MOB, ZONE_EVENTS, ZONE_BOSS_AT, scaleFoeAtk, scaleFoeHp } from '../src/data.js';
import {FOE_TURN_FIT,FOE_HP_FIT} from '../src/foe-turn-fit.js';delete FOE_TURN_FIT.cyberBreach;delete FOE_HP_FIT.cyberBreach;   // T1b: the legacy benchmark is the pre-turn-rule fight, without the re-fitted per-size correction of the live one
import {TURN_RULE} from '../src/battle-turns.js';TURN_RULE.ratio=0;   // F3: legacy benchmark numbers belong to the old one-turn-each order (the live fights are measured in the F3 report)

globalThis.Image ??= class {};

// ---------------------------------------------------------------- ค่าเดิมก่อน 28B (f075d79) — ใช้เทียบ "ก่อน/หลัง"
const BEFORE = {
  boss: { // ชื่อ → HP เดิม
    'th breach boss': 90, 'th deva': 100, 'th border boss': 155,
    'asia deva': 130, 'asia rage boss': 125, 'west vampire': 150, 'west deva': 165,
    'cyber guard (x2 each)': 105, 'cyber general': 180,
    'final: father': 145, 'final: asia head': 160, 'final: west head': 175, 'final: cyber head': 190, 'final: cyber inspector': 220,
  },
};

const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
function withSeed(seed, fn) {
  const real = Math.random;
  Math.random = seeded(seed);
  try { return fn(); } finally { Math.random = real; }
}

// ---------------------------------------------------------------- 1. ตัวคูณอยู่ที่เดียว และเรียงโซน 2 < 3 < 4
test('FOE_SCALE: โซน 1 = ค่าเดิม · โซน 2 < 3 < 4 ทั้ง HP และ ATK ของศัตรูทั่วไป (ชุด 28E: อีเวนต์คูณ HP แล้ว)', () => {
  const Z = ['th', 'asia', 'west', 'cyberhell'];
  for (const kind of ['roam', 'event']) {
    assert.equal(FOE_SCALE[kind].th.atk, 1, `${kind} th atk`);
    assert.equal(FOE_SCALE[kind].th.hp, 1, `${kind} th hp`);
    for (let i = 1; i < Z.length; i++) assert.ok(FOE_SCALE[kind][Z[i]].hp > FOE_SCALE[kind][Z[i - 1]].hp, `${kind} hp ${Z[i]}`);
    for (let i = 1; i < Z.length; i++)
      assert.ok(FOE_SCALE[kind][Z[i]].atk > FOE_SCALE[kind][Z[i - 1]].atk, `${kind} atk ${Z[i]}`);
  }
  assert.equal(FOE_SCALE.roam.th.hp, 1);
  for (let i = 1; i < Z.length; i++) assert.ok(FOE_SCALE.roam[Z[i]].hp > FOE_SCALE.roam[Z[i - 1]].hp, `roam hp ${Z[i]}`);
  // ค่า HP ของอีเวนต์ตั้งโดยอิงอัตราชนะจำลองด้านล่าง (28E) — เปลี่ยนเมื่อไหร่ต้องดูผลจำลองด้วย
  assert.equal(scaleFoeHp('th', 60, 'event'), 60);
  for (let i = 1; i < Z.length; i++) assert.ok(scaleFoeHp(Z[i], 60, 'event') > scaleFoeHp(Z[i - 1], 60, 'event'), `event hp ${Z[i]}`);
  assert.equal(FOE_SCALE.boss.hp > 1, true);
  assert.deepEqual(scaleFoeAtk('cyberhell', [10, 16], 'boss'), [10, 16], 'ATK บอสคงเดิม');
});

test('ศัตรูที่สร้างจริงใช้ตัวคูณโซน: ผีบนแผนที่ · ชายแดน · วิญญาณขัดขืน โซน 2 < 3 < 4', () => {
  const mob = z => { const g = createGame(); g.zone = z; g.mobs.push({ id:1, kind:0 }); const b = g.startMobBattle(0); return b.foes[0]; };
  const soul = z => { const g = createGame(); g.zone = z; const b = g.startBattle({ id:9, who:'x', deserved:4, resist:true }); return b.foes[0]; };
  const front = z => { const g = createGame(); g.zone = z; g.setFrontierTeam('taan'); const b = g.startFrontierBattle({ kindIdx:0, id:1, level:3 }); return b.foes[0]; };
  for (const [name, f] of [['mob', mob], ['soul', soul], ['frontier', front]]) {
    const r = ['th', 'asia', 'west', 'cyberhell'].map(f);
    for (let i = 1; i < r.length; i++) {
      assert.ok(r[i].hp > r[i - 1].hp, `${name} hp โซน ${i + 1}`);
      assert.ok(r[i].atk[1] > r[i - 1].atk[1], `${name} atk โซน ${i + 1}`);
    }
  }
  // โซน 1 เท่าเดิมเป๊ะ
  assert.equal(mob('th').hp, MOB.fightHp);
  assert.deepEqual(mob('th').atk, MOB.fightAtk);
  assert.deepEqual(soul('th').atk, BATTLE.foeAtk);
});

test('ฐานบอส/อีเวนต์คูณ HP ตามโซน แล้วใช้ตาราง BALANCE-2 ต่อครั้งเดียว', () => {
  const g = createGame();
  g.zone = 'cyberhell'; g.zoneCases.cyberhell = 15;
  g.zoneEvents.cyberhell = { cyberRescue:'cleared', cyberBreach:'cleared', signalClose:'cleared' };
  g.refreshZoneEvents();
  g.startZoneEvent('cyberFinal');
  const ev = ZONE_EVENTS.cyberhell.find(e => e.k === 'cyberFinal');
  const seen = [];
  for (let wave = 1; wave <= 9; wave++) {
    g.zoneEventFoes(ev,wave).forEach((f, i) => {
      const base = ev.waves[wave - 1][0].hp;
      if (f.boss) { assert.ok(f.maxHp > base, `${f.who} บอสต้องอึดขึ้น`); assert.equal(f.maxHp, scaleFoeHp('cyberhell', base, 'boss')); }
      else { assert.equal(f.maxHp, scaleFoeHp('cyberhell', base, 'event'), `${f.who} ศัตรูธรรมดา`); assert.ok(f.maxHp > base); }
      seen.push(f.boss);
    });
  }
  assert.equal(seen.filter(Boolean).length, 5, 'ศึกสุดท้ายมีบอส 5 ตัว');
  // บอสโซน (ชนะแล้วเปิดโซนถัดไป) และเทวดา/บอสชายแดน/พี่ใหญ่โซน 1
  for (const [zone, n] of [['asia', 1], ['west', 2]]) {
    const gg = createGame(); gg.zone = zone; gg.zoneCases[zone] = ZONE_BOSS_AT[zone] || 10;
    gg.zoneEvents[zone] = Object.fromEntries(ZONE_EVENTS[zone].map(e => [e.k, 'cleared']));
    const b = gg.startZoneBoss();
    const tuning=ENCOUNTER_BALANCE[`${zone}:boss`]?.[b.balance.partySize] || {hp:1,atk:1};
    assert.equal(b.foes[0].maxHp, Math.round(scaleFoeHp(zone, BOSS_BALANCE[zone].hp, 'boss') * tuning.hp * (tuning.bossHp ?? 1)));   // BATTLE-FX: bossHp/addsHp split
    assert.ok(scaleFoeHp(zone,BOSS_BALANCE[zone].hp,'boss') > 200+n*35, 'base boss scaling precedes team-specific balance');
    assert.equal(b.foes[1].maxHp, Math.round((48 + n * 8)*tuning.hp*(tuning.addsHp ?? 1)), 'BALANCE-2 scales the constructed wave once');
    assert.deepEqual(b.foes[1].atk, scaleFoeAtk(zone,[7+n,12+n],'event').map(v=>Math.max(1,Math.round(v*tuning.atk))), 'zone ATK then BALANCE-2 enemy multiplier');
  }
  const th = createGame();
  th.zoneCases.th = 10; th.zoneEvents.th = { prisonBreak:'cleared', devaTest:'cleared', frontierBreach:'cleared', thBorderBoss:'pending' };
  const thBattle=th.startZoneEvent('thBorderBoss');
  assert.equal(thBattle.foes[0].maxHp, Math.round(scaleFoeHp('th', BOSS_BALANCE.th.hp, 'boss') * (ENCOUNTER_BALANCE['th:boss']?.[thBattle.balance.partySize]?.hp || 1) * (ENCOUNTER_BALANCE['th:boss']?.[thBattle.balance.partySize]?.bossHp || 1)));
  assert.ok(scaleFoeHp('th', 155, 'boss') > 155);
  for (const [name, hp] of Object.entries(BEFORE.boss)) assert.ok(scaleFoeHp('th', hp, 'boss') > hp, name);
});

// ---------------------------------------------------------------- 2. ยังชนะได้ — จำลองผู้เล่นด้วยบอทกลยุทธ์เดียว (ลูกไฟตอนมี MP · ยมทูต/ตีธรรมดาตอนหมด · กินยาเมื่อเลือดต่ำ)
const ABIL = ['bigFire', 'flameCharge', 'windFan', 'rage', 'ice', 'hypno', 'valkyrieSpear', 'cooldownClock'];
// G4: zone 2+ sells Large medkit / Large holy water — the simulated player carries the SAME number of medkits
// (and the same 3 holy waters) as before, upgraded to Large (best supply). Thai zone has no Large items.
// See scripts/sim-g4.mjs for the sensitivity table (none / count / equal-coin).
function setup(zone, level, abilityCount, chests) {
  const g = createGame();
  g.saveSlot = null; // A seeded trial has no durable player save.
  g.level = level; const L = LEVELS[level - 1];
  g.hpMax = g.hp = L.hpMax; g.mpMax = g.mp = L.mpMax;
  ABIL.slice(0, abilityCount).forEach(k => { g.abilities[k] = true; });
  g.zone = zone; g.coin = 400;
  const large = zone !== 'th' ? 'Large' : '';
  g.inventory['health' + large] = chests; g.inventory['holyWater' + large] = 3;   // สมมติฐาน 28E: พกน้ำมนต์ 3 ขวด
  for (const k of ['taan', 'plerng']) if (!g.crew.some(c => c.k === k)) g.hire(k);
  for (const c of g.crew) if (!c.reader) { c.homeZone=zone; c.id=`${zone}:${c.k}`; }
  g.party.members = ['taan', 'plerng'];
  return g;
}
let turnNo = 0;
function botTurn(g) {
  const b = g.battle; turnNo++;
  // J1: simulate waiting for the active-time fire cooldown before the bot command.
  g.advanceBattleTime(b.skillRemainingMs?.fire || 0, true);
  const low = b.youHp <= b.youMax * 0.45;
  if (turnNo % 15 === 1) for (const c of g.crewHelpers()) c.helpReadyAt = 0;
  if (low && g.battleAct('crew:boon')) return true;
  for (const k of ['healthLarge', 'health']) if (low && (g.inventory[k] || 0) > 0) return g.battleAct(k);
  // ชุด 28E: MP หมด + มีน้ำมนต์ → ดื่ม (เสียเทิร์น) แล้วลูกไฟต่อ
  if (g.mp < BATTLE.mpCost.fire) for (const k of ['holyWaterLarge', 'holyWater']) if ((g.inventory[k] || 0) > 0 && g.battleAct(k)) return true;
  if (g.mp >= BATTLE.mpCost.fire) return g.battleAct('fire');
  for (const c of g.crewHelpers()) if (['taan', 'plerng', 'dam'].includes(c.k) && !g.crewHelpWhy(c) && g.battleAct('crew:' + c.k)) return true;
  return g.battleAct('atk');
}
/** จุดพักศึกสุดท้าย: ซื้อน้ำมนต์/หีบยาจากพ่อค้าด้วยเบี้ยกรรม 400 แล้วใช้ผ่าน useHolyWater/useBossMedicine จริง */
function rest(g) {
  g.coin = 400;
  const stock = merchantStock(g.zone), find = k => stock.find(s => s.k === k);
  const largeShelf = !!find('healthLarge');
  for (let i = 0; i < 12; i++) {
    const mpGap = g.mpMax - g.mp, hpGap = g.battle.youMax - g.battle.youHp;
    // ขนาดใหญ่ (โซน 2+) เมื่อช่องว่างเกิน 65% ของหลอด · นอกนั้นขนาดปกติ
    if (largeShelf && mpGap >= g.mpMax * .65 && g.coin >= find('holyWaterLarge').cost && g.buyMerchant('holyWaterLarge') && g.useHolyWater('holyWaterLarge')) continue;
    if (mpGap >= 20 && g.coin >= find('holyWater').cost && g.buyMerchant('holyWater') && g.useHolyWater('holyWater')) continue;
    if (largeShelf && hpGap >= g.battle.youMax * .65 && g.coin >= find('healthLarge').cost && g.buyMerchant('healthLarge') && g.useBossMedicine('healthLarge')) continue;
    if (hpGap >= 30 && g.coin >= find('health').cost && g.buyMerchant('health') && g.useBossMedicine('health')) continue;
    break;
  }
}
function fight(g) {
  for (let guard = 0; g.battle && !g.battle.over && guard < 800; guard++) {
    if (g.battle.storyInterlude === 'west-hypnosis') { g.completeBattleInterlude(); continue; }
    if (g.battle.pendingWave) {
      if (g.zoneEventRestReady()) { rest(g); if (!g.advanceZoneEventWave(true)) return false; }
      else if (g.battle.kind === 'frontierBreach') { if (!g.advanceFrontierBreachWave()) return false; }
      else if (!g.advanceZoneEventWave()) return false;
      continue;
    }
    if (!botTurn(g) && !g.battleAct('atk')) return false;
  }
  return g.battle?.over === 'win';
}
const SCEN = [
  ['th prisonBreak', 'th', 1, 0, 2, g => { g.zoneCases.th = 3; g.zoneEvents.th = { prisonBreak:'pending' }; return g.startPrisonBreak(); }],
  ['th devaTest', 'th', 1, 0, 2, g => { g.zoneEvents.th = { prisonBreak:'cleared', devaTest:'pending' }; return g.startDevaTest(); }],
  ['th frontierBreach', 'th', 2, 0, 2, g => { g.zoneEvents.th = { prisonBreak:'cleared', devaTest:'cleared', frontierBreach:'pending' }; g.setFrontierTeam('taan'); return g.startFrontierBreach(); }],
  ['th borderBoss', 'th', 2, 1, 2, g => { g.zoneCases.th = 10; g.zoneEvents.th = { prisonBreak:'cleared', devaTest:'cleared', frontierBreach:'cleared', thBorderBoss:'pending' }; return g.startZoneEvent('thBorderBoss'); }],
  ['asia rageBreach', 'asia', 3, 3, 3, g => { g.zoneEvents.asia = { asiaPrisonFire:'cleared', asiaDevaTest:'cleared', asiaRageBreach:'pending' }; return g.startZoneEvent('asiaRageBreach'); }],
  ['asia zoneBoss', 'asia', 3, 3, 3, g => { g.zoneCases.asia = 15; g.zoneEvents.asia = { asiaPrisonFire:'cleared', asiaDevaTest:'cleared', asiaWukong:'cleared', asiaRageBreach:'cleared' }; const b = g.startZoneBoss(); g.startBossFight(); return b; }],
  ['west vampireBreach', 'west', 4, 4, 3, g => { g.zoneCases.west = 3; g.zoneEvents.west = { westHypnotized:'cleared', westVampireBreach:'pending' }; return g.startZoneEvent('westVampireBreach'); }],
  ['west devaTest', 'west', 4, 5, 3, g => { g.zoneCases.west = 7; g.zoneEvents.west = { westHypnotized:'cleared', westVampireBreach:'cleared', westDevaTest:'pending' }; return g.startZoneEvent('westDevaTest'); }],
  ['west zoneBoss', 'west', 4, 6, 3, g => { g.zoneCases.west = 15; g.zoneEvents.west = { westHypnotized:'cleared', westVampireBreach:'cleared', westDevaTest:'cleared', westLoki:'cleared', westJorm:'cleared' }   /* T7b-2/5: Zone 3's boss is the case-15 beat, the serpent is fought before him */; const b = g.startZoneBoss(); g.startBossFight(); return b; }],
  ['cyber rescue', 'cyberhell', 5, 7, 3, g => { g.zoneEvents.cyberhell = { cyberRescue:'pending' }; return g.startZoneEvent('cyberRescue'); }],
  ['cyber breach', 'cyberhell', 5, 8, 3, g => { g.zoneCases.cyberhell = 7; g.zoneEvents.cyberhell = { cyberRescue:'cleared', cyberBreach:'pending' }; return g.startZoneEvent('cyberBreach'); }],
];
// BOSS-SKILLS set A (15 Nov): the owner made every boss harder and gave it moves (hp / atk / skills / partyScale in data.js).  This file's two benchmarks are about the RECOVERY ITEMS
// (G1/G4), not about boss tuning, so they keep running against the boss numbers of the time they were fitted for; the new numbers are measured by scripts/sim-boss-skills.mjs
// and guarded by tests/boss-skills.test.mjs.
const LEGACY_BOSSES = [
  [() => ZONE_EVENTS.th[2].foe, 100, [10, 16]], [() => ZONE_EVENTS.th[1].waves[3][0], 90, [10, 16]], [() => ZONE_EVENTS.th.find(e => e.k === 'thBorderBoss').foes[0], undefined, [12, 19]],
  [() => ZONE_EVENTS.asia.find(e => e.k === 'asiaRageBreach').waves[3][0], 125, [12, 19]],
  [() => ZONE_EVENTS.west.find(e => e.k === 'westVampireBreach').waves[4][0], 150, [13, 20]], [() => ZONE_EVENTS.west.find(e => e.k === 'westDevaTest').foe, 165, [14, 21]],
  [() => ZONE_EVENTS.cyberhell.find(e => e.k === 'cyberRescue').foes[0], 105, [12, 19]], [() => ZONE_EVENTS.cyberhell.find(e => e.k === 'cyberBreach').waves[4][0], 180, [23, 35]],
  ...[[3, 145, [18, 27]], [4, 160, [19, 28]], [5, 175, [20, 30]], [6, 190, [22, 31]], [7, 220, [23, 34]]].map(([i, hp, atk]) => [() => ZONE_EVENTS.cyberhell.find(e => e.k === 'cyberFinal').waves[i][0], hp, atk]),
];
function withLegacyBosses(fn) {
  // The G1 item benchmark predates T11b's prison multipliers. Use its original
  // enemies with the legacy items/AI here. sim-t11b checks the live encounter.
  const prison = ENCOUNTER_BALANCE['th:prisonBreak'];
  delete ENCOUNTER_BALANCE['th:prisonBreak'];
  const saved = LEGACY_BOSSES.map(([get]) => { const e = get(); return [e, structuredClone({ hp:e.hp, atk:e.atk, skills:e.skills, skillsEach:e.skillsEach, partyScale:e.partyScale })]; });
  for (const [i, [get, hp, atk]] of LEGACY_BOSSES.entries()) { const e = get(); if (hp) e.hp = hp; e.atk = atk; delete e.skills; delete e.skillsEach; delete e.partyScale; }
  try { return fn(); } finally {
    ENCOUNTER_BALANCE['th:prisonBreak'] = prison;
    for (const [e, v] of saved) { for (const k of ['hp', 'atk', 'skills', 'skillsEach', 'partyScale']) if (v[k] === undefined) delete e[k]; else e[k] = v[k]; } }
}
function winRate([name, zone, level, ab, chests, start], runs, seed) {
  return withSeed(seed, () => {
    let wins = 0;
    for (let i = 0; i < runs; i++) {
      const g = setup(zone, level, ab, chests);
      assert.ok(start(g), `${name} start`);
      if (fight(g)) wins++;
    }
    return wins / runs;
  });
}

test('G1 recovery items: prepared parties still win events/bosses; breach benchmark remains winnable', () => withLegacyBosses(() => {
  for (const sc of SCEN.filter(x => !x[0].startsWith('cyber breach'))) {
    const rate = winRate(sc, 20, 28);
    if (process.env.BAL_VERBOSE) console.log(sc[0].padEnd(20), rate);
    assert.ok(rate >= 0.9, `${sc[0]} win rate`);
  }
  const breach = winRate(SCEN.find(x => x[0] === 'cyber breach'), 100, 28);
  if (process.env.BAL_VERBOSE) console.log('cyber breach'.padEnd(20), breach);
  // G4: enemy atk raised (cyberBreach x1.5) so the Large-item player is back in the pre-G1 70-90% band
  assert.ok(breach >= 0.7 && breach <= 0.9, `cyber breach win rate ${breach}`);
}));

// G1 65% HP items increase survival; retain the encounter and preparation sensitivity benchmark.
// B2b's independent six-member encounters are simulated in scripts/sim-final-event.mjs.
test('G1 recovery items: legacy eight-wave benchmark retains preparation sensitivity', () => withLegacyBosses(() => {
  const source=ZONE_EVENTS.cyberhell.find(e=>e.k==='cyberFinal');
  const legacy={ ...source,k:'legacyFinalBenchmark',restBeforeWaves:[4,8],waves:source.waves };   // T8d: the finale has three minion waves again, so its waves ARE the legacy eight (before: the fourth minion wave was filtered out)
  ZONE_EVENTS.cyberhell.push(legacy);
  try {
    const sc = ['legacy cyber FINAL', 'cyberhell', 5, 8, 5, g => {
      g.zoneCases.cyberhell = 10; g.zoneEvents.cyberhell = { cyberRescue:'cleared', cyberBreach:'cleared', legacyFinalBenchmark:'pending' };
      return g.startZoneEvent('legacyFinalBenchmark');
    }];
    const rate=winRate(sc,100,28);
    if(process.env.BAL_VERBOSE) console.log('legacy final gauntlet win rate',rate);
    // G4: cyberFinal enemy atk x1.35 — back to the pre-G1 70-90% band (Large items included)
    assert.ok(rate>=0.7 && rate<=0.9,`legacy final gauntlet win rate ${rate}`);
    const poor=['legacy cyber FINAL (no chests)','cyberhell',5,8,0,sc[5]];
    assert.ok(winRate(poor,30,28)<rate,'เตรียมตัวน้อยกว่าต้องชนะน้อยกว่า');
  } finally { ZONE_EVENTS.cyberhell.pop(); }
}));

// ---------------------------------------------------------------- 3. น้ำมนต์
test('น้ำมนต์: พ่อค้านรกขาย · ราคา/ปริมาณสมเหตุสมผลเทียบหีบยา · ใช้เติม MP ได้จริงจากกระเป๋า', () => {
  const stock = MERCHANT.stock.find(s => s.k === 'holyWater');
  assert.ok(stock, 'อยู่ในสต็อกพ่อค้า');
  const health = MERCHANT.stock.find(s => s.k === 'health');
  assert.equal(ITEMS.holyWater.mp, 26);
  assert.ok(ITEMS.holyWater.mp < LEVELS[0].mpMax, 'ไม่เติมเต็มหลอด MP ขั้นแรกในขวดเดียว');
  assert.equal(stock.cost,45); assert.equal(health.cost,55); // G1 changes effects, never merchant prices.
  assert.equal(ITEMS.holyWater.glyph, '', 'ห้ามใช้อีโมจิแทนภาพ');
  assert.ok(ITEMS.holyWater.img && ITEMS.holyWater.placeholder);

  const g = createGame();
  g.coin = stock.cost - 1;
  assert.equal(g.buyMerchant('holyWater'), false, 'เงินไม่พอ');
  g.coin = stock.cost;
  assert.equal(g.buyMerchant('holyWater'), true);
  assert.equal(g.coin, 0);
  assert.equal(g.inventory.holyWater, 1);
  g.mp = g.mpMax;
  assert.equal(g.useBag('holyWater'), false, 'MP เต็มแล้วไม่กินของ');
  assert.equal(g.inventory.holyWater, 1);
  g.mp = 5;
  assert.equal(g.useBag('holyWater'), true);
  assert.equal(g.mp, 31);
  assert.equal(g.inventory.holyWater, undefined);
  g.mp = g.mpMax - 4; g.inventory.holyWater = 1;
  g.useBag('holyWater');
  assert.equal(g.mp, g.mpMax, 'ไม่ล้นหลอด');
});

test('น้ำมนต์: ดื่มผ่านกระเป๋าบนแผนที่ระหว่างศึกสุดท้ายและเตรียมศึกบอส แต่ไม่ใช่กลางศึก', () => {
  const g = createGame();
  g.zone = 'cyberhell'; g.zoneCases.cyberhell = 15;
  g.zoneEvents.cyberhell = { cyberRescue:'cleared', cyberBreach:'cleared', signalClose:'cleared' };
  g.refreshZoneEvents(); g.startZoneEvent('cyberFinal');
  g.inventory.holyWater = 2; g.mp = 10;
  assert.equal(g.useHolyWater(), false, 'กลางศึก (ไม่ใช่จุดพัก) ใช้ไม่ได้');
  win(g); g.endBattle();
  assert.equal(g.battle,null); g.inventory.holyWater=2;
  assert.equal(g.useBag('holyWater'),true);
  assert.equal(g.mp, 36);
  assert.equal(g.inventory.holyWater, 1);
  g.mp = g.mpMax;
  assert.equal(g.useBag('holyWater'), false, 'MP เต็มแล้ว');

  const b = createGame(); b.zone = 'asia'; b.zoneCases.asia = 15;
  b.zoneEvents.asia = { asiaPrisonFire:'cleared', asiaDevaTest:'cleared', asiaWukong:'cleared', asiaRageBreach:'cleared' };
  b.startZoneBoss(); b.inventory.holyWater = 1; b.mp = 0;
  assert.equal(b.useHolyWater(), true, 'เตรียมศึกบอสโซน');
  assert.equal(b.mp, 26);
  b.startBossFight();
  b.inventory.holyWater = 1; b.mp = 0;
  assert.equal(b.useHolyWater(), false, 'เริ่มสู้แล้วใช้ไม่ได้');
});

// ---------------------------------------------------------------- 4. สรุปรางวัลหลังชนะ
const finish = g => { for (let i = 0; i < 60 && g.battle && !g.battle.over; i++) { g.battle.foes.forEach(f => { f.hp = 1; }); g.battleAct('atk'); g.battle.foes.forEach(f => { if (f.hp > 0) f.hp = 1; }); } };

test('สรุปรางวัล: ชนะผีบนแผนที่ → เบี้ยกรรม · EXP · ของที่ตก ตรงกับที่ได้จริง', () => {
  const g = createGame();
  g.mobs.push({ id:5, kind:0 });
  g.startMobBattle(0);
  const coin = g.coin, exp = g.exp;
  const inv = { ...g.inventory };
  g.battle.foes.forEach(f => { f.hp = 1; });
  assert.equal(g.battleAct('atk'), true);
  assert.equal(g.battle.over, 'win');
  const s = g.battle.summary;
  assert.equal(s.coin, g.coin - coin);
  assert.equal(s.coin, Math.round(MOB.bounty * MOB.fightWin));
  assert.equal(s.exp, 20);
  assert.equal(g.exp - exp, 20);
  const got = Object.keys(g.inventory).filter(k => g.inventory[k] > (inv[k] || 0));
  assert.deepEqual(s.items.map(i => i.k), got);
  assert.equal(s.items.length, 1);
  assert.equal(g.pendingReward, null, 'ยังไม่ปิดฉาก — ยังไม่เด้ง');
  g.endBattle();
  assert.deepEqual(g.pendingReward, s);
});

test('สรุปรางวัล: แพ้ไม่มี · วิญญาณขัดขืนในห้องไต่สวนไม่เด้ง · บอสที่ปลดพลังใหม่มีพลังในสรุป และคิวเรื่องราวพลังเดิมยังอยู่ (ui เรียงต่อกัน)', () => {
  const lose = createGame(); lose.party.members = [];   // C1: new games start with a taan+nira party; this case is Yama alone
  lose.mobs.push({ id:1, kind:0 }); lose.startMobBattle(0);
  lose.battle.youHp = 1;
  while (!lose.battle.over) lose.battleAct('atk');
  assert.equal(lose.battle.over, 'lose');
  assert.equal(lose.battle.summary, undefined);
  lose.endBattle();
  assert.equal(lose.pendingReward, null);

  const soul = createGame();
  soul.startBattle({ id:3, who:'x', deserved:3, resist:true });
  soul.battle.foes.forEach(f => { f.hp = 1; });
  soul.battleAct('atk');
  assert.equal(soul.battle.over, 'win');
  soul.endBattle();
  assert.equal(soul.pendingReward, null);

  const boss = createGame();
  boss.zoneCases.th = 10;
  boss.zoneEvents.th = { prisonBreak:'cleared', devaTest:'cleared', frontierBreach:'cleared', thBorderBoss:'pending' };
  boss.startZoneEvent('thBorderBoss');
  finish(boss);
  assert.equal(boss.battle.over, 'win');
  boss.endBattle();
  const r = boss.pendingReward;
  assert.ok(r.coin >= 160, 'เบี้ยกรรมรางวัลอีเวนต์');
  assert.deepEqual(r.abilities, ['flameCharge']);
  assert.equal(r.exp, 60);
  // Z1-EVENTS fixup: story-th-01..05 now play INSIDE the fight (before the closing move), so the win does not queue them a second time
  assert.equal(boss.storySeen.th, true, 'เรื่องราวโซน 1 เล่นกลางศึกแล้ว'); assert.ok(!boss.storyQueue.some(p => p.key === 'th'), 'ไม่เข้าคิวซ้ำหลังชนะ');
});

// FL1: this case only checks the reward summary, not survival.  Yama alone (100 HP) against two 20-31 ATK foes per wave lost ~3 % of unseeded runs
// (measured 96/3000 in-file; the loss comes from the damage rolls, Date.now makes no difference), which failed `advanceZoneEventWave()`.  Fixed twice over:
// a fixed seed (same rolls every run) and Yama is topped up at the start of each wave (survival is not what is under test).  The win-rate benchmarks above are untouched.
test('สรุปรางวัล: ศึกหลายระลอกสรุปครั้งเดียวตอนจบศึก · ของจากรางวัลอีเวนต์ (หัวใจสำรอง) อยู่ในสรุป', () => withSeed(28, () => {
  const g = createGame(); g.party.members = [];   // C1: keep the 4-wave drill deterministic (Yama alone, as before)
  g.zone = 'cyberhell'; g.zoneCases.cyberhell = 7;   // T8b/2: case 7, four waves of demons + the boss row (5 rows)
  g.zoneEvents.cyberhell = { cyberRescue:'cleared', cyberBreach:'pending' };
  g.startZoneEvent('cyberBreach');
  for (let w = 1; w <= 5; w++) {
    assert.equal(g.battle.summary, undefined, `ระลอก ${w} ยังไม่สรุป`);
    g.battle.youHp = g.battle.youMax;
    g.battle.foes.forEach(f => { f.hp = 1; });
    for (let n = 0; n < 500 && g.battle.foes.some(f => f.hp > 0); n++) { g.battle.selectedFoeId = g.battle.foes.find(f => f.hp > 0).id; g.battleAct('atk'); }
    if (w < 5) assert.equal(g.advanceZoneEventWave(), true);
  }
  assert.equal(g.battle.over, 'win');
  const items = Object.fromEntries(g.battle.summary.items.map(i => [i.k, i.n]));
  assert.equal(items.spareHeart, 1);
  assert.equal(g.battle.summary.coin, 200);
}));

// ---------------------------------------------------------------- 5. ข้อความใหม่ผ่าน i18n มีไทย+อังกฤษคู่
globalThis.document ??= { documentElement:{} };
const { t, setLang, englishKeys } = await import('../src/i18n.js');
test('ข้อความหน้าต่างรางวัล/น้ำมนต์/ชื่อพลังมีทั้งไทยและอังกฤษ', () => {
  const keys = ['item.holyWater', 'item.mpGain', 'bag.mpFull', 'prep.water', 'prep.water.none',
    'reward.title', 'reward.coin', 'reward.exp', 'reward.power', 'reward.noDrop', 'reward.claim',
    ...ABIL.map(k => 'power.' + k)];
  const en = new Set(englishKeys());
  for (const k of keys) assert.ok(en.has(k), `ไม่มีอังกฤษ: ${k}`);
  for (const lang of ['th', 'en']) {
    setLang(lang);
    for (const k of keys) assert.notEqual(t(k), k, `${lang}:${k}`);
  }
  setLang('th');
  assert.notEqual(t('item.holyWater'), (setLang('en'), t('item.holyWater')));
  setLang('th');
  assert.equal(ITEMS.holyWater.nameKey, 'item.holyWater');
});

// ---------------------------------------------------------------- 6. ชุด 28E — น้ำมนต์กลางศึก + วิญญาณขัดขืนไม่มีหน้าต่างรางวัล
function drinkChecks(g, label) {
  const b = g.battle;
  assert.ok(b && !b.over, `${label}: ต้องอยู่ในศึก`);
  // ไม่มีของ → กดไม่ได้ ไม่เสียเทิร์น
  g.inventory.holyWater = 0; g.mp = 5;
  const turn = b.turn;
  assert.equal(g.battleAct('holyWater'), false, `${label}: ไม่มีน้ำมนต์`);
  assert.equal(b.turn, turn);
  // MP เต็ม → กดไม่ได้ ไม่กินของ
  g.inventory.holyWater = 2; g.mp = g.mpMax;
  assert.equal(g.battleAct('holyWater'), false, `${label}: MP เต็ม`);
  assert.equal(g.inventory.holyWater, 2);
  assert.equal(b.turn, turn);
  // ดื่มได้ MP +30 ของลด 1 และ "เสียเทิร์น" (ศัตรูสวนกลับ) เหมือนน้ำชา/หีบยา
  g.mp = 5; const hp = b.youHp;
  assert.equal(g.battleAct('holyWater'), true, `${label}: ดื่ม`);
  assert.equal(g.mp, 5 + ITEMS.holyWater.mp, `${label}: MP`);
  assert.equal(g.inventory.holyWater, 1, `${label}: ของลด`);
  assert.equal(b.turn, turn + 1, `${label}: เสียเทิร์น`);
  assert.ok(b.youHp < hp || b.dmg.you === 0, `${label}: ศัตรูสวนกลับ`);
  assert.equal(b.dmg.foe, 0, `${label}: ไม่ทำดาเมจใส่ศัตรู`);
  // ไม่ล้นหลอด MP
  g.mp = g.mpMax - 4;
  assert.equal(g.battleAct('holyWater'), true);
  assert.equal(g.mp, g.mpMax, `${label}: ไม่ล้นหลอด`);
  assert.equal(g.inventory.holyWater, undefined);
}
test('น้ำมนต์ดื่มได้กลางศึกทุกประเภท: ผีบนแผนที่ · ชายแดน · อีเวนต์หลายระลอก · บอสโซน · ศึกสุดท้าย · วิญญาณขัดขืน', () => {
  const huge = g => { g.battle.foes.forEach(f => { f.hp = f.maxHp = 9999; }); g.battle.youHp = g.battle.youMax = 9999; };
  const mob = createGame(); mob.mobs.push({ id:1, kind:0 }); mob.startMobBattle(0); huge(mob);
  drinkChecks(mob, 'mob');
  const fr = createGame(); fr.setFrontierTeam('taan'); fr.startFrontierBattle({ kindIdx:0, id:1, level:1 }); huge(fr);
  drinkChecks(fr, 'frontier');
  const ev = createGame(); ev.zone = 'asia'; ev.zoneEvents.asia = { asiaPrisonFire:'cleared', asiaDevaTest:'cleared', asiaWukong:'cleared', asiaRageBreach:'pending' }; ev.zoneCases.asia = 11;
  ev.startZoneEvent('asiaRageBreach'); huge(ev);
  drinkChecks(ev, 'zoneEvent wave 1');
  const bs = createGame(); bs.zone = 'west'; bs.zoneCases.west = 15;   // T7b-2/5: Zone 3's boss is the case-15 beat
  bs.zoneEvents.west = { westHypnotized:'cleared', westVampireBreach:'cleared', westDevaTest:'cleared', westLoki:'cleared', westJorm:'cleared' };
  bs.startZoneBoss(); bs.startBossFight(); huge(bs);
  drinkChecks(bs, 'zoneBoss');
  const fin = createGame(); fin.zone = 'cyberhell'; fin.zoneCases.cyberhell = 10;
  fin.zoneEvents.cyberhell = { cyberRescue:'cleared', cyberBreach:'cleared', signalClose:'cleared', cyberFinal:'pending' };
  fin.startZoneEvent('cyberFinal'); huge(fin);
  drinkChecks(fin, 'cyberFinal');
  const soul = createGame(); soul.startBattle({ id:3, who:'x', deserved:3, resist:true }); huge(soul);
  drinkChecks(soul, 'soul');
});

test('น้ำมนต์ในวงคำสั่งต่อสู้: มีใน BATTLE.items · ไม่มีอีโมจิ · ค่า MP อ่านจาก ITEMS ที่เดียว', () => {
  const it = BATTLE.items.find(x => x.k === 'holyWater');
  assert.ok(it);
  assert.equal(it.glyph, '');
  assert.equal(it.nameKey, ITEMS.holyWater.nameKey);
  assert.equal(it.heal, undefined);
  assert.equal(it.dmg, undefined);
});

test('วิญญาณขัดขืนบนแท่นไต่สวน: ชนะแล้วไม่มีสรุปรางวัล และไม่เด้งหน้าต่างรางวัล (คงเดิมตามคุณเป้ 28E)', () => {
  const g = createGame();
  g.startBattle({ id:3, who:'x', deserved:3, resist:true });
  g.battle.foes.forEach(f => { f.hp = 1; });
  g.battleAct('atk');
  assert.equal(g.battle.over, 'win');
  assert.equal(g.battle.summary, undefined);
  g.endBattle();
  assert.equal(g.pendingReward, null);
});
