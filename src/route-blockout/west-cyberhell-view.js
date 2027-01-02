import {baked,cover} from './west-cyberhell-baked.js';
import {decodedArt} from '../decoded-art.js';
import {heroSilhouette,patchMask} from './layout.js';
import {prepareFrontierNavigation,frontierGate} from '../dungeon-navigation.js';
import {frontierSpriteBounds} from '../frontier-layers.js';
import {drawSceneryPiece,stripPiece,railRuns,maskSlice} from '../route-scenery.js';

export async function prepareCyberhell(row,original){
  // The atlas and its source rectangles must change versions together.
  const atlas=await decodedArt(baked.atlas+new URL(import.meta.url).search);
  const walkMask=patchMask({...row.walkMask,runs:[]},baked.windows);
  const nav=await prepareFrontierNavigation(walkMask,row.corridor,6,baked.windows.map(p=>p.bounds),frontierGate(row));
  // Preserve the order of the original colour passes, including the patches
  // in front of the moving branches.
  const backdrop=new Set(row.scenery.layers);
  const {cells,cellProgress}=original;
  const weather=new Map();
  for(let i=0;i<cells.length;i++){
    if(cells[i]&&nav.cells[i]&&nav.cellProgress[i]!==cellProgress[i])weather.set(i,cellProgress[i]);
  }
  const layout={...row,walkMask,scenery:{...row.scenery,backdrop},
    // FB12B-X4 (owner 25 Dec, u9): the way-back arrow at the gate, traced from the owner's drawing on a 4224x2377 map
    startArrow:{tip:[460/4224,416/2377],tail:[489/4224,450/2377]},
    snowFloor:(x,y)=>!!cells[nav.index([x/nav.cols,y/nav.rows])],
    weatherProgress:p=>weather.get(nav.index(p))??nav.progress(p),
    // A save on the elevated camp or pavilion has no movement history.
    // Follow its actual access path instead of projecting onto the road below.
    landingRest(p,gap,limit){
      let prev=p;
      for(const next of nav.path(p,row.corridor[0],limit)){
        const dx=next[0]-prev[0],dy=next[1]-prev[1],distance=Math.hypot(dx,dy);
        if(distance>=gap)return [prev[0]+dx*gap/distance,prev[1]+dy*gap/distance];
        gap-=distance;
        prev=next;
      }
      return null;
    },
    actorMasks:()=>actorMasks(atlas,walkMask)};
  return {layout,nav};
}

function actorMasks(atlas,walkMask){
  const {cols,rows}=walkMask;
  const silhouette=heroSilhouette({heroCover:cover,walkMask});
  const masks=baked.layers.map(p=>{
    const wind=p.tree&&p.id.endsWith('-only');
    const whole={...p,depth:p.depth/rows,wind};
    if(!p.stripDepth)return whole;
    const strips=stripPiece(whole,p.stripDepth,p.w,rows);
    return {...whole,strips,minDepth:Math.min(...strips.map(s=>s.depth)),runs:new Map()};
  });
  const flames=masks.filter(p=>p.flameHeight).map(p=>({...p,h:p.flameHeight}));
  const buffers=[];
  // Cache the merged clumps on the same device grid as the scenery pass.
  // All actors in a frame share sceneryFx, including the guide and patrols.
  function windMask(mask,piece,map,viewport,fx,scale){
    const pose=mask.pose??={canvas:document.createElement('canvas')};
    if(pose.fx===fx&&pose.scale===scale&&pose.map===map)return pose;
    const {canvas}=pose;
    const pad=Math.ceil(Math.max(piece.w*map.w,piece.h*map.h)*scale*.25)+2;
    const x=Math.floor((map.x+piece.x*map.w)*scale)-pad;
    const y=Math.floor((map.y+piece.y*map.h)*scale)-pad;
    const w=Math.ceil(piece.w*map.w*scale)+2*pad+1;
    const h=Math.ceil(piece.h*map.h*scale)+2*pad+1;
    if(canvas.width<w)canvas.width=w;
    if(canvas.height<h)canvas.height=h;
    const g=canvas.getContext('2d');
    g.resetTransform();
    g.clearRect(0,0,canvas.width,canvas.height);
    g.setTransform(scale,0,0,scale,-x,-y);
    drawSceneryPiece(g,piece,map,viewport,null,fx);
    return Object.assign(pose,{fx,map,scale,x,y});
  }
  function clip([x,y],height,paint,map,isolated,slot,viewport,kind,scenery,fx){
    const sx=map.w/cols,sy=map.h/rows;
    const [l,t,r,b]=frontierSpriteBounds(map.x+x*map.w,map.y+y*map.h,height);
    if(viewport&&(r<=0||b<=0||l>=viewport.width||t>=viewport.height))return null;
    // The full PF3 bounds include a long lean and shadow. Cull against
    // the smaller upright poses as well, keeping the full drawing surface.
    const upright=kind==='yama'||kind==='nira'||kind==='outline';
    const radius=height*(upright ? .55 : 1.25)/sx;
    const leftEdge=x*cols-radius,rightEdge=x*cols+radius;
    const foot=y*rows+height*(upright ? .12 : .35)/sy;
    const near=[];
    for(const mask of kind==='outline'?flames:masks){
      const sway=mask.wind&&fx&&!fx.reduced?Math.max(mask.w,mask.h)*.25:0;
      if(y>mask.depth||mask.x-sway>=rightEdge||mask.x+mask.w+sway<=leftEdge||
          mask.y-sway>=foot||map.y+(mask.y+mask.h+sway)*sy<=t)continue;
      if(mask.strips){
        // A long sloping rail can overlap the sprite's rectangle hundreds
        // of units away. Check the local shoe and the tallest section.
        const {unit,depths}=mask.stripDepth;
        const start=Math.max(0,Math.floor((leftEdge-mask.x)/unit));
        const end=Math.min(depths.length,Math.ceil((rightEdge-mask.x)/unit));
        let i=start;
        while(i<end&&(depths[i]/rows<y||depths[i]-mask.rise>foot))i++;
        if(i===end)continue;
      }
      near.push(mask);
    }
    if(!near.length)return null;

    // Only subtract from the isolated actor, never the canvas containing the
    // terrain or torch glow. PF3 supplies this isolation at high density.
    return ctx=>{
      const left=Math.floor(l),top=Math.floor(t),w=Math.ceil(r)-left,h=Math.ceil(b)-top;
      let c=ctx,buffer;
      if(!isolated){
        buffer=buffers[slot]??=document.createElement('canvas');
        if(buffer.width<w)buffer.width=w;
        if(buffer.height<h)buffer.height=h;
        c=buffer.getContext('2d');
        c.clearRect(0,0,w,h);
      }
      c.save();
      if(!isolated)c.translate(-left,-top);
      paint(c);
      const {a,d,e,f}=c.getTransform();
      c.resetTransform();
      c.globalCompositeOperation='destination-out';
      c.imageSmoothingQuality='low';
      const k=baked.scale;
      for(const mask of near){
        // Fade only the foliage over Yama. The original animated branches
        // remain untouched everywhere outside the actor's own alpha.
        c.globalAlpha=mask.tree&&kind==='yama' ? .4 : 1;
        if(mask.wind&&fx&&!fx.reduced){
          // Replay the same pose at PF3's scenery density. Merge the clumps
          // before fading once, even where two moving branches overlap.
          const piece=scenery.foreground.find(p=>p.tree&&p.image.src.endsWith('/'+mask.id+'.webp'));
          if(piece){
            const scale=Math.min(a,1.5);
            const pose=windMask(mask,piece,map,viewport,fx,scale);
            // Keep the original sprite-space resampling origin. Limit the
            // blend to the actor, including a bilinear filter margin.
            const x0=Math.floor(l*scale),y0=Math.floor(t*scale);
            const width=Math.ceil(r*scale)-x0,height=Math.ceil(b*scale)-y0;
            c.save();
            c.beginPath();
            c.rect(Math.floor(e+a*(map.x+leftEdge*sx))-2,Math.floor(f+d*t)-2,
              Math.ceil(2*radius*sx*a)+5,Math.ceil(d*(map.y+foot*sy-t))+5);
            c.clip();
            c.drawImage(pose.canvas,x0-pose.x,y0-pose.y,width,height,
              e+a*x0/scale,f+d*y0/scale,a*width/scale,d*height/scale);
            c.restore();
            continue;
          }
        }
        const {image,u,v}=maskSlice(atlas,mask,k);
        for(const p of mask.strips?railRuns(mask,[y]):[mask]){
          if(y>p.depth)continue;
          if(p.x>=rightEdge||p.x+p.w<=leftEdge)continue;
          c.drawImage(image,(u+p.x-mask.x)*k,v*k,p.w*k,p.h*k,
            e+a*(map.x+p.x*sx),f+d*(map.y+p.y*sy),a*p.w*sx,d*p.h*sy);
          if(kind==='outline'){
            // The foot of the flame curves into the bowl below the lip.
            const [left,right]=p.bowl,rx=(right-left)/(2*k);
            c.beginPath();
            c.ellipse(e+a*(map.x+(left/k+rx)*sx),f+d*(map.y+(p.y+p.h)*sy),
              a*rx*sx,d*rx*.42*sy,0,0,Math.PI*2);
            c.fill();
          }
        }
      }
      c.restore();
      if(!isolated)ctx.drawImage(buffer,0,0,w,h,left,top,w,h);
    };
  }
  return {clip,silhouette,clipOutline:true};
}
