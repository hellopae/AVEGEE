import {dischargePath,dischargeBranches,drawDischarge} from './electric-fx.js';
import {drawAsiaSunRays} from './sun-shafts.js';
import { drawH3Lanterns, drawH3Surfaces, h3SurfacePixelKind, prepareH3SurfaceTracks, strictSurfaceCells as classifySurfaceCells } from './map-fx-h3.js?v=mapfx';
import { zoneStyle } from './scene-style.js';
import { TOWN_SIZE, TOWN_RIVER_Y, townContains } from './town-layout.js?v=k1d';
import { drawFogField } from './zone3-fog.js';
import {LossMap,LossWeakMap,registerGpuLossReset} from './gpu-budget.js';
import { zoneShadowSprites } from './zone-clouds.js';   // FLUID-Z234: cloud-shaped shadows of zones 2-4 (made in code)
// Decorative motion over painted map art. Never changes collision or gameplay state.
const cache = new LossWeakMap();
const roomMasksPending = new LossWeakMap();
const frac = n => n - Math.floor(n);
const seed = n => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const mod = (n, d) => ((n % d) + d) % d;

/** Q5 FX: every tunable of the cloud shadow / snow / fog / rain / lightning layers lives here.
 *  Sizes of shadow patches and fog banks are fractions of the VISIBLE map area, so they read the same
 *  at any zoom, window or phone width. Particle maxima go through `biomeBudget` (screen area / DPR). */
export const MAP_FX = Object.freeze({
  cloud: Object.freeze({
    peak: .32,                      // Nov3 review: Thai shadows must visibly read over warm terrain
    cell: [.72, .62],                // lattice cell, fraction of visible width / height
    size: [.56, .40],                 // patch size, fraction of visible width / height
    spread: [.85, 1.15],            // per-patch size factor range
    jitter: .2,                     // per-patch placement jitter, fraction of a cell
    oddFill: .15,                    // chance an off-checker cell also holds a patch
    drift: [.11, .027],            // cells per second (x, y): one pass takes ~20 s
    breathe: .06,                   // slow size/opacity breathing
    tint: Object.freeze({ th:'0,0,0', asia:'0,0,0', west:'0,0,0', cyberhell:'0,0,0' }),
    fallbackTint: '0,0,0',
    peakByZone:Object.freeze({th:.32,asia:.20,west:.20,cyberhell:.20}),
    // Z1-V5-FX (owner 5 Nov): Thai shadows keep their strength (peakByZone.th = .32) but take the shape of real clouds and cover more ground.
    // Their silhouettes are cut from the painted clouds (img/map-zone1/v5-fx/cloud-shadow-N.webp, scripts/build-cloud-shadows.py).
    // Sizes follow sqrt(visible w x h) so a phone and a desktop window show about the same share of shadow. Other zones keep the values above.
    th:Object.freeze({
      cell:[.6,.5],                 // denser lattice than the gradient blobs (.72 x .62)
      fit:.82,                      // patch width = fit x sqrt(view.w x view.h) x spread; height follows the cloud's own aspect
      spread:[.8,1.25], jitter:.22, oddFill:.5, tallness:[.85,1.2],
      art:Object.freeze({dir:'img/map-zone1/v5-fx/',files:Object.freeze(['cloud-shadow-1.webp','cloud-shadow-2.webp','cloud-shadow-3.webp','cloud-shadow-4.webp','cloud-shadow-5.webp'])}),
    }),
    // FLUID-Z234 (owner 15 Nov): the towns of zones 2 / 3 / 4 get the same cloud-shaped shadows as zone 1: same strength (.32), same lattice and drift; the silhouettes are baked in
    // code per zone (zone-clouds.js) instead of cut from painted clouds.  Only the town map uses them (drawMapWeather option townShadows); every other map keeps the blobs above.
    town:Object.freeze({
      peak:.32, cell:[.6,.5], fit:.82, spread:[.8,1.25], jitter:.22, oddFill:.5, tallness:[.85,1.2],
    }),
  }),
  snow: Object.freeze({
    max: 1100,                      // particle ceiling before biomeBudget scales it by screen area and DPR (old ceiling: 160)
    speed: [45, 110], drift: 18,    // CSS px per second
    size: [2.2, 6],                 // CSS px
    alpha: [.6, 1], color: '#f4faff',
  }),
  fog: Object.freeze({
    peak: .58, cell: [.8, .42], size: [1.05, .4], spread: [.8, 1.25], jitter: .18, oddFill: .3,
    drift: [.045, .004], breathe: .1, tint: '214,230,244',
  }),
  rain: Object.freeze({
    max: 1000,   // ceiling before biomeBudget scales it by screen area and DPR (old ceiling: 160)
    speed: [560, 820], slant: -110, length: [14, 24], width: 1.4,   // legacy single-layer values (ambientParticles, tests); the drawn rain uses `layers`
    alpha: [.4, .75], color: 'rgba(204,230,252,1)',
    slantTravel: 1,
    // Z4-RAIN (owner 15 Nov): far / middle / near sheets. CSS px, CSS px per second, opacity of the stroke.
    layers: Object.freeze([
      Object.freeze({speed: [330, 470], length: [5, 10],  width: .8,  alpha: [.18, .34], color: 'rgba(150,178,222,1)'}),
      Object.freeze({speed: [520, 720], length: [10, 18], width: 1.1, alpha: [.3, .55],  color: 'rgba(184,212,246,1)'}),
      Object.freeze({speed: [780, 1050], length: [18, 30], width: 1.6, alpha: [.4, .74], color: 'rgba(222,238,255,1)'}),
    ]),
    splash: Object.freeze({share: .1, rate: 2.6, life: .85, alpha: .5, color: 'rgba(196,220,250,1)'}),   // splashes per drop, landings per second, ring life (fraction of a cycle)
  }),
  storm: Object.freeze({
    period: 4000, jitter: 1200,     // one strike per slot, started somewhere in the first `jitter` ms
    flash: .22,                     // hard ceiling of the whole-screen flash opacity (brief: <= .25)
    pulses: Object.freeze([[0, 90, 1], [150, 260, .55]]),   // [start ms, end ms, share of flash]; at most 2 flashes per strike
    boltMs: 320,
  }),
  shadowEdge: Object.freeze([[0,1],[.76,1],[.88,.62],[.96,.2],[1,0]]),   // radial profile of one shadow blob: flat core, soft shoulder
  // th / asia embers and dust keep their original world-space behaviour (not part of Q5)
  legacyBase: Object.freeze({ th: 30, asia: 20 }),
});

export function ambientPixelKind(r, g, b, y, zone, x = .5) {
  if (zone==='town-th') {
    if(townContains(x*TOWN_SIZE.w,y*TOWN_SIZE.h)) return null;
    if((y>TOWN_RIVER_Y/TOWN_SIZE.h || x>.58) && b>65 && b>r*1.18 && b>=g*.92) return 'water';
    if(x<.39 && r>180 && g>25 && g<r*.65 && r>b*1.5) return 'lava';
    return null;
  }
  if (zone === 'th' || zone === 'asia') return h3SurfacePixelKind(r, g, b, y, zone, x);
  const frozenChannel = (x > .312 && x < .522 && y > .153 && y < .282) ||
    (x > .308 && x < .397 && y > .25 && y < .7) ||
    (x > .37 && x < .657 && y > .60 && y < .697) ||
    (x > .626 && x < .708 && y > .648 && y < .765);
  if (zone !== 'west' && r > 190 && g > 65 && g < 225 && b < 100 && y < .77) return 'lava';
  if ((y > .745 || zone === 'west' && frozenChannel) && b > 65 && b > r * 1.18 && b >= g * .92 &&
      (zone !== 'west' || r < 150 && g > r * 1.5)) return 'water';
  if (zone === 'cyberhell' && y < .74 && b > 160 && r > 75 && b > r * 1.3 && g < r * .8) return 'electric';
  return null;
}

export function strictSurfaceCells(data, sw, sh, width, height, zone) {
  return classifySurfaceCells(data, sw, sh, width, height, zone, ambientPixelKind);
}

let lanternSprite;
/** One shared warm radial sprite, built lazily on the first H3 frame (after the allocation-free reduced-motion check). */
export function lanternGlow() {
  if (lanternSprite !== undefined) return lanternSprite;
  lanternSprite = null;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const c = cv.getContext('2d'), g = c?.createRadialGradient?.(32,32,0,32,32,32);
  if (typeof g?.addColorStop !== 'function') return lanternSprite;
  g.addColorStop(0,'rgba(255,214,110,.95)'); g.addColorStop(.3,'rgba(255,140,40,.55)'); g.addColorStop(1,'rgba(255,60,0,0)');
  c.fillStyle = g; c.fillRect(0,0,64,64);
  return lanternSprite = cv;
}

function roomMaskCells(bg, zone, width, height) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./room-lava-worker.js?v=20261205', import.meta.url), { type:'module' });
    let done = false;
    const finish = (value, error) => {
      if (done) return;
      done = true;
      clearTimeout(timer); worker.terminate();
      if (error) reject(error);
      else resolve(value);
    };
    const timer = setTimeout(() => finish(null, new Error('room lava mask timed out')), 10000);
    worker.onmessage = ({ data }) => data.error ? finish(null, new Error(data.error)) : finish(data.cells);
    worker.onerror = worker.onmessageerror = error => finish(null, error);
    Promise.resolve().then(() => createImageBitmap(bg)).then(bitmap => {
      if (done) { bitmap.close?.(); return; }
      try { worker.postMessage({ bitmap, zone, width, height }, [bitmap]); }
      catch (error) { bitmap.close?.(); finish(null, error); }
    }, error => finish(null, error));
  });
}

function masksFor(bg, zone, asyncRoom = false) {
  let zones = cache.get(bg);
  if (!zones) { zones=new Map();cache.set(bg,zones); }
  if (zones.has(zone)) return zones.get(zone);
  if (!bg.naturalWidth || !bg.naturalHeight) return null;
  // Build quarter-resolution layers once; no pixel readback in the animation loop.
  const width=Math.ceil(bg.naturalWidth/4), height=Math.ceil(bg.naturalHeight/4);
  const h3=zone==='th'||zone==='asia';
  // A new room's full-size pixel readback can block its first frame. The room
  // can draw its backdrop and actors while the worker finds the lava boundary.
  if (h3 && asyncRoom && typeof Worker === 'function' && typeof OffscreenCanvas === 'function' && typeof createImageBitmap === 'function') {
    let builds = roomMasksPending.get(bg);
    if (!builds) { builds = new Map(); roomMasksPending.set(bg, builds); }
    if (!builds.has(zone)) {
      builds.set(zone, 'pending');
      roomMaskCells(bg, zone, width, height).then(cells => {
        if (cache.get(bg) === zones && !zones.has(zone)) zones.set(zone, buildMasks(width, height, zone, null, cells));
      }).catch(() => { builds.set(zone, 'failed'); });
    }
    if (builds.get(zone) === 'pending') return null;
  }
  const sample=document.createElement('canvas');
  sample.width=h3?bg.naturalWidth:width;sample.height=h3?bg.naturalHeight:height;
  const sc=sample.getContext('2d',{willReadFrequently:true});sc.imageSmoothingEnabled=false;
  sc.drawImage(bg,0,0,sample.width,sample.height);
  let data;
  try { data=sc.getImageData(0,0,sample.width,sample.height).data; }
  catch { zones.set(zone,null); return null; }
  // H3 requires every original pixel covered by a coarse cell to be the same
  // surface. Small painted rocks and railings cannot disappear in downsampling.
  const cells=h3?strictSurfaceCells(data,sample.width,sample.height,width,height,zone):null;
  const result = buildMasks(width, height, zone, data, cells);
  zones.set(zone, result);
  return result;
}

function buildMasks(width, height, zone, data, cells) {
  const layers={}, layerPixels={};
  for (const kind of ['water','lava','electric']) {
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const c=canvas.getContext('2d'), pixels=c.createImageData(width,height);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=(y*width+x)*4;
      if(cells ? cells[y*width+x]===kind : data[i+3] && ambientPixelKind(data[i],data[i+1],data[i+2],y/height,zone,x/width)===kind){
        pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=pixels.data[i+3]=255;
      }
    }
    c.putImageData(pixels,0,0);layers[kind]=canvas;layerPixels[kind]=pixels.data;
  }
  const fx=document.createElement('canvas');fx.width=width;fx.height=height;
  const points={water:[],lava:[]}, edges=[], tracks={};
  if(zone==='th'||zone==='asia')for(const kind of ['water','lava']) {
    const pixels=layerPixels[kind];
    // Strict source-pixel coverage already keeps each cell inside painted banks.
    const c=layers[kind].getContext('2d'), safe=c.createImageData(width,height);
    for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
      if(pixels[(y*width+x)*4+3]){const i=(y*width+x)*4;safe.data[i]=safe.data[i+1]=safe.data[i+2]=safe.data[i+3]=255;
        points[kind].push([x/width,y/height]);
        if(kind==='lava' && (x<3||y<3||x>=width-3||y>=height-3 ||
          !pixels[((y-3)*width+x)*4+3]||!pixels[((y+3)*width+x)*4+3]||
          !pixels[(y*width+x-3)*4+3]||!pixels[(y*width+x+3)*4+3]))edges.push([x/width,y/height]);}
    }
    c.putImageData(safe,0,0);
    tracks[kind]=prepareH3SurfaceTracks(zone,kind,points[kind],edges);
  }
  return {...layers,fx,width,height,tracks};
}

function masked(ctx, masks, kind, W, H, draw) {
  const c=masks.fx.getContext('2d');
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,masks.width,masks.height);
  c.save();c.scale(masks.width/W,masks.height/H);draw(c);c.restore();
  c.globalCompositeOperation='destination-in';c.drawImage(masks[kind],0,0);
  c.globalCompositeOperation='source-over';ctx.drawImage(masks.fx,0,0,W,H);
}

/** Reuse the material mask from the actual dialog backdrop; never wash the whole floor orange. */
export function drawSceneLava(ctx,bg,zone,time,W,H,reduced=false,{ asyncRoom=false }={}){
  if(reduced||!weatherEnabled()||!['th','asia'].includes(zone))return false;
  const masks=masksFor(bg,zone,asyncRoom);if(!masks)return false;
  ctx.save();masked(ctx,masks,'lava',W,H,c=>drawH3Surfaces(c,zone,'lava',time,W,H,masks.tracks.lava));ctx.restore();return true;
}

/** Paint before actors and buildings, so glints never cover a character or pier. */
export function drawMapAmbientGround(ctx, bg, zone, time, W, H, reduced = false) {
  if (reduced || !weatherEnabled()) return;
  const masks=masksFor(bg,zone);if(!masks)return;
  if(zone==='th'||zone==='asia'){
    ctx.save();
    for(const kind of ['water','lava'])masked(ctx,masks,kind,W,H,c=>drawH3Surfaces(c,zone,kind,time,W,H,masks.tracks[kind]));
    drawH3Lanterns(ctx,zone,time,W,H,lanternGlow());
    ctx.restore();return;
  }
  const t=time/1000;
  ctx.save();
  masked(ctx,masks,'water',W,H,c=>{
    c.lineWidth=5;c.lineCap='round';
    for(let i=0;i<100;i++){
      const x=mod(seed(i+9)*W+t*(18+seed(i+60)*16),W+70)-35;
      const y=(zone==='west'?.15:.745)*H+seed(i+40)*(zone==='west'?.85:.25)*H+Math.sin(t*1.5+i)*3;
      const size=12+seed(i+80)*26;
      c.strokeStyle=`rgba(${zone==='th'?'202,185,233':'139,241,255'},${.10+seed(i+5)*.10})`;
      c.beginPath();c.ellipse(x,y,size*.5,3,0,0,Math.PI*1.6);c.stroke();
    }
    if(zone==='west'){
      // Waterfall at the frozen upper channel and its lower drop.
      c.strokeStyle='rgba(220,255,255,.38)';
      for(let i=0;i<12;i++){
        const x=(i<6?.334:.655)*W+(i%6)*5;
        const y=(i<6?.153:.690)*H+mod(t*38+i*12,40);
        c.beginPath();c.moveTo(x,y);c.lineTo(x+2,y+15);c.stroke();
      }
    }
  });
  masked(ctx,masks,'lava',W,H,c=>{
    c.fillStyle=`rgba(255,210,58,${.08+(1+Math.sin(t*2.4))*.055})`;c.fillRect(0,0,W,H);
    for(let i=0;i<65;i++){
      const x=seed(i+211)*W,y=seed(i+307)*H;
      const age=mod(t*.32+seed(i+41),1),r=2+age*9;
      c.strokeStyle=`rgba(255,245,123,${(1-age)*.58})`;c.lineWidth=1.6;
      c.beginPath();c.ellipse(x,y,r,r*.45,0,0,Math.PI*2);c.stroke();
    }
    c.strokeStyle='rgba(255,235,99,.44)';c.lineWidth=2;
    for(let i=0;i<44;i++){
      const x=seed(i+19)*W,y=mod(seed(i+27)*H+t*11,H);
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+10,y-3,x+26,y);c.stroke();
    }
  });
  if(zone==='cyberhell')masked(ctx,masks,'electric',W,H,c=>{
    c.fillStyle=`rgba(221,171,255,${.20+.15*Math.sin(t*2.3)})`;c.fillRect(0,0,W,H);
    for(let i=0;i<8;i++){
      c.fillStyle='rgba(255,226,255,.75)';
      c.fillRect(mod(t*55+i*W/8,W),0,6,H);
    }
  });
  if(zone==='asia'){
    for(const [x,y] of [[.10,.386],[.194,.386],[.068,.615],[.126,.615],[.863,.182],[.931,.182],[.81,.792],[.86,.792],[.262,.795],[.321,.795],[.456,.580],[.540,.580]]){
      const glow=.10+.07*(.5+.5*Math.sin(t*5+x*80))+.03*Math.sin(t*9+y*90);
      const gr=ctx.createRadialGradient(x*W,y*H,1,x*W,y*H,22);
      gr.addColorStop(0,`rgba(255,190,67,${glow})`);gr.addColorStop(1,'rgba(255,127,35,0)');
      ctx.fillStyle=gr;ctx.fillRect(x*W-22,y*H-22,44,44);
    }
  }
  ctx.restore();
}

// Shared town/frontier weather. Stored independently of game saves, like audio preferences.
let weatherOn = true;
const weatherStore = () => globalThis.window?.localStorage ?? globalThis.localStorage;
try { weatherOn = weatherStore()?.getItem('avegee.weather') !== 'off'; } catch {}
export const weatherEnabled = () => weatherOn;
export function setWeatherEnabled(on) {
  weatherOn = !!on;
  try { weatherStore()?.setItem('avegee.weather', on ? 'on' : 'off'); } catch {}
}
export function biomeBudget(ctx, W, H, maximum = 160) {
  const canvas = ctx?.canvas;
  const dpr = Math.max(1, globalThis.devicePixelRatio || 1);
  const width = (Number.isFinite(ctx?.weatherWidth) && ctx.weatherWidth) || canvas?.clientWidth || (canvas?.width ? canvas.width / dpr : W);
  const height = (Number.isFinite(ctx?.weatherHeight) && ctx.weatherHeight) || canvas?.clientHeight || (canvas?.height ? canvas.height / dpr : H);
  return Math.max(24, Math.round(maximum * Math.min(1, width * height / (1100 * 700)) / Math.sqrt(dpr)));
}
/** One lightning strike per slot of `storm.period` ms, started somewhere in the first `storm.jitter` ms of the slot.
 *  A strike has at most two flash pulses, so the screen never flashes more than twice in a row, and strikes are
 *  always >= period-jitter apart (2.8 s): far below the 3 flashes per second photosensitivity limit. */
export function stormStrike(time) {
  const S = MAP_FX.storm, n = Math.floor(time / S.period), start = n * S.period + seed(n + .5) * S.jitter, age = time - start;
  return age >= 0 ? { n, start, age, x: .15 + .7 * seed(n + 9.3) } : null;
}
/** Whole-screen flash opacity at `time`: never above MAP_FX.storm.flash (.22 <= the brief's .25). */
export function stormFlash(time, reduced = false) {
  if (reduced || !weatherOn) return 0;
  const strike = stormStrike(time), S = MAP_FX.storm;
  if (!strike) return 0;
  let flash = 0;
  for (const [from, to, share] of S.pulses) if (strike.age >= from && strike.age < to) flash = Math.max(flash, S.flash * share * (1 - (strike.age - from) / (to - from)));
  return flash;
}
export function ambientParticles(zone, time, W, H, limit = null) {
  const base = zone === 'west' ? MAP_FX.snow.max : zone === 'cyberhell' ? MAP_FX.rain.max : MAP_FX.legacyBase[zone] ?? MAP_FX.legacyBase.th;
  // `limit` is a particle count, or a CSS viewport {width,height,dpr} (WEATHER-A) that caps the count by screen size.
  const count = typeof limit === 'number' ? limit : limit ? Math.min(base, weatherBudget(limit) * 2) : base;
  const t=time/1000, snow=MAP_FX.snow, lerp=(range,k)=>range[0]+k*(range[1]-range[0]);
  return Array.from({length:count},(_,i)=>{
    if(zone==='west')return {
      x:mod(seed(i+4)*W+t*snow.drift*(.5+seed(i+9))+Math.sin(t*.8+i*1.7)*10,W),
      y:mod(seed(i+80)*H+t*lerp(snow.speed,seed(i+4)),H),
      size:lerp(snow.size,seed(i+16)),alpha:lerp(snow.alpha,seed(i+30)),angle:t*.7+i};
    if(zone==='cyberhell'){
      const R=MAP_FX.rain,speed=lerp(R.speed,seed(i+4));
      return {x:mod(seed(i+4)*W+t*R.slant,W),y:mod(seed(i+80)*H+t*speed,H),size:lerp(R.length,seed(i+16)),
        dx:R.slant/speed,alpha:lerp(R.alpha,seed(i+30)),angle:0};
    }
    const speed=zone==='asia'?9+seed(i+4)*13:-10-seed(i+4)*18;
    return {x:mod(seed(i+4)*W+t*11,W),
      y:mod(seed(i+80)*H+t*speed,H),size:1.5+seed(i+16)*2,
      alpha:.18+seed(i+30)*.32,angle:t*.7+i};
  });
}
/** World layer only: caller paints actors, signs and UI afterwards. Areas are biome bounds.
 *  Snow (zone 3) is laid out over the VISIBLE part of the area in CSS pixels, so its density and flake size are the
 *  same at any zoom; the embers and dust of zones 1-2 keep their original world-space layout. */
/** `layer`: 'all' = everything of the biome in one pass (frontier, dialog scenes); 'sky' = what lies UNDER the actors of the zone 3 / 4 town
 *  (zone 3: the snow only, the fog banks are depth-sorted into the actor list; zone 4: nothing); 'over' = what falls ABOVE every sprite (zone 4: rain, splashes, lightning); 'top' (E7) = what falls above every sprite in either zone (zone 3: the snow only, no fog banks; zone 4: as 'over'). */
export function drawBiomeWeather(ctx, zone, time, W, H, reduced = false, area = [0,0,1,1], maxParticles = null, { quiet = false, layer = 'all', strength = 1, fogLayers } = {}) {
  if(reduced || !weatherOn)return;
  const [x0,y0,x1,y1]=area, aw=(x1-x0)*W, ah=(y1-y0)*H;
  ctx.save();ctx.beginPath();ctx.rect(x0*W,y0*H,aw,ah);ctx.clip();ctx.translate(x0*W,y0*H);
  const viewZone=zone==='west'||zone==='cyberhell',view=viewZone?viewMetrics(ctx,aw,ah):null;
  if(viewZone){
    if(view&&zone==='west'){if(layer!=='over')drawSnowAndFog(ctx,view,time,W,H,maxParticles,{fog:layer==='all',strength,fogLayers});}
    else if(view&&layer!=='sky')drawRainAndStorm(ctx,view,time,W,H,maxParticles,quiet,strength,layer==='over');
  }else{
    const count=biomeBudget(ctx,W,H,MAP_FX.legacyBase[zone]??MAP_FX.legacyBase.th);
    for(const p of ambientParticles(zone,time,aw,ah,count)){
      ctx.globalAlpha=p.alpha;ctx.fillStyle=zoneStyle(zone).particle;
      ctx.fillRect(p.x,p.y,p.size*1.5,p.size*1.5);
    }
    ctx.globalAlpha=1;
  }
  ctx.restore();
}
// Distant precipitation is viewport-relative. Keep near flakes, rain,
// splashes and lightning on the full-density map, in the original order.
const farLayers = new LossWeakMap();
function distantWeather(ctx,view,time,kind,paint) {
  if (typeof document==='undefined' || !ctx.canvas?.width) return false;
  const m=ctx.getTransform?.();
  if (!(m?.a>0 && m.d>0) || m.b || m.c) return false;
  const w=Math.ceil(view.w*m.a*.625), h=Math.ceil(view.h*m.d*.625);
  let layer=farLayers.get(ctx);
  if(!layer){
    const canvas=document.createElement('canvas'), c=canvas.getContext('2d');
    if(c?.canvas!==canvas)return false;
    layer={canvas,c};farLayers.set(ctx,layer);
  }
  const {canvas,c}=layer;
  if(layer.kind!==kind || canvas.width!==w || canvas.height!==h || time<layer.at || time-layer.at>=1000/30){
    if(canvas.width!==w)canvas.width=w;
    if(canvas.height!==h)canvas.height=h;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
    c.setTransform(w/view.w,0,0,h/view.h,-view.x*w/view.w,-view.y*h/view.h);
    paint(c);layer.at=time;layer.kind=kind;
  }
  ctx.drawImage(canvas,view.x,view.y,view.w,view.h);
  return true;
}
/** Zone 3: drifting low fog banks, then a dense snowfall. Both are sized from the visible area. */
function drawSnowAndFog(ctx,view,time,W,H,maxParticles=null,{fog:withFog=true,strength=1,fogLayers}={}){
  // Z3-FOG: puffy rolling banks (zone3-fog.js). The zone 3 town skips this call and lays the same banks into its depth-sorted actor list instead (scene.js).
  if(withFog)drawFogField(ctx,view,time,{densityAt:()=>.45,peak:maxParticles!==null?.12*strength:undefined,layers:fogLayers});
  const snow=MAP_FX.snow,list=ambientParticles('west',time,view.w/view.u,view.h/view.u,Math.min(maxParticles??Infinity,biomeBudget(ctx,W,H,snow.max)));
  const lo=snow.alpha[0],span=snow.alpha[1]-lo,BINS=4;
  function flakes(ctx,b){
    ctx.fillStyle=snow.color;
    ctx.globalAlpha=lo+span*(b+.5)/BINS;
    for(const p of list){
      if(Math.min(BINS-1,Math.floor((p.alpha-lo)/span*BINS))!==b)continue;
      // Square flakes: one cheap rect each (the game's pixel-art look, and far cheaper than arcs on a software rasterizer).
      const side=p.size*view.u;
      ctx.beginPath();ctx.rect(view.x+p.x*view.u-side/2,view.y+p.y*view.u-side/2,side,side);ctx.fill();
    }
  }
  const far=!withFog && maxParticles===null && distantWeather(ctx,view,time,'west',c=>flakes(c,0));
  for(let b=far?1:0;b<BINS;b++)flakes(ctx,b);
  ctx.globalAlpha=1;
}

/** Zone 4 rain drops, pure + deterministic (tests, and the drawing below). `w`,`h` = visible area in CSS px.
 *  Not a field of parallel lines (owner 15 Nov): three distance layers (far = short, faint, slow; near = long, bright, fast), every drop with its own
 *  speed / length / slant, and a wind that gusts slowly, so the whole sheet leans one way and then another. */
export function rainDrops(time,w,h,count){
  const R=MAP_FX.rain,t=time/1000,L=R.layers,out=new Array(count);
  const F=t=>t-.35/.37*Math.cos(t*.37)-.2/.91*Math.cos(t*.91+1.3);   // integral of the gust 1 + .35 sin(.37t) + .2 sin(.91t + 1.3) (up to a constant), so drops move smoothly
  const gust=1+.35*Math.sin(t*.37)+.2*Math.sin(t*.91+1.3),f=F(t)-F(0);
  for(let i=0;i<count;i++){
    const z=Math.pow(seed(i+55),.8),layer=z<.45?0:z<.8?1:2,l=L[layer];
    const speed=(l.speed[0]+(l.speed[1]-l.speed[0])*seed(i+61)),len=(l.length[0]+(l.length[1]-l.length[0])*seed(i+60));
    const lean=(R.slant/700)*(.55+.9*seed(i+62))+(seed(i+63)-.5)*.16;      // per-drop slant (fraction of the fall speed), base leans left like before
    const x=mod(seed(i+4)*w+speed*lean*f*R.slantTravel,w),y=mod(seed(i+80)*h+speed*t,h);
    out[i]={x,y,len,layer,alpha:l.alpha[0]+(l.alpha[1]-l.alpha[0])*seed(i+30),dx:lean*gust,speed};
  }
  return out;
}
/** Small splashes where drops land: a flat ring and two droplets, each lives ~.25 s, then lands somewhere else. Pure + deterministic. */
export function rainSplashes(time,w,h,count){
  const S=MAP_FX.rain.splash,t=time/1000,out=[];
  for(let i=0;i<count;i++){
    const rate=S.rate*(.8+.5*seed(i+141)),ph=t*rate+seed(i+140),cycle=Math.floor(ph),age=(ph-cycle)/S.life;
    if(age>=1)continue;
    out.push({x:seed(i*7.7+cycle*3.1+143)*w,y:seed(i*5.3+cycle*1.7+147)*h,age,big:seed(i+149)});
  }
  return out;
}
/** Zone 4: heavy slanted rain over the visible area, plus lightning: a jagged bolt and a faint whole-screen flash.
 *  PF6: every drop, splash and snowflake is its own small shape. One path holding hundreds of them spread over the whole screen makes the GPU process
 *  build a screen-sized mask for it (about 20 ms a frame at Retina size: 40-70 late frames of 145 in the zone 3 / 4 towns). Do not batch them again. */
function drawRainAndStorm(ctx,view,time,W,H,maxParticles=null,quiet=false,strength=1,town=false){
  const R=MAP_FX.rain,u=view.u,count=Math.min(maxParticles??Infinity,biomeBudget(ctx,W,H,R.max)),drops=rainDrops(time,view.w/u,view.h/u,count);
  // Drops differ in length, speed and slant instead of opacity: one style per layer, one stroke per drop.
  function streaks(ctx,layer){
    const l=R.layers[layer];ctx.strokeStyle=l.color;ctx.lineWidth=l.width*u;ctx.globalAlpha=(l.alpha[0]+l.alpha[1])/2;
    for(const d of drops){
      if(d.layer!==layer)continue;
      const px=view.x+d.x*u,py=view.y+d.y*u,k=d.len/Math.hypot(d.dx,1);
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+d.dx*k*u,py+k*u);ctx.stroke();
    }
  }
  const far=town && distantWeather(ctx,view,time,'cyberhell',c=>streaks(c,0));
  for(let layer=far?1:0;layer<3;layer++)streaks(ctx,layer);
  // splashes on the ground: flat rings that open and fade, plus two flicked droplets (one stroke per splash)
  const S=R.splash,splashes=rainSplashes(time,view.w/u,view.h/u,Math.round(count*S.share));
  if(splashes.length){
    ctx.strokeStyle=S.color;ctx.lineWidth=.9*u;ctx.globalAlpha=S.alpha;
    for(const p of splashes){
      const rx=(1.5+p.age*(3+4*p.big))*u,px=view.x+p.x*u,py=view.y+p.y*u;
      ctx.beginPath();ctx.moveTo(px+rx,py);ctx.ellipse(px,py,rx,rx*.42,0,0,Math.PI*2);
      if(p.big>.4){const j=p.age*5*u;ctx.moveTo(px-rx*.6,py-j);ctx.lineTo(px-rx*.6,py-j-1.4*u);ctx.moveTo(px+rx*.7,py-j*.8);ctx.lineTo(px+rx*.7,py-j*.8-1.4*u);}
      ctx.stroke();
    }
  }
  ctx.globalAlpha=1;
  const strike=quiet?null:stormStrike(time),flash=quiet?0:stormFlash(time);   // quiet = paused scene: the rain holds, but a flash never freezes on screen
  if(flash){ctx.globalAlpha=flash*strength;ctx.fillStyle='#d7eaff';ctx.fillRect(view.x,view.y,view.w,view.h);}
  if(strike&&strike.age<MAP_FX.storm.boltMs){
    const bx=view.x+view.w*strike.x,bottom=view.y+view.h*(.5+.25*seed(strike.n+3.1));
    const end=[bx+(seed(strike.n+2.2)-.5)*view.w*.13,bottom];
    const pts=dischargePath([bx,view.y-12*u],end,strike.n,view.w*.026,24);
    drawDischarge(ctx,pts,dischargeBranches(pts,strike.n,view.w*.016),strike.age/MAP_FX.storm.boltMs,u*1.5,strength);
  }
  ctx.globalAlpha=1;
}

// WEATHER-A extends the shared map pass. Sprites are baked once, never filtered or
// read back per frame. This pass belongs after actors and before canvas/DOM HUD.
export const WEATHER_ZONES = Object.freeze(Object.fromEntries(Object.keys(MAP_FX.cloud.tint).map(zone=>[zone,Object.freeze({tint:MAP_FX.cloud.tint[zone]})])));
export function weatherBudget({width=1440,height=900,dpr=1,reduced=false}={}) {
  if(reduced)return 0;
  // CSS viewport area, with a further high-DPR reduction. World size/zoom must
  // never multiply this budget. One budget is shared by both frontier halves.
  return Math.max(6,Math.min(36,Math.floor(36*Math.min(1,width*height/(1440*900))/Math.max(1,dpr/1.5))));
}
let weatherSprites;
const cloudLayers=new LossWeakMap();
/** FX5 (owner 23:47): in the battle / interrogation scenes the Thai cloud shadows must be plainly visible (the painted backdrops are dark and busy):
 *  stronger peak, bigger patches that cover ~40% of the picture, a faster drift (one pass in ~13 s). The MAP keeps MAP_FX.cloud.th untouched. */
export const SCENE_CLOUD = Object.freeze({ th: Object.freeze({ peak: .55, fit: 1.3, cell: [.62, .52], oddFill: .7, spread: [.85, 1.3], speed: 1.35 }) });
export const cloudOpacityForZone=zone=>MAP_FX.cloud.peakByZone[zone]??MAP_FX.cloud.peak;
const weatherClocks=new WeakMap();
const driftClocks=new WeakMap();
/** Shadow banks have unequal lobes, narrow wisps and open notches. No large
 * central disc: that made every bank read as a round spotlight on the ground.
 * Fog retains its existing soft envelope. These sprites are baked once. */
const FOG_SHAPES=[
  [[.50,.50,.50,.50],[.30,.56,.34,.42],[.72,.48,.34,.44],[.52,.30,.36,.34],[.46,.74,.36,.30]],
  [[.48,.52,.50,.48],[.72,.58,.34,.40],[.26,.46,.34,.42],[.60,.30,.34,.32],[.38,.74,.34,.30]],
  [[.52,.50,.48,.50],[.28,.52,.34,.40],[.76,.56,.32,.42],[.42,.28,.34,.32],[.62,.74,.34,.30]],
];
const SHADOW_SHAPES=[
  [[.13,.61,.12,.12],[.25,.57,.18,.19],[.39,.48,.19,.25],[.53,.59,.16,.18],[.65,.44,.22,.25],[.80,.49,.15,.16],[.92,.43,.07,.08],[.37,.76,.13,.09],[.69,.20,.10,.09]],
  [[.10,.40,.09,.08],[.24,.45,.18,.17],[.38,.35,.18,.22],[.50,.48,.18,.19],[.66,.61,.23,.25],[.82,.59,.14,.16],[.91,.70,.07,.08],[.56,.79,.12,.10],[.30,.16,.10,.07]],
  [[.10,.67,.09,.08],[.24,.62,.17,.16],[.39,.65,.20,.23],[.50,.48,.18,.18],[.63,.34,.20,.24],[.78,.37,.16,.16],[.91,.29,.08,.07],[.34,.85,.11,.08],[.66,.12,.11,.07]],
];
// Real-cloud shadow textures for the Thai town (see MAP_FX.cloud.th). null = still loading, false = unavailable (old gradient blobs are used).
let townShadow={state:'idle',sprites:null};
function townShadowSprites(){
  const art=MAP_FX.cloud.th.art;
  if(townShadow.state==='ready')return townShadow.sprites;
  if(townShadow.state==='failed')return false;
  if(townShadow.state==='loading')return null;
  if(typeof Image==='undefined'||typeof document==='undefined'){townShadow.state='failed';return false;}
  townShadow.state='loading';
  Promise.all(art.files.map(f=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('cloud shadow '+f));im.src=art.dir+f;}))).then(images=>{
    const out=[];
    for(const im of images)for(const flip of [false,true]){
      // Every texture twice (mirrored copy baked once) so neighbouring patches never repeat the same silhouette.
      const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d');
      if(!g)throw new Error('canvas');
      if(flip){g.translate(c.width,0);g.scale(-1,1);}
      g.drawImage(im,0,0);c.aspect=c.width/c.height;out.push(c);
    }
    townShadow={state:'ready',sprites:out};
  }).catch(()=>{townShadow={state:'failed',sprites:null};});
  return null;
}
/** State of the real-cloud shadow textures: 'idle' | 'loading' | 'ready' | 'failed' (test / evidence hook). */
export const townCloudShadowState=()=>townShadow.state;
/** Patch size (world units) of a textured shadow: width from the visible area, height from the cloud's own proportions. */
export function cloudPatchSize(spec,view,aspect,widthFactor,tallFactor,breath=1){
  const pw=Math.sqrt(view.w*view.h)*spec.fit*widthFactor*breath;
  return [pw,pw/aspect*tallFactor];
}
const sprites=new LossMap();
function blobSprites(rgb,kind='shadow'){
  const key=kind+'|'+rgb;
  if(sprites.has(key))return sprites.get(key);
  sprites.set(key,null);
  if(typeof document==='undefined')return null;
  const out=[];
  for(const shape of kind==='fog'?FOG_SHAPES:SHADOW_SHAPES){
    const c=document.createElement('canvas');c.width=256;c.height=160;
    const p=c.getContext('2d');if(!p||typeof p.createRadialGradient!=='function')return null;
    for(const [cx,cy,rx0,ry0] of shape){
      // Keep every feathered ellipse strictly inside the sprite so no blob is ever cut into a hard rectangular edge.
      const rx=Math.min(rx0,cx,1-cx),ry=Math.min(ry0,cy,1-cy),r=rx*256,g=p.createRadialGradient(0,0,0,0,0,r);
      if(typeof g?.addColorStop!=='function')return null;
      for(const [at,a] of kind==='fog'?MAP_FX.shadowEdge:[[0,1],[.45,1],[.70,.86],[.87,.40],[1,0]])g.addColorStop(at,`rgba(${rgb},${a})`);
      p.save();p.translate(cx*256,cy*160);p.scale(1,ry*160/r);p.fillStyle=g;p.fillRect(-r,-r,r*2,r*2);p.restore();
    }
    out.push(c);
  }
  sprites.set(key,out);return out;
}
function weatherArt(){
  if(weatherSprites)return weatherSprites;
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=c.height=128;
  const p=c.getContext('2d'),g=p?.createRadialGradient?.(64,64,0,64,64,64);
  if(typeof g?.addColorStop!=='function')return null;
  g.addColorStop(0,'rgba(135,125,120,1)');g.addColorStop(.45,'rgba(135,125,120,.6)');g.addColorStop(1,'rgba(135,125,120,0)');
  p.fillStyle=g;p.fillRect(0,0,128,128);
  return weatherSprites={smoke:c};
}
/** Visible part of the current drawing space [0,aw]x[0,ah], in that space's units, plus `u` = units per CSS pixel.
 *  Falls back to the whole area when the canvas gives no usable transform (tests, headless stubs). */
export function viewMetrics(ctx,aw,ah){
  const m=typeof ctx.getTransform==='function'?ctx.getTransform():null,cv=ctx.canvas;
  if(!m||typeof m!=='object'||!(m.a>0)||!(m.d>0)||!(cv?.width>0)||!(cv?.height>0))return {x:0,y:0,w:aw,h:ah,u:1};
  const x0=Math.max(0,-m.e/m.a),y0=Math.max(0,-m.f/m.d),x1=Math.min(aw,(cv.width-m.e)/m.a),y1=Math.min(ah,(cv.height-m.f)/m.d);
  if(!(x1>x0&&y1>y0))return null;
  const css=(Number.isFinite(ctx.weatherWidth)&&ctx.weatherWidth)||cv.clientWidth||cv.width/(globalThis.devicePixelRatio||1);
  return {x:x0,y:y0,w:x1-x0,h:y1-y0,u:(cv.width/css)/m.a};
}
/** Wind offset of a drifting field, integrated per canvas so pausing holds it and zooming never makes it jump. */
function driftOffset(ctx,key,time,rate,advance){
  let all=driftClocks.get(ctx);if(!all){all=Object.create(null);driftClocks.set(ctx,all);}
  const c=all[key]||(all[key]={last:time,x:0,y:0});
  const dt=Math.min(250,Math.max(0,time-c.last));c.last=time;
  if(advance){c.x+=rate[0]*dt/1000;c.y+=rate[1]*dt/1000;}
  return c;
}
const cellHash=(i,j,k)=>seed(i*73.13+j*191.7+k*17.31+.5);
/** A drifting lattice of soft patches: a checkerboard of cells (so some patch is always in view) plus rare extras,
 *  each jittered and sized per cell. World-anchored: patches stay on the ground when the camera pans. */
function drawPatchField(ctx,view,spec,off,t,bankAt){
  const cw=view.w*spec.cell[0],ch=view.h*spec.cell[1];
  const i0=Math.floor((view.x-off.x)/cw)-1,i1=Math.ceil((view.x+view.w-off.x)/cw)+1;
  const j0=Math.floor((view.y-off.y)/ch)-1,j1=Math.ceil((view.y+view.h-off.y)/ch)+1;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    if(mod(i+j,2)&&cellHash(i,j,1)>spec.oddFill)continue;
    const bank=bankAt((i+.5)*cw+off.x),sprite=bank?.[Math.floor(cellHash(i,j,2)*bank.length)%bank.length];
    if(!sprite)continue;
    const cx=off.x+(i+.5+(cellHash(i,j,3)-.5)*2*spec.jitter)*cw,cy=off.y+(j+.5+(cellHash(i,j,4)-.5)*2*spec.jitter)*ch;
    const f=spec.spread[0]+cellHash(i,j,5)*(spec.spread[1]-spec.spread[0]),breath=1+spec.breathe*Math.sin(t*.07+cellHash(i,j,6)*6.28);
    const [pw,ph]=spec.fit?cloudPatchSize(spec,view,sprite.aspect||2,f,spec.tallness[0]+cellHash(i,j,7)*(spec.tallness[1]-spec.tallness[0]),breath)
      :[view.w*spec.size[0]*f*breath,view.h*spec.size[1]*(spec.spread[0]+cellHash(i,j,7)*(spec.spread[1]-spec.spread[0]))*breath];
    if(cx+pw/2<view.x||cx-pw/2>view.x+view.w||cy+ph/2<view.y||cy-ph/2>view.y+view.h)continue;
    ctx.globalAlpha=spec.peak*(.88+.12*cellHash(i,j,8));
    ctx.drawImage(sprite,cx-pw/2,cy-ph/2,pw,ph);
  }
}
/** Compose all overlapping patches once, then apply the biome opacity exactly once.
 *  Apply each biome cap only once, including the stronger Thai shadow cap. */
function composedClouds(ctx,view,cloud,off,t,bankAt,bank,townAlpha){
 let layer=cloudLayers.get(ctx);
 if(!layer){
  const canvas=typeof document!=='undefined'?document.createElement('canvas'):null,c=canvas?.getContext?.('2d');
  // Minimal canvas shims can still use the direct-patch fallback.
  if(!c||c.canvas!==canvas)return null;
  layer={canvas,ctx:c};cloudLayers.set(ctx,layer);
 }
 const cssW=view.w/view.u,cssH=view.h/view.u;
 const k=Math.min(1,900/Math.max(cssW,cssH));
 const pw=Math.max(1,Math.round(cssW*k)),ph=Math.max(1,Math.round(cssH*k));
 // Reuse only an unchanged world footprint and sprite bank. Other scene
 // types may have different masks and use the normal drawing path.
 if(bank && layer.bank===bank && layer.townAlpha===townAlpha && t>=layer.at && t-layer.at<.1 &&
    layer.x===view.x && layer.y===view.y && layer.w===view.w && layer.h===view.h &&
    layer.canvas.width===pw && layer.canvas.height===ph)return layer.canvas;
 Object.assign(layer,{bank,townAlpha,at:t,x:view.x,y:view.y,w:view.w,h:view.h});
 if(layer.canvas.width!==pw)layer.canvas.width=pw;if(layer.canvas.height!==ph)layer.canvas.height=ph;
 const c=layer.ctx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pw,ph);c.setTransform(pw/view.w,0,0,ph/view.h,-view.x*pw/view.w,-view.y*ph/view.h);
 drawPatchField(c,view,{...cloud,peak:1},off,t,bankAt);
 // Apply the opacity once on the small combined mask, before enlargement.
 if(townAlpha!=null){
   c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=townAlpha;
   c.globalCompositeOperation='destination-in';c.fillStyle='#000';c.fillRect(0,0,pw,ph);c.restore();
 }
 return layer.canvas;
}
export function weatherViewport(ctx){
  const dpr=globalThis.devicePixelRatio||1;
  return {width:(Number.isFinite(ctx.weatherWidth)&&ctx.weatherWidth)||ctx.canvas?.clientWidth||ctx.canvas?.width/dpr||1440,
    height:(Number.isFinite(ctx.weatherHeight)&&ctx.weatherHeight)||ctx.canvas?.clientHeight||ctx.canvas?.height/dpr||900,dpr};
}
/** Rectangular exclusions are unioned so overlapping labels cannot punch back
 * through an even-odd clip. All coordinates are in the caller's world space. */
export function weatherLabelBounds(rects){
  const out=[];
  for(const input of rects){
    let r=[...input],changed=true;
    while(changed){changed=false;
      for(let i=out.length-1;i>=0;i--){const b=out[i];
        if(r[0]<=b[0]+b[2]&&r[0]+r[2]>=b[0]&&r[1]<=b[1]+b[3]&&r[1]+r[3]>=b[1]){
          const x=Math.min(r[0],b[0]),y=Math.min(r[1],b[1]);
          r=[x,y,Math.max(r[0]+r[2],b[0]+b[2])-x,Math.max(r[1]+r[3],b[1]+b[3])-y];out.splice(i,1);changed=true;
        }
      }
    }out.push(r);
  }return out;
}
export function drawMapWeather(ctx,{zone='th',time=0,W,H,x=0,y=0,reduced=false,
  viewport=weatherViewport(ctx),sources=[],regions=null,labels=[],paused=false,enabled=weatherEnabled(),clouds=true,sceneClouds=false,townShadows=false,sunRays=true}={}) {
  if(!enabled||!(W>0&&H>0))return;
  const art=weatherArt();if(!art)return;
  let clock=weatherClocks.get(ctx);
  if(!clock){clock={raw:time,elapsed:time};weatherClocks.set(ctx,clock);}
  if(!paused)clock.elapsed+=Math.max(0,time-clock.raw);
  clock.raw=time;
  const t=reduced?0:clock.elapsed/1000,budget=weatherBudget({...viewport,reduced});
  ctx.save();
  ctx.beginPath();ctx.rect(x,y,W,H);
  // Keep atmosphere continuous: rectangular text holes exposed bright terrain as white boxes.
  ctx.clip();ctx.translate(x,y);
  const halves=regions||[{zone,from:0,to:1}];
  const mixed=halves.filter(r=>r.mix),mixZones=[...new Set(mixed.map(r=>r.zone))];   // E1: regions flagged mix cover the whole map; `rects` says where that zone's own particles live
  // Cloud shadows come last in the actor pass, so floor, buildings and characters darken together;
  // Text retains its dark outline; HUD buttons are DOM layers above this canvas.
  const view=viewMetrics(ctx,W,H),base=MAP_FX.cloud;
  // Z1-V5-FX: a map that is only Thai ground uses real-cloud shadows once their textures are loaded (none drawn while they load;
  // old gradient blobs if they cannot load). Frontier halves that mix zones, and every other zone, keep the old blobs and values.
  const thaiOnly=halves.every(r=>r.zone==='th'),townZone=townShadows&&!thaiOnly&&halves.every(r=>r.zone===halves[0].zone)?halves[0].zone:null;   // FLUID-Z234: the town of zone 2 / 3 / 4
  const real=thaiOnly?townShadowSprites():townZone?zoneShadowSprites(townZone):false;
  const sceneTh=sceneClouds&&real&&thaiOnly?SCENE_CLOUD.th:null;
  const cloud=real?{...base,...(townZone?base.town:base.th),...(sceneTh||{})}:base;
  const townAlpha=!sceneClouds && !regions && real && W===TOWN_SIZE.w && H===TOWN_SIZE.h
    ? (townZone?base.town.peak:cloudOpacityForZone(zone)) : null;
  let cloudLayer=null;
  if(view&&real!==null&&clouds){
    // Wind speed keeps the old lattice so the drift is the same for every zone.
    const off=driftOffset(ctx,'cloud',time,[base.drift[0]*view.w*base.cell[0]*(sceneTh?.speed||1),base.drift[1]*view.h*base.cell[1]*(sceneTh?.speed||1)],!reduced&&!paused);
    // E1: a mixed map (frontier routes) tints each shadow bank by its position hash, so both zones' clouds share the whole picture instead of two halves.
    const bankZone=cx=>mixZones.length?mixZones[Math.floor(seed(Math.round(cx/Math.max(1,W*.06))+7)*mixZones.length)%mixZones.length]:(halves.find(r=>cx>=r.from*W&&cx<r.to*W)||halves[0]).zone;
    const bankAt=cx=>real||blobSprites((WEATHER_ZONES[bankZone(cx)]||{tint:cloud.fallbackTint}).tint);
    cloudLayer=composedClouds(ctx,view,cloud,off,t,bankAt,!sceneClouds&&!regions&&real,townAlpha);
    if(!cloudLayer)drawPatchField(ctx,view,{...cloud,peak:Math.min(...halves.map(r=>cloudOpacityForZone(r.zone)))},off,t,bankAt);
    ctx.globalAlpha=1;
  }
  if(cloudLayer&&view&&mixed.length){   // E1: one shadow pass over the whole mixed map (a pass per region would double it)
    ctx.globalAlpha=mixed.reduce((v,r)=>v+cloudOpacityForZone(r.zone)*(r.weight??1/mixed.length),0);ctx.drawImage(cloudLayer,view.x,view.y,view.w,view.h);ctx.globalAlpha=1;
  }
  for(const region of halves){
    const style=WEATHER_ZONES[region.zone];if(!style)continue;
    const left=region.from*W,rw=(region.to-region.from)*W;
    ctx.save();ctx.beginPath();ctx.rect(region.mix?0:left,0,region.mix?W:rw,H);ctx.clip();
    if(cloudLayer&&view&&!region.mix){
      ctx.save();
      // Soft shadows only. Keep the normal filter in interiors and at low DPR.
      if(townAlpha!=null && ctx.canvas.width>=1.5*ctx.canvas.clientWidth)ctx.imageSmoothingEnabled=false;
      ctx.globalAlpha=townAlpha!=null?1:sceneTh&&region.zone==='th'?sceneTh.peak:townZone?base.town.peak:cloudOpacityForZone(region.zone);
      ctx.drawImage(cloudLayer,view.x,view.y,view.w,view.h);
      ctx.restore();
    }
    if(region.zone==='asia'){
      ctx.globalAlpha=1;
      // A half keeps one band (the whole strip); a mixed region keeps one band per authored rectangle and shares the particle budget by area.
      const bands=region.mix&&region.rects?region.rects.map(([x0,y0,x1,y1])=>({left:x0*W,top:y0*H,rw:(x1-x0)*W,rh:(y1-y0)*H})):[{left:region.mix?0:left,top:0,rw:region.mix?W:rw,rh:H}];
      const total=bands.reduce((v,band)=>v+band.rw*band.rh,0)||1;
      bands.forEach((band,bi)=>{
        const share=bands.length===1?(region.weight??1/halves.length):band.rw*band.rh/total/Math.max(1,mixed.length||halves.length);
        const nLeaf=bands.length===1?Math.min(36,Math.ceil(budget*share)):Math.min(36,Math.max(1,Math.ceil(budget*share))),nDust=Math.floor(budget*share);
        ctx.save();ctx.beginPath();ctx.rect(band.left,band.top,band.rw,band.rh);ctx.clip();
        // Soft textured shafts follow visible scene coordinates and remain clipped to this biome.
        if(sunRays&&view){const rayX=Math.max(band.left,view.x),rayRight=Math.min(band.left+band.rw,view.x+view.w),rayY=Math.max(band.top,view.y),rayBottom=Math.min(band.top+band.rh,view.y+view.h);
          if(rayRight>rayX&&rayBottom>rayY)drawAsiaSunRays(ctx,{x:rayX,y:rayY,w:rayRight-rayX,h:rayBottom-rayY},clock.elapsed,{reduced,strength:region.weight??1});}
        // Zone2 has slender jade/gold leaves, distinct from Thai embers and fire-pillar light.
        const px0=region.weight!=null&&view?view.x:band.left,py0=region.weight!=null&&view?view.y:band.top;
        const pw=region.weight!=null&&view?view.w:band.rw,ph=region.weight!=null&&view?view.h:band.rh;
        for(let i=0;i<nLeaf;i++){
          const k=i+bi*37,px=px0+mod(seed(k+390)*pw+t*(8+seed(k+42)*5),pw),py=py0+mod(seed(k+89)*ph+t*(10+seed(k+24)*9),ph),size=Math.max(3,Math.min(11,W*.007));
          ctx.save();ctx.translate(px,py);ctx.rotate(t*.7+k);ctx.globalAlpha=.4+seed(k+18)*.25;ctx.fillStyle=k%3?'#95b86b':'#e4c474';ctx.beginPath();ctx.moveTo(-size,0);ctx.quadraticCurveTo(0,-size*.45,size,0);ctx.quadraticCurveTo(0,size*.4,-size,0);ctx.fill();ctx.restore();
        }
        for(let i=0;i<nDust;i++){
          const k=i+bi*37,px=px0+mod(seed(k+51)*pw+t*3,pw),py=py0+mod(seed(k+91)*ph-t*5,ph);
          ctx.globalAlpha=.12+seed(k+18)*.13;ctx.fillStyle='#fff1bd';ctx.beginPath();ctx.arc(px,py,1+seed(k+3),0,Math.PI*2);ctx.fill();
        }
        ctx.restore();
      });
    }
    if(region.zone==='th'&&budget&&sources.length){
      for(let i=0;i<Math.floor(budget/halves.length);i++){
        const p=sources[i%sources.length],age=mod(t*.16+seed(i+12),1);
        const sx=p[0]+Math.sin(age*3+i)*W*.003+age*W*.008,sy=p[1]-age*H*.065,r=W*(.004+age*.009);
        ctx.globalAlpha=Math.sin(age*Math.PI)*.12;
        ctx.drawImage(art.smoke,sx-r,sy-r*1.4,r*2,r*2.8);
      }
    }
    ctx.restore();
  }
  ctx.restore();
}
let fogCache;
function fogSprite() {
  if(fogCache!==undefined)return fogCache;
  fogCache=null;
  if(typeof document==='undefined')return null;
  const cv=document.createElement('canvas');cv.width=128;cv.height=32;
  const c=cv.getContext('2d'),g=c?.createRadialGradient?.(64,64,0,64,64,64);
  if(typeof g?.addColorStop!=='function')return null;
  g.addColorStop(0,'rgba(201,226,241,.8)');g.addColorStop(1,'rgba(201,226,241,0)');
  c.scale(1,.25);c.fillStyle=g;c.fillRect(0,0,128,128);return fogCache=cv;
}
export function drawMapAmbientSky(ctx, zone, time, W, H, reduced = false, town = false) {
  if(town&&(zone==='west'||zone==='cyberhell'))return;   // E7 (owner 3 Dec): the zone 3 / 4 town's snow and rain fall over every sprite (drawMapAmbientOver), never under the buildings / trees / people
  drawBiomeWeather(ctx,zone,time,W,H,reduced,undefined,null,{layer:town?'sky':'all'});
}
/** Zone 3 / 4 town: snow (zone 3) and rain, splashes and lightning (zone 4), painted after every sprite so they fall over buildings, trees and characters too.
 *  (layer 'top' = the snow without its fog banks - those are depth-sorted into the actor list - or the rain.) */
export function drawMapAmbientOver(ctx, zone, time, W, H, reduced = false) {
  if(zone==='cyberhell')drawBiomeWeather(ctx,zone,time,W,H,reduced,undefined,null,{layer:'over'});
  else if(zone==='west')drawBiomeWeather(ctx,zone,time,W,H,reduced,undefined,null,{layer:'top'});
}

// T1c: the shared sprites (lantern glow, weather puff, fog puff, the real-cloud shadow textures) are blank after a GPU loss: forget them, the next frame bakes them again
registerGpuLossReset('map-ambient',()=>{lanternSprite=undefined;weatherSprites=undefined;fogCache=undefined;townShadow={state:'idle',sprites:null};});
