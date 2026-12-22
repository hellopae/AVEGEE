import test from 'node:test';
import assert from 'node:assert/strict';
import {mesh} from '../src/route-blockout/mesh.js';
import {rooms,roomCuts} from '../src/route-blockout/rooms.js';
import {roomBlockout} from '../src/route-blockout/room-floor.js';
import {roomLighting} from '../src/route-blockout/room-light.js';
import {resetAfterGpuLoss} from '../src/gpu-budget.js';
import {wideStationRoom} from '../src/room-art-assets.js';
import {TH_CANTEEN_ROOM,canteenServerPoint,walkSegmentInside} from '../src/room.js';
import {canteenCookPose} from '../src/canteen.js';
import {polygonContains} from './helpers/room-floor.mjs';

const planFor=key=>roomBlockout('th',key,rooms[key].image,'?blockout=1');
test('IN1 requires the matching TH painting and explicit preview, with independent lighting',()=>{
  for(const [key,{image}] of Object.entries(rooms)){
    for(const zone of ['asia','west','cyberhell'])assert.equal(roomBlockout(zone,key,image,'?blockout=1'),null);
    for(const search of ['','?light=1','?blockout=0'])assert.equal(roomBlockout('th',key,image,search),null);
    assert.equal(roomBlockout('th',key,'wrong.webp','?blockout=1'),null);
    assert.equal(roomBlockout('th','tea',image,'?blockout=1'),null);
    assert.equal(planFor(key).lit,true);
    assert.equal(roomBlockout('th',key,image,'?blockout=1&light=0').lit,false);
  }
});

for(const [key,scene] of Object.entries(rooms)){
  const config=key==='canteen'?TH_CANTEEN_ROOM:wideStationRoom('th',key);
  const {width:w,height:h,inside,snap}=planFor(key);
  test('IN1 '+key+' every walk cell is reachable and clears all mesh bases',t=>{
    const [rx,ry]=scene.foot,grid=new Uint8Array(w*h);
    let count=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(inside((x+.5)/w,(y+.5)/h)){grid[y*w+x]=1;count++;}
    }
    // RM1 reserves the full, opaque banyan canopy in the smaller 832×468
    // canteen. Count its usable floor separately and still flood every cell.
    assert.ok(count>(key==='canteen'?58000:100000));
    // Independent point-in-polygon scan in the projected footprint, then
    // check a whole foot rectangle around each occupied point.
    for(const obj of mesh(scene).solids)for(const base of obj.bases){
      const xs=base.map(p=>p[0]),ys=base.map(p=>p[1]);
      const right=Math.max(...xs),bottom=Math.max(...ys);
      for(let y=Math.min(...ys);y<bottom;y++)for(let x=Math.min(...xs);x<right;x++){
        if(!polygonContains(base,[x,y]))continue;
        for(let j=Math.max(0,y-ry);j<=Math.min(y+ry,h-1);j++)
          for(let i=Math.max(0,x-rx);i<=Math.min(x+rx,w-1);i++)
            if(grid[j*w+i])assert.fail(obj.id+' overlaps feet at '+[i,j]);
      }
    }
    const queue=[];
    function visit(i){if(grid[i]===1){grid[i]=2;queue.push(i);}}
    const [u,v]=snap(...config.me);
    visit(Math.floor(v*h)*w+Math.floor(u*w));
    for(let i=0;i<queue.length;i++){
      const p=queue[i];
      if(p%w)visit(p-1);
      if(p%w<w-1)visit(p+1);
      visit(p-w);visit(p+w);
    }
    assert.equal(queue.length,count);
    t.diagnostic(count+' connected cells');
    for(let y=0;y<=h;y+=17)for(let x=0;x<=w;x+=19)
      assert.ok(inside(...snap(x/w,y/h)),String([x,y]));
  });
  test('IN1 '+key+' entrance, exit, work, staff and practice remain on the same floor',()=>{
    const points=[config.me,config.act,[config.exit.x,config.exit.y],...(config.souls||[]),...(config.spots||[])];
    if(config.crew)points.push(config.crew);
    if(config.training)points.push(config.training);
    if(key==='krata')points.push([.43,.49],[.42,.74]);
    if(key==='canteen'){
      const cook=canteenCookPose({zone:'th',stations:[{def:{k:key}}]},
        {homeZone:'th',job:{kind:'cook'},arrived:true});
      points.push(cook.point);
      for(let d=0;d<=110;d+=.05)assert.ok(inside(...canteenServerPoint(d)),String(d));
    }
    for(const p of points){
      if(key==='canteen'&&(p===config.me||p===config.act)){
        const [x,y]=snap(...p);
        assert.ok(inside(x,y)&&Math.hypot((x-p[0])*w,(y-p[1])*h)<20);
      }else assert.ok(inside(...p),String(p));
    }
    const a=snap(...config.me),b=snap(...config.act);
    const path=[a,...planFor(key).route(a,b),b];
    path.slice(1).forEach((end,i)=>assert.ok(walkSegmentInside(...path[i],...end,inside)));
    if(key!=='canteen')assert.ok(walkSegmentInside(...config.act,config.exit.x,config.exit.y,inside));
  });
}

test('IN1 the same base sets the collision and the layer depth',()=>{
  for(const [key,id,x,y] of [['sala','desk',800,364],['krata','jars',101,339],
    ['krata','forge',780,380],['krata','shed',900,402],['canteen','counter-5',616,273]]){
    const {layerDepth,width,height,inside}=planFor(key);
    assert.equal(layerDepth({src:roomCuts(key)[id]}),y/height);
    assert.equal(inside(x/width,y/height),false);
    // The old strip between jars and rail would cut through the head.
    assert.equal(inside(x/width,(y+5)/height),id!=='jars');
    if(id==='jars')assert.ok(inside(172/width,(y+5)/height));
  }
});

test('IN1 soft light maps are small, cached when still and regenerated after GPU reset',t=>{
  const noop=()=>{};
  const tiles=[],blits=[];
  const previous=globalThis.document;
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
  globalThis.document={createElement(){
    const canvas={getContext:()=>c};
    const c={canvas,resetTransform:noop,setTransform:noop,clearRect:noop,fillRect:noop,
      createRadialGradient:()=>({addColorStop:(t,color)=>{if(t===1)assert.match(color,/,0\)$/);}}),
      drawImage(){tiles.push(canvas);}};
    return canvas;
  }};
  const ctx={save:noop,restore:noop,drawImage(canvas){blits.push([this.globalCompositeOperation,canvas]);}};
  const light=roomLighting(planFor('sala'));
  const frame=()=>light.finish(ctx,{ox:0,oy:0,w:2000,h:1070},{x:.5,y:.6},.13,0);
  frame();
  const n=tiles.length;
  assert.ok(n>20);
  assert.deepEqual(blits.map(b=>b[0]),['source-over','screen']);
  for(const [,tile] of blits)assert.ok(tile.width<180&&tile.height<100);
  frame();assert.equal(tiles.length,n);
  resetAfterGpuLoss();frame();
  assert.equal(tiles.length,n*2);
  assert.notEqual(blits[0][1],blits[4][1]);
  light.finish(ctx,{ox:0,oy:0,w:2000,h:1070},{x:.51,y:.6},.13,0);
  assert.equal(tiles.length,n*2+4,'two copies and two stamps while walking between light updates');
});

test('IN1 makeRoom follows the approach, turns at the canteen stairs and sorts both sides of each cut',async t=>{
  const {makeRoom}=await import('../src/room.js');
  const {createGame}=await import('../src/game.js');
  const {STATIONS}=await import('../src/data.js');
  const noop=()=>{},draws=[];
  const env={
    location:{search:'?blockout=1&light=0'},devicePixelRatio:1,
    Image:class{
      set src(url){
        this.url=url;
        if(url.includes('rooms-wide/')||url.includes('food-art/')){
          this.naturalWidth=1000;this.naturalHeight=535;this.onload?.();
        }
      }
    },
    matchMedia:()=>({matches:true}),addEventListener:noop,removeEventListener:noop,cancelAnimationFrame:noop,
  };
  for(const [k,v] of Object.entries(env)){
    const old=globalThis[k];globalThis[k]=v;
    t.after(()=>{if(old===undefined)delete globalThis[k];else globalThis[k]=old;});
  }
  const ctx=new Proxy({
    drawImage(im){draws.push(im.url);},
    fillText(text){if(text==='👑')draws.push('hero');},
    createRadialGradient:()=>({addColorStop:noop}),
  },{get:(target,k)=>target[k]??noop});
  const cv={getContext:()=>ctx,getBoundingClientRect:()=>({width:1000,height:535}),
    addEventListener:noop,removeEventListener:noop};
  const g=createGame();
  for(const key of Object.keys(rooms)){
    const config=key==='canteen'?TH_CANTEEN_ROOM:wideStationRoom('th',key);
    const def=STATIONS.find(s=>s.k===key),{inside}=planFor(key);
    const open=me=>makeRoom(cv,g,def,{...config,me},rooms[key].image,null);
    const r=open(config.me);
    r.tick(0);r.tick(0);
    const walk=target=>{
      r.walkTo(...target);
      for(let i=0;i<50&&r.pos()[2]!=null;i++){
        r.tick(100);assert.ok(inside(...r.pos()),key+' left the floor');
      }
      const [x,y]=r.pos();
      const [u,v]=planFor(key).snap(...target);
      assert.ok(Math.hypot(x-u,y-v)<.009,key+' missed '+target+' at '+[x,y]);
    };
    walk(config.act);
    assert.ok(r.inReach());
    if(key==='canteen'){walk(canteenServerPoint(0));walk(canteenServerPoint(66));}
    walk([config.exit.x,config.exit.y]);
    r.destroy();
    const check=(point,id,behind)=>{
      assert.ok(inside(...point),key+' '+point);
      const actor=open(point);
      draws.length=0;actor.tick(0);actor.destroy();
      const cut=draws.findIndex(s=>s?.includes('th-'+key+'-'+id+'-v')),hero=draws.indexOf('hero');
      assert.ok(cut>=0&&hero>=0,draws.join());
      assert.equal(hero<cut,behind,key+' '+id+' at '+point);
    };
    if(key==='krata'){
      check([.1,.56],'jars',true);check([.172,.65],'jars',false);
      check([.79,.49],'forge',true);check([.79,.74],'forge',false);
      check([.79,.49],'shed',true);check([.909,.77],'shed',false);
    }
    if(key==='sala'){
      check([.765,.54],'desk',true);check([.765,.71],'desk',false);
    }
    if(key!=='canteen'){
      check([.5,.8],'front',true);check([.5,.94],'front',false);
    }else{
      check([.51,.55],'counter-2',false);
      check([.59,.59],'counter-3',false);
    }
  }
});
