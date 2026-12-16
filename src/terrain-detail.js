import {registerGpuLossReset} from './gpu-budget.js';
// Resample decoded ground/glow once at the camera's device scale; bound memory,
// and never allocate a full-world canvas for the zoomed overview fallback.
// PERF-1110: the budget used to be one hard LRU of 16 M px.  A 1792x958 window at DPR 2 shows 8 chunks = 16 cache tiles of ~36 M px, so every frame
// evicted the tiles it was about to draw and re-resampled them (16 canvases / ~3.6 M px per frame at 'high' quality = 6 fps on an iGPU).
// Now a tile that was drawn in the last HOT_MS is part of the camera's working set and is never evicted for budget reasons: MAX_PIXELS only trims
// cold tiles (chunks the camera left).  HARD_PIXELS bounds the working set itself (huge window / extreme zoom): past it a tile is blitted straight
// from the source image instead of allocating, so memory stays bounded and nothing churns.
const entries=new Map(),ids=new WeakMap();let nextId=0,pixels=0;
// T1c: the resampled tiles are blank after a GPU loss - drop them all, the next frame resamples the ones it needs
export function clearTerrainDetail(){entries.clear();pixels=0;}
registerGpuLossReset('terrain-detail',clearTerrainDetail);
const counts={direct:0,hits:0,misses:0,createdPixels:0,resampleMs:0};
const MAX_PIXELS=16_000_000,HARD_PIXELS=72_000_000,HOT_MS=1500,MAX_TILE_PIXELS=3_000_000;
const clock=()=>(typeof performance!=='undefined'?performance.now():Date.now());

function drawVisibleTerrain(ctx,image,rect,m,sw,sh){
 const [x,y,w,h]=rect,{width,height}=ctx.canvas||{};
 if(!(m.a>0&&m.d>0&&w>0&&h>0&&width>0&&height>0)){
  ctx.drawImage(image,...rect);return;
 }
 // Leave a backing pixel beyond the edges for the image filter.
 const x0=Math.max(x,(-1-m.e)/m.a),y0=Math.max(y,(-1-m.f)/m.d);
 const x1=Math.min(x+w,(width+1-m.e)/m.a),y1=Math.min(y+h,(height+1-m.f)/m.d);
 if(x1<=x0||y1<=y0)return;
 const u=sw/w,v=sh/h;
 ctx.drawImage(image,(x0-x)*u,(y0-y)*v,(x1-x0)*u,(y1-y0)*v,x0,y0,x1-x0,y1-y0);
}

export function drawTerrainDetail(ctx,image,rect,resident=false){
 const m=ctx.getTransform?.(),sw=image.width||image.naturalWidth,sh=image.height||image.naturalHeight;
 if(!m||m.b||m.c||rect.length!==4||!sw||!sh||typeof document==='undefined'){ctx.drawImage(image,...rect);return;}
 // All zoom steps use the lit resident bitmap directly. No main-thread
 // resampling or full-size copies on camera changes (including glow).
 if(resident){
  counts.direct++;
  ctx.save();ctx.imageSmoothingQuality='low';
  if(sw===Math.round(rect[2]*m.a)&&sh===Math.round(rect[3]*m.d)){
   ctx.setTransform(1,0,0,1,0,0);
   ctx.drawImage(image,Math.round(rect[0]*m.a+m.e),Math.round(rect[1]*m.d+m.f));
  }else drawVisibleTerrain(ctx,image,rect,m,sw,sh);
  ctx.restore();return;
 }
 const w=Math.max(1,Math.round(Math.abs(rect[2]*m.a))),h=Math.max(1,Math.round(Math.abs(rect[3]*m.d)));
 if(w*h>MAX_TILE_PIXELS){drawVisibleTerrain(ctx,image,rect,m,sw,sh);return;}
 if(!ids.has(image))ids.set(image,++nextId);
 const key=`${ids.get(image)}:${w}:${h}`,now=clock();let cv=entries.get(key);
 if(cv){counts.hits++;entries.delete(key);entries.set(key,cv);cv.__hot=now;}
 else{
  counts.misses++;
  // cold tiles first (oldest first); a tile drawn within HOT_MS is the working set and stays
  for(const [k,old] of entries){
   if(pixels+w*h<=MAX_PIXELS)break;
   if(now-(old.__hot||0)<HOT_MS)break;   // Map order = least recently drawn first, so everything after this one is hotter
   pixels-=old.width*old.height;entries.delete(k);
  }
  if(pixels+w*h>HARD_PIXELS){drawVisibleTerrain(ctx,image,rect,m,sw,sh);return;}
  cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(image,0,0,w,h);
  counts.createdPixels+=w*h;counts.resampleMs+=clock()-now;
  cv.__hot=now;entries.set(key,cv);pixels+=w*h;
 }
 if(m.a>0&&m.d>0&&rect[2]>0&&rect[3]>0&&ctx.setTransform){
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  ctx.drawImage(cv,Math.round(rect[0]*m.a+m.e),Math.round(rect[1]*m.d+m.f));
  ctx.restore();
 }else ctx.drawImage(cv,...rect);
}
export const terrainDetailStats=()=>({...counts,entries:entries.size,pixels,maxPixels:MAX_PIXELS,hardPixels:HARD_PIXELS});
