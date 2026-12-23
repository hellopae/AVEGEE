import {roomBlockout} from '../../../../src/route-blockout/room-floor.js';
import {westRooms} from '../../../../src/route-blockout/rooms.js';
import {teaRoom,niraBedside} from '../../../../src/tea-recovery.js';
import {TEA_ENTRY,teaSeatPoint} from '../../../../src/tea-staff-rest.js';
let p=roomBlockout('west','tea',westRooms.tea.image,'?blockout=1'),r=teaRoom('west');
for(let point of [r.act,r.bed,r.wake,r.item,niraBedside(r),...Array.from({length:15},(_,i)=>teaSeatPoint(i))]){
 let s=p.snap(...point); console.log(point,s,p.clear(...TEA_ENTRY,...s),p.clear(...s,...r.wake));
}
