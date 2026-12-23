import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { STATIONS, WEAPONS, WEAPON_OF_ZONE, WEAPON_STACK_CAP, WEAPON_EFFECT_COOLDOWN } from '../src/data.js';
import { weaponEffectLines, meleeSwing } from '../src/weapons.js';
import { NOTICES } from '../src/z1-events.js';
import { storyOf } from '../src/story.js';
import { setLang, t } from '../src/i18n.js';
import { setup } from '../scripts/sim-balance2.mjs';

globalThis.Image = class {};
globalThis.document = { documentElement:{} };
const sword = 'weapon-fafuen-received', helper = 'lamp-helper-kumanthong';
const save = g => JSON.parse(JSON.stringify(g.snapshot()));
function reload(g) {
  const h = createGame();
  assert.equal(h.restore(save(g)), true);
  return h;
}
function noSword(g) {
  assert.ok(!g.weapons.owned.fafuen);
  assert.ok(!g.notices.includes(sword));
  assert.equal(g.equipWeapon('fafuen'), false);
}

test('F01 story source is distinct from the four frontier rewards', () => {
  noSword(createGame());
  assert.equal(Object.keys(WEAPONS).length, 8);
  assert.deepEqual(WEAPON_OF_ZONE, {th:'fang',asia:'chain',west:'cane',cyberhell:'trojan'});
  assert.deepEqual(WEAPONS.fafuen, {source:'event',zone:'th',eventKey:'khunPhaen',atk:.10,effect:{type:'crit',bonus:.03}});
  assert.equal(WEAPON_STACK_CAP, 1.3);
});

for (const path of ['punish','free']) test('F02–F11 verdict, defeat, retry and save boundaries / '+path, () => {
  let g = createGame();
  g.zoneCases.th = 12;
  g.zoneEvents.th = {prisonBreak:'cleared', devaTest:'cleared', frontierBreach:'cleared', sitaHanuman:'cleared'};
  g.storyCaseDone.sitaledger = true;
  g.giveLamp();
  g.notices = [];
  g.storyQueue = [];
  noSword(reload(g));
  g.ensureStoryCase();
  g.ackNotice('z1-wanthong-arrive');
  const soul = g.queue.shift();
  assert.equal(soul.case, 'wanthong');
  const station = {def:STATIONS.find(s=>s.k===(path==='free'?'sawan':'krata')),crewK:'taan',intensity:3,fire:0,build:0,slots:[]};
  g.applyVerdict(g.judge(station,{soul,intensity:1}),soul);
  assert.equal(g.wanthongPath,path);
  g.completeStory();
  noSword(reload(g));
  let b = g.startZoneEvent('khunPhaen');
  b.youHp=1;
  for (const foe of b.foes) { foe.atk=[999,999]; foe.hp=foe.maxHp=9999; }
  for (let i=0; i<60 && !b.over; i++) if (!g.runEnemyTurn()) g.battleAct('atk',{actorId:b.actorId||'you',recipientId:'you'});
  assert.equal(b.over,'lose');
  g.endBattle();
  g.completeTeaRecovery();
  g.completeStory();
  noSword(reload(g));
  b = g.startZoneEvent('khunPhaen');
  for (const foe of b.foes) { foe.atk=[0,0]; foe.hp=1; }
  for (let i=0; i<40 && !b.over; i++) g.battleAct('atk');
  assert.equal(b.over,'win');
  g.endBattle();
  g=reload(g);
  noSword(g);
  assert.equal(g.storyQueue[0].key,'z1-khunphaen-win-'+path);
  const snapshots=[];
  g.save=()=>snapshots.push(save(g));
  g.completeStory();
  assert.ok(snapshots.length);
  for(const state of snapshots) {
    assert.ok(state.magic.unlocked.kumanthong && state.weapons.owned.fafuen);
    assert.deepEqual(state.notices.slice(-2),[helper,sword]);
  }
  g=reload(g);
  assert.deepEqual(g.notices.slice(-2),[helper,sword]);
  assert.equal(g.weapons.equipped,null);
  assert.equal(g.grantFaFuen(),false);
  g.ackNotice(helper);
  g=reload(g);
  assert.deepEqual(g.notices.filter(n=>n===helper||n===sword),[sword]);
  g.ackNotice(sword);
  g=reload(g);
  assert.equal(g.grantFaFuen(),false);
  assert.ok(!g.notices.includes(sword));
  assert.ok(g.storySeen['notice:'+sword]);
});

test('F12–F14 direct win evidence only, keep Fang, checkpoint, wallet and XP', () => {
  for (const evidence of ['free','punish','cleared','pending','absent']) {
    const g=createGame();
    g.zoneCases.th=15;
    g.storyCaseDone.wanthong=true;
    g.bossCleared.th=true;
    if (['free','punish'].includes(evidence)) g.storySeen['z1-khunphaen-win-'+evidence]=true;
    else if (evidence!=='absent') g.zoneEvents.th={khunPhaen:evidence};
    g.challenge.th={wins:1,paidWave:10,checkpoint:5};
    g.weapons={owned:{fang:true},equipped:'fang'};
    const h=reload(g);
    if (['absent','pending'].includes(evidence)) { noSword(h); continue; }
    assert.deepEqual(h.weapons,{owned:{fang:true,fafuen:true},equipped:'fang'});
    assert.deepEqual(h.challenge.th,g.challenge.th);
    assert.equal(h.coin,g.coin);
    assert.equal(h.exp,g.exp);
    assert.ok(!h.magic.unlocked.kumanthong);
    assert.deepEqual(h.notices.filter(n=>n===helper||n===sword),[sword]);
    h.ackNotice(sword);
    assert.ok(!reload(h).notices.includes(sword));
  }
});

test('F15–F17 equip, restore, remove, win Fang and replay', () => {
  let g=createGame();
  g.grantFaFuen();
  assert.equal(g.equipWeapon('fafuen'),true);
  g=reload(g);
  assert.equal(g.weapons.equipped,'fafuen');
  assert.equal(g.equipWeapon(null),true);
  assert.equal(g.weapons.equipped,null);
  g.equipWeapon('fafuen');
  g.zoneEvents.th={frontierBreach:'cleared'};
  const b=g.startChallenge();
  assert.equal(b.rematch,false);
  g.winChallenge(b);
  assert.equal(b.reward.weapon,'fang');
  assert.deepEqual(g.weapons,{owned:{fang:true,fafuen:true},equipped:'fafuen'});
  g.battle=null;
  assert.ok(!g.startChallenge());   // FB6-EV14b (owner 23 Dec): beaten once, Tanthasura has left the arena - no rematch on border 1-2
  assert.equal(g.challenge.th.wins,1);
  assert.deepEqual(g.storyQueue.map(p=>p.key),['weapon-fang']);
});

test('F18 Thai and English source, name and effect agree with the gift', () => {
  assert.match(storyOf('z1-khunphaen-win-free').pages.at(-1).line,/ดาบฟ้าฟื้น/);
  try {
    for (const lang of ['th','en']) {
      setLang(lang);
      const name=t('weapon.fafuen.name'), n=NOTICES[sword];
      assert.equal(name,lang==='th'?'ดาบฟ้าฟื้น':'Fa Fuen Blade');
      assert.ok((lang==='th'?n:n.en).title.includes(name));
      assert.match(t('weapon.fafuen.locked'),lang==='th'?/ขุนแผน/:/Khun Phaen/);
      assert.ok(t('weapon.reward.hint').endsWith(t('menu.weapons')));
      const lines=weaponEffectLines('fafuen');
      assert.match(lines[0],/10%/); assert.match(lines[1],/3/); assert.match(lines[2],/3/);
    }
  } finally { setLang('th'); }
});

function hit(action,weapon,roll) {
  const g=setup({zone:'th',kind:'boss',size:3,weapon});
  const orig=Math.random;
  try {
    Math.random=()=>roll;
    assert.ok(g.battleAct(action));
    return [g.battle.dmg.foe,g.battle.weaponCd];
  } finally { Math.random=orig; }
}
test('F19 only the additional crit starts cooldown', () => {
  assert.equal(hit('atk','fafuen',.17)[1],0);
  assert.equal(hit('atk','fafuen',.19)[1],WEAPON_EFFECT_COOLDOWN);
  assert.equal(hit('atk','fafuen',.22)[1],0);
  assert.equal(meleeSwing(10,19,.19,'fafuen',false).dmg,11);
});
test('F20 magic and crew damage ignore the sword', () => {
  for (const action of ['fire','crew:taan']) assert.deepEqual(hit(action,'fafuen',.19),hit(action,null,.19));
});
