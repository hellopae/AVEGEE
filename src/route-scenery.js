import {decodedArt} from './decoded-art.js';
import {getGraphicsMode} from './graphics-setting.js';
import {LossWeakMap} from './gpu-budget.js';
import {drawSwayingTree} from './tree-sway.js';   // E5: the trees of border 3-4 sway like the town trees (clump data: img/tree-clumps/<piece.sway>.json)
const loadedScenery=new WeakMap();

// The first railing can otherwise upload a multi-megapixel atlas for a
// single small occluder. Keep only the masks encountered on this walk.
const localMasks=new LossWeakMap();
export function maskSlice(atlas,mask,scale=1){
  const cached=localMasks.get(mask);
  if(cached)return cached;
  const [u,v]=mask.source;
  if(typeof OffscreenCanvas!=='function'||getGraphicsMode()!=='performance')return {image:atlas,u,v};
  const w=mask.w*scale,h=mask.h*scale;
  const image=new OffscreenCanvas(w,h);
  const ctx=image.getContext('2d',{willReadFrequently:true});
  if(!ctx)return {image:atlas,u,v};
  ctx.drawImage(atlas,u*scale,v*scale,w,h,0,0,w,h);
  const slice={image,u:0,v:0};
  localMasks.set(mask,slice);
  return slice;
}

function loadPiece(piece,width,height,unit=1){
  return decodedArt(piece.src).then(image=>{
    // The moving forest mask looks up the painted layer by its asset URL.
    // ImageBitmap has no src of its own. Keep it separate from the sway stem.
    if(!('src' in image))image.src=piece.src;
    if(piece.sway)image.__treeSrc=piece.sway+'.webp';
    const whole={
    image,
    x:piece.x/width,y:piece.y/height,w:piece.w/width,h:piece.h/height,
    depth:piece.depth/height,rootX:Number.isFinite(piece.rootX)?piece.rootX/width:null,
    // E6: `unit` = artwork px per layout unit (border 1-2 is laid out in 1672-wide world units, 3 px each): the sway is drawn in artwork units so the wind (tuned on the 5016-wide picture) is the same on every route
    tree:piece.sway?{x:piece.x*unit,y:piece.y*unit,w:piece.w*unit,h:piece.h*unit,mapW:width*unit,mapH:height*unit}:null
    };
    if(piece.baked)whole.baked=true;
    if(piece.exclude)whole.exclude=piece.exclude.map((v,i)=>v/(i%2?height:width));
    if(piece.baked&&piece.stripDepth){
      const strips=stripPiece(whole,piece.stripDepth,piece.w,height);
      return {...whole,strips,minDepth:Math.min(...strips.map(s=>s.depth)),runs:new Map()};
    }
    return piece.stripDepth?stripPiece(whole,piece.stripDepth,piece.w,height):whole;
  });
}
// N3b: a slanted rail / wall picture has ONE depth in the old data, so a hero who stands behind its lower end was drawn in front of it.  `stripDepth:{unit,depths}` cuts the picture into vertical strips of `unit` world units
// of the same picture and gives each strip its measured or traced ground depth.
export function stripPiece(whole,{unit,depths},w,height){
  return depths.map((d,i)=>{
    const a=i*unit/w,b=Math.min(1,(i+1)*unit/w);
    return {...whole,x:whole.x+whole.w*a,w:whole.w*(b-a),depth:d/height,crop:{a,b}};
  });
}

// A foot level with the base is covered in both border renderers.
export const compareSceneryDepth = (a,b,aForeground,bForeground) =>
  a-b || Number(!!aForeground)-Number(!!bForeground);

// Coalesce consecutive slices only while every actor stays on the same
// side of both bases. Keep the same cached objects for PF3's still rasters.
// Foreground ties retain their original order, actor ties go behind the rail.
export function railRuns(rail,depths){
  const {strips,minDepth,depth:maxDepth,runs}=rail;
  const cuts=depths.filter(d=>d>minDepth&&d<=maxDepth);
  if(!cuts.length&&!rail.breaks?.size)return [rail];
  const result=[];
  let start=0;
  for(let i=1;i<=strips.length;i++){
    if(i<strips.length&&!rail.breaks?.has(i)&&
        !cuts.some(d=>(strips[i-1].depth>=d)!==(strips[i].depth>=d)))continue;
    const key=start*strips.length+i;
    let run=runs.get(key);
    if(!run){
      const first=strips[start],last=strips[i-1];
      run={...first,w:last.x+last.w-first.x,crop:{a:first.crop.a,b:last.crop.b}};
      runs.set(key,run);
    }
    result.push(run);
    start=i;
  }
  return result;
}

function prepareScenery({terrain,foreground,detail},width,height){
  if(!foreground.some(p=>p.baked))return {terrain,foreground};
  // Baked pixels already exist on the ground. Keep them where they cover
  // independently painted scenery (notably swaying trees and the rest hut).
  const original=foreground.filter(p=>!p.baked);
  for(const piece of foreground){
    if(!piece.baked)continue;
    if(piece.strips)piece.breaks=new Set();
    for(const other of original){
      if(other.depth>piece.depth)continue;
      if(other.exclude){
        const [l,t,r,b]=other.exclude;
        if(piece.x>=l&&piece.x+piece.w<=r&&piece.y>=t&&piece.y+piece.h<=b)continue;
      }
      const pad=other.tree?Math.max(other.w*width,other.h*height)*.25:0;
      if(other.x+other.w+pad/width<piece.x||other.x-pad/width>piece.x+piece.w||
        other.y+other.h+pad/height<piece.y||other.y-pad/height>piece.y+piece.h)continue;
      if(!detail.length)piece.keep=true;
      if(!piece.strips||other.depth<piece.minDepth)continue;
      const side=s=>Math.sign(s.depth-other.depth);
      for(let i=1;i<piece.strips.length;i++){
        if(side(piece.strips[i-1])!==side(piece.strips[i]))piece.breaks.add(i);
      }
    }
  }
  // Preserve paint order against the pavilion and leaves. When an actor
  // comes near, move the paint below the actors as one sorted backdrop.
  // Cache both variants so a stationary camera can reuse its raster.
  detail.sort((a,b)=>a.depth-b.depth);
  for(const piece of detail)piece.backdrop={...piece,depth:-1};
  // Conservative horizontal and shadow extents of the largest route sprite.
  return {terrain,foreground:detail.concat(foreground),padX:90/width,padY:26/height};
}

export function visibleScenery(scenery,actors,map,viewport){
  if(!scenery.padX)return scenery.foreground;
  const {padX,padY}=scenery;
  const depths=actors.map(a=>a.p[1]);
  const visible=[];
  for(const piece of scenery.foreground){
    const {x,y,w,h,depth}=piece;
    const pad=piece.tree?Math.max(w*map.w,h*map.h)*.25:0;
    if(map.x+x*map.w>=viewport.width+pad||map.y+y*map.h>=viewport.height+pad||
      map.x+(x+w)*map.w<=-pad||map.y+(y+h)*map.h<=-pad)continue;
    if(piece.backdrop||piece.baked&&!piece.keep){
      const near=actors.some(({p})=>p[1]<=depth&&p[1]>=y-padY&&p[0]>=x-padX&&p[0]<=x+w+padX);
      if(piece.backdrop){visible.push(near?piece.backdrop:piece);continue;}
      if(!near)continue;
    }
    if(piece.strips)visible.push(...railRuns(piece,depths));
    else visible.push(piece);
  }
  return visible;
}

export function sceneryFaded(piece,hero){
  if(!hero)return false;
  return Number.isFinite(piece.rootX)&&Math.abs(hero[0]-piece.rootX)<piece.w*.45
    &&hero[1]<piece.depth&&hero[1]>piece.y;
}

export function sceneryOpacity(piece,hero){
  return sceneryFaded(piece,hero) ? .4 : 1;
}

const sceneryDone=new WeakSet(),sceneryCount=new WeakMap();
/** FB6-T1: pictures of a route decoded so far (for the loading page's bar); `ready` once the whole scene can be drawn. */
export const routeSceneryProgress=scenery=>({ready:sceneryDone.has(scenery),done:sceneryCount.get(scenery)||0,total:scenery.tiles.length+scenery.layers.length+(scenery.detail?.length||0)});
let currentScenery;
export function loadRouteScenery(scenery){
  // A bitmap owns its pixels. Keep only the current route in the cache.
  // Existing views retain their own references until they are closed.
  if(currentScenery && currentScenery!==scenery){
    loadedScenery.delete(currentScenery);
    sceneryDone.delete(currentScenery);
    sceneryCount.delete(currentScenery);
  }
  currentScenery=scenery;
  if(loadedScenery.has(scenery))return loadedScenery.get(scenery);
  sceneryCount.set(scenery,0);
  const {size:[width,height],tiles,layers,detail=[],treeUnit=1}=scenery;
  const load=piece=>{
    const result=loadPiece(piece,width,height,treeUnit).then(loaded=>{if(loadedScenery.get(scenery)===pending)sceneryCount.set(scenery,sceneryCount.get(scenery)+1);return loaded;});
    if(!scenery.backdrop?.has(piece))return result;
    // Preserve the relative paint order of overlapping colour strips.
    return result.then(loaded=>{
      for(const part of Array.isArray(loaded)?loaded:[loaded])part.depth-=1;
      return loaded;
    });
  };
  // Limit simultaneous full-resolution decodes without changing depth order.
  // A failed attempt must not continue publishing progress into a retry.
  const pieces=[...tiles,...layers,...detail], decoded=new Array(pieces.length);
  let cursor=0;
  async function worker(){
    while(cursor<pieces.length){
      const index=cursor++;
      decoded[index]=await load(pieces[index]);
    }
  }
  const pending=Promise.all(Array.from({length:Math.min(5,pieces.length)},worker))
    .then(()=>[decoded.slice(0,tiles.length),decoded.slice(tiles.length,tiles.length+layers.length),decoded.slice(tiles.length+layers.length)])
    .then(([terrain,foreground,detail])=>prepareScenery({terrain:terrain.flat(),foreground:foreground.flat(),detail:detail.flat()},width,height))
    .then(ready=>{if(loadedScenery.get(scenery)===pending)sceneryDone.add(scenery);return ready;})
    .catch(error=>{cursor=pieces.length;if(loadedScenery.get(scenery)===pending)loadedScenery.delete(scenery);throw error;});
  loadedScenery.set(scenery,pending);
  return pending;
}

const terrainCanvases=new LossWeakMap();
const TERRAIN_CACHE_PIXELS=16_000_000;

function drawTerrainImage(ctx,piece,x,y,w,h){
  const {image,source}=piece;
  if(source){
    const [sx,sy,sw,sh]=source,iw=image.naturalWidth||image.width,ih=image.naturalHeight||image.height;
    ctx.drawImage(image,sx*iw,sy*ih,sw*iw,sh*ih,x,y,w,h);
  }else ctx.drawImage(image,x,y,w,h);
}

/** The camera translates finished tiles without resampling their source on each
 * frame. Bake at the actual backing density once the camera finishes zooming. */
export function drawRouteTerrain(ctx,pieces,map,viewport,dpr,stable){
  if(!stable||!ctx.canvas?.width||typeof document==='undefined'){
    for(const piece of pieces)drawSceneryPiece(ctx,piece,map,viewport);
    return;
  }
  const key=`${map.w}:${map.h}:${dpr}`;
  let cache=terrainCanvases.get(ctx);
  if(cache?.key!==key){
    cache={key,pixels:0,tiles:new Map()};
    terrainCanvases.set(ctx,cache);
  }
  const visible=piece=>map.x+(piece.x+piece.w)*map.w>0&&map.y+(piece.y+piece.h)*map.h>0
    &&map.x+piece.x*map.w<viewport.width&&map.y+piece.y*map.h<viewport.height;
  // Round map edges and translation separately in backing pixels. The tile size
  // stays constant during a pan, and adjacent pieces share the same edge.
  const ox=Math.round(map.x*dpr),oy=Math.round(map.y*dpr),mw=map.w*dpr,mh=map.h*dpr;
  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  let built=false;
  for(const piece of pieces){
    if(!visible(piece))continue;
    const left=Math.round(piece.x*mw),top=Math.round(piece.y*mh);
    const width=Math.round((piece.x+piece.w)*mw)-left,height=Math.round((piece.y+piece.h)*mh)-top;
    if(width<1||height<1)continue;
    let tile=cache.tiles.get(piece);
    if(!tile&&!built){
      const pixels=width*height;
      if(pixels<=TERRAIN_CACHE_PIXELS&&width<=4096&&height<=4096){
        for(const [old,canvas] of cache.tiles){
          if(cache.pixels+pixels<=TERRAIN_CACHE_PIXELS)break;
          if(!visible(old)){
            cache.pixels-=canvas.width*canvas.height;
            cache.tiles.delete(old);
          }
        }
        if(cache.pixels+pixels<=TERRAIN_CACHE_PIXELS){
          tile=document.createElement('canvas');tile.width=width;tile.height=height;
          const raster=tile.getContext('2d');
          raster.imageSmoothingEnabled=true;raster.imageSmoothingQuality=getGraphicsMode()==='performance'?'low':'high';
          drawTerrainImage(raster,piece,0,0,width,height);
          cache.pixels+=pixels;built=true;
        }
      }
    }
    if(tile){
      cache.tiles.delete(piece);cache.tiles.set(piece,tile);
      ctx.drawImage(tile,ox+left,oy+top);
    }else{
      ctx.imageSmoothingQuality=getGraphicsMode()==='performance'?'low':'high';
      drawTerrainImage(ctx,piece,ox+left,oy+top,width,height);
    }
  }
  ctx.restore();
}
/** fx = {time (ms, the view's own clock - it stands still while paused), reduced}: a tree piece sways unless motion is reduced. */
export function drawSceneryPiece(ctx,piece,{x,y,w,h},viewport,hero=null,fx=null){
  const left=x+piece.x*w,top=y+piece.y*h;
  const right=x+(piece.x+piece.w)*w,bottom=y+(piece.y+piece.h)*h;
  if(right<=0||bottom<=0||left>=viewport.width||top>=viewport.height)return;
  // Round the shared edges so adjacent tiles meet at the same destination pixel.
  if(piece.tree&&fx&&!fx.reduced){
    // draw in the scenery's own units (the 5016-wide picture): the wind of tree-wind.js is tuned on map units, so every tree feels the same gust whatever the zoom
    const t=piece.tree,sx=w/t.mapW,sy=h/t.mapH;
    ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);
    drawSwayingTree(ctx,piece.image,t.x,t.y,t.w,t.h,fx.time,t.x+t.w/2,t.y+t.h);
    ctx.restore();return;
  }
  const x0=Math.round(left),y0=Math.round(top);
  // The original image and its strip depths stay intact across the four
  // edges of a baked replacement. Only clip strips intersecting the seam.
  let clipped=false;
  if(piece.exclude){
    const [l,t,r,b]=piece.exclude;
    const x1=Math.round(x+l*w),x2=Math.round(x+r*w),y1=Math.round(y+t*h),y2=Math.round(y+b*h);
    if(x0>=x1&&y0>=y1&&Math.round(right)<=x2&&Math.round(bottom)<=y2)return;
    if(right>x1&&left<x2&&bottom>y1&&top<y2){
      ctx.save();clipped=true;
      ctx.beginPath();ctx.rect(x0,y0,Math.round(right)-x0,Math.round(bottom)-y0);
      ctx.rect(x1,y1,x2-x1,y2-y1);ctx.clip('evenodd');
    }
  }
  const opacity=sceneryOpacity(piece,hero);
  if(opacity<1){ctx.save();ctx.globalAlpha=opacity;}
  // 3x source pixels are already close to the final camera scale. Avoid
  // building a high-quality downsample of the whole image for every strip.
  const quality=piece.baked&&ctx.imageSmoothingQuality;
  if(quality)ctx.imageSmoothingQuality='low';
  if(piece.crop){const iw=piece.image.naturalWidth||piece.image.width,ih=piece.image.naturalHeight||piece.image.height;   // N3b: one strip of a depth-striped picture
    ctx.drawImage(piece.image,piece.crop.a*iw,0,(piece.crop.b-piece.crop.a)*iw,ih,x0,y0,Math.round(right)-x0,Math.round(bottom)-y0);}
  else drawTerrainImage(ctx,piece,x0,y0,Math.round(right)-x0,Math.round(bottom)-y0);
  if(quality)ctx.imageSmoothingQuality=quality;
  if(opacity<1)ctx.restore();
  if(clipped)ctx.restore();
}
