import {before,label} from './base.mjs'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const require=createRequire(import.meta.url),sharp=require('sharp')
const {createCanvas,Image:NativeImage,Path2D,DOMMatrix}=require('@napi-rs/canvas')
require('@napi-rs/canvas').GlobalFonts.registerFromPath('/System/Library/Fonts/Supplemental/Thonburi.ttc','sans-serif');const out=import.meta.dirname+'/frames';mkdirSync(out,{recursive:true})
let pending=0,clock=2345,layers=[],dpr=1,missing=new Set(),alpha=[]
const timer=performance.now.bind(performance)
performance.now=()=>clock
Object.defineProperty(globalThis,'localStorage',{value:{getItem:()=>null,setItem(){},removeItem(){}}})
class Image extends NativeImage{
 set src(url){
   const src=String(url).split('?')[0],on=this.onload,err=this.onerror
   pending++
   this.onload=()=>{this.decoded=true;pending--;on?.call(this)}
   this.onerror=e=>{pending--;missing.add(src);err?.call(this,e)}
   try{super.src=src.startsWith('data:')?url:readFileSync(src)}catch(e){this.onerror(e)}
 }
 get complete(){return this.decoded===true}
 get src(){return super.src}
}
const noop=()=>{}
function canvas(){
 const c=createCanvas(1,1)
 Object.assign(c,{style:{},setAttribute:noop,addEventListener:noop,removeEventListener:noop,getBoundingClientRect:()=>({left:0,top:0,width:832,height:468}),after(t){layers.splice(layers.indexOf(c)+1,0,t)},remove(){layers=layers.filter(n=>n!==c)}})
 return c
}
Object.assign(globalThis,{Path2D,DOMMatrix,Image,HTMLImageElement:Image,location:{search:'?blockout=1',href:'http://localhost/'},window:globalThis,requestAnimationFrame:noop,cancelAnimationFrame:noop,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false}),document:{createElement:canvas,baseURI:'http://localhost/',querySelector:()=>null,querySelectorAll:()=>[],documentElement:{}},fetch:async url=>{try{const b=readFileSync(String(url).split('?')[0]);return {ok:true,json:async()=>JSON.parse(b),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}catch{return {ok:false}}}})
const root='../../../../src/'
const {makeRoom,TH_CANTEEN_ROOM}=await import(root+'room.js'),{createGame}=await import(root+'game.js'),{STATIONS,ROOM_DEFAULT}=await import(root+'data.js'),{roomBackground}=await import(root+'zone-rooms.js'),{bindZone}=await import(root+'art.js'),{roomExit}=await import(root+'proximity.js'),{canteenPoint}=await import(root+'canteen.js'),{roomBlockout}=await import(root+'route-blockout/room-floor.js')
const settle=async()=>{do{await new Promise(r=>setTimeout(r,8))}while(pending)}
const record=[]
async function open(zone,query){
 clock=2345;location.search=query
 globalThis.devicePixelRatio=dpr
 const cv=canvas();cv.parentElement={classList:{contains:()=>true}};layers=[cv]
 const c=cv.getContext('2d'),draw=c.drawImage.bind(c)
 if(!process.argv.includes('bench'))c.drawImage=(image,...args)=>{if(image.width===400||image.width===1199)alpha.push(c.globalAlpha);if(process.argv.includes('trace')&&clock===2660){
 const count=()=>c.getImageData(654,333,48,55).data.filter((n,i)=>i%4===3&&n>120).length
 let pre=count()
 draw(image,...args)
 console.log(image.width, args.map(Math.round).slice(-4), c.globalCompositeOperation, pre, count(),c.getTransform().e,c.getTransform().f)
 return
 }
 return draw(image,...args)}
 const g=createGame();Object.assign(g,{zone,outfit:zone,save:noop,onChange:noop,paused:false})
 bindZone(()=>zone)
 const def=STATIONS.find(s=>s.k==='canteen'),st={def,slots:[]}
 g.stations.push(st)
 const [x,y]=canteenPoint(g)
 const worker=(id,mode,kind,dist=0)=>({x:x+dist,y,id:'worker:'+id,homeZone:zone,mode,job:kind?{kind,ms:1250,prep:1620,phase:'pickup'}:null,stamina:75,funded:true,arrived:!dist,face:1,moving:!!dist})
 g.workerState={workers:[worker(1,'cook','cook'),worker(2,'serve','food',45),worker(3,'auto'),worker(4,'auto')]}
 g.crew=[{id:'taan',k:'taan',x:x+12,y,face:-1,mealSeq:{phase:'eat',from:null,ms:700}}]
 const room={...ROOM_DEFAULT,souls:[],crew:null,me:[.5,.9],walk:[.2,.65,.8,.94],act:[.5,.7],...zone==='th'?TH_CANTEEN_ROOM:{}}
 const src=roomBackground(zone,'canteen'),p=roomBlockout(zone,'canteen',src)
 const r=makeRoom(cv,g,def,room,src,null);r.st=st
 r.exitSpot={reach:.1,...roomExit('canteen',zone,room),label:'ออกไปแผนที่'}
 for(let i=0;i<5;i++){r.tick(0);await settle()}
 return {r,p,g,cv}
}
async function capture(name,scene,target){
 const {r,p,cv}=scene
 if(target){
  r.walkTo(...target)
  let steps=0
  while(r.pos()[2]!=null&&++steps<150){
   clock+=120;r.tick(120)
   if(p&&!p.inside(...r.pos()))throw new Error('walk '+r.pos())
  }
  if(steps>=150)console.log('STUCK',target,r.pos())
 }
 await settle()
 for(let i=0;i<7;i++){clock+=45;alpha=[];r.tick(45)}
 await settle()
 alpha=[];r.tick(process.argv.includes("delivery")?16:0)
 const image=createCanvas(cv.width,cv.height),ctx=image.getContext('2d')
 for(const canvas of [...layers].sort((a,b)=>Number(a.style.zIndex||0)-Number(b.style.zIndex||0)))ctx.drawImage(canvas,0,0,cv.width,cv.height)
 const raw=ctx.getImageData(0,0,cv.width,cv.height).data
 const file=label+'-'+name+'-d'+dpr+'.webp'
 record.push({file,target,actual:r.pos(),trees:[...alpha],clock,layers:layers.length,digest:createHash('sha256').update(raw).digest('hex')})
 await sharp(Buffer.from(raw),{raw:{width:cv.width,height:cv.height,channels:4}}).webp({quality:92,effort:2}).toFile(out+'/'+file)
 console.log(file,r.pos().slice(0,2),alpha)
}
if(process.argv.includes('delivery')){
 dpr=2
 const sheet=[]
 for(const q of ['?blockout=1&light=1','?blockout=0&light=0']){
  const row=q.includes('light=1')?0:1
  const scene=await open('asia',q),server=scene.g.workerState.workers[1]
  for(let i=0;i<10;i++){
   if(i===1)server.meal=true
   const name='service-'+row+'-'+i
   await capture(name,scene)
   const file=out+'/'+record.at(-1).file
   const img=await sharp(file).extract({left:756,top:264,width:908,height:672}).resize(454,336).webp({quality:92}).toBuffer()
   sheet.push({input:img,left:i%5*454,top:(row*2+Math.floor(i/5))*336})
  }
  scene.r.destroy()
 }
 await sharp({create:{width:2270,height:1344,channels:3,background:'#181818'}}).composite(sheet).webp({quality:94}).toFile(import.meta.dirname+'/delivery.webp')
 writeFileSync(import.meta.dirname+'/delivery.json',JSON.stringify({record,missing:[...missing]},null,2))
 process.exit()
}

const points=[
 ['counter-west-rear',.403,.378],['counter-mid-rear',.513,.402],['stove-left',.544,.385],['stove-front',.594,.443],['steamers',.685,.472],['prep-rear',.732,.482],['column-rear',.67,.508],['column-front',.68,.632],['counter-front',.538,.54],['counter-left',.415,.47],['prep-front',.787,.564],['cask-left',.799,.555],['cask-front',.822,.597],['east-column',.844,.639],['barrel',.305,.408],['west-rail',.12,.504],['front-left',.166,.636],['front-mid',.335,.82],['under-pine',.405,.833],['near-pine',.405,.57],['front-tip',.523,.985],['front-right',.648,.918],['stair-post',.71,.85],['stair-east',.851,.68],['stair-top',.786,.768],['stair-middle',.836,.884],['stair-bottom',.884,.95],['east-rail',.902,.907],['west-stair-rail',.792,.968],['overview',.606,.669],
 ['barrel-side',.362,.401],['post-base',.68,.611],['counter-side',.633,.617],['prep-aisle',.742,.65],['upper-landing',.823,.71],['stair-left',.781,.871],['stair-low',.841,.938],['stair-entry',.714,.775],['canopy-east',.477,.838],['counter-service',.56,.529]
]
if(process.argv.includes('profile')){
 const s=await open('asia','?blockout=1&light=1');delete s.cv.getContext('2d').drawImage
 const prototype=Object.getPrototypeOf(s.cv.getContext('2d')),memo={}
 for(const key of Object.getOwnPropertyNames(prototype).filter(k=>typeof Object.getOwnPropertyDescriptor(prototype,k).value==='function'&&k!=='constructor')){
  const base=prototype[key]
  prototype[key]=function(...args){
   const name=this.canvas.width+' '+key+(key==='drawImage'?' '+args[0].width+' '+(args[0] instanceof Image?'I':'C'):'')
   const start=timer()
   const ret=base.apply(this,args)
   memo[name]=(memo[name]||0)+timer()-start
   return ret
  }
 }
 let start=timer()
 for(let j=0;j<50;j++){clock+=16;s.r.tick(16)}
 console.log((timer()-start)/50,Object.entries(memo).sort((a,b)=>b[1]-a[1]).slice(0,20).map(([name,t])=>name+' '+(t/50).toFixed(3)))
 process.exit()
}

if(process.argv.includes('bench')){
 const composite=process.argv.includes('composite'),observations=[]
 for(dpr of [1,2]){
  for(const query of ['?blockout=1&light=1','?blockout=1&light=0','','?blockout=0&light=0']){
   const s=await open('asia',query)
   const out=createCanvas(s.cv.width,s.cv.height),view=out.getContext('2d')
   const sorted=[...layers].sort((a,b)=>Number(a.style.zIndex||0)-Number(b.style.zIndex||0))
   function frame(){
     clock+=16;s.r.tick(16)
     if(composite){
       for(const layer of sorted)view.drawImage(layer,0,0,out.width,out.height)
       view.getImageData(0,0,1,1)
     }
   }
   for(let i=0;i<45;i++)frame()
   await settle()
   const runs=[]
   for(let i=0;i<7;i++){
    const t=timer()
    for(let j=0;j<30;j++)frame()
    runs.push((timer()-t)/30)
   }
   const median=runs.slice().sort((a,b)=>a-b)[3]
   observations.push({query,dpr,median,runs}); console.log(label,query,dpr,median)
   s.r.destroy()
  }
 }
 writeFileSync(import.meta.dirname+'/'+label+(composite?'-composite':'-bench')+'.json',JSON.stringify(observations,null,2))
 process.exit()
}

for(dpr of [1,2]){
 if(process.argv.includes('quick')&&dpr===2)break
 const scene=await open('asia','?blockout=1&light=1')
 await capture('spawn',scene)
 for(let [name,x,y] of points){
  if(process.argv.includes('quick')&&!['counter-mid-rear','under-pine','overview'].includes(name))continue
  await capture(name,scene,[x,y])
 }
 scene.r.destroy()
 if(process.argv.includes('quick'))break
 for(const zone of ['asia','th','west','cyberhell']){
  for(const [i,q] of ['','?blockout=0&light=0','?blockout=1&light=1'].entries()){
   const s=await open(zone,q)
   await capture(zone+i,s)
   s.r.destroy()
  }
 }
}
writeFileSync(import.meta.dirname+'/'+label+'.json',JSON.stringify({record,missing:[...missing]},null,2))
console.log('missing',missing)
