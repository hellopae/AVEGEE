// Draw once: cut only the actor. The lit terrain, water, mist and everything
// underneath remain the actual pixels of this frame.
import {townFor} from './town-floor.js';
import {frontAt} from './town-bases.js';
import {heroSilhouette} from './layout.js';

const projections=new WeakMap();
function projectCuts(cuts){
  return cuts.map(([depth,points])=>{
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    return {depth,points,left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),
      bottom:Math.max(...ys),max:Array.isArray(depth)?Math.max(depth[0][1],depth[1][1]):depth};
  });
}

// Clip the quad at the exact intersection with the foot row. The two ends
// of a diagonal banister can be on opposite sides of the same actor.
export function inFront({depth,points},y){
  if(typeof depth==='number')return y<depth?points:null;
  const [[,a],[,b]]=depth;
  if(y>=Math.max(a,b))return null;
  if(y<=Math.min(a,b))return points;
  const t=(y-a)/(b-a),[u,v,w,z]=points;
  const lerp=(p,q)=>p.map((n,i)=>n+(q[i]-n)*t);
  const cap=lerp(u,v),base=lerp(z,w);
  return a<b?[cap,v,w,base]:[u,cap,base,z];
}
function trace(ctx,points){
  ctx.moveTo(...points[0]);
  for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
  ctx.closePath();
}

function contains(points,x,y){
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[i],[c,d]=points[j];
    if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))inside=!inside;
  }
  return inside;
}

const COLS=14,ROWS=28,MASK=256,masks=new WeakMap();
function alphaMask(image){
  let mask=masks.get(image);
  if(!mask){
    const iw=image.naturalWidth||image.width,ih=image.naturalHeight||image.height;
    if(!iw||!ih)return null;
    const k=Math.min(1,MASK/Math.max(iw,ih)),w=Math.max(1,Math.round(iw*k)),h=Math.max(1,Math.round(ih*k));
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const c=canvas.getContext('2d',{willReadFrequently:true});
    c.drawImage(image,0,0,w,h);
    const rgba=c.getImageData(0,0,w,h).data,alpha=new Uint8Array(w*h);
    for(let i=0;i<alpha.length;i++)alpha[i]=rgba[4*i+3];
    masks.set(image,mask={w,h,alpha});
  }
  return mask;
}
function alphaAt({x,y,w,h,flip,mask},u,v){
  let s=(u-x)/w;const t=(v-y)/h;
  if(!mask||s<0||s>=1||t<0||t>=1)return 0;
  if(flip)s=1-s-1e-9;
  return mask.alpha[Math.floor(t*mask.h)*mask.w+Math.floor(s*mask.w)];
}

const views=new WeakMap();
export function townView(ctx,zone='th'){
  const town=townFor(zone);
  if(views.get(ctx)?.town!==town)views.set(ctx,makeView(ctx,town));
  const view=views.get(ctx);
  view.sprites.length=0;
  return view;
}
function makeView(ctx,town){
  const {central,cuts}=town;
  if(!projections.has(town))projections.set(town,projectCuts(cuts));
  const faces=projections.get(town);
  const sprites=[];
  // Same hysteresis and fade as BP3, with a single live coverage sample.
  const cover=[[[],[]]],full=[0,1];
  const fade=heroSilhouette({heroCover:cover,walkMask:{cols:1,rows:1}});
  let buffer;
  function sprite(box,sort,image,plan=null,under=false){
    if(!image)return;
    sprites.push({box,sort,image,plan,under});
  }
  function depth(x,y,legacy=y){
    if(!central(x,y))return legacy;
    let order=y;
    // Keep the scenery-to-scenery ordering unchanged. Only an actor in
    // the wedge between the old sort key and the traced front changes side.
    for(const s of sprites){
      const {box:b,plan,sort}=s;
      if(!plan||x<b.x-12||x>b.x+b.w+12||y<b.y||y>b.y+b.h+1)continue;
      if(y<frontAt(plan,x))order=Math.min(order,sort-.01);
      else order=Math.max(order,sort+.01);
    }
    return order;
  }
  function clip(x,y,h,draw){
    if(!central(x,y))return draw(ctx);
    let clipped=false;
    for(const f of faces){
      if(y>=f.max||y<f.top||y-h*1.3>f.bottom||x+h<f.left||x-h>f.right)continue;
      const p=inFront(f,y);
      if(!p)continue;
      if(!clipped){ctx.save();clipped=true;}
      ctx.beginPath();ctx.rect(0,0,3840,2560);trace(ctx,p);ctx.clip('evenodd');
    }
    // The west rail must stay underneath the existing trees and lamps.
    // Remove its alpha from the actor only, never from the main canvas.
    const rail=sprites.find(({under,box:b,sort})=>under&&y<sort&&y>b.y&&x+h>b.x&&x-h<b.x+b.w);
    try{
      if(!rail)return draw(ctx);
      const m=ctx.getTransform?.();
      if(!m?.a||!m.d||m.b||m.c)return draw(ctx);
      const left=Math.floor((x-h)*m.a+m.e),top=Math.floor((y-1.5*h)*m.d+m.f);
      const w=Math.ceil(2*h*m.a)+2,height=Math.ceil(2*h*m.d)+2;
      buffer??=document.createElement('canvas');
      if(buffer.width<w)buffer.width=w;
      if(buffer.height<height)buffer.height=height;
      const c=buffer.getContext('2d'),b=rail.box;
      c.save();c.clearRect(0,0,w,height);
      c.setTransform(m.a,0,0,m.d,m.e-left,m.f-top);
      draw(c);
      c.globalCompositeOperation='destination-out';
      c.drawImage(rail.image,b.x,b.y,b.w,b.h);
      c.restore();
      ctx.save();ctx.resetTransform();ctx.drawImage(buffer,0,0,w,height,left,top,w,height);ctx.restore();
    }finally{if(clipped)ctx.restore();}
  }
  // Sample only the core of Yama (exclude weapon, crown tip and shadow) on
  // a fixed grid. Everything is plain arithmetic on masks read once per
  // picture: reading a swaying tree back from the GPU cost 8-10 ms a frame.
  function silhouette(x,y,h,time){
    const order=depth(x,y),w=h*.4,body=h*.83;
    const left=x-w/2,top=y-h*.91;
    let mean=0;
    if(central(x,y)){
      const nearby=sprites.filter(({box:b,sort})=>sort>order&&b.x<left+w&&b.x+b.w>left&&b.y<top+body&&b.y+b.h>top)
        .map(s=>({...s.box,mask:alphaMask(s.image)}));
      const shapes=faces.filter(f=>f.max>y&&f.top<top+body&&f.bottom>top&&f.left<left+w&&f.right>left)
        .map(f=>inFront(f,y)).filter(Boolean);
      if(nearby.length||shapes.length){
        for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
          const u=left+w*(c+.5)/COLS,v=top+body*(r+.5)/ROWS;
          let clear=shapes.some(p=>contains(p,u,v))?0:1;
          for(let i=0;clear&&i<nearby.length;i++)clear*=1-alphaAt(nearby[i],u,v)/255;
          mean+=1-clear;
        }
        mean*=255/(ROWS*COLS);
      }
    }
    cover[0][0]=mean>=112?full:[];
    cover[0][1]=mean>=92?full:[];
    return fade([0,0],time);
  }
  return {town,central,sprites,sprite,depth,clip,silhouette};
}
