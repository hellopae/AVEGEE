import {advanceCanteenRoom} from './canteen-room-motion.js';
import {townFor} from './route-blockout/town-floor.js';
import {walkPhase} from './walk-motion.js';
import {revisedImageUrl} from './asset-preload.js';
import {advanceWorkerMealMotions,workerMealBusy} from './worker-meal-motion.js';
import {drawWorkerIdle,drawWorkerWalk,drawWorkerMeal,thaiSideWalkFrame,warmWorkerPoses} from './worker-meal-rig.js';
import {WORKER_RIGS} from './worker-rig-assets.js';
import {planWorkerEscort,workerDropoff} from './worker-escort-spacing.js';
import {startTeaRest,advanceTeaRest} from './tea-staff-rest.js';
import {canteenActive,canteenPoint,canteenState,mealRecipients,needsMeal,mealRecipient,serveMeal,feedActor,advanceCanteenDiner,kitchenSpot} from './canteen.js';
import {canWalk,nearestWalk,findPath,stepTo,isNarrowSpot} from './walk.js?v=k1d';
import {SPOTS,MOB,MERCHANT,BAL} from './data.js';
import {actorStanding} from './actor-recovery.js';
import {escortCrewPosition,pathLength,ESCORT_PICKUP_SPEED} from './escort.js';

export const WORKER_RULES=Object.freeze({capacity:6,hireBase:180,hireExtra:60,wage:2,wageEvery:30,food:.01,supervise:.2,repair:.2,perStation:2});
export const WORKER_MODES=Object.freeze({auto:'ช่วยขนส่งและสร้าง/ซ่อม',gather:'เก็บวัสดุขาย',cook:'พ่อครัว',serve:'คนเสิร์ฟ',rest:'นั่งพัก'});
const zones=['th','asia','west','cyberhell'];
const names={th:'อสูรผู้ช่วย',asia:'โอนิผู้ช่วย',west:'อิมป์ผู้ช่วย',cyberhell:'ไซเบอร์อสูร'};
const number=(v,fallback=0)=>Number.isFinite(v)?v:fallback;
const emptyLedger=()=>({hired:0,hireSpent:0,wagesPaid:0,supervisionTicks:0,buildMs:0,repairMs:0,escortsDone:0,cooked:0,ngiwWood:0,dabShards:0,sales:0,income:0,offlineIncome:0});
/** who a server serves: [] = by queue (hungriest first), else only these ids · reads the old single `serveTarget` string from older saves */
const serveTargetList=raw=>[...new Set((Array.isArray(raw.serveTargets)?raw.serveTargets:typeof raw.serveTarget==='string'&&raw.serveTarget!=='auto'?[raw.serveTarget]:[]).filter(x=>typeof x==='string'&&x))].slice(0,40);
export function normalizeWorkers(value) {
  const out={version:3,nextId:1,lastAt:Math.max(0,number(value?.lastAt,Date.now())),workers:[],ledger:emptyLedger()},seen=new Set();
  for(const raw of Array.isArray(value?.workers)?value.workers:[]) {
    if(!zones.includes(raw?.homeZone)||typeof raw.id!=='string'||seen.has(raw.id)||out.workers.filter(w=>w.homeZone===raw.homeZone).length>=WORKER_RULES.capacity)continue;
    seen.add(raw.id);
    const serial=Number(raw.id.split(':').at(-1));if(Number.isSafeInteger(serial))out.nextId=Math.max(out.nextId,serial+1);
    out.workers.push({id:raw.id,homeZone:raw.homeZone,name:String(raw.name||names[raw.homeZone]).slice(0,60),
      mode:raw.mode==='food'?'serve':Object.hasOwn(WORKER_MODES,raw.mode)?raw.mode:'auto',serveTargets:serveTargetList(raw),eatOrder:raw.eatOrder?structuredClone(raw.eatOrder):null,morale:Math.max(0,Math.min(100,number(raw.morale,number(raw.stamina,100)))),meal:!!raw.meal,hunger:Math.max(0,Math.min(100,number(raw.hunger,100))),supplyRest:!!raw.supplyRest,teaRest:raw.teaRest && typeof raw.teaRest==='object'?structuredClone(raw.teaRest):!!raw.teaRest,resumeMode:raw.resumeMode==='food'?'serve':Object.hasOwn(WORKER_MODES,raw.resumeMode)?raw.resumeMode:'auto',x:number(raw.x,SPOTS.bench.x),y:number(raw.y,SPOTS.bench.y),face:raw.face===-1?-1:1,
      stamina:Math.max(0,Math.min(100,number(raw.stamina,100))),recovering:!!raw.recovering,
      workTicks:Math.max(0,Math.min(WORKER_RULES.wageEvery,Math.floor(number(raw.workTicks)))),funded:false,
      cargo:raw.cargo==='ngiwWood'||raw.cargo==='dabShards'?raw.cargo:null,
      job:raw.job?.kind==='cook'?{kind:'cook',ms:Math.max(0,Math.min(2999,number(raw.job.ms))),prep:0}:raw.job?.kind==='food'&&typeof raw.job.recipient==='string'?{kind:'food',recipient:raw.job.recipient,phase:raw.meal?'deliver':'pickup'}:raw.job?.kind==='escort'&&raw.job.soulId!=null?{kind:'escort',soulId:raw.job.soulId}:raw.job?.kind==='gather'?{kind:'gather',material:raw.job.material==='dabShards'?'dabShards':'ngiwWood',phase:raw.job.phase==='sell'?'sell':'collect',worked:Math.max(0,number(raw.job.worked))}:raw.job&&['build','repair'].includes(raw.job.kind)&&typeof raw.job.station==='string'?{kind:raw.job.kind,station:raw.job.station}:null});
  }
  out.nextId=Math.max(out.nextId,Math.max(1,Math.floor(number(value?.nextId,1))));
  for(const key of Object.keys(out.ledger))out.ledger[key]=Math.max(0,number(value?.ledger?.[key]));
  return out;
}
const state=g=>g.workerState ||= normalizeWorkers();
// FB-UI 4 (owner 10 Nov): an assistant with nothing to do used to stay wherever his last job ended, and new hires were put 80-115 units
// south of the bench - that is the great staircase (a worker stood across it for ever). Idle assistants now wait on the flat plaza west of the central road
// in the middle of the map (open floor in all four zones, outside the tree canopies, clear of the soul queue and the stairs).
export const WORKER_STANDBY=Object.freeze([[1650,1300],[1690,1300],[1650,1340],[1690,1340],[1730,1330],[1690,1380]]);   // FB2-3: the fifth slot (was 1650,1380) is a 96-108 unit lane in zones 2-4 - an assistant standing there shut the way; moved to open ground (corridor >= 110 at all six, all four zones)
export function workerStandbyPoint(i) {
  const [dx,dy]=WORKER_STANDBY[((i%WORKER_STANDBY.length)+WORKER_STANDBY.length)%WORKER_STANDBY.length];
  return nearestWalk(dx,dy);
}
export const zoneWorkers=g=>state(g).workers.filter(w=>w.homeZone===g.zone);
export const workerHireCost=g=>WORKER_RULES.hireBase+zoneWorkers(g).length*WORKER_RULES.hireExtra;
export function workerHireWhy(g) {
  if(!(g.zoneEvents?.th?.frontierBreach==='cleared'||g.bossCleared?.th))return 'ชนะปีศาจที่บุกจากชายแดนก่อน จึงจ้างคนงานได้';
  if(g.over||g.battle)return 'รอให้จบการต่อสู้ก่อน';
  if(!actorStanding(g.crewOf('nira'))||g.niraRest)return 'นิรายังไม่พร้อมรับสมัคร';
  if(zoneWorkers(g).length>=WORKER_RULES.capacity)return 'ผู้ช่วยในโซนนี้ครบ 6 คนแล้ว';
  return g.coin<workerHireCost(g)?'เบี้ยกรรมไม่พอ':'';
}
export function hireWorker(g,mode='auto') {
  if(workerHireWhy(g))return false;
  const s=state(g),price=workerHireCost(g),id=`worker:${s.nextId++}`,i=zoneWorkers(g).length;
  const home=workerStandbyPoint(i)||[SPOTS.bench.x,SPOTS.bench.y];
  const worker={id,homeZone:g.zone,name:`${names[g.zone]} ${id.split(':').at(-1)}`,mode:['cook','serve'].includes(mode)?mode:'auto',serveTargets:[],x:home[0],y:home[1],face:1,stamina:100,morale:100,hunger:100,workTicks:0,funded:true,job:null};
  s.workers.push(worker);g.coin-=price;s.ledger.hired++;s.ledger.hireSpent+=price;
  g.log?.(`นิราจ้าง${worker.name} · ${price} เบี้ยกรรม`,'act');return worker;
}
function cancelJob(g,w) {
  for(const walk of g.afterlifeWalks||[])if(walk.escort?.workerId===w.id)walk.escort=null;
  w.job=null;w.path=null;w.pathRetry=0;w.foodGoal=null;w.foodGoalSource=null;w.moving=false;w.arrived=false;w.target=null;w.reason='';
}
export function setWorkerMode(g,id,mode) {
  if(['escort','build','repair','supervise'].includes(mode))mode='auto';
  if(mode==='food')mode='serve';
  const w=zoneWorkers(g).find(w=>w.id===id);
  if(!w||!Object.hasOwn(WORKER_MODES,mode))return false;
  cancelJob(g,w);w.teaRest=null;w.eatOrder=null;w.mode=mode;return true;
}
export const feedWorker=(g,id)=>feedActor(g,id);
export function setWorkerServeTarget(g,id,target='auto'){
 const w=zoneWorkers(g).find(w=>w.id===id);if(!w)return false;
 const list=target==='auto'||target==null?[]:[...new Set(Array.isArray(target)?target:[target])];
 const valid=new Set(mealRecipients(g).filter(c=>c.stamina==null).map(c=>c.id));
 if(list.some(x=>!valid.has(x)))return false;
 if(w.job?.kind==='food'&&list.length&&!list.includes(w.job.recipient))cancelJob(g,w);
 w.serveTargets=list;return true;
}
export function restWorkerAtTea(g,id,now=Date.now()){
 const w=zoneWorkers(g).find(w=>w.id===id),tea=g.stations.find(s=>s.def.k==='tea'&&!s.build&&!s.repair);
 if(!w||!tea||g.battle||w.teaRest)return false;
 const dest=nearestWalk(tea.def.sx??tea.def.x,tea.def.sy??tea.def.y);if(!dest)return false;
 const path=findPath(w.x,w.y,...dest);
 if(!path?.length&&Math.hypot(w.x-dest[0],w.y-dest[1])>6)return false;
 if(path?.length&&Math.hypot(path.at(-1)[0]-dest[0],path.at(-1)[1]-dest[1])>100)return false;
 const rest=startTeaRest(g,w,g.zone,path?.at(-1)||dest,path,now);if(!rest)return false;
 const previous=w.mode;cancelJob(g,w);w.eatOrder=null;w.resumeMode=previous==='rest'?(w.resumeMode||'auto'):previous;w.mode='rest';w.teaRest=rest;w.path=null;return true;
}
export function dismissWorker(g,id) {
  const w=zoneWorkers(g).find(w=>w.id===id);if(!w)return false;
  if(w.meal){g.canteenState||={};const kitchen=g.canteenState[w.homeZone]||=( {meals:0,served:0,orders:[]});kitchen.meals++;w.meal=false;}
  cancelJob(g,w);state(g).workers=state(g).workers.filter(x=>x.id!==id);return true;
}
const stationOf=(g,w)=>g.stations.find(st=>st.def.k===w.job?.station);
const keeper=(g,st)=>g.crewOf(st?.crewK);
function repairReady(g,st) {return !!st?.repair&&(st.workerWork?!st.workerWork.ready:g.crew.some(c=>actorStanding(c)&&['taan','dam'].includes(c.k)&&c.buildK===st.def.k));}
function buildReady(g,st) {
  if (!st?.build) return false;
  const owner = g.crew.find(c => c.buildK === st.def.k);
  // Existing assistance bonus for a crew member already working on site.
  if (!st.workerWork) return !st.buildWait && actorStanding(owner);
  return !owner && !st.workerWork.ready;
}

// A new auto gathering trip is interruptible until collection starts. Never drop a load.
export function freeConstructionWorker(g) {
  return zoneWorkers(g).find(w => w.mode==='auto' && !w.cargo && !w.teaRest && !w.eatOrder && !w.mealSeq &&
    !w.recovering && !w.supplyRest && w.stamina>0 && (w.morale??100)>0 && g.food>=WORKER_RULES.food &&
    (w.workTicks<WORKER_RULES.wageEvery || g.coin>=WORKER_RULES.wage) &&
    (!w.job || w.job.kind==='gather' && w.job.phase==='collect' && !w.job.worked));
}

export function clearFinishedBuildJobs(g) {
  for (const w of zoneWorkers(g)) {
    if (w.job?.kind==='build' && !buildReady(g,stationOf(g,w)) || w.job?.kind==='repair' && !repairReady(g,stationOf(g,w))) cancelJob(g,w);
  }
}

function superviseReady(g,st) {
  const c=keeper(g,st);
  return !!st&&!st.build&&!st.repair&&st.fire<MOB.burnMax&&st.slots.some(slot=>!slot.pendingUntil||Date.now()>=slot.pendingUntil)&&actorStanding(c)&&!c.self&&!c.escort;
}
function jobValid(g,w) {
  if(!w.job)return false;
  if(w.job.kind==='escort')return w.job.roomEscort===true||(g.afterlifeWalks||[]).some(walk=>walk.escort?.workerId===w.id);
  if(w.job.kind==='cook')return w.mode==='cook'&&canteenActive(g);
  if(w.job.kind==='food')return !!mealRecipient(g,w.job.recipient)&&canteenActive(g);
  if(w.job.kind==='gather')return w.cargo||g.stations.some(st=>st.def.k===(w.job.material==='dabShards'?'dab':'ngiw')&&!st.build&&!st.repair);
  const st=stationOf(g,w);return w.job.kind==='repair'?repairReady(g,st):w.job.kind==='build'?buildReady(g,st):superviseReady(g,st);
}
function availableStationJob(g,kind) {
  if(!['build','repair','supervise'].includes(kind))return null;
  for(const st of g.stations.slice().sort((a,b)=>a.def.k.localeCompare(b.def.k))) {
    const occupied=zoneWorkers(g).filter(x=>x.job?.kind===kind&&x.job.station===st.def.k).length;
    if(occupied>=(kind==='build' && st.workerWork ? 1 : WORKER_RULES.perStation)||!(kind==='repair'?repairReady(g,st):kind==='build'?buildReady(g,st):superviseReady(g,st)))continue;
    return {kind,station:st.def.k};
  }
  return null;
}
function gatherJob(g,w){
 const choices=[['ngiwWood','ngiw'],['dabShards','dab']].filter(([m,k])=>w.cargo===m||g.stations.some(st=>st.def.k===k&&!st.build&&!st.repair));
 if(!choices.length)return null;
 const material=w.cargo||choices[Number(w.id.split(':').at(-1))%choices.length][0];
 return {kind:'gather',material,phase:w.cargo?'sell':'collect',worked:0};
}
function assignJob(g,w) {
 if(w.mode==='cook'&&canteenActive(g)){w.job={kind:'cook',ms:0,prep:0};return;}
 if(w.mode==='serve'&&canteenActive(g)){
  const recipient=mealRecipients(g).filter(c=>needsMeal(c)&&(!w.serveTargets?.length||w.serveTargets.includes(c.id))&&!zoneWorkers(g).some(o=>o.job?.kind==='food'&&o.job.recipient===c.id)).sort((a,b)=>(a.hunger??100)-(b.hunger??100))[0];
  if(recipient&&(w.meal||canteenState(g).meals>0)){w.job={kind:'food',recipient:recipient.id,phase:w.meal?'deliver':'pickup'};return;}
 }
 if(w.mode==='auto')for(const kind of ['build','repair']){const job=availableStationJob(g,kind);if(job){w.job=job;w.path=null;return;}}
 if(['auto','gather'].includes(w.mode)){w.job=gatherJob(g,w);w.path=null;}
}
export function stepWorkers(g) {
  if(g.paused||g.over||g.battle)return;
  const s=state(g),now=Date.now();
  // Gathering income is earned only by a physical collection and sale.
  s.lastAt=now;
  for(const w of zoneWorkers(g)) {
    w.funded=false;w.resting=false;
    if(w.teaRest){w.resting=true;continue;}
    if(w.eatOrder)continue;
    // FB3-MP10: a cook on duty at an active canteen makes the pantry's rice balls himself (canteen.js stepCanteen) - he neither waits for the pantry nor eats from it for his own work, and the old
    // "buy 10 from the merchant for him" is gone (that is what left every worker resting at 0 rice while the shelf was full)
    const kitchenCook=w.mode==='cook'&&canteenActive(g);
    if(kitchenCook)w.supplyRest=false;
    if(['cook','serve'].includes(w.mode)&&canteenActive(g)&&g.food>=WORKER_RULES.food)w.supplyRest=false;
    if(g.food<WORKER_RULES.food&&!w.teaRest&&!kitchenCook){w.supplyRest=true;w.hunger=0;}
    if(w.supplyRest&&!w.teaRest){if(w.job)cancelJob(g,w);w.resting=true;w.reason='เสบียงหมด · รอข้าวปั้นหรือพักที่ศาลาน้ำชา';continue;}
    if(w.mode==='rest'||w.recovering||w.stamina<=0||(w.morale??100)<=0) {
      if(w.job)cancelJob(g,w);
      w.recovering=w.mode!=='rest'&&(w.recovering||w.stamina<=0||(w.morale??100)<=0);
      w.stamina=Math.min(100,w.stamina+4);w.morale=Math.min(100,(w.morale??100)+4);if(w.stamina>=40&&w.morale>=40)w.recovering=false;w.resting=true;continue;
    }
    if(w.job&&!jobValid(g,w))cancelJob(g,w);   // a jobless worker keeps its walking path: cancelling every step re-ran A* (a ~70 ms frame hitch)
    // Reconsider auto work between gathering trips. Finish collecting/selling
    // any current load first; a new construction must not strand its cargo.
    if(w.mode==='auto'&&w.job?.kind==='gather'&&!w.cargo&&w.job.phase==='collect'&&!w.job.worked) {
      w.job=null;assignJob(g,w);
    }
    if(!w.job)assignJob(g,w);
    if(!w.job){w.stamina=Math.min(100,w.stamina+1);continue;}
    if(w.workTicks>=WORKER_RULES.wageEvery) {
      if(g.coin<WORKER_RULES.wage){if(w.job.kind==='escort')cancelJob(g,w);w.reason='รอค่าจ้าง';continue;}
      g.coin-=WORKER_RULES.wage;state(g).ledger.wagesPaid+=WORKER_RULES.wage;w.workTicks=0;
    }
    if(!(kitchenCook&&w.job.kind==='cook')){
      if(g.food<WORKER_RULES.food){if(w.job.kind==='escort')cancelJob(g,w);w.reason='รอเสบียง';continue;}
      g.food-=WORKER_RULES.food;
    }
    w.workTicks++;w.stamina=Math.max(0,w.stamina-.15);w.morale=Math.max(0,(w.morale??100)-.12);w.hunger=Math.max(0,(w.hunger??100)-.2);w.funded=true;w.reason='';
    if(w.job.kind==='supervise'&&w.arrived)state(g).ledger.supervisionTicks++;
  }
}
export function workerSupervisionMultiplier(){return 1;}
function target(g,w) {
  if(w.resting||w.mode==='rest') {const tea=w.teaRest&&g.stations.find(s=>s.def.k==='tea'&&!s.build&&!s.repair),at=tea?[tea.def.x,tea.def.y+60]:canteenPoint(g),i=zoneWorkers(g).indexOf(w);return nearestWalk(at[0]-80+(i%3)*64,at[1]+50+Math.floor(i/3)*34);}
  if(w.job?.kind==='cook')return canteenPoint(g);
  if(w.job?.kind==='food'){
    if(w.job.phase==='pickup')return canteenPoint(g);
    const c=mealRecipient(g,w.job.recipient);if(!c)return null;
    const x=c.x??c.hx,y=c.y??c.hy;
    if(!w.foodGoal||!w.foodGoalSource||Math.hypot(x-w.foodGoalSource[0],y-w.foodGoalSource[1])>24){w.foodGoal=nearestWalk(x,y);w.foodGoalSource=[x,y];}
    return w.foodGoal;
  }
  if(w.job?.kind==='gather'){
    if(w.job.phase==='sell')return nearestWalk(MERCHANT.x,MERCHANT.y);
    const key=w.job.material==='dabShards'?'dab':'ngiw';
    const st=g.stations.find(st=>st.def.k===key&&!st.build);
    return nearestWalk(st?.def.x??(key==='dab'?520:610),st?.def.y??(key==='dab'?1080:1510));
  }
  const st=stationOf(g,w);if(!st)return null;
  const peers=zoneWorkers(g).filter(x=>x.job?.station===st.def.k).sort((a,b)=>a.id.localeCompare(b.id));
  const offset=peers.indexOf(w)%2===0?-34:34;
  return stationWorkPoint(g,st.def,offset);
}
export function stationWorkPoint(g,def,offset){
  // Keep the work positions on the same landing as the door.
  const layout=townFor(g.zone);
  const pad=layout?.workPoint?.(def,offset);
  if(pad)return nearestWalk(...pad);
  if(layout&&g.zone==='th'){
    if(def.k==='canteen')return nearestWalk(def.x+offset,680);
    if(def.k==='tarang')return nearestWalk(def.x+offset,504);
    if(def.k==='krata'&&offset<0)return nearestWalk(449,598);
    if(def.k==='ngiw')return nearestWalk(def.x+offset,1510);
    if(def.k==='lan')return nearestWalk(def.x+offset,976);
    if(def.k==='krajok'&&offset<0)return nearestWalk(3467,1585);
  }
  return nearestWalk(def.x+offset,def.y+36);
}
// Idle workers wait INSIDE the kitchen (FB3-MN5) instead of walking back to the plaza: the next order needs no long path (one A* per trip was a visible frame hitch)
function idleSpot(g,w){
  const i=zoneWorkers(g).indexOf(w);
  if(canteenActive(g)){const p=kitchenSpot(g,i+1);if(p)return p;}   // FB3-MN5: every idle worker waits INSIDE the stall (spot 0 is the foreman's)
  return workerStandbyPoint(i);
}
function setStride(w,distance){
  if(w.walkDistance==null)Object.defineProperty(w,'walkDistance',{value:0,writable:true,configurable:true});
  w.walkDistance=distance;
}
function rememberStride(w,x,y){
  if(!w.moving)return;
  const dx=w.x-x,dy=w.y-y,distance=Math.hypot(dx,dy);
  if(!distance){w.moving=false;return;}
  w.heading=workerHeading(dx,dy);
  if(dx)w.face=dx<0?-1:1;
  setStride(w,(w.walkDistance||0)+distance);
}
export function advanceWorkers(g,dt,now=Date.now()) {
  if(g.paused||g.over||g.battle||g.finalEventOnMap?.()||!Number.isFinite(dt)||dt<=0)return;
  let paths=1;   // at most one A* per frame across all workers: six workers sent off together would otherwise stall one frame
  const workers=zoneWorkers(g);
  advanceWorkerMealMotions(workers,dt);
  const starts=workers.map(w=>[w,w.x,w.y]);
  const picked=[];
  for(const w of workers) {
    w.moving=false;w.sitting=false;w.pathRetry=Math.max(0,(w.pathRetry||0)-Math.min(dt,120));
    if(workerMealBusy(w)||advanceCanteenDiner(g,w,dt))continue;
    if(w.teaRest===true){w.teaRest=null;restWorkerAtTea(g,w.id,now);} // legacy boolean order: travel, then a full minute
    if(w.teaRest){advanceTeaRest(g,w,now);w.moving=w.teaRest?.phase==='travel';w.sitting=w.teaRest?.phase==='rest';continue;}
    if(!canWalk(w.x,w.y)){const safe=nearestWalk(w.x,w.y);if(safe){[w.x,w.y]=safe;w.path=null;}}
    const toStandby=()=>{
      const spot=idleSpot(g,w);if(!spot)return;
      w.arrived=Math.hypot(w.x-spot[0],w.y-spot[1])<24;
      if(!w.arrived) {
        if((!w.path?.length||w.target?.[0]!==spot[0]||w.target?.[1]!==spot[1])&&!w.pathRetry&&paths>0){paths--;w.path=findPath(w.x,w.y,...spot);w.target=spot;w.pathRetry=600;}
        if(w.path?.length){const next=w.path[0],dx=next[0]-w.x,dy=next[1]-w.y,d=Math.hypot(dx,dy);
          if(d<2)w.path.shift();else {const speed=Math.min(d,Math.min(dt,120)*.11);w.moving=stepTo(w,dx/d*speed,dy/d*speed);if(!w.moving)w.path=null;}}
      }
    };
    if(!w.job&&!w.cargo&&!w.resting&&w.mode!=='rest') {          // idle: walk to the standby plaza (no wage, no food, no job)
      toStandby();
      continue;
    }
    // FB2-3: a worker whose job is stalled (no wage / no food / escort waiting) used to freeze wherever he was - on a bridge or a stair he shut the route for Yama.
    // Stalled on a narrow spot = walk to the standby plaza first; the job resumes (and walks back) when it is funded again.
    if(w.job&&!w.funded&&!w.resting&&w.mode!=='rest'){if(w.evacuate||isNarrowSpot(w.x,w.y)){w.evacuate=true;toStandby();if(w.arrived)w.evacuate=false;continue;}}else w.evacuate=false;
    if((!w.funded||!w.job||w.job.kind==='escort')&&!w.resting&&w.mode!=='rest')continue;
    const goal=target(g,w);if(!goal)continue;
    w.arrived=Math.hypot(w.x-goal[0],w.y-goal[1])<24;
    if(!w.arrived) {
      if((!w.path?.length||!w.target||Math.hypot(w.target[0]-goal[0],w.target[1]-goal[1])>24)&&!w.pathRetry&&paths>0){paths--;w.path=findPath(w.x,w.y,...goal);w.target=goal;w.pathRetry=600;}
      if(w.path?.length) {
        const next=w.path[0],dx=next[0]-w.x,dy=next[1]-w.y,d=Math.hypot(dx,dy);
        if(d<2)w.path.shift();else {const speed=Math.min(d,Math.min(dt,120)*.11);w.moving=stepTo(w,dx/d*speed,dy/d*speed);if(!w.moving)w.path=null;}
      }
    } else if(w.resting||w.mode==='rest'){w.sitting=true;} else if(w.job.kind==='food'){
      if(w.job.phase==='pickup'){const kitchen=canteenState(g);if(kitchen.meals>0){kitchen.meals--;w.meal=true;picked.push(w);w.job.phase='deliver';w.path=null;w.pathRetry=0;w.arrived=false;}else cancelJob(g,w);}
      else {const c=mealRecipient(g,w.job.recipient);if(c&&Math.hypot(w.x-(c.x??c.hx),w.y-(c.y??c.hy))<40){serveMeal(g,w);cancelJob(g,w);}else w.foodGoalSource=null;}
    } else if(w.job.kind==='gather') {
      w.job.worked=(w.job.worked||0)+Math.min(dt,120);
      if(w.job.worked>=1800){
        if(w.job.phase==='collect'){
          w.cargo=w.job.material;w.job.phase='sell';w.job.worked=0;w.path=null;w.arrived=false;
          state(g).ledger[w.cargo]++;
        }else{
          const earned=w.cargo==='dabShards'?7:5;g.coin+=earned;state(g).ledger.sales++;state(g).ledger.income+=earned;
          w.cargo=null;w.job.phase='collect';w.job.worked=0;w.path=null;w.arrived=false;
        }
      }
    } else if(w.job.kind==='repair'||w.job.kind==='build') {
      const st=stationOf(g,w);
      const field=w.job.kind==='build'?'build':'repair',ready=w.job.kind==='build'?buildReady(g,st):repairReady(g,st);
      if(ready&&st.workerWork){const gain=Math.min(Math.min(dt,120),st.workerWork.remaining);st.workerWork.remaining-=gain;state(g).ledger[`${field}Ms`]+=gain;if(st.workerWork.remaining<=0)st.workerWork.ready=true;}
      else if(ready&&!st[`${field}Wait`]&&st[field]>now){const gain=Math.min(Math.min(dt,120)*WORKER_RULES.repair,st[field]-now);st[field]-=gain;state(g).ledger[`${field}Ms`]+=gain;}
    }
  }
  for(const [w,x,y] of starts)rememberStride(w,x,y);
  if(g.zone==='th'&&workers.length)advanceCanteenRoom(g,workers,Math.min(120,dt),picked);
}
export function assignWorkerEscort(g,walk) {
  if(walk?.destination==='station'||!walk?.path?.length||walk.escort||walk.courier||g.food<WORKER_RULES.food)return false;
  const start=walk.path[0];
  const candidates=zoneWorkers(g).filter(w=>w.mode==='auto'&&!w.eatOrder&&(!w.job||w.mode==='auto'&&['supervise','gather'].includes(w.job.kind))&&!w.recovering&&!w.supplyRest&&w.stamina>0&&(w.workTicks<WORKER_RULES.wageEvery||g.coin>=WORKER_RULES.wage))
    .sort((a,b)=>Math.hypot(a.x-start[0],a.y-start[1])-Math.hypot(b.x-start[0],b.y-start[1])||a.id.localeCompare(b.id));
  for(const w of candidates) {
    const plan=planWorkerEscort(g,w,walk);if(!plan)continue;
    cancelJob(g,w);
    const delay=Math.round(pathLength(plan.pickup)/ESCORT_PICKUP_SPEED);
    walk.delay=delay;walk.duration+=delay;walk.escort={k:w.id,workerId:w.id,...plan};
    w.job={kind:'escort',soulId:walk.soul.id,...(walk.roomEscort?{roomEscort:true}:{})};w.path=null;w.funded=true;return true;
  }
  return false;
}
export function advanceWorkerEscort(g,walk) {
  const w=zoneWorkers(g).find(w=>w.id===walk.escort?.workerId);if(!w)return;
  const pos=escortCrewPosition(walk);
  if(pos){
    const x=w.x,y=w.y,dx=pos.x-x,dy=pos.y-y;
    w.moving=Math.hypot(dx,dy)>.01;
    if(w.moving)w.heading=['up','down'].includes(pos.direction)?pos.direction:'side';
    w.x=pos.x;w.y=pos.y;w.face=pos.face;
    setStride(w,pos.distance);
  } else w.moving=false;
}
export function releaseWorkerEscort(g,walk) {
  const w=state(g).workers.find(w=>w.id===walk.escort?.workerId);if(!w)return false;
  if(w.job?.kind!=='escort'||w.job.soulId!==walk.soul?.id)return false;
  const completed=walk.elapsed>=walk.duration;
  // Starting a trial can cancel the harbour walk before the worker reaches it.
  // Release at the visible position so the next delivery begins there, rather
  // than teleporting the assistant to the judgment dais.
  if(completed){const end=workerDropoff(g,w,walk);if(end)[w.x,w.y]=end;}
  else {const pos=escortCrewPosition(walk);if(pos){w.x=pos.x;w.y=pos.y;w.face=pos.face;}}
  w.job=null;w.path=null;w.pathRetry=0;w.foodGoal=null;w.foodGoalSource=null;w.moving=false;w.arrived=false;w.target=null;w.reason='';
  if(completed)state(g).ledger.escortsDone++;
  return true;
}
// FB2-3: a worker standing still on a bridge / stair / lane (corridor < NARROW_WIDTH) is not an obstacle for Yama - he would close the only way through
export const workerDiscs=g=>zoneWorkers(g).filter(w=>!w.moving&&w.mode!=='rest'&&!isNarrowSpot(w.x,w.y)).map(w=>[w.x,w.y]);
// Frame-local atlas guards measured against all 64 shipped cells. Insets only
// remove disconnected neighbouring-cell fragments; the character/tool component
// has at least 3 source pixels of clearance. Never shift the original foot anchor.
export const WORKER_FRAME_INSETS=Object.freeze({"th":[[0,0,0,0],[5,0,0,0],[0,0,0,0],[0,0,0,0],[0,14,0,0],[17,11,0,0],[21,12,0,0],[0,13,0,0],[0,11,0,0],[42,11,0,0],[21,12,0,0],[0,12,0,0],[0,0,0,0],[21,0,0,0],[29,0,0,0],[6,0,0,0]],"asia":[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,4,0,0],[5,5,0,0],[0,4,0,0],[0,4,0,0],[0,0,0,0],[16,5,0,0],[0,5,0,0],[0,6,0,0],[0,0,0,0],[0,0,0,0],[5,0,0,0],[0,0,0,0]],"west":[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,7,0,0],[6,7,0,0],[5,7,0,0],[0,7,0,0],[0,14,0,0],[0,16,0,0],[21,18,0,0],[23,16,0,0],[0,0,0,0],[0,0,0,0],[30,0,0,0],[25,0,0,0]],"cyberhell":[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[8,0,0,0],[0,0,0,0],[0,7,0,0],[0,9,0,0],[0,10,0,0],[0,8,0,0],[0,0,0,0],[28,0,0,0],[25,0,0,0],[6,0,0,0]]});
export function workerFrameRect(zone,row=0,column=0,insets=null) {
  const table=insets||WORKER_FRAME_INSETS[zone]||WORKER_FRAME_INSETS.th;
  const [l,t,r,b]=table[row*4+column]||[0,0,0,0];
  return {left:l/320,top:t/320,right:r/320,bottom:b/320,
    x:column+l/320,y:row+t/320,w:1-(l+r)/320,h:1-(t+b)/320};
}
export const workerSheet=zone=>`img/workers/worker-${zones.includes(zone)?zone:'th'}-sheet-v1.webp`;
// P5b — v2 sheets (4 columns of 320px cells). A zone listed here draws from its v2 sheet; every other
// zone keeps the 4-row v1 sheet and the old pose logic. To switch another zone: drop worker-<zone>-sheet-v2.webp
// next to the others, add the zone here with its inset table (rows 0-2 are v1 copies and keep v1 insets).
// P5c — optional `fit` table per zone: row -> {scale,dx} that cancels the drawing drift of a v2 sheet without touching
// the image. scale = on-screen size multiplier about the foot baseline (the cell bottom stays put); dx = source px the
// art moves right so the feet land on the cell centre (x 160). A zone with no `fit`, or a row with no entry, is drawn
// as-is (scale 1, dx 0). Measured by scripts/measure-worker-sheet.py: standing height of v1 (308 px) / foot centre x 160.
export const WORKER_FIT_TH_V2=Object.freeze({
  3:{scale:1.109,dx:7},4:{scale:1.063,dx:27},5:{scale:1.122,dx:13},6:{scale:1.083,dx:58},7:{scale:1.129,dx:65},
  8:{scale:1.083,dx:68},9:{scale:1.12,dx:1},10:{scale:1.089,dx:-21},11:{scale:1.065,dx:2}
});
// P9 — the other three zones' v2 sheets (23 Oct Codex round). Rows 0-2 are byte copies of v1 (checked), so they keep the zone's v1 insets; rows 3-11
// were drawn with >= 6 px of clear margin (no insets needed). Only the upright rows that miss the zone's own v1 standing height by more than 2 % carry a
// scale (scripts/measure-worker-fit.py <zone>); crouch/lean rows (6-8) are left at 1.0 on purpose and no foot dx is applied (feet of rows 3-11 sit
// within ~15 px of the cell centre, the v1 rows 0-2 of west/cyberhell are the ones drawn right of it).
export const WORKER_FIT_ASIA_V2=Object.freeze({4:{scale:0.974},5:{scale:1.022},11:{scale:0.977}});
export const WORKER_FIT_WEST_V2=Object.freeze({});
export const WORKER_FIT_CYBERHELL_V2=Object.freeze({3:{scale:0.98},5:{scale:1.026},10:{scale:0.976},11:{scale:0.98}});
// Row 12 continues side walking. Existing pose rows keep their original coordinates.
const SIDE_WALK_CONTINUATION_ROW=12;
const v2Entry=(zone,fit)=>Object.freeze({rows:13,insets:Object.freeze([...WORKER_FRAME_INSETS[zone].slice(0,12),...Array.from({length:40},()=>[0,0,0,0])]),fit});
export const WORKER_SHEETS_V2=Object.freeze({th:v2Entry('th',WORKER_FIT_TH_V2),asia:v2Entry('asia',WORKER_FIT_ASIA_V2),west:v2Entry('west',WORKER_FIT_WEST_V2),cyberhell:v2Entry('cyberhell',WORKER_FIT_CYBERHELL_V2)});
/** Fit of one row of a v2 sheet. No table / no entry means no compensation. */
export const workerFit=(v2,row)=>{const f=v2?.fit?.[row];return {scale:f?.scale??1,dx:f?.dx??0};};
export const workerSheetV2=zone=>WORKER_SHEETS_V2[zone]?`img/workers/worker-${zone}-sheet-v2.webp`:null;
/** v2 row map (Mind spec section 4). Carry rows are the fallback for the separate four-direction strips. */
export const WORKER_ROW_V2=Object.freeze({idle:0,walk:1,build:2,escort:3,down:4,up:5,chopThorns:6,collectShards:7,repair:8,supervise:9,carryThorns:10,carryShards:11});
/** Screen heading of a step: vertical only when clearly more vertical than horizontal, otherwise the side-view row (flipped by face). */
export const workerHeading=(dx,dy)=>Math.abs(dy)>Math.abs(dx)*1.2?(dy>0?'down':'up'):'side';
/** Which row of the sheet a worker draws. v1 sheets use side walking; v2 also follows the actual heading and work. */
export function workerRow(w,v2=false) {
  if(!v2)return w.moving?1:w.arrived&&['build','repair','gather'].includes(w.job?.kind)?2:0;
  const R=WORKER_ROW_V2;
  if(w.reaching)return R.up; // stop facing the counter before taking the plate
  // Escort is a duty, not a permanent outstretched-arm pose. Walk and stop like other workers.
  if(w.moving) {
    if(w.cargo==='ngiwWood')return R.carryThorns;
    if(w.cargo==='dabShards')return R.carryShards;
    return w.heading==='down'?R.down:w.heading==='up'?R.up:R.walk;
  }
  if(w.arrived) {
    const kind=w.job?.kind;
    if(kind==='cook')return R.build;
    if(kind==='build')return R.build;
    if(kind==='repair')return R.repair;
    if(kind==='supervise')return R.supervise;
    if(kind==='gather'&&w.job.phase==='collect'&&!w.cargo)return w.job.material==='dabShards'?R.collectShards:R.chopThorns;
  }
  return R.idle;
}
export const workerCookAssets=zone=>({image:`img/workers/worker-${zones.includes(zone)?zone:'th'}-cook-v1.webp`,metadata:`img/workers/worker-${zones.includes(zone)?zone:'th'}-cook-v1.json`});
function workerCarryFiles(zone,suffix) {
  if(!zones.includes(zone))return null;
  const version=zone==='th'&&suffix==='-side'?'v2':'v1';
  const stem=`img/workers/worker-${zone}-carry${suffix}-${version}`;
  return {image:`${stem}.webp`,metadata:`${stem}.json`};
}
export const workerCarryAssets=zone=>workerCarryFiles(zone,'');
const cargoKind=cargo=>cargo==='ngiwWood'?'thorns':cargo==='dabShards'?'shards':null;
export function workerCargoAssets(zone,cargo) {
  const kind=cargoKind(cargo);
  return kind?workerCarryFiles(zone,'-'+kind):null;
}
// Strip art loaded from <name>.json: {enabled,frames,frameMs,rows:[{row,scale?}]}; each row is one facing, frames side by side, feet registered to the cell centre bottom.
const stripAssets=new Map();
function stripArt(key,files){
 if(!files)return null;
 if(!stripAssets.has(key)){
  stripAssets.set(key,null);
  if(typeof fetch==='function')fetch(files.metadata).then(r=>r.ok?r.json():null).then(meta=>{
   if(!meta?.enabled||!Number.isInteger(meta.frames)||meta.frames<1||meta.frames>16)return;
   const rows=Array.isArray(meta.rows)&&meta.rows.length?meta.rows.map(r=>({dir:String(r.dir||''),scale:Number(r.scale)>0?Number(r.scale):1})):[{dir:'right',scale:1}];
   const im=new Image();im.src=files.image;stripAssets.set(key,{im,frames:meta.frames,frameMs:Math.max(50,Number(meta.frameMs)||160),rows});
  }).catch(()=>{});
 }
 return stripAssets.get(key);
}
const cookArt=zone=>stripArt('cook:'+zone,workerCookAssets(zone));
const carryArt=zone=>stripArt('carry:'+zone,workerCarryAssets(zone));
/** The strip art is drawn only once its image has decoded; until then callers fall back to the old poses. */
export const workerCarryReady=zone=>{const a=carryArt(zone);return !!(a?.im.complete&&a.im.naturalWidth);};
// Clip the tray and rice from the first carry cel, excluding the fingers.
// Reusing the carry sheet also warms the in-hand art before pickup.
export function drawCounterPlate(ctx,x,y,h){
  const art=carryArt('th');
  carrySideArt('th');
  if(!readyImage(art?.im))return;
  const k=h/270;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(k,k);
  ctx.fillStyle='rgba(38,10,4,.48)';
  ctx.beginPath();ctx.ellipse(0,-2,48,10,0,0,Math.PI*2);ctx.fill();
  ctx.translate(-202,-225);
  ctx.beginPath();
  for(const [u,v] of [[159,213],[165,211],[169,196],[180,184],[190,183],[201,194],
    [213,182],[226,182],[236,191],[239,207],[247,209],[247,215],[232,224],[175,225]]){
    ctx.lineTo(u,v);
  }
  ctx.closePath();ctx.clip();
  ctx.drawImage(art.im,158,181,90,45,158,181,90,45);
  ctx.restore();
}
/** Row of a cook strip (0 right, 1 left) and of a carry strip (0 side, 1 side-left, 2 down, 3 up) for a worker's current facing. */
export const cookRow=w=>w.face===-1&&(cookArt(w.homeZone)?.rows.length||1)>1?1:0;
export const carryRow=w=>w.heading==='down'?2:w.heading==='up'?3:w.face===-1?1:0;
function drawStrip(ctx,art,row,time,w,height){
 const fw=art.im.naturalWidth/art.frames,fh=art.im.naturalHeight/art.rows.length,r=Math.min(row,art.rows.length-1),col=Math.floor(Math.max(0,time)/art.frameMs)%art.frames;
 const dh=height*art.rows[r].scale,dw=dh*fw/fh;
 ctx.save();ctx.fillStyle='rgba(14,8,18,.28)';ctx.beginPath();ctx.ellipse(w.x,w.y-2,height*.22,height*.065,0,0,Math.PI*2);ctx.fill();ctx.restore();
 ctx.drawImage(art.im,col*fw,r*fh,fw,fh,w.x-dw/2,w.y-dh,dw,dh);
}
// QUEST-DAM-B (15 Nov): Dam's own walking strips (Codex, TH only) - the same strip format as the server's carry walk. kind 'walk' = the sack (cut thorns / shards), 'rice' = the rice tray.
// FB3-O1: the foreman of Zones 2-4 has the same strips (Codex C6: img/<Folder>/crew-dam-<zone>-carry-{walk,rice}-v1.webp + .json) - bound by NAME: until the file exists nothing is drawn (the old marker / pose stays), when it is put there it is used at once
export const DAM_ART_FOLDER=Object.freeze({th:'',asia:'Asia/',west:'West/',cyberhell:'CyberHell/'});
export const damCarryAssets=(zone,kind)=>{
 if(!Object.hasOwn(DAM_ART_FOLDER,zone))return null;
 const stem=zone==='th'?`img/crew-dam-carry-${kind}-v1`:`img/${DAM_ART_FOLDER[zone]}crew-dam-${zone}-carry-${kind}-v1`;
 return {image:`${stem}.webp`,metadata:`${stem}.json`};
};
/** the standing "supervise" picture at the kitchen (arms folded): the key art.js turns into a path */
export const damSuperviseKey=zone=>zone==='th'?'crew-dam-supervise-v1':`crew-dam-${zone}-supervise-v1`;
export const damCarryReady=(zone,kind)=>{const a=stripArt(`dam:${zone}:${kind}`,damCarryAssets(zone,kind));return !!(a?.im.complete&&a.im.naturalWidth);};
/** draws Dam carrying (true = drawn). `moving` picks the walking frames, otherwise the first frame stands. Rows follow his heading like the worker's carry walk. */
export function drawDamCarry(ctx,c,zone,kind,time,height,moving){
 const art=stripArt(`dam:${zone}:${kind}`,damCarryAssets(zone,kind));
 if(!art?.im.complete||!art.im.naturalWidth)return false;
 drawStrip(ctx,art,carryRow(c),moving?time:0,c,height);return true;
}
const sheets=new Map();
function workerImage(src) {
  let image=sheets.get(src);
  if(!image&&typeof Image!=='undefined'){
    image=new Image();
    image.src=revisedImageUrl(src);
    sheets.set(src,image);
  }
  return image;
}
const rigImages=new Map();
function rigImage(src) {
  let rec=rigImages.get(src);
  if(!rec&&typeof Image!=='undefined'){
    const image=new Image();
    rec={image,failed:false};
    rigImages.set(src,rec);
    image.onerror=()=>{rec.failed=true;};
    image.src=revisedImageUrl(src);
  }
  return rec;
}
const readyImage=im=>im?.complete&&im.naturalWidth;
const carrySides=new Map();
function validCarryFrame(frame,meta){
  if(!Array.isArray(frame)||frame.length!==6||!frame.every(Number.isInteger))return false;
  const [x,y,w,h,dx,dy]=frame;
  return x>=0&&y>=0&&w>0&&h>0&&x+w<=meta.width&&y+h<=meta.height&&
    dx>=0&&dy>=0&&dx+w<=320&&dy+h===320;
}
function carrySideArt(zone){
  if(!carrySides.has(zone)){
    const files=workerCarryFiles(zone,'-side');
    if(!files||typeof fetch!=='function')return null;
    carrySides.set(zone,null);
    const im=workerImage(files.image);
    fetch(files.metadata).then(r=>r.ok?r.json():null).then(meta=>{
      if(!meta?.sets||meta.cell!==320||meta.foot?.[0]!==160||meta.foot[1]!==320)return;
      for(const set of Object.values(meta.sets)){
        if(!Number.isFinite(set.scale)||set.scale<=0||set.frames.length!==8||
          !set.frames.every(frame=>validCarryFrame(frame,meta)))return;
      }
      carrySides.set(zone,{im,meta});
    }).catch(()=>{}); // The four-direction strip remains usable without this atlas.
  }
  return carrySides.get(zone);
}
function drawCarrySide(ctx,w,height){
  const kind=w.meal?'carry':cargoKind(w.cargo);
  if(!kind)return false;
  const art=carrySideArt(w.homeZone);
  if(!readyImage(art?.im))return false;
  const {im,meta}=art,set=meta.sets[kind];
  if(!set||im.naturalWidth!==meta.width||im.naturalHeight!==meta.height)return false;
  const size=height*set.scale;
  const frame=set.frames[w.moving?thaiSideWalkFrame(0,w.walkDistance,size):0];
  ctx.save();
  ctx.fillStyle='rgba(14,8,18,.28)';ctx.beginPath();ctx.ellipse(w.x,w.y-2,height*.22,height*.065,0,0,Math.PI*2);ctx.fill();
  ctx.translate(w.x,w.y);
  if(w.face===-1)ctx.scale(-1,1);
  drawWorkerPose(ctx,im,[frame],size/320,0);
  ctx.restore();
  return true;
}
function drawWorkerPose(ctx,im,parts,scale,dx) {
  const left=(-160+dx)*scale,top=-320*scale;
  for(const [x,y,w,h,atX,atY] of parts){
    ctx.drawImage(im,x,y,w,h,left+atX*scale,top+atY*scale,w*scale,h*scale);
  }
}
export function drawWorker(ctx,w,time,height=48) {
  warmWorkerPoses(w.homeZone);
  if(!w.moving&&!w.teaRest&&drawWorkerMeal(ctx,w,height))return;
  if(w.job?.kind==='cook'&&w.arrived&&!w.moving){const art=cookArt(w.homeZone);if(readyImage(art?.im)){drawStrip(ctx,art,cookRow(w),time,w,height);return;}}
  if(!w.sitting&&(w.meal||w.cargo)){
    const art=w.meal?carryArt(w.homeZone):stripArt(`cargo:${w.homeZone}:${w.cargo}`,workerCargoAssets(w.homeZone,w.cargo));
    const row=carryRow(w);
    if(row<2&&drawCarrySide(ctx,w,height))return;
    if(readyImage(art?.im)){drawStrip(ctx,art,row,w.moving?time:0,w,height);return;}
  }
  if(w.sitting){
    const rest=workerImage(`img/workers/worker-${w.homeZone}-rest-v1.webp`);
    if(readyImage(rest)){ctx.drawImage(rest,w.x-height*.39,w.y-height*.78,height*.78,height*.78);return;}
  }
  const v2=WORKER_SHEETS_V2[w.homeZone],row=workerRow(w,!!v2),col=Math.floor(Math.max(0,time)/160)%4;
  const side=!!v2&&row===WORKER_ROW_V2.walk;
  const sideFrame=side?thaiSideWalkFrame(time,w.walkDistance,height):col;
  const rig=WORKER_RIGS[w.homeZone],page=rig&&(rig.walk.rows[row]?rig.walk:rig.work);
  const rec=page&&rigImage(page.src),usingRig=readyImage(rec?.image);
  const waiting=rec&&!rec.failed&&!usingRig;
  const idle=waiting&&page===rig.work?rigImage(rig.walk.src)?.image:null;
  const old=!rec||rec.failed?workerImage(v2?workerSheetV2(w.homeZone):workerSheet(w.homeZone)):null;
  ctx.save();
  const repairing=w.homeZone==='th'&&row===WORKER_ROW_V2.repair;
  const shadowX=w.x+(repairing?(w.face===-1?-1:1)*height*.26:0);
  ctx.fillStyle='rgba(14,8,18,.28)';ctx.beginPath();
  ctx.ellipse(shadowX,w.y-2,height*(repairing?.52:.22),height*(repairing?.085:.065),0,0,Math.PI*2);
  ctx.fill();
  if(row===WORKER_ROW_V2.walk||row===WORKER_ROW_V2.idle){
    ctx.save();ctx.translate(w.x,w.y);if(w.face===-1)ctx.scale(-1,1);
    const drew=row===WORKER_ROW_V2.walk?drawWorkerWalk(ctx,w,height,time):drawWorkerIdle(ctx,w,height);
    ctx.restore();
    if(drew){ctx.restore();return;}
  }
  if(usingRig||readyImage(idle)||readyImage(old)) {
    const fit=workerFit(v2,row);
    ctx.translate(w.x,w.y);if(w.face===-1)ctx.scale(-1,1);
    if(usingRig){
      const vertical=row===WORKER_ROW_V2.up||row===WORKER_ROW_V2.down;
      const frame=vertical&&Number.isFinite(w.walkDistance)?walkPhase(w.walkDistance,height):sideFrame;
      drawWorkerPose(ctx,rec.image,page.rows[row][frame],height*fit.scale/320,fit.dx);
    }else if(readyImage(idle)){
      drawWorkerPose(ctx,idle,rig.walk.rows[0][col],height/320,0);
    }else{
      const fw=old.naturalWidth/4,fh=old.naturalHeight/(v2?.rows||4);
      const sheetRow=side&&sideFrame>=4?SIDE_WALK_CONTINUATION_ROW:row;
      const frame=workerFrameRect(w.homeZone,sheetRow,sideFrame%4,v2?.insets);
      // Keep the original row fit relative to the feet and crop cell bleed.
      const sx=height*fw/fh*fit.scale,sy=height*fit.scale,shift=fit.dx/320*sx;
      ctx.drawImage(old,frame.x*fw,frame.y*fh,frame.w*fw,frame.h*fh,
        -sx/2+shift+frame.left*sx,-sy+frame.top*sy,sx*frame.w,sy*frame.h);
    }
  } else {
    ctx.fillStyle={th:'#7b9d55',asia:'#a74a64',west:'#8061a3',cyberhell:'#479dba'}[w.homeZone]||'#7b9d55';
    ctx.fillRect(w.x-height*.16,w.y-height*.65,height*.32,height*.6);
    ctx.beginPath();ctx.arc(w.x,w.y-height*.76,height*.17,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#eac48c';ctx.beginPath();ctx.moveTo(w.x-height*.16,w.y-height*.82);ctx.lineTo(w.x-height*.13,w.y-height);ctx.lineTo(w.x-height*.04,w.y-height*.85);ctx.fill();
  }
  ctx.restore();
}
