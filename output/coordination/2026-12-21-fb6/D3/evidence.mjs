// Node/offscreen evidence. This is the real town renderer, without DOM HUD,
// browser compositing, rAF, touch input or CDP CPU throttling. Not LOAD-01b.
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
const require=createRequire(import.meta.url);
const dependency=process.env.WEATHER_CANVAS||'/Users/agapae/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas';
const {createCanvas,Image:NativeImage,GlobalFonts}=require(dependency);
GlobalFonts.registerFromPath('/System/Library/Fonts/Supplemental/Thonburi.ttc','IBM Plex Sans Thai');
const out='output/coordination/2026-12-21-fb6/D3';
const memory=new Map();Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)}});
const errors=new Set();let pending=0;
class LocalImage extends NativeImage {
 set src(url){
  pending++;
  const done=this.onload,fail=this.onerror;
  this.onload=(...a)=>{pending--;done?.(...a);};this.onerror=(...a)=>{pending--;fail?.(...a);};
  try{super.src=String(url).startsWith('data:')?url:readFileSync(String(url).split('?')[0]);}catch(e){errors.add(String(url));pending--;queueMicrotask(()=>fail?.(e));}
 }
 get src(){return super.src;}
}
globalThis.Image=globalThis.HTMLImageElement=LocalImage;
globalThis.document={createElement:()=>createCanvas(1,1),querySelector:()=>null,documentElement:{},querySelectorAll:()=>[]};
let reduced=false;
globalThis.matchMedia=()=>({get matches(){return reduced;}});
globalThis.fetch=async url=>{try{const b=readFileSync(String(url).split('?')[0]);return{ok:true,json:async()=>JSON.parse(b),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};}catch{return{ok:false,json:async()=>null};}};
const window=globalThis;
Object.assign(globalThis,{devicePixelRatio:1,requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{},addEventListener(){},removeEventListener(){}});
const cv=createCanvas(1500,802);
Object.assign(cv,{getBoundingClientRect:()=>({width:1500,height:802}),addEventListener(){},removeEventListener(){}});
 const {makeRoom}=await import('../../../../src/room.js'),{wideStationRoom}=await import('../../../../src/room-art-assets.js'),{normalizeWorkers}=await import('../../../../src/workers.js'),{STATIONS}=await import('../../../../src/data.js');
 Object.assign(window,await import('../../../../src/station-mastery.js'));
 const {bindZone}=await import('../../../../src/art.js');bindZone(()=>g.zone);
 window.clock=100;performance.now=()=>clock;
 window.make=(k,zone='th')=>{
 window.R?.destroy();
 const d=STATIONS.find(s=>s.k===k),c=wideStationRoom(zone,k);
 window.g={zone,held:[],crew:[],items:[],food:100,coin:1000,stations:[{def:d,slots:[]}],inventory:{},mp:64,mpMax:64,hp:100,hpMax:100,save:()=>true,crewOf:()=>null,sentences:['ณัฐ','มาลี','วิชัย'].map((who,i)=>({stage:k==='tarang'?'prison':'gate',zone,repentant:true,soul:{id:i+1,who,sp:i+1}})),workerState:normalizeWorkers({workers:[{id:'worker:1',homeZone:zone,x:d.x-120,y:d.y,stamina:100}]})};
 window.R=makeRoom(cv,g,d,c,c.image,null);R.tick(0);
 }
 make('tarang');
const warm=async()=>{for(let i=0;i<4;i++){while(pending) await new Promise(r=>setTimeout(r,20));R.tick(0)}}
const snap=name=>writeFileSync(out+'/'+name+'-'+process.argv[2]+'.png',cv.toBuffer('image/png'));
await warm()
g.sentences[0].inspected=true;R.gateEffect(1,'scan');clock+=390;R.tick(0);
snap('RV1a')
clock+=900;R.prisonEscort(1,()=>{});R.tick(0);console.log(g.workerState.workers[0].job)
await warm()
for(let i=0;i<16;i++){clock+=135;R.tick(0);snap('RV1b-'+String(i).padStart(2,'0'))}
for(const zone of ['th','asia','west','cyberhell']){
 make('sawan',zone);window.seated=false;R.meditate(()=>window.seated=true);
 await warm();for(let i=0;i<55&&!window.seated;i++)R.tick(100);R.breathPose(6);
 await warm();console.log(zone,R.pos(),errors);snap('RV2a-'+zone)
}
