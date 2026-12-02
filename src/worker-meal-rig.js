import {WORKER_HANDOFF_MS,workerMealBusy} from './worker-meal-motion.js';
import {TH_WALK_PARTS,TH_WALK_SRC,WORKER_MEAL_PARTS as PARTS,WORKER_MEAL_SRC} from './worker-meal-rig-assets.js';

const images=new Map();
function ready(src) {
  let im=images.get(src);
  if(!im&&typeof Image==='function'){
    im=new Image();images.set(src,im);im.src=src;
  }
  return im?.complete&&im.naturalWidth?im:null;
}
export function warmThaiWorkerPoses() {
  ready(WORKER_MEAL_SRC);
  ready(TH_WALK_SRC);
}
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=Math.min(1,Math.max(t,0));return t*t*(3-2*t);};
const GRIP={hold:[196,205],offer:[230,207]};
const RECEIVE_SETTLE_MS=120;
const EAT_POSES=[
  [285,'receive',true],[455,'lift',true],[610,'openMouth',true],[780,'biteFood',true],
  [1135,'bittenFood',true],[Infinity,'swallow',false],
];

export function thaiSideWalkFrame(time, distance) {
  const step=Number.isFinite(distance)?distance/8:time/88;
  return Math.floor(Math.max(0,step))%TH_WALK_PARTS.length;
}

export function drawThaiWorkerWalk(ctx,w,height,time) {
  const im=ready(TH_WALK_SRC);
  if(!im)return false;
  const k=height/320, [sx,sy,width,h,x,y]=TH_WALK_PARTS[thaiSideWalkFrame(time,w.walkDistance)];
  ctx.drawImage(im,sx,sy,width,h,(x-160)*k,(y-320)*k,width*k,h*k);
  return true;
}

export function drawThaiWorkerIdle(ctx,height) {
  const im=ready(WORKER_MEAL_SRC);
  if(!im)return false;
  const [sx,sy,width,h,x,y]=PARTS.idle, k=height/320;
  ctx.drawImage(im,sx,sy,width,h,(x-160)*k,(y-320)*k,width*k,h*k);
  return true;
}

export function workerMealPose(w,height) {
  if(!workerMealBusy(w))return null;
  const {role,event}=w.mealMotion,ms=event.elapsed;
  const ownFace=w.face===-1?-1:1;
  const face=event.paired ? event.face*(role==='serve'?1:-1) : ownFace;
  const own=role==='serve'?event.from:event.to;
  const onMap=own&&Math.hypot(own[0]-w.x,own[1]-w.y)<1;
  const scale=height/320;
  const other=role==='serve'?event.to:event.from;
  const handoff=onMap
    ? [160+face*(other[0]-own[0])/(2*scale),207+(other[1]-own[1])/(2*scale)]
    : event.paired?GRIP.offer:GRIP.hold;
  const extension=ms<WORKER_HANDOFF_MS?ease(ms/WORKER_HANDOFF_MS):1-ease((ms-WORKER_HANDOFF_MS)/290);
  if(role==='serve'||(role==='receive'&&ms<WORKER_HANDOFF_MS)){
    const pose=extension>.43?'offer':role==='serve'&&ms<WORKER_HANDOFF_MS?'hold':'idle';
    return {face,pose,x:mix(GRIP.hold[0],handoff[0],extension),y:mix(GRIP.hold[1],handoff[1],extension),
      rice:role==='serve'&&ms<WORKER_HANDOFF_MS?1:0};
  }
  const t=ms-(event.paired?WORKER_HANDOFF_MS:0);
  if(event.paired&&t<RECEIVE_SETTLE_MS){
    const settle=ease(t/RECEIVE_SETTLE_MS);
    return {face,pose:'offer',x:mix(handoff[0],GRIP.offer[0],settle),
      y:mix(handoff[1],GRIP.offer[1],settle),rice:1};
  }
  const [,pose,rice]=EAT_POSES.find(([end])=>t<end);
  // Fingers and rice are authored together from the chest to the open mouth.
  // The next cel shows a bite missing without scaling the remaining triangle.
  return {face,pose,rice:Number(rice),riceInPose:true};
}

export function drawWorkerMeal(ctx,w,height) {
  const pose=workerMealPose(w,height);
  if(!pose)return false;
  const im=ready(WORKER_MEAL_SRC);
  if(!im)return false;
  const {face,x,y,rice}=pose,k=height/320;
  const [sx,sy,width,h,atX,atY]=PARTS[pose.pose];
  // Match the palm to the hand-off without morphing arms or the head.
  const event=w.mealMotion.event;
  const gap=event.paired?Math.abs(event.to[0]-event.from[0]):0;
  // Preserve room for both hats at close range. Only the offer pose steps in.
  const headClearance=event.paired?(gap/2-height*.28)/k:0;
  const reach=pose.pose==='offer'?Math.max(-22,Math.min(22,headClearance,x-GRIP.offer[0])):0;
  ctx.save();
  ctx.fillStyle='rgba(14,8,18,.28)';ctx.beginPath();
  ctx.ellipse(w.x+face*k*reach,w.y-2,height*.22,height*.065,0,0,Math.PI*2);ctx.fill();
  ctx.translate(w.x,w.y);ctx.scale(face*k,k);ctx.translate(-160,-320);
  ctx.drawImage(im,sx,sy,width,h,atX+reach,atY,width,h);
  if(rice&&!pose.riceInPose){
    const [rx,ry,rw,rh,dx,dy]=PARTS.rice;
    ctx.drawImage(im,rx,ry,rw,rh,x+dx,y+dy,rw,rh);
  }
  ctx.restore();
  return true;
}
