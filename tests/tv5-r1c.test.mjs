import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {SUMMONERS} from '../src/lamp.js';
import {BOSS_SKILLS, CROWD_SKILLS} from '../src/boss-skills-data.js';
import {COL_EVENTS} from '../src/z4b-colosseum.js';
import {ZONE_EVENTS} from '../src/data.js';
import {COMBAT_SKILLS} from '../src/combat-skills.js';
import {SKILL_FX} from '../src/combat-skill-assets.js';
import {hasSummonMotion, isStationarySummon, summonFxSource, summonContacts} from '../src/summon-motion.js';
import * as paths from '../src/battle-special.js';
import * as art from '../src/battle-ultimate.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

const lamps = Object.values(SUMMONERS).filter(s=>s.ready).map(s=>({id:s.k,kind:s.move.kind}));
const enemies = [...Object.values(BOSS_SKILLS).flat(), ...COL_EVENTS.flatMap(e=>e.foe.skills)];
for (const event of ZONE_EVENTS.cyberhell) for (const skill of event.foe?.skills||[]) {
  if (!enemies.some(s=>s.id===skill.id)) enemies.push(skill);
}
const team = ['copperInferno','laborJudgment','shadowCleaver','karmaFracture','teamJudgment'];
const moves = [...lamps,...enemies,...team.map(id=>({id}))];

test('TV5 ultimate catalogue matches the actual move owners, leaving ordinary attacks alone',()=>{
  assert.deepEqual(Object.keys(art.ultimateStyles).sort(),moves.map(s=>s.id).sort());
  for (const skill of Object.values(CROWD_SKILLS).flat()) assert.ok(!art.ultimateStyles[skill.id]);
  for (const id of team) assert.ok(COMBAT_SKILLS[id]);
  assert.equal(COL_EVENTS.length,10);
  const signatures=new Set();
  for(const {id} of moves) {
    const style=art.ultimateStyles[id];
    assert.ok(art.elements[style.theme] && style.motif && style.count>0,id);
    signatures.add(JSON.stringify(style));
  }
  assert.equal(signatures.size,moves.length);
});

test('TV5 all edited battle modules and entry point use the new release',()=>{
  for(const name of ['ui','battle-ultimate','battle-fx','battle-special','summon-motion']) {
    assert.match(assertModuleRelease('src/'+name+'.js',undefined,null,{entry:name==='ui'}),name==='ui'?/-tv5r1c-tv6p-tv6p1b-tv6v-tv6w-tv6p2-tv6r3-sd5-sd7(?:-fb5b1)?(?:-sf1)?(?:-cb1)?(?:-|$)/ : name==='summon-motion'?/-tv5r1c-tv6v-tv6w-tv6r3$/ : /-tv5r1c-tv6v(?:-tv6w)?(?:-fb5b1)?(?:-sf1)?(?:-cb1)?(?:-|$)/);
  }
});

// Exercise the real scheduler, particle pool, camera calls and draw paths on a manual clock.
// Like the R1b harness, substitute only the canvas, decoded textures and character atlas.
const source=readFileSync(new URL('../src/battle-fx.js',import.meta.url),'utf8')
  .replace(/^import .*;$/gm,'').replace(/^export \{.*\};$/gm,'').replace(/\bexport /g,'');
const cameraCalls=[];
const gradient={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{
  get:(o,k)=>o[k]??(()=>{})
});
const api=vm.runInNewContext(source+`
  manualT=0; E.canvas={isConnected:true}; E.ctx=ctx; E.stage={style:{}}; E.w=1440; E.h=810;
  E.camera=camera;
  ({playBattleFx,fxAdvance,stopBattleFx,resetFxStats,fxStats,fxIdle,
    reduce:v=>E.reduce=v,items:()=>E.items})`,{
  ...art,...paths,SKILL_FX,hasSummonMotion,isStationarySummon,summonFxSource,summonContacts,drawSummonPose(){},drawSummon(){},ctx,
  getGraphicsMode:()=> 'quality', TEX_KEYS:[],preloadTex(){},texCell:()=>null,
  camera:Object.fromEntries(['hitStop','punch','shake'].map(k=>[k,v=>cameraCalls.push([k,v])]))
});

for (const move of moves) test('TV5 effects, labels and reduced motion · '+move.id,()=>{
  const {id,kind}=move, support=['guard','summon','heal'].includes(kind);
  const special=paths.arenaMoves[id] || (id==='teamJudgment'?'judgment':id);
  const n=['groupHit','group','guard','summon'].includes(kind)?3:1;
  const targets=Array.from({length:n},(_,i)=>({
    rect:{l:720+i*110,r:800+i*110,t:300,b:400},dmg:support?0:i+20
  }));
  const spec={special,move:id,side:enemies.includes(move)?'you':'foe',support,
    src:{l:100,r:200,t:300,b:410},targets};
  const before=structuredClone(spec);
  let peak;
  for(const reduced of [false,true]) {
    api.stopBattleFx();api.resetFxStats();api.reduce(reduced);cameraCalls.length=0;
    const duration=api.playBattleFx(spec);
    const numbers=api.items().filter(o=>o.kind==='num');
    assert.deepEqual(Array.from(numbers,o=>Number(o.text)),support?[]:targets.map(t=>t.dmg));
    const contact=hasSummonMotion(id)?summonContacts(id,targets)[0]:paths.contactMs[special]??390;
    if(!support) assert.equal(numbers[0].delay,reduced?0:contact);
    if(!reduced) api.fxAdvance(contact,35);
    const flash=api.items().find(o=>o.kind==='rect');
    assert.ok(flash);
    if(reduced) {
      assert.deepEqual(cameraCalls,[]);
      assert.ok(flash.a(0)*.4<.1);
    } else {
      assert.deepEqual(cameraCalls.map(([name])=>name),['hitStop','punch','shake']);
      assert.ok(cameraCalls[0][1]>=60 && cameraCalls[0][1]<=120);
      assert.ok(flash.dur<=33);
    }
    api.fxAdvance(duration+1400,42);
    const particles=api.fxStats().peakParticles;
    assert.ok(particles>0 && particles<=160);
    if(reduced) assert.ok(particles<peak);
    peak=particles;
    assert.ok(api.fxIdle());
    assert.deepEqual(spec,before);
  }
});

test('TV5 reduced combo keeps three legible amounts and one soft flash',()=>{
  api.stopBattleFx();api.reduce(true);
  const rect={l:950,r:1030,t:350,b:430};
  for (const dmg of [128,112,90]) api.playBattleFx({special:'teamJudgment',targets:[{rect,dmg}]});
  const labels=api.items().filter(o=>o.kind==='num');
  assert.deepEqual(Array.from(labels,o=>o.text),['128','112','90']);
  assert.equal(new Set(labels.map(o=>o.y)).size,3);
  assert.equal(api.items().filter(o=>o.kind==='rect').length,1);
});

test('TV5 a finishing hit can still find the drawn guest after removal from the turn queue',()=>{
  const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
  const keyOfActor=vm.runInNewContext(ui.slice(ui.indexOf('const keyOfActor ='),ui.indexOf('const allyImg ='))+'keyOfActor',{
    g:{battleActors:()=>[],battle:{dmg:{hitActors:[{id:'guide:west',k:'guide'}]}}},
    crewBattleKey:c=>c.k
  });
  assert.equal(keyOfActor('guide:west'),'guide');
  assert.equal(keyOfActor('you'),'you');
  assert.equal(keyOfActor('absent'),'absent');
});
