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
const {drawWorker}=await import('../../../../src/workers.js');
const {drawCrewWalk,bindZone}=await import('../../../../src/art.js');
const {pathWalkPose}=await import('../../../../src/escort.js');
const zones=['th','asia','west','cyberhell'], actors=['worker','taan','dam','plerng','kan','boon','nira','guard'];
const cell=108,cv=createCanvas(16*cell+130,actors.length*cell+46),c=cv.getContext('2d');
const metrics=[];
for(const zone of zones){
 bindZone(()=>zone);
 const draw=(check)=>{
 c.fillStyle='#231926';c.fillRect(0,0,cv.width,cv.height);
 c.fillStyle='#ffdb8b';c.font='bold 18px sans-serif';c.fillText(zone,18,31);
 for(const [i,who] of actors.entries()){
  const y=i*cell+46;
  c.fillStyle='#fff0da';c.font='16px sans-serif';c.fillText(who,18,y+60);
  for(const [j,[dx,dy]] of [[0,100],[0,-100],[-100,0],[100,0]].entries()){
   const hashes=new Set();
   for(let phase=0;phase<4;phase++){
    const distance=phase*(i?14:j<2?16:6);
    const {direction,face}=pathWalkPose([[0,0],[dx,dy]],distance/100);
    const x=130+(j*4+phase)*cell;
    if(!(phase||i)){c.fillStyle='#efbb6d';c.fillText(direction,x+10,31);}
    c.fillStyle=j%2?'#41313d':'#352731';c.fillRect(x,y,cell-1,cell-1);
    if(who==='worker')drawWorker(c,{homeZone:zone,x:x+54,y:y+94,face,heading:direction,moving:true,walkDistance:distance},0,80);
    else if(!drawCrewWalk(c,'crew-'+who,x+54,y+94,80,distance,face,direction)&&check)throw Error(zone+'/'+who+'/'+direction);
    if(check)hashes.add(createHash('sha256').update(c.getImageData(x,y,cell,cell).data).digest('hex'));
   }
   if(check)metrics.push({zone,who,dir:['down','up','left','right'][j],unique:hashes.size});
  }
 }
 };
 for(let i=0;i<3;i++){draw(false);while(pending)await new Promise(r=>setTimeout(r,20));}
 draw(true);writeFileSync(out+'/RV1b-'+zone+'.png',cv.toBuffer('image/png'));
}
console.log(metrics.length,metrics.filter(m=>m.unique<4),errors);writeFileSync(out+'/walk-frames.csv','zone,actor,direction,unique_images_in_four_phases\n'+metrics.map(m=>Object.values(m).join(',')).join('\n'));
