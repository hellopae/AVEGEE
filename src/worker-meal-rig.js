import {WORKER_HANDOFF_MS,workerMealBusy} from './worker-meal-motion.js';
import {WORKER_MEAL_PARTS as PARTS,WORKER_MEAL_SRC} from './worker-meal-rig-assets.js';

let atlas;
const ready=()=>{
  if(!atlas&&typeof Image==='function'){atlas=new Image();atlas.src=WORKER_MEAL_SRC;}
  return atlas?.complete&&atlas.naturalWidth;
};
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=Math.min(1,Math.max(t,0));return t*t*(3-2*t);};
function drawPart(ctx,name,x,y,angle=0,kx=1,ky=kx) {
  const [sx,sy,w,h,dx,dy]=PARTS[name];
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(kx,ky);
  ctx.drawImage(atlas,sx,sy,w,h,dx,dy,w,h);
  ctx.restore();
}
function drawBody(ctx,lean,chew) {
  const [sx,sy,w,h,dx,dy]=PARTS.body;
  const top=320+dy, seam=232, cut=seam-top;
  ctx.drawImage(atlas,sx,sy+cut,w,h-cut,160+dx,seam,w,h-cut);
  ctx.save();
  ctx.transform(1,0,-lean,1,lean*seam,0);
  ctx.drawImage(atlas,sx,sy,w,cut,160+dx,top+(chew||0),w,cut-(chew||0));
  ctx.restore();
}
function arm(ctx,hand,sx,sy,px,py) {
  const elbowX=mix(sx,px,.52),elbowY=mix(sy,py,.52)+11;
  const cuffX=mix(sx,elbowX,.44),cuffY=mix(sy,elbowY,.44);
  const stroke=(color,width,points)=>{
    ctx.beginPath();ctx.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  };
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  const points=[[sx,sy],[elbowX,elbowY],[px,py]];
  stroke('#20131a',21,points);
  stroke(hand==='nearHand'?'#bd4539':'#a63a32',16,points);
  stroke('#3c2b31',21,[[sx,sy],[cuffX,cuffY]]);
  stroke('#c38a45',15,[[cuffX-1,cuffY],[cuffX,cuffY]]);
  drawPart(ctx,hand,px,py,Math.max(-.55,Math.min(.55,Math.atan2(py-elbowY,px-elbowX)*.28)));
  ctx.restore();
}

export function workerMealPose(w,height) {
  if(!workerMealBusy(w))return null;
  const {role,event}=w.mealMotion,ms=event.elapsed;
  const ownFace=w.face===-1?-1:1;
  const face=event.paired ? event.face*(role==='serve'?1:-1) : ownFace;
  const compact=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const own=role==='serve'?event.from:event.to;
  const onMap=own&&Math.hypot(own[0]-w.x,own[1]-w.y)<1;
  const scale=height/320;
  const other=role==='serve'?event.to:event.from;
  const handoff=onMap
    ? [160+face*(other[0]-own[0])/(2*scale),213+(other[1]-own[1])/(2*scale)]
    : event.paired?[214,213]:[157,220];
  const outward=ms<WORKER_HANDOFF_MS?ease(ms/WORKER_HANDOFF_MS):1-ease((ms-WORKER_HANDOFF_MS)/290);
  if(role==='serve')return {face,x:mix(157,handoff[0],outward),y:mix(220,handoff[1],outward),rice:ms<WORKER_HANDOFF_MS?1:0,chew:0};
  if(role==='receive'&&ms<WORKER_HANDOFF_MS){
    return {face,x:mix(157,handoff[0],outward),y:mix(223,handoff[1],outward),rice:0,chew:0};
  }
  const t=ms-(event.paired?WORKER_HANDOFF_MS:0);
  const take=ease(t/200),bite=ease((t-180)/410),release=ease((t-810)/510);
  const chew=compact||t<600||t>1140?0:Math.sin((t-600)*Math.PI/135)*1.9;
  const rice=t<595?1:t<990?.64:0;
  return {face,x:mix(mix(mix(handoff[0],156,take),181,bite),151,release),
    y:mix(mix(mix(handoff[1],221,take),157,bite),243,release),rice,chew};
}
export function drawWorkerMeal(ctx,w,height) {
  const pose=workerMealPose(w,height);
  if(!pose||!ready())return false;
  const {face,x,y,rice,chew}=pose,k=height/320;
  ctx.save();
  ctx.fillStyle='rgba(14,8,18,.28)';ctx.beginPath();
  ctx.ellipse(w.x,w.y-2,height*.22,height*.065,0,0,Math.PI*2);ctx.fill();
  ctx.translate(w.x,w.y);ctx.scale(face*k,k);ctx.translate(-160,-320);
  const handX=Math.max(130,Math.min(300,x));
  const handY=Math.max(154,Math.min(250,y));
  const lean=ease((handX-175)/95)*.31;
  drawBody(ctx,lean,chew);
  arm(ctx,'farHand',183+lean*40,191,handX+12,handY-3);
  if(rice)drawPart(ctx,'rice',x,y+3,0,rice);
  arm(ctx,'nearHand',101+lean*40,191,handX-12,handY-3);
  ctx.restore();
  return true;
}
