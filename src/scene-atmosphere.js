import {getGraphicsMode,onGraphicsChange} from './graphics-setting.js';
import {drawMapWeather,drawBiomeWeather,drawSceneLava,weatherEnabled,weatherBudget,viewMetrics,MAP_FX} from './map-ambient.js';
import {createArenaBlend} from './blend-compose.js';
import {heldArena, moveWhenShown} from './battle-hold.js';
import {onBeat, BEAT_ON} from './battle-beat.js';
import {SCENE_FX,createSceneFluid,loadSceneFxLayout,sceneFxLayoutNow,sceneFxFor,sceneFxKey,sceneFxFile} from './scene-fluid-fx.js';
export const ATMOSPHERE = Object.freeze({maxCanvasPixels:900000,maxParticles:160,mobileParticles:70,frameMs:33});
// FB2-1: the two lamps by the civic stair stood on top of the rock (1720,1200 / 2115,1200); moved to the foot of the stair where the owner arrows point (still on blocked margin)
export const TH_ATMOS_LAMPS=Object.freeze([{x:1764,y:1247,w:44},{x:1937,y:1240,w:44}].map(Object.freeze));
export const TH_LAMP_ART='img/theme-v4/town-lamp-gold-th-v1.webp';
export const SCENE_EFFECTS=Object.freeze({
 th:Object.freeze(['cloud','leaves','lava']),asia:Object.freeze(['cloud','leaves','light','lava']),
 west:Object.freeze(['cloud','fog','snow']),cyberhell:Object.freeze(['cloud','rain','lightning']),
});
const backgrounds=new Map();
function sceneBackground(world){
 const source=(world.classList?.contains?.('arena-painted') ? world.style.backgroundImage : getComputedStyle(world).backgroundImage).match(/url\(["']?(.*?)["']?\)/)?.[1];if(!source)return null;
 // The performance arena already owns a full-resolution decoded surface.
 // Fluid masks can sample it without loading a second copy of the floor.
 const painting=world.querySelector?.(':scope > canvas.arena-painting');
 if(painting?.width && painting.height){
  painting.src=source;painting.complete=true;
  painting.naturalWidth=painting.width;painting.naturalHeight=painting.height;
  return painting;
 }
 if(!backgrounds.has(source)){const image=new Image();image.src=source;backgrounds.set(source,image);}
 return backgrounds.get(source);
}
export function sceneBackgroundBox(W,H,sw,sh,position='50% 50%'){
 const scale=Math.max(W/sw,H/sh),w=sw*scale,h=sh*scale,parts=position.split(/\s+/);
 const fraction=v=>v==='center'?.5:v==='left'||v==='top'?0:v==='right'||v==='bottom'?1:parseFloat(v)/100;
 return {x:(W-w)*(fraction(parts[0])||0),y:(H-h)*(Number.isFinite(fraction(parts[1]))?fraction(parts[1]):.5),w,h};
}
export function drawThaiLeaves(ctx,time,W,H,reduced=false){
 if(reduced)return 0;const count=12,t=time/1000;ctx.save();
 for(let i=0;i<count;i++){
  const x=((i*.173*W+t*(13+i%4*3))%W),y=((i*.283*H+t*(18+i%3*5))%H),size=4+i%4;
  ctx.save();ctx.translate(x,y);ctx.rotate(t*.6+i);ctx.globalAlpha=.42;ctx.fillStyle=i%2?'#b66c3d':'#d3a24b';
  ctx.beginPath();ctx.moveTo(-size,0);ctx.quadraticCurveTo(0,-size*.7,size,0);ctx.quadraticCurveTo(0,size*.5,-size,0);ctx.fill();ctx.restore();
 }
 ctx.restore();return count;
}
const active=new WeakMap(),fraction=n=>n-Math.floor(n),noise=n=>fraction(Math.sin(n*127.1+311.7)*43758.5453);
export function atmosphereBudget(width,height,dpr=1){return Math.min(ATMOSPHERE.maxParticles,Math.max(24,Math.round(ATMOSPHERE.maxParticles*Math.min(1,width*height/900000)/Math.max(1,dpr/1.5))));}
/** Soft snow lies on validated floor only. No images/pixels/masks are read back in this draw. */
export function drawSnowGround(ctx,W,H,{validAt=()=>true,area=[0,0,1,1],strength=.25,fits}={}){
 const view=viewMetrics(ctx,W,H);if(!view)return;const [ax,ay,bx,by]=area,cell=110;
 ctx.save();ctx.fillStyle='#f1f8ff';let drawn=0;
 for(let row=Math.floor(Math.max(view.y,ay*H)/cell);row<=Math.ceil(Math.min(view.y+view.h,by*H)/cell)&&drawn<120;row++)for(let col=Math.floor(Math.max(view.x,ax*W)/cell);col<=Math.ceil(Math.min(view.x+view.w,bx*W)/cell)&&drawn<120;col++){
  const id=row*73+col,x=(col+.2+noise(id)*.6)*cell,y=(row+.2+noise(id+70)*.6)*cell,rx=22+noise(id+12)*20,ry=8+noise(id+16)*9;
  if(x<ax*W||x>bx*W||y<ay*H||y>by*H||!validAt(x,y)||!validAt(x-rx,y)||!validAt(x+rx,y)||!validAt(x,y-ry)||!validAt(x,y+ry))continue;
  if(fits&&!fits(x,y,rx,ry))continue;
  ctx.globalAlpha=strength*(.55+.45*noise(id+9));ctx.beginPath();ctx.ellipse(x,y,rx,ry,-.18,0,Math.PI*2);ctx.fill();drawn++;
 }
 ctx.restore();return drawn;
}
/** Particle ceiling of the zone-3 snow / zone-4 rain in a dialog scene: the map's own density rule (MAP_FX.snow.max / rain.max scaled by the visible
 *  area and sqrt(dpr)), but never more than SCENE_WEATHER.max; a phone 390 px wide gets a real snowfall, a desktop window about three times that. */
export const SCENE_WEATHER=Object.freeze({max:Object.freeze({west:340,cyberhell:380}),ref:[1100,700]});
export function sceneWeatherCap(zone,width,height,dpr=1){
 const base=zone==='west'?MAP_FX.snow.max:zone==='cyberhell'?MAP_FX.rain.max:0;if(!base)return null;
 return Math.max(24,Math.min(SCENE_WEATHER.max[zone],Math.round(base*Math.min(1,width*height/(SCENE_WEATHER.ref[0]*SCENE_WEATHER.ref[1]))/Math.sqrt(Math.max(1,dpr)))));
}
/** Things that must stay readable under rain, snow and cloud shadows: name plates, hit points, damage numbers, move names. The canvas is cut open there. */
export const SCENE_CLEAR_SELECTOR='.plate,.dmg,.battle-move-name,.target-arrow,.nm,.relief-label,.hpbar';
/** One reused shared biome engine for battle and interrogation; particle count is capped by CSS area.
 *  `clouds:false` = an indoor picture (the cave): no cloud shadows, no falling leaves. `quiet` = paused: nothing may flash. */
export function drawSceneAtmosphere(ctx,zone,time,W,H,{reduced=false,enabled=weatherEnabled(),paused=false,clouds=true,leaves=true,quiet=false}={}){
 if(!enabled||!(W>0&&H>0))return {particles:0};
 const dpr=globalThis.devicePixelRatio||1,cap=sceneWeatherCap(zone,W,H,dpr)??atmosphereBudget(W,H,dpr);
 drawMapWeather(ctx,{zone,time,W,H,reduced,paused,enabled,clouds,sceneClouds:true,viewport:{width:W,height:H,dpr}});
 if(zone==='west'){
  const wash=ctx.createLinearGradient(0,H*.72,0,H);wash.addColorStop(0,'rgba(234,247,255,0)');wash.addColorStop(1,'rgba(234,247,255,.16)');ctx.save();ctx.fillStyle=wash;ctx.fillRect(0,H*.72,W,H*.28);ctx.restore();
 }
 if(zone==='th'&&leaves)drawThaiLeaves(ctx,time,W,H,reduced);
 drawBiomeWeather(ctx,zone,time,W,H,reduced,[0,0,1,1],cap,{quiet});
 return {particles:reduced?0:Math.min(cap,zone==='west'||zone==='cyberhell'?cap:weatherBudget({width:W,height:H,dpr})),cloudPeak:.2};
}
// Tight native bounds prevent a second resampling of the pilot masks across
// thin leaves, bridge posts and rocks. The CSS box still follows camera cover.
export function sceneGroundRect(scene, blend) {
 const rects=scene.pieces.filter(p=>p.blend===blend).map(p=>p.rect);
 const x=Math.min(...rects.map(r=>r[0])), y=Math.min(...rects.map(r=>r[1]));
 return [x,y,Math.max(...rects.map(r=>r[0]+r[2]))-x,Math.max(...rects.map(r=>r[1]+r[3]))-y];
}
export const SCENE_BLENDS=Object.freeze(['overlay','screen','soft-light','luminosity','hard-light']);   // CSS mix-blend-mode of a ground canvas; anything else = normal
let styles=false;
function mountStyles(){if(styles)return;styles=true;const sheet=document.createElement('style');sheet.textContent=`
.scene-atmosphere{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;z-index:6;pointer-events:none!important;contain:strict}
.scene-atmosphere-ground{z-index:0!important}
.scene-weather-off>.scene-atmosphere,.scene-atmosphere-ground[hidden]{display:none!important}
.scene-atmosphere.scene-fluid[data-blend=overlay]{mix-blend-mode:overlay}.scene-atmosphere.scene-fluid[data-blend=screen]{mix-blend-mode:screen}.scene-atmosphere.scene-fluid[data-blend=hard-light]{mix-blend-mode:hard-light}.scene-atmosphere.scene-fluid[data-blend=soft-light]{mix-blend-mode:soft-light}.scene-atmosphere.scene-fluid[data-blend=luminosity]{mix-blend-mode:luminosity}
.arena .scene-atmosphere[data-context=battle]:not(.scene-atmosphere-ground){z-index:30}
.arena>.cam-world{isolation:isolate}.arena>.battle-team-hud,.arena>.battle-boss-hud,.arena>.battle-scene-talk,.arena>.battle-timeline{z-index:10}
`;document.head.append(sheet);}
// One clock + one painted-fluid player per picture, kept across the repaints of a scene (every battle action re-creates the cam-world): the
// shadows do not jump back and the decoded frames are not rebuilt. They are dropped a few seconds after the last scene closed.
const shared={elapsed:0,mounts:0,idleTimer:0,players:new Map()};
const nativeMounts=new Map();   // FX1 / FX2 pictures: their baked frames go as soon as the last world showing them closes
function acquire(){clearTimeout(shared.idleTimer);shared.mounts++;}
function release(){shared.mounts=Math.max(0,shared.mounts-1);if(shared.mounts)return;clearTimeout(shared.idleTimer);
 shared.idleTimer=setTimeout(()=>{if(shared.mounts)return;shared.elapsed=0;for(const p of shared.players.values())p.player.destroy();shared.players.clear();},4000);}
function playerFor(key,scene,layout,background){
 let hit=shared.players.get(key);if(hit&&hit.layout===layout)return hit.player;hit?.player.destroy();
 const player=createSceneFluid(scene,layout,background);shared.players.set(key,{player,layout});return player;
}
const battleWeather = new WeakMap();
/** Mount inside the same camera world as the art. HUD is a sibling; effects never intercept input. */
export function mountSceneAtmosphere(stage,{zone='th',context='battle',battle=null,paused=()=>false,busy=()=>false}={}){
 let world=stage?.querySelector(':scope > .cam-world');if(!world)return null;
 if(active.has(world))return active.get(world);
 mountStyles();
 const background=sceneBackground(world);
 // The battle UI replaces its markup between the command, target and hit.
 // Reparent the live layers only within this fight and this exact scene.
 const prior=battle && battleWeather.get(battle);
 if(prior?.adopt(stage,world,zone,background,paused,busy))return prior.state;
 acquire();
 const canvas=document.createElement('canvas');canvas.className='scene-atmosphere';canvas.dataset.zone=zone;canvas.dataset.context=context;canvas.setAttribute('aria-hidden','true');world.append(canvas);
 const effects=SCENE_EFFECTS[zone]||SCENE_EFFECTS.th;canvas.dataset.effects=effects.join(',');
 const bgKey=sceneFxKey(background?.src||'');
 // painted fluids: the layout decides per picture. Until it has loaded (or for a picture that is not in it) zone 1-2 keep the older colour-keyed lava glints.
 const file=sceneFxFile(bgKey), native=!!file;   // FX1 / FX2: a data file of its own, grounds in picture px
 if(native)nativeMounts.set(bgKey,(nativeMounts.get(bgKey)||0)+1);
 const layoutUrl=file||SCENE_FX.layout;
 let layout=sceneFxLayoutNow(layoutUrl),scene=sceneFxFor(layout,bgKey),settled=layout!==null,player=null;
 const wantsOldLava=()=>effects.includes('lava')&&!scene&&(zone!=='th'||settled);
 const ground=effects.includes('lava')&&!scene&&!native?document.createElement('canvas'):null;
 if(ground){ground.className='scene-atmosphere scene-atmosphere-ground';ground.setAttribute('aria-hidden','true');world.prepend(ground);}
 const groundCtx=ground?.getContext('2d');
 const groups=new Map();   // blend -> {canvas, ctx}: created the first time a painted piece needs it
 const groupCtx=blend=>{
  const b=SCENE_BLENDS.includes(blend)?blend:'normal';let g=groups.get(b);
  if(!g){const c=document.createElement('canvas');c.className='scene-atmosphere scene-atmosphere-ground scene-fluid';c.dataset.blend=b;c.setAttribute('aria-hidden','true');
   world.prepend(c);g={canvas:c,ctx:c.getContext('2d')};
   if(native)g.bounds=sceneGroundRect(scene,b);
   groups.set(b,g);sizeGroup(g);
   if(native)canvas.dataset.pixelBudget=String(+canvas.dataset.pixelBudget+c.width*c.height);
   // FB6 BA4: a canvas made during this frame draws at the same scale as the others. Without this its first frame was painted in CSS px onto a smaller
   // bitmap, i.e. almost twice too big: the red smear of the lava fall in the middle of the fight (owner f2)
   if(!g.bounds)g.ctx?.setTransform(fluidDpr,0,0,fluidDpr,0,0);}
  return g.ctx;
 };
 const ctx=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');let width=1,height=1,dpr=1,fluidDpr=1,frame=0,last=0,drawAt=-Infinity,disposed=false,clearAt=0,holes=[],holeK=1,heldDrawn=false,groundDrawn=false,groundAt=-Infinity;
 const sizeGroup=g=>{
  if(!g.bounds){g.canvas.width=Math.max(1,Math.floor(width*fluidDpr));g.canvas.height=Math.max(1,Math.floor(height*fluidDpr));return;}
  const [x,y,w,h]=g.bounds, box=sceneBackgroundBox(width,height,...scene.size,getComputedStyle(world).backgroundPosition);
  const k=box.w/scene.size[0], c=g.canvas;
  c.width=w;c.height=h;
  c.style.setProperty('inset',`${box.y+y*k}px auto auto ${box.x+x*k}px`,'important');
  c.style.setProperty('width',w*k+'px','important');
  c.style.setProperty('height',h*k+'px','important');
  c.style.clipPath=`inset(${Math.max(0,-box.y-y*k)}px ${Math.max(0,box.x+(x+w)*k-width)}px ${Math.max(0,box.y+(y+h)*k-height)}px ${Math.max(0,-box.x-x*k)}px)`;
  g.ctx?.setTransform(1,0,0,1,-x,-y);
 };
 const lightBattle = () => context === 'battle' && getGraphicsMode() === 'performance';
 const lightTrial = () => context === 'trial' && getGraphicsMode() === 'performance';
 let sizeKey;
 function resize(){
  width=Math.max(1,world.clientWidth);height=Math.max(1,world.clientHeight);
  const key=[width,height,getGraphicsMode(),globalThis.devicePixelRatio,getComputedStyle(world).backgroundPosition].join('|');
  if(key===sizeKey)return;
  sizeKey=key;
  dpr=Math.min(lightTrial() || lightBattle() ? .5 : 1.5,globalThis.devicePixelRatio||1,Math.sqrt(ATMOSPHERE.maxCanvasPixels/(width*height*(ground||native?2:1))));
  fluidDpr=Math.min(1,dpr,Math.sqrt(ATMOSPHERE.maxCanvasPixels/(width*height*2)));
  canvas.width=Math.max(1,Math.floor(width*dpr));canvas.height=Math.max(1,Math.floor(height*dpr));
  groundDrawn=false;   // a resized canvas is empty: it is drawn again even in the middle of a blow
  if(ground){ground.width=Math.max(1,Math.floor(width*dpr));ground.height=Math.max(1,Math.floor(height*dpr));}
  if(ground)ground.hidden=!!scene||lightTrial();
  for(const g of groups.values()){g.canvas.hidden=lightTrial()&&!native;sizeGroup(g);}
  canvas.dataset.pixelBudget=String(canvas.width*canvas.height+(ground?ground.width*ground.height:0)+[...groups.values()].reduce((n,g)=>n+g.canvas.width*g.canvas.height,0));}
 const blend=createArenaBlend(sceneBackgroundBox);   // FPS54: overlay / screen / color-dodge of the floor without a CSS blend mode
 const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;observer?.observe(world);resize();
 const unsubscribeGraphics=context==='trial'||context==='battle' ? onGraphicsChange(resize) : null;
 if(!settled&&bgKey)loadSceneFxLayout(layoutUrl).then(l=>{settled=true;layout=l;scene=sceneFxFor(l,bgKey);if(scene&&ground)ground.hidden=true;});
 /** CSS-px rectangles (world space) of the things that must stay clean; measured through the canvas' own box so the camera zoom does not matter. */
 // Avoid issuing a Gaussian filter for every label in a full-screen
 // translucent layer. The soft edge is translation invariant. Keep it
 // in a small CPU canvas and move it with its label or damage number.
 const cutouts=new Map();
 function feather(w,h){
  const pad=20, iw=Math.ceil(w),ih=Math.ceil(h),key=iw+'x'+ih;
  if(cutouts.has(key))return cutouts.get(key);
  const tile=document.createElement('canvas');
  tile.width=iw+pad*2;tile.height=ih+pad*2;
  const ink=tile.getContext('2d',{willReadFrequently:true});
  ink.fillStyle='#000';
  ink.shadowColor='#000';ink.shadowBlur=10;ink.shadowOffsetX=tile.width;
  ink.fillRect(pad-8-tile.width,pad-8,iw+16,ih+16);
  if(cutouts.size>=16)cutouts.delete(cutouts.keys().next().value);
  cutouts.set(key,tile);
  return tile;
 }
 function measureHoles(){
  const cb=canvas.getBoundingClientRect(),k=cb.width>0?width/cb.width:1;holes=[];holeK=k;
  for(const el of world.querySelectorAll(SCENE_CLEAR_SELECTOR)){
   const r=el.getBoundingClientRect();if(!(r.width>0&&r.height>0))continue;
   holes.push([(r.left-cb.left)*k-4,(r.top-cb.top)*k-4,r.width*k+8,r.height*k+8]);
  }
 }
 function destroy(){
  if(disposed)return;
  if(battle && battleWeather.get(battle)?.state===state)battleWeather.delete(battle);
  disposed=true;cancelAnimationFrame(frame);observer?.disconnect();unsubscribeGraphics?.();
  blend.destroy();
  canvas.remove();ground?.remove();
  for(const g of groups.values()){
   g.canvas.remove();
   if(native)g.canvas.width=g.canvas.height=1;
  }
  groups.clear();world.classList.remove('scene-weather-off');active.delete(world);
  // Keep the baked frames if a replacement cam-world already mounted during a move.
  if(native){
   const left=nativeMounts.get(bgKey)-1;
   if(left>0)nativeMounts.set(bgKey,left);
   else{nativeMounts.delete(bgKey);shared.players.get(bgKey)?.player.destroy();shared.players.delete(bgKey);}
   player=null;
  }
  release();
 }
 const state={canvas,ground,destroy,groups,stats:()=>({elapsed:shared.elapsed,width,height,pixels:+canvas.dataset.pixelBudget,disposed,fluid:player?.stats?.()||null,holes:holes.length}),holes:()=>holes};active.set(world,state);
 let weatherVisible=true;
 if(battle)battleWeather.set(battle,{state,adopt(nextStage,nextWorld,nextZone,nextBackground,nextPaused,nextBusy){
  // FX2: the arena held on screen during a repaint counts as replaced, but keeps its weather (still running) until it comes off
  if(disposed || world.isConnected && !heldArena(world) || zone!==nextZone || background!==nextBackground)return false;
  moveWhenShown(canvas,()=>{if(!disposed)moveTo(nextStage,nextWorld,nextPaused,nextBusy);});
  return true;
 }});
 function moveTo(nextStage,nextWorld,nextPaused,nextBusy){
  observer?.disconnect();
  active.delete(world);
  stage=nextStage;world=nextWorld;paused=nextPaused;busy=nextBusy;
  if(ground)world.prepend(ground);
  for(const g of groups.values())world.prepend(g.canvas);
  world.append(canvas);
  world.classList.toggle('scene-weather-off',!weatherVisible);
  active.set(world,state);
  observer?.observe(world);
  resize();
  heldDrawn=false;clearAt=-Infinity;
  if(!lightBattle())drawAt=-Infinity;
  blend.update(world,background);   // the composed lights follow in the same task, not a frame later
 }
 let resumeAt=0;
 function tick(now){if(disposed)return;const dialog=stage.closest('dialog');if(!world.isConnected||(dialog&&!dialog.open)){destroy();return;}
  blend.update(world,background);   // what changed outside the weather's own frame (a flash, a resize); the lamps' breath waits for the weather
  // Leave the reveal and the first character lighting pass a clear frame.
  if(lightBattle() && dialog?.classList?.contains('battle-staging'))resumeAt=now+80;
  if(now<resumeAt){last=now;frame=requestAnimationFrame(tick);return;}
  const enabled=weatherEnabled();
  if(enabled!==weatherVisible){
   weatherVisible=enabled;world.classList.toggle('scene-weather-off',!enabled);
   heldDrawn=false;drawAt=-Infinity;
  }
  // An empty blend layer still makes the compositor process the entire arena.
  if(!enabled){last=now;frame=requestAnimationFrame(tick);return;}
  const hold=paused()||document.hidden;const dt=last?Math.min(120,Math.max(0,now-last)):0;last=now;if(!hold&&!reduced.matches)shared.elapsed+=dt;
  // a held scene (pause menu, hidden tab) is drawn once more without any flash, then left alone
  if(hold&&heldDrawn){frame=requestAnimationFrame(tick);return;}
  heldDrawn=hold;
  // Keep the last weather pixels while a combat cut owns the frame.
  // The clock above still advances and A2 is drawn by the pose renderer.
  if(lightBattle() && busy() && Number.isFinite(drawAt) && !hold){
    frame=requestAnimationFrame(tick);return;
  }
  // FPS58: a fight paints its weather on the shared beat (every beat, every second one in the performance mode), so the screen is redrawn once for
  // the weather, the breathing and the idle poses together
  const weatherDue=context==='battle' && BEAT_ON ? onBeat(now) && (!lightBattle() || now-drawAt>=60)
    : now-drawAt>=(lightTrial() ? 100 : lightBattle() ? 66 : ATMOSPHERE.frameMs);
  if(weatherDue||hold){drawAt=now;const elapsed=shared.elapsed;
   const on=weatherEnabled()&&!reduced.matches;
   // ---- ground: painted fluids (or the older colour-keyed lava) between the picture and the figures
   const bgReady=background?.complete&&background.naturalWidth;
   const box=bgReady?sceneBackgroundBox(width,height,background.naturalWidth,background.naturalHeight,getComputedStyle(world).backgroundPosition):null;
   // FB8 VD1: while a blow is being played (`busy`) the ground layer keeps the picture it has - repainting these faint glints cost about 8 frames a second of the fight
   // FX2: in the performance graphics mode the painted water / lava is redrawn at half the rate; the frames between keep the picture it has
   const slowFluid=(native||lightBattle())&&getGraphicsMode()==='performance'&&now-groundAt<66;
   const holdGround=on&&groundDrawn&&(hold ? lightBattle() : busy()||slowFluid);
   if(!holdGround)groundAt=now;
   if(!holdGround)for(const g of groups.values()){g.ctx.setTransform(1,0,0,1,0,0);g.ctx.clearRect(0,0,g.canvas.width,g.canvas.height);
    if(g.bounds)g.ctx.setTransform(1,0,0,1,-g.bounds[0],-g.bounds[1]);
    else g.ctx.setTransform(fluidDpr,0,0,fluidDpr,0,0);}
   if(holdGround){}
   else if(on&&scene&&box&&(!lightTrial()||native)){   // FX2: the painted water / lava also flows in the light trial, at its 10 redraws a second
    if(!player)player=playerFor(bgKey,scene,layout,background);
    const n=player.draw(groupCtx,elapsed/1000,box,{dprF:fluidDpr,W:width,H:height,nativeGround:native});canvas.dataset.fluidPieces=String(n);
   }else if(groundCtx){
    groundCtx.setTransform(1,0,0,1,0,0);groundCtx.clearRect(0,0,ground.width,ground.height);
    if(on&&!lightTrial()&&wantsOldLava()&&box){
     groundCtx.setTransform(dpr,0,0,dpr,0,0);groundCtx.save();groundCtx.translate(box.x,box.y);
     ground.dataset.lavaDrawn=String(drawSceneLava(groundCtx,background,zone,elapsed,box.w,box.h,reduced.matches,{asyncRoom:lightBattle()}));groundCtx.restore();
    }
   }
   if(!holdGround)groundDrawn=!!(on&&box);
   if(!holdGround)for(const g of [...groups.values(),{canvas:ground}])if(g.canvas)g.canvas.revision=(g.canvas.revision||0)+1;
   // ---- sky: cloud shadows, leaves, snow / rain / lightning above the figures, cut open over plates and numbers
   if(now-clearAt>60){clearAt=now;measureHoles();}   // a damage number floats: follow it every other frame
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.setTransform(dpr,0,0,dpr,0,0);
   const indoor=scene?scene.outdoor===false:false;
   // the interrogation world is taller than the screen (the panels scroll over it): weather and shadows live in the part that can be seen
   const sky=context==='trial'?Math.max(160,Math.min(height,stage.clientHeight||height)):height;
   const stats=drawSceneAtmosphere(ctx,zone,elapsed,width,sky,{reduced:reduced.matches,paused:hold,clouds:!indoor,leaves:!indoor,quiet:hold});
   if(holes.length && lightBattle()){
    ctx.save();ctx.globalCompositeOperation='destination-out';
    for(const [x,y,w,h] of holes){
      const tile=feather(w/holeK,h/holeK);
      ctx.drawImage(tile,x-20*holeK,y-20*holeK,tile.width*holeK,tile.height*holeK);
    }
    ctx.restore();
   }else if(holes.length){ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';
    // FB2-v2: a hard rectangle cut showed up as a pale box behind every name plate (the cloud shadow stops dead at its edge). Feather it: only the SHADOW of an
    // off-canvas copy is cut (Gaussian, sigma 6 css px), the copy is inflated 12 px so the plate itself stays fully clear and the edge fades away smoothly.
    const kk=holeK,OFF=100000;ctx.shadowColor='#000';ctx.shadowBlur=12*kk;ctx.shadowOffsetX=OFF;ctx.shadowOffsetY=0;
    for(const h of holes)ctx.fillRect(h[0]-OFF-12*kk,h[1]-12*kk,h[2]+24*kk,h[3]+24*kk);ctx.restore();}
   canvas.dataset.holes=String(holes.length);canvas.dataset.particles=String(stats.particles);canvas.dataset.elapsed=String(Math.round(elapsed));canvas.dataset.indoor=String(indoor);
   blend.update(world,background,true);}
  frame=requestAnimationFrame(tick);
 }
 frame=requestAnimationFrame(tick);return state;
}
