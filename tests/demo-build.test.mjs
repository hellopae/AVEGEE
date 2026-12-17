import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Each node:test file runs in a separate process. Load the real modules under the demo URL.
globalThis.Image = class {};
globalThis.location = {search:'?demo=1'};
const target = await import('../src/build-target.js');
const {createGame, loadSave, clearSave} = await import('../src/game.js');
const {STATIONS, FRONTIER, returnsToFrontier} = await import('../src/data.js');
const slots = await import('../src/save-slots.js');
const travel = await import('../src/zone-travel.js');
const {beginMapTravel} = await import('../src/map-travel.js');
const {townNearbyAction} = await import('../src/town-map.js');
const {beginCourtOnboarding} = await import('../src/onboarding.js');
const {teamManageHtml} = await import('../src/team-hud.js');
const {questOwnerButtonHtml} = await import('../src/quest-panels.js');
const {questMarkers} = await import('../src/side-quests.js');
const {lampOwned} = await import('../src/lamp.js');
const {t} = await import('../src/i18n.js');
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');

test('full defaults and debug harness survive, demo is opt-in on the web', async () => {
  assert.equal(target.BUILD_TARGET, 'demo');
  for (const search of ['', '?demo=0', '?test=1']) {
    globalThis.location.search = search;
    const full = await import('../src/build-target.js?full'+search);
    assert.equal(full.BUILD_TARGET, 'full');
    for (const s of STATIONS) assert.ok(full.stationAllowed(s.k));
    assert.ok(full.zoneAllowed('cyberhell'));
  }
  globalThis.location.search = '?demo=1';
  const debug = ui.slice(ui.lastIndexOf('if (!isDemo) {'),ui.indexOf('// Review pages'));
  for (const isDemo of [true,false]) {
    const window = {}, g = {};
    runInNewContext(debug, {window,g,isDemo,playGateScene(){},playRyujinScene(){},playCerberusScene(){},openBossPier(){},playCaveScene(){},camera:{}});
    if (isDemo) assert.deepEqual(Object.keys(window),[]);
    else { assert.equal(window.G,g);assert.equal(typeof window.__sceneToClient,'function'); }
  }
  assert.match(ui,/if \(!isDemo\) window\.__room = R/);
  assert.match(ui,/if \(!isDemo && new URLSearchParams.*'perf'/);
});

test('demo refuses all crossings even with unlocked bosses, gates, ports or an active save', () => {
  const g = createGame();
  const gates = {th:true,asia:true,west:true,cyberhell:true};
  g.bossCleared = {...gates};
  g.zoneEvents.th = {frontierBreach:'cleared'};
  const r = travel.DUNGEON_ROUTES[0];
  g.zoneTravel = {version:1,ports:{...gates},visited:{...gates},active:{route:r.id,checkpoint:3,cleared:r.checkpoints.map(c=>c.id)}};
  assert.equal(travel.dungeonStatus(g),null);
  const copy = createGame();
  assert.ok(copy.restore(g.snapshot()));
  assert.equal(copy.zoneTravel.active,null);
  assert.deepEqual(copy.zoneTravel.visited,{th:true});
  assert.deepEqual(copy.zoneTravel.ports,{th:true});
  g.zoneTravel.active=null;
  Object.assign(g.player,g.harbourPoint());
  assert.deepEqual(g.zonesOpen(),[]);
  assert.deepEqual(travel.harbourDestinations(g),[]);
  assert.deepEqual(travel.openDungeonRoutes(g),[]);
  for (const zone of ['asia','west','cyberhell']) {
    assert.equal(g.canMoveZone(zone),false);
    assert.equal(g.beginBorderDungeon(zone),false);
    for (const mode of ['boat','walk','frontier-return','dungeon']) {
      assert.equal(travel.canTravelZone(g,zone,mode),false);
      assert.equal(beginMapTravel(g,zone,{mode}),false);
    }
    assert.equal(g.moveZone(zone),false);
    const data = {...g.snapshot(),zone};
    assert.equal(slots.supportedSave(data),false);
    assert.equal(g.restore(data),false);
    assert.equal(g.zone,'th');
  }
  Object.assign(g.player,{x:FRONTIER.x,y:FRONTIER.y});
  assert.equal(townNearbyAction(g,null,null),null);
});

test('demo uses only the first arrival and cauldron, with tea for recovery only', () => {
  const g=createGame();
  g.saveSlot=null;
  beginCourtOnboarding(g);
  g.coin=9999;g.level=10;g.bossCleared.th=true;
  g.magic.lamp.owned=true;
  g.gameCompleted=true;
  assert.equal(lampOwned(g),false);
  assert.equal(questOwnerButtonHtml(g,'nira'),'');
  assert.deepEqual(questMarkers(g),[]);
  assert.doesNotMatch(teamManageHtml(g,()=>''),/data-team-eat|data-team-rest|personnel-tab-workers/);
  assert.equal(g.startTraining('dab','yama'),null);
  assert.equal(g.beginFireTraining('yama'),null);
  assert.equal(g.startSwordPractice(),null);
  assert.equal(g.finishMinigame('krata',true),false);
  assert.equal(g.jail(g.queue[0].id),false);
  g.spawnSoul();
  assert.equal(g.queue.length,1);
  assert.equal(g.recommendedBuild(),'krata');
  for (const def of STATIONS.filter(s=>s.k!=='krata')) {
    assert.equal(target.roomAllowed(def.k,false),false,def.k);
    assert.equal(g.buildLocked(def.k),true,def.k);
    assert.equal(g.build(def.k),false,def.k);
    assert.equal(townNearbyAction(g,null,def),null,def.k);
  }
  assert.ok(target.roomAllowed('tea',true));
  assert.ok(target.roomAllowed('krata',false));
  assert.ok(g.build('krata'));
  assert.deepEqual(g.trialDestinations().map(s=>s.def.k),['krata']);
  assert.equal(g.recommendedBuild(),null);
  assert.match(ui,/STATIONS.filter\(s => s.cost > 0 && stationAllowed\(s.k\)\)/);
  assert.match(ui,/isDemo \? BAG_SECTIONS : \[\.\.\.BAG_SECTIONS, 'lamp'\]/);
  assert.match(ui,/reader.innerHTML = isDemo \? guideHtml/);
  assert.match(ui,/if \(!roomAllowed\(k, emergency\)\) return/);
  assert.match(ui,/isDemo && k === 'krata'.*\? \[\]/);
  assert.match(ui,/!isDemo && drills\[k\]/);
  assert.match(ui,/!isDemo && k === 'krata' && g.crew.some/);
});

test('demo migration, active slot, legacy fallback and replay cannot touch full saves', () => {
  const g=createGame(), raw=JSON.stringify(g.snapshot());
  const original = new Map([['avegee.save.v2',raw],['avegee.save.active-slot.v1','2'],['avegee.save.slot.1.v1',raw]]);
  const data=new Map(original);
  const storage = {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage});
  try {
    assert.equal(slots.readActiveSlot(),null);
    assert.equal(loadSave(),null);
    assert.equal(slots.migrateLegacySave().migrated,false);
    assert.equal(loadSave(1),null);
    g.coin=731;
    assert.ok(g.save());
    assert.equal(slots.migrateLegacySave().migrated,true);
    assert.equal(loadSave(1).coin,731);
    assert.ok(slots.selectSaveSlot(1));
    g.saveSlot=1;g.coin++;
    assert.ok(g.save());
    assert.equal(loadSave(1).coin,732);
    assert.ok(clearSave(1));
    assert.equal(slots.migrateLegacySave().migrated,false);
    assert.equal(loadSave(1),null);
    assert.deepEqual(new Map([...data].filter(([k])=>k.startsWith('avegee.save.'))),original);
  } finally {
    if(before)Object.defineProperty(globalThis,'localStorage',before);
    else delete globalThis.localStorage;
  }
});

test('winning frontierBreach waits for both comics and opens only Demo End, losing never does', () => {
  const code = ui.slice(ui.indexOf('function afterBreachBattle('),ui.indexOf('function showDemoEnd('));
  for (const isDemo of [false,true]) {
    const g=createGame(), timers=[], screens=[];
    g.queueStory('c1-guard-arrival');g.queueStory('z1-guard-name');
    const after=runInNewContext(code+'\nafterBreachBattle',{isDemo,g,returnsToFrontier,dlg:{open:false},storyPlaying:false,
      setTimeout:fn=>timers.push(fn),showDemoEnd:()=>screens.push('end'),openFrontierWalk:()=>screens.push('map')});
    after('lose',{kind:'frontierBreach',over:'lose'});
    assert.equal(timers.length,0);
    after('win',{kind:'frontierBreach',over:'win'});
    for(const key of ['c1-guard-arrival','z1-guard-name']){
      assert.equal(g.storyQueue[0].key,key);
      timers.shift()();
      assert.deepEqual(screens,[]);
      g.completeStory();
    }
    timers.shift()();
    assert.deepEqual(screens,[isDemo?'end':'map']);
    assert.equal(timers.length,0);
  }
  assert.match(ui,/disabled data-demo-wishlist/);
  assert.match(ui,/\[data-demo-replay\].*onclick = restart/);
  assert.match(ui,/\[data-demo-home\].*onclick = goMenu/);
  assert.equal(t('demo.replay'),'เล่นเดโมอีกครั้ง');
});

test('a real demo victory never creates a boss hearing that would block the ending', () => {
  const g=createGame();
  g.saveSlot=null;
  g.zoneEvents.th={devaTest:'cleared',frontierBreach:'pending'};
  g.setFrontierTeam('taan');
  const b=g.startFrontierBreach();
  assert.ok(b);
  for(let i=0;i<40 && !b.over;i++) {
    if(b.pendingWave) {g.advanceFrontierBreachWave();continue;}
    const foe=b.foes.find(f=>f.hp>0);
    foe.hp=1;b.selectedFoeId=foe.id;
    for(const enemy of b.foes)enemy.atk=[0,0];
    g.battleAct('atk');
  }
  assert.equal(b.over,'win');
  assert.equal(g.endBattle().kind,'frontierBreach');
  const restored=createGame();
  assert.ok(restored.restore(g.snapshot()));
  for(const game of [g,restored]){
    assert.equal(game.casesDone,0);
    assert.equal(game.frontierBreachStatus(),'cleared');
    assert.ok(!game.bossJustice?.active);
    assert.deepEqual(game.storyQueue.map(p=>p.key),['c1-guard-arrival','z1-guard-name']);
  }
});
