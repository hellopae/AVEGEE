import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {zoneRooms,prepareRooms,roomStats,residentRoom} from '../src/zone-rooms.js';
import {setActiveTownZone,TOWN_SKIN_ZONES} from '../src/zone-skin.js';
import {resetAfterGpuLoss} from '../src/gpu-budget.js';
import {prepareZoneTerrain,zoneTerrainReady,zoneGround,townTerrainStats,drawTownTerrain} from '../src/town-terrain.js';
import {terrainDetailStats} from '../src/terrain-detail.js';

const root=new URL('../',import.meta.url);
test('PF5 import aliases share a single cache and monitor is opt-in',()=>{
  const html=readFileSync(new URL('index.html',root),'utf8');
  const map=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  for(const name of ['ui','preload','town-terrain','terrain-detail','town-lighting','room','zone-rooms','map-ambient','town-fluid-fx','zone3-fog','town-clouds-codex','perf-monitor']){
    const path='./src/'+name+'.js';
    assert.match(map[path],/-pf5(?:-|$)/);
    for(const [key,value] of Object.entries(map))if(key.split('?')[0]===path)assert.equal(value,map[path]);
  }
  const ui=readFileSync(new URL('src/ui.js',root),'utf8');
  assert.match(ui,/get\('perf'\) === '1'\) \{\s+import\('\.\/perf-monitor.js'\)/);
});
test('PF5 all four manifests resolve exactly one town and the 11 station backgrounds',()=>{
  const urls=new Set();
  for(const zone of TOWN_SKIN_ZONES){
    const tiles=zoneGround(zone), rooms=zoneRooms(zone);
    assert.equal(tiles.length,70);
    assert.equal(new Set(rooms).size,11);
    for(const {url} of tiles){assert.ok(!urls.has(url));urls.add(url);}
    for(const url of [...rooms,...tiles.map(t=>t.url)])assert.ok(existsSync(new URL(url,root)),url);
    assert.equal(tiles.reduce((sum,t)=>sum+t.W*t.H,0),9830*6554);
  }
  assert.ok(zoneRooms('th').some(url=>url.includes('krajok.webp?v=')));
});
test('PF5 resident walking, same-zone reuse, travel cancellation, stale jobs and GPU reset',async()=>{
  const saved={};
  let jobs=0,closed=0,decoded=0;
  const mock={
    document:{baseURI:'https://example.test/'},OffscreenCanvas:class{},createImageBitmap(){},HTMLImageElement:class{},
    Image:class { naturalWidth=10;naturalHeight=12; set src(url){queueMicrotask(()=>this.onload?.())} async decode(){decoded++;} },
    Worker:class {
      postMessage({id,W,H}) {
        jobs++;
        const ground={width:W,height:H,close(){closed++}};
        queueMicrotask(()=>this.onmessage({data:{id,ok:true,ground}}));
      }
    },
  };
  for(const k in mock){saved[k]=globalThis[k];globalThis[k]=mock[k];}
  try{
    const ctx={canvas:{width:2688,height:1464},drawImage(){},save(){},restore(){}};
    for(const zone of [...TOWN_SKIN_ZONES,'th']){
      setActiveTownZone(zone);
      assert.equal(zoneTerrainReady(zone),false);
      assert.equal(roomStats().ready,0);
      assert.deepEqual(await prepareRooms(zone),[]);
      assert.equal(roomStats().ready,11);
      assert.ok(residentRoom(zoneRooms(zone)[0]));
      const count=decoded;
      await prepareRooms(zone);
      assert.equal(decoded,count);
      const n=jobs;
      assert.deepEqual(await prepareZoneTerrain(zone),[]);
      assert.equal(jobs-n,70);
      delete globalThis.Image;
      const ready=townTerrainStats();
      assert.equal(ready.ready,70);
      assert.equal(ready.bytes,9830*6554*4);
      const before=terrainDetailStats().createdPixels;
      for(let i=0;i<80;i++){
        ctx.getTransform=()=>({a:3,d:3,b:0,c:0,e:-(i*397%8500),f:-(i*211%5600)});
        drawTownTerrain(ctx);
      }
      globalThis.Image=mock.Image;
      assert.equal(terrainDetailStats().createdPixels,before);
      assert.equal(townTerrainStats().evicted,0);
      assert.equal(townTerrainStats().loadingFrames,0);
      await prepareZoneTerrain(zone);
      assert.equal(jobs-n,70);
      // A destination that never becomes active must leave this zone intact.
      assert.deepEqual(await prepareZoneTerrain(zone==='th'?'asia':'th'),['inactive']);
      assert.ok(zoneTerrainReady(zone));
    }
    assert.equal(closed,280);
    resetAfterGpuLoss();
    assert.ok(!zoneTerrainReady('th'));
    const late=prepareZoneTerrain('th');
    setActiveTownZone('west');
    assert.deepEqual(await late,['stale']);
    assert.equal(townTerrainStats().ready,0);
    await prepareZoneTerrain('west');
    assert.ok(zoneTerrainReady('west'));
  }finally{
    setActiveTownZone('th');
    for(const [k,v] of Object.entries(saved))if(v===undefined)delete globalThis[k];else globalThis[k]=v;
  }
});
test('PF5 nearest rank and strict thresholds use actual rAF gaps, including long stalls',async()=>{
    const {summarize}=await import('../src/perf-monitor.js');
    const m=summarize([16,33,50,100,264].map(ms=>({ms,draw:true})),[{type:'longtask'},{type:'long-animation-frame'}]);
    assert.deepEqual([m.p50,m.p95,m.p99,m.over33,m.over50,m.over100,m.longTasks],[50,264,264,3,2,1,1]);
    assert.equal(summarize([],[]).fps,0);
});

test('PF5 sparse glow keeps a filter margin without overlapping on odd tile sizes',async()=>{
  const {glowRuns}=await import('../src/terrain-bake-worker.js');
  const w=31,h=23,data=new Uint8ClampedArray(w*h*4);
  const points=[[7,7],[0,0],[30,22],[24,8],[10,19]];
  for(const [x,y] of points)data[(y*w+x)*4+3]=1;
  const covered=new Set();
  for(const [x,y,a,b] of glowRuns(data,w,h)){
    assert.ok(x+a<=w && y+b<=h);
    for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++){
      assert.ok(!covered.has(j*w+i));
      covered.add(j*w+i);
    }
  }
  for(const [x,y] of points)for(let j=Math.max(0,y-1);j<=Math.min(h-1,y+1);j++)
    for(let i=Math.max(0,x-1);i<=Math.min(w-1,x+1);i++)assert.ok(covered.has(j*w+i));
});

test('PF5 hue shortcut matches the original grade for cold and hot pixels in all zones',async()=>{
  const {gradeStrip,hellColor,emitAt}=await import('../src/town-grade.js');
  const {ZONE_SKIN}=await import('../src/zone-skin.js');
  const W=1024,geo={ox:0,oy:0,ww:1,wh:1,CELL:32,COLS:1,ROWS:1,field:[.45],col:new Int32Array(W)};
  for(const zone of TOWN_SKIN_ZONES){
    const emit=ZONE_SKIN[zone].light.emit;
    const data=Uint8ClampedArray.from({length:W*4},(_,i)=>(i*71+Math.floor(i/13)*19)%256);
    const src=data.slice(),glow=new Uint8ClampedArray(data.length);
    gradeStrip(data,glow,W,1,0,1,geo,emit,emit.length===1);
    for(let i=0;i<src.length;i+=4){
      const rgb=src.slice(i,i+3);
      const expected=emitAt(emit,...rgb);
      assert.deepEqual([...data.slice(i,i+3)],hellColor(...rgb,[],.45,expected[0]));
      assert.equal(glow[i+3],Math.round(255*expected[0]));
      if(glow[i+3])assert.deepEqual([...glow.slice(i,i+3)],expected.slice(1));
    }
  }
});

test('PF5 a corrupt room cache entry is removed and decoded from the recovery URL',async t=>{
  const removed=[],recovered=[];
  const mocks={
    window:{},
    caches:{open:async()=>({match:async()=>new Response('broken'),delete:async url=>removed.push(url)})},
    Image:class {
      set src(url){
        if(!url)return;
        if(url.startsWith('blob:'))queueMicrotask(()=>this.onerror());
        else {recovered.push(url);queueMicrotask(()=>this.onload());}
      }
      async decode(){}
    },
  };
  for(const [k,v] of Object.entries(mocks)){
    const old=globalThis[k];
    t.after(()=>{if(old===undefined)delete globalThis[k];else globalThis[k]=old;});
    globalThis[k]=v;
  }
  t.after(()=>setActiveTownZone('th'));
  setActiveTownZone('asia');
  assert.deepEqual(await prepareRooms('asia'),[]);
  assert.deepEqual(new Set(removed),new Set(zoneRooms('asia')));
  assert.equal(recovered.length,11);
  assert.ok(recovered.every(url=>/[?&]recover=\d+$/.test(url)));
  assert.equal(roomStats().ready,11);
});

test('PF5 a crashed bake worker falls back to the sliced canvas path',async t=>{
  const light=await import('../src/town-lighting.js?failed-worker');
  let terminated=0, posts=0;
  const pixels=()=>({data:new Uint8ClampedArray(16)});
  const mocks={
    Worker:class {postMessage(){posts++;queueMicrotask(()=>this.onerror());}terminate(){terminated++;}},
    OffscreenCanvas:class{},HTMLImageElement:class{},createImageBitmap(){return {width:2,height:2};},
    document:{createElement:()=>({getContext:()=>({drawImage(){},getImageData:pixels,createImageData:pixels,putImageData(){}})})}
  };
  for(const [k,v] of Object.entries(mocks)){
    const old=globalThis[k];
    t.after(()=>{if(old===undefined)delete globalThis[k];else globalThis[k]=old;});
    globalThis[k]=v;
  }
  const image={naturalWidth:2,naturalHeight:2,currentSrc:'https://example.test/tile.webp'};
  await light.prepareTownLighting(image,[0,0,2,2]);
  assert.equal(terminated,1);
  assert.equal(posts,1);
  assert.deepEqual(light.townLightingBakeStats(),{worker:0,main:1,workerFailed:true});
  assert.equal(light.townLightingBakedPixels(light.retainLitTile(image)),4);
});
