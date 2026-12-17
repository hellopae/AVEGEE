import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

globalThis.location = {search:'?demo=1'};
globalThis.Image = class {};
const {createGame, loadSave} = await import('../src/game.js');
const {beginCourtOnboarding} = await import('../src/onboarding.js');
const {demoStep, visitDemoStation, startDemoBattle, breachWaves} = await import('../src/demo-route.js');
const {ZONE_EVENTS, returnsToFrontier} = await import('../src/data.js');
const {slotKey} = await import('../src/save-slots.js');
const ui = readFileSync(new URL('../src/ui.js', import.meta.url),'utf8');

function reopen(g) {
  assert.ok(g.save());
  const copy = createGame();
  copy.saveSlot = g.saveSlot;
  assert.ok(copy.restore(loadSave(g.saveSlot)));
  assert.equal(copy.casesDone,g.casesDone);
  assert.equal(copy.zoneCases.th,g.zoneCases.th);
  return copy;
}

function court(prove) {
  let g=createGame();
  g.saveSlot=1;
  g.courtClosed=true;
  beginCourtOnboarding(g);
  g.storySeen['demo-intro']=true;
  const soul=g.queue[0];
  assert.equal(soul.case,'orchard');
  assert.ok(soul.deeds.filter(d=>!d.known).length>=1);
  assert.equal(g.needBattle(soul),false);
  assert.equal(demoStep(g),'court');
  assert.equal(g.build('krata'),false);
  g.startCourtArrival(soul);
  g.courtClosed=false;
  g.advanceAfterlife(1500);
  assert.equal(g.caseReady(),false);
  assert.equal(g.build('krata'),false);
  g=reopen(g);
  assert.equal(demoStep(g),'ferry');
  g.advanceAfterlife(2200);
  assert.equal(demoStep(g),'build');
  assert.ok(g.build('krata'));
  g=reopen(g);
  assert.equal(demoStep(g),'construction');
  const site=g.stations.find(s=>s.def.k==='krata');
  for(let i=0;i<300 && site.buildWait;i++) g.stepWorld(120);
  assert.equal(site.buildWait,false);
  site.build=Date.now()-1;
  g.stepWorld(16);
  assert.equal(demoStep(g),'trial');
  assert.deepEqual(g.trialDestinations().map(s=>s.def.k),['krata']);
  g.press(g.queue[0],prove?0:2);
  g=reopen(g);
  assert.equal(g.queue[0].lines[prove?0:2].used,true);
  assert.ok(g.assign(soul.id,'krata','taan',3));
  assert.equal(g.casesDone,1);
  assert.equal(g.zoneCases.th,1);
  assert.equal(g.pendingVerdictScene.kind,prove?'praise':'blame');
  assert.equal(g.pendingVerdict.score,prove?100:40);
  assert.equal(g.karma,prove?0:4);
  assert.match(g.pendingVerdictScene.reason,prove?/พบหลักฐานการโกงก่อน/:/ยังไม่พบหลักฐาน/);
  g.spawnSoul();
  assert.equal(g.queue.length,0);
  g=reopen(g);
  assert.equal(demoStep(g),'verdict');
  assert.equal(startDemoBattle(g),null);
  g.pendingVerdictScene=g.pendingWarn=null;
  assert.equal(demoStep(g),'escort');
  assert.equal(visitDemoStation(g),false);
  const trip=g.transits[0];
  assert.equal(trip.crew,'taan');
  const now=Date.now;
  try {
    Date.now=()=>trip.arriveAt+100;
    g.stepWorld(100);
    assert.equal(demoStep(g),'station');
    assert.ok(visitDemoStation(g));
  } finally { Date.now=now; }
  g=reopen(g);
  assert.equal(demoStep(g),'bridge');
  return g;
}

function fight(g, loseWave=0) {
  const b=g.battle || startDemoBattle(g);
  assert.ok(b);
  assert.deepEqual(g.battleActors().map(a=>a.k),['yama','taan','nira','guard']);
  assert.deepEqual([b.youHp,g.mp,g.weapons.equipped],[100,40,null]);
  assert.ok(g.guard.breachGuest);
  assert.equal(g.guardUnlocked(),false);
  assert.equal(g.devaTestStatus(),'locked');
  assert.equal(b.foes[0].boss,false);
  assert.match(b.sub,/1\/1/);
  let finale=false;
  for(let i=0;i<100&&!b.over;i++){
    if(b.pendingWave){
      assert.equal(b.pendingWave,2);
      assert.ok(g.advanceFrontierBreachWave());
      assert.equal(b.foes[0].boss,true);
      assert.equal(b.who,'ทัณฑสูร');
    }
    const turn=g.beginBattleTurns();
    if(b.breachFinale==='ready'){
      assert.equal(b.storyInterlude,'th-team-judgment-unlock');
      assert.ok(g.abilities.teamJudgment);
      b.storyInterlude=null;
      assert.ok(g.breachFinaleStrike());
      assert.ok(b.comboHits.length);
      finale=true;
    } else if(turn.side==='foe'){
      if(b.wave===loseWave){
        b.youHp=1;
        g.mp=0;
        for(const c of [...g.crew,g.guard]) c.morale=0;
      }
      assert.ok(g.runEnemyTurn());
    } else assert.ok(g.confirmBattleCommand(turn.id==='you'?'atk':'strike'));
    g.finishBattleCommand();
  }
  assert.equal(b.over,loseWave?'lose':'win');
  assert.equal(finale,!loseWave);
  if (!loseWave) {
    const interrupted = reopen(g);
    assert.equal(demoStep(interrupted),'guard');
    assert.equal(interrupted.guardUnlocked(),true);
    assert.ok(interrupted.abilities.teamJudgment);
  }
  if (loseWave) {
    // Exercise the result button's real dispatch, with rendering stubbed.
    const launch=ui.slice(ui.indexOf('function launchDemoBattle('),ui.indexOf('function updateDemoRoute('));
    const start=ui.indexOf('const done = g.endBattle();',ui.indexOf('function finish()',ui.indexOf('function openBattle(')));
    const result=ui.slice(start,ui.indexOf('const noEsc =',start));
    let opened=0;
    const afterBreachBattle=()=>assert.fail('loss sent to the victory handler');
    runInNewContext(launch+'\nfunction finish(){'+result+'\nfinish();',{
      g, isDemo:true, startDemoBattle, afterBreachBattle,
      bgm(){}, updatePlay(){}, refresh(){
        assert.equal(demoStep(g),'retry');
        assert.equal(g.guard,null);
        assert.equal(g.storyQueue.length,0);
      },
      openBattle(after){ assert.equal(after,afterBreachBattle); opened++; }
    });
    assert.equal(opened,1);
    assert.equal(demoStep(g),'wave');
    assert.notEqual(g.battle,b);
  } else assert.equal(g.endBattle().kind,'frontierBreach');
  assert.equal(g.casesDone,1);
  assert.equal(g.zoneCases.th,1);
  assert.ok(!g.pendingRecovery&&!g.bossJustice?.active);
}

function ending(g) {
  const timers=[], screens=[];
  const code=ui.slice(ui.indexOf('function afterBreachBattle('),ui.indexOf('// ---------- ฉากต่อสู้ ----------',ui.indexOf('function showDemoEnd(')));
  const {afterBreachBattle}=runInNewContext(code+'\n;({afterBreachBattle})',{
    g, isDemo:true, returnsToFrontier, dlg:{open:false}, storyPlaying:false,
    setTimeout:fn=>timers.push(fn), openFrontierWalk:()=>assert.fail('back to frontier'),
    modal:html=>screens.push(html), t:k=>k, esc:x=>x
  });
  afterBreachBattle('win',{kind:'frontierBreach',over:'win'});
  for (const key of ['c1-guard-arrival','z1-guard-name']){
    assert.equal(g.storyQueue[0].key,key);
    timers.shift()();
    assert.equal(screens.length,0);
    g.completeStory();
  }
  timers.shift()();
  assert.match(screens[0],/demo.teaser[\s\S]*data-demo-wishlist/);
  assert.equal(demoStep(reopen(g)),'end');
}

for(const prove of [true,false]) test('demo court to end, evidence '+(prove?'found':'missed'),()=>{
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  const store=new Map([['avegee.save.slot.1.v1','unchanged']]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)
  }});
  try {
    assert.equal(breachWaves.length,2);
    assert.equal(ZONE_EVENTS.th[1].waves.length,4);
    let g=court(prove);
    if(!prove){
      startDemoBattle(g);
      g.mp=0;
      g=reopen(g);
      assert.equal(demoStep(g),'retry');
      for(const wave of [1,2]) fight(g,wave);
    }
    fight(g);
    g=reopen(g);
    assert.ok(g.abilities.teamJudgment && g.guard && g.guardUnlocked());
    assert.equal(demoStep(g),'guard');
    ending(g);
    assert.equal(store.get('avegee.save.slot.1.v1'),'unchanged');
    assert.equal(JSON.parse(store.get(slotKey(1))).casesDone,1);
  } finally {
    if(original)Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  }
});
