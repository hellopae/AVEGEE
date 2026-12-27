import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {imageMeta} from './helpers/image-meta.mjs';
import {CREW, GUARD, MERCHANT, MOB, ZONES, ZONE_EVENTS} from '../src/data.js';
import {ALL_CASES} from '../src/cases.js';
import {QUEST_CASES} from '../src/quest-cases.js';
import {SITA_CASE} from '../src/z1-events.js';
import {Z2_SOUL_SPRITE} from '../src/z2-events.js';
import {Z3_SOUL_SPRITE} from '../src/z3d-cases.js';
import {Z3_KIN_SPRITE} from '../src/z3g-kin.js';
import {Z4C_SOUL_SPRITE} from '../src/z4c-cases.js';
import {DEDICATED_SPIRIT_ART, SPIRIT_ARCHETYPES} from '../src/regional-spirits.js';
import {devaMapActors} from '../src/deva-map.js';
import {boundFrontierKey} from '../src/boss-justice.js';
import {breachApproachActors,breachCrowdActors} from '../src/breach-approach.js';
import {YAMA_POSES} from '../src/yama-pose-assets.js';
import {NIRA_RIG_WALK} from '../src/nira-rig-assets.js';
import {WORKER_RIGS} from '../src/worker-rig-assets.js';
import {WORKER_REGION_RIGS} from '../src/worker-region-rig-assets.js';
import {TH_WALK_PARTS,TH_WALK_SRC} from '../src/worker-meal-rig-assets.js';
import {crewWalkSheet,storyWalkSheet} from '../src/crew-walk-assets.js';
import {enemyWalkReady,enemyVerticalReady} from '../src/enemy-walk-assets.js';
import {mapTravelPose} from '../src/map-travel.js';
import {artUrl,bindZone,drawActorWalk,soulKey,SPIRIT_KINDS} from '../src/art.js';
import {bossWalkMotion,drawBossArrival,drawMapMob} from '../src/scene.js';

const meta = path => imageMeta(new URL('../'+path,import.meta.url));
const zones = ZONES.map(z=>z.k);
const directions = ['up','down','left','right'];

test('EV11b every mobile cast member has real walk frames or an individually named art request',()=>{
  const audit=readFileSync(new URL('../walk-audit.md',import.meta.url),'utf8');
  const exceptions = new Set();
  for (const row of audit.split('\n').filter(line=>line.startsWith('| `'))) {
    const key=row.split('`')[1];
    exceptions.add(key);
    for (const [,src] of row.matchAll(/`(img\/[^`]+)`/g)) assert.ok(meta(src).width>0,src);
  }
  const missing=new Set([...Object.keys(DEDICATED_SPIRIT_ART),'spirit-graduate',
    ...SPIRIT_ARCHETYPES.map(k=>'spirit-'+k),
    ...Array.from({length:SPIRIT_KINDS},(_,i)=>soulKey(i+1)),
    ...[...ALL_CASES,...QUEST_CASES,SITA_CASE].map(c=>soulKey(c.sp)),
    ...[Z2_SOUL_SPRITE,Z3_SOUL_SPRITE,Z3_KIN_SPRITE,Z4C_SOUL_SPRITE].flatMap(Object.values)]);
  for(const zone of zones){
    const deva=devaMapActors({zone,zoneEventStatus:()=>'pending',devaVisits:{[zone]:{phase:'descending'}}});
    for (const a of deva) if (a.moving) {
      const v=meta(artUrl(a.art+'-walk-vertical','png',zone));
      assert.deepEqual([v.width,v.height,v.hasAlpha],[896,400,true]);
    }
    const bound=boundFrontierKey({zone,art:'boss-frontier-'+zone});
    for(const [rig,dirs] of [[YAMA_POSES[zone].book,directions],[NIRA_RIG_WALK[zone],['left','right']]]){
      assert.ok(meta(rig.src).hasAlpha);
      for(const dir of dirs)assert.equal(rig.clips['walk-'+dir].length,8);
    }
    const worker=WORKER_RIGS[zone].walk, side=WORKER_REGION_RIGS[zone];
    assert.ok(meta(worker.src).hasAlpha && meta(zone==='th'?TH_WALK_SRC:side.walkSrc).hasAlpha);
    assert.equal((zone==='th'?TH_WALK_PARTS:side.walk).length,8);
    for(const row of [4,5])assert.equal(worker.rows[row].length,4);

    const cast=new Set([MERCHANT.img,...CREW.map(c=>'crew-'+c.k),GUARD.img,'zone-boss',...MOB.kinds.map(m=>m.img)]);
    if(bound)cast.add(bound);
    if(zone==='west')cast.add('boss-tester');
    if(zone==='asia')cast.add('char-musashi-asia');
    if(zone==='west')cast.add('char-home67');
    for(const event of ZONE_EVENTS[zone]){
      for(const actor of [...breachApproachActors(zone,event.k),...breachCrowdActors(zone,event.k)])
        if(actor.sway)cast.add(actor.art);
    }
    for(const key of cast){
      const sheet=crewWalkSheet(key,zone)||storyWalkSheet(key,zone);
      if(!sheet && !enemyWalkReady(key)){missing.add(key);continue;}
      const sideSrc=artUrl(key+'-walk','png',zone),sideMeta=meta(sideSrc);
      if(sheet){
        assert.equal(sideSrc,sheet.src);
        assert.equal(new Set(sheet.frames.map(f=>f.x)).size,4);
        for(const f of sheet.frames)assert.ok(f.w>0 && f.h>0 && f.x+f.w<=sideMeta.width && f.y+f.h<=sideMeta.height,sideSrc);
      }else{
        assert.equal(sideMeta.width,4*sideMeta.height,key);
        assert.ok(enemyVerticalReady(key),key);
      }
      const v=meta(artUrl(key+'-walk-vertical','png',zone));
      assert.ok(v.hasAlpha && v.width%4===0 && v.height%2===0,key);
    }
  }
  assert.deepEqual(missing,exceptions);
});

function recorder(t) {
  const old=globalThis.Image;
  t.after(()=>{globalThis.Image=old;});
  globalThis.Image=class {
    set src(url){
      this.path=url.split('?')[0];
      const {width,height}=meta(this.path);
      this.naturalWidth=width;this.naturalHeight=height;this.complete=true;
      this.onload?.();
    }
  };
  const images=[],scales=[];
  const ctx={save(){},restore(){},beginPath(){},ellipse(){},fill(){},translate(){},rotate(){},
    scale(x,y){scales.push([x,y]);},drawImage(im,...args){images.push([im.path,...args]);}};
  return {ctx,images,scales};
}

test('EV11a arrival follows the route over skipped frames, alternates boots, turns and stands',t=>{
  const {ctx,images,scales}=recorder(t);
  const walk={started:1000,duration:2400,path:[[100,100],[100,20],[20,20],[100,20]]};
  function paint(d,reduced=false,zone='th'){
    images.length=scales.length=0;
    const pose=bossWalkMotion(walk,1000+d*10);
    drawBossArrival(ctx,pose.x,pose.y,80,0,zone,pose,reduced);
    return pose;
  }
  for(const d of [0,14,28,42,79]){
    assert.equal(paint(d).direction,'up');
    const phase=Math.floor(d/14)%4;
    assert.deepEqual(images[0].slice(0,3),['img/crew-walk-vertical/th/zone-boss.webp',phase*224,200]);
    assert.equal(scales.some(([x])=>x<0),phase>=2);
  }
  for(const zone of zones){
    assert.equal(paint(112,false,zone).direction,'left');
    assert.equal(images[0][0],storyWalkSheet('zone-boss',zone).src);
    assert.deepEqual(scales.at(-1),[-1,1]);
    assert.equal(paint(210,false,zone).direction,'right');
    assert.deepEqual(scales.at(-1),[1,1]);
    assert.equal(paint(240,false,zone).moving,false);
    assert.equal(images[0][0],zone==='asia' ? 'img/talk/liangang-asia-normal.webp' : artUrl('zone-boss','png',zone));
  }
  paint(42,true);
  assert.equal(images[0][0],'img/zone-boss.webp');
});

test('EV11b city mobs and controlled patrols select directional strips, Nira turns on the pier path',t=>{
  const {ctx,images}=recorder(t);
  bindZone(()=>'th');
  for(const {img:key} of MOB.kinds){
    const actor={x:30,y:100};
    drawMapMob(ctx,actor,key,80,0,'th',false);
    actor.x-=14;
    drawMapMob(ctx,actor,key,80,100,'th',false);
    assert.equal(images.at(-1)[0],artUrl(key+'-walk'));
    actor.y+=14;
    drawMapMob(ctx,actor,key,80,200,'th',false);
    assert.equal(images.at(-1)[0],artUrl(key+'-walk-vertical'));
    drawMapMob(ctx,actor,key,80,500,'th',false);
    assert.doesNotMatch(images.at(-1)[0],/walk/);
  }
  for(const key of ['crew-taan','crew-plerng','crew-boon','crew-dam','crew-kan']){
    assert.ok(drawActorWalk(ctx,key,0,0,80,14,-1,'left'));
    assert.equal(images.at(-1)[0],artUrl(key+'-walk'));
  }
  const approach=progress=>mapTravelPose({mode:'boat',phase:'approach',progress,
    pier:{x:0,y:0},waterY:10,niraPath:[[100,100],[0,100],[0,0]]}).reader;
  assert.equal(approach(.25).face,-1);
  assert.equal(approach(.75).direction,'up');
  assert.equal(approach(1).moving,false);
});

test('EV11b real courtyard loop draws the waiting army and the controlled crew in one place (FB13-EV1a: no pacing)',async t=>{
  const {makeFrontierWalk,clearFrontierSession}=await import('../src/frontier.js');
  const {ctx,images}=recorder(t);
  const context=new Proxy(ctx,{get:(obj,key)=>obj[key]??(()=>{})});
  context.createLinearGradient=context.createRadialGradient=()=>({addColorStop(){}});
  context.measureText=()=>({width:20});
  const canvas=()=>({width:1200,height:800,getContext:()=>context,
    getBoundingClientRect:()=>({width:1200,height:800}),addEventListener(){},removeEventListener(){}});
  let step;
  const browser={devicePixelRatio:1,document:{createElement:canvas},addEventListener(){},removeEventListener(){},
    requestAnimationFrame(fn){step=fn;return 1;},cancelAnimationFrame(){}};
  for(const [key,value] of Object.entries(browser)){
    const old=globalThis[key];
    t.after(()=>{globalThis[key]=old;});
    globalThis[key]=value;
  }
  bindZone(()=>'th');
  for(const invasionKey of ['frontierBreach','signalTh']){
    clearFrontierSession();
    const view=makeFrontierWalk(canvas(),{zone:'th',guard:null},{kinds:[],wave:1,alive:()=>true,invasionKey});
    try{
      view.start();
      images.length=0;
      const start=performance.now();
      for(let i=0;i<5;i++)step(start+140*i);
      const army=images.filter(([src])=>/mob-|crew-(?!nira|guard)/.test(src));
      assert.ok(army.length,invasionKey);
      // the same pictures at the same places in every frame: five frames add no new spot (the idle breath may change the height by a few pixels)
      const places=new Set(army.map(a=>`${a[0]}@${Math.round(a.length>6?a[5]:a[1])}`));
      assert.ok(places.size<=army.length/5+1,`${invasionKey} ${places.size} spots from ${army.length} draws`);
    }finally{view.destroy();}
  }
});

test('FB5 A4: merchant, deva and bound event routes drive four anchored frames and stop at the endpoint', async t=>{
  const {merchantRunMotion}=await import('../src/side-quests.js');
  const {drawEventTraveler}=await import('../src/scene.js');
  const {bossJusticeActors}=await import('../src/boss-justice.js');
  const {DEVA_DESCENT_MS}=await import('../src/deva-map.js');
  const {revisedImageUrl}=await import('../src/asset-preload.js');
  const {ctx,images,scales}=recorder(t);
  function check(key,zone,pose,dir,phase) {
    assert.equal(pose.direction,dir);
    assert.equal(pose.moving,true);
    const vertical=dir==='up'||dir==='down';
    const path=artUrl(key+(vertical?'-walk-vertical':'-walk'),'png',zone);
    assert.equal(revisedImageUrl(path),path+'?v=fb5a4');
    assert.deepEqual(meta(path),{format:'webp',width:vertical?896:2760,height:vertical?400:700,hasAlpha:true});
    drawEventTraveler(ctx,key,pose,80,0,zone,false);
    const [file,x,y,w,h,,top,,height]=images.at(-1);
    assert.equal(file,path);
    assert.deepEqual([x,y,w,h],vertical?[224*phase,dir==='up'?200:0,224,200]:[690*phase,0,690,700]);
    assert.equal(top+height,vertical?pose.y:0);
    if(!vertical)assert.equal(scales.at(-1)[0],dir==='left'?-1:1);
  }
  const path=[[200,200],[200,144],[200,200],[144,200],[200,200]];
  for(const zone of zones){
    const journey={running:true,path,runMs:0,z4TownVersion:3};
    const c={zone,art:'boss-frontier-'+zone,pick:{},path,returnPath:path.toReversed(),escortDuration:224,returnDuration:224};
    const g={zone,merchantJourney:{[zone]:journey},bossJustice:{active:'case',ledger:{case:c}}};
    for(const [i,dir] of directions.entries())for(let phase=0;phase<4;phase++){
      c.elapsed=i*56+phase*14+7;
      journey.runMs=c.elapsed/224*6000;
      check('merchant',zone,merchantRunMotion(g),dir,phase);
      for(c.phase of ['escort','return']){
        const [a]=bossJusticeActors(g);
        // FB13-AR2: the captive is drawn with the untied court picture; the walk strips still carry ropes and are not used for him (walk-audit.md)
        assert.equal(a.art,'boss-justice/frontier-court-'+zone);
        check('boss-justice/frontier-bound-'+zone,zone,a.motion,c.phase==='escort'?dir:['left','right','up','down'][i],phase);
      }
    }
    journey.runMs=6000;
    const stopped=merchantRunMotion(g);
    assert.equal(stopped.moving,false);
    for(const reduced of [true,false]){
      drawEventTraveler(ctx,'merchant',{...stopped,moving:reduced},80,0,zone,reduced);
      assert.equal(images.at(-1)[0],'img/merchant.webp');
    }
  }
  for(const [zone,arrived,dir] of [['west',false,'up'],['west',true,'right'],['asia',false,'down']]){
    const visit={phase:'descending',arrived,elapsed:300};
    const g={zone,zoneEventStatus:()=>'pending',devaVisits:{[zone]:visit},devaDescentStartedAt:100};
    const [a]=devaMapActors(g,100+DEVA_DESCENT_MS/2);
    check(a.art,zone,a,dir,Math.floor(a.distance/14)%4);
    visit.phase='waiting';
    assert.equal(devaMapActors(g)[0].moving,false);
  }
});
