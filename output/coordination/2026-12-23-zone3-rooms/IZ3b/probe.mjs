import {roomBlockout} from '../../../../src/route-blockout/room-floor.js';
import {westRooms} from '../../../../src/route-blockout/rooms.js';
let k=process.argv[2],p=roomBlockout('west',k,westRooms[k].image,'?blockout=1');
for(let i of process.argv.slice(3)){
 let [x,y]=i.split(',').map(Number);
 console.log(i,p.inside(x/1000,y/535),p.heroDepth((x+.5)/1000,(y+.5)/535)*535,p.snap(x/1000,y/535).map((a,i)=>a*(i?535:1000)));
}
