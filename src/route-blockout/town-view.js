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

// Cache crossings of the surveyed pixel contours, rather than visiting
// every branch for every silhouette sample. The baker emits integer,
// axis-aligned boundaries. Its retraced links cancel in even-odd fill.
const crossings=new WeakMap();
function branchRows(points){
  const rows=[],links=new Set();
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [x,y]=points[i],[u,v]=points[j];
    if(!Number.isInteger(y))return;
    if(x!==u){
      if(y!==v){
        const link=x<u?[x,y,u,v].join():[u,v,x,y].join();
        if(!links.delete(link))links.add(link);
      }
      continue;
    }
    for(let r=Math.min(y,v);r<Math.max(y,v);r++)(rows[r]??=[]).push(x);
  }
  if(!links.size)return rows;
}
function contains(points,x,y){
  let inside=false;
  if(crossings.has(points)){
    const row=crossings.get(points)[Math.floor(y)];
    if(row)for(const u of row)if(x<u)inside=!inside;
    return inside;
  }
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const a=points[i][0],b=points[i][1],c=points[j][0],d=points[j][1];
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
function alphaAt({x,y,w,h,flip,mask,frames,frame,opacity},u,v){
  let s=(u-x)/w;const t=(v-y)/h;
  if(!mask||s<0||s>=1||t<0||t>=1)return 0;
  if(flip)s=1-s-1e-9;
  if(frames)s=(frame+s)/frames;
  return mask.alpha[Math.floor(t*mask.h)*mask.w+Math.floor(s*mask.w)]*(opacity??1);
}

// R1 (owner 23 Dec): a tree over Yama fades so that Yama is seen behind it. Redrawing Yama on top of a tree
// read as "standing on the tree". Trees are therefore not part of the silhouette coverage below.
export const TREE_FADE=.45;
const FADE_ON=.2,FADE_OFF=.1,FADE_MS=260;   // share of the body covered (two thresholds: no flicker at the edge)
/** How much of the core of a hero standing at (x,y) the picture in `sprite` hides (0..1). */
export function treeCover(sprite,x,y,h){
  const w=h*.4,body=h*.83,left=x-w/2,top=y-h*.91;
  if(sprite.x>=left+w||sprite.x+sprite.w<=left||sprite.y>=top+body||sprite.y+sprite.h<=top)return 0;
  let sum=0;
  for(let r=0;r<12;r++)for(let c=0;c<8;c++)sum+=alphaAt(sprite,left+w*(c+.5)/8,top+body*(r+.5)/12);
  return sum/(96*255);
}
/** One eased step for one tree: `state` = {alpha,covered,last}. */
export function fadeStep(state,share,time){
  state.covered=share>=(state.covered?FADE_OFF:FADE_ON);
  const step=Math.min(50,Math.max(0,time-(state.last??time)))/FADE_MS;
  state.last=time;
  state.alpha=state.covered?Math.max(TREE_FADE,state.alpha-step):Math.min(1,state.alpha+step);
  return state.alpha;
}

const views=new WeakMap();
export function townView(ctx,zone='th'){
  const town=townFor(zone);
  if(views.get(ctx)?.town!==town)views.set(ctx,makeView(ctx,town));
  const view=views.get(ctx);
  for(const column of view.columns)column.length=0;
  view.watch(null);
  return view;
}
function makeView(ctx,town){
  const {covers:central,cuts,spriteColumns=1}=town;
  const width=town.bounds[2]/spriteColumns;
  const column=x=>Math.max(0,Math.min(spriteColumns-1,Math.floor(x/width)));
  if(!projections.has(town)){
    const faces=projectCuts(cuts);
    if(town.branchCuts)for(const {points,depth} of faces){
      if(typeof depth!=='number'||points.length<=64)continue;
      const rows=branchRows(points);
      if(rows)crossings.set(points,rows);
    }
    // A face can only cover actors between its top and its foot row.
    const rows=Array.from({length:Math.ceil(town.bounds[3]/128)},(_,i)=>faces.filter(f=>f.top<(i+1)*128&&f.max>i*128));
    // A band now spans both wings. Limit the candidates for small
    // actors to their column and a full body width on either side.
    const cells=spriteColumns>1&&rows.map(row=>Array.from({length:spriteColumns},(_,i)=>
      row.filter(f=>f.left<=(i+1)*width+128&&f.right>=i*width-128)));
    projections.set(town,{rows,cells});
  }
  const {rows,cells}=projections.get(town);
  const facesAt=(x,y,h)=>cells&&h<=128?cells[y>>7][column(x)]:rows[y>>7];
  // Keep the centre list for the original viewport. Register a crossing
  // sprite in every overlapping column, including the actor's half width.
  const columns=Array.from({length:spriteColumns},()=>[]);
  const sprites=columns[spriteColumns>>1];
  // Same hysteresis and fade as BP3, with a single live coverage sample.
  const cover=[[[],[]]],full=[0,1];
  const fade=heroSilhouette({heroCover:cover,walkMask:{cols:1,rows:1}});
  let buffer;
  function sprite(box,sort,image,plan=null,under=false){
    if(!image)return;
    const item={box,sort,image,plan,under};
    if(spriteColumns===1)sprites.push(item);
    else for(let i=column(box.x-128),end=column(box.x+box.w+128);i<=end;i++)columns[i].push(item);
  }
  function depth(x,y,legacy=y){
    if(!central(x,y))return legacy;
    let order=y;
    // Keep the scenery-to-scenery ordering unchanged. Only an actor in
    // the wedge between the old sort key and the traced front changes side.
    for(const s of columns[column(x)]){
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
    for(const f of facesAt(x,y,h)){
      if(y>=f.max||y<f.top||y-h*1.3>f.bottom||x+h<f.left||x-h>f.right)continue;
      const p=inFront(f,y);
      if(!p)continue;
      if(!clipped){
        ctx.save();clipped=true;
        // Bound the inverse clips to the same area used by actorInView.
        // Otherwise a tiny twig can create a viewport-sized clip at DPR 2.
        if(town.branchCuts){
          ctx.beginPath();ctx.rect(x-2*h,y-2*h,4*h,3*h);ctx.clip();
        }
      }
      // A static shrub may contain thousands of short edges and holes.
      // Never cache the partial quad returned for a sloping handrail.
      if(town.branchCuts&&p===f.points&&typeof Path2D!=='undefined'){
        if(!f.path){
          f.path=new Path2D();
          f.path.rect(0,0,3840,2560);
          trace(f.path,p);
        }
        ctx.clip(f.path,'evenodd');
      }else{
        ctx.beginPath();ctx.rect(0,0,3840,2560);trace(ctx,p);ctx.clip('evenodd');
      }
    }
    // The west rail must stay underneath the existing trees and lamps.
    // Remove its alpha from the actor only, never from the main canvas.
    const rail=columns[column(x)].find(({under,box:b,sort})=>under&&y<sort&&y>b.y&&x+h>b.x&&x-h<b.x+b.w);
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
      const nearby=columns[column(x)].filter(({box:b,sort})=>sort>order&&b.x<left+w&&b.x+b.w>left&&b.y<top+body&&b.y+b.h>top)
        .map(s=>({...s.box,mask:alphaMask(s.image)}));
      const shapes=facesAt(x,y,h).filter(f=>f.max>y&&f.top<top+body&&f.bottom>top&&f.left<left+w&&f.right>left)
        .map(f=>inFront(f,y)).filter(Boolean);
      if(nearby.length||shapes.length){
        // A low handrail alone cannot reach even the lower fade threshold.
        // Bound the remaining coverage by assuming every later sample is opaque.
        const scale=255/(ROWS*COLS);
        for(let r=0;r<ROWS;r++){
          if(mean*scale>=112||(mean+(ROWS-r)*COLS)*scale<92)break;
          const v=top+body*(r+.5)/ROWS;
          for(let c=0;c<COLS;c++){
            const u=left+w*(c+.5)/COLS;
            let clear=1;
            for(let i=0;i<shapes.length;i++)if(contains(shapes[i],u,v)){clear=0;break;}
            for(let i=0;clear&&i<nearby.length;i++)clear*=1-alphaAt(nearby[i],u,v)/255;
            mean+=1-clear;
          }
        }
        mean*=scale;
      }
    }
    cover[0][0]=mean>=112?full:[];
    cover[0][1]=mean>=92?full:[];
    return fade([0,0],time);
  }
  // The hero this frame (null = not on screen); call before the trees are drawn.
  const fades=new Map();
  let hero=null;
  function watch(x,y,h,time){hero=x==null?null:{x,y,h,time,order:depth(x,y)};}
  /** Opacity for one tree picture at `box` with its root on row `foot`. */
  function treeAlpha(box,foot,image){
    if(!hero)return 1;
    const key=box.x+','+box.y;
    let state=fades.get(key);
    if(!state)fades.set(key,state={alpha:1,covered:false});
    const mask=foot>hero.order?alphaMask(image):null;
    return fadeStep(state,mask?treeCover({...box,mask},hero.x,hero.y,hero.h):0,hero.time);
  }
  return {town,central,columns,sprites,sprite,depth,clip,silhouette,watch,treeAlpha};
}
