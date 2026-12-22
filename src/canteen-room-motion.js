import {canteenActive,canteenPoint} from './canteen.js';
import {pathLength,pointAtDistance} from './escort.js';
import {roomBlockout} from './route-blockout/room-floor.js';

// Room pixels at 832 x 468. Both workers have the same height multiplier.
// The town draws its 82-unit adult at .8 x .75, the room at .13 of its height.
const scale=468*.13/(82*.8*.75);
export const ROOM_WALK_SPEED=.11*scale;
export const WAIT_SPOTS=[[285,253],[370,265],[213,246],[237,295],[465,322],[565,295]];
// On the bare wood between the painted baskets. The last places are for
// refills while a server already owns a meal but is still walking up to it.
const PLATES=[[444,185],[478,194],[461,190],[384,177],[495,198],[391,168],
  [447,176],[481,185],[464,181],[498,189],[332,168],[603,225]];
const lanes=[
  [[640,346],[708,466],[735,514]],
  [[670,339],[731,466],[754,514]],
];
// Allow for the final 24 town units within pickup range and the turn to the counter.
const REACH_MS=192;
const ENTRY_DISTANCE=24+pathLength([pickup(0),...lanes[1]])/scale+.11*REACH_MS;
const corner=[475,269], west=[280,267];
const distance=([x,y],[a,b])=>Math.hypot(a-x,b-y);
const uv=([x,y])=>[x/832,y/468];
let floor;
function clear(a,b){
  floor??=roomBlockout('th','canteen','img/food-art/interior-th.webp','?blockout=1');
  return floor.clear(...uv(a),...uv(b));
}
function aisle(from,to){
  if(clear(from,to))return [to];
  // The waiting area behind the tree opens onto the aisle at its north end.
  if(!clear(from,corner))return clear(west,to)?[west,to]:[west,corner,to];
  if(!clear(corner,to))return [corner,west,to];
  return [corner,to];
}
function pickup(slot){
  const [x]=PLATES[slot];
  if(x>550)return [x-10,286];
  if(x<400)return [Math.max(356,x-10),228];
  return [Math.min(471,x-10),246];
}
// Preserve the public 0..110 tour of the walkable aisle through the exit.
// Live actors keep descending until their hats are below the image.
export function canteenServerPoint(distanceIndex){
  const [landing,foot]=lanes[0],start=pickup(0);
  const path=[start,...aisle(start,landing),pointAtDistance([landing,foot],distance(landing,foot)-12)];
  return uv(pointAtDistance(path,Math.max(0,distanceIndex)*pathLength(path)/110));
}

// Visual state follows the world clock, even with the dialog closed. It never
// enters the worker save or controls stock, pathfinding, funding or delivery.
const rooms=new WeakMap();
function roomFor(g){
  let room=rooms.get(g.workerState);
  if(!room){
    room={actors:new Map(),plates:new Set()};
    rooms.set(g.workerState,room);
  }
  return room;
}
function reconcile(room,meals){
  const claimed=new Set();
  for(const [w,a] of room.actors){
    if(a.slot==null)continue;
    if(w.meal)meals++; // debited on the map, still on the counter here
    claimed.add(a.slot);
  }
  const {plates}=room;
  for(const slot of PLATES.keys()){
    if(plates.size>=meals)break;
    plates.add(slot);
  }
  // Feeding by hand can remove a plate independently of the servers.
  if(plates.size>meals){
    for(const slot of [...plates].reverse()){
      if(plates.size<=meals)break;
      if(!claimed.has(slot))plates.delete(slot);
    }
    for(const [w,a] of room.actors){
      if(plates.size<=meals)break;
      if(!w.meal&&a.slot!=null){plates.delete(a.slot);a.slot=null;}
    }
  }
}
function walk(a,dt){
  let left=ROOM_WALK_SPEED*dt;
  a.moving=false;
  while(a.path.length&&left>0){
    const p=a.path[0],d=distance(a.point,p);
    if(d<=left)a.path.shift();
    if(!d)continue;
    const step=Math.min(d,left),dx=p[0]-a.point[0],dy=p[1]-a.point[1];
    a.point=d===step?p:[a.point[0]+dx*step/d,a.point[1]+dy*step/d];
    a.face=Math.sign(dx)||a.face;
    a.heading=Math.abs(dy)>Math.abs(dx)*1.2?(dy>0?'down':'up'):'side';
    a.stride+=step;
    a.moving=true;
    left-=step;
  }
}
function route(a,to){
  // A new job can arrive on a stair, in the aisle, or at a waiting place.
  const [landing]=a.lane;
  a.path=a.point[1]>landing[1]?[landing,...aisle(landing,to)]:aisle(a.point,to);
  a.goal=to;
  a.hold=0;
}
function leave(a){
  const [landing,foot,end]=a.lane;
  a.path=a.point[1]>landing[1]?[end]:[...aisle(a.point,landing),foot,end];
  a.slot=null;
  a.leaving=true;
}

// One assignment tick can dispatch two workers after the same last meal.
// Only the worker actually debited by advanceWorkers has priority.
function claimPlate(room,w){
  const available=new Set(room.plates);
  let fallback;
  for(const [other,a] of room.actors){
    if(a.slot==null)continue;
    available.delete(a.slot);
    if(!other.meal)fallback=a;
  }
  if(available.size)return available.values().next().value;
  if(w.meal&&fallback){
    const slot=fallback.slot;
    fallback.slot=null;
    return slot;
  }
}

export function advanceCanteenRoom(g,workers,dt,picked){
  if(!canteenActive(g)){rooms.delete(g.workerState);return;}
  const room=roomFor(g),{actors,plates}=room,at=canteenPoint(g);
  for(const [w,a] of actors){
    if(!workers.includes(w)||w.job?.kind==='cook'){actors.delete(w);continue;}
    if(!w.meal&&w.job?.kind!=='food'){
      // A recipient standing at the kitchen can be fed in a single town tick.
      // Never keep a delivered portion on display or replay its map handoff.
      if(w.mealMotion?.role==='serve')plates.delete(a.slot);
      a.slot=null;
    }
  }
  const meals=g.canteenState?.th?.meals||0;
  // Count new debits before assigning them to a particular place.
  reconcile(room,meals+picked.filter(w=>actors.get(w)?.slot==null).length);
  for(const [i,w] of workers.entries()){
    const fetching=(w.job?.kind==='food'&&!w.meal)||picked.includes(w);
    let a=actors.get(w);
    const waiting=!w.job&&!w.meal&&!w.teaRest&&!w.eatOrder&&!w.cargo&&!w.resting&&
      w.mode!=='rest'&&(a||w.mealMotion?.role!=='serve');
    if(!a){
      if(!fetching&&!waiting)continue;
      // Distance gates entry only. Never drive room feet with the radial
      // distance of an A* path that can double back around a town building.
      const lane=lanes[i%2];
      const remaining=Math.hypot(w.x-at[0],w.y-at[1]);
      if(remaining>(fetching?ENTRY_DISTANCE:110))continue;
      if(fetching&&!w.meal&&w.path?.length&&pathLength([[w.x,w.y],...w.path])>ENTRY_DISTANCE)continue;
      a={point:lane[2],lane,spot:WAIT_SPOTS[i],stride:0,face:-1,path:[],slot:null};
      actors.set(w,a);
    }
    if(a.leaving&&fetching)a.leaving=false;
    if(!a.leaving){
      if(fetching||w.meal){
        if(a.slot==null){
          a.slot=claimPlate(room,w);
          if(a.slot!=null)route(a,pickup(a.slot));
        }
      }else if(waiting){
        if(a.goal!==a.spot)route(a,a.spot);
      }else leave(a);
    }
    walk(a,dt);
    if(a.path.length)continue;
    if(a.leaving){actors.delete(w);continue;}
    if(a.slot!=null){
      a.moving=false;
      a.face=PLATES[a.slot][0]<a.point[0]?-1:1;
      a.heading='side';
      a.hold+=dt;
      if(w.meal&&a.hold>=REACH_MS){
        plates.delete(a.slot);
        leave(a);
      }
    }else if(!a.moving)a.face=1;
  }
}

export function canteenRoomFrame(g){
  const room=roomFor(g);
  // A dismissal can refund its plate while the simulation is paused.
  for(const w of room.actors.keys())if(!g.workerState.workers.includes(w))room.actors.delete(w);
  reconcile(room,g.canteenState?.th?.meals||0);
  const actors=[];
  for(const [worker,a] of room.actors){
    actors.push({worker,point:uv(a.point),face:a.face,heading:a.heading,moving:a.moving,
      distance:a.stride/468,reaching:a.slot!=null&&a.hold>0,meal:!!a.leaving&&!!worker.meal});
  }
  return {actors,plates:[...room.plates].map(slot=>uv(PLATES[slot]))};
}
