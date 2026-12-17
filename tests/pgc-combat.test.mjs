import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createGame} from '../src/game.js';
import {SUMMONER_KEYS} from '../src/lamp.js';
import {bossGuideCombatant, bossGuidePoseKey, bossGuideState} from '../src/boss-guides.js';
import {actorStanding, RECOVERY_MS} from '../src/actor-recovery.js';
import {teamAtlasFace} from '../src/battle-facing.js';
import {poseFrame, poseRecord, drawAnimatedSprite} from '../src/combat-sprites.js?v=night-v1';
import {koRestMs} from '../src/battle-ko.js';
import {drawSummonPose, summonAttack, summonContacts, warmSummon} from '../src/summon-motion.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const raw = read('img/combat-animation-v1/manifest.json');
const manifest = JSON.parse(raw);
const sprites = manifest.sprites;
globalThis.fetch = async () => ({ok:true,json:async()=>manifest});
const pending = [];
globalThis.Image = class {
  set src(url) { this.path=url.split('?')[0]; pending.push(this); }
};

test('PG-C all lamp dashes load the actual attack, never a cast sheet',async()=>{
  assert.equal(SUMMONER_KEYS.length,12);
  for(const key of SUMMONER_KEYS){
    const {sheet,mode,face}=summonAttack(key);
    assert.equal(mode,'attack');
    assert.equal(face,key==='kumanthong'?1:-1);
    const rec=poseRecord(sprites,sheet,mode), a=rec.modes.attack;
    const ready=warmSummon(key,'helper:attack');
    await new Promise(resolve=>setImmediate(resolve));
    const image=pending.shift();
    assert.equal(image.path,rec.src,key);
    assert.equal(drawAnimatedSprite({},sheet,mode,0,0,100,0,face),false);
    image.onload();
    assert.ok(await ready);
    const cells=[];
    const ctx={save(){},restore(){},translate(){},scale(x){assert.equal(x,face);},
      drawImage(im,x,y,w,h){assert.equal(im,image);cells.push(x/w+y/h*rec.cols);}};
    let ms=0;
    for(const time of a.durations){
      assert.ok(drawAnimatedSprite(ctx,sheet,mode,0,0,100,ms,face));
      ms+=time;
    }
    assert.deepEqual(cells,a.frames);
    assert.equal(new Set(cells).size,6,key);
  }
});

for(const [key,mode,hit,cell] of [['yomathat','heavy',390,3],['liangang','group',470,4],['eirlin','heavy',390,3],['kumanthong','guard',420,4],['thor','group',470,4],['jormungandr','group',470,4],['lucifer','heavy',390,3]]){
  test('PG-C cast contact and recovery '+key,async()=>{
    const {sheet,face}=summonAttack(key), rec=poseRecord(sprites,sheet,mode);
    const ready=warmSummon(key,'helper:move');
    await new Promise(resolve=>setImmediate(resolve));
    const image=pending.shift();
    assert.equal(image.path,rec.src);
    const src={x:100,feet:320,h:140};
    assert.equal(drawSummonPose({},key,src,0),null);
    image.onload();
    assert.ok(await ready);
    assert.deepEqual(summonContacts(key,[1,2],390),[hit,hit]);
    const cells=[];
    const ctx={save(){},restore(){},translate(){},scale(x){assert.equal(x,face);},
      drawImage(im,x,y,w,h){assert.equal(im,image);cells.push(x/w+y/h*rec.cols);}};
    for(const age of [-hit,-1,0])assert.ok(drawSummonPose(ctx,key,src,age));
    assert.deepEqual(cells,[0,cell-1,cell]);
    assert.equal(drawSummonPose(ctx,key,src,rec.modes[mode].durations.reduce((a,b)=>a+b)-hit),null);
  });
}

function expedition(zone,force=false){
  const g=createGame();g.save=()=>true;g.onChange=()=>{};
  g.zone=force?'cyberhell':zone;
  Object.assign(bossGuideState(g,zone),{won:true,following:!force,farewell:force});
  g.startBattle({id:200,who:'test',deserved:4,resist:true});
  Object.assign(g.battle,{expeditionParty:true,home67Guest:force});
  return g;
}
for(const [zone,key] of Object.entries({th:'boss:th:zone-boss',asia:'foe:char-musashi-asia',west:'guide:home67'})){
  test('PG-C guest stays down across turns, outside roster and revival, with original rest deadline '+zone,()=>{
    const force=zone==='west',g=expedition(zone,force);
    const guest=g.battleActors().find(a=>a.guestGuide);
    assert.equal(bossGuidePoseKey(guest),key);
    for(const mode of ['attack','hurt','ko']){
      assert.ok(poseRecord(sprites,key,mode).modes[mode].frames.length>1);
      assert.equal(teamAtlasFace(key,mode),force?1:-1);
    }
    assert.ok(g.battleParticipant(guest));
    const now=Date.now();
    assert.ok(g.downActor(guest,now));
    assert.equal(g.downActor(guest),false);
    assert.deepEqual(g.battleFallen(),[guest]);
    assert.ok(!g.battleActors().includes(guest) && !g.roster[guest.id]);
    g.inventory.phoenixFeather=1;
    assert.deepEqual(g.phoenixTargets(),[]);
    assert.ok(g.phoenixWhy(guest.id));
    assert.equal(g.confirmBattleCommand('phoenixFeather',guest.id),false);
    assert.equal(g.inventory.phoenixFeather,1);
    g.battle.summoned={key:'kumanthong',left:3};
    g.battle.actorId='summon:kumanthong';
    assert.ok(g.confirmBattleCommand('helper:move'));
    assert.equal(guest.morale,0);
    assert.deepEqual(g.battleFallen(),[guest]);
    assert.equal(guest.recoverUntil,now+RECOVERY_MS);
    g.battle.over='win';g.endBattle();
    const copy=createGame();copy.save=()=>true;
    assert.ok(copy.restore(JSON.parse(JSON.stringify(g.snapshot()))));
    const resting=bossGuideCombatant(copy,force);
    assert.equal(resting.recoverUntil,now+RECOVERY_MS);
    assert.ok(!actorStanding(resting));
    resting.recoverUntil=Date.now()-1;
    assert.equal(bossGuideCombatant(copy,force).morale,50);
    assert.ok(actorStanding(resting));
    assert.ok(!copy.roster[guest.id]);
  });
}

test('PG-C only an accompanying guard joins the expedition, and an expired rest cannot revive a guest mid-battle',()=>{
  const g=expedition('th'), guide=bossGuideCombatant(g);
  const guard=g.guard={id:'th:guard',k:'guard',morale:100,homeZone:'th'};
  assert.equal(g.battleParticipant(guard),false);
  g.battle.guardGuest=true;
  assert.ok(g.battleParticipant(guard));
  assert.ok(!g.battleParticipant({...guard}));
  const now=Date.now();
  assert.ok(g.downActor(guard,now));
  assert.equal(guard.recoverUntil,now+RECOVERY_MS);
  assert.ok(g.downActor(guide,Date.now()-RECOVERY_MS-10));
  assert.deepEqual(g.battleFallen(),[guard,guide]);
  assert.deepEqual(g.revivableFallen(),[]);
  g.updateActorRecovery(now+RECOVERY_MS+1);
  assert.equal(guard.morale,0);
  assert.equal(guide.morale,0);
  g.battle=null;
  g.updateActorRecovery(now+RECOVERY_MS+1);
  assert.equal(guard.morale,50);
  assert.equal(bossGuideCombatant(g).morale,50);
});

const teamFalls = {
  'yama:asia':['asia/yama',420],
  'crew:asia:nira':['asia/nira',395],
  'crew:asia:guard':['asia/guard',388],
  'crew:th:guard':['th/guard',380],
  'yama:west':['west/yama',420],
  'crew:west:nira':['west/nira',377],
  'yama:cyberhell':['cyberhell/yama',414],
  'crew:cyberhell:nira':['cyberhell/nira',381],
  'crew:th:taan':['th/taan',331],
  'crew:th:dam':['th/dam',355],
  'crew:th:plerng':['th/plerng',387],
  'crew:th:boon':['th/boon',357],
  'crew:th:kan':['th/kan',376],
  'crew:asia:taan':['asia/taan',334],
  'crew:asia:dam':['asia/dam',352],
  'crew:asia:plerng':['asia/plerng',353],
  'crew:asia:kan':['asia/kan',393],
  'crew:asia:boon':['asia/boon',356],
  'crew:west:guard':['west/guard',326],
  'crew:west:taan':['west/taan',360],
  'crew:west:plerng':['west/plerng',382],
  'crew:west:kan':['west/kan',419],
  'crew:west:boon':['west/boon',411],
  'crew:west:dam':['west/dam',376],
  'crew:cyberhell:guard':['cyberhell/guard',374],
  'crew:cyberhell:taan':['cyberhell/taan',329],
  'crew:cyberhell:dam':['cyberhell/dam',389],
  'crew:cyberhell:plerng':['cyberhell/plerng',421],
  'crew:cyberhell:kan':['cyberhell/kan',383],
  'crew:cyberhell:boon':['cyberhell/boon',389],
};

test('PG1–PG9 register five-frame falls for all 32 team members',()=>{
  const expected=['yama:th','crew:th:nira',...Object.keys(teamFalls)].map(k=>k+':ko');
  assert.equal(expected.length,32);
  assert.deepEqual(Object.keys(sprites).filter(k=>/^(crew|yama):.*:ko$/.test(k)).sort(),expected.sort());
  for(const [key,[path,bodyHeight]] of Object.entries(teamFalls)){
    assert.deepEqual(sprites[key+':ko'],{
      src:'img/team-combat-v1/'+path+'-ko.webp',frameWidth:640,frameHeight:512,
      cols:5,rows:1,anchor:[320,484],bodyHeight,
      modes:{ko:{frames:[0,1,2,3,4],durations:[70,70,80,80,1000]}},
    },key);
    assert.equal(teamAtlasFace(key,'ko'),1);
  }
});

test('PG-C seven pilot records, five-cell KO holds and cache identities',()=>{
  for(const [key,rec] of Object.entries(JSON.parse(read('docs/art-reviews/2026-12-14-pg1-pilot/records.json'))))
    assert.deepEqual(sprites[key],rec,key);
  for(const key of ['yama:th','crew:th:nira','guide:home67',...Object.keys(teamFalls)]){
    const rec=poseRecord(sprites,key,'ko'),a=rec.modes.ko;
    assert.deepEqual([0,70,140,220,299,300,1800,99999].map(t=>poseFrame(t,a.frames,a.durations)),[0,1,2,3,3,4,4,4]);
    assert.equal(koRestMs(rec),300);
    assert.equal(koRestMs(rec,true),0);
  }
  const tag='-fc'+createHash('sha1').update(raw).digest('hex').slice(0,8);
  assert.ok(read('src/combat-sprites.js').includes('-pgc-pg2-pg3-pg4-pg5-pg6-pg7-pg8-pg9'+tag));
  for(const name of ['asset-preload','game','ui','battle-fx','battle-facing','summon-motion','boss-guides','battle-dash','combat-sprites']){
    const url=assertModuleRelease('src/'+name+'.js',undefined,null,{entry:name==='ui'});
    assert.ok(url.includes('-pgc'),name);
    if(['combat-sprites','asset-preload','ui'].includes(name))assert.ok(url.includes('-pg2-pg3-pg4-pg5-pg6-pg7-pg8-pg9'),name);
    if(name==='combat-sprites')assert.ok(url.includes(tag));
  }
});
