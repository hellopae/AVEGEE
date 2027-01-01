import { frames } from './training-frames.js';

const zones=['th','asia','west','cyberhell'];
const roles=['yama','nira','taan','kan','boon','plerng','dam','guard'];
function sheet(id){
  const image=new Image();
  image.src='img/minigames/'+id+'.webp';
  return image;
}
function cel(g,img,[sx,sy,w,h],x,y,k,pivot=w/2,base=h){
  if(img.naturalWidth)g.drawImage(img,sx,sy,w,h,x-pivot*k,y-base*k,w*k,h*k);
}

// The instructions are visible before the timer starts. Decode only the
// chosen trainee or rope team and let the panel own those same sheets.
export function prepareDrillCast(key,zone,actor,outfit){
  const cast=key==='lan'?trainee(zone,actor,outfit):key==='lokan'?ropeCast(zone,outfit):null;
  if(cast) for(const image of new Set(Object.values(cast))) {
    image?.decode?.().catch(()=>{}); // the panel can still draw after a late load
  }
  return cast;
}

export function trainee(zone,actor,outfit){
  const role=actor?.k||actor||'yama';
  const home=role==='yama' && zones.includes(outfit) ? outfit : actor?.homeZone;
  const z=Math.max(0,zones.indexOf(home && home!=='global'?home:zone));
  const i=Math.max(0,roles.indexOf(role));
  if(!z&&!i)return {lift:sheet('lan-yama-lift'),carry:sheet('lan-yama-carry')};
  if(z===2&&!i)return {image:sheet('west-yama-v2'),west:true};
  const id='stone'+(2*z+Math.floor(i/4));
  return {image:sheet(id+'-v2'),poses:frames[id][i%4]};
}

export function drawTrainee(g,a,x,y,height,{lift,stride=0,steps=0,carry=false}){
  if(a.lift){
    const walking=stride>=.1&&stride<.9;
    const step=walking?(steps%2?4:6)+Number(stride>=.5):3;
    const frame=carry?step:Math.round(lift*7);
    cel(g,carry?a.carry:a.lift,[frame*224,0,224,256],x,y,height/256,112,250);
    return;
  }
  if(a.west){
    const i=carry?[0,1,2,3,0][Math.min(4,Math.floor(stride*5))]:Math.round(lift*4);
    const box=carry?frames.west[3][i]:i===4?frames.west[3][0]:frames.west[2][i];
    cel(g,a.image,box,x,y,height*.92/frames.west[3][0][3]);
    return;
  }
  const poses=a.poses;
  const moving=stride>0 && stride<1;
  const frame=moving?[2,3,2,4,2][Math.floor(stride*5)]:lift<.24?0:lift<.68?1:2;
  const box=poses[frame];
  const k=height*.92/poses[2][3];
  cel(g,a.image,box,x,y,k);
}

export function ropeCast(zone,outfit){
  // Keep the local rope team and their grip positions when Yama changes clothes.
  const team=Math.max(0,zones.indexOf(zone));
  const z=zones.includes(outfit)?zones.indexOf(outfit):team;
  const holderId=['lokan-rope-cast','rope1-v2','rope2-v2','tech-v2'][team];
  const heroId=['lokan-yama-jump','rope1-v2','west-yama-v2','rope3-v2'][z];
  const holders=sheet(holderId),hero=holderId===heroId?holders:sheet(heroId);
  const cast={z,hero,holders,poses:[null,frames.rope1,frames.rope2,frames.tech][team]};
  if(z===1||z===3){
    cast.extra=sheet('jump-v2');
    cast.jump=frames['rope'+z][2];
  }
  return cast;
}

const originalGrips=[[[194,150.5],[207,124],[205.5,79]],[[66,151.5],[51,129],[54,74]]];
export function swingFrame(angle){
  return Math.round(1-Math.cos(angle));
}
export function drawHolder(g,cast,side,x,y,height,angle){
  const frame=swingFrame(angle);
  if(!cast.poses){
    const k=height/188;
    cel(g,cast.holders,[side*512,frame*220,256,220],x,y,k,128,210);
    const [dx,dy]=originalGrips[side][frame];
    return [x+(dx-128)*k,y+(dy-210)*k];
  }
  const box=cast.poses[side][frame];
  const [,,,h,pivot,dx,dy]=box,k=height/h;
  cel(g,cast.holders,box,x,y,k,pivot);
  return [x+(dx-pivot)*k,y+(dy-h)*k];
}

export function jumpFrame(jump,miss){
  if(miss<1)return miss<.48?6:7;
  return jump<.13?1:jump<.28?2:jump<.62?3:jump<.82?4:jump<.95?5:0;
}
export function drawJumper(g,cast,x,y,height,jump,miss){
  const i=jumpFrame(jump,miss);
  if(!cast.z){
    cel(g,cast.hero,[i*256,0,256,256],x,y,height/217,128,250);
    return;
  }
  if(cast.z===2){
    cel(g,cast.hero,frames.west[Math.floor(i/4)][i%4],x,y,height/frames.west[0][0][3]);
    return;
  }
  const index=[0,1,0,2,1,2,3,3][i];
  const extra=[2,4,5,7].includes(i);
  const box=(extra?frames.jump[cast.z-1]:cast.jump)[index];
  const scale=height/cast.jump[0][3];
  cel(g,extra?cast.extra:cast.hero,box,x,y,scale);
}
