import {mapDprCap} from './graphics-setting.js';
import {clearTerrainDetail} from './terrain-detail.js';
import {loadImage,revisedImageUrl} from './asset-preload.js';
import {useLocalAtlas,loadLocalAtlas,drawLocalAtlas} from './town-local-atlas.js';
import {repairTownTerrain} from './town-terrain-repair.js';
// Zone 1 ground = the painted map img/map-zone1/v5 (4915x3277 px for the 3840x2560 world, 1.28 px per unit),
// cut into 20 webp chunks (1024 px; last column 819, last row 205) plus a 1536x1024 preview. (v7: same grid at 2x, see zone-skin.js)
// The loading gate pins the active zone. Streaming remains available for recovery when chunks are
// not ready yet and serves the overview (<0.38 device px per unit) and the minimap on its own.
import {TOWN_SIZE,TOWN_ENTRY} from './town-layout.js?v=k1d';
import {bakeResidentTile,retainLitTile,drawHellTerrain,prepareTownLighting,releaseTownLighting,townLightingBakedPixels,townLightingBakeStats} from './town-lighting.js?v=fire-v2';
import {activeTownSkin,activeTownZone,onActiveTownZone,townSkinOf,ZONE_SKIN} from './zone-skin.js';
import {registerGpuLossReset} from './gpu-budget.js';

// Zone 1 constants stay exported (preload, tests); every function below reads the ACTIVE zone skin (zone-skin.js)
// so a zone with its own painted ground reuses the same chunk loader.
export const TOWN_TERRAIN_DIR = ZONE_SKIN.th.terrain.dir;
export const TOWN_TERRAIN_PREVIEW = ZONE_SKIN.th.terrain.preview;
export const TOWN_TERRAIN_FULL_PX = ZONE_SKIN.th.terrain.fullPx;
// Chunk size and grid come from the zone-1 ground set in zone-skin.js (ZONE1_GROUND_SET): v5 = 1024 px chunks of 4915x3277,
// v7 = 2048 px chunks of 9830x6554. Both are a 5 x 4 grid, so nothing below is tied to one resolution.
export const TOWN_TERRAIN_CHUNK_PX = ZONE_SKIN.th.terrain.chunk;
export const TOWN_TERRAIN_COLS = Math.ceil(TOWN_TERRAIN_FULL_PX.w / TOWN_TERRAIN_CHUNK_PX), TOWN_TERRAIN_ROWS = Math.ceil(TOWN_TERRAIN_FULL_PX.h / TOWN_TERRAIN_CHUNK_PX);
const grid = (t=activeTownSkin().terrain) => {
  const c = t.chunk || TOWN_TERRAIN_CHUNK_PX;
  return {chunk:c, cols:Math.ceil(t.fullPx.w/c), rows:Math.ceil(t.fullPx.h/c), full:t.fullPx,
    unitX:TOWN_SIZE.w/t.fullPx.w, unitY:TOWN_SIZE.h/t.fullPx.h};
};
export const townTerrainGrid = zone => grid((townSkinOf(zone)||ZONE_SKIN.th).terrain);
// World rectangle of chunk (row,col), 1-based like the file names r{row}-c{col}.webp.
export function townChunkRect(row,col,zone=activeTownZone()) {
  const G = townTerrainGrid(zone), x0 = (col-1)*G.chunk, y0 = (row-1)*G.chunk;
  const x1 = Math.min(G.full.w, x0+G.chunk), y1 = Math.min(G.full.h, y0+G.chunk);
  return {x:x0*G.unitX, y:y0*G.unitY, w:(x1-x0)*G.unitX, h:(y1-y0)*G.unitY};
}
export const townChunkUrl = (row,col,zone=activeTownZone()) => `${(townSkinOf(zone)||ZONE_SKIN.th).terrain.dir}r${row}-c${col}.webp`;
const DETAIL_FROM = 0.38;         // preview density is1536/3840=.4px/unit; switch before it magnifies
const MAX_LOADING = 3;
// P2 (4 Dec 2026): the old 15 s timeout killed a download that was still running (400 KB/s + a slow CPU: three chunks timed out twice, the ground took 45 s to turn sharp).
// A chunk now has a long download budget (an image has no progress events, so "no progress" = this much time without the file arriving) and its own budget for decode + grade.
const CHUNK_TIMEOUT_MS = 60000, CHUNK_BAKE_TIMEOUT_MS = 120000, RETRY_BASE_MS = 1000, RETRY_MAX_MS = 30000;
export const townTerrainImage = () => store().preview?.ready ? store().preview.image : null;

// One store per zone skin: its 1536x1024 preview and its chunks (a zone switch never mixes ground).
const stores = new Map();
const store = (zone=activeTownZone()) => {
  let st = stores.get(zone);
  if (!st) { st = {chunks:new Map(), preview:null, previewWait:null, pre:new Map(), view:{mode:'pending',visible:0}}; stores.set(zone,st); }
  return st;
};
const localAtlasFor = (zone=activeTownZone()) => useLocalAtlas(zone,(townSkinOf(zone)||ZONE_SKIN.th).terrain);
let loading = 0, frame = 0;
// T1c: after a GPU loss the graded ground of every chunk and the preview are blank: every chunk goes back to 'idle' (the camera asks for the visible ones again and they are
// fetched / graded exactly like a first visit), in-flight loads are made stale, the preview is requested again.
registerGpuLossReset('town-terrain', () => {
  for (const st of stores.values()) {
    for (const c of st.chunks.values()) { c.generation++; c.image = null; c.state = 'idle'; c.failures = 0; c.retryAt = 0; }
    // S3 (P2): the preview is a permanent second layer - it is a decoded <img> (CPU memory, not a GPU canvas), so it survives the loss; only its graded canvas is gone, and drawHellTerrain
    // grades it again on the next draw.  It used to be set to null here: no picture at all for 2-7 s (black ground) until it had been fetched and graded again.
    st.pre.clear(); st.resident=false; st.epoch=(st.epoch||0)+1;
  }
  loading = 0;
  lossLog.resets++;
  try { console.warn('[avegee] ground reset after a GPU loss (#' + lossLog.resets + '): ' + [...stores.values()].reduce((n,st)=>n+st.chunks.size,0) + ' chunks go back to idle, the preview stays on screen while the sharp chunks are fetched again'); } catch {}
});
export const lossLog = {resets:0};
// A chunk the camera is already waiting for (the sharp view is held back on the overview until every visible chunk is ready) is graded with a bigger slice
// per frame than one that is only being prefetched.
const bakeBudget = () => store().urgent ? 10 : 4;
export function preloadTownTerrainPreview(timeoutMs=30000,zone=activeTownZone()) {
  const st = store(zone), url = (townSkinOf(zone)||ZONE_SKIN.th).terrain.preview, repairs = !!(townSkinOf(zone)||ZONE_SKIN.th).terrain.repairs;
  if(localAtlasFor(zone)) loadLocalAtlas();
  if(st.preview?.ready)return Promise.resolve(st.preview.image);
  if(st.previewWait)return st.previewWait;
  st.previewWait=new Promise((resolve,reject)=>{
    let ended=false,active;
    const timer=setTimeout(()=>finish(new Error('town preview timeout')),timeoutMs);
    function finish(error,image){if(ended)return;ended=true;clearTimeout(timer);if(active)active.onload=active.onerror=null;if(error){st.preview=null;reject(error);}else{st.preview={image,ready:true};resolve(image);}}
    function attempt(fresh){
      const image=new Image();active=image;st.preview={image,ready:false};image.decoding='async';
      image.onload=async()=>{try{if(image.decode)await image.decode();const ready=repairs?await repairTownTerrain(image):image;await prepareTownLighting(ready,[0,0,TOWN_SIZE.w,TOWN_SIZE.h]);finish(null,ready);}catch(error){if(!fresh)attempt(true);else finish(error);}};
      image.onerror=()=>{if(!fresh)attempt(true);else finish(new Error('town preview unavailable'));};
      image.src=fresh?url+'?recover='+Date.now():revisedImageUrl(url);
    }
    attempt(false);
  }).finally(()=>{st.previewWait=null;});
  return st.previewWait;
}
function ensurePreview(){if(!store().preview&&typeof Image!=='undefined')preloadTownTerrainPreview().catch(()=>{});}
function request(row,col) {
  const key = row+','+col, zone = activeTownZone(), zst = store(zone), chunks = zst.chunks;
  let c = chunks.get(key);
  if (!c) { c = {image:null, state:'idle', at:0, failures:0, retryAt:0, generation:0}; chunks.set(key,c); }
  if (c.state === 'error' && Date.now() >= c.retryAt) c.state = 'idle';
  if (c.state !== 'idle' || loading >= MAX_LOADING || typeof Image === 'undefined') return c;
  c.state = 'loading'; loading++;
  const generation=++c.generation;
  // P2: a chunk the loading page already fetched and decoded (prefetchTownGround) is adopted as it is: no second request, no second decode
  const adopted = c.failures ? null : zst.pre.get(key) || null;
  if (adopted) zst.pre.delete(key);
  const image = adopted || new Image(); c.image = image; image.decoding = 'async';
  let settled=false;
  let timer=setTimeout(()=>done(false),CHUNK_TIMEOUT_MS);
  const current=()=>!settled&&c.generation===generation;
  const done = (ok,ready=null) => {
    if(!current())return;
    settled=true;clearTimeout(timer);image.onload=image.onerror=null;loading--;
    c.state=ok?'ready':'error';c.image=ok?ready:null;
    if(ok){c.failures=0;c.retryAt=0;}
    else {c.failures++;c.retryAt=Date.now()+Math.min(RETRY_MAX_MS,RETRY_BASE_MS*2**Math.min(5,c.failures-1));}
  };
  const process = async () => {
    if(!current())return;
    clearTimeout(timer); timer=setTimeout(()=>done(false),CHUNK_BAKE_TIMEOUT_MS);   // the file is here: the download budget is over, decode + grading get their own
    try {
      if(image.decode)await image.decode();
      if(!current())return;
      const ready=(townSkinOf(zone)||ZONE_SKIN.th).terrain.repairs?await repairTownTerrain(image,{row,col}):image;
      // LOAD-01b: grade the chunk in small slices before it counts as ready, so the first drawn frame never pays for it.
      const r=townChunkRect(row,col,zone);
      await prepareTownLighting(ready,[r.x,r.y,r.w,r.h],bakeBudget);
      if(!current())return;
      done(true,ready);
    } catch {done(false);}
  };
  image.onload = process;
  image.onerror = () => done(false);
  if (adopted) process();
  else {
    const url=townChunkUrl(row,col,zone);
    image.src=c.failures?url+'?recover='+Date.now():revisedImageUrl(url);
  }
  return c;
}
// P2: which chunks does the first view of a town show?  The camera opens on the judgement dais (TOWN_ENTRY.goal); `half` is half the visible world rectangle
// (1791 x 981 window = about 460 x 270 world units: 6 chunks of the zone-1 ground).  Bigger windows scale it.
export function townSpawnChunks(zone=activeTownZone(), scale=1) {
  const [cx,cy] = TOWN_ENTRY.goal, hx = 460*scale, hy = 270*scale, G = townTerrainGrid(zone), out = [];
  for (let row = 1; row <= G.rows; row++) for (let col = 1; col <= G.cols; col++) {
    const r = townChunkRect(row,col,zone);
    if (r.x > cx+hx || r.x + r.w < cx-hx || r.y > cy+hy || r.y + r.h < cy-hy) continue;
    out.push([row,col,Math.hypot(r.x+r.w/2-cx,r.y+r.h/2-cy)]);
  }
  return out.sort((a,b)=>a[2]-b[2]).map(([row,col])=>({row,col,url:townChunkUrl(row,col,zone)}));
}
const prefetching = new Map();
/** P2: fetch + decode the chunks around the spawn (the first view) before the player enters the town, three at a time, one request per file; request() adopts them.
 *  Resolves when every one is in (or has failed: the normal loader then asks again).  Safe to call twice. */
export function prefetchTownGround(zone=activeTownZone(), viewport=(typeof innerWidth==='number'?{w:innerWidth,h:innerHeight}:null)) {
  if (typeof Image === 'undefined') return Promise.resolve(0);
  if (localAtlasFor(zone)) return loadLocalAtlas().then(ok=>ok ? 1 : prefetchTownGround(zone,viewport));
  if (prefetching.has(zone)) return prefetching.get(zone);
  const k = viewport ? Math.max(.7, Math.min(1.8, Math.max(viewport.w/1791, viewport.h/981))) : 1;
  const zst = store(zone), list = townSpawnChunks(zone,k).filter(({row,col}) => !zst.pre.has(row+','+col) && !(zst.chunks.get(row+','+col)?.state === 'ready'));
  let next = 0, got = 0;
  const lane = async () => {
    while (next < list.length) {
      const {row,col,url} = list[next++], key = row+','+col, existing = zst.chunks.get(key);
      if (existing && existing.state !== 'idle') continue;   // the camera already asked for it
      try {
        await new Promise((resolve,reject) => {
          const image = new Image(); image.decoding = 'async';
          const timer = setTimeout(() => { image.onload = image.onerror = null; reject(new Error('timeout')); }, CHUNK_TIMEOUT_MS);
          image.onload = async () => {
            clearTimeout(timer);
            try {
              if (image.decode) await image.decode();
              // grade it now (in the worker, off the main thread) while the player is still on the title page: the first frame in the town then finds the sharp chunk ready.
              // Only when the zone being loaded is the zone the grader reads its light from (activeTownSkin), and not for a zone whose ground needs the repair pass.
              if (activeTownZone() === zone && !(townSkinOf(zone)||ZONE_SKIN.th).terrain.repairs) { const r = townChunkRect(row,col,zone); try { await prepareTownLighting(image,[r.x,r.y,r.w,r.h],4); } catch { /* graded on demand instead */ } }
              zst.pre.set(key,image); got++; resolve();
            } catch (e) { reject(e); }
          };
          image.onerror = () => { clearTimeout(timer); reject(new Error('unavailable')); };
          image.src = revisedImageUrl(url);
        });
      } catch { /* the camera's own loader will ask again */ }
    }
  };
  const p = Promise.all([lane(),lane(),lane()]).then(() => got).finally(() => { setTimeout(() => prefetching.delete(zone), 0); });
  prefetching.set(zone,p);
  return p;
}
// Travel may be cancelled before the active skin changes. Only the actual
// switch releases the current town and invalidates outstanding tile jobs.
onActiveTownZone(zone=>{
  for (const [key,st] of stores) if (key!==zone) {
    for (const c of st.chunks.values()) {
      if (c.state==='loading') loading--;
      release(c);
    }
    if (st.preview?.ready) releaseTownLighting(st.preview.image);
    stores.delete(key);
  }
  clearTerrainDetail();
});

export function zoneGround(zone) {
  if (localAtlasFor(zone)) return [];
  const g=townTerrainGrid(zone), tiles=[];
  for(let row=1;row<=g.rows;row++) for(let col=1;col<=g.cols;col++) {
    const r=townChunkRect(row,col,zone);
    tiles.push({row,col,url:townChunkUrl(row,col,zone),r,
      W:Math.min(g.chunk,g.full.w-(col-1)*g.chunk),H:Math.min(g.chunk,g.full.h-(row-1)*g.chunk),
      distance:Math.hypot(r.x+r.w/2-TOWN_ENTRY.goal[0],r.y+r.h/2-TOWN_ENTRY.goal[1])});
  }
  return tiles.sort((a,b)=>a.distance-b.distance);
}
export const zoneTerrainReady = zone => !!stores.get(zone)?.resident &&
  stores.get(zone).atlas===localAtlasFor(zone);

export async function prepareZoneTerrain(zone, progress=()=>{}) {
  if (zone!==activeTownZone()) return ['inactive'];
  const st=store(zone), epoch=st.epoch=(st.epoch||0)+1;
  const valid=()=>activeTownZone()===zone && stores.get(zone)===st && st.epoch===epoch;
  if (localAtlasFor(zone) && await loadLocalAtlas()) {
    if (!valid()) return ['stale'];
    st.atlas=true; st.resident=true;
    return [];
  }
  st.atlas=false;
  const list=zoneGround(zone), failed=[];
  // Pre-size the sole ground copy for the normal near camera only if it
  // preserves all native detail and costs at most 1.15² of the RGBA bytes.
  const dpr=Math.min(globalThis.devicePixelRatio||1,mapDprCap());
  const scale=5*dpr*Math.min(globalThis.innerWidth/TOWN_SIZE.w,globalThis.innerHeight/TOWN_SIZE.h);
  const g=townTerrainGrid(zone), ratio=scale*g.unitX;
  // Multi-emitter towns spend more of the loading budget on hue grading.
  // Keep those at source resolution, as on memory-constrained devices.
  const fit=ratio>=1 && ratio<=1.15 && !(globalThis.navigator?.deviceMemory<=4)
    && townSkinOf(zone).light.emit.length===1;
  st.cap=list.length;
  let next=0,done=0;
  async function lane(index) {
    while (valid() && next<list.length) {
      const {row,col,url,r,W,H}=list[next++], key=row+','+col;
      const rect=[r.x,r.y,r.w,r.h];
      if (st.chunks.get(key)?.state!=='ready') {
        let image;
        try {
          const repairs=townSkinOf(zone).terrain.repairs;
          const size=fit?[Math.round(r.w*scale)+(col<g.cols?1:0),Math.round(r.h*scale)+(row<g.rows?1:0)]:null;
          if (!repairs) image=await bakeResidentTile(url,W,H,rect,index,size);
          if (!image && valid()) {
            const raw=await loadImage(url,CHUNK_TIMEOUT_MS);
            const source=repairs?await repairTownTerrain(raw,{row,col}):raw;
            if (!valid()) return;
            await prepareTownLighting(source,rect);
            image=retainLitTile(source);
          }
          if (!valid()) { if(image) releaseTownLighting(image); return; }
          const old=st.chunks.get(key);
          if(old) { if(old.state==='loading')loading--; release(old); }
          st.chunks.set(key,{state:'ready',image,at:frame,generation:0,failures:0});
        } catch { failed.push(url); }
      }
      progress(++done,list.length);
    }
  }
  await Promise.all([lane(0),lane(1),lane(2)]);
  if (!valid()) return ['stale'];
  st.resident=!failed.length;
  return failed;
}

/** FLUID-SHADER: draw the part of the graded ground (grade + detail + glow, exactly what the camera shows) inside `rect` (world units) onto `ctx`,
 *  whose transform maps world -> its pixels.  Only chunks that are ALREADY decoded are used (nothing is requested, no camera state is touched);
 *  returns false, drawing nothing, when any chunk the rectangle needs is not ready yet. */
export function drawTownGroundRectIfReady(ctx, rect, time=0) {
  if (localAtlasFor()) return drawLocalAtlas(ctx,rect,time,false);
  const G = grid(), st = store(), need = [];
  for (let row = 1; row <= G.rows; row++) for (let col = 1; col <= G.cols; col++) {
    const r = townChunkRect(row,col);
    if (r.x > rect[0]+rect[2] || r.x + r.w < rect[0] || r.y > rect[1]+rect[3] || r.y + r.h < rect[1]) continue;
    const c = st.chunks.get(row+','+col);
    if (!c || c.state !== 'ready' || !c.image) return false;
    need.push({row,col,r,c});
  }
  if (!need.length) return false;
  const m = ctx.getTransform(), eps = 1/Math.max(m.a, 1e-6);
  for (const {row,col,r,c} of need) drawHellTerrain(ctx,c.image,time,false, r.x, r.y, r.w + (col < G.cols ? eps : 0), r.h + (row < G.rows ? eps : 0));
  return true;
}
/** FLUID-SHADER: the ground inside `rect` for a texture the shader keeps.  'detail' = the graded chunks (sharp), 'preview' = the 1536x1024 painting (only until
 *  the chunks are decoded, and always on the far overview), false = nothing is ready yet.  Draws nothing when false.  Never recolours. */
export function drawTownGroundRectAny(ctx, rect, time=0, mode='any') {   // mode: 'any' | 'detail' (chunks only) | 'preview' (painting only)
  if (mode !== 'preview' && drawTownGroundRectIfReady(ctx, rect, time)) return 'detail';
  if (mode === 'detail') return false;
  const pv = store().preview?.ready ? store().preview.image : null;
  if (!pv) return false;
  ctx.save(); ctx.beginPath(); ctx.rect(rect[0], rect[1], rect[2], rect[3]); ctx.clip();
  drawHellTerrain(ctx, pv, time, false, 0, 0, TOWN_SIZE.w, TOWN_SIZE.h);
  ctx.restore();
  return 'preview';
}
/** FLUID-SHADER: ask for the chunks a rectangle needs (the camera only asks for the ones it shows).  Cheap when they are already there. */
export function requestTownGroundRect(rect) {
  if(localAtlasFor()) return;
  const G = grid();
  for (let row = 1; row <= G.rows; row++) for (let col = 1; col <= G.cols; col++) {
    const r = townChunkRect(row,col);
    if (r.x > rect[0]+rect[2] || r.x + r.w < rect[0] || r.y > rect[1]+rect[3] || r.y + r.h < rect[1]) continue;
    const c = store().chunks.get(row+','+col);
    if (!c || c.state === 'idle' || c.state === 'error') request(row,col);
  }
}
/** Test / tool hook: how many chunks are decoded or on their way. */
export const townTerrainViewStats = () => ({...store().view});
let viewAt = 0;
const recordView=(ctx,view)=>{if(ctx.canvas.width>=300){if(view.mode==='loading-detail')store().loadingFrames=(store().loadingFrames||0)+1;store().view=view;viewAt=typeof performance!=='undefined'?performance.now():Date.now();}}; // minimap must not overwrite camera diagnostics
/** P2: true while the camera is on screen, showing the blurred preview because the sharp chunks it needs are still on their way.  preload.js pauses its background
 *  downloads while this is true so they do not take the bandwidth of the chunks the player is waiting for (on the title screen it is false: the background load runs). */
export const townGroundWaiting = () => store().view.mode === 'loading-detail' && (typeof performance!=='undefined'?performance.now():Date.now()) - viewAt < 1500;
export const townTerrainStats = () => {
  const s = {idle:0, loading:0, ready:0, error:0};
  for (const c of store().chunks.values()) s[c.state]++;
  const st = store();
  const pv=st.preview?.image;
  const bytes=4*[...st.chunks.values()].reduce((n,c)=>n+(c.image?townLightingBakedPixels(c.image):0),0);
  const previewBytes=pv?4*(pv.naturalWidth*pv.naturalHeight+townLightingBakedPixels(pv)):0;
  return {...s, resident:zoneTerrainReady(activeTownZone()),bytes,previewBytes,loadingFrames:st.loadingFrames||0, bake:townLightingBakeStats(), preview:!!st.preview?.ready, evicted:st.evicted||0, cap:st.cap||0, bakedMB:Math.round(bytes/1048576)};
};
/** FX3: memory the graded chunks may hold (bytes).  A 2048 px chunk keeps one 16.8 MB canvas (+ a cropped glow layer on lava chunks), so 120 MB = 7 chunks; the 1024 px tiles of v7 (4.2 MB) get 28; v5 never reaches it. */
export const TERRAIN_MEMORY_BUDGET = 120e6;
const EVICT_AFTER_FRAMES = 30;   // a chunk is only dropped after it has been off screen this long (a quick step back never reloads)
export const townTerrainCap = G => Math.floor(TERRAIN_MEMORY_BUDGET / (G.chunk * G.chunk * 4));
function release(c) { if (c.image) releaseTownLighting(c.image); c.image = null; c.state = 'idle'; c.generation++; }
/** Drop least-recently-drawn chunks beyond the cap.  Visible chunks are never dropped (a very large window may hold more than the cap). */
function evictFar(G, visibleKeys) {
  const st = store(), cap = Math.max(townTerrainCap(G), visibleKeys.size + 1);
  const ready = [...st.chunks.entries()].filter(([, c]) => c.state === 'ready');
  let over = ready.length - cap;
  if (over <= 0) return;
  for (const [key, c] of ready.sort((a, b) => a[1].at - b[1].at)) {
    if (over <= 0) break;
    if (visibleKeys.has(key) || frame - c.at < EVICT_AFTER_FRAMES) continue;
    release(c); st.evicted = (st.evicted || 0) + 1; over--;
  }
}

/** Draw the visible part of the painted ground. `resolve` and `time` are accepted for the old call sites. */
export function drawTownTerrain(ctx,resolve,time=0,reduced=true) {
  ensurePreview();
  const m = ctx.getTransform ? ctx.getTransform() : null;
  const scale = m && Number.isFinite(m.a) && m.a > 0 ? m.a : 1;
  const plain = m && !m.b && !m.c;
  // Visible world rectangle (the whole world when the transform is unusual).
  let vx0 = 0, vy0 = 0, vx1 = TOWN_SIZE.w, vy1 = TOWN_SIZE.h;
  if (plain) {
    vx0 = Math.max(0, -m.e/m.a); vy0 = Math.max(0, -m.f/m.d);
    vx1 = Math.min(TOWN_SIZE.w, (ctx.canvas.width - m.e)/m.a); vy1 = Math.min(TOWN_SIZE.h, (ctx.canvas.height - m.f)/m.d);
  }
  ctx.save();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  const pv = store().preview?.ready ? store().preview.image : null;
  if (plain && localAtlasFor()) {
    loadLocalAtlas();
    const drawn=drawLocalAtlas(ctx,[vx0,vy0,vx1-vx0,vy1-vy0],time,reduced);
    if (!drawn && pv) drawHellTerrain(ctx,pv,time,reduced,0,0,TOWN_SIZE.w,TOWN_SIZE.h);
    recordView(ctx,{mode:drawn?'detail':'loading-detail',visible:drawn?1:0});
    ctx.restore();
    return;
  }
  const G = grid();
  if (scale < DETAIL_FROM) {
    recordView(ctx,{mode:'overview',visible:0});
    if (pv) drawHellTerrain(ctx,pv,time,reduced,0,0,TOWN_SIZE.w,TOWN_SIZE.h);
    ctx.restore();
    return;
  }
  frame++;
  const visible=[];
  for (let row = 1; row <= G.rows; row++) for (let col = 1; col <= G.cols; col++) {
    const r=townChunkRect(row,col);
    if (r.x > vx1 || r.x + r.w < vx0 || r.y > vy1 || r.y + r.h < vy0) continue;
    visible.push({row,col,r,c:request(row,col)});
  }
  // Never mix preview pixels and sharp chunks in one camera frame.  Their different source
  // resolutions used to expose 1024px rectangles under buildings and trees while streaming.
  // The preview is a complete clean painting, so keep it until every visible chunk is ready,
  // then switch the whole camera footprint to sharp art at once.
  store().urgent = !visible.every(v=>v.c.state==='ready');
  if(store().urgent) {
    recordView(ctx,{mode:'loading-detail',visible:visible.length});
    if(pv)drawHellTerrain(ctx,pv,time,reduced,0,0,TOWN_SIZE.w,TOWN_SIZE.h);
    ctx.restore();
    return;
  }
  recordView(ctx,{mode:'detail',visible:visible.length});
  // 1 device px of overlap hides hairline seams between neighbouring chunks at fractional scales.
  const eps = 1/scale;
  for (const {row,col,r,c} of visible) {
    c.at = frame;
    drawHellTerrain(ctx,c.image,time,reduced, r.x, r.y, r.w + (col < G.cols ? eps : 0), r.h + (row < G.rows ? eps : 0));
  }
  if (store().resident) { ctx.restore(); return; }
  // Prefetch ahead of the walk: the ring around the camera is shifted toward where the camera is going (smoothed motion), nearest chunk first, so the
  // next chunk is decoded + graded (in 4 ms slices) before it enters the screen.  Nothing is requested once the memory cap is reached.
  const st = store(), cx = (vx0 + vx1) / 2, cy = (vy0 + vy1) / 2;
  if (st.lastCam) { st.trend.x = st.trend.x * .9 + (cx - st.lastCam.x) * .1; st.trend.y = st.trend.y * .9 + (cy - st.lastCam.y) * .1; }
  else st.trend = {x:0, y:0};
  st.lastCam = {x:cx, y:cy};
  const leadX = Math.max(-900, Math.min(900, st.trend.x * 180)), leadY = Math.max(-700, Math.min(700, st.trend.y * 180));
  const padX = 400, padY = 300, ring = [];
  for (let row = 1; row <= G.rows; row++) for (let col = 1; col <= G.cols; col++) {
    const r = townChunkRect(row,col);
    if (r.x > vx1+padX+Math.max(0,leadX) || r.x + r.w < vx0-padX+Math.min(0,leadX) || r.y > vy1+padY+Math.max(0,leadY) || r.y + r.h < vy0-padY+Math.min(0,leadY)) continue;
    ring.push({row,col,d:Math.hypot(r.x + r.w/2 - (cx + leadX), r.y + r.h/2 - (cy + leadY))});
  }
  st.cap = Math.max(townTerrainCap(G), visible.length + 1);
  const inMemory = () => [...st.chunks.values()].filter(c => c.state === 'ready' || c.state === 'loading').length;
  const visibleKeys = new Set(visible.map(v => v.row+','+v.col));
  let room = Math.max(0, st.cap - visible.length);   // only this many ring tiles are wanted (and protected from eviction): the nearest ones along the walk
  for (const {row,col,d} of ring.sort((a, b) => a.d - b.d)) {
    if (room-- <= 0) break;
    const c = st.chunks.get(row+','+col);
    if (c && c.state !== 'idle' && c.state !== 'error') { if (c.state === 'ready') c.at = Math.max(c.at, frame - EVICT_AFTER_FRAMES + 1); continue; }
    if (loading >= MAX_LOADING) continue;
    if (inMemory() >= st.cap) {
      // at the cap: drop the ready, off-screen chunk that is farthest from where the camera is heading - if it is farther than this one
      let victim = null, vd = -1;
      for (const [key, v] of st.chunks) {
        if (v.state !== 'ready' || visibleKeys.has(key)) continue;
        const [vr, vc] = key.split(',').map(Number), vr_ = townChunkRect(vr, vc), dd = Math.hypot(vr_.x + vr_.w/2 - (cx + leadX), vr_.y + vr_.h/2 - (cy + leadY));
        if (dd > vd) { vd = dd; victim = v; }
      }
      if (!victim || vd <= d) break;
      release(victim); st.evicted = (st.evicted || 0) + 1;
    }
    request(row,col);
  }
  evictFar(G, visibleKeys);
  ctx.restore();
}
