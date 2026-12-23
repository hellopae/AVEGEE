import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

globalThis.location={search:'?blockout=1'};
globalThis.Image=class {};
const {prepareTown,townFor}=await import('../src/route-blockout/town-floor.js');
const {asiaLight}=await import('../src/route-blockout/town-light-asia.js');
const {visibleLights,power,townLighting,castShadow}=await import('../src/route-blockout/town-light.js');
const {TOWN_PROP_SITES,TOWN_HOUSE_SITES,TOWN_SIZE}=await import('../src/town-layout.js?v=k1d');
const {STATIONS,syncSceneZone}=await import('../src/data.js');
const {getGraphicsMode,setGraphicsMode}=await import('../src/graphics-setting.js');
const {resetAfterGpuLoss}=await import('../src/gpu-budget.js');
await prepareTown('asia');
syncSceneZone('asia');
const world={x:0,y:0,...TOWN_SIZE};
const sources=(stations=[],view=world)=>visibleLights(view,stations,419/240,1112/512,'asia');

test('LT-Z2: emitters follow active prop and house feet, with separate phases',()=>{
  const lights=sources();
  for(const p of TOWN_PROP_SITES){
    if(p.kind!=='lamp'&&p.kind!=='torch')continue;
    const f=lights.find(f=>f.x===p.x&&f.base===p.y);
    assert.equal(f.kind,p.kind==='lamp'?'red':'fire',p.id);
    assert.equal(f.y,p.y-p.w*(p.kind==='lamp'?1112/512:419/240)*(p.kind==='lamp'?.73:.85));
  }
  TOWN_HOUSE_SITES.forEach((p,i)=>{
    const windows=lights.filter(f=>f.kind==='lamp'&&f.base===p.y&&Math.abs(f.x-p.x)<p.w/2);
    assert.equal(windows.length,[1,2,2,0,1,2,1,1,2,2][i]);
  });
  for(const kind of ['fire','red','lamp']){
    const [a,b]=lights.filter(f=>f.kind===kind);
    assert.equal(power(a,0),1);
    assert.notEqual(power(a,1234),power(b,1234));
    assert.notEqual(power(a,1234),power(a,1890));
  }
});

test('LT-Z2: every completed station adds its own light, including the canteen and both gate directions',()=>{
  const empty=sources();
  assert.deepEqual(sources(STATIONS.map(def=>({def,build:1}))),empty);
  assert.deepEqual(empty.filter(f=>f.beam).map(f=>[f.x,f.y,f.beam]),[[1917,2427,-1]]);
  for(const def of STATIONS){
    const built=sources([{def}]);
    const extra=built.filter(f=>f.base===def.by);
    assert.ok(extra.length>0,def.k);
    assert.equal(built.length,empty.length+extra.length);
    if(def.k==='sawan')assert.equal(extra[0].beam,1);
    if(def.k==='lokan')assert.ok(extra.every(f=>f.kind==='ice'));
    const shifted=sources([{def:{...def,bx:def.bx+5,by:def.by+3}}]);
    for(const f of extra)assert.ok(shifted.some(b=>b.x===f.x+5&&b.y===f.y+3&&b.base===f.base+3));
  }
});

test('LT-Z2: cull outside the view but retain visible feet, beam tails and lava spill',()=>{
  const sample=(x,y)=>sources([],{x,y,w:4,h:4});
  assert.deepEqual(sample(-700,-700),[]);
  assert.ok(sample(1917,2220).some(f=>f.beam===-1));
  const def=STATIONS.find(d=>d.k==='sawan');
  assert.ok(sources([{def}],{x:def.bx,y:def.by+100,w:5,h:5}).some(f=>f.beam===1));
  for(const [x,y,kind] of [[938,630,'ember'],[912,966,'ember'],[920,750,'lava'],
    [2500,1070,'river'],[2100,1850,'river'],[3300,352,'ice'],[1460,120,'sky']]){
    const lights=sample(x,y);
    assert.ok(lights.some(f=>f.kind===kind),kind);
    assert.ok(lights.every(f=>Math.abs(x-f.x)<=1.55*f.r+4));
  }
  const lights=sample(1712,1081);
  let angle;
  castShadow({save(){},restore(){},translate(){},scale(){},rotate(a){angle=a;}},lights,1712,1080,40,()=>{});
  assert.equal(angle,0);
});

test('LT-Z2: no possible foreground fog rectangle intersects an Asia floor or bridge',()=>{
  const {paved}=townFor('asia');
  for(const [x,y,w,h] of asiaLight.frontBanks){
    for(let u=Math.floor(x-.7*w);u<=Math.ceil(x+.7*w);u++)
      for(let v=Math.floor(y-.65*h);v<=Math.ceil(y+.65*h);v++)
        if(paved(u,v))assert.fail('foreground fog on floor at '+[u,v]);
  }
});

test('LT-Z2: reduced motion, quality, camera and construction changes, GPU loss and zone switches',()=>{
  const old=globalThis.document,mode=getGraphicsMode(),calls=[];
  function canvas(){
    const cv={width:2880,height:1800,getContext:()=>ctx};
    const stack=[];
    const ctx={canvas:cv,globalCompositeOperation:'source-over',globalAlpha:1,
      save(){stack.push([this.globalCompositeOperation,this.globalAlpha]);},
      restore(){[this.globalCompositeOperation,this.globalAlpha]=stack.pop();},
      getTransform:()=>({a:2,d:2,e:pan,f:0}),
      createRadialGradient:()=>({addColorStop(){}}),resetTransform(){},translate(){},scale(){},clearRect(){},setTransform(){},
      fillRect(){},drawImage(tile,...args){calls.push([tile,this.globalCompositeOperation,this.globalAlpha,...args]);}};
    return cv;
  }
  let pan=0;
  globalThis.document={createElement:canvas};
  try{
    const ctx=canvas().getContext(),g={zone:'asia',stations:[],player:{x:1862,y:1078}};
    const draw=(time,reduced=true)=>{
      calls.length=0;
      const light=townLighting(ctx,world,g,time,reduced,null,null,{width:1440,height:900});
      light.finish(40);
      return [...calls];
    };
    const stamps=list=>list.filter(([tile])=>tile.width===96);
    const puffs=list=>list.filter(([tile])=>tile.width===320);
    const maps=list=>list.filter(([tile])=>tile.width===180);
    setGraphicsMode('high');
    const a=draw(200),b=draw(2500);
    assert.deepEqual(puffs(a),puffs(b));
    assert.equal(stamps(b).length,0);
    assert.deepEqual(maps(a).map(([tile,op])=>[tile.height,op]),[[113,'source-over'],[113,'screen']]);
    assert.equal(maps(a)[0][0].getContext().fillStyle,asiaLight.veil);
    g.stations=STATIONS.map(def=>({def}));
    assert.ok(stamps(draw(2500)).length>stamps(a).length);
    pan=-5;
    assert.ok(stamps(draw(2500)).length>0);
    setGraphicsMode('performance');
    assert.equal(puffs(draw(2500)).length*2,puffs(a).length);
    assert.ok(stamps(draw(2500,false)).length);
    assert.deepEqual(resetAfterGpuLoss().failed,[]);
    const after=maps(draw(2500));
    for(const i of [0,1])assert.notEqual(after[i][0],maps(a)[i][0]);
    // No sources on either map at this camera. The veil must still change.
    const away={x:-800,y:-800,w:10,h:10};
    for(const [zone,veil] of [['asia',asiaLight.veil],['th','rgba(4,1,26,.3)'],['asia',asiaLight.veil]]){
      g.zone=zone;
      townLighting(ctx,away,g,0,true,null,null,{width:1440,height:900}).finish(40);
      assert.equal(after[0][0].getContext().fillStyle,veil);
    }
  }finally{
    setGraphicsMode(mode);
    if(old===undefined)delete globalThis.document;else globalThis.document=old;
  }
});

test('LT-Z2: aliases use one version, opt-out still disables lighting',async()=>{
  const html=readFileSync('index.html','utf8');
  const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  for(const path of ['./src/scene.js','./src/route-blockout/town-light.js','./src/route-blockout/town-light-asia.js']){
    assert.match(imports[path],/-ltz2\b/);
    for(const key in imports)if(key.startsWith(path+'?'))assert.equal(imports[key],imports[path]);
  }
  const search=location.search;
  try{
    location.search='?blockout=1&light=0';
    assert.equal((await import('../src/route-blockout/town-light.js?off')).townLightEnabled,false);
  }finally{location.search=search;}
});
