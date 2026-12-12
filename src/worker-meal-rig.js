import {revisedImageUrl} from './asset-preload.js';
import {WORKER_REGION_RIGS} from './worker-region-rig-assets.js';
import {WORKER_HANDOFF_MS,workerMealBusy} from './worker-meal-motion.js';
import {TH_WALK_PARTS,TH_WALK_SRC,WORKER_MEAL_PARTS as PARTS,WORKER_MEAL_SRC} from './worker-meal-rig-assets.js';

const images=new Map();
function ready(src) {
  let im=images.get(src);
  if(!im&&typeof Image==='function'){
    im=new Image();images.set(src,im);im.src=revisedImageUrl(src);
  }
  return im?.complete&&im.naturalWidth?im:null;
}
export function warmWorkerPoses(zone) {
  if(zone==='th'){
    ready(WORKER_MEAL_SRC);
    ready(TH_WALK_SRC);
  }
  const regional=WORKER_REGION_RIGS[zone];
  if(regional){
    ready(regional.src);
    ready(regional.walkSrc);
  }
}
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=Math.min(1,Math.max(t,0));return t*t*(3-2*t);};
const GRIP={hold:[196,205],offer:[230,207]};
const RECEIVE_SETTLE_MS=120;
const EAT_POSES=[
  [285,'receive',true],[455,'lift',true],[610,'openMouth',true],[780,'biteFood',true],
  [1135,'bittenFood',true],[Infinity,'swallow',false],
];

export function thaiSideWalkFrame(time, distance, height=48) {
  // The support foot moves back 24 pixels per cel in the 320px artwork.
  const step=Number.isFinite(distance)?distance/(height*24/320):time/88;
  return Math.floor(Math.max(0,step))%TH_WALK_PARTS.length;
}

export function drawWorkerWalk(ctx,w,height,time) {
  const regional=WORKER_REGION_RIGS[w.homeZone];
  const src=regional?.walkSrc??(w.homeZone==='th'?TH_WALK_SRC:null);
  const im=src&&ready(src);
  if(!im)return false;
  const k=height/320, [sx,sy,width,h,x,y]=(regional?.walk??TH_WALK_PARTS)[thaiSideWalkFrame(time,w.walkDistance,height)];
  ctx.drawImage(im,sx,sy,width,h,(x-160)*k,(y-320)*k,width*k,h*k);
  return true;
}

export function drawWorkerIdle(ctx,w,height) {
  const regional=WORKER_REGION_RIGS[w.homeZone];
  const src=regional?.src??(w.homeZone==='th'?WORKER_MEAL_SRC:null);
  const im=src&&ready(src);
  if(!im)return false;
  const [sx,sy,width,h,x,y]=(regional?.meal??PARTS).idle, k=height/320;
  ctx.drawImage(im,sx,sy,width,h,(x-160)*k,(y-320)*k,width*k,h*k);
  return true;
}

// Both hands stay in the painted pose. Transfer ownership at one instant.
const REGIONAL_OPEN_HANDS_MS=160;
const REGIONAL_CLOSE_HANDS_MS=WORKER_HANDOFF_MS+RECEIVE_SETTLE_MS;

function regionalHandoffPose(rig,role,event,face){
  const ms=event.elapsed;
  const offered=ms>=REGIONAL_OPEN_HANDS_MS && ms<REGIONAL_CLOSE_HANDS_MS;
  let pose, rice;
  if(role==='serve'){
    pose=offered?'offer':ms<REGIONAL_OPEN_HANDS_MS?'hold':'idle';
    rice=ms<WORKER_HANDOFF_MS;
  }else if(role==='receive'&&ms<REGIONAL_CLOSE_HANDS_MS){
    pose=offered?'catch':'idle';
    rice=ms>=WORKER_HANDOFF_MS;
  }else{
    return null;
  }
  if(!rice)return {face,pose,rice:0};
  const [x,y]=rig.grip[pose];
  return {face,pose,x,y,rice:1};
}

export function workerMealPose(w,height) {
  if(!workerMealBusy(w))return null;
  const {role,event}=w.mealMotion,ms=event.elapsed;
  const regional=WORKER_REGION_RIGS[w.homeZone];
  const ownFace=w.face===-1?-1:1;
  const face=event.paired ? event.face*(role==='serve'?1:-1) : ownFace;
  const handoffPose=regional&&event.paired&&regionalHandoffPose(regional,role,event,face);
  if(handoffPose)return handoffPose;
  const grip=GRIP;
  const own=role==='serve'?event.from:event.to;
  const onMap=own&&Math.hypot(own[0]-w.x,own[1]-w.y)<1;
  const scale=height/320;
  const other=role==='serve'?event.to:event.from;
  const handoff=onMap
    ? [160+face*(other[0]-own[0])/(2*scale),grip.offer[1]+(other[1]-own[1])/(2*scale)]
    : event.paired?grip.offer:grip.hold;
  const extension=ms<WORKER_HANDOFF_MS?ease(ms/WORKER_HANDOFF_MS):1-ease((ms-WORKER_HANDOFF_MS)/290);
  if(role==='serve'||(role==='receive'&&ms<WORKER_HANDOFF_MS)){
    const pose=extension>.43?'offer':role==='serve'&&ms<WORKER_HANDOFF_MS?'hold':'idle';
    return {face,pose,x:mix(grip.hold[0],handoff[0],extension),y:mix(grip.hold[1],handoff[1],extension),
      rice:role==='serve'&&ms<WORKER_HANDOFF_MS?1:0};
  }
  const t=ms-(event.paired?WORKER_HANDOFF_MS:0);
  if(event.paired&&t<RECEIVE_SETTLE_MS){
    const settle=ease(t/RECEIVE_SETTLE_MS);
    return {face,pose:'offer',x:mix(handoff[0],grip.offer[0],settle),
      y:mix(handoff[1],grip.offer[1],settle),rice:1};
  }
  const [,pose,rice]=EAT_POSES.find(([end])=>t<end);
  // Fingers and rice are authored together from the chest to the open mouth.
  // The next cel shows a bite missing without scaling the remaining triangle.
  return {face,pose,rice:Number(rice),riceInPose:true};
}

export function drawWorkerMeal(ctx,w,height) {
  const pose=workerMealPose(w,height);
  if(!pose)return false;
  const regional=WORKER_REGION_RIGS[w.homeZone];
  const src=regional?.src??(w.homeZone==='th'?WORKER_MEAL_SRC:null);
  const im=src&&ready(src);
  if(!im)return false;
  const parts=regional?.meal??PARTS;
  const {face,x,y,rice}=pose,k=height/320;
  const [sx,sy,width,h,atX,atY]=parts[pose.pose];
  // Match the palm to the hand-off without morphing arms or the head.
  const event=w.mealMotion.event;
  const gap=event.paired?Math.abs(event.to[0]-event.from[0]):0;
  // Preserve room for both hats at close range. Only the offer pose steps in.
  const headClearance=event.paired?(gap/2-height*.28)/k:0;
  const reach=!regional&&pose.pose==='offer'
    ? Math.max(-22,Math.min(22,headClearance,x-GRIP.offer[0])):0;
  ctx.save();
  ctx.fillStyle='rgba(14,8,18,.28)';ctx.beginPath();
  ctx.ellipse(w.x+face*k*reach,w.y-2,height*.22,height*.065,0,0,Math.PI*2);ctx.fill();
  ctx.translate(w.x,w.y);ctx.scale(face*k,k);ctx.translate(-160,-320);
  ctx.drawImage(im,sx,sy,width,h,atX+reach,atY,width,h);
  if(rice&&!pose.riceInPose){
    const [rx,ry,rw,rh,dx,dy]=parts.rice;
    ctx.drawImage(im,rx,ry,rw,rh,x+dx,y+dy,rw,rh);
  }
  ctx.restore();
  return true;
}
