import * as ultimate from '../src/battle-ultimate.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { createGame } from '../src/game.js';
import { actorFromLegacy, syncRoster } from '../src/roster.js';
import { COMBAT_SKILLS, skillForActor } from '../src/combat-skills.js';
import { skillScenes, SKILL_CAST_MS } from '../src/combat-skill-assets.js';
import { regionalCrewCutscene } from '../src/zone-introductions.js';
import { niraHealingCutscene } from '../src/nira-combat.js';
import { dashPosition, dashTiming } from '../src/battle-dash.js';
import { contactMs, arenaMoves } from '../src/battle-special.js';
import { summonContacts } from '../src/summon-motion.js';
import { helperActDamage } from '../src/lamp.js';
import { SWORD_FRAME_MS } from '../src/yama-sword.js';
import { swordContactMs } from '../src/battle-fx-map.js';

const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
const block=(from,to)=>ui.slice(ui.indexOf(from),ui.indexOf(to,ui.indexOf(from)));
const resolveScenes=block('  const actorScenes =','  const warmBattleCutscenes =');
const replay=block('    const playSkill = async','    const executeCommand = async');

function harness(zone,k,reduced=false) {
  const g=createGame(), events=[];
  g.zone=zone; g.level=5; g.save=()=>true; g.onChange=()=>{};
  const a=actorFromLegacy({k,morale:100},zone), skill=skillForActor(a);
  g.crew=[a]; g.roster={}; syncRoster(g); g.party.members=[k];
  g.training.zones[zone]={[a.id]:{level:1,exp:0,moves:{[skill]:{unlocked:true,successes:2,high:true}}}};
  g.startBattle({id:200,who:'test',deserved:4,resist:true});
  const b=g.battle;
  b.foes[0].hp=b.foes[0].maxHp=1000;
  b.turnQueue={version:1,wave:b.wave||0,round:1,remaining:[{id:a.id,side:'ally'},{id:'you',side:'ally'},...b.foes.map(f=>({id:f.id,side:'foe'}))]};
  g.beginBattleTurns();assert.equal(b.actorId,a.id);assert.equal(g.skillWhy(skill),'');
  const context={g,COMBAT_SKILLS,skillScenes,regionalCrewCutscene,niraHealingCutscene,SKILL_CAST_MS,contactMs,
    dlg:{open:true},phase:null,phaseAt:0,skillView:null,fxNow:null,fxHandled:false,commandMenuOpen:true,
    matchMedia:()=>({matches:reduced}),waitMs:async()=>{},paint(){},vitalsOf:()=>({}),
    keyOfActor:id=>id,allyImg:id=>id,foeImg:id=>id,
    walkToCentre:async key=>{events.push(['walk',key]);context.skillView.cast={key,x:200,y:0};},
    playSkillScene:async (action,scenes)=>events.push(['cut',action,...scenes]),
    stageStrike:async (action,key)=>events.push(['cast',key,action]),
    runDash:opt=>{events.push(['dash',opt.key,opt.visualSkill,opt.origin?.key,opt.closingHit?.dealt]);opt.onHit();opt.onFinish();},
    startMoveFx:(_,action)=>events.push(['impact',action]),showHeals(){},finishWave(){},holdFinaleExit(){},refresh(){},yamaVoice(){},setTimeout,
    battleHeroStyle:()=>g.battle?.heroOutfit||g.outfit||g.zone};
  const api=vm.runInNewContext(resolveScenes+replay+'\n({executeSkill,actorScenes})',context);
  return {g,b,a,events,skill,...api};
}

for (const [zone,k,card,attack] of [
  ['th','plerng','plerng-copperInferno-cut-02','cast'],['asia','taan','taan-laborJudgment-cut-01','dash'],
  ['west','dam','dam-shadowCleaver-cut-01','dash'],['cyberhell','kan','kan-karmaFracture-cut-01','cast']
]) test('TV5 UI walks, shows the acting recruit, then attacks once · '+zone+':'+k,async()=>{
  const {a,b,events,skill,executeSkill}=harness(zone,k);
  await executeSkill(skill,'you');
  assert.deepEqual(events.map(e=>e[0]),['walk','cut',attack]);
  assert.equal(events[0][1],a.id);
  assert.equal(events[1][2],'img/skills-v1/'+zone+'/'+card+'.webp');
  assert.deepEqual(events[2].slice(1,3),[a.id,skill]);
  if (attack==='dash') assert.equal(events[2][3],a.id);
  assert.equal(b.commandBusy,false);
  assert.ok(b.dmg.foe>0);
});

test('TV5 UI mixed party uses home art, including actors without dedicated skill cards',()=>{
  const {actorScenes}=harness('cyberhell','dam');
  for (const zone of ['th','asia','west','cyberhell']) for (const k of ['nira','guard','taan','plerng','dam','kan','boon']) {
    const a=actorFromLegacy({k},zone), action=skillForActor(a);
    const scenes=actorScenes(action,a);
    assert.ok(scenes.length);
    for(const path of scenes) {
      assert.ok(existsSync(new URL('../'+path,import.meta.url)),path);
      if(k!=='nira') assert.ok(path.includes(zone) && path.includes(k),path);
    }
  }
});

test('TV5 UI reduced motion skips walk and dash and keeps the owner card',async()=>{
  const {events,skill,executeSkill}=harness('west','dam',true);
  await executeSkill(skill,'you');
  assert.deepEqual(events.map(e=>e[0]),['cut','impact']);
  assert.match(events[0][2],/west\/dam-/);
});

test('TV5 dash leaves centre without a jump and returns to the original formation',()=>{
  const timing=dashTiming(), origin={x:215,y:26}, target={x:460,y:10};
  assert.deepEqual(dashPosition(0,target,timing,origin),origin);
  assert.deepEqual(dashPosition(timing.arrive,target,timing,origin),target);
  assert.deepEqual(dashPosition(timing.end,target,timing,origin),{x:0,y:0});
  assert.ok(contactMs.judgment>swordContactMs(SWORD_FRAME_MS));
});

test('TV5 Archon dies to the crew before Yama. Closing wave remains visual only',async()=>{
  const {g,b,a,executeSkill,events}=harness('cyberhell','dam');
  g.abilities.teamJudgment=true;g.mp=60;
  Object.assign(b,{kind:'zoneEvent',eventKey:'cyberFinal',encounter:'boss',team:[a.id]});
  Object.assign(b.foes[0],{hp:1,boss:true});
  b.turnQueue.remaining=[{id:'you',side:'ally'}];g.beginBattleTurns();
  await executeSkill('teamJudgment','you');
  assert.equal(b.comboHits.at(-1).foeId,null);
  assert.deepEqual(events.at(-1),['dash','you','teamJudgment',undefined,0]);
  assert.equal(b.dmg.foe,1);assert.equal(b.foes[0].hp,0);
});

for(const key of ['hanuman','wukong','musashi']) for(const act of ['move','attack'])
  test('TV5 actual recipients and numbers · '+key+' '+act,()=>{
    const g=createGame();g.save=()=>true;g.onChange=()=>{};g.zoneEvents.th={prisonBreak:'pending'};
    const b=g.startPrisonBreak();
    b.foes.forEach(f=>f.hp=f.maxHp=500);b.foes[2].hp=0;b.selectedFoeId=b.foes[1].id;
    b.summoned={key,left:3,at:Date.now(),leaving:0};b.actorId='summon:'+key;
    assert.ok(g.confirmBattleCommand('helper:'+act,'you'));
    const group=act==='move'&&key!=='musashi',d=helperActDamage(g,key,act);
    assert.deepEqual(b.foes.map(f=>f.hp),[group?500-d:500,500-d,0]);
    assert.equal(b.dmg.foeHits.length,group?2:1);
    assert.equal(summonContacts(key,b.dmg.foeHits).length,b.dmg.foeHits.length);
    assert.equal(b.summoned.left,2);
  });

test('TV5 colosseum timing reaches the real attack poses after the card',()=>{
  const {sprites}=JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json',import.meta.url)));
  for(const n of [4,7,8,9,10]) {
    const mode=n===7||n===9?'group':'heavy';
    const {durations,contact}=sprites['foe:col-s'+n+':'+mode].modes[mode];
    const hit=contactMs[arenaMoves['colMove'+n]];
    assert.ok(hit>=durations.slice(0,contact).reduce((a,b)=>a+b) && hit<durations.reduce((a,b)=>a+b));
  }
});

test('TV5 Musashi draws both blades over the sprite but produces one number',async()=>{
  const {drawSpecial}=await import('../src/battle-special.js');
  const {hasSummonMotion,isStationarySummon,summonFxSource}=await import('../src/summon-motion.js');
  const source=readFileSync(new URL('../src/battle-fx.js',import.meta.url),'utf8')
    .replace(/^import .*;$/gm,'').replace(/^export \{.*\};$/gm,'').replace(/\bexport /g,'');
  const ops=[];
  const context={...ultimate,SKILL_FX:{},TEX_KEYS:[],preloadTex(){},performance,requestAnimationFrame:()=>1,
    hasSummonMotion,isStationarySummon,summonFxSource,summonContacts,drawSpecial,drawSummon:()=>ops.push('actor')};
  const items=vm.runInNewContext(source+`
    E.canvas={}; E.stage={style:{}}; E.w=900; E.h=500;
    playBattleFx({special:'musashi',src:{l:20,t:100,r:120,b:250},targets:[{rect:{l:650,t:100,r:750,b:250},dmg:42}]});
    E.items;`,context);
  const pose=items.find(i=>i.kind==='special' && !i.ultimate), numbers=items.filter(i=>i.kind==='num');
  assert.equal(numbers.length,1);
  pose.draw({save(){},restore(){},translate(){},rotate:a=>ops.push(Math.sign(a)),beginPath(){},lineTo(){},moveTo(){},fill(){}},numbers[0].delay+55);
  assert.deepEqual(ops,['actor',1,-1]);
});
