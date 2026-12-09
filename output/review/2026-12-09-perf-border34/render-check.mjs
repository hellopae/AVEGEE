// Local software-rendering fallback. Install linkedom and @napi-rs/canvas in .scratch.
// Run from the repository root: node output/review/2026-12-09-perf-border34/render-check.mjs before
import { execFileSync } from 'node:child_process';
import { createRequire, registerHooks } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';
import { Session } from 'node:inspector';
const require = createRequire(new URL('./.scratch/package.json', import.meta.url));
const { createCanvas, ImageData, Image: NativeImage } = require('@napi-rs/canvas');
const { parseHTML } = require('linkedom');
const { document, window } = parseHTML('<html><body></body></html>');
const phase = process.argv[2];
if(phase==='before'){
  const modules=new Set(['dungeon-view','frontier','frontier-ambient','frontier-fx-mix','map-ambient','route-geometry','route-scenery','ui','scene','scene-atmosphere','snow-footprints','electric-fx','sun-shafts','zone3-fog']);
  registerHooks({load(url,context,next){
    const name=url.match(/\/src\/([^/?]+)\.js(?:\?|$)/)?.[1];
    if(!modules.has(name))return next(url,context);
    return {format:'module',shortCircuit:true,source:execFileSync('git',['show',`bec6d625014282747f2919a503d71118b139bf4c:src/${name}.js`],{encoding:'utf8'})};
  }});
}
const out = new URL('./', import.meta.url);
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
  location: { search: '', protocol: 'http:' },
});
window.matchMedia = globalThis.matchMedia;
globalThis.addEventListener = window.addEventListener.bind(window);
globalThis.removeEventListener = window.removeEventListener.bind(window);
const createElement = document.createElement.bind(document);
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
  const drawImage=ctx.drawImage;
  ctx.drawImage=(image,...args)=>drawImage.call(ctx,image?.nativeCanvas ?? image,...args);
  const createPattern=ctx.createPattern;
  ctx.createPattern=(image,...args)=>createPattern.call(ctx,image?.nativeCanvas ?? image,...args);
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
    try { super.src = readFileSync(value.replace(/^\//,'').split('?')[0]); }
    catch { queueMicrotask(()=>this.onerror?.()); }
  }
  get src(){return this.file;}
};
globalThis.HTMLImageElement = Image;
globalThis.fetch = async input => {
  try {
    const data=readFileSync(String(input).replace(/^\//,'').split('?')[0]);
    return {ok:true,json:async()=>JSON.parse(data),arrayBuffer:async()=>data.buffer.slice(data.byteOffset,data.byteOffset+data.length)};
  } catch {return {ok:false};}
};
const src = (path,query='') => import(pathToFileURL(`${process.cwd()}/src/${path}.js`).href+query);
const [{mountDungeonView,dungeonPoint,dungeonSnap},zt,{makeFrontierWalk},art,metrics] = await Promise.all([
  src('dungeon-view'),src('zone-travel'),src('frontier'),src('art'),src('frontier-view-metrics'),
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
const click=(el,key)=>{const ev=new window.Event('keydown');ev.key=key;el.dispatchEvent(ev);};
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
async function render(map, t=5000){
  await flush();
  for(let n=0;n<18;n++)tick(t+=frameMs);
  t+=1000;
  for(let n=0;n<16;n++)tick(t+=frameMs);
  await flush();
  tick(t+frameMs);
  return t+frameMs;
}
const modes = process.argv.slice(3);
if(!modes.includes('perf-only')){
  for(const [i,[a,b]] of [['th','asia'],['asia','west'],['west','cyberhell']].entries()){
    const map=route(a,b,.48);
    const t=await render(map);
    capture(map.canvas,`${phase}-zoom-route-${i+1}-a`);
    const plus=map.wrap.querySelector('[data-zoom=more]');
    if(phase!=='before'){
      if(plus.disabled)throw Error('no second route zoom');
      plus.click();await render(map,t);capture(map.canvas,`${phase}-zoom-route-${i+1}-b`);
      if(!plus.disabled)throw Error('more than two route zooms');
    }
    map.finish();
  }
  for(const zone of ['th','asia','west','cyberhell']){
    const map=courtyard(zone);
    const t=await render(map);
    capture(map.canvas,`${phase}-zoom-gate-${zone}-a`);
    if(phase!=='before'){
      const plus=map.wrap.querySelector('[data-frontier-zoom=more]');
      if(!plus||plus.disabled)throw Error('no second gate zoom');
      plus.click();await render(map,t);capture(map.canvas,`${phase}-zoom-gate-${zone}-b`);
      if(!plus.disabled)throw Error('more than two gate zooms');
    }
    map.finish();
  }
  for(const [i,p] of [.12,.49,.86].entries()){
    const map=route('west','cyberhell',p);
    await render(map,4050);
    capture(map.canvas,`${phase}-fx-34-${i+1}`);
    map.finish();
  }
}
if(!modes.includes('visual-only')){
  const timings={};
  for(const dpr of [2,1]){
    window.devicePixelRatio=globalThis.devicePixelRatio=dpr;
    for(const [name,p,key] of [['walk',.15,'ArrowRight'],['bridge',.36,'ArrowRight']]){
      const map=route('west','cyberhell',p);
      let t=await render(map,1000);
      const start=map.g.zoneTravel.active.position;
      click(map.canvas,key);
      const session=new Session();session.connect();
      const post=(method, params)=>new Promise((resolve,reject)=>session.post(method,params,(e,r)=>e?reject(e):resolve(r)));
      await post('Profiler.enable');await post('Profiler.setSamplingInterval',{interval:1000});await post('Profiler.start');
      const times=[];
      for(let n=0;n<60;n++){
        const start=performance.now();
        tick(t+=frameMs);
        times.push(performance.now()-start);
      }
      const {profile}=await post('Profiler.stop');session.disconnect();
      times.sort((a,b)=>a-b);
      const result={n:times.length,p50:times[29],p95:times[56],max:times.at(-1),over50:times.filter(x=>x>50).length,
        over100:times.filter(x=>x>100).length,start,end:map.g.zoneTravel.active.position,backing:[map.canvas.width,map.canvas.height]};
      timings[`dpr${dpr}-${name}`]=result;
      console.log(dpr,name,result);
      writeFileSync(new URL(`./${phase}-software-dpr${dpr}-${name}.cpuprofile`,out),JSON.stringify(profile));
      map.finish();
    }
  }
  writeFileSync(new URL(`./${phase}-software.json`,out),JSON.stringify(timings,null,2)+'\n');
}
