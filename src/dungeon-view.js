import {warmSunShafts} from './sun-shafts.js';
import {getGraphicsMode,mapFrameDpr} from './graphics-setting.js';
import {syncFrontierLayers,frontierSpriteBounds,STILL_PAN} from './frontier-layers.js';
import {frontierWeatherWeights} from './frontier-fx-mix.js';
import {BREACH_ART} from './z1-events.js';
import {drawSnowGround} from './scene-atmosphere.js';
import {updateSnowTracks,drawSnowTracks} from './snow-footprints.js';
import {weatherEnabled} from './map-ambient.js';
import {bindMapZoom} from './map-zoom-controls.js?v=20261030-b12-fx';
import {createRouteFlow} from './route-flow.js?v=20261030-b12-fx';
import {mapActorHeight,routeCharacterScale} from './character-scale.js';
import {ROUTE_FOREGROUND,drawRouteForeground} from './route-occlusion.js';
import {loadRouteScenery,drawRouteTerrain,drawSceneryPiece,compareSceneryDepth,visibleScenery,sceneryOpacity,routeSceneryProgress} from './route-scenery.js';
import {POSE_MS} from './tree-wind.js';
import {routeLightProfile,routeLighting} from './route-blockout/route-light.js';
import {junctionLayout,heroSilhouette} from './route-blockout/layout.js';
import {createFrontierNavigation,prepareFrontierNavigation,frontierGate,DUNGEON_GATE_GAP} from './dungeon-navigation.js';
import {drawFrontierAmbient,drawFrontierTree,drawFrontierWeather} from './frontier-ambient.js';
import {FRONTIER_WORLD,frontierActorHeight,frontierCameraTarget,FRONTIER_CINEMATIC} from './frontier-view-metrics.js';
import {bossGuideWaiting,bossGuideFollowing,bossGuideFollowPoint} from './boss-guides.js';
import { dungeonStatus, dungeonPatrols } from './zone-travel.js';
import { LEGACY_CORRIDOR, LEGACY_CHECKPOINT_PROGRESS, routeRow, isWildernessRoute, routeBossCave, routeCaptainCave } from './route-geometry.js';
import { routeMerchant } from './route-merchant.js';
import { themeBackground } from './theme-assets.js';
import { dungeonBackground } from './dungeon-art.js';
import { warmRoadWalks, drawHeroWalk, drawCrewWalk, drawVerticalWalk, drawEnemyVerticalWalk, drawStandee, artUrl } from './art.js';
import { exitStep, drawExitMarker } from './exit-marker.js';
import { MOB, MERCHANT } from './data.js';
import { enemyWalkReady } from './enemy-walk-assets.js';
import { workerHeading } from './workers.js';
import { BORDER_WALK_SPEED, BORDER_SPEED_RATIO, CHASE, newChase, stepChase, chaseAlerted, chaseInReach } from './dungeon-chase.js?v=l5';
import {teamHudHtml,travelHeroHtml} from './team-hud.js';
import {t, t as tr, getLang} from './i18n.js';
import {tx} from './story-en.js';
import {WALK_MAX_CATCHUP_MS} from './walk-motion.js';
import { talkStage, figureFor } from './talk-stage.js';   // FB9-T4: whoever talks over the road stands on it
import { drawFigure, roadPeople, roadLooks, standSign } from './talk-stage-view.js';
import {gpuLossEpoch} from './gpu-budget.js';

// M2 R1: trails, checkpoint vertices, pads and boss caves are rows of ROUTE_GEOMETRY (route-geometry.js); a route whose row is
// not enabled keeps the original vertical corridor.
const border12=junctionLayout(routeRow('th:asia'),globalThis.location?.search);
const preview23=new URLSearchParams(globalThis.location?.search).get('blockout')==='1';
// Check the experimental section on entry, including navigation from a
// previously opened route. Do not request its atlas for the ordinary map.
const preview34=id=>id==='west:cyberhell'&&new URLSearchParams(globalThis.location?.search).get('blockout')==='1';
let border23,pending23,border34,pending34;
const viewLayout=id=>id==='th:asia'?border12:id==='asia:west'&&border23?border23:
  id==='west:cyberhell'&&border34?border34:routeRow(id);

function installBorder34(layout,nav){
  const id='west:cyberhell';
  border34=layout;
  if(nav)navigationCache.set(id,nav);
  else navigationCache.delete(id);
  for(const key of roamShapeCache.keys())if(key.startsWith(id+':'))roamShapeCache.delete(key);
}

// A mount must use a single floor from the initial save snap onwards.
// Decode first so a failed preview always falls back to the complete old route.
const pendingNavigation=new Map();
function prepareNavigation(id){
  if(navigationCache.has(id) || typeof Worker!=='function')return null;
  if(pendingNavigation.has(id))return pendingNavigation.get(id);
  const row=viewLayout(id);
  const task=prepareFrontierNavigation(row.walkMask,row.corridor,6,row.keyClearanceBounds,frontierGate(row))
    .then(nav=>{
      if(!navigationCache.has(id) && row===viewLayout(id))navigationCache.set(id,nav);
    }).finally(()=>pendingNavigation.delete(id));
  pendingNavigation.set(id,task);
  return task;
}

export function prepareDungeonRoute(id){
  if(id==='west:cyberhell'&&border34&&!preview34(id))installBorder34(null,null);
  if(preview34(id)&&!border34){
    return pending34??=import('./route-blockout/west-cyberhell-view.js').then(async ({prepareCyberhell})=>{
      await prepareNavigation(id);
      const {layout,nav}=await prepareCyberhell(routeRow(id),dungeonNavigation(id));
      if(preview34(id))installBorder34(layout,nav);
    }).catch(error=>{
      console.warn('Unable to load west:cyberhell preview',error);
    }).finally(()=>{pending34=null;});
  }
  if(id!=='asia:west'||!preview23||border23)return isWildernessRoute(id)?prepareNavigation(id):null;
  return pending23??=import('./route-blockout/asia-west-view.js').then(async ({prepareWest})=>{
    await prepareNavigation(id);
    const {layout,nav}=await prepareWest(routeRow(id),dungeonNavigation(id));
    border23=layout;
    navigationCache.set(id,nav);
    for(const key of roamShapeCache.keys())if(key.startsWith(id+':'))roamShapeCache.delete(key);
  }).catch(error=>{
    pending23=null;
    console.warn('Unable to load asia:west preview',error);
  });
}
/** FB6-T1 (EV3a): what the border screen needs before it may be shown - `null` when it is all decoded already, else a loader for the loading page. */
export function dungeonSceneLoad(g){
  const id=dungeonStatus(g)?.route.id;
  if(!id||!isWildernessRoute(id))return null;
  const status=dungeonStatus(g);
  const walks=getGraphicsMode()==='performance' && warmRoadWalks(
    [...status.route.checkpoints,...dungeonPatrols(id)].map(p=>MOB.kinds[p.foe]?.img).filter(Boolean)
  );
  const pendingView=id==='asia:west'&&preview23&&!border23||preview34(id)&&!border34;
  const known=viewLayout(id).scenery;
  if(!pendingView&&(!known||routeSceneryProgress(known).ready))return null;
  return async progress=>{
    await prepareDungeonRoute(id);
    const scenery=viewLayout(id).scenery;if(!scenery)return;
    const timer=setInterval(()=>{const p=routeSceneryProgress(scenery);progress(p.done,p.total);},100);
    try{await Promise.all([loadRouteScenery(scenery),walks]);}finally{clearInterval(timer);}
  };
}
export const DUNGEON_CORRIDOR=routeRow('th:asia').corridor;

export function drawDungeonEnemyWalk(ctx,key,x,y,h,animationTime,dx,dy,reducedMotion) {
  if(reducedMotion)return false;
  const distance=animationTime*.05;
  return drawEnemyVerticalWalk(ctx,key,x,y,h,distance,workerHeading(dx,dy))
    || (enemyWalkReady(key)&&drawCrewWalk(ctx,key,x,y,h,distance,dx<0?-1:1));
}

const navigationCache=new Map();
export function dungeonNavigation(routeId='th:asia'){
  if(!isWildernessRoute(routeId))return null;
  if(!navigationCache.has(routeId)){
    const row=viewLayout(routeId);
    navigationCache.set(routeId,createFrontierNavigation(row.walkMask,row.corridor,6,row.keyClearanceBounds,null,frontierGate(row)));
  }
  return navigationCache.get(routeId);
}
export const dungeonCellProgress=(p,routeId='th:asia')=>dungeonNavigation(routeId)?.progress(p)??dungeonProjection(p,1,routeId).progress;
export const dungeonSnap=(p,routeId='th:asia',limit=1)=>dungeonNavigation(routeId)?.snap(p,limit)??dungeonProjection(p,limit,routeId).point;
const geometryCache=new Map();
const geometry = (routeId='th:asia') => {
  const row=routeRow(routeId),wild=isWildernessRoute(routeId),key=wild?routeId:'legacy';
  if(geometryCache.has(key))return geometryCache.get(key);
  const corridor=wild?row.corridor:LEGACY_CORRIDOR;
  const lengths=corridor.slice(1).map((p,i)=>Math.hypot(p[0]-corridor[i][0],p[1]-corridor[i][1]));
  const total=lengths.reduce((a,b)=>a+b,0);
  const progress=wild?Object.freeze(row.checkpointVertex.map(i=>lengths.slice(0,i).reduce((a,b)=>a+b,0)/total)):LEGACY_CHECKPOINT_PROGRESS;
  const result={corridor,lengths,total,progress};geometryCache.set(key,result);return result;
};
const {lengths,total,progress:REF_PROGRESS}=geometry();
export const DUNGEON_TOTAL=total;
export const dungeonRouteTotal=routeId=>geometry(routeId).total;
export const DUNGEON_PROGRESS = REF_PROGRESS;
export const dungeonCheckpointProgress = routeId => geometry(routeId).progress;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function dungeonPoint(progress,routeId='th:asia') {
  const {corridor,lengths,total}=geometry(routeId);
  let d=clamp(Number.isFinite(progress)?progress:0,0,1)*total;
  for(let i=0;i<lengths.length;i++) {
    if(d<=lengths[i] || i===lengths.length-1) {
      const a=corridor[i],b=corridor[i+1],u=clamp(d/lengths[i],0,1);
      return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
    }
    d-=lengths[i];
  }
}
export function dungeonProjection(point,maxProgress=1,routeId='th:asia') {
  const {corridor,lengths,total}=geometry(routeId);
  const at=v=>dungeonPoint(v,routeId);
  if(!Array.isArray(point)||!point.every(Number.isFinite)) return { progress:0,point:at(0),distance:Infinity };
  let best={progress:0,point:at(0),distance:Infinity},offset=0;
  for(let i=0;i<lengths.length;i++) {
    const a=corridor[i],b=corridor[i+1];
    const u=clamp(((point[0]-a[0])*(b[0]-a[0])+(point[1]-a[1])*(b[1]-a[1]))/(lengths[i]**2),0,1);
    const raw=(offset+lengths[i]*u)/total,progress=clamp(raw,0,clamp(maxProgress,0,1));
    const p=progress===raw?[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]:at(progress),distance=Math.hypot(point[0]-p[0],point[1]-p[1]);
    if(distance<best.distance) best={progress,point:p,distance};
    offset+=lengths[i];
  }
  return best;
}
export function dungeonCanInteract(progress,checkpoint,ready=false) {
  return Number.isFinite(progress) && (ready ? progress>=.965 : Number.isInteger(checkpoint) && checkpoint>=0 && checkpoint<3 && Math.abs(progress-DUNGEON_PROGRESS[checkpoint])*total<=.045);
}

export const DUNGEON_CHECKPOINTS = Object.freeze(DUNGEON_PROGRESS.map(v=>Object.freeze(dungeonPoint(v))));
export const DUNGEON_EXIT = Object.freeze(dungeonPoint(1));
const activePosition = g => {const p=g.zoneTravel?.active?.position;return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?[p.x,p.y]:null;};
export function dungeonAtCheckpoint(g,checkpoint=null) {
  const s=dungeonStatus(g),p=activePosition(g);
  if(!s?.location||!p)return false;
  const index=checkpoint??s.checkpoint,id=s.route.id;
  if(!s.route.checkpoints[index])return false;
  const at=dungeonPoint(dungeonCheckpointProgress(id)[index],id);
  if(Math.hypot(p[0]-at[0],p[1]-at[1])<=.045+DUNGEON_ROAM_REACH)return true;
  return index===s.checkpoint&&atCurrentGate(s,p)&&
    dungeonEnemyPositions(g).some(e=>e.checkpoint===s.checkpoint&&!e.locked);
}
function atCurrentGate(s,p,target=null){
  if(!s.location)return false;
  const id=s.route.id,limit=dungeonCheckpointProgress(id)[s.checkpoint]-DUNGEON_GATE_GAP;
  return !!dungeonNavigation(id)?.gateEdge(p,limit,target);
}
export function dungeonAtExit(g) {
  const s=dungeonStatus(g),p=activePosition(g);
  return !!(s?.ready&&p&&Math.hypot(p[0]-dungeonPoint(1,s.route.id)[0],p[1]-dungeonPoint(1,s.route.id)[1])<=.026);
}

// Navigation is a two-dimensional road surface. Coordinates are never snapped
// to the centerline during movement; the line seeds story progress on the mask.
export function dungeonWalkable(p,routeId='th:asia',limit=1) {
  if(isWildernessRoute(routeId))return dungeonNavigation(routeId).walkable(p,limit);
  if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||p.some(v=>v<.02||v>.98))return false;
  return dungeonProjection(p,1,routeId).distance<=.026;
}
export function dungeonSegmentClear(a,b,routeId='th:asia',limit=1) {
  if(isWildernessRoute(routeId))return dungeonNavigation(routeId).clear(a,b,limit);
  const steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.004));
  for(let i=0;i<=steps;i++)if(!dungeonWalkable([a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps],routeId))return false;
  return true;
}
export function dungeonMove(from,to,routeId='th:asia',limit=1,contact=null) {
  if(isWildernessRoute(routeId))return dungeonNavigation(routeId).move(from,to,limit,contact);
  if(dungeonSegmentClear(from,to,routeId))return to;
  const x=[to[0],from[1]],y=[from[0],to[1]];
  if(dungeonSegmentClear(from,x,routeId))return x;
  if(dungeonSegmentClear(from,y,routeId))return y;
  return from;
}
export const BORDER_FOLLOWERS={
  nira:{gap:.025,speed:.000098*BORDER_SPEED_RATIO},
  guide:{gap:.055,speed:.000093*BORDER_SPEED_RATIO},
};
const roadAspect=FRONTIER_WORLD.w/FRONTIER_WORLD.h;
const roadLength=(dx,dy)=>Math.hypot(dx*roadAspect,dy);

// Keys and stick supply screen directions. Click waypoints are map fractions.
// Spend unused distance on the next leg, checking each segment against the gate.
export function dungeonWalkStep(from,heading,path,dt,id,limit=1){
  const contact={};
  let position=from,distance=0,left=dt*BORDER_WALK_SPEED;
  while(left>0 && (heading||path?.length)){
    const goal=heading?null:path[0];
    const dx=goal?goal[0]-position[0]:heading[0]/roadAspect;
    const dy=goal?goal[1]-position[1]:heading[1];
    const d=roadLength(dx,dy),arrive=goal&&d<=left;
    if(!d&&!goal)break;
    const to=arrive?goal:[position[0]+dx*left/d,position[1]+dy*left/d];
    const next=dungeonMove(position,to,id,limit,contact);
    distance+=roadLength(next[0]-position[0],next[1]-position[1])*FRONTIER_WORLD.h;
    position=next;
    if(!arrive||position[0]!==goal[0]||position[1]!==goal[1])break;
    path.shift();
    if(!path.length&&path.gateTarget!=null)contact.gateTarget=path.gateTarget;
    left-=d;
  }
  return {position,distance,...contact};
}

export function dungeonPath(from,to,routeId='th:asia',limit=1) {
  if(isWildernessRoute(routeId)){
    const approach=dungeonCheckpointProgress(routeId).some(cp=>cp-DUNGEON_GATE_GAP===limit);
    return dungeonNavigation(routeId).path(from,to,limit,approach);
  }
  if(!dungeonWalkable(from,routeId))return [];
  const end=dungeonProjection(to,1,routeId);
  const goal=dungeonWalkable(to,routeId)?to:end.distance<=.08?end.point:null;
  if(!goal)return [];
  if(dungeonSegmentClear(from,goal,routeId))return [goal];
  const start=dungeonProjection(from,1,routeId),finish=dungeonProjection(goal,1,routeId),{corridor,lengths,total}=geometry(routeId);
  let sum=0;const vertices=corridor.map((p,i)=>{if(i)sum+=lengths[i-1];return {p,progress:sum/total};});
  const middle=vertices.filter(v=>v.progress>Math.min(start.progress,finish.progress)&&v.progress<Math.max(start.progress,finish.progress)).map(v=>v.p);
  if(start.progress>finish.progress)middle.reverse();
  const raw=[start.point,...middle,finish.point,goal],path=[];let at=from;
  for(let i=0;i<raw.length;){let j=i;while(j+1<raw.length&&dungeonSegmentClear(at,raw[j+1],routeId))j++;if(!dungeonSegmentClear(at,raw[j],routeId))return [];path.push(raw[j]);at=raw[j];i=j+1;}
  return path;
}
// Q4-3: route enemies stroll around their post instead of standing still. Pure function of time (no state), kept on the
// owner's walk mask: the stroll is shrunk toward the post until the whole stretch to it, and a small margin around the feet, is road.
/** Q4-2: how far (in route progress) Yama's road stops before the next story enemy's post. It was .018 (about .031 map units): the wall stood
 *  beyond arm's reach of the enemy (no fight, no way on) and cut off patrol 3 of Zone 1-2, which stands just before the post on the golden bridge. */
export {DUNGEON_GATE_GAP};
export const DUNGEON_ROAM_RADIUS=.03;
/** Largest distance an enemy can be from its post (x/y offsets are each within ROAM_RADIUS). */
export const DUNGEON_ROAM_REACH=DUNGEON_ROAM_RADIUS*Math.SQRT2;
const ROAM_MARGIN=[[.007,0],[-.007,0],[0,.011],[0,-.011]];
const roamShapeCache=new Map(),ROAM_DIRS=32;
/** How far an enemy may stroll from its post in each of 16 directions (0..ROAM_RADIUS): marched out along the road, margins as at the post,
 *  then blurred so the shape (and so the stroll) has no kinks. Fixed per post — it never depends on time. */
function roamShape(anchor,routeId){
  const key=routeId+':'+anchor[0].toFixed(5)+','+anchor[1].toFixed(5);
  if(roamShapeCache.has(key))return roamShapeCache.get(key);
  const margins=ROAM_MARGIN.filter(m=>dungeonWalkable([anchor[0]+m[0],anchor[1]+m[1]],routeId));
  const ok=(dx,dy)=>{const p=[anchor[0]+dx,anchor[1]+dy];return dungeonSegmentClear(anchor,p,routeId)&&margins.every(m=>dungeonWalkable([p[0]+m[0],p[1]+m[1]],routeId));};
  let r=[];
  for(let k=0;k<ROAM_DIRS;k++){
    const c=Math.cos(k*2*Math.PI/ROAM_DIRS),s=Math.sin(k*2*Math.PI/ROAM_DIRS);let good=0;
    for(let n=1;n<=12;n++){if(ok(c*DUNGEON_ROAM_RADIUS*n/12,s*DUNGEON_ROAM_RADIUS*n/12))good=n/12;else break;}
    r.push(good*DUNGEON_ROAM_RADIUS);
  }
  // erode (a wall between two sampled directions is respected), then blur so the shape has no kinks
  r=r.map((v,k)=>Math.min(v,r[(k+ROAM_DIRS-1)%ROAM_DIRS],r[(k+1)%ROAM_DIRS])*.92);
  for(let pass=0;pass<2;pass++)r=r.map((v,k)=>Math.min(v,(r[(k+ROAM_DIRS-1)%ROAM_DIRS]+2*v+r[(k+1)%ROAM_DIRS])/4+1e-9));
  roamShapeCache.set(key,r);return r;
}
export function dungeonRoamPoint(anchor,seed,time,routeId='th:asia'){
  const t=Number.isFinite(time)?time:0,r=roamShape(anchor,routeId),k=seed*2.399;
  const theta=t/9000+k+.5*Math.sin(t/3000+k*1.7),rho=.55+.45*Math.sin(t/3300+k*1.3);
  const f=((theta/(2*Math.PI))%1+1)%1*ROAM_DIRS,i=Math.floor(f)%ROAM_DIRS,u=f-Math.floor(f);
  const reach=(r[i]*(1-u)+r[(i+1)%ROAM_DIRS]*u)*rho;
  return [anchor[0]+Math.cos(theta)*reach,anchor[1]+Math.sin(theta)*reach];
}
export function dungeonEnemyPositions(g,time=0) {
  const s=dungeonStatus(g);if(!s)return [];
  const checkpoints=s.ready?[]:s.route.checkpoints.flatMap((location,index)=>{
    if(s.defeated.includes(location.id))return [];
    const progress=dungeonCheckpointProgress(s.route.id)[index];
    const anchor=dungeonPoint(progress,s.route.id);
    const cave=routeBossCave(s.route.id),atCave=!!cave&&index===cave.checkpoint;
    const boss=atCave&&!g.bossCleared?.[cave.zone];
    // Z1-EVENTS (owner e8 / e9): Zone 1's ruler is met at the city pier, never at the cave mouth beside the border boss.
    if(boss&&cave.eventKey==='thBorderBoss')return [];
    const locked=atCave&&(s.checkpoint<cave.checkpoint||boss&&g.zoneEvents?.[cave.zone]?.[cave.eventKey]!=='pending');
    // The boss at the cave mouth keeps his post; the guide and the captain stand there too.
    const position=boss?anchor:dungeonRoamPoint(anchor,index,time,s.route.id);
    return [{id:location.id,checkpoint:index,kindIdx:location.foe,boss,locked,anchor,position}];
  });
  const patrols=dungeonPatrols(s.route.id).filter(p=>!(g.zoneTravel.active.patrolDefeated||[]).includes(p.id)).map((p,i)=>{
    const anchor=dungeonPoint(p.progress,s.route.id);
    return {id:p.id,patrol:p.id,kindIdx:p.foe,boss:false,locked:false,anchor,position:dungeonRoamPoint(anchor,i+3,time,s.route.id)};
  });
  return [...checkpoints,...patrols];
}
export function dungeonAtPatrol(g,id,position=null){
  const s=dungeonStatus(g),p=position||activePosition(g),patrol=s&&dungeonPatrols(s.route.id).find(a=>a.id===id);
  if(!p||!patrol||(g.zoneTravel.active.patrolDefeated||[]).includes(id))return false;
  // Q4-3: the enemy strolls around its post, so the whole stroll area (not an untrusted supplied enemy position) is the reach.
  const anchor=dungeonPoint(patrol.progress,s.route.id);
  return Math.hypot(p[0]-anchor[0],p[1]-anchor[1])<=DUNGEON_ROAM_REACH+.032+.006&&dungeonWalkable(p,s.route.id);
}
/** Auto-fight only when Yama walks INTO an enemy. `motion` = {from:where Yama stood a moment ago, heading:[dx,dy] of the held input / tapped route}:
 *  a battle needs Yama to have closed the distance this frame, or to be pressing toward the enemy (a held key against the road limit counts).
 *  An enemy that strolls up to a standing Yama never starts a battle by itself. No `motion` = old proximity rule (tests, forged calls). */
export function dungeonAutoEncounter(g,position,time=0,motion=null) {
  const s=dungeonStatus(g);
  if(!s||s.pending||g.battle||g.pendingRecovery||g.dungeonChaseCooldown)return null;
  if(motion?.bank)return null;
  if(motion?.gateTarget!=null){
    if(!atCurrentGate(s,position,motion.gateTarget))return null;
    return dungeonEnemyPositions(g,time).find(e=>e.checkpoint===s.checkpoint&&!e.locked)||null;
  }
  // Do not turn a slide along the line into a proximity attack.
  if(motion?.from&&atCurrentGate(s,position)&&atCurrentGate(s,motion.from))return null;
  const reach=enemy=>enemy.patrol?dungeonAtPatrol(g,enemy.patrol,position):Math.hypot(position[0]-enemy.anchor[0],position[1]-enemy.anchor[1])<=.045+DUNGEON_ROAM_REACH;
  return dungeonEnemyPositions(g,time).find(enemy=>{
    if(enemy.locked)return false;
    const vx=enemy.position[0]-position[0],vy=enemy.position[1]-position[1],d=Math.hypot(vx,vy);
    const story=!enemy.patrol;   // a story gate enemy may stand just past the end of Yama's road: pressing toward it from the road end is enough
    if(d>(motion?.heading&&story?.06:.032)||!reach(enemy))return false;
    if(!motion)return d<=.032;
    const closed=motion.from&&d<Math.hypot(motion.from[0]-enemy.position[0],motion.from[1]-enemy.position[1])-1e-7;
    const pressing=motion.heading&&(motion.heading[0]*vx+motion.heading[1]*vy)>0;
    return !!(closed||pressing);
  })||null;
}

/** Q4-1: where Nira stands when the route view is (re)mounted. While walking she trails Yama by FOLLOW_GAP along her trail;
 *  a fresh mount has no trail, so rebuild that spot on the road behind Yama (falls back to the side lane at the route start). */
export const DUNGEON_FOLLOW_GAP=.025;
export function dungeonFollowerRest(position,routeId='th:asia',limit=1){
  const total=geometry(routeId).total,here=dungeonProjection(position,limit,routeId);
  const ok=p=>!!p&&dungeonWalkable(p,routeId,limit)&&Math.hypot(p[0]-position[0],p[1]-position[1])>=DUNGEON_FOLLOW_GAP*.8;
  if(routeId==='west:cyberhell'&&border34&&here.distance>DUNGEON_FOLLOW_GAP){
    const landing=border34.landingRest(position,DUNGEON_FOLLOW_GAP,limit);
    if(ok(landing))return landing;
  }
  for(const gap of [DUNGEON_FOLLOW_GAP,DUNGEON_FOLLOW_GAP*1.4]){
    const back=dungeonPoint(Math.max(0,here.progress-gap/total),routeId);
    if(ok(back))return back;
  }
  for(const side of [[-.038,.007],[.038,.007],[-.038,-.007],[.038,-.007],[0,.03]]){
    const lane=[position[0]+side[0],Math.min(.96,position[1]+side[1])];
    if(ok(lane))return lane;
  }
  return dungeonSnap([position[0]-DUNGEON_FOLLOW_GAP,position[1]+.01],routeId,limit);
}
// Wait for the leader to walk the requested gap. The initial side lane
// is not part of the trail, especially while the camera is stationary.
export function dungeonFollowStep(from,trail,hero,gap,stride,id,limit=1){
  if(!dungeonWalkable(from,id,limit))return dungeonSnap(from,id,limit);
  if(!trail.length)return from;
  const target=bossGuideFollowPoint(trail,hero,gap);
  if(target===trail[0])return from;
  // A chord between two valid footsteps can cut the inside of a corner.
  const wanted=dungeonWalkable(target,id,limit)?target:hero;
  const waypoint=dungeonSegmentClear(from,wanted,id,limit)?wanted:dungeonPath(from,wanted,id,limit)[0];
  if(!waypoint)return from;
  const dx=waypoint[0]-from[0],dy=waypoint[1]-from[1],d=roadLength(dx,dy);
  const step=Math.min(d,stride);
  return d>1e-7?dungeonMove(from,[from[0]+dx/d*step,from[1]+dy/d*step],id,limit):from;
}

// A restored guide can have an obsolete rail position. Prefer a clear
// approach on the same landing and keep the two arrival poses distinct.
export function dungeonGuideRest(hero,nira,saved,id,limit=1){
  const apart=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])>=.018;
  if(dungeonWalkable(saved,id,limit)&&apart(saved,nira)&&apart(saved,hero))return saved;
  for(const [dx,dy] of [[.022,.024],[-.022,.024],[0,.029],[.025,0],[-.025,0],[0,-.026]]){
    const q=[hero[0]+dx,hero[1]+dy];
    if(apart(q,nira)&&dungeonSegmentClear(hero,q,id,limit))return q;
  }
  if(id==='west:cyberhell'&&border34){
    const landing=border34.landingRest(hero,.055,limit);
    if(landing&&apart(landing,nira)&&apart(landing,hero))return landing;
  }
  return dungeonSnap(saved,id,limit);
}
// Give Nira a lateral lane even at the entry, where follow progress is clamped to zero.
export function dungeonCompanionPoint(progress,routeId='th:asia') {
  const p=dungeonPoint(Math.max(0,progress-.055),routeId);
  const lane=[p[0]-.038,Math.min(.96,p[1]+.007)],hero=dungeonPoint(progress,routeId);
  // A switchback can bring the trailing lane back onto the leader.
  for(const q of [lane,p,[hero[0]-.038,hero[1]+.007],[hero[0]+.038,hero[1]+.007]]){
    if(dungeonWalkable(q,routeId)&&Math.hypot(hero[0]-q[0],hero[1]-q[1])>.03)return q;
  }
  return dungeonFollowerRest(hero,routeId);
}

export function dungeonChaseReach(g) {
  const s=dungeonStatus(g),p=activePosition(g);if(!s||s.ready||!p)return false;
  const t=geometry(s.route.id).total;
  const id=s.route.id,post=dungeonCheckpointProgress(id)[s.checkpoint];
  const progress=dungeonCellProgress(p,id);
  // The opened courtyard shares a movement limit, not a chase distance.
  if(progress===post-DUNGEON_GATE_GAP)return dungeonAtCheckpoint(g);
  return chaseInReach(post*t,progress*t);
}
/** O1/P5: the route is one full-bleed map. Only floating controls remain: bag, minimap, status chip and the two talk buttons.
 *  Going back to the frontier post is done by walking back onto the route start (arrow on the ground), not by a button. */
const dungeonShell=guideLabel=>'<div class="dungeon-stage"><canvas tabindex="0" aria-label="'+(getLang()==='en'?'Dungeon trail. Move with WASD or the arrow keys, or click a destination.':'เส้นทางดันเจี้ยน เดินด้วย WASD หรือปุ่มลูกศร หรือคลิกจุดหมาย')+'"></canvas><canvas class="dungeon-minimap" aria-label="'+(getLang()==='en'?'Trail minimap':'แผนที่ย่อเส้นทาง')+'"></canvas><p class="dungeon-load" role="status">'+(getLang()==='en'?'Loading borderlands…':'กำลังโหลดฉากชายแดน…')+'</p><button type="button" class="dungeon-icon dungeon-menu" data-action="menu" aria-label="'+(getLang()==='en'?'Menu · Bag':'เมนู · กระเป๋า')+'">☰</button><p class="dungeon-status" aria-live="polite"></p><div class="dungeon-actions"><button type="button" class="dungeon-guide" hidden>'+guideLabel+'</button><button type="button" class="dungeon-challenge" hidden>'+(getLang()==='en'?'Enter cave · Meet the frontier boss':'เข้าถ้ำ · พบบอสชายแดน')+'</button><button type="button" class="dungeon-rest" hidden>'+(getLang()==='en'?'Rest with Nira at the pavilion':'พักที่ศาลากับนิรา')+'</button><button type="button" class="dungeon-merchant" hidden>'+(getLang()==='en'?'🧳 Trade with the underworld merchant':'🧳 คุยพ่อค้านรก · ซื้อขาย')+'</button></div></div>';
/** Reaching the gate enters the next land by itself; the latch needs a step away before it can fire again. */
export function dungeonExitArrival(g,latched,{cut=0,destroyed=false}={}) {
  const s=dungeonStatus(g),at=!!(s?.ready&&dungeonAtExit(g));
  if(!at)return {latched:false,enter:false};
  const idle=!latched&&!destroyed&&cut<=0&&!g.battle&&!g.pendingRecovery&&!s.pending;
  return {latched:latched||idle,enter:idle};
}
/** P5: the route start (the frontier-post side) is an exit like the far gate: walking back onto it returns to the post, no button.
 *  Same latch as the gate — arriving at the start (the route always begins there) does not bounce out; step away first. */
export const DUNGEON_START_REACH=.026;
export function dungeonAtStart(g) {
  const s=dungeonStatus(g),p=activePosition(g);
  if(!s||!p)return false;
  const a=dungeonPoint(0,s.route.id);
  return Math.hypot(p[0]-a[0],p[1]-a[1])<=DUNGEON_START_REACH;
}
export function dungeonStartDeparture(g,latched,{cut=0,destroyed=false}={}) {
  const s=dungeonStatus(g);
  const r=exitStep({at:!!(s&&dungeonAtStart(g)),latched,blocked:destroyed||cut>0||!!g.battle||!!g.pendingRecovery||!!s?.pending});
  return {latched:r.latched,leave:r.fire};
}
/** Ground arrow at the route start (dir = backwards along the road). FB12-MP2 (owner 25 Dec, t13-t15): half size on the border roads only. */
export const ROUTE_ARROW_SIZE=.5;
function drawStartMarker(ctx,routeId,screen,reach,w,cam,t,reduced){
  const {corridor}=geometry(routeId),a=corridor[0],b=corridor[1],p=screen(a);
  // FB12B-X4: a redrawn map says where its arrow lies and which way it points (into its own gate); otherwise it follows the road backwards
  const mark=viewLayout(routeId).startArrow,tip=mark&&screen(mark.tip),tail=mark&&screen(mark.tail);
  const dir=mark?[tip[0]-tail[0],tip[1]-tail[1]]:[a[0]-b[0],a[1]-b[1]];
  drawExitMarker(ctx,p[0],p[1],{rx:reach*w.w*cam.scale,ry:reach*w.h*cam.scale,dir,tip,u:Math.min(w.w,w.h)*cam.scale,t,alpha:.9,reduced,size:ROUTE_ARROW_SIZE});
}
/** Mount inside a dialog/panel. All city player coordinates remain untouched. */
/** Two route camera distances, expressed relative to the cinematic base camera. */
export const BORDER_ZOOM=Object.freeze([2.2,2.52].map(scale=>scale/FRONTIER_CINEMATIC.scale));
export function travelPortrait(actor){
  if(actor?.guestGuide)return actor.profileArt||'img/zone-boss-guide-v2.webp';
  const key=actor?'crew-nira':'hero-yama';
  return artUrl(key+'-profile')||artUrl(key);
}
export function travelTeamHud(g){
  return `<aside class="team-hud travel-team">${teamHudHtml(g,travelPortrait,{travel:true})}</aside>`;
}

function mountWildernessView(container,g,{onFirstFrame,onEncounter=()=>{},onArrival=()=>{},onLeave=()=>{},onMenu=()=>{},onChallenge=()=>{},onRest=null,onBoatman=()=>{},onColosseum=()=>{},onMerchant=()=>{},onGuide=()=>{},onHud=()=>{},isPaused=()=>false}={}) {
  if(!dungeonStatus(g)) throw new Error('An unlocked active dungeon route is required');
  const routeId=dungeonStatus(g).route.id,points=dungeonCheckpointProgress(routeId),routeLayout=viewLayout(routeId);
  const point=v=>dungeonPoint(v,routeId);
  const root=document.createElement('section'); root.className='dungeon-view';
  root.innerHTML=dungeonShell(tr('road.guide'));
  container.append(root);
  // A repainted route opts into the shared B12 zoom/HUD/flow implementation.
  const enhanced=!!routeLayout.ambient.flowUrl||!!routeLayout.scenery;
  if(enhanced){
    root.classList.add('b12-fx');
    root.querySelector('.dungeon-stage').insertAdjacentHTML('beforeend',`<div class="dungeon-zoom town-camera-controls"><button type="button" data-zoom="less" aria-label="${t('hud2.out')}">−</button><button type="button" data-zoom="more" aria-label="${t('hud2.in')}">+</button></div>
    <nav class="dungeon-hud-left hud-bottom-left" aria-label="${t('hud.heroName')}">
      <button type="button" class="hud-avatar" data-hud="profile" aria-label="${t('hud.heroName')}">${travelHeroHtml(g,travelPortrait())}</button>
      <button type="button" class="hud-icon-btn hud-icon-btn--lg" data-hud="manual" aria-label="${t('room.hud.book')}"><img src="img/ui/icon-book.webp?v=dr1b1-icons" alt=""></button>
      <button type="button" class="hud-icon-btn hud-icon-btn--lg" data-hud="bag" aria-label="${t('hud.bag')}"><img src="img/ui/icon-bag.webp?v=dr1b1-icons" alt=""></button>
    </nav>${travelTeamHud(g)}
    <div class="dungeon-hud-right">
      <button type="button" class="hud-icon-btn" data-hud="pause" aria-label="${t('hud.pause')}"><img src="img/ui/icon-pause.webp?v=dr1b1-icons" alt=""></button>
      <button type="button" class="hud-icon-btn" data-hud="settings" aria-label="${t('pause.settings')}"><img src="img/ui/icon-setting2.webp?v=dr1b1-icons" alt=""></button>
    </div>`);
  }
  const canvas=root.querySelector('.dungeon-stage > canvas'),mini=root.querySelector('.dungeon-minimap');
  let layers=null,singleCtx=null;
  const mc=mini.getContext('2d'),info=root.querySelector('.dungeon-status'),loading=root.querySelector('.dungeon-load');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const treeImages={};
  // Dedicated route palette (FB3-T9: the old legacy-art fallback is gone - no route has loose `trees` any more, and its two pictures are deleted).
  if(routeRow(routeId).ambient.trees.length)for(const [kind,file] of Object.entries(routeRow(routeId).ambient.treeArt||{})){
    const image=treeImages[kind]=new Image();image.frontierAnchor=routeRow(routeId).ambient.treeAnchors?.[kind];
    image.onerror=()=>{image.onerror=null;image.frontierAnchor=undefined;};image.src=file;
  }
  const nav=dungeonNavigation(routeId);
  const miniMask=document.createElement('canvas');miniMask.width=nav.cols;miniMask.height=nav.rows;
  let maskEpoch=-1;
  const paintMask=()=>{   // T1c: painted again when a GPU loss blanked it (gpuLossEpoch changes)
   const maskCtx=miniMask.getContext('2d');maskCtx.clearRect(0,0,miniMask.width,miniMask.height);maskCtx.fillStyle='#ffd27a88';
   for(let y=0;y<nav.rows;y++){
     const row=nav.cells.subarray(y*nav.cols,(y+1)*nav.cols);
     for(let x=row.indexOf(1);x>=0;){
       const gap=row.indexOf(0,x);
       maskCtx.fillRect(x,y,(gap<0?nav.cols:gap)-x,1);
       if(gap<0)break;
       x=row.indexOf(1,gap);
     }
   }
   maskEpoch=gpuLossEpoch();
  };paintMask();
  let image=new Image(),backgroundSrc=null;
  const backgrounds=new Map();
  let destroyed=false,frame=0,last=0,target=null,position=null,follower=null,trail=[],guidePosition=null,enemyTime=Number.isFinite(g.zoneTravel.active.roamTime)?g.zoneTravel.active.roamTime:0,encounterDispatch=false,width=800,height=460,dpr=1,face=1,direction='up',walkDistance=0,moving=false,wasMoving=false,dirty=false,cam={x:0,y:0,scale:1},saveClock=0,fxTime=0;
  let encounterCooldown=g.dungeonChaseCooldown?CHASE.cooldownMs:0;g.dungeonChaseCooldown=false;
  const niraMotion={face:1,moving:false,distance:0},guideMotion={face:1,moving:false,distance:0};
  let joystick=null,pointerStart=null,pinching=false;
  if((routeId==='th:asia'||routeId==='asia:west') && weatherEnabled())warmSunShafts();
  const flow=routeLayout.ambient.flowUrl?createRouteFlow(routeLayout.ambient.flowUrl):null;
  let scenery=null,sceneryFailed=false;
  const masks=routeLayout.actorMasks?.();
  const profile=(routeId!=='asia:west'||masks)&&routeLightProfile(routeId,globalThis.location?.search,masks);
  const lighting=profile?routeLighting(routeId,profile,point(0),DUNGEON_START_REACH):null;
  const silhouette=routeLayout.heroCover?heroSilhouette(routeLayout):masks?.silhouette;
  // Static terrain from scripts/bake-route-minimaps.py. Loading the small
  // raster never blocks the road. Rebuild incrementally if it is unavailable.
  const preview=routeLayout.scenery ? new Image() : null;
  if(preview)preview.src='img/frontier-route/mini-'+routeId.replace(':','-')+'.webp';
  const miniGround=document.createElement('canvas');miniGround.width=180;miniGround.height=110;
  let miniSource=null,miniEpoch=-1,miniTile=0;
  const keys=new Set(),handlers=[];
  const listen=(node,name,fn,options)=>{node.addEventListener(name,fn,options);handlers.push(()=>node.removeEventListener(name,fn,options));};
  const zoomLevels=BORDER_ZOOM;
  const zoom=enhanced?bindMapZoom({less:root.querySelector('[data-zoom="less"]'),more:root.querySelector('[data-zoom="more"]'),overview:null,surface:canvas,levels:zoomLevels,level:0,gestures:true,onGestureEnd:()=>{pinching=false;},onGesture:()=>{pinching=true;pointerStart=null;joystick=null;target=null;keys.clear();}}):null;
  if(enhanced)root.querySelectorAll('[data-hud]').forEach(button=>listen(button,'click',()=>{target=null;keys.clear();pointerStart=null;joystick=null;save();onHud(button.dataset.hud);}));
  const limit=()=>{const s=dungeonStatus(g);return s?.ready||s?.checkpoint>=points.length?1:points[s?.checkpoint||0]-DUNGEON_GATE_GAP;};
  const saved=g.zoneTravel.active.position;
  position=dungeonSnap(saved?[saved.x,saved.y]:point(0),routeId,limit());
  const weatherProgress=routeLayout.weatherProgress??nav.progress;
  let trailProgress=weatherProgress(position);
  // Q4-1: remount (after a battle, a menu, a reload) must not stack Nira on Yama; she stands at her normal walking gap.
  follower=dungeonFollowerRest(position,routeId,limit());trail=[];
  guidePosition=g.zoneTravel.active.guidePosition?[g.zoneTravel.active.guidePosition.x,g.zoneTravel.active.guidePosition.y]:[position[0]+.04,position[1]+.014];
  if(Math.hypot(guidePosition[0]-position[0],guidePosition[1]-position[1])>.12)guidePosition=[position[0]-.025,position[1]+.012];
  guidePosition=dungeonGuideRest(position,follower,guidePosition,routeId,limit());
  const remember=()=>{
    if(!g.zoneTravel.active)return;
    g.zoneTravel.active.position={x:position[0],y:position[1]};g.zoneTravel.active.roamTime=enemyTime;
    if(bossGuideFollowing(g)&&guidePosition)g.zoneTravel.active.guidePosition={x:guidePosition[0],y:guidePosition[1]};
  };
  const save=()=>{remember();if(dirty){g.save?.();dirty=false;}};
  remember();
  let exitLatch=!!(dungeonStatus(g)?.ready&&dungeonAtExit(g));// standing at the gate on mount (reload / failed arrival) must step away first
  let startLatch=true;// the route begins on the start arrow: no bounce back to the post until Yama steps away and returns
  const syncBackground=status=>{
    if(routeLayout.scenery&&!sceneryFailed)return;
    const src=dungeonBackground(g.zone,status.route.id,status.checkpoint);
    if(src===backgroundSrc)return;
    backgroundSrc=src;loading.hidden=false;loading.textContent=tr('road.load');
    if(!backgrounds.has(src)){
      const scene=new Image();backgrounds.set(src,scene);
      scene.onload=()=>{if(!destroyed&&image===scene)loading.hidden=true;};
      let fallback=false;
      scene.onerror=()=>{
        if(destroyed)return;
        if(!fallback){fallback=true;scene.src=themeBackground(g.zone,'frontier');}
        else if(image===scene)loading.textContent=tr('road.failed');
      };
      scene.src=src;
    }
    image=backgrounds.get(src);
    if(image.complete&&image.naturalWidth)loading.hidden=true;
  };
  if(routeLayout.scenery){
    loading.hidden=false;
    loading.textContent=tr('road.load');
    loadRouteScenery(routeLayout.scenery).then(result=>{
      if(!destroyed){scenery=result;if(!onFirstFrame)loading.hidden=true;}
    }).catch(()=>{
      onFirstFrame?.();
      if(!destroyed){sceneryFailed=true;syncBackground(dungeonStatus(g));}
    });
  }else{
    syncBackground(dungeonStatus(g));
    onFirstFrame?.();onFirstFrame=null;
  }
  let firstPaint;
  let density=mapFrameDpr(canvas,last);
  const resize=()=>{
    const rect=canvas.parentElement.getBoundingClientRect();
    const w=Math.max(320,rect.width),h=Math.max(260,rect.height);
    if(w!==width || h!==height || density!==dpr)firstPaint=null;
    width=w;height=h;
    dpr=density;
    // At CSS density masks already isolate their own actors. Use the
    // single-surface renderer to avoid creating a DOM layer for every tree.
    layers=syncFrontierLayers(canvas,dpr,layers,window.devicePixelRatio>1 && getGraphicsMode()!=='performance');
    if(layers){
      if(canvas.width!==1)canvas.width=1;
      if(canvas.height!==1)canvas.height=1;
    }else{
      const bw=Math.round(width*dpr),bh=Math.round(height*dpr);
      if(canvas.width!==bw)canvas.width=bw;
      if(canvas.height!==bh)canvas.height=bh;
      singleCtx??=canvas.getContext('2d');
      singleCtx.setTransform(dpr,0,0,dpr,0,0);
      singleCtx.weatherWidth=width;singleCtx.weatherHeight=height;
    }
    if(mini.width!==180)mini.width=180;
    if(mini.height!==110)mini.height=110;
  };
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
  observer?.observe(canvas.parentElement);listen(window,'resize',resize);resize();
  cam=frontierCameraTarget(width,height,position,false,zoom?zoomLevels[zoom.level]:1);
  const world=()=>FRONTIER_WORLD;
  let settledScale=true;
  function camera(dt) {
    const base=frontierCameraTarget(width,height,position,false,zoom?zoomLevels[zoom.level]:1);
    const f=reduced.matches?1:1-Math.exp(-dt/FRONTIER_CINEMATIC.smoothingMs);cam.x+=(base.x-cam.x)*f;cam.y+=(base.y-cam.y)*f;cam.scale+=(base.scale-cam.scale)*f;
    settledScale=Math.abs(base.scale-cam.scale)<.001;
    if(settledScale)cam.scale=base.scale;
    trailProgress+=(weatherProgress(position)-trailProgress)*f;
  }
  const screenPoint=p=>{const w=world();return [cam.x+p[0]*w.w*cam.scale,cam.y+p[1]*w.h*cam.scale];};
  // The cave talk button exists only while the boss is really drawn there (no invisible hit spot).
  // T3/2 (G3): the hell merchant waits in front of the cave; he is there only when the town's merchant is (same rule as the town: captives freed, merchant arrived)
  const merchantSpot=routeMerchant(routeId),merchantButton=root.querySelector('.dungeon-merchant');
  const merchantShown=()=>!!merchantSpot&&!!g.zoneCaptivesFree?.()&&!!g.merchantAvailable?.();
  const merchantNear=p=>!!merchantSpot&&Math.hypot(p[0]-merchantSpot[0],p[1]-merchantSpot[1])<=(routeLayout.merchantHouse?.reach??.075);
  const cave0=routeBossCave(routeId),captainCave=routeCaptainCave(routeId);
  const camp=routeLayout.challengeCamp,pavilion=routeLayout.restPavilion,boatman=routeLayout.boatman;
  if(routeLayout.merchantHouse&&merchantButton)merchantButton.textContent=tr('road.house');
  const colosseum=routeLayout.colosseum;
  const actions=boatman||colosseum?root.querySelector('.dungeon-actions'):null;
  if(colosseum)actions?.insertAdjacentHTML('beforeend','<button type="button" class="dungeon-colosseum" hidden>'+(getLang()==='en'?'Enter Lucifer’s Colosseum':'เข้าโคลอสเซียมของลูซิเฟอร์')+'</button>');
  const colosseumButton=colosseum?actions?.querySelector('.dungeon-colosseum'):null;
  const colosseumNear=()=>colosseum&&!g.battle&&!g.pendingRecovery&&!dungeonStatus(g)?.pending&&
    Math.hypot(position[0]-colosseum.position[0],position[1]-colosseum.position[1])<=colosseum.reach;
  if(colosseumButton)listen(colosseumButton,'click',()=>{
    if(!colosseumNear())return;
    target=null;keys.clear();pointerStart=null;joystick=null;save();onColosseum();
  });
  if(boatman)actions?.insertAdjacentHTML('beforeend','<button type="button" class="dungeon-boatman" hidden>'+(getLang()==='en'?'Talk to the boatman':'คุยกับลุงพายเรือ')+'</button>');
  const boatmanButton=boatman?actions?.querySelector('.dungeon-boatman'):null;
  const boatmanNear=()=>boatman&&!g.battle&&!g.pendingRecovery&&!dungeonStatus(g)?.pending&&
    Math.hypot(position[0]-boatman.position[0],position[1]-boatman.position[1])<=boatman.reach;
  if(boatmanButton)listen(boatmanButton,'click',()=>{
    if(!boatmanNear())return;
    target=null;keys.clear();pointerStart=null;joystick=null;save();onBoatman();
  });
  const challengeButton=root.querySelector('.dungeon-challenge');
  const restButton=root.querySelector('.dungeon-rest');
  const challengeStandeeShown=()=>!!(camp||captainCave||cave0)&&(!!(camp||captainCave)||!bossGuideWaiting(g))&&!g.bossJustice?.active&&!!g.challengeUnlocked?.();
  if(camp)challengeButton.textContent=(camp.label==='คุยกับวาลริก · ท้าประลอง'&&getLang()==='en'?'Talk to Valdric · Challenge':tx(camp.label))||tr('road.challenge');
  let resting=false,goingToRest=false;
  const seated={};
  if(pavilion){
    const poses=pavilionPoses(g);
    for(const [kind,src] of [['yama',(g.outfit||g.zone)==='th'?'img/hero-yama-sit.webp':poses.yama[0]],['nira',poses.nira[0]]]){
      const image=seated[kind]=new Image();image.src=src;
    }
  }
  const canRest=()=>pavilion&&!g.battle&&!g.pendingRecovery&&!dungeonStatus(g)?.pending&&
    Math.hypot(position[0]-pavilion.position[0],position[1]-pavilion.position[1])<=pavilion.reach;
  function update(dt) {
    const status=dungeonStatus(g);if(!status)return;
    syncBackground(status);
    if(isPaused()||(routeLayout.scenery&&!scenery&&!sceneryFailed))return;
    if(!reduced.matches)enemyTime+=dt*BORDER_SPEED_RATIO;
    const old=[...position],oldFollower=[...follower],oldGuide=[...guidePosition];
    // Q4-3: which way Yama is pushing (held key / drag / next waypoint of a tapped route) — an enemy only starts a fight when she walks toward it.
    let step;
    const heading=(()=>{
      if(g.battle||g.pendingRecovery||status.pending)return null;
      if(keys.size||joystick)return [joystick?.[0]??((keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)),joystick?.[1]??((keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0))];
      return target?.length?[target[0][0]-position[0],target[0][1]-position[1]]:null;
    })();
    if(g.battle||g.pendingRecovery||status.pending){target=null;keys.clear();joystick=null;pointerStart=null;}
    else if(heading){
      const steering=keys.size||joystick;
      if(steering)target=null;
      step=dungeonWalkStep(position,steering?heading:null,target,dt,routeId,limit());
      position=step.position;
      walkDistance+=step.distance;
    }
    moving=Math.hypot(position[0]-old[0],position[1]-old[1])>1e-7;
    if(moving){
      const dx=position[0]-old[0],dy=position[1]-old[1];if(Math.abs(dx)>.00001)face=dx<0?-1:1;
      direction=Math.abs(dy)>Math.abs(dx*roadAspect)?(dy<0?'up':'down'):(face<0?'left':'right');
      dirty=true;remember();
      trail.push([...old]);
      // Keep a distance of history, independent of frame rate or pauses.
      let length=0,at=position;
      for(let i=trail.length-1;i>=0;i--){length+=Math.hypot(at[0]-trail[i][0],at[1]-trail[i][1]);at=trail[i];if(length>.12){trail.splice(0,i);break;}}
    }
    const follow=(from,{gap,speed})=>dungeonFollowStep(from,trail,position,gap,dt*speed,routeId,limit());
    if(resting&&(heading||!canRest()))resting=false;
    if(goingToRest&&(keys.size||joystick||g.battle||g.pendingRecovery||status.pending)){
      goingToRest=false;target=null;
    }
    if(goingToRest&&!target?.length){
      goingToRest=false;
      if(Math.hypot(position[0]-pavilion.position[0],position[1]-pavilion.position[1])<.002){
        resting=true;follower=[...pavilion.companion];trail.length=0;save();
        if(onRest){
          queueMicrotask(()=>{if(!destroyed)onRest();});
          return;
        }
      }
    }
    if(!resting&&trail.length)follower=follow(follower,BORDER_FOLLOWERS.nira);
    if(bossGuideFollowing(g)&&trail.length)guidePosition=follow(guidePosition,BORDER_FOLLOWERS.guide);
    for(const [motion,from,to] of [[niraMotion,oldFollower,follower],[guideMotion,oldGuide,guidePosition]]){
      const dx=to[0]-from[0],dy=to[1]-from[1];motion.moving=Math.hypot(dx,dy)>1e-7;
      if(Math.abs(dx)>1e-7)motion.face=dx<0?-1:1;
      if(motion.moving)motion.direction=Math.abs(dy)>Math.abs(dx*roadAspect)?(dy<0?'up':'down'):(motion.face<0?'left':'right');
      motion.distance+=roadLength(dx,dy)*world().h;
    }
    if(wasMoving&&!moving)save();wasMoving=moving;
    saveClock+=dt;if(dirty&&saveClock>2500){save();saveClock=0;}
    encounterCooldown=Math.max(0,encounterCooldown-dt);
    const nearby=encounterCooldown?null:dungeonAutoEncounter(g,position,enemyTime,{from:old,heading,gateTarget:step?.gateTarget,bank:step?.bank});   // Q4-3: only when Yama walked toward an enemy
    if(!encounterDispatch&&nearby){
      encounterDispatch=true;target=null;keys.clear();save();queueMicrotask(()=>{if(!destroyed)onEncounter(nearby.patrol?{patrol:nearby.patrol}:{...status.route.checkpoints[nearby.checkpoint],checkpoint:nearby.checkpoint});});
    }
    if(boatmanButton)boatmanButton.hidden=!boatmanNear();
    if(colosseumButton)colosseumButton.hidden=!colosseumNear();
    challengeButton.hidden=!challengeStandeeShown()||!g.challengeCanTalk?.();
    if(restButton){
      restButton.hidden=!canRest()||goingToRest;
      const label=resting?tr('road.stand'):tr('road.rest');
      if(restButton.textContent!==label)restButton.textContent=label;
    }
    if(merchantButton)merchantButton.hidden=!merchantShown()||!merchantNear(position);
    root.querySelector('.dungeon-guide').hidden=!bossGuideWaiting(g)||(cave0?Math.hypot(position[0]-point(points[cave0.checkpoint])[0],position[1]-point(points[cave0.checkpoint])[1])>.09:!dungeonCanTalkGuide(g,position));
    // O1: reaching the gate enters the land by itself (no button). Same reach the button used to need.
    const arrival=dungeonExitArrival(g,exitLatch,{destroyed});exitLatch=arrival.latched;
    if(arrival.enter){target=null;keys.clear();save();queueMicrotask(()=>{if(!destroyed)onArrival(status.route.to);});}
    // P5: walking back onto the route start returns to the frontier post (the old ← button is gone).
    const back=dungeonStartDeparture(g,startLatch,{destroyed:destroyed||arrival.enter||encounterDispatch});startLatch=back.latched;
    if(back.leave){target=null;keys.clear();save();queueMicrotask(()=>{if(!destroyed)onLeave();});}
    const text=status.ready?tr('road.clear'):tr('road.score',{n:status.defeated.length,kills:(g.zoneTravel.active.patrolDefeated||[]).length,total:dungeonPatrols(routeId).length});
    if(info.textContent!==text)info.textContent=text;
  }
  // The first full-size draw can synchronously upload several WebP layers.
  // Compose that one frame in order under the loading cover, with the camera
  // frozen. Subsequent frames take the same path without yielding.
  function* render(t, opening=false) {
    const w=world(),mapRect={x:cam.x,y:cam.y,w:w.w*cam.scale,h:w.h*cam.scale},viewport={width,height},epoch=gpuLossEpoch();
    const source=scenery||(image.complete&&image.naturalWidth?image:null);
    const paintGround=(ctx,bounds,size,density)=>{
      if(scenery)drawRouteTerrain(ctx,scenery.terrain,bounds,size,density,settledScale);
      else if(source)ctx.drawImage(source,bounds.x,bounds.y,bounds.w,bounds.h);
    };
    let ctx=singleCtx;
    if(layers){
      layers.begin(width,height,dpr);
      layers.ground(mapRect,source,paintGround);
      ctx=layers.base();
    }else{
      ctx.clearRect(0,0,width,height);
      ctx.imageSmoothingEnabled=true;
      ctx.imageSmoothingQuality=getGraphicsMode()==='performance'?'low':'high';
      paintGround(ctx,mapRect,viewport,dpr);
      ctx.imageSmoothingQuality='low';
    }
    if(opening)yield;
    const light=scenery&&lighting;
    flow?.draw(ctx,{time:t,reduced:reduced.matches,paused:isPaused(),x:cam.x,y:cam.y,w:w.w*cam.scale,h:w.h*cam.scale,width,height});
    if(isWildernessRoute(routeId))drawFrontierAmbient(ctx,{time:t,reduced:reduced.matches,x:cam.x,y:cam.y,w:w.w*cam.scale,h:w.h*cam.scale,...routeLayout.ambient,routeLight:!!light,routeId,trailProgress,trees:[],part:'base'});
    const weights=frontierWeatherWeights(trailProgress);
    const snowStrength=routeId==='asia:west'?weights[1]:routeId==='west:cyberhell'?weights[0]:0;
    if(snowStrength&&weatherEnabled()){
      const floor=(x,y)=>nav.walkable([x/w.w,y/w.h]);
      const snow=updateSnowTracks(root,[{id:'you',x:position[0]*w.w,y:position[1]*w.h},{id:'nira',x:follower[0]*w.w,y:follower[1]*w.h}],t,{active:!reduced.matches,paused:isPaused(),validAt:floor});
      ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(cam.scale,cam.scale);
      drawSnowGround(ctx,w.w,w.h,{validAt:routeLayout.snowFloor??floor,strength:.3*snowStrength});
      if(!reduced.matches)drawSnowTracks(ctx,snow,snowStrength);
      ctx.restore();
    }else updateSnowTracks(root,[],t,{active:false});
    const status=dungeonStatus(g);if(!status)return;
    light?.entry(ctx,cam,viewport);
    drawStartMarker(ctx,routeId,screenPoint,DUNGEON_START_REACH,w,cam,t,reduced.matches);
    // The painted road already communicates forest/waterfall/gorge/cave. Keep
    // the playfield clear of geographic captions and use the footer/minimap for progress.
    const hero=position,nira=follower;
    const actors=[{p:hero,kind:'yama'},{p:nira,kind:'nira'},...routeRow(routeId).ambient.trees.map(tree=>({p:[tree.x,tree.y],kind:'tree',tree}))];
    if(!scenery&&!routeLayout.scenery){
      for(const foreground of ROUTE_FOREGROUND[routeId]||[])actors.push({p:[0,foreground.depth],kind:'foreground',foreground,isForeground:true});
    }
    const nextEnemies=new Map(dungeonEnemyPositions(g,enemyTime+100).map(e=>[e.id,e]));
    for(const enemy of dungeonEnemyPositions(g,enemyTime))actors.push({p:enemy.position,kind:'enemy',enemy});
    if(bossGuideWaiting(g)){actors.push({p:dungeonGuideAnchor(g),kind:'guide'});}
    if(challengeStandeeShown()&&(camp||!BREACH_ART.caveInterior[g.zone])){actors.push({p:camp?.position||captainCave?.position||dungeonGuideAnchor(g),kind:'challenge'});}
    if(merchantShown())actors.push({p:merchantSpot,kind:'merchant'});
    if(bossGuideFollowing(g))actors.push({p:guidePosition,kind:'guide',following:true});
    let looks=null,heroLook=0;   // FB10: while somebody talks everybody looks at them
    const guideId=bossGuideFollowing(g)&&{asia:'musashi',west:'home67'}[g.zone]||'yomathat',guideThere=bossGuideWaiting(g)||bossGuideFollowing(g);
    const staged=talkStage('road');   // FB9-T4: display only - the speakers the road does not already draw, beside Yama
    if(staged){
      const already=id=>id==='nira'||(id===guideId&&guideThere)||(challengeStandeeShown()&&['tanthasura','akura','valdric','trojan'].includes(id))||(id==='merchant'&&merchantShown())||(id==='boatman'&&!!boatman);
      const added=roadPeople(staged,id=>figureFor(id,{zone:g.zone,soulArt:staged.soulArt}),already);
      const unit=frontierActorHeight('yama',cam.scale,routeId),away=p=>(screenPoint(p)[0]-screenPoint(hero)[0])/unit;
      looks=roadLooks(staged,added,{nira:away(nira),...(guideThere&&{[guideId]:away(bossGuideWaiting(g)?dungeonGuideAnchor(g):guidePosition)})});
      heroLook=looks.get('yama')==='L'?-1:1;
      for(const person of added)person.face=looks.get(person.id);
      for(const person of added)actors.push({p:[hero[0],hero[1]+person.dy*.001],kind:'talk',person,speaking:staged.speaker===person.id,veiled:person.id==='phantom404'&&!!staged.veiled});
    }
    const animationTime=reduced.matches?0:t;
    light?.begin(cam,viewport,hero,actors.filter(a=>a.kind!=='talk'),animationTime);
    const pan=layers?STILL_PAN:0;
    if(scenery){
      // FPS53: the layered renderer also paints the scenery just outside the view, so a pan only moves its raster.
      const wideMap={...mapRect,x:mapRect.x+pan,y:mapRect.y+pan},wide={width:width+2*pan,height:height+2*pan};
      for(const piece of visibleScenery(scenery,actors,wideMap,wide)){
        actors.push({p:[0,piece.depth],kind:'scenery',piece,isForeground:true});
      }
    }
    // Tree rasters are keyed by pixel size. While the camera interpolates
    // between zoom levels, draw the art directly and reuse the settled cache
    // as soon as the destination scale is reached.
    const sceneryFx={time:t,reduced:reduced.matches||!settledScale};
    const paintActor=(ctx,a)=>{
      if(a.kind==='scenery'){
        if(!pan){drawSceneryPiece(ctx,a.piece,mapRect,viewport,hero,sceneryFx);return;}
        ctx.translate(-pan,-pan);
        drawSceneryPiece(ctx,a.piece,{...mapRect,x:mapRect.x+pan,y:mapRect.y+pan},{width:width+2*pan,height:height+2*pan},hero,sceneryFx);
        ctx.translate(pan,pan);return;
      }
      if(a.kind==='foreground'){drawRouteForeground(ctx,image,a.foreground,mapRect);return;}
      const p=screenPoint(a.p);
      if(a.kind==='talk'){
        const unit=frontierActorHeight('yama',cam.scale,routeId),{fig,dx,dy,face}=a.person;
        drawFigure(ctx,fig,p[0]+dx*unit,p[1]+dy*unit,unit*.95,{t:reduced.matches?0:t,speaking:a.speaking,face,breathe:!reduced.matches,veiled:a.veiled});
        return;
      }
      if(a.kind==='tree'){
        const im=treeImages[a.tree.kind];
        drawFrontierTree(ctx,a.tree,{x:p[0],y:p[1],height:w.h*cam.scale,image:im,anchor:im?.frontierAnchor});
        return;
      }
      const h=frontierActorHeight(a.kind,cam.scale,routeId);
      if(!a.overlay&&light)light.shadow(ctx,cam,a.p,h,a.kind==='yama');
      else if(!a.overlay){
        ctx.fillStyle='rgba(10,8,14,.28)';ctx.beginPath();ctx.ellipse(p[0],p[1]-h*.025,h*.22,h*.065,0,0,Math.PI*2);ctx.fill();
      }
      if(a.kind==='guide'){
        const key=a.following&&g.zone==='asia'?'char-musashi-asia':a.following&&g.zone==='west'?'char-home67':'zone-boss';
        const walking=!!a.following&&guideMotion.moving;
        if(walking&&!reduced.matches&&drawVerticalWalk(ctx,key,p[0],p[1],h*1.15,guideMotion.distance,guideMotion.direction,g.zone))return;
        drawStandee(ctx,key,p[0],p[1],h*1.15,animationTime,'👑',standSign(!walking&&(a.following||g.zone==='th')&&looks?.get(guideId),'R',a.following?guideMotion.face:face),walking,g.zone);
        return;
      }
      if(a.kind==='merchant'){drawStandee(ctx,MERCHANT.img,p[0],p[1],h*1.15,animationTime,MERCHANT.glyph,-1,false,g.zone);return;}
      if(a.kind==='challenge'){drawStandee(ctx,g.zone==='th'?'boss-frontier-th':'boss-frontier',p[0],p[1],h*1.15,animationTime,'👹',-1,false,g.zone);return;}
      if(a.kind==='enemy'){
        const foe=MOB.kinds[a.enemy.kindIdx]||MOB,boss=a.enemy.boss;
        const next=nextEnemies.get(a.enemy.id),dx=next?next.position[0]-a.p[0]:0,dy=next?next.position[1]-a.p[1]:0,facing=dx<0?-1:1;
        const strolling=!boss&&Math.hypot(dx,dy)>1e-6;
        if(strolling&&drawDungeonEnemyWalk(ctx,foe.img,p[0],p[1],h,animationTime,dx*w.w,dy*w.h,reduced.matches))return;
        ctx.save();if(!reduced.matches&&!boss)ctx.translate(0,Math.sin(animationTime/180)*h*.012);
        drawStandee(ctx,boss?'zone-boss':foe.img,p[0],p[1],boss?h*1.75:h,animationTime,'👹',facing,false,g.zone);ctx.restore();return;
      }
      const sit=resting&&seated[a.kind];
      if(sit?.complete&&sit.naturalWidth){
        const sitH=h*.74,sitW=sitH*sit.naturalWidth/sit.naturalHeight;
        ctx.drawImage(sit,p[0]-sitW/2,p[1]-sitH,sitW,sitH);return;
      }
      if(a.kind==='nira') {if(niraMotion.moving&&!reduced.matches&&drawCrewWalk(ctx,'crew-nira',p[0],p[1],h,niraMotion.distance,niraMotion.face,niraMotion.direction))return;drawStandee(ctx,'crew-nira',p[0],p[1],h,animationTime,'📋',standSign(looks?.get('nira'),'R',niraMotion.face),false,g.zone);return;}
      if(!reduced.matches&&drawHeroWalk(ctx,p[0],p[1],h,moving?walkDistance:0,heroLook||face,heroLook?(heroLook<0?'left':'right'):direction,moving,enhanced?t:undefined,!a.overlay))return;
      drawStandee(ctx,'hero-yama',p[0],p[1],h,animationTime,'👑',heroLook||face,false,g.zone,!a.overlay);
    };
    const paintDepthItem=(ctx,a)=>{
      if(!a.overlay)return paintActor(ctx,a);
      ctx.save();
      ctx.globalAlpha=a.overlay;
      // A narrow dark rim keeps the dark robe legible over carved stone.
      ctx.shadowColor='#121125';
      ctx.shadowBlur=2*dpr;
      paintActor(ctx,a);
      ctx.restore();
    };
    actors.sort((a,b)=>compareSceneryDepth(a.p[1],b.p[1],a.isForeground,b.isForeground));
    const overlay=scenery&&silhouette?.(hero,t);
    if(overlay)actors.push({p:hero,kind:'yama',overlay});
    // Use the same isolated alpha clipping as the courtyard. No second
    // terrain pass, and the outline stays above all foreground pieces.
    if(masks&&scenery){
      let slot=0;
      for(const a of actors){
        if(a.isForeground||a.kind==='talk'||a.overlay&&!masks.clipOutline)continue;
        const h=frontierActorHeight(a.kind,cam.scale,routeId)*(a.enemy?.boss?1.75:1.15);
        a.clipped=masks.clip(a.p,h,c=>paintDepthItem(c,a),mapRect,!!layers,slot++,viewport,
          a.overlay?'outline':a.kind,scenery,sceneryFx);
      }
    }
    if(layers){
      const screenBounds=(x0,y0,x1,y1,pad=2)=>[
        cam.x+x0*mapRect.w-pad,cam.y+y0*mapRect.h-pad,cam.x+x1*mapRect.w+pad,cam.y+y1*mapRect.h+pad,
      ];
      const items=actors.map(a=>{
        if(a.kind==='scenery'){
          const {x,y,w:pw,h:ph,tree}=a.piece;
          const sways=tree&&!sceneryFx.reduced;
          const variant=sceneryOpacity(a.piece,hero);
          // FPS53: the wind has a new pose every POSE_MS, not every frame; the trees take turns.
          const beat=sways&&Math.floor((t+Math.abs(Math.round((x*7919+y*104729)*1000))%POSE_MS)/POSE_MS);
          return {bounds:screenBounds(x,y,x+pw,y+ph,sways?Math.max(pw*mapRect.w,ph*mapRect.h)*.25:2),
            still:a.piece,live:!!sways,soft:true,variant:sways?variant+':'+beat:variant,paint:ctx=>paintActor(ctx,a)};
        }
        if(a.kind==='foreground'){
          const xs=a.foreground.polygon.map(p=>p[0]),ys=a.foreground.polygon.map(p=>p[1]);
          return {bounds:screenBounds(Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)),
            still:a.foreground,variant:source,paint:ctx=>paintActor(ctx,a)};
        }
        const p=screenPoint(a.p),h=frontierActorHeight(a.kind,cam.scale,routeId);
        if(a.kind==='talk'){
          const unit=frontierActorHeight('yama',cam.scale,routeId);
          return {bounds:frontierSpriteBounds(p[0]+a.person.dx*unit,p[1]+a.person.dy*unit,unit*a.person.fig.unit*1.6),paint:ctx=>paintActor(ctx,a)};
        }
        if(a.kind==='tree'){
          const im=treeImages[a.tree.kind];
          const size=w.h*cam.scale*.052*(a.tree.big?1.4:1);
          const [ax,ay]=im?.frontierAnchor??[.5,1],tw=im?.naturalWidth?size*im.naturalWidth/im.naturalHeight:0;
          const x=p[0]-tw*ax,y=p[1]-size*ay;
          return {bounds:[x-2,y-2,x+tw+2,y+size+2],still:a.tree,variant:im?.naturalWidth,
            paint:ctx=>paintActor(ctx,a)};
        }
        const maxHeight=h*(a.enemy?.boss?1.75:a.kind==='yama'||a.kind==='nira'?1:1.15);
        const bounds=frontierSpriteBounds(...p,maxHeight);
        if(a.clipped)return {bounds,isolated:true,paint:a.clipped};
        return {bounds,paint:ctx=>paintDepthItem(ctx,a)};
      });
      layers.depth(items,mapRect);
    }else{
      ctx.imageSmoothingQuality=getGraphicsMode()==='performance'?'low':'high';
      let painted=0,previousSource;
      if(opening)yield;
      for(const actor of actors){
        if(!actor.isForeground && actor.kind!=='talk' && actor.kind!=='tree'){
          const h=frontierActorHeight(actor.kind,cam.scale,routeId)*(actor.enemy?.boss?1.75:1.15);
          const [l,t,r,b]=frontierSpriteBounds(...screenPoint(actor.p),h);
          if(r<0||b<0||l>width||t>height)continue;
        }
        if(actor.clipped)actor.clipped(ctx);else paintDepthItem(ctx,actor);
        if(opening){
          // Adjacent rail strips reuse a texture. Charge its upload once.
          const source=actor.piece?.image;
          if(!source || source!==previousSource)painted++;
          previousSource=source;
          if(painted>=4){painted=0;yield;}
        }
      }
      ctx.imageSmoothingQuality='low';
    }
    const weather=layers?layers.weather():ctx;
    light?.finish(weather,layers,cam,animationTime);
    if(isWildernessRoute(routeId))drawFrontierAmbient(weather,{time:t,reduced:reduced.matches,x:cam.x,y:cam.y,w:w.w*cam.scale,h:w.h*cam.scale,...routeLayout.ambient,routeLight:!!light,routeId,trailProgress,paused:isPaused(),trees:[],part:'weather'});   // E7: snow / rain / mist over the buildings, trees and people
    drawFrontierWeather(weather,{routeId,trailProgress,time:t,paused:enhanced?isPaused():g.paused,reduced:reduced.matches,x:cam.x,y:cam.y,w:w.w*cam.scale,h:w.h*cam.scale});
    layers?.present();
    mc.clearRect(0,0,180,110);
    if(maskEpoch!==epoch)paintMask();
    if(scenery&&preview?.naturalWidth){
      mc.drawImage(preview,0,0,180,110);
    }else if(source&&(!scenery||!preview||preview.complete)){
      const raster=miniGround.getContext('2d',{willReadFrequently:true});
      if(source!==miniSource||epoch!==miniEpoch){
        raster.clearRect(0,0,180,110);
        miniSource=source;miniEpoch=epoch;miniTile=0;
        if(!scenery)raster.drawImage(image,0,0,180,110);
      }
      if(scenery&&miniTile<scenery.terrain.length){
        const bounds={x:0,y:0,w:180,h:110},size={width:180,height:110};
        drawSceneryPiece(raster,scenery.terrain[miniTile++],bounds,size);
      }
      if(!scenery||miniTile===scenery.terrain.length)mc.drawImage(miniGround,0,0);
    }
    mc.drawImage(miniMask,0,0,180,110);
    mc.fillStyle='#fff';mc.beginPath();mc.arc(hero[0]*180,hero[1]*110,3,0,Math.PI*2);mc.fill();
    points.forEach((v,i)=>{const p=point(v);mc.fillStyle=status.defeated.includes(status.route.checkpoints[i].id)?'#8cffad':'#ff7b71';mc.fillRect(p[0]*180-2,p[1]*110-2,4,4);});
    mc.strokeStyle='#fff9';mc.lineWidth=1;mc.strokeRect((-cam.x)/(w.w*cam.scale)*180,(-cam.y)/(w.h*cam.scale)*110,width/(w.w*cam.scale)*180,height/(w.h*cam.scale)*110);
  }
  // FPS54: a slow frame still walks its whole real time (it was cut at 50 ms, so Yama walked at a third of his speed at 20 fps).
  // Small slices keep walls, the chaser and the companions on the same paths; past WALK_MAX_CATCHUP_MS the tab was asleep.
  const advance=ms=>{do{update(Math.min(50,ms));ms-=50;}while(ms>0&&!destroyed);};
  const tick=t=>{
    if(destroyed)return;
    const dt=last?Math.min(WALK_MAX_CATCHUP_MS,t-last):16;last=t;
    // The loading page is covering an undecoded route. Avoid creating a
    // temporary stack of weather, actor and ground canvases for a blank map.
    if(routeLayout.scenery && !scenery && !sceneryFailed){
      frame=requestAnimationFrame(tick);
      return;
    }
    const nextDpr=mapFrameDpr(canvas,t);
    if(nextDpr!==density){density=nextDpr;resize();}
    if(onFirstFrame && scenery){
      firstPaint??=render(enhanced?fxTime:t,true);
      if(firstPaint.next().done){
        loading.hidden=true;
        onFirstFrame();onFirstFrame=null;firstPaint=null;
      }
    }else{
      advance(dt);if(destroyed)return;
      if(!isPaused()){camera(dt);fxTime+=dt;}
      render(enhanced?fxTime:t).next();
    }
    frame=requestAnimationFrame(tick);
  };
  const pointerPoint=e=>{const r=canvas.getBoundingClientRect(),w=world();return [(e.clientX-r.left-cam.x)/(w.w*cam.scale),(e.clientY-r.top-cam.y)/(w.h*cam.scale)];};
  listen(canvas,'pointerdown',e=>{
    if((routeLayout.scenery&&!scenery&&!sceneryFailed)||g.battle||g.pendingRecovery||dungeonStatus(g)?.pending)return;
    if(pinching)return;
    canvas.focus();canvas.setPointerCapture?.(e.pointerId);
    pointerStart={x:e.clientX,y:e.clientY,id:e.pointerId,dragged:false};
  });
  listen(canvas,'pointermove',e=>{
    if(!pointerStart||e.pointerId!==pointerStart.id)return;
    const dx=e.clientX-pointerStart.x,dy=e.clientY-pointerStart.y;
    if(Math.hypot(dx,dy)>8){pointerStart.dragged=true;target=null;joystick=[dx,dy];}
    else if(pointerStart.dragged)joystick=null;
  });
  listen(canvas,'pointerup',e=>{
    if(pinching){pointerStart=null;joystick=null;return;}
    if(!pointerStart||e.pointerId!==pointerStart.id)return;
    if(!pointerStart.dragged){goingToRest=false;target=dungeonPath(position,pointerPoint(e),routeId,limit());}
    pointerStart=null;joystick=null;
  });
  listen(canvas,'pointercancel',()=>{pointerStart=null;joystick=null;});
  listen(canvas,'keydown',e=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();keys.add(k);}});
  listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));
  listen(window,'blur',()=>{keys.clear();joystick=null;pointerStart=null;target=null;save();});listen(canvas,'blur',()=>{keys.clear();joystick=null;pointerStart=null;target=null;});
  listen(root.querySelector('.dungeon-guide'),'click',()=>{if(!bossGuideWaiting(g))return;target=null;keys.clear();save();onGuide();});
  if(merchantButton)listen(merchantButton,'click',()=>{if(!merchantShown()||!merchantNear(position))return;target=null;keys.clear();save();onMerchant();});
  if(restButton&&pavilion)listen(restButton,'click',()=>{
    if(!canRest())return;
    if(resting){resting=false;canvas.focus();return;}
    const path=dungeonPath(position,pavilion.position,routeId,limit());
    if(!path.length||!dungeonWalkable(pavilion.companion,routeId,limit()))return;
    keys.clear();joystick=null;target=path;goingToRest=true;canvas.focus();
  });
  listen(challengeButton,'click',()=>{if(!g.challengeCanTalk?.())return;target=null;keys.clear();save();onChallenge();});
  listen(root.querySelector('[data-action="menu"]'),'click',()=>{save();onMenu();});
  remember();frame=requestAnimationFrame(tick);canvas.focus();
  return function destroy(){if(destroyed)return;destroyed=true;onFirstFrame?.();zoom?.destroy();flow?.destroy();layers?.destroy();layers=null;save();cancelAnimationFrame(frame);observer?.disconnect();handlers.forEach(fn=>fn());backgrounds.forEach(scene=>{scene.onload=scene.onerror=null;});root.remove();};
}

/** Old active journeys can meet the newly migrated guide without leaving the route. */
export function dungeonGuideAnchor(g){
  const s=dungeonStatus(g);if(!s)return null;
  const cave=routeBossCave(s.route.id);
  const p=dungeonPoint(cave?dungeonCheckpointProgress(s.route.id)[cave.checkpoint]:0,s.route.id);
  const anchor=cave?[p[0]+cave.guide[0],p[1]+cave.guide[1]]:[p[0]+.045,p[1]-.006];
  // The western guide's old position intersects a new plinth. Resolve it
  // once on this preview floor instead of scanning every cell per frame.
  if(s.route.id==='west:cyberhell'&&border34){
    border34.guideAnchor??=dungeonSnap(anchor,s.route.id);
    return [...border34.guideAnchor];
  }
  return dungeonSnap(anchor,s.route.id);
}
export function dungeonCanTalkGuide(g,position=null){
  const anchor=dungeonGuideAnchor(g),p=position||activePosition(g);
  return !!(anchor&&p&&bossGuideWaiting(g)&&!g.battle&&!g.pendingRecovery&&!dungeonStatus(g)?.pending&&Math.hypot(p[0]-anchor[0],p[1]-anchor[1])<=.09);
}

const globalDungeonPoint=dungeonPoint,globalDungeonProjection=dungeonProjection;
function mountLegacyDungeonView(container,g,{onEncounter=()=>{},onArrival=()=>{},onLeave=()=>{},onMenu=()=>{},onGuide=()=>{}}={}) {
  const routeId=dungeonStatus(g)?.route.id;
  const {corridor:DUNGEON_CORRIDOR,lengths,total}=geometry(routeId);
  const DUNGEON_PROGRESS=dungeonCheckpointProgress(routeId);
  const dungeonPoint=v=>globalDungeonPoint(v,routeId);
  const dungeonProjection=(p,max=1)=>globalDungeonProjection(p,max,routeId);
  const DUNGEON_CHECKPOINTS=DUNGEON_PROGRESS.map(v=>dungeonPoint(v));
  const DUNGEON_EXIT=dungeonPoint(1);
  if(!dungeonStatus(g)) throw new Error('An unlocked active dungeon route is required');
  const root=document.createElement('section'); root.className='dungeon-view';
  root.innerHTML=dungeonShell(tr('road.guideKey'));
  container.append(root);
  const canvas=root.querySelector('.dungeon-stage > canvas'),mini=root.querySelector('.dungeon-minimap');
  const ctx=canvas.getContext('2d'),mc=mini.getContext('2d'),info=root.querySelector('.dungeon-status'),loading=root.querySelector('.dungeon-load');
  const guideButton=root.querySelector('.dungeon-guide');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const frontierTree=new Image();frontierTree.src='img/theme-v4/town-tree-th-v1.webp';
  let image=new Image(),backgroundSrc=null;
  const backgrounds=new Map();
  const alertArt=new Image();alertArt.src='img/ui/alert-mark.webp?v=dr1b1-icons';
  let cooldown=g.dungeonChaseCooldown?CHASE.cooldownMs:0,chase=null,chaseCheckpoint=-1,cut=0,cutFired=false,alertAt=-1;g.dungeonChaseCooldown=false;
  let guideDispatched=false;
  let destroyed=false,frame=0,last=0,progress=0,target=null,width=800,height=460,face=1,direction='up',walkDistance=0,moving=false,wasMoving=false,dirty=false,cam={x:0,y:0,scale:1},saveClock=0;
  const keys=new Set(),handlers=[];
  const listen=(node,name,fn,options)=>{node.addEventListener(name,fn,options);handlers.push(()=>node.removeEventListener(name,fn,options));};
  const limit=()=>{const s=dungeonStatus(g);return s?.ready?1:DUNGEON_PROGRESS[s?.checkpoint||0]-.018;};
  const saved=g.zoneTravel.active.position;
  progress=dungeonProjection(saved&&[saved.x,saved.y],limit()).progress;
  const remember=()=>{
    if(!g.zoneTravel.active) return;
    const p=dungeonPoint(progress); g.zoneTravel.active.position={x:p[0],y:p[1]};
  };
  const save=()=>{remember();if(dirty){g.save?.();dirty=false;}};
  remember();
  let exitLatch=!!(dungeonStatus(g)?.ready&&dungeonAtExit(g));// standing at the gate on mount (reload / failed arrival) must step away first
  let startLatch=true;// the route begins on the start arrow: no bounce back to the post until Yama steps away and returns
  const syncBackground=status=>{
    const src=dungeonBackground(g.zone,status.route.id,status.checkpoint);
    if(src===backgroundSrc)return;
    backgroundSrc=src;loading.hidden=false;loading.textContent=tr('road.load');
    if(!backgrounds.has(src)){
      const scene=new Image();backgrounds.set(src,scene);
      scene.onload=()=>{if(!destroyed&&image===scene)loading.hidden=true;};
      let fallback=false;
      scene.onerror=()=>{
        if(destroyed)return;
        if(!fallback){fallback=true;scene.src=themeBackground(g.zone,'frontier');}
        else if(image===scene)loading.textContent=tr('road.failed');
      };
      scene.src=src;
    }
    image=backgrounds.get(src);
    if(image.complete&&image.naturalWidth)loading.hidden=true;
  };
  syncBackground(dungeonStatus(g));
  let density=mapFrameDpr(canvas,last);
  const resize=()=>{
    const rect=canvas.parentElement.getBoundingClientRect();width=Math.max(320,rect.width);height=Math.max(260,rect.height);
    const dpr=density;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);mini.width=180;mini.height=110;
  };
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
  observer?.observe(canvas.parentElement);listen(window,'resize',resize);resize();
  const world=()=>({w:Math.max(width,height*1.79),h:Math.max(height,width/1.79)});
  function camera(dt) {
    const p=dungeonPoint(progress),w=world(),scale=1.9;
    const x=clamp(width/2-p[0]*w.w*scale,width-w.w*scale,0);
    const y=clamp(height*.6-p[1]*w.h*scale,height-w.h*scale,0);
    const f=reduced.matches?1:1-Math.exp(-dt/110);cam.x+=(x-cam.x)*f;cam.y+=(y-cam.y)*f;cam.scale+=(scale-cam.scale)*f;
  }
  const screenPoint=p=>{const w=world();return [cam.x+p[0]*w.w*cam.scale,cam.y+p[1]*w.h*cam.scale];};
  function update(dt) {
    const status=dungeonStatus(g);if(!status)return;
    syncBackground(status);
    const old=progress; const max=limit();
    if(g.battle||g.pendingRecovery||status.pending||cut>0) {target=null;keys.clear();}
    else if(keys.size) {
      target=null;const dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
      const dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);
      const p=dungeonPoint(progress),norm=Math.hypot(dx,dy)||1;
      progress=dungeonProjection([p[0]+dx/norm*dt*BORDER_WALK_SPEED,p[1]+dy/norm*dt*BORDER_WALK_SPEED],max).progress;
    } else if(target!==null) {
      const step=dt*BORDER_WALK_SPEED/total,diff=target-progress;
      if(Math.abs(diff)<=step){progress=target;target=null;}else progress+=Math.sign(diff)*step;
    }
    progress=clamp(progress,0,max);moving=Math.abs(progress-old)>1e-7;
    if(moving){const a=dungeonPoint(old),b=dungeonPoint(progress);if(Math.abs(b[0]-a[0])>.00001)face=b[0]<a[0]?-1:1;direction=Math.abs(b[1]-a[1])>Math.abs(b[0]-a[0])?(b[1]<a[1]?'up':'down'):(face<0?'left':'right');walkDistance+=Math.hypot((b[0]-a[0])*world().w,(b[1]-a[1])*world().h);dirty=true;remember();}
    if(wasMoving&&!moving)save();wasMoving=moving;
    // L5: the checkpoint enemy notices Yama, walks the corridor toward them and starts the battle on contact.
    if(!status.ready){
      if(!chase||chaseCheckpoint!==status.checkpoint){chaseCheckpoint=status.checkpoint;chase=newChase(DUNGEON_PROGRESS[status.checkpoint]*total);}
      const locked=!!(g.battle||g.pendingRecovery||status.pending);
      const ev=stepChase(chase,progress*total,dt,{hold:locked||cooldown>0||cut>0});
      if(cooldown>0)cooldown=Math.max(0,cooldown-dt);
      if(ev==='alert')alertAt=performance.now();
      if(ev==='contact'){target=null;keys.clear();save();cut=.001;}
      else if(cut>0){cut+=dt;if(cut>=CHASE.transitionMs&&!cutFired){cutFired=true;onEncounter(status.location,{chased:true});return;}}
    }
    saveClock+=dt;if(dirty&&saveClock>2500){save();saveClock=0;}
    guideButton.hidden=!dungeonCanTalkGuide(g,dungeonPoint(progress));
    const arrival=dungeonExitArrival(g,exitLatch,{cut,destroyed});exitLatch=arrival.latched;
    if(arrival.enter){target=null;keys.clear();save();queueMicrotask(()=>{if(!destroyed)onArrival(status.route.to);});}
    const back=dungeonStartDeparture(g,startLatch,{cut,destroyed:destroyed||arrival.enter||guideDispatched});startLatch=back.latched;
    if(back.leave){target=null;keys.clear();save();queueMicrotask(()=>{if(!destroyed)onLeave();});}
    const text=bossGuideWaiting(g)?tr('road.waiting'):status.ready?tr('road.clear'):tr('road.kills',{n:status.checkpoint});
    if(info.textContent!==text)info.textContent=text;
  }
  function render(t) {
    ctx.clearRect(0,0,width,height);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';const w=world();
    if(image.complete&&image.naturalWidth) ctx.drawImage(image,cam.x,cam.y,w.w*cam.scale,w.h*cam.scale);
    const status=dungeonStatus(g);if(!status)return;
    drawStartMarker(ctx,routeId,screenPoint,DUNGEON_START_REACH,w,cam,t,reduced.matches);
    // Labels identify actual route places; scenery comes from raster art.
    ctx.font='bold 13px sans-serif';ctx.textAlign='center';
    DUNGEON_PROGRESS.forEach((value,i)=>{
      const p=screenPoint(dungeonPoint(value));ctx.fillStyle=i<status.checkpoint?'#aeeab8':'#ffe2a0';
      ctx.fillText(`${i<status.checkpoint?'✓ ':''}${tx(status.route.checkpoints[i].name)}`,p[0],p[1]+23);
    });
    const hero=dungeonPoint(progress),nira=dungeonCompanionPoint(progress,routeId);
    const actors=[{p:hero,kind:'yama'},{p:nira,kind:'nira'}];
    if(bossGuideWaiting(g))actors.push({p:dungeonGuideAnchor(g),kind:'guide',following:false});
    if(bossGuideFollowing(g))actors.push({p:dungeonPoint(Math.max(0,progress-.09)),kind:'guide',following:true});
    if(!status.ready){const at=dungeonPoint(chase?chase.s/total:DUNGEON_PROGRESS[status.checkpoint]);actors.push({p:[at[0]-.028,at[1]],kind:'enemy'});}
    actors.sort((a,b)=>a.p[1]-b.p[1]).forEach(a=>{
      const p=screenPoint(a.p),h=w.h*cam.scale*.092*routeCharacterScale(routeId)*(a.kind==='yama'||a.kind==='nira'?mapActorHeight(a.kind)/82:1),animationTime=reduced.matches?0:t;
      ctx.fillStyle='rgba(10,8,14,.28)';ctx.beginPath();ctx.ellipse(p[0],p[1]-h*.025,h*.22,h*.065,0,0,Math.PI*2);ctx.fill();
      if(a.kind==='guide'){
        const key=a.following&&g.zone==='asia'?'char-musashi-asia':a.following&&g.zone==='west'?'char-home67':'zone-boss';
        const walking=!!a.following&&moving;
        if(walking&&!reduced.matches&&drawVerticalWalk(ctx,key,p[0],p[1],h*1.15,walkDistance,direction,g.zone))return;
        drawStandee(ctx,key,p[0],p[1],h*1.15,animationTime,'👑',face,walking,g.zone);
        if(!a.following){ctx.fillStyle='#ffe2a0';ctx.fillText(tr('road.npc'),p[0],p[1]+21);}
        return;
      }
      if(a.kind==='enemy'){const foe=MOB.kinds[status.location.foe]||MOB;drawStandee(ctx,foe.img,p[0],p[1],h*1.15,animationTime,'👹',1,false,g.zone);
        if(chase&&chaseAlerted(chase)){const bob=reduced.matches?0:Math.sin((t-alertAt)/90)*3;ctx.save();if(alertArt.complete&&alertArt.naturalWidth){ctx.drawImage(alertArt,p[0]-17,p[1]-h*1.15-35+bob,34,34);ctx.restore();}else{ctx.font='bold 26px sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#2a0d10';ctx.fillStyle='#ff4a3d';ctx.strokeText('❗',p[0],p[1]-h*1.15-8+bob);ctx.fillText('❗',p[0],p[1]-h*1.15-8+bob);ctx.restore();}}
        return;}
      if(a.kind==='nira') {if(moving&&!reduced.matches&&drawCrewWalk(ctx,'crew-nira',p[0],p[1],h,walkDistance,face,direction))return;drawStandee(ctx,'crew-nira',p[0],p[1],h,animationTime,'📋',face,false,g.zone);return;}
      if(!reduced.matches&&drawHeroWalk(ctx,p[0],p[1],h,moving?walkDistance:0,face,direction))return;
      drawStandee(ctx,'hero-yama',p[0],p[1],h,animationTime,'👑',face,false,g.zone);
    });
    if(cut>0){const k=Math.min(1,cut/CHASE.transitionMs);ctx.fillStyle=`rgba(20,6,10,${(k*.92).toFixed(3)})`;ctx.fillRect(0,0,width,height);if(!reduced.matches&&k<.35){ctx.fillStyle=`rgba(255,236,200,${((.35-k)*1.4).toFixed(3)})`;ctx.fillRect(0,0,width,height);}}
    mc.clearRect(0,0,180,110);if(image.complete&&image.naturalWidth)mc.drawImage(image,0,0,180,110);
    mc.strokeStyle='#ffd27a';mc.lineWidth=2;mc.beginPath();DUNGEON_CORRIDOR.forEach((p,i)=>i?mc.lineTo(p[0]*180,p[1]*110):mc.moveTo(p[0]*180,p[1]*110));mc.stroke();
    mc.fillStyle='#fff';mc.beginPath();mc.arc(hero[0]*180,hero[1]*110,3,0,Math.PI*2);mc.fill();
    DUNGEON_PROGRESS.forEach((v,i)=>{const p=dungeonPoint(v);mc.fillStyle=i<status.checkpoint?'#8cffad':'#ff7b71';mc.fillRect(p[0]*180-2,p[1]*110-2,4,4);});
    mc.strokeStyle='#fff9';mc.lineWidth=1;mc.strokeRect((-cam.x)/(w.w*cam.scale)*180,(-cam.y)/(w.h*cam.scale)*110,width/(w.w*cam.scale)*180,height/(w.h*cam.scale)*110);
  }
  // FPS54: a slow frame still walks its whole real time (it was cut at 50 ms, so Yama walked at a third of his speed at 20 fps).
  // Small slices keep walls, the chaser and the companions on the same paths; past WALK_MAX_CATCHUP_MS the tab was asleep.
  const advance=ms=>{do{update(Math.min(50,ms));ms-=50;}while(ms>0&&!destroyed);};
  const tick=t=>{
    if(destroyed)return;
    const dt=last?Math.min(WALK_MAX_CATCHUP_MS,t-last):16;last=t;
    const nextDpr=mapFrameDpr(canvas,t);
    if(nextDpr!==density){density=nextDpr;resize();}
    advance(dt);if(destroyed)return;camera(dt);render(t);frame=requestAnimationFrame(tick);};
  listen(canvas,'pointerdown',e=>{
    if(g.battle||g.pendingRecovery||dungeonStatus(g)?.pending||cut>0)return;
    canvas.focus();const r=canvas.getBoundingClientRect(),w=world();
    const p=[(e.clientX-r.left-cam.x)/(w.w*cam.scale),(e.clientY-r.top-cam.y)/(w.h*cam.scale)];
    const projected=dungeonProjection(p,limit());if(projected.distance<=.12)target=projected.progress;
  });
  const talkGuide=()=>{if(guideDispatched||cut>0||!dungeonCanTalkGuide(g,dungeonPoint(progress)))return;guideDispatched=true;target=null;keys.clear();save();onGuide();};
  listen(guideButton,'click',talkGuide);
  listen(canvas,'keydown',e=>{const k=e.key.toLowerCase();if(k==='e'&&!e.repeat){e.preventDefault();talkGuide();return;}if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();if(!cut)keys.add(k);}});
  listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));
  listen(window,'blur',()=>{keys.clear();target=null;save();});listen(canvas,'blur',()=>{keys.clear();target=null;});
  listen(root.querySelector('[data-action="menu"]'),'click',()=>{if(cut>0)return;save();onMenu();});
  remember();frame=requestAnimationFrame(tick);canvas.focus();
  return function destroy(){if(destroyed)return;destroyed=true;save();cancelAnimationFrame(frame);observer?.disconnect();handlers.forEach(fn=>fn());backgrounds.forEach(scene=>{scene.onload=scene.onerror=null;});root.remove();};
}

// Both the trail and the pavilion use the party's equipped set, even on a return trip.
export function pavilionPoses(g) {
  const outfit = g.outfit || g.zone || 'th';
  const thai = outfit === 'th', base = 'img/frontier-route/zone1-2-v8/rest-pavilion-';
  const pose = name => thai ? base + name + '.webp' : 'img/tea-rest/' + name + '-' + outfit + '.webp';
  return {
    yama:[thai ? pose('yama') : artUrl('ferry-yama-sit','webp',outfit),
      pose('yama-brace'), pose('yama-rise'), artUrl('hero-yama','webp',outfit)],
    nira:['img/tea-rest/crew-nira-' + outfit + '-sit-v1.webp', null,
      pose('nira-rise'), artUrl('crew-nira','webp',outfit)],
  };
}

export function mountDungeonView(container,g,options={}) {
  const id=dungeonStatus(g)?.route.id;
  if(!isWildernessRoute(id))return mountLegacyDungeonView(container,g,options);
  const pending=prepareDungeonRoute(id);
  if(!pending)return mountWildernessView(container,g,options);
  let cancelled=false,destroy;
  pending.then(()=>{
    if(!cancelled&&dungeonStatus(g)?.route.id===id)destroy=mountWildernessView(container,g,options);
    else options.onFirstFrame?.();
  });
  return ()=>{cancelled=true;destroy?.();options.onFirstFrame?.();};
}
