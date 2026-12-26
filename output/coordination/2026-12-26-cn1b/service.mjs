const zone=process.argv[2]
import {before,label} from './base.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const root='../../../src/'
const {createGame}=await import(root+'game.js'),{STATIONS,syncSceneZone}=await import(root+'data.js')
const {resetWalk,nearestWalk,setBlocks,setNpcDiscs}=await import(root+'walk.js?v=k1d')
const {stepCanteen,canteenPoint,canteenState}=await import(root+'canteen.js')
const {stepWorkers,advanceWorkers}=await import(root+'workers.js')
const {roomBackground}=await import(root+'zone-rooms.js'),{roomBlockout}=await import(root+'route-blockout/room-floor.js')
const {asiaCanteenMotion}=await import(root+'canteen-room-motion.js')
const plan=roomBlockout(zone,'canteen',roomBackground(zone,'canteen','?blockout=1'),'?blockout=1')
const trace=[]
for(let i=0;i<20;i++){

 const g=createGame()
 Object.assign(g,{zone:zone,save:()=>true,onChange(){},coin:10000,food:10,paused:false,level:5,mobs:[]})
 syncSceneZone(zone);resetWalk();setBlocks([],[]);setNpcDiscs([])
 g.zoneEvents.th={frontierBreach:'cleared'}
 g.stations.push({def:STATIONS.find(s=>s.k==='canteen'),slots:[]})
 const at=canteenPoint(g),s=canteenState(g)
 const cook=g.hireWorker('cook'),server=g.hireWorker('serve'),taan=g.crewOf('taan')
 assert.ok(cook&&server)
 ;[cook.x,cook.y]=at
 ;[server.x,server.y]=nearestWalk(at[0]+50,at[1]+100)
 ;[taan.x,taan.y]=nearestWalk(at[0]+(i%5-2)*30,at[1]+240+i*8)
 taan.hunger=35
 g.setWorkerServeTarget(server.id,taan.id)
 let ms=0,stock,pickup,delivered
 const motion=before?null:asiaCanteenMotion(plan)
 for(;ms<60000;ms+=16){
  if(ms%480===0)stepWorkers(g)
  stepCanteen(g,16)
  advanceWorkers(g,16)
  if(s.meals&&!stock)stock=ms+16
  if(server.meal&&!pickup)pickup=ms+16
  if(motion){
   const poses=motion(g,g.workerState.workers,16)
   for(const {point} of poses)if(point[1]<1)assert.ok(plan.inside(...point),'off floor '+point)
  }
  if(s.served===1){delivered=ms+16;break}
 }
 assert.equal(s.served,1,JSON.stringify([i,at,server,taan]))
 const snapshot=g.snapshot()
 const hash=createHash('sha256').update(JSON.stringify(snapshot)).digest('hex')
 trace.push({round:i+1,stock,pickup,delivered,meals:s.meals,served:s.served,food:g.food,cooked:g.workerState.ledger.cooked,coin:g.coin,hash})
}
writeFileSync(import.meta.dirname+'/'+zone+'-'+label+'-service.json',JSON.stringify(trace,null,2))
console.log(label,trace.length,trace[0],trace.at(-1))
