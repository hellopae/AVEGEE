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
 const results=[];
 for(const [i,[x,y]] of pts[key].entries()){
  for(const face of ['up','right']){
   globalThis.facing=face;
   const room=makeRoom(cv,g,def,{...config,me:[(x+.5)/floor.width,(y+.5)/floor.height]},floor.image,null);
   time=100;
   for(let j=0;j<7;j++){
    report=[];room.tick(0);time+=48;
    if(pending.length)await Promise.all(pending.splice(0));
   }
   const [u,v]=room.pos();
   const [cx,cy]=room.project([u,v]);
   const tile=createCanvas(120,180);
   tile.getContext('2d').drawImage(cv,60-Math.round(cx),151-Math.round(cy));
   fs.writeFileSync(dir+mode+'-'+key+'-'+i+face+'.png',tile.toBuffer('image/png'));
   results.push([i,face,Math.round(u*floor.width*10)/10,Math.round(v*floor.height*10)/10,report.filter(r=>r[1]<1)]);
   room.destroy();
  }
 }
 fs.writeFileSync(dir+mode+'-'+key+'.json',JSON.stringify(results));
 console.log(key,results.filter(r=>r[4].length).map(r=>r[0]+' '+r[4].map(e=>e[1].toFixed(2))).join(', '));
}
