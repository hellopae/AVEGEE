const opts=new URLSearchParams(location.hash.slice(1)),z=opts.get('zone')||'west',old=location.pathname.startsWith('/before/')
const phase=opts.get('phase')||'before', game=document.getElementById('game'),errors=[]
const info={phase,z,old,errors,nativeDpr:devicePixelRatio,userAgent:navigator.userAgent,query:location.search}
const log=t=>document.getElementById('msg').innerText=z+' '+phase+' '+t
const save=async(name,data)=>{const r=await fetch('/'+z+'-'+name,{method:'POST',body:data});if(!r.ok)throw Error('save '+name)}
const report=()=>save(phase+'.json',JSON.stringify(info,null,2))
const fail=async e=>{errors.push(String(e?.stack||e));log(errors.join(' '));await report()}
addEventListener('error',e=>fail(e.error||e.target?.src||e.message),true)
addEventListener('unhandledrejection',e=>fail(e.reason))
const pause=ms=>new Promise(r=>setTimeout(r,ms))
const canvas=(w=1664,h=936)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const encode=async(name,c)=>save(name+'.webp',await new Promise(r=>c.toBlob(r,'image/webp',.97)))
const diff=(c,d)=>{const pix=a=>new Uint32Array(a.getContext('2d').getImageData(0,0,a.width,a.height).data.buffer),a=pix(c),b=pix(d);return a.reduce((n,v,i)=>n+(v!==b[i]),0)}
const normal=phase.startsWith('perf')||phase==='motion'
info.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const requests=[]
new PerformanceObserver(list=>{for(let e of list.getEntries())if(e.responseStatus>=400)errors.push(e.name+' '+e.responseStatus)}).observe({type:'resource',buffered:true})
async function run(){
 const fallback=['original','default','off-old','off'].includes(phase)
 if(fallback){
  let seed=254
  Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  Object.defineProperty(performance,'now',{value:()=>2400})
 }
 const art=await import('./src/art.js');art.bindZone(()=>z);art.bindHeroStyle(()=>z)
 const {createGame}=await import('./src/game.js'),{STATIONS,ROOM_DEFAULT}=await import('./src/data.js')
 const {roomBackground}=await import('./src/zone-rooms.js'),{roomExit}=await import('./src/proximity.js')
 const {makeRoom}=await import('./src/room.js'),{canteenPoint}=await import('./src/canteen.js')
 const targets=await (await fetch(''+z+'-points.json')).json()
 const def=STATIONS.find(d=>d.k==='canteen'),room={...ROOM_DEFAULT,souls:[],crew:null,me:[.5,.9],walk:[.2,.65,.8,.94],act:[.5,.7]}
 const src=roomBackground(z,'canteen'),exit=roomExit('canteen',z,room)
 info.src=src;info.exit=exit
 const g=createGame();Object.assign(g,{zone:z,outfit:z,save:()=>true,onChange(){},paused:false})
 const st={def,slots:[]};g.stations.push(st)
 const cv=canvas();game.append(cv)
 if(phase==='empty')window.empty=window.noFire=true
 if(phase.startsWith('perf')){game.style.width='1440px';game.style.height='900px'}
 const rm=makeRoom(cv,g,def,room,src,null)
 if(!window.empty)rm.exitSpot={reach:.1,...exit,label:'ออกไปแผนที่'}
 info.spawn=rm.pos();info.lit=rm.plan?.lit
 let clock=2000
 const show=t=>rm.draw(t,st)
 for(let i=0;i<21;i++){show(clock);await pause(60)}
 info.hero=cv.dataset.yamaStyle
 info.layers=[...game.children].map(c=>[c.width,c.height,c.style.zIndex])
 if(!window.empty&&!info.hero)throw Error('missing hero')
 if(cv.width!==(phase.startsWith('perf')?2880:1664))throw Error('width '+cv.width)
 const shot=()=>{
  const c=canvas(cv.width,cv.height),ctx=c.getContext('2d'),base=cv.getBoundingClientRect()
  for(let layer of [...game.children].sort((a,b)=>a.style.zIndex-b.style.zIndex)){
   const r=layer.getBoundingClientRect()
   ctx.drawImage(layer,(r.left-base.left)*2,(r.top-base.top)*2,r.width*2,r.height*2)
  }
  return c
 }
 const walk=to=>{
  rm.walkTo(...to);let steps=0
  while(rm.pos()[2]!=null){
   rm.step(16);clock+=16
   if(++steps>2400)throw Error('stuck '+rm.pos())
   if(rm.plan&&!rm.plan.inside(...rm.pos()))throw Error('off floor '+rm.pos())
  }
  let at=rm.pos().slice(0,2)
  if(!old&&rm.plan&&Math.hypot(...at.map((v,i)=>v-to[i]))>1e-6)throw Error('miss '+to+' '+at)
  return {to,steps,at}
 }
 const occupy=()=>{
   const [x,y]=canteenPoint(g)
   const worker=(id,mode,kind,dist=0)=>({x:x+dist,y,id:'worker:'+id,homeZone:z,mode,job:kind?{kind,ms:1250,prep:1620,phase:'pickup'}:null,stamina:75,funded:true,arrived:!dist,face:1,moving:!!dist})
   g.workerState={workers:[worker(1,'cook','cook'),worker(2,'serve','food',45),worker(3,'auto'),worker(4,'auto')]}
   g.crew=[{id:'taan',k:'taan',x:x+12,y,face:-1,mealSeq:{phase:'eat',from:null,ms:700}}]
 }
 if(phase==='empty'){
  const im=new Image();im.src=src;await im.decode()
  const ref=canvas();ref.getContext('2d').drawImage(im,0,0)
  info.differentPixels=diff(shot(),ref)
 }else if(phase.startsWith('perf')||phase==='motion'){
  const proto=CanvasRenderingContext2D.prototype,read=proto.getImageData,draw=proto.drawImage
  info.reads=[];info.bad=[]
  proto.getImageData=function(...a){info.reads.push(new Error().stack);return read.apply(this,a)}
  proto.drawImage=function(img,...a){if(['multiply','lighter'].includes(this.globalCompositeOperation)&&a.at(-2)>=cv.width&&a.at(-1)>=cv.height)info.bad.push(this.globalCompositeOperation);return draw.call(this,img,...a)}
  const dt=[],raf=[];let prev
  for(let i=-24;i<144;i++){
   if(i%4===0)walk(targets[((i+36)%36+Math.floor(Math.max(i,0)/36))%36])
   const now=await new Promise(requestAnimationFrame)
   const start=performance.now();show(now)
   if(i>=0){dt.push(performance.now()-start);raf.push(now-prev)}
   prev=now
  }
  proto.getImageData=read;proto.drawImage=draw
  Object.assign(info,{dt,raf,mean:dt.reduce((a,b)=>a+b)/dt.length})
  if(phase==='motion'){
   walk([.55,.65]);const fire=canvas(96*4,80*2),light=game.querySelector('canvas[width="167"]'),pulses=new Set()
   for(let i=0;i<8;i++){
    show(10000+i*80);pulses.add(light?.toDataURL())
    fire.getContext('2d').drawImage(shot(),936,302,96,80,(i%4)*96,Math.floor(i/4)*80,96,80)
   }
   info.pulses=pulses.size;await encode('fire',fire);await encode('live',shot())
  }
 }else{
  if(fallback){
   const c=shot(),buf=c.getContext('2d').getImageData(0,0,c.width,c.height).data
   info.raw=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf))).map(b=>b.toString(16).padStart(2,'0')).join('')
  }
  await encode(phase,shot())
  if(['before','after'].includes(phase)){
   const sheet=canvas(6*228,6*216);info.walk=[]
   for(let [i,to] of targets.entries()){
    log('walk '+i)
    const step=walk(to);info.walk.push(step)
    for(let k=0;k<8;k++)show(clock+=45)
    await pause(45);show(clock)
    const [x,y]=step.at
    sheet.getContext('2d').drawImage(shot(),Math.min(1436,Math.max(0,Math.round(x*1664)-114)),Math.min(720,Math.max(0,Math.round(y*936)-158)),228,216,i%6*228,Math.floor(i/6)*216,228,216)
   }
   await encode(phase+'-edges',sheet)
   walk([.5,.66]);occupy()
   for(let i=0;i<100;i++){rm.step(100);show(clock+=100);await pause(12)}
   for(let i=0;i<8;i++)show(clock+=45)
   const a=shot();show(clock+930);info.reducedDiff=diff(a,shot())
   await encode(phase+'-crew',a)
  }
 }
 rm.destroy();await report();log('done '+errors.length+' errors')
 return
 }
run().catch(fail)
