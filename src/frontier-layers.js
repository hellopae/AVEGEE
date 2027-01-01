import {getGraphicsMode} from './graphics-setting.js';
import {gpuLossEpoch} from './gpu-budget.js';

/** Bounds include the lean, walk frame overhang and contact shadow. */
export function frontierSpriteBounds(x,y,h) {
  return [x-h*1.25,y-h*1.65,x+h*1.25,y+h*.35];
}

/** PF6: setting a canvas size throws its GPU texture away. Walking actors and swaying trees change their bounds by a few
 *  pixels every frame (about eight new textures a frame near the border mouth), so keep the backing while the content fits
 *  and is not far smaller; round a new one up (48 px is a whole number of CSS px at 1.5x and 2x). The margin is transparent. */
export function layerSize(have,need,step=48) {
  return have>=need && have<need+2*step ? have : Math.ceil(need/step)*step;
}

const overlaps=([left,top,right,bottom],w,h)=>right>0&&bottom>0&&left<w&&top<h;
const same=(a,b)=>a?.length===b.length&&a.every((value,i)=>value===b[i]);

export function syncFrontierLayers(input,dpr,layers,lit=false) {
  // Lit sprites need individual surfaces for source-atop even at 1x.
  if(dpr>1||lit)return layers??createFrontierLayers(input);
  layers?.destroy();
  return null;
}

/** The input canvas stays in layout. Visual canvases share its coordinates and
 * never receive pointer events. The courtyard still draws in its backing units. */
function createFrontierLayers(input) {
  const host=document.createElement('div');
  host.className='frontier-layers';
  host.setAttribute('aria-hidden','true');
  input.after(host);

  function surface(kind) {
    const canvas=document.createElement('canvas');
    canvas.dataset.frontierLayer=kind;
    host.append(canvas);
    return {canvas,ctx:canvas.getContext('2d')};
  }

  const ground=surface('ground'),base=surface('base-fx'),weather=surface('weather');
  const moving=[],still=[],captions=new Map();
  let width,height,dpr,units,epoch,groundKey,groundX,groundY;

  function place(layer,rect,density,z) {
    const {canvas}=layer,[x,y]=rect;
    // Only the actor and scenery rasters change size from frame to frame; the full-view layers keep their exact size.
    const grow=/^(sprite|scenery)$/.test(canvas.dataset.frontierLayer);
    const w=grow?layerSize(canvas.width,rect[2]):rect[2],h=grow?layerSize(canvas.height,rect[3]):rect[3];
    if(canvas.width!==w)canvas.width=w;
    if(canvas.height!==h)canvas.height=h;
    const placement=[x,y,w,h,density,z];
    if(!same(layer.placement,placement)){
      canvas.style.width=w/density+'px';
      canvas.style.height=h/density+'px';
      canvas.style.transform='translate('+x/density+'px,'+y/density+'px)';
      canvas.style.zIndex=z;
      layer.placement=placement;
    }
    if(canvas.hidden)canvas.hidden=false;
  }

  function clear(layer,w,h,scale,x=0,y=0) {
    const {ctx}=layer;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,layer.canvas.width,layer.canvas.height);
    ctx.setTransform(scale,0,0,scale,-x,-y);
    return ctx;
  }

  function fx(layer,z) {
    const density=Math.min(1,dpr),scale=density/units;
    const w=Math.round(width*scale),h=Math.round(height*scale);
    place(layer,[0,0,w,h],density,z);
    const ctx=clear(layer,w,h,scale);
    // The layer has just been placed. Reading clientWidth here would force
    // layout for the entire stack of translated scenery and actor canvases.
    ctx.weatherWidth=w/density;
    ctx.weatherHeight=h/density;
    ctx.imageSmoothingQuality='low';
    return ctx;
  }

  return {
    begin(w,h,density,coordinateDpr=1) {
      width=w;height=h;dpr=density;units=coordinateDpr;epoch=gpuLossEpoch();
    },
    ground(map,source,paint) {
      const scale=dpr/units;
      const w=Math.round(width*scale),h=Math.round(height*scale);
      // Keep a border around the ground raster so a pan can usually translate
      // the existing texture rather than repaint terrain at display density.
      const padX=map.w>width?Math.min(192,Math.ceil((map.w-width)*scale/2)):0;
      const padY=map.h>height?Math.min(192,Math.ceil((map.h-height)*scale/2)):0;
      const key=[source,w,h,padX,padY,map.w,map.h,dpr,units,epoch];
      const x=Math.round(map.x*scale),y=Math.round(map.y*scale);
      if(!same(groundKey,key)||Math.abs(x-groundX)>padX||Math.abs(y-groundY)>padY){
        groundKey=key;groundX=x;groundY=y;
        const bw=w+2*padX,bh=h+2*padY;
        place(ground,[-padX,-padY,bw,bh],dpr,0);
        const ctx=clear(ground,bw,bh,scale);
        ctx.imageSmoothingEnabled=true;
        ctx.imageSmoothingQuality=getGraphicsMode()==='performance'?'low':'high';
        paint(ctx,{...map,x:(x+padX)/scale,y:(y+padY)/scale},{width:bw/scale,height:bh/scale},scale);
      }
      place(ground,[x-groundX-padX,y-groundY-padY,w+2*padX,h+2*padY],dpr,0);
    },
    // The veil already has its own low-resolution backing. Let the browser
    // scale it between ground and markers, without a viewport-sized copy.
    veil(canvas,{ox,oy,w,h}){
      if(canvas.parentElement!==host){
        canvas.dataset.frontierLayer='veil';
        canvas.style.zIndex=1;
        host.append(canvas);
      }
      canvas.style.width=w/units+'px';
      canvas.style.height=h/units+'px';
      canvas.style.transform='translate('+ox/units+'px,'+oy/units+'px)';
    },
    // Route lights span all depth runs. Keep the maps at their native
    // resolution and let the compositor scale and blend below the HUD.
    routeLight(dusk,spill){
      if(dusk.parentElement===host)return;
      for(const [canvas,name,z] of [[dusk,'dusk',9998],[spill,'spill',9999]]){
        canvas.dataset.frontierLayer=name;
        canvas.style.width=canvas.style.height='100%';
        canvas.style.zIndex=z;
        host.append(canvas);
      }
      spill.style.mixBlendMode='screen';
    },
    base:()=>fx(base,2),
    weather:()=>fx(weather,10000),
    caption(name,text,x,y,size,z,paint) {
      let layer=captions.get(name);
      if(!text){if(layer)layer.canvas.hidden=true;return;}
      if(!layer){layer=surface('caption');captions.set(name,layer);}
      const scale=dpr/units;
      const halfWidth=layer.ctx.measureText(text).width; // leave room for the styled font and its outline
      const left=Math.max(0,Math.floor((x-Math.max(halfWidth,text.length*size*.65)-4)*scale));
      const right=Math.min(Math.round(width*scale),Math.ceil((x+Math.max(halfWidth,text.length*size*.65)+4)*scale));
      const top=Math.max(0,Math.floor((y-size-4)*scale)),bottom=Math.min(Math.round(height*scale),Math.ceil((y+size+4)*scale));
      const w=right-left,h=bottom-top;
      if(w<1||h<1){layer.canvas.hidden=true;return;}
      const key=[text,scale,x,y,size,left,top,w,h,epoch];
      place(layer,[left,top,w,h],dpr,z);
      if(!same(layer.key,key)){
        paint(clear(layer,w,h,scale,left,top));
        layer.key=key;
      }
    },
    /** Bake consecutive scenery in the original back-to-front order, up to a
     * sprite or swaying tree that can cover it. */
    depth(items,map) {
      let z=3,m=0,s=0,run=[];
      let sprites=[],spriteDensity,spriteBounds,spriteArea=0;
      const flushSprites=()=>{
        if(!sprites.length)return;
        const layer=moving[m]??(moving[m]=surface('sprite'));m++;
        const scale=spriteDensity/units;
        const [left,top,right,bottom]=spriteBounds;
        const x=Math.floor(left*scale),y=Math.floor(top*scale);
        const w=Math.ceil((right-left)*scale)+1,h=Math.ceil((bottom-top)*scale)+1;
        place(layer,[x,y,w,h],spriteDensity,z++);
        const ctx=clear(layer,w,h,scale,x,y);
        for(const item of sprites){
          ctx.save();
          ctx.imageSmoothingEnabled=item.smoothing??true;
          ctx.imageSmoothingQuality=getGraphicsMode()==='performance'?'low':'high';
          item.paint(ctx);
          ctx.restore();
        }
        sprites=[];spriteArea=0;
      };
      const flush=()=>{
        if(!run.length)return;
        const layer=still[s]??(still[s]=surface('scenery'));s++;
        const density=Math.min(1.5,dpr),scale=density/units;
        let left=width,top=height,right=0,bottom=0;
        for(const {bounds:[x0,y0,x1,y1]} of run){
          left=Math.min(left,x0);top=Math.min(top,y0);right=Math.max(right,x1);bottom=Math.max(bottom,y1);
        }
        const x=Math.max(0,Math.floor(left*scale)),y=Math.max(0,Math.floor(top*scale));
        const w=Math.ceil(Math.min(width,right)*scale)-x,h=Math.ceil(Math.min(height,bottom)*scale)-y;
        const key=[x,y,w,h,scale,Math.round(map.x*scale),Math.round(map.y*scale),map.w,map.h,epoch,...run.flatMap(item=>[item.still,item.variant])];
        place(layer,[x,y,w,h],density,z++);
        if(!same(layer.key,key)){
          const ctx=clear(layer,w,h,scale,x,y);
          for(const item of run){
            ctx.imageSmoothingEnabled=item.smoothing??true;
            ctx.imageSmoothingQuality=getGraphicsMode()==='performance'?'low':'high';
            item.paint(ctx);
          }
          layer.key=key;
        }
        run=[];
      };
      for(const item of items){
        if(!overlaps(item.bounds,width,height))continue;
        if(item.still){flushSprites();run.push(item);continue;}
        flush();
        const density=item.soft?Math.min(1.5,dpr):dpr;
        const [left,top,right,bottom]=item.bounds;
        const area=(right-left)*(bottom-top);
        // A masked actor erases pixels from its own surface. Keep its neighbours separate.
        if(item.isolated||sprites[0]?.isolated)flushSprites();
        if(sprites.length){
          const [l,t,r,b]=spriteBounds;
          const merged=[Math.min(l,left),Math.min(t,top),Math.max(r,right),Math.max(b,bottom)];
          const mergedArea=(merged[2]-merged[0])*(merged[3]-merged[1]);
          // Share a canvas only when the draw order and raster density agree.
          // Cap overdraw so spread-out actors don't rebuild a viewport-sized layer.
          if(density!==spriteDensity||mergedArea>1.25*(spriteArea+area))flushSprites();
          else spriteBounds=merged;
        }
        if(!sprites.length){spriteDensity=density;spriteBounds=item.bounds;}
        sprites.push(item);spriteArea+=area;
      }
      flushSprites();
      flush();
      for(let i=m;i<moving.length;i++)moving[i].canvas.hidden=true;
      for(let i=s;i<still.length;i++)still[i].canvas.hidden=true;
    },
    destroy:()=>host.remove(),
  };
}
