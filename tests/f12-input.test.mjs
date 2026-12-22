import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const manifest=JSON.parse(readFileSync(new URL('../img/manifest.json',import.meta.url)));
globalThis.fetch=async()=>({ok:true,json:async()=>manifest});
globalThis.Image=class {decode(){return Promise.resolve();}complete=true;naturalWidth=512;naturalHeight=1024;set src(v){this._src=v;if(v==='img/frontier-route/zone1-2-v7-flow.webp'){this.naturalWidth=1;this.naturalHeight=1;}if(v.includes('zone1-2-v9/terrain-')){this.naturalWidth=1254;this.naturalHeight=v.includes('terrain-1-')?939:942;}queueMicrotask(()=>this.onload?.());}get src(){return this._src;}};
const drawn=[];let captureDraw=false;
const ctx=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(4)}),drawImage(...args){if(captureDraw)drawn.push(args);},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>{o[k]=v;return true;}});
const node=()=>({dataset:{},style:{},children:[],append(child){this.children.push(child);},setAttribute(){},after(sibling){this.layers=sibling;},getContext:()=>ctx,handlers:{},addEventListener(k,f){this.handlers[k]=f;},removeEventListener(){},focus(){},setPointerCapture(){},remove(){}});
let frame,clock=1000,size=1280;
const windowHandlers={};
globalThis.window={matchMedia:()=>({matches:true}),devicePixelRatio:1,addEventListener(k,f){windowHandlers[k]=f;},removeEventListener(){}};
globalThis.requestAnimationFrame=f=>{frame=f;return 1;};globalThis.cancelAnimationFrame=()=>{};
let root;
globalThis.document={documentElement:{},createElement(tag){if(tag!=='section')return node();const main=node(),mini=node(),status=node(),loading=node(),guide=node(),challenge=node(),rest=node(),menu=node();
 main.parentElement={insertAdjacentHTML(){},getBoundingClientRect:()=>({width:size,height:800})};main.getBoundingClientRect=()=>({left:0,top:0,width:size,height:800});
 root={...node(),classList:{add(){}},querySelectorAll:()=>[],main,mini,querySelector:s=>({'.dungeon-stage':main.parentElement,'[data-zoom="less"]':node(),'[data-zoom="more"]':node(),'[data-zoom="overview"]':node(),'.dungeon-stage > canvas':main,'.dungeon-minimap':mini,'.dungeon-status':status,'.dungeon-actions':{insertAdjacentHTML(){},querySelector:()=>node()},'.dungeon-load':loading,'.dungeon-guide':guide,'.dungeon-challenge':challenge,'.dungeon-rest':rest,'[data-action="menu"]':menu})[s]};return root;}};
const {routeRow}=await import('../src/route-geometry.js');
const layout=routeRow('th:asia'),pixel=([x,y])=>[x/1672,y/941];
const branchGoals=[[557,582],[895,65],[1450,535],[865,850],[692,727],[829,648]].map(pixel);
const view=await import('../src/dungeon-view.js');const travel=await import('../src/zone-travel.js');const {frontierCameraTarget}=await import('../src/frontier-view-metrics.js');
await new Promise(r=>setImmediate(r));
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const tick=(ms=16)=>{clock+=ms;frame(clock);};
const pos=g=>Object.values(g.zoneTravel.active.position);
function game(ready=true){const g={zone:'th',bossCleared:{th:true},zoneEvents:{th:{thBorderBoss:'cleared'}},save(){}};travel.initializeZoneTravel(g);travel.beginDungeon(g,'asia');if(ready)for(let i=0;i<3;i++){const e=travel.nextDungeonEncounter(g);travel.resolveDungeonEncounter(g,e.token,true);}g.zoneTravel.active.patrolDefeated=travel.dungeonPatrols('th:asia').map(p=>p.id);return g;}
function click(g,p){const cam=frontierCameraTarget(size,800,pos(g),false,view.BORDER_ZOOM[0]),e={pointerId:1,clientX:cam.x+p[0]*1672*cam.scale,clientY:cam.y+p[1]*941*cam.scale};root.main.handlers.pointerdown(e);root.main.handlers.pointerup(e);}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
for(const width of [1280,390])test(`F12 input ${width}: real view click handler reaches six branches, key and joystick use 2D positions`,async()=>{
 size=width;
 for(const goal of branchGoals){
  const g=game(),destroy=view.mountDungeonView({append(){}},g);await settle();for(let i=0;i<3;i++)tick();click(g,goal);
  for(let i=0;i<1800&&distance(pos(g),goal)>.001;i++){tick(50);assert.ok(view.dungeonWalkable(pos(g)));}
  assert.ok(distance(pos(g),goal)<.001,`${width} click endpoint ${goal}: ${pos(g)}`);destroy();
 }
 const g=game(),destroy=view.mountDungeonView({append(){}},g);await settle();tick();const before=pos(g);
 root.main.handlers.keydown({key:'d',preventDefault(){}});for(let i=0;i<10;i++)tick();windowHandlers.keyup({key:'d'});assert.ok(pos(g)[0]>before[0]);
 const after=pos(g);root.main.handlers.pointerdown({pointerId:1,clientX:100,clientY:100});root.main.handlers.pointermove({pointerId:1,clientX:140,clientY:130});for(let i=0;i<10;i++)tick();root.main.handlers.pointerup({pointerId:1});assert.ok(distance(after,pos(g))>.001);assert.ok(view.dungeonWalkable(pos(g)));destroy();
});
test('F12 input: held directional keys can traverse all six branch paths',async()=>{
 size=390;
 for(const goal of branchGoals){
  const g=game(),destroy=view.mountDungeonView({append(){}},g),path=view.dungeonPath(view.dungeonPoint(0),goal);await settle();tick();
  let previous=[];
  for(const waypoint of path){
   for(let guard=0;guard<7000;guard++){
    const at=pos(g),dx=waypoint[0]-at[0],dy=waypoint[1]-at[1];if(Math.hypot(dx*1.79,dy)<.0007)break;
    const keys=[];if(Math.abs(dx)>.00015)keys.push(dx<0?'a':'d');if(Math.abs(dy)>.00015)keys.push(dy<0?'w':'s');
    for(const key of previous)if(!keys.includes(key))windowHandlers.keyup({key});
    for(const key of keys)if(!previous.includes(key))root.main.handlers.keydown({key,preventDefault(){}});
    previous=keys;tick(2);assert.ok(view.dungeonWalkable(pos(g)));
   }
   assert.ok(distance(pos(g),waypoint)<.001,`key waypoint ${waypoint}: ${pos(g)}`);
  }
  for(const key of previous)windowHandlers.keyup({key});assert.ok(distance(pos(g),goal)<.001);destroy();
 }
});
test('F12 input: mount migrates old save to allowed cell; click and held key cannot bypass first checkpoint',async()=>{
 const g=game(false);g.zoneTravel.active.position={x:.79,y:.51};const destroy=view.mountDungeonView({append(){}},g),limit=view.dungeonCheckpointProgress('th:asia')[0]-view.DUNGEON_GATE_GAP;   // Q4-2: the road ends .006 before the gate
 assert.ok(view.dungeonCellProgress(pos(g))<=limit);await settle();tick();click(g,[.575,.946]);for(let i=0;i<50;i++)tick();
 root.main.handlers.keydown({key:'d',preventDefault(){}});for(let i=0;i<300;i++){tick();assert.ok(view.dungeonCellProgress(pos(g))<=limit);}windowHandlers.keyup({key:'d'});destroy();
});
test('Border 1–2 draws the bridge rail above Yama without the temporary tree layer',async()=>{
 size=1280;
 const g=game();
 const rail=layout.scenery.layers.find(layer=>layer.src.endsWith('/bridge-near-rail.webp'));
 g.zoneTravel.active.position={x:1190/1672,y:400/941};
 const destroy=view.mountDungeonView({append(){}},g);
 try{
  await settle();drawn.length=0;captureDraw=true;tick();captureDraw=false;
  const cam=frontierCameraTarget(size,800,pos(g),false,view.BORDER_ZOOM[0]);
  // N3b: the near rail is drawn in vertical strips (route-scenery stripPiece, 9-argument drawImage, dest x = a[5]); the strip that covers Yama's x is the one that must occlude him
  const {unit}=rail.stripDepth,strip=Math.floor((1190-rail.x)/unit),wantX=cam.x+(rail.x+strip*unit)*cam.scale;
  assert.ok(drawn.filter(a=>a[0]?.src===rail.src).length>=3,'the rail is drawn as strips');
  const railDraw=drawn.findIndex(a=>a[0]?.src===rail.src&&Math.abs(a[5]-wantX)<=1.5);
  const heroDraw=drawn.findIndex(a=>/hero-yama|yama.*walk|hero.*walk/.test(a[0]?.src||''));
  assert.ok(railDraw>=0,'near rail was drawn');
  assert.ok(heroDraw>=0,'Yama was drawn');
  if(new URLSearchParams(globalThis.location?.search).get('blockout')!=='0'){
    // The original strip is now background paint. Check the actual batch
    // covering this same pixel on the replacement railing.
    assert.ok(railDraw<heroDraw,'the old art cannot occlude Yama');
    const x=cam.x+1190*cam.scale;
    const cover=drawn.findIndex(a=>a[0]?.src?.endsWith('/bp2b/east-deck-front.webp')&&
      a.at(-4)<=x&&x<a.at(-4)+a.at(-2));
    assert.ok(cover>heroDraw,'the new rail occludes Yama on the deck');
    const batch=drawn[cover],width=batch[0].naturalWidth;
    const [dx,,dw]=batch.slice(-4);
    const [sx,,sw]=batch.length===9?batch.slice(1,5):[0,0,width];
    assert.ok(Math.abs(1150+(sx+sw*(x-dx)/dw)/width*115-1190)<1,'correct strip of the original art');
  }else assert.ok(heroDraw<railDraw,'the near rail occludes Yama on the deck');
  assert.ok(drawn.every(a=>!a[0]?.src?.includes('/tree-ground-')));
 }finally{captureDraw=false;destroy();}
});

test('B23: actual route view retains the arena position after the checkpoints before ruler victory',async()=>{
 size=1280;const g={zone:'asia',bossCleared:{},zoneEvents:{asia:{asiaRageBreach:'cleared'}},save(){},challengeUnlocked:()=>true,challengeCanTalk:()=>true};
 travel.initializeZoneTravel(g);assert.ok(travel.beginDungeon(g,'west'));
 for(let i=0;i<3;i++){const e=travel.nextDungeonEncounter(g);assert.ok(travel.resolveDungeonEncounter(g,e.token,true));}
 g.zoneTravel.active.patrolDefeated=travel.dungeonPatrols('asia:west').map(p=>p.id);const [x,y]=routeRow('asia:west').challengeCamp.position;g.zoneTravel.active.position={x,y};
 const destroy=view.mountDungeonView({append(){}},g);try{await settle();tick();assert.ok(distance(pos(g),[x,y])<.001,'completed trail must not snap back to entry while ruler is locked');assert.equal(root.querySelector('.dungeon-challenge').hidden,false);assert.equal(travel.dungeonStatus(g).ready,false);}finally{destroy();}
});


test('B12 v9: independently painted tiles draw in the normalized navigation world',async()=>{
 size=1280;const g=game(),destroy=view.mountDungeonView({append(){}},g);
 try{
  await settle();drawn.length=0;captureDraw=true;tick();captureDraw=false;
  const cam=frontierCameraTarget(size,800,pos(g),false,view.BORDER_ZOOM[0]);
  const art=drawn.find(a=>a[0]?.src===layout.scenery.tiles[0].src&&a[3]>180);
  assert.ok(art,'the visible native-detail tile was drawn');
  assert.deepEqual([art[0].naturalWidth,art[0].naturalHeight],[1254,942]);
  assert.equal(root.main.layers,undefined,'DPR 1 paints directly into the input canvas');
  assert.deepEqual([art[1],art[2],...art.slice(3)],[Math.round(cam.x),Math.round(cam.y),
    Math.round(cam.x+418*cam.scale)-Math.round(cam.x),Math.round(cam.y+314*cam.scale)-Math.round(cam.y)]);
  const goal=pixel([843,685]);click(g,goal);
  for(let i=0;i<1800&&distance(pos(g),goal)>.001;i++)tick(50);
  assert.ok(distance(pos(g),goal)<.001,'normalized click reaches cave with high-resolution artwork');
 }finally{captureDraw=false;destroy();}
});

test('Border trees fade to the zone 1 opacity only while Yama stands behind them',async()=>{
 const {drawSceneryPiece}=await import('../src/route-scenery.js');
 const draws=[];
 const ctx={globalAlpha:1,save(){this.saved=this.globalAlpha;},restore(){this.globalAlpha=this.saved;},drawImage(){draws.push(this.globalAlpha);}};
 const piece={image:{},x:.35,y:.32,w:.12,h:.2,rootX:.42,depth:.49};
 const map={x:0,y:0,w:1672,h:941},screen={width:1700,height:1200};
 drawSceneryPiece(ctx,piece,map,screen,[.42,.43]);
 drawSceneryPiece(ctx,piece,map,screen,[.42,.51]);
 drawSceneryPiece(ctx,piece,map,screen,[.55,.43]);
 drawSceneryPiece(ctx,{...piece,rootX:null},map,screen,[.42,.43]);
 assert.deepEqual(draws,[.4,1,1,1]);
 assert.equal(ctx.globalAlpha,1);
});

test('Border 1–2 pavilion seats both companions and lets Yama resume walking',async()=>{
 size=1280;
 const g=game(),{restPavilion}=layout;
 const [x,y]=restPavilion.position;
 g.zoneTravel.active.position={x:x-.008,y:y+.007};
 const destroy=view.mountDungeonView({append(){}},g);
 try{
  await settle();tick();
  const rest=root.querySelector('.dungeon-rest');
  assert.equal(rest.hidden,false);
  rest.handlers.click();
  for(let i=0;i<25&&rest.textContent!=='ลุกจากศาลา';i++)tick(50);
  assert.equal(rest.textContent,'ลุกจากศาลา');
  assert.ok(distance(pos(g),restPavilion.position)<.001);
  drawn.length=0;captureDraw=true;tick();captureDraw=false;
  assert.ok(drawn.some(a=>a[0]?.src==='img/hero-yama-sit.webp'));
  assert.ok(drawn.some(a=>a[0]?.src==='img/tea-rest/crew-nira-th-sit-v1.webp'));
  rest.handlers.click();tick();
  assert.equal(rest.textContent,'พักที่ศาลากับนิรา');
 }finally{captureDraw=false;destroy();}
});

test('Route terrain keeps a high-density tile across camera pans and rebuilds it after a GPU reset', async () => {
 const {drawRouteTerrain}=await import('../src/route-scenery.js');
 const {resetAfterGpuLoss}=await import('../src/gpu-budget.js');
 const originals=[{naturalWidth:300,naturalHeight:300},{naturalWidth:300,naturalHeight:300}];
 const pieces=originals.map((image,i)=>({image,x:i*.5,y:0,w:.5,h:1}));
 const allocations=[],painted=[];
 const create=document.createElement;
 document.createElement=()=>{
  const canvas={getContext:()=>({drawImage:(...args)=>allocations.push([canvas,args])})};
  return canvas;
 };
 const ctx={canvas:{width:400},save(){},restore(){},setTransform(){},drawImage:(...args)=>painted.push(args)};
 const map={x:0,y:0,w:200,h:100},viewport={width:200,height:100};
 try{
  drawRouteTerrain(ctx,pieces,map,viewport,2,true);
  assert.equal(allocations.length,1,'at most one tile baked this frame');
  assert.deepEqual(allocations[0][1],[originals[0],0,0,200,200]);
  assert.equal(painted[1][0],originals[1],'a pending tile still uses the original');
  drawRouteTerrain(ctx,pieces,{...map,x:-2.5},viewport,2,true);
  assert.equal(allocations.length,2);
  assert.deepEqual(painted[2],[allocations[0][0],-5,0],'1:1 backing pixel blit, including half CSS pixel pans');
  drawRouteTerrain(ctx,pieces,map,viewport,2,false);
  assert.equal(painted[4][0],originals[0],'animated zoom uses the original');
  resetAfterGpuLoss();
  drawRouteTerrain(ctx,pieces,map,viewport,2,true);
  assert.equal(allocations.length,3,'GPU reset forces a fresh tile');
 }finally{document.createElement=create;}
});

test('BP2b: mount repairs the old bridge save and Yama can immediately walk off the edge',async t=>{
  const previous=globalThis.location;
  t.after(()=>{if(previous===undefined)delete globalThis.location;else globalThis.location=previous;});
  globalThis.location={search:'?blockout=1'};
  const bp=await import('../src/dungeon-view.js?bp2b-mount');
  const g=game();
  g.zoneTravel.active.position={x:1190/1672,y:414/941};
  const destroy=bp.mountDungeonView({append(){}},g);
  try{
    assert.deepEqual(pos(g),pixel([1190.5,410.5]));
    await settle();tick();
    root.main.handlers.keydown({key:'w',preventDefault(){}});
    for(let i=0;i<5;i++)tick();
    assert.ok(pos(g)[1]<410.5/941);
    assert.ok(bp.dungeonWalkable(pos(g)));
  }finally{windowHandlers.keyup({key:'w'});destroy();}
});
