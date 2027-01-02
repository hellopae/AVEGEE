import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {ZONE_SKIN} from '../src/zone-skin.js';
import {syncSceneZone,SCENE} from '../src/data.js';

async function fixture(){
  const previous={Image:globalThis.Image,setTimeout:globalThis.setTimeout,clearTimeout:globalThis.clearTimeout,now:Date.now};
  const images=[],timers=new Set();let now=0;
  globalThis.Image=class {constructor(){images.push(this);}decode(){return Promise.resolve();}};
  globalThis.setTimeout=fn=>{timers.add(fn);return fn;};globalThis.clearTimeout=fn=>timers.delete(fn);Date.now=()=>now;
  const mod=await import('../src/cyberhell-terrain.js?test='+Math.random());
  const calls=[];const ctx={canvas:{width:1600,height:1200},getTransform:()=>({a:2,d:2,b:0,c:0,e:-1200,f:-600}),drawImage:(...a)=>calls.push(a)};
  return {mod,ctx,calls,images,timers,advance:n=>now+=n,async load(){for(const im of images)if(im.onload)await im.onload();},restore(){globalThis.Image=previous.Image;globalThis.setTimeout=previous.setTimeout;globalThis.clearTimeout=previous.clearTimeout;Date.now=previous.now;}};
}

test('MAP-Z4 v3: enabled town uses owner mask and a 3:2 world',async()=>{
  assert.equal(ZONE_SKIN.cyberhell.enabled,true);
  syncSceneZone('cyberhell');assert.deepEqual([SCENE.w,SCENE.h],[3840,2560]);syncSceneZone('th');
  assert.equal(ZONE_SKIN.cyberhell.terrain.dir,'img/map-zone4/v7/');      // 14 Nov: Codex's 2x ground is the default (ZONE4_GROUND_SET); v3 was removed in FB3-CLEAN2 (the legacy loader never runs for a town zone)
  const {TOWN_OWNER_WALK_RUNS}=await import('../src/town-owner-walkmask-cyberhell.js');
  assert.ok(TOWN_OWNER_WALK_RUNS.length>0);
});

test('MAP-Z4: tiles exactly cover the new 3:2 world',async()=>{
  const {CYBERHELL_TERRAIN:t,cyberhellTileRect:rect}=await import('../src/cyberhell-terrain.js');
  let area=0;
  for(let row=1;row<=4;row++)for(let col=1;col<=5;col++){
    const r=rect(row,col);area+=r.w*r.h;
    if(col<5)assert.ok(Math.abs(r.x+r.w-rect(row,col+1).x)<1e-10);
    if(row<4)assert.ok(Math.abs(r.y+r.h-rect(row+1,col).y)<1e-10);
    // FB3-CLEAN2 (26 Nov): img/map-zone4/v3 (the legacy loader's tiles) was removed - git 6e752785; the geometry above is all this test still checks.
  }
  assert.ok(Math.abs(area-3840*2560)<1e-8);
});

test('MAP-Z4: three load lanes, complete-camera switch, same tile destinations for clipped ferry redraw',async()=>{
  const f=await fixture();try{
    assert.equal(f.mod.drawCyberhellTerrain(f.ctx),false);assert.equal(f.images.length,3);assert.equal(f.calls.length,0);
    for(let i=0;i<10&&!f.mod.drawCyberhellTerrain(f.ctx);i++)await f.load();
    assert.ok(f.calls.length>0);assert.equal(f.mod.cyberhellTerrainStats().loading,0);
    const a=f.calls.map(v=>v.slice(1));f.calls.length=0;const before=f.images.length;
    assert.equal(f.mod.drawCyberhellTerrain(f.ctx),true);assert.deepEqual(f.calls.map(v=>v.slice(1)),a);assert.equal(f.images.length,before);
  }finally{f.restore();}
});

test('MAP-Z4: failed and stalled loads retry with backoff; late decode cannot publish expired pixels',async()=>{
  const f=await fixture();try{
    f.mod.drawCyberhellTerrain(f.ctx);const first=f.images[0],late=first.onload;
    first.onerror();f.mod.drawCyberhellTerrain(f.ctx);assert.equal(f.images.filter(i=>i.src.includes('r1-c1')).length,1);
    for(const timer of [...f.timers])timer();assert.equal(f.mod.cyberhellTerrainStats().loading,0);
    await late();assert.equal(f.mod.cyberhellTerrainStats().ready,0);
    f.advance(16000);f.mod.drawCyberhellTerrain(f.ctx);assert.equal(f.mod.cyberhellTerrainStats().loading,3);
    assert.ok(f.images.some(i=>i.src.includes('?recover=')));
  }finally{f.restore();}
});

test('MAP-Z4: overview uses painting without allocations; panning keeps at most twelve images',async()=>{
  const f=await fixture();try{
    f.ctx.getTransform=()=>({a:.3,d:.3,b:0,c:0,e:0,f:0});assert.equal(f.mod.drawCyberhellTerrain(f.ctx),false);assert.equal(f.images.length,0);
    for(const [e,ff]of [[0,0],[-2000,0],[-2000,-1000],[0,-1000],[-600,-300]]){
      f.ctx.getTransform=()=>({a:2,d:2,b:0,c:0,e,f:ff});
      for(let i=0;i<10;i++){f.mod.drawCyberhellTerrain(f.ctx);await f.load();const stats=f.mod.cyberhellTerrainStats();assert.ok(stats.ready+stats.loading<=12);assert.ok(stats.loading<=3);}
    }
  }finally{f.restore();}
});

// FB3-CLEAN2 (26 Nov): the test of the delivered v3 tile sizes / stitch report was removed with img/map-zone4/v3 (git 6e752785).

test('MAP-Z4: fallback art retains its baseline and navigation matches the reviewed updates',async()=>{
  const {createHash}=await import('node:crypto');
  const baseline=JSON.parse(readFileSync('output/coordination/2026-10-29-map-z4/baseline.json'));
  const archived='26a13193';
  const reviewed={
    'src/walk.js':'61d1b9eabb31e709b5ff1f9949bae48f96b38c18',          // N1 bridge footholds, N3 open plots, TZ1 first step from a deck's brink
    'src/route-geometry.js':'185e488d', // redraws, weather, N3b wall foot and WK2 exit cuts (walked in the game on all three routes, 2 Jan 2027)
  };
  const gitFile=(revision,path)=>execFileSync('git',['show',`${revision}:${path}`],{cwd:new URL('..',import.meta.url)});
  const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
  // The route table also carries camera and weather options. Only those
  // non-navigation entries may change without reviewing the map again.
  const navigationSource=(path,bytes)=>path!=='src/route-geometry.js'?bytes:bytes.toString()
    .replace(/^import .*frontier-view-metrics\.js.*\n/m,'')
    .replace(/^\/\*\* The mixed-weather.*\n/m,'')
    .replace(/^const (?:mixAmbient|routeLights)=.*\n/m,'')
    .replace(/^    zoomLevels:.*\n/m,'')
    .replace(/\.\.\.(?:mixAmbient|routeLights)\(/g,'...weather(');
  for(const [path,revision] of Object.entries(reviewed)){
    assert.equal(sha(gitFile(archived,path)),baseline[path],`${path}: original baseline`);
    assert.equal(sha(navigationSource(path,readFileSync(path))),sha(navigationSource(path,gitFile(revision,path))),`${path}: reviewed navigation`);
  }
  for(const path of ['img/theme-v4/map-cyberhell.webp','img/scene-cyberhell-v2.png']){
    assert.equal(sha(gitFile(archived,path)),baseline[path],`${path}: original baseline`);
    // The November conversion replaced the legacy PNG with a WebP.
    if(path.endsWith('.png')&&!existsSync(path)){
      const webp=path.replace(/\.png$/,'.webp');
      const conversion='1ee18746c0a63f2404895567004206c6f9836491';
      assert.equal(sha(readFileSync(webp)),sha(gitFile(conversion,webp)),webp);
    }else{
      assert.equal(sha(readFileSync(path)),baseline[path],path);
    }
  }
});
