const zone=process.argv[2]
import {roomBackground} from '../../../src/zone-rooms.js'
import {roomBlockout} from '../../../src/route-blockout/room-floor.js'
import {ASIA_CANTEEN_ROOM as r,westServerPoint as asiaServerPoint} from '../../../src/canteen-room-motion.js'
import {roomExit} from '../../../src/proximity.js'
import assert from 'node:assert/strict'
const exit=roomExit('canteen',zone,r,'?blockout=1')
for(const q of ['?blockout=1','?blockout=1&light=0']){
 const p=roomBlockout(zone,'canteen',roomBackground(zone,'canteen','?blockout=1'),q)
 const {width:w,height:h}=p
 const points=[r.me,r.act,[exit.x,exit.y],...r.cooks.map(([x,y])=>[x,y]),...r.spots,[.43,.476],[.473,.504],[.516,.532],...[0,1].map(i=>asiaServerPoint(24,i))]
 let routes=0
 for(const a of points)for(const b of points){
  let from=a
  for(const c of [...p.route(a,b),b]){assert(p.clear(...from,...c),[from,c].join('-'));from=c}
  routes++
 }
 for(const step of [1,2]){
  let list=[],grid=new Uint8Array(w*h),all=0
  const at=i=>[(i%w+.5)/w,(Math.floor(i/w)+.5)/h]
  for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
    if(p.inside(...at(x+y*w))){grid[x+y*w]=1;all++}
  }
  const visit=i=>{if(grid[i]===1){grid[i]=2;list.push(i)}}
  visit(520+320*w)
  for(let i of list){
   for(let j of [i-step*w,i-step,i+step,i+step*w])if(grid[j]===1&&p.clear(...at(i),...at(j)))visit(j)
  }
  const unseen=grid.reduce((a,v,i)=>v===1?[...a,i]:a,[])
  let connected=0
  for(const i of unseen){
   let a=at(i)
   for(const b of [...p.route(a,r.me),r.me]){assert(p.clear(...a,...b));a=b}
   connected++
  }
  assert.equal(list.length+connected,all)
  console.log({q,lit:p.lit,step,all,connectedOnLattice:list.length,viaNativeGrid:connected,reachPercent:100,routes})
 }
}
