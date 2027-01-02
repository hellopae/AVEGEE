import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { FRONTIER } from '../src/data.js';
import { createGame } from '../src/game.js';
import { frontierWalkable, frontierSegmentClear, frontierPath, frontierSnap } from '../src/frontier-navigation.js';
import { FRONTIER_COURTYARD_ART } from '../src/frontier-courtyard-art.js';
import { clearFrontierSession, frontierExits, frontierSession, makeFrontierWalk } from '../src/frontier.js';
import * as shipped from '../src/dungeon-view.js';
import { patches } from '../src/route-blockout/baked.js';
import { ROUTE_GEOMETRY } from '../src/route-geometry.js';
import { compareSceneryDepth, stripPiece } from '../src/route-scenery.js';
import { beginMapTravel, cancelMapTravel, finishMapTravel } from '../src/map-travel.js';
import { canTravelZone, dungeonStatus } from '../src/zone-travel.js';

// These traced post caps belong to the hand-cut map, still available at ?blockout=0.
const previousLocation = globalThis.location;
globalThis.location = {search:'?blockout=0'};
const { dungeonNavigation, dungeonSnap } = await import('../src/dungeon-view.js?fn1-legacy');
if (previousLocation === undefined) delete globalThis.location; else globalThis.location = previousLocation;

const WIDTH = 1672, HEIGHT = 941;
const point = ([x,y]) => [(x+.5)/WIDTH,(y+.5)/HEIGHT];
const pixels = (a,b) => Math.hypot((a[0]-b[0])*WIDTH,(a[1]-b[1])*HEIGHT);
const PAIRS = {
  'th:asia': [
    [[494,382],[494,370]], [[504,583],[501,575]], [[502,589],[501,575]],
    [[1240,862],[1240,851]],
  ],
  'asia:west': [
    [[751,733],[751,715]], [[835,753],[835,739]], [[993,751],[993,742]],
    [[1054,781],[1054,772]],
  ],
  'west:cyberhell': [
    [[1271,385],[1262,384]], [[1272,385],[1262,384]], [[652,436],[652,425]],
  ],
  th: [[[280,412],[280,435]], [[229,485],[248,487]]],
  asia: [[[80,514],[80,506]], [[28,507],[28,502]], [[135,512],[135,505]]],
  west: [[[60,509],[60,500]], [[150,511],[150,497]], [[27,511],[27,495]]],
  cyberhell: [[[449,711],[449,682]], [[548,734],[548,700]], [[460,690],[462,680]]],
};

for (const [scene,pairs] of Object.entries(PAIRS)) {
  test(`FN1 ${scene}: post caps reject a tap and diagonal push, while the floor accepts both`, () => {
    const nav = scene.includes(':') ? dungeonNavigation(scene) : null;
    const walkable = p => nav ? nav.walkable(p) : frontierWalkable(scene,...p);
    const clear = (from,to) => nav ? nav.clear(from,to) : frontierSegmentClear(scene,from,to);
    const spawn = nav ? ROUTE_GEOMETRY[scene].corridor[0] : [.485,.35];
    let seed = 29;
    const jitter = () => {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      return (seed/2**32-.5)*.4;
    };
    for (const [cap,floor] of pairs) {
      const blocked=point(cap), base=point(floor);
      for (let i=0;i<12;i++) {
        assert.equal(walkable(point(cap.map(v=>v+jitter()))), false, `cap ${cap}`);
        assert.equal(walkable(point(floor.map(v=>v+jitter()))), true, `floor ${floor}`);
      }
      const path=nav ? nav.path(spawn,base) : frontierPath(scene,spawn,base);
      assert.deepEqual(path.at(-1),base);
      assert.ok(path.every((p,i)=>clear(path[i-1] ?? spawn,p)));
      assert.equal(clear(base,blocked),false);
      const snapped=nav ? dungeonSnap(blocked,scene) : frontierSnap(scene,blocked);
      assert.ok(walkable(snapped));
      assert.ok(pixels(snapped,blocked) <= pixels(base,blocked)+1);
      assert.deepEqual(nav ? dungeonSnap(base,scene) : frontierSnap(scene,base),base);
      if (nav) {
        assert.deepEqual(nav.path(base,blocked),[]);
        const moved=nav.move(base,[blocked[0]+3/WIDTH,blocked[1]]);
        assert.ok(walkable(moved));
        assert.notDeepEqual(moved,blocked);
      } else {
        const stopped=frontierPath(scene,spawn,blocked).at(-1);
        assert.ok(walkable(stopped));
        assert.ok(pixels(stopped,blocked)<=pixels(base,blocked)+1);
      }
    }
  });
}

test('FN1 th:asia: on the shipped blockout map, feet on an old cap are blocked or behind a nearer piece', () => {
  const nav = shipped.dungeonNavigation('th:asia'), layers = patches.flatMap(p => p.layers);
  for (const [[x,y]] of PAIRS['th:asia']) {
    if (!nav.walkable(point([x,y]))) continue;
    assert.ok(layers.some(a => !a.stripDepth && a.x<=x && a.x+a.w>x && a.y<=y && a.y+a.h>y && a.depth>y+1), `cap ${x},${y}`);
  }
});

const WEBPS = {
  'th:asia':'western-terrace-end-rail.webp', 'asia:west':'falls-near-rail.webp',
  'west:cyberhell':'merchant-bridge-near-rail.webp', th:'west-steps-rail.webp',
  asia:'left-walkway-rail.webp', west:'left-snow-rail.webp', cyberhell:'southwest-metal-rail.webp',
};
for (const [scene,filename] of Object.entries(WEBPS)) {
  test(`FN1 ${scene}: rail strips draw over both characters at and behind the base`, () => {
    const route=ROUTE_GEOMETRY[scene];
    const art=(route?.scenery.layers ?? FRONTIER_COURTYARD_ART[scene].foreground).find(a=>a.src.endsWith(filename));
    assert.ok(existsSync(new URL('../'+art.src,import.meta.url)));
    const [width,height]=route?.scenery.size ?? [WIDTH,HEIGHT];
    const strips=stripPiece({x:art.x/width,w:art.w/width},art.stripDepth,art.w,height);
    assert.equal(strips.length,Math.ceil(art.w/art.stripDepth.unit));
    assert.ok(Math.abs(strips.at(-1).x+strips.at(-1).w-(art.x+art.w)/width)<1e-10);
    for (const rail of [strips[0],strips.at(-1)]) {
      const sorted=(dy,actor) => [{id:'rail',y:rail.depth,fg:true},{id:actor,y:rail.depth+dy}]
        .sort((a,b)=>compareSceneryDepth(a.y,b.y,a.fg,b.fg)).map(x=>x.id);
      for (const actor of ['yama','nira']) {
        assert.deepEqual(sorted(-1/height,actor),[actor,'rail']);
        assert.deepEqual(sorted(0,actor),[actor,'rail']);
        assert.deepEqual(sorted(1/height,actor),['rail',actor]);
      }
    }
  });
}

function gameAt(zone) {
  const g=createGame();
  g.zone=zone;
  g.save=()=>true;
  g.onChange=()=>{};
  g.zoneTravel.visited={th:true,asia:true,west:true,cyberhell:true};
  g.zoneTravel.ports={};
  g.zoneEvents={th:{},asia:{},west:{},cyberhell:{}};
  Object.assign(g.player,{x:FRONTIER.x,y:FRONTIER.y});
  return g;
}

test('GT: ordinary return commits through its own journey and keeps the destination harbour and T8c events untouched', t => {
  Object.defineProperty(globalThis,'Image',{value:class {},configurable:true,writable:true});
  t.after(()=>delete globalThis.Image);
  for (const [from,to] of [['asia','th'],['west','asia']]) {
    const g=gameAt(from);
    assert.equal(g.moveZone(to),false,'a direct town move cannot use the left crossing');
    assert.equal(beginMapTravel(g,to,{mode:'walk'}),false);
    assert.equal(beginMapTravel(g,'cyberhell',{mode:'frontier-return'}),false);
    g.player.x=0;
    assert.equal(beginMapTravel(g,to,{mode:'frontier-return'}),false);
    g.player.x=FRONTIER.x;
    assert.equal(beginMapTravel(g,to,{mode:'frontier-return'}),true);
    assert.equal(cancelMapTravel(g),true);
    assert.equal(g.zone,from);
    assert.equal(beginMapTravel(g,to,{mode:'frontier-return'}),true);
    g.pendingRecovery={};
    assert.equal(finishMapTravel(g),false);
    assert.equal(g.zone,from);
    g.pendingRecovery=null;
    assert.equal(beginMapTravel(g,to,{mode:'frontier-return'}),true);
    assert.equal(finishMapTravel(g),true);
    assert.equal(g.zone,to);
    assert.equal(g.pendingZone.returnWalk,false);
    assert.equal(g.zoneTravel.ports[to],undefined);
    assert.equal(g.storyQueue.some(s=>/guard-signal|fire|father-cave|col-pass/.test(s.key)),false);
    assert.equal(finishMapTravel(g),false);
  }
});

function walkingView(g, testContext, start) {
  const inputs=new Map(), events=new Map();
  let frame, time=0;
  testContext.mock.method(globalThis.performance,'now',()=>time);
  const context=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{
    get:(self,key)=>self[key] ?? (()=>{}), set:()=>true,
  });
  const canvas={
    width:WIDTH, height:HEIGHT, getContext:()=>context,
    getBoundingClientRect:()=>({width:WIDTH,height:HEIGHT,left:0,top:0}),
    addEventListener:(event,fn)=>inputs.set(event,fn),
    removeEventListener:event=>inputs.delete(event),
  };
  const globals={
    Image:class {},
    devicePixelRatio:1,
    addEventListener:(event,fn)=>events.set(event,fn),
    removeEventListener:event=>events.delete(event),
    requestAnimationFrame:fn=>{frame=fn;return 1;},
    cancelAnimationFrame:()=>{},
  };
  const restore=new Map();
  for (const [key,value] of Object.entries(globals)) {
    restore.set(key,Object.getOwnPropertyDescriptor(globalThis,key));
    Object.defineProperty(globalThis,key,{value,configurable:true,writable:true});
  }
  clearFrontierSession();
  const player=frontierSession(g.zone).player;
  if(start) [player.x,player.y]=start;
  const trips=[];
  const view=makeFrontierWalk(canvas,g,{bg:'',kinds:[],wave:1,alive:()=>true,exits:{
    back:(...args)=>trips.push(args),
    forward:to=>trips.push([to,'dungeon']),
    gate:()=>trips.push(['gate']),
  }});
  testContext.after(()=>{
    view.destroy();
    for(const [k,desc] of restore) if(desc)Object.defineProperty(globalThis,k,desc);else delete globalThis[k];
  });
  view.start();
  const tick = async (ms) => {
    for (let t=0;t<ms;t+=40) {
      frame(time+=40);
      await Promise.resolve();
    }
  };
  return {trips, player, tick,
    tap([x,y]) { inputs.get('pointerdown')({clientX:x*WIDTH,clientY:y*HEIGHT}); },
    key(type,key) { events.get(type)({type,key,target:{tagName:'BODY'},preventDefault(){}}); },
  };
}

for (const [zone,previous,next] of [['asia','th','west'],['west','asia','cyberhell']]) {
  test(`GT ${zone}: actual courtyard input arms each exit separately and cannot leave during battle or recovery`, async t => {
    const g=gameAt(zone);
    g.bossCleared[zone]=true;
    const descriptor=frontierExits(g,{});
    const left=descriptor.find(e=>e.id==='left').point;
    const view=walkingView(g,t,left);
    await view.tick(800);
    assert.deepEqual(view.trips,[],'remount at a marker does not bounce');
    view.tap([.26,.51]);
    await view.tick(2500);
    view.key('keydown','a');
    await view.tick(2500);
    view.key('keyup','a');
    assert.deepEqual(view.trips,[[previous,'frontier-return']]);
    await view.tick(1200);
    assert.equal(view.trips.length,1);
    view.tap([.5,.90]);
    g.battle={};
    await view.tick(6500);
    assert.equal(view.trips.length,1);
    g.battle=null;
    g.pendingRecovery={};
    await view.tick(400);
    assert.equal(view.trips.length,1);
    g.pendingRecovery=null;
    await view.tick(1000);
    assert.deepEqual(view.trips,[[previous,'frontier-return'],[next,'dungeon']]);
  });

  test(`GT ${zone}: destination visit, boss lock and both sides of the seized arc`, () => {
    const g=gameAt(zone), calls=[];
    const exits=frontierExits(g,{back:(...args)=>calls.push(args),forward:to=>calls.push([to,'dungeon'])});
    const left=exits.find(e=>e.id==='left'), bottom=exits.find(e=>e.id==='bottom');
    delete g.zoneTravel.visited[previous];
    assert.equal(left.status().open,false);
    assert.equal(bottom.status().open,false);
    assert.equal(beginMapTravel(g,previous,{mode:'frontier-return'}),false);
    g.zoneTravel.visited[previous]=true;
    g.bossCleared[zone]=true;
    assert.equal(left.status().open,true);
    assert.equal(bottom.status().open,true);
    assert.equal(g.beginBorderDungeon(next),true);
    assert.equal(dungeonStatus(g).checkpoint,0);
    assert.equal(canTravelZone(g,next),false);
    assert.equal(left.status().open,false,'an active forward route cannot be bypassed');
    assert.equal(g.leaveBorderDungeon(),true);
    g.zoneEvents.cyberhell.cyberSala='cleared';
    assert.equal(left.status().fire,null);
    assert.equal(bottom.status().fire,undefined);
    assert.equal(beginMapTravel(g,previous,{mode:'frontier-return'}),false);
    g.zoneEvents[zone][zone==='asia'?'signalAsia':'signalWest']='cleared';
    left.status().fire();
    assert.deepEqual(calls,[[previous,'walk']]);
    assert.equal(bottom.status().open,false);
    g.zoneEvents.cyberhell.signalClose='cleared';
    left.status().fire();
    bottom.status().fire();
    assert.deepEqual(calls,[[previous,'walk'],[previous,'frontier-return'],[next,'dungeon']]);
  });

  test(`GT ${zone}: pointer walking respects each lock before, during and after seizure`, async t => {
    const g=gameAt(zone);
    const view=walkingView(g,t);
    const exits=frontierExits(g,{});
    const left=exits.find(e=>e.id==='left').point, bottom=exits.find(e=>e.id==='bottom').point;
    delete g.zoneTravel.visited[previous];
    view.tap(left);
    await view.tick(5500);
    assert.deepEqual(view.trips,[],'unvisited left destination');
    view.tap(bottom);
    await view.tick(6500);
    assert.deepEqual(view.trips,[[undefined,'dungeon']],'the locked forward exit gives the existing notice');

    g.zoneTravel.visited[previous]=true;
    g.bossCleared[zone]=true;
    g.zoneEvents.cyberhell.cyberSala='cleared';
    view.tap(left);
    await view.tick(6500);
    assert.equal(view.trips.length,1,'own lord still controlled');
    view.tap(bottom);
    await view.tick(6500);
    assert.equal(view.trips.length,1,'outward route closes during seizure');
    g.zoneEvents[zone][zone==='asia'?'signalAsia':'signalWest']='cleared';
    view.tap(left);
    await view.tick(6500);
    assert.deepEqual(view.trips.at(-1),[previous,'walk']);
    g.zoneEvents.cyberhell.signalClose='cleared';
    view.tap(bottom);
    await view.tick(6500);
    view.tap(left);
    await view.tick(6500);
    assert.deepEqual(view.trips.slice(1),[[previous,'walk'],[next,'dungeon'],[previous,'frontier-return']]);
  });
}

test('FN1: a remounted courtyard relocates an old foot position near the same rail', async t => {
  const g=gameAt('asia'), cap=point([80,514]);
  const view=walkingView(g,t,cap);
  await view.tick(40);
  assert.deepEqual([view.player.x,view.player.y],frontierSnap('asia',cap));
  assert.ok(pixels([view.player.x,view.player.y],cap)<10);
});

test('FN1: changed modules and the UI entry use the current cache keys', () => {
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const imports=JSON.parse(html.match(/<script type="importmap">\s*([\s\S]+?)<\/script>/)[1]).imports;
  for(const name of ['frontier-rail-art','frontier-courtyard-art','frontier-courtyard-nav','frontier-navigation',
    'frontier-layout-th-asia','frontier-layout-asia-west','frontier-layout-west-cyberhell','border12-wall-bands',
    'frontier','dungeon-view','route-scenery','ui','game','map-travel','zone-travel']) {
    // Check the FN1 part after validating the release suffixes that follow it.
    const release={ui:'-east27-contact27-words28-menus29-combat30-results31-court32-review33-move34-en41-en43-forge2-indoor1-vo9-rb1-fps44-fps45-fps46-fps47-fps48-fps49-fps50-fps51-fps55-fx2-fps57-fps58',
      game:'-east27-review33-en41-rb1-wc1','zone-travel':'-rb1','map-travel':'-review33',frontier:'-fps44-fps45-fps49','dungeon-view':'-sp1-wk2-fps53-fps44-fps45-fps49-fps50-fps51-fps54','route-scenery':'-fps45-fps49'}[name]||'';
    const current=imports[`./src/${name}.js`];
    assert.ok(current.endsWith(release),name);
    const url=current.slice(0,current.length-release.length);
    if(name==='ui') assert.match(url,/-dr1b2-tw3c-tw3d-tw3e(?:-fa2b?)?(?:-fa2c)?(?:-fa2d)?(?:-fa2e)?(?:-fa2f)?-av4dec14-tv5r1a-tv5r1b-tv5r1c-tv6p-tv6p1b(?:-tv6v(?:-tv6w(?:-tv6p2-tv6r3-sd5-sd7)?)?)?(?:-fb5b1)?(?:-sf1)?(?:-cb1)?$/);   // FA2 extends the ui.js key
    assert.match(url.replace(/-history1$/, '').replace(/-cb1$/, '').replace(/-sf1$/, '').replace(/-fb5b1$/, '').replace(/-av4dec14(?:-tv5r1a(?:-tv5r1b(?:-tv5r1c(?:-tv6p(?:-tv6p1b(?:-tv6v(?:-tv6w(?:-tv6p2-tv6r3-sd5-sd7)?)?)?)?)?)?)?)?$/, '').replace(/-dr1b2(?:-tw3c-tw3d-tw3e)?(?:-fa2b?)?(?:-fa2c)?(?:-fa2d)?(?:-fa2e)?(?:-fa2f)?$/,''),/20261210-fn1(?:-t1-handbook)?(?:-pf3(?:-r2)?)?(?:-ul1)?(?:-tw1)?(?:-20261211-tw2)?(?:-tj2)?(?:-dr1b1-icons)?$/);   // later releases extend the FN1 cache keys
  }
  const entry=html.match(/<script type="module" src="(src\/ui.js\?[^"]+)"/)[1];
  assert.equal('./'+entry,imports['./src/ui.js']);
});
