// Draw once: cut only the actor. The lit terrain, water, mist and everything
// underneath remain the actual pixels of this frame.
import {cuts} from './town-baked.js';
import {central} from './town-floor.js';
import {frontAt} from './town-bases.js';
import {heroSilhouette} from './layout.js';

let faces;
function projectCuts(){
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

const views=new WeakMap();
export function townView(ctx){
  if(!views.has(ctx))views.set(ctx,makeView(ctx));
  const view=views.get(ctx);
  view.sprites.length=0;
  return view;
}
function makeView(ctx){
  faces??=projectCuts();
  const sprites=[];
  // Same hysteresis and fade as BP3, with a single live coverage sample.
  const cover=[[[],[]]],full=[0,1];
  const fade=heroSilhouette({heroCover:cover,walkMask:{cols:1,rows:1}});
  let sample,buffer;
  function sprite(box,sort,image,plan,paint,under=false){
    if(!image)return;
    sprites.push({box,sort,image,plan,paint,under});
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
  // Sample only the core of Yama (exclude weapon, crown tip and shadow).
  // A tiny private alpha buffer avoids reading back the scene. Trees reuse
  // the actual sway pass at the same time and device scale.
  function silhouette(x,y,h,time){
    const order=depth(x,y),w=h*.4,head=h*.91,body=h*.83;
    const left=x-w/2,top=y-head;
    const nearby=sprites.filter(({box:b,sort})=>sort>order&&b.x<left+w&&b.x+b.w>left&&b.y<top+body&&b.y+b.h>top);
    const masks=faces.filter(f=>f.max>y&&f.top<top+body&&f.bottom>top&&f.left<left+w&&f.right>left);
    let mean=0;
    if(central(x,y)&&(nearby.length||masks.length)){
      // Use a stable world-space grid for still art at threshold edges.
      // Wind must use the live raster cache and transform of this frame.
      const live=nearby.some(s=>s.paint)&&ctx.getTransform?.();
      const m=live?.a>0&&live.d>0&&!live.b&&!live.c?live:{a:2,d:2,e:0,f:0};
      const width=Math.ceil(w*m.a),height=Math.ceil(body*m.d);
      if(!sample)sample=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
      const c=sample;
      if(c.canvas.width!==width||c.canvas.height!==height){c.canvas.width=width;c.canvas.height=height;}
      c.resetTransform();c.clearRect(0,0,width,height);
      c.setTransform(m.a,0,0,m.d,m.e-Math.round(m.e+left*m.a),m.f-Math.round(m.f+top*m.d));
      for(const {box:b,image,paint} of nearby){
        c.save();
        if(paint)paint(c);
        else{
          if(b.flip){c.translate(2*b.x+b.w,0);c.scale(-1,1);}
          c.drawImage(image,b.x,b.y,b.w,b.h);
        }
        c.restore();
      }
      for(const f of masks){
        const p=inFront(f,y);
        if(p){c.beginPath();trace(c,p);c.fill();}
      }
      const pixels=c.getImageData(0,0,width,height).data;
      for(let i=3;i<pixels.length;i+=4)mean+=pixels[i];
      mean/=width*height;
    }
    cover[0][0]=mean>=150?full:[];
    cover[0][1]=mean>=128?full:[];
    return fade([0,0],time);
  }
  return {sprites,sprite,depth,clip,silhouette};
}
