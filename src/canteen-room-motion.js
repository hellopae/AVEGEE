import {canteenActive,canteenPoint} from './canteen.js';
import {pathLength,pointAtDistance} from './escort.js';
import {roomWalkGrid} from './route-blockout/room-floor.js';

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
// The service simulation also runs outside the preview. Keep its original
// RM2 aisles (42c84d43, canteen walk bands) independent of the player's
// floor so expanding a terrace cannot shorten a trip or change a handoff.
const serviceAisles='[[0,[]],[184,[291,292]],[185,[288,295]],[186,[287,296]],[187,[234,235,286,297]],[188,[230,238,286,297]],[189,[227,239,286,297]],[190,[223,298]],[191,[220,298]],[192,[216,298]],[193,[213,298]],[194,[209,298]],[195,[206,298]],[196,[202,298]],[197,[199,298]],[198,[196,298]],[199,[192,298]],[200,[189,298]],[201,[185,298]],[202,[182,298]],[203,[178,298]],[204,[175,298]],[205,[171,298]],[206,[168,298]],[207,[164,298]],[208,[161,298]],[209,[157,298]],[210,[154,328]],[211,[150,331]],[212,[147,332]],[213,[143,343]],[214,[140,346]],[215,[137,347]],[216,[136,348]],[217,[135,348]],[218,[134,348]],[219,[134,349]],[220,[131,349]],[221,[128,349]],[222,[126,349]],[223,[109,112,123,349]],[224,[105,349]],[225,[102,349]],[226,[98,409]],[227,[95,412]],[228,[92,413]],[229,[90,414]],[230,[89,414]],[231,[88,414]],[232,[88,415]],[234,[87,415]],[235,[88,415]],[238,[89,415]],[239,[90,415]],[240,[91,415]],[241,[93,415]],[242,[95,415]],[243,[96,470]],[244,[98,473]],[245,[100,474]],[246,[101,475]],[247,[103,475]],[248,[105,475]],[249,[106,476]],[250,[108,476]],[251,[110,476]],[252,[113,117,159,476]],[253,[161,476]],[254,[162,476]],[255,[163,476]],[256,[164,476]],[258,[165,476]],[260,[166,476]],[262,[167,476]],[265,[168,476]],[266,[168,476,669,703]],[267,[168,552,666,706]],[268,[168,555,665,707]],[269,[168,556,664,708]],[270,[169,557,663,708]],[272,[169,287,345,557,663,709]],[273,[169,286,346,603,627,709]],[274,[170,285,347,607,624,709]],[275,[170,282,348,611,622,709]],[276,[170,278,350,709]],[277,[170,276,351,708]],[278,[171,275,354,708]],[279,[171,273,360,708]],[280,[171,270,361,707]],[281,[172,270,362,706]],[282,[173,270,363,703]],[283,[174,269,365,699]],[284,[175,268,368,699]],[285,[177,265,371,698]],[286,[178,259,376,697]],[287,[180,256,377,697]],[288,[181,254,378,697]],[289,[183,253,381,696]],[290,[184,251,388,696]],[291,[186,250,389,695]],[292,[187,249,392,694]],[293,[189,247,393,694]],[294,[190,246,396,694]],[295,[192,244,399,694]],[296,[193,243,400,694]],[297,[195,242,401,694]],[298,[196,241,402,694]],[299,[198,240,405,693]],[300,[199,237,410,693]],[301,[201,232,412,693]],[302,[202,232,413,692]],[303,[204,231,414,691]],[304,[205,230,417,689]],[305,[207,228,420,688]],[306,[208,227,421,688]],[307,[210,224,422,688]],[308,[211,221,423,688]],[309,[213,220,424,688]],[310,[216,217,425,688]],[311,[426,688]],[312,[427,688]],[313,[428,688]],[314,[431,688]],[315,[434,688]],[316,[436,688]],[317,[438,688]],[318,[440,688]],[319,[441,688]],[320,[442,688]],[321,[445,688]],[323,[446,688]],[324,[447,688]],[325,[448,688]],[326,[449,688]],[327,[450,688]],[328,[453,688]],[329,[455,688]],[330,[456,688]],[331,[457,688]],[332,[460,688]],[333,[461,688]],[334,[463,688]],[335,[466,688]],[336,[470,688]],[337,[471,688]],[338,[472,688]],[339,[473,695]],[340,[474,698]],[341,[475,699]],[342,[476,700]],[343,[477,700]],[344,[478,700]],[345,[479,701]],[346,[480,702]],[347,[481,702]],[348,[481,703]],[349,[481,704]],[350,[482,705]],[352,[482,706]],[353,[483,707]],[354,[484,708]],[355,[485,708]],[356,[486,709]],[357,[487,710]],[358,[488,570,613,711]],[359,[488,568,614,711]],[360,[488,567,616,712]],[361,[488,566,617,713]],[362,[488,566,617,714]],[363,[488,565,618,714]],[364,[488,565,618,715]],[365,[488,564,619,716]],[366,[488,564,619,717]],[367,[488,563,620,717]],[368,[488,563,620,718]],[369,[488,563,621,719]],[370,[488,562,621,720]],[371,[488,562,622,720]],[372,[488,562,622,721]],[373,[488,562,622,722]],[374,[488,561,623,723]],[376,[488,561,623,724]],[377,[488,561,623,725]],[378,[488,561,623,726]],[379,[488,561,624,726]],[380,[488,560,624,727]],[381,[488,560,624,728]],[382,[488,560,624,729]],[384,[488,560,624,730]],[385,[488,559,625,731]],[386,[488,559,625,732]],[388,[488,558,625,733]],[389,[488,557,626,734]],[390,[488,555,626,735]],[391,[488,553,626,735]],[392,[488,551,627,735]],[393,[488,549,628,736]],[394,[488,548,629,735]],[395,[488,546,630,735]],[396,[488,544,631,735]],[397,[488,542,632,735]],[398,[488,540,632,735]],[399,[488,539,633,735]],[400,[488,537,634,735]],[401,[488,535,635,735]],[402,[488,533,636,735]],[403,[488,531,637,735]],[404,[488,529,637,735]],[405,[488,528,638,735]],[406,[488,526,639,735]],[407,[488,524,640,735]],[408,[488,522,641,735]],[409,[488,520,642,735]],[410,[488,519,643,735]],[411,[488,517,643,735]],[412,[488,515,644,735]],[413,[488,513,645,735]],[414,[488,511,646,735]],[415,[488,509,647,735]],[416,[488,508,648,735]],[417,[489,506,648,735]],[418,[489,504,649,735]],[419,[489,502,650,735]],[420,[490,500,651,735]],[421,[491,499,652,735]],[422,[494,496,653,735]],[423,[654,735]],[425,[655,735]],[426,[656,735]],[427,[657,735]],[428,[658,735]],[429,[659,735]],[431,[660,735]],[432,[661,735]],[433,[662,735]],[434,[663,735]],[435,[664,735]],[436,[667,735]],[437,[685,735]],[438,[686,735]],[439,[687,735]],[440,[688,735]],[442,[689,735]],[443,[690,735]],[445,[691,735]],[446,[692,735]],[448,[693,735]],[450,[694,735]],[451,[695,735]],[459,[696,735]],[462,[697,735]],[463,[698,735]],[464,[699,735]],[465,[700,735]]]';
let floor;
function clear(a,b){
  floor??=roomWalkGrid({width:832,height:468,step:468,bands:[serviceAisles]});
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

// Asia uses the same 832 × 468 room pixels and walking clock. Only the
// visual destinations differ. Keep orders, inventory and worker saves in town.
const ASIA_WAIT_SPOTS=[[285,253],[367,278],[215,248],[256,294],[435,328],[500,340]];
export const ASIA_CANTEEN_ROOM={
  bright:1,me:[.812,.834],act:[.55,.55],
  cooks:[[.547,.407,1],[.475,.389,1],[.636,.458,-1]],
  spots:ASIA_WAIT_SPOTS.map(uv),
};
export function asiaServerPoint(distance,lane){
  const t=Math.max(0,Math.min(1,(distance-24)/(110-24)));
  const x=.55+lane*.05;
  return [x+(.87+lane*.04-x)*t,.55+.44*t];
}

// The second pickup clears the projecting stone plinth on the new terraces.
export function westServerPoint(distance,lane){
  const [x,y]=asiaServerPoint(distance,lane);
  return [x,y+lane*.015*(.99-y)/.44];
}

// The last tread extends below the picture. Join it to the surveyed floor
// before asking for a route, even when a job changes halfway up the stairs.
export function asiaCanteenMotion(plan){
  const active=new Map();
  const pixels=([u,v])=>[u*832,v*468];
  const servicePoint=plan.zone==='west'||plan.zone==='cyberhell'?westServerPoint:asiaServerPoint;
  const doors=[0,1].map(i=>servicePoint(110,i));
  const outside=doors.map(([x])=>[x+.05,1.14]);
  const pickups=[0,1].map(i=>servicePoint(24,i));
  const diners=[[.43,.476],[.473,.504],[.516,.532]];
  let first=true;
  return (g,workers,dt)=>{
    const present=new Set(),frame=[];
    let cooks=0,servers=0,eaters=0;
    function move(actor,goal,lane,face,initial){
      present.add(actor);
      let a=active.get(actor);
      if(!a){
        const point=first?initial:outside[lane];
        a={point:pixels(point),stride:0,face,path:[],lane};
        active.set(actor,a);
      }
      if(a.goal!==goal){
        const from=uv(a.point),door=doors[a.lane],below=from[1]>door[1];
        const leaving=goal===outside[a.lane];
        const entry=below?door:from,end=leaving?door:goal;
        a.path=[...plan.route(entry,end),end].map(pixels);
        if(below&&!leaving)a.path.unshift(pixels(door));
        if(leaving){
          if(below)a.path.length=0;
          a.path.push(pixels(goal));
        }
        a.goal=goal;
      }
      walk(a,dt);
      if(!a.moving)a.face=face;
      const meal=goal!==pickups[lane]&&actor.meal;
      frame.push({actor,point:uv(a.point),meal,moving:a.moving,heading:a.heading,face:a.face,distance:a.stride/468});
    }
    if(canteenActive(g)){
      const at=canteenPoint(g);
      for(const actor of [...workers,...(g.crew||[]),g.guard]){
        if(!actor||actor.teaRest||actor.cargo)continue;
        const distance=Math.hypot(actor.x-at[0],actor.y-at[1]);
        const current=active.get(actor);
        const lane=current?.lane??servers%2;
        // The town can debit a portion while the server is still in the
        // aisle. Finish that last stretch before showing it in their hands.
        const fetching=actor.job?.kind==='food'&&(!actor.meal||
          (current?.goal===pickups[lane]&&current.path.length>0));
        // Allow the same approach time as the Thai servers. Only the map
        // decides when to debit a meal, or when the recipient gets it.
        const radius=fetching||actor.eatOrder?ENTRY_DISTANCE:110;
        if(!(distance<radius||fetching&&current||actor.job?.kind==='cook'&&actor.arrived))continue;
        const entry=servicePoint(distance,lane);
        if(actor.eatOrder||actor.mealSeq?.from===null||actor.mealMotion?.role==='eat'){
          const seat=diners[eaters++%diners.length];
          move(actor,seat,lane,-1,actor.eatOrder?entry:seat);
        }else if(actor.job?.kind==='cook'){
          const station=ASIA_CANTEEN_ROOM.cooks[cooks++%ASIA_CANTEEN_ROOM.cooks.length];
          // Kitchen side of the counter lies outside the walk mask.
          if(actor.arrived){
            active.delete(actor);
            frame.push({actor,point:station,face:station[2],moving:false,distance:0,meal:false});
          }else move(actor,station,lane,station[2],entry);
        }else if(actor.job?.kind==='food'){
          servers++;
          move(actor,fetching?pickups[lane]:outside[lane],lane,fetching?-1:1,entry);
        }else if(workers.includes(actor)&&!actor.job&&!actor.resting&&actor.mode!=='rest'){
          const spot=ASIA_CANTEEN_ROOM.spots[workers.indexOf(actor)];
          move(actor,spot,lane,1,spot);
        }
      }
    }
    for(const [actor,a] of active){
      if(present.has(actor))continue;
      move(actor,outside[a.lane],a.lane,1);
      if(!a.path.length)active.delete(actor);
    }
    first=false;
    return frame;
  };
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
