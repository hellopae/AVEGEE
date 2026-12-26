import {roomBlockout} from '../../../src/route-blockout/room-floor.js';
import {roomBackground} from '../../../src/zone-rooms.js';
import {writeFileSync} from 'node:fs'
const z=process.argv[2],q='?blockout=1',p=roomBlockout(z,'canteen',roomBackground(z,'canteen',q),q)
const at=(x,y)=>p.inside((x+.5)/1000,(y+.5)/535)
const bottom=(x,y=534)=>{while(!at(x,y)&&y>0)y--;return [x,y]}
const contacts=[61,115,165,235,298,337,396,458,493,578,637,708,751,799,856,728,783].map(x=>bottom(x,x===856?384:534))
contacts.push(...[420,520,561,637,679,725].map(x=>bottom(x,Math.round(208+(x-380)*.33))))
console.log(JSON.stringify(contacts))
const points=[[100,224],[273,197],[302,210],[316,208],[377,215],[432,236],[609,289],[578,229],[596,191],[687,310],[734,328],[781,271],[814,302],[848,313],[858,338],[853,374],[780,413],[821,449],[882,492],[891,526],[840,503],[772,503],[713,460],[643,514],[520,533],[414,509],[333,447],[266,421],[165,355],[60,310],[420,214],[517,240],[675,270],[736,258],[790,301],[620,292]]
const snapped=points.map(([x,y])=>p.snap(x/1000,y/535))
console.log(snapped.map(([x,y])=>[Math.round(x*1000),Math.round(y*535)]))
writeFileSync(import.meta.dirname+'/'+z+'-points.json',JSON.stringify(snapped))
writeFileSync(import.meta.dirname+'/'+z+'-grid.json',JSON.stringify(p.rows))
