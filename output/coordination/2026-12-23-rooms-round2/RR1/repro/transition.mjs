import {registerHooks} from 'node:module';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createCanvas,Image as Native,loadImage,Path2D} from '@napi-rs/canvas';
const dir=fileURLToPath(new URL('.',import.meta.url));
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const [mode,...keys]=process.argv.slice(2);
registerHooks({load(url,context,next){
 const result=next(url,context);
 if(!url.startsWith('file:'))return result;
 const name=fileURLToPath(url).slice(process.cwd().length+1);
 if(['src/room.js','src/canteen-room-motion.js','src/route-blockout/room-floor.js','src/route-blockout/rooms-baked.js'].includes(name)){
  let source=mode==='before'?execFileSync('git',['show','42c84d43:'+name],{encoding:'utf8'}):fs.readFileSync(name,'utf8');
  if(name==='src/room.js')source=source.replace("movedSim = -1e9, direction = 'down'","movedSim = -1e9, direction = globalThis.facing");
  return {format:'module',source,shortCircuit:true};
 }
 return result;
}});
let time=0;
let pending=[];
const root=pathToFileURL(process.cwd()+'/');
const filepath=url=>fileURLToPath(new URL(url,root));
const noop=()=>{};
Object.assign(globalThis,{
 performance:{now:()=>time},Path2D,devicePixelRatio:1,
 matchMedia:()=>({matches:true,addEventListener:noop}),
 location:{search:'?blockout=1&light=0',href:root.href},
 addEventListener:noop,removeEventListener:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop,
 fetch:async url=>({ok:true,json:async()=>read(filepath(url))}),
 Image:class extends Native{
  set src(url){
   const p=filepath(url);this.url=p;
   if(!fs.existsSync(p)){this.onerror?.();return;}
   super.src=fs.readFileSync(p);pending.push(this.decode());
  }
  get src(){return this.url}
 }
});
const mod=path=>import(new URL('src/'+path+'.js',root));
const {makeRoom,TH_CANTEEN_ROOM}=await mod('room');
const {createGame}=await mod('game');
const {STATIONS}=await mod('data');
const {wideStationRoom}=await mod('room-art-assets');
const {teaRoom}=await mod('tea-recovery');
const {roomFloors}=await mod('route-blockout/rooms-baked');
const g=createGame();g.save=noop;g.onChange=noop;
globalThis.document={createElement:()=>createCanvas(1,1),addEventListener:noop,removeEventListener:noop,hidden:false,baseURI:root.href};
const pts=read(dir+'points.json');
for(const key of keys.length?keys:Object.keys(pts)){
 const config=key==='canteen'?TH_CANTEEN_ROOM:key==='tea'?teaRoom('th'):wideStationRoom('th',key);
 const floor=roomFloors[key];
 const def=STATIONS.find(s=>s.k===key)??{k:key};
 const bg=await loadImage(filepath(floor.image));
 const w=bg.width,h=bg.height;
 const cv=createCanvas(w,h);
 Object.assign(cv,{getBoundingClientRect:()=>({left:0,top:0,width:w,height:h}),addEventListener:noop,removeEventListener:noop});
 const ctx=cv.getContext('2d');
 const real=ctx.drawImage.bind(ctx);
 let report=[];
 ctx.drawImage=(im,...args)=>{if(im.url)report.push([im.url.split('/').pop(),ctx.globalAlpha]);return real(im,...args)};

 const [x,y]=({canteen:[337,405],tarang:[175,453],krata:[200,439],krajok:[410,450]})[key];
 globalThis.facing='up';
 const room=makeRoom(cv,g,def,{...config,me:[(x+.5)/floor.width,(y+.5)/floor.height]},floor.image,null);
 time=100;
 const record=[];
 for(let j=0;j<95;j++){
  if(j===12)room.walkTo(.5,.63);
  report=[];room.tick(24);time+=24;
  if(pending.length)await Promise.all(pending.splice(0));
  const a=report.filter(e=>key==='krajok'?e[0].includes('front-v4'):e[0].includes('canopy'));
  if(a.length)record.push([j,...room.pos().slice(0,2),Math.min(...a.map(e=>e[1]))]);
 }
 const values=record.map(r=>+r[3].toFixed(3));
 const min=Math.min(...values);
 console.log(key,values.filter((v,i)=>v!==values[i-1]).join(' '));
 if(min!==(key==='krajok'?.55:.45)||values.at(-1)!==1||values.length<80)process.exitCode=1;
 room.destroy();
}
