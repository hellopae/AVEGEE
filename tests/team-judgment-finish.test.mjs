import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { TEAM_JUDGMENT_FINISH, skillScenes, SKILL_CAST_MS } from '../src/combat-skill-assets.js';
import { COMBAT_SKILLS, skillForActor } from '../src/combat-skills.js';
import { dashTiming, planDash, createDashSequence,recoverBrokenMove} from '../src/battle-dash.js';
import { contactMs } from '../src/battle-special.js';
import { assertModuleRelease } from './helpers/release-imports.mjs';

const ui = readFileSync(new URL('../src/ui.js', import.meta.url),'utf8');
const block = (start,end) => ui.slice(ui.indexOf(start),ui.indexOf(end,ui.indexOf(start)));
const zones = ['th','asia','west','cyberhell'];
// 2 Jan 2570 (owner): the team move showed Yama in the Zone 2 robe while he wore the Zone 1 robe - his cards follow the OUTFIT, not the zone of the fight.
test('TJC2 preloads the opening and finish cards of the robe Yama wears, whatever the zone of the fight', () => {
  const pairs = [...zones.map(zone => [zone,zone]), ['asia','th'], ['th','asia']];
  for (const [zone,outfit] of pairs) {
    const opening = `img/skills-v1/${outfit}/yama-teamJudgment-cut-01.webp`;
    assert.equal(skillScenes('teamJudgment',outfit)[0],opening);
    const data = readFileSync(new URL('../'+opening,import.meta.url));
    assert.equal(data.toString('ascii',8,16),'WEBPVP8 ');
    assert.deepEqual([data.readUInt16LE(26),data.readUInt16LE(28)],[1375,768]);
    const B = {zone,heroOutfit:outfit};
    const g = {battle:B,zone,abilities:{teamJudgment:true},battleActors:()=>[{id:'you',k:'yama'}]};
    const warmed=[],prepare=[];
    vm.runInNewContext(block('  const finishScenes =','  prepare.push(() => {')+'\nwarmBattleCutscenes();', {
      prepare,warmCardBoxes() {},
      B,g,TEAM_JUDGMENT_FINISH,skillScenes,skillForActor,questSkillsForActor:()=>[],battleHeroStyle:()=>outfit,
      POWERS:[],actionCutsceneSrc:k=>k,matchMedia:()=>({matches:false}),
      battleCutscenes:{warm:sources=>{warmed.push(...sources);return Promise.resolve();},image:()=>null},
      scheduledCards:new Set(),boxedCards:new Set()
    });
    prepare.forEach(load=>load());
    for (const path of [opening,...TEAM_JUDGMENT_FINISH[outfit]]) assert.ok(warmed.includes(path),`${zone} fight, ${outfit} robe: ${path}`);
    // (cut-02 exists only in the th folder, is warmed with the pair and never shown: playSkill takes the first picture)
    if (zone !== outfit) assert.ok(!warmed.some(path => new RegExp(`/${zone}/yama-teamJudgment-(cut-01|rush|front)`).test(String(path))),`no ${zone}-robe card in a ${outfit}-robe fight`);
  }
});

test('TJC regional finish cards are distinct from the opening and available on first use', () => {
  for (const zone of zones) {
    assert.deepEqual(TEAM_JUDGMENT_FINISH[zone], ['rush','front'].map(key =>
      `img/skills-v1/${zone}/yama-teamJudgment-${key}.webp`));
    for (const path of TEAM_JUDGMENT_FINISH[zone]) {
      const data = readFileSync(new URL('../'+path,import.meta.url));
      assert.equal(data.toString('ascii',8,16),'WEBPVP8 ');
      assert.deepEqual([data.readUInt16LE(26),data.readUInt16LE(28)],[1375,768]);
      assert.ok(!skillScenes('teamJudgment',zone).includes(path));
    }
  }
  assert.match(ui,/sources\.push\(\.\.\.finishScenes\)/);
  assert.match(assertModuleRelease('src/ui.js',undefined,null,{entry:true}),/-tjc-/);
  assert.match(assertModuleRelease('src/combat-skill-assets.js',undefined,'src/ui.js'),/-tjc-/);
});

// Run both production closures on a virtual clock. A paint detaches the card,
// just like the arena's innerHTML replacement during pose and impact.
async function replay(zone,{reduced=false,skip='',missing=false,outfit=zone,boom=null}={}) {
  const visual = zone==='cyberhell' || zone==='th';
  const actors = [{id:'you',k:'yama'},{id:'ally',k:'taan'}];
  const foe = {id:'boss',boss:true,hp:visual?50:170};
  const b = {zone,actorId:'you',foes:[foe],selectedFoeId:foe.id,
    ...(zone==='th'?{breachFinale:'ready'}:zone==='cyberhell'?{eventKey:'cyberFinal',encounter:'boss'}:{})};
  let now=0, card, result, hits;
  const events=[], damage=[];
  const g = {battle:b,zone:'th',battleActors:()=>actors,abilities:{teamJudgment:true},
    confirmBattleCommand() {
      if (b.breachFinale) b.breachFinale='done';
      b.comboHits=[{actorId:'ally',kind:'taan',foeId:'boss',dealt:50},
        {actorId:'you',kind:'yama',foeId:visual?null:'boss',dealt:visual?0:120}];
      hits=structuredClone(b.comboHits);
      b.dmg=result={foe:foe.hp}; foe.hp=0; b.over='win'; b.commandBusy=true;
      return true;
    },
    finishBattleCommand(){b.commandBusy=false;events.push('finish');}
  };
  const stage={},sprite={},errors=[];
  let blown=false;
  const blow=()=>{if(blown)return;blown=true;throw new Error('a callback broke');};
  const env = {g,B:b,TEAM_JUDGMENT_FINISH,COMBAT_SKILLS,SKILL_CAST_MS,contactMs,
    dashTiming,planDash,createDashSequence,recoverBrokenMove,skillScenes,battleFloorY:()=>null,
    reportError:e=>errors.push(e.message),   // T3 BT2: no floor line in this stub stage
    skillView:null,phase:null,phaseAt:0,phaseTimer:0,fxNow:null,fxHandled:false,
    dash:null,commandMenuOpen:true,crewClockAt:0,userPaused:false,pauseDlg:{open:false},
    dlg:{open:true,querySelector:()=>stage,append(c){card=c;c.isConnected=true;}},
    document:{createElement:()=>({style:{},querySelector(){},remove(){this.isConnected=false;},prepend(){}})},
    matchMedia:()=>({matches:reduced}),performance:{now:()=>now},
    setTimeout(fn,dt){if(dt===16)queueMicrotask(()=>{now+=dt;fn();});},clearTimeout(){},
    battleCutscenes:{wait:async src=>missing&&src.includes('front')?null:src},
    waitMs:async()=>{},vitalsOf:()=>({}),keyOfActor:id=>id,
    foeImg:()=>sprite,allyImg:()=>sprite,battleHeroStyle:()=>outfit,dashRoot:()=>null,
    fxRect:async()=>({l:0,r:60,t:0,b:90}),applyDashPosition(){if(boom==='run'&&env.dash)blow();},
    fitCutsceneImage(c,src){
      assert.equal(env.dash.key,'you');
      assert.equal(env.dash.hit,false);
      const key=src.includes('rush')?'rush':'front';
      events.push(key);assert.ok(src.includes('/'+outfit+'/'),src);
      if(skip===key)c.onclick();
    },
    paint(){card?.remove();if(env.dash?.hit) damage.push(b.dmg.foe);
      if(boom==='contact pose'&&env.dash?.posed&&!env.dash.hit)blow();if(boom==='blow'&&env.dash?.hit)blow();},
    playSkillScene:async(_,sources)=>{assert.deepEqual(sources,skillScenes('teamJudgment',outfit).slice(0,1));events.push('opening');},
    setMoveName(){},clearMoveName(){},camera:{},moveName:null,cueImpactAtMs:0,
    stageStrike(){events.push('wave');},powerSound(){events.push(env.dash.key);},yamaVoice(){},yamaHurtVoice(){},
    startMoveFx(){},showHeals(){},finishWave(){},holdFinaleExit(){},refresh(){}
  };
  const execute=vm.runInNewContext([
    block('function skillCut()', 'function openBattle(after)'),
    block('  const finishScenes =','  const warmBattleCutscenes ='),
    block('  const runDash = async','  const finishWaveAfterDash ='),
    block('    const playSkill = async','    const executeCommand = async'),
    'executeSkill'
  ].join('\n'),env);
  await Promise.race([execute('teamJudgment','you'),new Promise((_,no)=>globalThis.setTimeout(()=>no(new Error('the turn is stuck')),3000))]);
  assert.equal(!!card?.isConnected,false);
  assert.equal(env.skillView,null);
  assert.equal(b.commandBusy,false);
  assert.equal(b.dmg,result);
  assert.deepEqual(b.comboHits,hits);
  if(!reduced) assert.deepEqual(damage,[50,visual?0:120]);
  return {events,held:env.crewClockAt,errors};
}
for(const zone of zones) test('TJC one A/B pair on Yama only · '+zone,async()=>{
  const {events,held}=await replay(zone);
  assert.deepEqual(events,['opening','ally','rush','front','wave','you','finish']);
  // T3 BT3: the clock is held for the whole cut except its last 120 ms (JUDGMENT_CARD_TAIL_MS in ui.js), so Yama's wind-up is in the open; it used to be held for 1500 - (contact + 1) ms
  assert.equal(held+120,1500);
});
test('TJC both cards follow the robe: th robe in an asia fight, asia robe in a th fight',async()=>{
  for(const [zone,outfit] of [['asia','th'],['th','asia']])
    assert.deepEqual((await replay(zone,{outfit})).events,['opening','ally','rush','front','wave','you','finish']);
});
test('TJC reduced motion retains only the original opening',async()=>{
  assert.deepEqual((await replay('cyberhell',{reduced:true})).events,['opening','finish']);
});
test('TJC clicking either card or a missing decode never strands the wave',async()=>{
  for(const options of [{skip:'rush'},{skip:'front'},{missing:true}]){
    const {events,held}=await replay('asia',options);
    const cards=options.missing?[]:options.skip==='rush'?['rush']:['rush','front'];
    assert.deepEqual(events,['opening','ally',...cards,'wave','you','finish']);
    assert.ok(held<750);
  }
});
test('FPS57: a callback that throws in the middle of a move ends that move and the turn still comes back',async()=>{
  for(const boom of ['run','contact pose','blow']){
    const {events,errors}=await replay('asia',{boom});   // replay() checks: not busy, both blows dealt, nothing left on screen
    assert.deepEqual(errors,['a callback broke'],boom);
    assert.equal(events.at(-1),'finish',boom);
  }
});
