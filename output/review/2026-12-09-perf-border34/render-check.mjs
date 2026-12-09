// Local software-rendering fallback. Install linkedom and @napi-rs/canvas in .scratch.
// Run from the repository root: node output/review/2026-12-09-perf-border34/render-check.mjs before
import { createRequire, registerHooks } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { Session } from 'node:inspector';
import { gzipSync } from 'node:zlib';
const require = createRequire(new URL('./.scratch/package.json', import.meta.url));
const { createCanvas, ImageData, Image: NativeImage } = require('@napi-rs/canvas');
const { parseHTML } = require('linkedom');
const { document, window } = parseHTML('<html><body></body></html>');
const phase = process.argv[2];
const out = new URL('./', import.meta.url);
const repo = new URL(phase==='before'?'./.scratch/main/':'../../../',out);
// In the browser import-map aliases resolve to a single instance of each module.
registerHooks({resolve(specifier,context,next){
  return next(specifier.replace(/(\.js)\?.*$/,'$1'),context);
}});
const framesDir = new URL('./.scratch/frames/', out);
mkdirSync(framesDir, {recursive:true});
const W = 1600, H = 900, frameMs = 1000 / 60;
let actions = new Map(), nextFrame = 0;
Object.assign(globalThis, {
  document, window, ImageData, devicePixelRatio: 1,
  requestAnimationFrame: fn => { const id = ++nextFrame; actions.set(id, fn); return id; },
  cancelAnimationFrame: id => actions.delete(id),
  matchMedia: () => ({ matches: false }),
  localStorage: { getItem: () => null, setItem() {} },
  location: { search: '', protocol: 'http:', href:new URL('index.html',repo).href },
  getComputedStyle: el=>({backgroundImage:el.style.backgroundImage||'none',backgroundPosition:'50% 50%'}),
});
window.matchMedia = globalThis.matchMedia;
globalThis.addEventListener = window.addEventListener.bind(window);
globalThis.removeEventListener = window.removeEventListener.bind(window);
const createElement = document.createElement.bind(document);
const proto=Object.getPrototypeOf(createCanvas(1,1).getContext('2d'));
for(const method of ['drawImage','createPattern']){
  const raw=proto[method];
  proto[method]=function(image,...args){return raw.call(this,image?.nativeCanvas ?? image,...args);};
}
const attach = (el, w, h) => {
  const c = createCanvas(w, h);
  let width=w, height=h;
  for (const name of ['width', 'height']) Object.defineProperty(el, name, {
    get: () => name === 'width' ? width : height,
    set: v => { if(name==='width')width=v;else height=v;c[name]=Math.max(1,v); },
  });
  const ctx = c.getContext('2d');
  Object.defineProperties(c,{clientWidth:{get:()=>w},clientHeight:{get:()=>h}});
  el.getContext = () => ctx;
  el.toBuffer = (...args) => c.toBuffer(...args);
  el.getBoundingClientRect = () => ({ left:0, top:0, width:w, height:h });
  el.nativeCanvas=c;
  return el;
};
document.createElement = name => {
  const el = createElement(name);
  return name === 'canvas' ? attach(el, 300, 150) : el;
};
const CanvasProto=Object.getPrototypeOf(createElement('canvas'));
CanvasProto.getContext=function() { return attach(this, W, H).getContext(); };
Object.getPrototypeOf(createElement('div')).getBoundingClientRect = () => ({ left:0, top:0, width:W, height:H });
globalThis.Image = class extends NativeImage {
  set src(value) {
    this.file = value;
    try { super.src = readFileSync(new URL(value.replace(/^\//,'').split('?')[0],repo)); }
    catch { queueMicrotask(()=>this.onerror?.()); }
  }
  get src(){return this.file;}
};
globalThis.HTMLImageElement = Image;
globalThis.fetch = async input => {
  try {
    const data=readFileSync(new URL(String(input).replace(/^\//,'').split('?')[0],repo));
    return {ok:true,json:async()=>JSON.parse(data),arrayBuffer:async()=>data.buffer.slice(data.byteOffset,data.byteOffset+data.length)};
  } catch {return {ok:false};}
};
const src = path => import(new URL(`src/${path}.js`,repo).href);
const [{mountDungeonView,dungeonPoint,dungeonSnap,BORDER_ZOOM},zt,{makeFrontierWalk},metrics] = await Promise.all([
  src('dungeon-view'),src('zone-travel'),src('frontier'),src('frontier-view-metrics'),
]);
const tick = t => {
  const pending = actions; actions = new Map();
  for (const fn of pending.values()) fn(t);
};
const game = zone => ({
  zone,hp:120,hpMax:120,mp:100,mpMax:100,level:1,bossCleared:{th:true,asia:true,west:true,cyberhell:true},
  zoneEvents:{},crew:[],bossJustice:{},challengeUnlocked:()=>false,
});
const flush=async()=>{await new Promise(r=>setTimeout(r,125));};
const snap=(id,t)=>dungeonSnap(dungeonPoint(t,id),id);
const capture=(canvas,name)=>writeFileSync(new URL(`${name}.jpg`,framesDir),canvas.toBuffer('image/jpeg',85));
function clickRoute(map,progress,zoom){
  const {x,y}=map.g.zoneTravel.active.position;
  const cam=metrics.frontierCameraTarget(W,H,[x,y],false,zoom);
  const p=snap(map.id,progress);
  for(const type of ['pointerdown','pointerup']){
    const event=new window.Event(type);
    Object.assign(event,{pointerId:1,clientX:cam.x+p[0]*1672*cam.scale,clientY:cam.y+p[1]*941*cam.scale});
    map.canvas.dispatchEvent(event);
  }
}
function route(from,to,progress) {
  const g=game(from);
  if(!zt.beginDungeon(g,to))throw Error('Could not open route');
  const row=zt.dungeonStatus(g).route;
  const a=g.zoneTravel.active;
  a.checkpoint=row.checkpoints.length;
  a.cleared=row.checkpoints.map(c=>c.id);
  a.patrolDefeated=zt.dungeonPatrols(row.id).map(p=>p.id);
  const [x,y]=snap(row.id,progress); a.position={x,y};
  const wrap=document.createElement('section');document.body.append(wrap);
  const dispose=mountDungeonView(wrap,g);
  const canvas=wrap.querySelector('.dungeon-stage > canvas');
  return {canvas,wrap,g,id:row.id,finish(){dispose();wrap.remove();}};
}
function courtyard(zone) {
  const g=game(zone);
  const wrap=document.createElement('section');document.body.append(wrap);
  const canvas=attach(createElement('canvas'),W,H);wrap.append(canvas);
  const fw=makeFrontierWalk(canvas,g,{kinds:[],wave:1,alive:()=>true});
  fw.start();
  return {canvas,wrap,finish(){fw.destroy();wrap.remove();}};
}
async function render(t=5000,frames=12){
  await flush();
  for(let n=0;n<frames;n++)tick(t+=frameMs);
  await flush();
  tick(t+frameMs);
  return t+frameMs;
}
const modes = process.argv.slice(3);
if(!modes.includes('perf-only')){
  for(const [i,[a,b]] of [['th','asia'],['asia','west'],['west','cyberhell']].entries()){
    const map=route(a,b,.48);
    const t=await render();
    capture(map.canvas,`${phase}-zoom-route-${i+1}-a`);
    const plus=map.wrap.querySelector('[data-zoom=more]');
    if(phase!=='before'){
      if(plus.disabled)throw Error('no second route zoom');
      plus.click();await render(t,66);capture(map.canvas,`${phase}-zoom-route-${i+1}-b`);
      if(!plus.disabled)throw Error('more than two route zooms');
    }
    map.finish();
  }
  for(const zone of ['th','asia','west','cyberhell']){
    const map=courtyard(zone);
    const t=await render();
    capture(map.canvas,`${phase}-zoom-gate-${zone}-a`);
    if(phase!=='before'){
      const plus=map.wrap.querySelector('[data-frontier-zoom=more]');
      if(!plus||plus.disabled)throw Error('no second gate zoom');
      plus.click();await render(t,66);capture(map.canvas,`${phase}-zoom-gate-${zone}-b`);
      if(!plus.disabled)throw Error('more than two gate zooms');
    }
    map.finish();
  }
  for(const [i,p] of [.12,.49,.86].entries()){
    const map=route('west','cyberhell',p);
    await render(4050);
    capture(map.canvas,`${phase}-fx-34-${i+1}`);
    map.finish();
  }
}
if(!modes.includes('visual-only')){
  const resultPath=new URL(`${phase}-software.json`,out);
  const townOnly=modes.includes('town-only');
  const timings=townOnly?JSON.parse(readFileSync(resultPath)):{};
  const profileDir=new URL('./',out);
  async function sample(name, canvas, start, advance, frames=48){
    const session=new Session();session.connect();
    const post=(method,params)=>new Promise((resolve,reject)=>session.post(method,params,(e,r)=>e?reject(e):resolve(r)));
    await post('Profiler.enable');await post('Profiler.setSamplingInterval',{interval:1000});await post('Profiler.start');
    const times=[];
    for(let n=0;n<frames;n++){
      const ts=performance.now();
      advance(start+(n+1)*frameMs,n);
      times.push(performance.now()-ts);
      await new Promise(resolve=>setImmediate(resolve)); // allow asynchronous decode and bake callbacks to progress
    }
    const {profile}=await post('Profiler.stop');session.disconnect();
    const sorted=[...times].sort((a,b)=>a-b);
    const q=f=>sorted[Math.ceil(frames*f)-1];
    const result={n:frames,p50:q(.5),p95:q(.95),max:sorted.at(-1),
      over50:times.filter(x=>x>50).length,over100:times.filter(x=>x>100).length,
      backing:[canvas.width,canvas.height],samples:times};
    writeFileSync(new URL(`${phase}-software-${name}.cpuprofile.gz`,profileDir),gzipSync(JSON.stringify(profile)));
    return result;
  }
  const {routeRow}=await src('route-geometry');
  const {createGame}=await src('game');
  const {drawSceneAtmosphere}=await src('scene-atmosphere');
  const scene=await src('scene');
  const {townTerrainViewStats}=await src('town-terrain');
  const town=await src('town-map');
  const {stepTo}=await src('walk');
  const townGame=createGame();
  const townCanvas=attach(createElement('canvas'),W,H);
  const townCtx=townCanvas.getContext('2d');
  const zoom=town.townZoomLevels('th')[town.townDefaultZoom('th')];
  function townTick(t){
    const view=scene.mapViewport(W,H,W,H,{...townGame.player,z:zoom});
    scene.setMapViewport(townCtx.canvas,view);
    scene.render(townCtx,townGame,t,null,null,{cx:(W/2-view.tx)/view.sx,cy:(H/2-view.ty)/view.sy,zoom});
  }
  for(const dpr of [2,1]){
    window.devicePixelRatio=globalThis.devicePixelRatio=dpr;
    if(!townOnly)for(const [name,p,goal] of [['walk',.12,.24],['bridge',.405,.535]]){
      const map=route('west','cyberhell',p);
      const t=await render(1000);
      const start=map.g.zoneTravel.active.position;
      clickRoute(map,goal,(routeRow(map.id).zoomLevels||BORDER_ZOOM)[0]);
      const nameKey=`dpr${dpr}-${name}`;
      const result=await sample(nameKey,map.canvas,t,tick);
      const end=map.g.zoneTravel.active.position;
      if(Math.hypot(end.x-start.x,end.y-start.y)<.02)throw Error(`Did not walk in ${nameKey}`);
      timings[nameKey]={...result,start,end};
      map.finish();
    }
    Object.assign(townGame.player,{x:1900,y:1650,tx:null,ty:null,path:null});
    // Wait for sharp chunks before comparing the warm walk, while servicing the
    // renderer's asynchronous decode/grade callbacks between frames.
    let townTime=1000;
    const deadline=performance.now()+120000;
    do{
      townTick(townTime+=frameMs);
      await flush();
      tick(townTime);
    }while(townTerrainViewStats().mode!=='detail'&&performance.now()<deadline);
    if(townTerrainViewStats().mode!=='detail')throw Error('Town detail did not become ready');
    const townStart=[townGame.player.x,townGame.player.y];
    const terrainModes={};
    const townResult=await sample(`dpr${dpr}-town1`,townCanvas,townTime,t=>{
      stepTo(townGame.player,0,-.32*frameMs,true);
      townGame.stepWorld(frameMs);
      townTick(t);
      tick(t);
      const mode=townTerrainViewStats().mode;
      terrainModes[mode]=(terrainModes[mode]||0)+1;
    });
    timings[`dpr${dpr}-town1`]={...townResult,start:townStart,end:[townGame.player.x,townGame.player.y],terrainModes};
    if(!townOnly){
      const sky=attach(createElement('canvas'),W,H);
      const skyDpr=Math.min(dpr,1.5,Math.sqrt(900000/(W*H)));
      sky.width=Math.floor(W*skyDpr);sky.height=Math.floor(H*skyDpr);
      const skyCtx=sky.getContext('2d');
      const drawSky=t=>{
        skyCtx.setTransform(1,0,0,1,0,0);skyCtx.clearRect(0,0,sky.width,sky.height);
        skyCtx.setTransform(skyDpr,0,0,skyDpr,0,0);
        drawSceneAtmosphere(skyCtx,'cyberhell',t,W,H);
      };
      drawSky(0);
      timings[`dpr${dpr}-battle4-sky`]=await sample(`dpr${dpr}-battle4-sky`,sky,4600,drawSky);
    }
    writeFileSync(resultPath,JSON.stringify(timings,null,2)+'\n');
    console.log(phase,dpr,Object.fromEntries(Object.entries(timings).filter(([k])=>k.startsWith(`dpr${dpr}`))
      .map(([k,{p50,p95,max,over50,over100,start,end,terrainModes}])=>[k,{p50,p95,max,over50,over100,start,end,terrainModes}])));
  }
}
