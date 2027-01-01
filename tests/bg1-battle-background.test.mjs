import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createGame} from '../src/game.js';
import {CHALLENGE_STORY_KEY} from '../src/data.js';
import {battleBackground,COLOSSEUM_BACKGROUND} from '../src/battle-background.js';
import {BATTLE_FLOORS,floorLine,roadBattlePosition} from '../src/battle-floor.js';
import {scenes} from '../src/battle-light-scenes.js';
import {SCENE_FX,sceneFxFor,scenePieceRect} from '../src/scene-fluid-fx.js';
import {sceneBackgroundBox} from '../src/scene-atmosphere.js';
import {beginDungeon,dungeonPatrols} from '../src/zone-travel.js';
import {dungeonCheckpointProgress,dungeonPoint} from '../src/dungeon-view.js';
import {routeChallengeCamp} from '../src/route-geometry.js';
import {assertModuleRelease,assertStylesheetRelease} from './helpers/release-imports.mjs';

const layout=JSON.parse(readFileSync(SCENE_FX.layout,'utf8'));
const roads=[
  ['asia','west','img/frontier-route/battle-border-23-v1.webp','img/frontier-route/zone2-3-v5/arena-battle.webp'],
  ['west','cyberhell','img/frontier-route/battle-border-34-v1.webp','img/frontier-route/zone3-4-v3/arena-battle.webp'],
];

function journey(zone,to) {
  const g=createGame();
  g.save=()=>true;
  g.onChange=()=>{};
  g.zone=zone;
  g.bossCleared[zone]=true;
  g.zoneEvents[zone]={[CHALLENGE_STORY_KEY[zone]]:'cleared'};
  assert.ok(beginDungeon(g,to));
  return g;
}
function clearWave(g) {
  const b=g.battle;
  for (const f of b.foes) { f.hp=1; f.atk=[0,0]; }
  for (let i=0;i<20 && !b.pendingWave && !b.over;i++) {
    g.selectFoe(b.foes.find(f=>f.hp>0).id);
    assert.ok(g.battleAct('atk'));
    g.finishBattleCommand();
  }
}

for (const [zone,to,picture,legacy] of roads) {
  const route=zone+':'+to;
  test(route+' selects by road in either direction and recognises old camp battles',()=>{
    assert.ok(existsSync(legacy));
    assert.equal(routeChallengeCamp(route).battleBackground,picture);
    const old={kind:'zoneEvent',challenge:true,wave:6,worldBackground:legacy};
    assert.equal(battleBackground(to,old),picture);
    assert.equal(battleBackground(to,{worldBackground:legacy}),picture);
    for (const id of [route,to+':'+zone]) {
      for (const suffix of [':0:1',':patrol:2:4']) {
        assert.equal(battleBackground('west',{kind:'mob',dungeonToken:id+suffix}),picture);
      }
      assert.equal(battleBackground('west',{kind:'zoneEvent',challenge:true},null,id),picture);
      assert.equal(battleBackground('west',{kind:'mob',dungeonToken:'old'},null,id),picture);
    }
    const other=roads.find(row=>row[0]!==zone);
    assert.equal(battleBackground(zone,old,null,other[0]+':'+other[1]),other[2]);
  });

  for (const mode of ['checkpoint','patrol','chase']) test(route+' '+mode+' battle and reward use the same image',()=>{
    const g=journey(zone,to), patrol=dungeonPatrols(route)[0];
    const progress=mode==='patrol'?patrol.progress:dungeonCheckpointProgress(route)[0];
    const [x,y]=dungeonPoint(progress,route);
    g.zoneTravel.active.position={x,y};
    const b=g.startDungeonEncounter(mode==='patrol'?{patrol:patrol.id}:mode==='chase'?{chased:true}:0);
    assert.ok(b?.dungeonToken);
    assert.equal(b.worldBackground,picture);
    assert.equal(battleBackground(g.zone,b,g.player),picture);
    clearWave(g);
    assert.equal(b.over,'win');
    g.endBattle();
    assert.equal(g.pendingReward.background,picture);
  });

  test(route+' legacy camp image is replaced through subsequent waves and the final receipt',()=>{
    const g=journey(zone,to);
    g.challengeOf().checkpoint=5;
    const b=g.startChallenge();
    assert.equal(b.worldBackground,picture);
    b.worldBackground=legacy;
    for(let wave=6;wave<=10;wave++){
      assert.equal(b.wave,wave);
      assert.equal(battleBackground(g.zone,b,g.player),picture);
      clearWave(g);
      if(wave<10) assert.ok(g.advanceZoneEventWave(true));
    }
    assert.equal(b.over,'win');
    assert.equal(b.summary.background,picture);
    g.endBattle();
    assert.equal(g.pendingReward.background,picture);
  });

  test(route+' restoring a game saved during the camp trial resumes at the saved checkpoint with new art',()=>{
    const g=journey(zone,to);
    g.challengeOf().checkpoint=5;
    g.startChallenge().worldBackground=legacy;
    // Ordinary game snapshots retain the route and checkpoint, not the live combat object.
    const restored=createGame();
    restored.save=()=>true;
    assert.ok(restored.restore(JSON.parse(JSON.stringify(g.snapshot()))));
    assert.equal(restored.zoneTravel.active.route,route);
    const b=restored.startChallenge();
    assert.equal(b.wave,6);
    assert.equal(b.worldBackground,picture);
    assert.equal(battleBackground(restored.zone,b,restored.player),picture);
  });

  test(route+' stone floor, two colours and painted fluid frames',()=>{
    assert.ok(existsSync(picture));
    assert.ok(roadBattlePosition(picture));
    const art=BATTLE_FLOORS[picture], scene=sceneFxFor(layout,picture);
    assert.deepEqual([art.w,art.h],[1672,941]);
    assert.deepEqual(scene.size,[art.w,art.h]);
    for (const [w,h] of [[1440,900],[390,844]]) {
      assert.equal(floorLine(picture,w,h),h*.5);
      const box=sceneBackgroundBox(w,h,art.w,art.h,roadBattlePosition(picture));
      assert.ok(scene.pieces.some(p=>{
        const [x,,width]=scenePieceRect(p,box,scene.size);
        return p.kind==='rect' && Math.min(x+width,w)-Math.max(x,0)>20;
      }), 'a moving cascade stays in the crop at '+w);
    }
    const points=scenes[picture].points;
    const [left,right]=zone==='asia'?['sun','ice']:['ice','fire'];
    assert.ok(points.some(p=>p.x<art.w/2 && p.tone===left));
    assert.ok(points.some(p=>p.x>art.w/2 && p.tone===right));
    for(const name of zone==='west'?['waterfall-ice.webp','lavafall.webp']:['waterfall-ice.webp']){
      assert.ok(scene.pieces.some(p=>p.sheet===name && p.frames===8 && p.fps>0));
    }
    for(const {rect:[,y,,h]} of scene.pieces) assert.ok(y+h<art.h*art.top);
  });
}

test('An active road alone cannot replace the town, border gate, colosseum, water cave, practice or Zone 1 art',()=>{
  for(const zone of ['asia','west','cyberhell']) {
    const bg=b=>battleBackground(zone,b,{},'west:cyberhell');
    for (const kind of ['frontier','frontierBreach']) assert.equal(bg({kind}),'img/frontier-route/battle-gate-'+zone+'-v1.webp');
    for (const kind of ['mob','zoneEvent','zoneBoss']) assert.equal(bg({kind}),'img/theme-v4/arena-'+zone+'.webp');
    assert.equal(bg({kind:'zoneEvent',eventKey:'colS3'}),COLOSSEUM_BACKGROUND);
    assert.equal(bg({kind:'zoneEvent',sceneBiome:'water-cave'}),'img/z1-events/bg-cave-asia.webp');
    const yard='img/rooms-wide/'+zone+'-dab.webp';
    assert.equal(bg({kind:'practice',worldBackground:yard}),'img/minigames/yard-'+zone+'.webp');
    assert.equal(battleBackground(zone,{kind:'zoneEvent',challenge:true,worldBackground:yard},{}),yard);
  }
  for(const sceneBiome of ['border','cave']){
    const url=battleBackground('th',{kind:'zoneEvent',sceneBiome,dungeonToken:'th:asia:2:1'});
    assert.equal(url,'img/frontier-route/battle-'+sceneBiome+'-v1.webp');
    assert.equal(roadBattlePosition(url),null);
  }
  assert.deepEqual(Object.keys(scenes).sort(),Object.keys(BATTLE_FLOORS).sort());
});

test('BG1 versions follow the two-part prefix and the pinned combat stylesheet prefix',()=>{
  const html=readFileSync('index.html','utf8');
  for (const name of ['battle-background','battle-floor','battle-light','battle-light-scenes','ui','game','frontier-layout-asia-west','frontier-layout-west-cyberhell']) {
    const prefix = {ui:'asia1-questrewards-qjournal1-history1-personnel1-resources1-play1-road1',game:'asia1-questrewards'}[name];
    const version = assertModuleRelease('src/'+name+'.js',html,null,{entry:name==='ui'});
    assert.match(version,prefix ? new RegExp('[?]v=(?:r52-)?20261110-'+prefix+'-bg1-') : /\?v=(?:r52-)?\d+-\w+-bg1(?:-|$)/);
  }
  assert.match(assertStylesheetRelease('src/battle-turns.css',html),/\?v=20261106-kocrew-home-slots-bg1-/);
});
