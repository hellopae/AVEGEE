import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../src/game.js';
import {storyOf} from '../src/story.js';

function setup() {
  const g=createGame();
  g.zone='asia'; g.zoneCases.asia=11;
  g.zoneEvents.asia={asiaPrisonFire:'cleared',asiaDevaTest:'cleared',asiaWukong:'cleared',asiaRageBreach:'pending'};
  g.save=()=>true; g.onChange=()=>{};
  return g;
}
function finale(g) {
  const b=g.startZoneEvent('asiaRageBreach');
  assert.ok(b);
  for(let i=0;i<60&&!b.breachFinale;i++){
    if(b.pendingWave){assert.ok(g.advanceZoneEventWave());continue;}
    const f=b.foes.find(f=>f.hp>0);
    f.hp=1;b.selectedFoeId=f.id;
    assert.ok(g.battleAct('atk'));
  }
  assert.equal(b.breachFinale,'ready');
  assert.equal(b.finaleMove,'fire');
  return b;
}
test('Akura retry unlocks Big Fire once, before the hearing',()=>{
  const g=setup();
  const lost=g.startZoneEvent('asiaRageBreach'); lost.youHp=1;
  for(const f of lost.foes){ f.hp=99999; f.atk=[999,999]; }
  for(let i=0;i<12&&!lost.over;i++) g.battleAct('atk');
  assert.equal(lost.over,'lose');
  g.endBattle();
  assert.ok(!g.abilities.bigFire);
  g.pendingRecovery=null;g.hp=g.hpMax;
  const b=finale(g);
  assert.equal(b.storyInterlude,'asia-big-fire-unlock');
  const page=storyOf(b.storyInterlude).pages[0];
  assert.ok(page.full);
  assert.match(page.image,/cut-yama-bigfire-asia.webp$/);
  assert.ok(g.completeBattleInterlude());
  assert.ok(g.breachFinaleStrike()); g.finishBattleCommand();
  assert.equal(b.over,'win');
  g.endBattle();
  assert.equal(g.pendingReward.newPower,'bigFire');
  g.syncDiscoveries();g.seePowerNotice('bigFire');g.syncDiscoveries();
  assert.ok(!g.discoveryQueue.includes('ability:bigFire'));
});
test('existing Big Fire still finishes Akura without another unlock or reward announcement',()=>{
  const g=setup(); g.abilities.bigFire=true;
  const b=finale(g);
  assert.ok(!b.storyInterlude);
  assert.ok(g.breachFinaleStrike());g.finishBattleCommand();
  assert.equal(b.over,'win');
  assert.ok(!b.summary.newPower);
});

test('English repair log names the actual repair crew and leaves the saved line intact',async()=>{
  const {setLang}=await import('../src/i18n.js');
  const {tx,txName}=await import('../src/story-en.js');
  const line='🔥 กระทะทองแดงถูกเผาจนใช้การไม่ได้ — ระเบียบตก 8 · ไล่เปรตแล้วเรียกคนงานมาซ่อม';
  try {
    await setLang('en');
    assert.equal(txName('อากุระ'),'Akura');
    assert.match(tx(line),/Cauldron.*call the workers/);
    assert.match(tx(line.replace('คนงาน','ทัณฑ์')),/call Taan/);
  } finally { await setLang('th'); }
  assert.equal(tx(line),line);
});
