import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createGame} from '../src/game.js';
import {FRONTIER} from '../src/data.js';
import {readSaveSlot, selectSaveSlot, validSlot, slotKey} from '../src/save-slots.js';
import {DUNGEON_ROUTES, beginDungeon, dungeonStatus, nextDungeonEncounter, resolveDungeonEncounter} from '../src/zone-travel.js';
import {DUNGEON_CHECKPOINTS, DUNGEON_EXIT, dungeonPoint, dungeonSnap, dungeonFollowerRest, dungeonGuideRest} from '../src/dungeon-view.js';
import {pendingBossGuideGrant} from '../src/boss-guides.js';
import {bossJusticeActive} from '../src/boss-justice.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

globalThis.Image=class {};
const storage = new Map();
Object.defineProperty(globalThis,'localStorage',{value:{
  getItem:key=>storage.get(key)??null, setItem:(key,value)=>storage.set(key,value)
}, configurable:true});
const ui = readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
function section(start,end) {
  const a=ui.indexOf(start), b=ui.indexOf(end,a+1);
  assert.ok(a>=0 && b>a,start);
  return ui.slice(a,b);
}

// Run the production slot loader, startPlay, queue dispatcher, road callbacks and save handlers.
// Replace painting, clocks and the DOM so each step (including deferred close events) is observable.
const uiFunction = name => section('function '+name+'(', '\n}\n')+'\n}';
function page() {
  const g=createGame(), dlg=new EventTarget(), heroProfile={hidden:true}, events=[], handlers={}, timers=[];
  let tick, view;
  const noop=()=>{};
  const show=name=>{assert.ok(!dlg.open,'overlap opening '+name);dlg.open=true;events.push(name);};
  dlg.querySelector=()=>({});
  dlg.close=()=>{dlg.open=false; timers.push(()=>dlg.dispatchEvent(new Event('close')));};
  const drain=()=>{while(timers.length)timers.shift()();};
  const other=name=>()=>{dlg.close();dlg.open=true;events.push(name);};
  const deps={g,dlg,bossJusticeActive,ov:{querySelector:noop},heroProfile,createGame,validSlot,readSaveSlot,selectSaveSlot,dungeonStatus,pendingBossGuideGrant,
    FRONTIER,openBorder:()=>show('gate'),
    splashVideo:{pause:noop},splashEl:{},titleEl:{classList:{add:noop}},unlock:noop,schedulePartyWarmup:noop,
    warmHitArt:noop,resume:noop,updatePlay:noop,refresh:noop,frame:noop,requestAnimationFrame:noop,sceneMusic:noop,
    preloadZone:()=>Promise.resolve(),bgm:noop,beginCourtOnboarding:noop,openIntro:()=>show('intro'),onDlgClose:noop,
    openStoryNotice:()=>show('notice'),showPendingStory:()=>show('story'),openBattleReward:()=>show('reward'),
    openDiscovery:()=>show('discovery'),openDefeatRecovery:()=>show('recovery'),
    setTimeout:fn=>timers.push(fn),setInterval:fn=>{tick=fn;return 1;},clearInterval:()=>{tick=null;},
    addEventListener:(key,fn)=>{handlers[key]=fn;},sessionStorage:{removeItem:noop},location:{reload:noop},
    hideBattlePlace:noop,holdScene:noop,dungeonSceneLoad:()=>null,
    modal:(html,bind,cls)=>{show(cls);bind(dlg);},
    mountDungeonView:(el,game,options)=>{view=options;return noop;},
    openBag:other('bag'),openSettings:other('settings'),openHelp:other('help'),openBorderTeam:other('team'),
    openMerchant:other('merchant'),openBorderPavilion:other('rest'),onTravelProfileClose:noop,
    openHeroProfile:()=>{heroProfile.hidden=false;events.push('profile');},
    pauseDlg:{querySelector:()=>({})},openPause:()=>events.push('pause'),openFrontierWalk:()=>events.push('gate')
  };
  const api=new Function(...Object.keys(deps),[
    'let started=false, splashDone=false, last, saveAt, dlgGen=0, storyPlaying=false, storyScheduled=false, rewardOpen=false, borderGateLatched=false;',
    uiFunction('updateFrontierFab'),
    section('let resumeRoad = null;', 'function keepRoadBehind()'),
    uiFunction('openDungeon'),
    section('g.onChange = () => {', "dlg.addEventListener('close', () => setTimeout(drawCoach"),
    uiFunction('startPlay'),
    section('function enterSaveSlot(id)', 'function openSaveSlots('),
    uiFunction('goMenu'),
    ui.split('\n').find(line=>line.startsWith("addEventListener('pagehide'")),
    'return {enterSaveSlot,openDungeon,offRoad,goMenu,updateFrontierFab};'
  ].join('\n'))(...Object.values(deps));
  return {g,events,dlg,...api, get view(){return view;},hide:()=>handlers.pagehide(),
    async enter(){assert.ok(api.enterSaveSlot(1));await Promise.resolve();drain();},
    wait(){drain();for(let n=0;n<6;n++)tick?.();},
    next(){dlg.close();drain();api.updateFrontierFab();g.onChange();drain();}};
}
const xy=([x,y])=>({x,y});
async function load() {const p=page();await p.enter();return p;}
async function onTrail(r=DUNGEON_ROUTES[0],ready=false) {
  const g=createGame();
  g.zone=r.from; g.bossCleared[r.from]=true;
  Object.assign(g.player,{x:FRONTIER.x,y:FRONTIER.y});
  g.bossGuides.zones[r.from]={won:true,welcomed:true,following:true};
  assert.ok(beginDungeon(g,r.to));
  if(ready) for(const c of r.checkpoints) assert.ok(resolveDungeonEncounter(g,nextDungeonEncounter(g).token,true),c.id);
  g.saveSlot=1; assert.ok(g.save());
  const p=await load();
  const game=p.g;
  game.syncDiscoveries();
  for(const id of game.discoveryQueue) game.discoverySeen[id]=true;
  game.discoveryQueue=[];
  p.openDungeon();
  const a=game.zoneTravel.active;
  const hero=dungeonSnap(dungeonPoint(ready ? .78 : .035,r.id),r.id);
  a.position=xy(hero);
  a.guidePosition=xy(dungeonGuideRest(hero,dungeonFollowerRest(hero,r.id),[hero[0]+.025,hero[1]],r.id));
  return p;
}

for(const route of DUNGEON_ROUTES) for(const ready of [false,true]) {
  test('RB1 A1/A8: pagehide restores '+route.id+' ready='+ready,async()=>{
    const p=await onTrail(route,ready), a=p.g.zoneTravel.active;
    assert.notDeepEqual(readSaveSlot(1).data.zoneTravel.active.position,a.position);
    p.hide();
    const q=await load(), restored=q.g.zoneTravel.active;
    assert.deepEqual(q.events,['dungeon-dialog']);
    assert.equal(restored.route,route.id);
    assert.equal(dungeonStatus(q.g).ready,ready);
    assert.deepEqual(restored.position,a.position);
    assert.deepEqual(restored.guidePosition,a.guidePosition);
    assert.ok(q.g.bossGuideFollowing());
    const hero=[a.position.x,a.position.y], nira=dungeonFollowerRest(hero,route.id);
    assert.deepEqual(dungeonSnap(hero,route.id),hero);
    assert.ok(Math.hypot(hero[0]-nira[0],hero[1]-nira[1])<.12);
    assert.notDeepEqual(nira,hero);
    assert.notDeepEqual(xy(nira),restored.guidePosition);
  });
}
test('RB1 A1/A2: home and pagehide keep the trail under its own menus and profile',async()=>{
  for(const action of ['pause','profile','bag','settings','merchant','rest','menu']){
    const p=await onTrail();
    if(action==='merchant')p.view.onMerchant();
    else if(action==='rest')p.view.onRest();
    else if(action==='menu')p.view.onMenu();
    else p.view.onHud(action);
    p.wait();
    if(action==='pause')p.goMenu();else p.hide();
    const q=await load();
    assert.deepEqual(q.events,['dungeon-dialog'],action);
    assert.deepEqual(q.g.zoneTravel.active.position,p.g.zoneTravel.active.position);
  }
});

test('RB1 A3: interrupted fight requires a retry, reload on win keeps one payout and the defeated checkpoint',async()=>{
  const p=await onTrail(), g=p.g;
  g.zoneTravel.active.position=xy(DUNGEON_CHECKPOINTS[0]);
  const old=g.startDungeonEncounter(0).dungeonToken, coin=g.coin;
  p.hide();
  const q=await load(), h=q.g;
  assert.deepEqual(q.events,['dungeon-dialog']);
  assert.equal(h.battle,null);
  assert.equal(h.mobs.some(m=>m.dungeonToken),false);
  assert.equal(h.coin,coin);
  assert.equal(dungeonStatus(h).checkpoint,0);
  assert.equal(resolveDungeonEncounter(h,old,true),false);
  const b=h.startDungeonEncounter(0);
  assert.notEqual(b.dungeonToken,old);
  b.foes.forEach(f=>{f.hp=1;f.atk=[0,0];});
  h.battleAct('atk');
  assert.equal(b.over,'win');
  assert.ok(h.coin>coin);
  assert.equal(readSaveSlot(1).data.zoneTravel.active.checkpoint,1,'the first save with loot includes the win');
  for(const end of [false,true]){
    if(end) h.endBattle();
    q.hide();
    const again=await load(), k=again.g;
    assert.equal(k.coin,h.coin);
    assert.equal(k.exp,h.exp);
    assert.equal(dungeonStatus(k).checkpoint,1);
    assert.equal(k.startDungeonEncounter(0),null);
    assert.deepEqual(again.events,['reward']);
    k.pendingReward=null;again.next();
    while(k.discoveryQueue.length){assert.ok(k.acknowledgeDiscovery(k.discoveryQueue[0]));again.next();}
    assert.equal(again.events.at(-1),'dungeon-dialog');
  }
});
test('RB1 A4/A7: court, town, building, leaving the trail and unmarked legacy saves stay off the road',async()=>{
  for(const place of ['gate','town','building','leave','legacy']){
    const p=await onTrail();
    if(place==='gate') p.offRoad();
    if(place==='town'||place==='building'){p.dlg.close();p.wait();if(place==='building')p.dlg.open=true;}
    if(place==='leave')p.view.onLeave();
    p.hide();
    if(place==='legacy'){
      const data=readSaveSlot(1).data;delete data.zoneTravel.active.onRoad;
      storage.set(slotKey(1),JSON.stringify(data));
    }
    const q=await load();
    assert.equal(!!dungeonStatus(q.g),place!=='leave',place);
    assert.deepEqual(q.events,[],place);
    assert.ok(!q.g.zoneTravel.active?.onRoad,place);
    if(place==='gate'){
      q.updateFrontierFab();
      assert.deepEqual(q.events,['gate']);
    }
  }
});
test('RB1 A5: defeat before and after endBattle, tea recovery and crossing clear the marker',async()=>{
  const p=await onTrail(), g=p.g;
  g.zoneTravel.active.position=xy(DUNGEON_CHECKPOINTS[0]);
  g.startDungeonEncounter(0).over='lose';
  for(const end of [false,true]){
    if(end)g.endBattle();
    p.hide();
    const q=await load();
    assert.equal(q.g.pendingRecovery.stage,'return');
    assert.ok(!q.g.zoneTravel.active.onRoad);
    assert.deepEqual(q.events,['recovery']);
    q.g.completeTeaRecovery();q.hide();assert.deepEqual((await load()).events,[]);
  }
  const c=await onTrail(DUNGEON_ROUTES[0],true);
  c.g.zoneTravel.active.position=xy(DUNGEON_EXIT);
  Object.assign(c.g.bossGuides.zones.th,{following:false,farewell:true});
  c.g.onChange=()=>{}; // zone preload is outside the road UI
  assert.ok(c.g.moveZone('asia'));c.hide();
  const next=await load();assert.equal(next.g.zone,'asia');
  assert.equal(next.g.zoneTravel.active,null);assert.ok(!next.view);
});
test('RB1 A6: queued story, notice, reward and discovery precede a single mount, fresh keeps intro',async()=>{
  const p=await onTrail();
  p.g.queueStory('c1-guard-arrival');
  p.g.notices.push('lamp-low');
  p.g.pendingReward={coin:15,items:[],exp:0};
  p.g.discoveryQueue.push('item:lotus');
  p.hide();
  const q=await load();
  assert.deepEqual(q.events,['story']);
  for(const [clear,expected] of [
    [()=>q.g.storyQueue.shift(),'notice'],[()=>q.g.notices.shift(),'reward'],
    [()=>q.g.pendingReward=null,'discovery'],[()=>q.g.discoveryQueue.shift(),'dungeon-dialog']
  ]){
    assert.ok(!q.view);
    clear();q.next();assert.equal(q.events.at(-1),expected);
  }
  q.g.onChange();assert.equal(q.events.length,5);
  storage.delete(slotKey(1));
  assert.deepEqual((await load()).events,['intro']);
});
test('RB1: cache keys cover all changed modules, aliases and the entry script',()=>{
  for(const name of ['ui','game','zone-travel','sfx'])
    assert.match(assertModuleRelease('src/'+name+'.js',undefined,null,{entry:name==='ui'}),/-rb1(?:-|$)/);
});
