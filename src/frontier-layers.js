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

const overlaps=([left,top,right,bottom],w,h,pad=0)=>right>-pad&&bottom>-pad&&left<w+pad&&top<h+pad;

/** FPS53: how far outside the view still scenery is painted (CSS px), so that a walking camera only moves the raster. */
export const STILL_PAN=96;

/** FPS53: may a still raster painted for `cache` be moved to this frame instead of repainted? `run` is the run this frame
 *  asks for, [dx,dy] how far the picture moved since the paint. */
export function reusableRun(cache,sig,run,dx,dy,width,height) {
  if(!cache||!same(cache.sig,sig))return false;
  const [rx0,ry0,rx1,ry1]=cache.region;
  const painted=new Map(cache.items.map(item=>[item.still,item]));
  for(const item of run){
    const old=painted.get(item.still);
    painted.delete(item.still);
    if(!overlaps(item.bounds,width,height))continue;
    if(!old||old.variant!==item.variant)return false;
    const [l,t,r,b]=item.bounds;
    // every visible pixel of the item has to be inside what was painted
    if(Math.max(l,0)<rx0+dx-1||Math.max(t,0)<ry0+dy-1||Math.min(r,width)>rx1+dx+1||Math.min(b,height)>ry1+dy+1)return false;
  }
  // Anything else on the raster must have left the view: it may now belong to another run, or be gone.
  for(const {bounds:[l,t,r,b]} of painted.values()){
    if(overlaps([l+dx,t+dy,r+dx,b+dy],width,height))return false;
  }
  return true;
}
const same=(a,b)=>a?.length===b.length&&a.every((value,i)=>value===b[i]);

/** Device pixels of road per backdrop texel. */
const BACKDROP=4;

/** FPS53: one CSS blend mode anywhere on the page takes Chrome off its overlay path, and at 2x every frame is then
 *  recomposed in full (Intel UHD 630: 20-30 FPS instead of 55-60). So the lamps' screen light is not blended by the
 *  page: this small canvas turns it into an ordinary premultiplied layer. screen(d,s) = d(1-s)+s, and a normal layer
 *  (C,a) gives d(1-a)+C; with a = the light's brightness and d read from a small copy of the road under the dusk,
 *  C = s+d(a-s) gives the same colour. C may exceed a (an additive part) - the compositor's one-to-(1-a) does that.
 *  Returns null without WebGL; the CSS blend then stays. */
export function lampLayer() {
  const canvas=document.createElement('canvas');
  canvas.dataset.frontierLayer='lamp';
  const gl=canvas.getContext('webgl',{antialias:false,depth:false,stencil:false});
  if(!gl)return null;
  const program=gl.createProgram();
  for(const [type,source] of [
    [gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}'],
    [gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D road,dusk,spill;uniform vec4 at;varying vec2 v;void main(){vec3 s=texture2D(spill,v).rgb;vec4 k=texture2D(dusk,v);vec3 d=k.rgb+texture2D(road,v*at.xy+at.zw).rgb*(1.-k.a);float a=dot(s,vec3(.3,.5,.2));gl_FragColor=vec4(max(s+d*(a-s),0.),a);}']]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
  const p=gl.getAttribLocation(program,'p');
  gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const textures=['road','dusk','spill'].map((name,unit)=>{
    gl.uniform1i(gl.getUniformLocation(program,name),unit);
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const [key,value] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],
      [gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,key,value);
    return unit;
  });
  const place=gl.getUniformLocation(program,'at');
  const upload=(unit,source)=>{
    gl.activeTexture(gl.TEXTURE0+textures[unit]);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
  };
  const road=document.createElement('canvas'),roadCtx=road.getContext('2d');
  let painted,dressed,dressedAt=0;
  return {
    canvas,
    lost:()=>gl.isContextLost(),
    /** ground = the road raster, revision = how often it was painted; [x,y,w,h] = where it lies on a view of W x H.
     *  over = the still scenery standing on it, back to front, in the ground raster's pixels. */
    draw({ground,revision,x,y,w,h,over=[],now=0},W,H,dusk,spill){
      const dressing=over.map(o=>o.canvas.revision).join();
      // The road copy follows every new road raster; scenery coming into view is added a few times a second.
      if(painted!==revision||dressed!==dressing&&Math.abs(now-dressedAt)>=250){
        painted=revision;dressed=dressing;dressedAt=now;
        const cols=Math.ceil(ground.width/BACKDROP),rows=Math.ceil(ground.height/BACKDROP);
        if(road.width!==cols)road.width=cols;
        if(road.height!==rows)road.height=rows;
        roadCtx.imageSmoothingEnabled=true;roadCtx.imageSmoothingQuality='medium';
        roadCtx.drawImage(ground,0,0,cols,rows);
        const sx=cols/ground.width,sy=rows/ground.height;
        for(const o of over)roadCtx.drawImage(o.canvas,o.x*sx,o.y*sy,o.w*sx,o.h*sy);
        upload(0,road);
      }
      upload(1,dusk);upload(2,spill);
      // four output pixels across each texel of the light maps
      const cols=spill.width*4,rows=spill.height*4;
      if(canvas.width!==cols)canvas.width=cols;
      if(canvas.height!==rows)canvas.height=rows;
      gl.viewport(0,0,cols,rows);
      gl.uniform4f(place,W/w,H/h,-x/w,-y/h);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    },
    destroy(){gl.getExtension('WEBGL_lose_context')?.loseContext();canvas.remove();},
  };
}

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

  let lamp=null,lights=null;

  function surface(kind) {
    const canvas=document.createElement('canvas');
    canvas.dataset.frontierLayer=kind;
    host.append(canvas);
    return {canvas,ctx:canvas.getContext('2d')};
  }

  function unlamp(){
    if(lamp&&lights)lights[1].style.display='';
    lamp?.destroy();lamp=null;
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
    layer.canvas.revision=(layer.canvas.revision||0)+1;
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
      spill.style.mixBlendMode='screen';   // the fallback without WebGL
      lights=[dusk,spill];
      lamp=lampLayer();
      if(lamp){
        lamp.canvas.style.zIndex=9999;
        lamp.canvas.style.width=lamp.canvas.style.height='100%';
        host.append(lamp.canvas);
        spill.style.display='none';
      }
    },
    /** FPS53: after the frame is painted, lay the lamps' light over it without a blend mode. */
    present(){
      if(!lamp||!ground.placement)return;
      if(lamp.lost()){unlamp();return;}   // back to the CSS blend for the rest of this visit
      const [x,y,w,h,density]=ground.placement,ratio=dpr/units;
      const over=still.filter(layer=>!layer.canvas.hidden).sort((a,b)=>a.placement[5]-b.placement[5]).map(({canvas,placement:[sx,sy,sw,sh,d]})=>{
        const k=density/d;
        return {canvas,x:sx*k-x,y:sy*k-y,w:sw*k,h:sh*k};
      });
      lamp.draw({ground:ground.canvas,revision:ground.canvas.revision,x,y,w,h,over,now:performance.now()},width*ratio,height*ratio,...lights);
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
      let z=3,m=0,run=[],ahead=[];
      let sprites=[],spriteDensity,spriteBounds,spriteArea=0;
      const used=new Set(),pan=STILL_PAN*units;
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
      // Prefer the raster that already holds this run: a run that appears or splits must not repaint all the later ones.
      const stillLayer=lead=>{
        let layer=still.find(l=>!used.has(l)&&l.cache?.items.some(item=>item.still===lead.still))
          ??still.find(l=>!used.has(l));
        if(!layer){layer=surface('scenery');still.push(layer);}
        used.add(layer);
        return layer;
      };
      const flush=()=>{
        if(!run.length)return;
        const layer=stillLayer(run.find(item=>overlaps(item.bounds,width,height))??run[0]);
        const density=Math.min(1.5,dpr),scale=density/units;
        const sig=[scale,map.w,map.h,epoch,run[0].smoothing??true];
        // The map origin in device pixels, rounded exactly like the ground raster.
        const mx=Math.round(map.x*dpr/units),my=Math.round(map.y*dpr/units);
        const {cache}=layer;
        const dx=cache?(mx-cache.mx)*units/dpr:0,dy=cache?(my-cache.my)*units/dpr:0;
        if(reusableRun(cache,sig,run,dx,dy,width,height)){
          const [x,y,w,h]=cache.rect;
          place(layer,[x+dx*scale,y+dy*scale,w,h],density,z++);
        }else{
          let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
          for(const {bounds:[x0,y0,x1,y1]} of run){
            left=Math.min(left,x0);top=Math.min(top,y0);right=Math.max(right,x1);bottom=Math.max(bottom,y1);
          }
          const x=Math.floor(Math.max(-pan,left)*scale),y=Math.floor(Math.max(-pan,top)*scale);
          const w=Math.ceil(Math.min(width+pan,right)*scale)-x,h=Math.ceil(Math.min(height+pan,bottom)*scale)-y;
          place(layer,[x,y,w,h],density,z++);
          const ctx=clear(layer,w,h,scale,x,y);
          for(const item of run){
            ctx.imageSmoothingEnabled=item.smoothing??true;
            ctx.imageSmoothingQuality=getGraphicsMode()==='performance'?'low':'high';
            item.paint(ctx);
          }
          layer.cache={sig,mx,my,rect:[x,y,w,h],region:[x/scale,y/scale,(x+w)/scale,(y+h)/scale],
            items:run.map(({still:key,variant,bounds})=>({still:key,variant,bounds}))};
        }
        run=[];
      };
      for(const item of items){
        if(item.still&&item.live){
          // A picture that changes on its own clock (a swaying tree) keeps a raster to itself.
          if(!overlaps(item.bounds,width,height))continue;
          flushSprites();flush();ahead=[];run.push(item);flush();
          continue;
        }
        if(item.still){
          if(!overlaps(item.bounds,width,height,pan))continue;
          // Scenery still out of sight rides along with its neighbours; it does not cut the sprite batch.
          if(!overlaps(item.bounds,width,height)){(run.length?run:ahead).push(item);continue;}
          flushSprites();run.push(...ahead,item);ahead=[];continue;
        }
        if(!overlaps(item.bounds,width,height))continue;
        flush();ahead=[];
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
      for(const layer of still)if(!used.has(layer))layer.canvas.hidden=true;
    },
    destroy(){unlamp();host.remove();},
  };
}
