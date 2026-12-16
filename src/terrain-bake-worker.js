// Z1-V5-FX3: grades one terrain tile off the main thread.  Receives an ImageBitmap + the light field, returns the graded ground and the (1/glowDiv) glow layer
// as ImageBitmaps.  Same maths as the main-thread fallback (town-grade.js gradeStrip).
import { gradeStrip, lightColumns } from './town-grade.js?v=20261105-z1v5-fx4-pf5';   // workers ignore the page import map: the release id is carried here
const SH = 128;
// The 1/4-size glow layer is often almost empty. Merge occupied 8px
// cells into disjoint horizontal runs and include both filter neighbours.
export function glowRuns(alpha,w,h) {
  const runs=[], step=8;
  for(let y=0;y<h;y+=step){
    let start=-1;
    for(let x=0;x<w;x+=step){
      let lit=false;
      for(let j=Math.max(0,y-1);!lit&&j<Math.min(h,y+step+1);j++)
        for(let i=Math.max(0,x-1);i<Math.min(w,x+step+1);i++)
          if(alpha[(j*w+i)*4+3]){lit=true;break;}
      if(lit && start<0)start=x;
      if(start>=0 && (!lit || x+step>=w)){
        const end=lit?w:x;
        runs.push([start,y,end-start,Math.min(step,h-y)]);
        start=-1;
      }
    }
  }
  return runs;
}
async function bake(m) {
  const { url, W, H, rect, field, COLS, ROWS, CELL, world, emit, fireOnly, glowDiv } = m;
  let bitmap = m.bitmap;
  if (!bitmap) {   // PERF-1110: the page hands over the tile's URL; fetch + decode happen here, not on the main thread
    const res = await fetch(url);
    if (!res.ok) throw new Error('tile fetch ' + res.status);
    bitmap = await createImageBitmap(await res.blob());
    if (bitmap.width !== W || bitmap.height !== H) { bitmap.close(); throw new Error('tile size mismatch'); }
  }
  const [ox, oy, ww, wh] = rect.length === 8 ? [0, 0, world.w, world.h] : rect;
  // All resident terrain sources are RGB. Keep the glow separate and let
  // the browser copy opaque ground pixels without a source-over blend.
  const ground = new OffscreenCanvas(W, H), gc = ground.getContext('2d',{alpha:!m.resident});
  const scratch = new OffscreenCanvas(W, SH), sc = scratch.getContext('2d', { willReadFrequently: true });
  const geo = { ox, oy, ww, wh, CELL, COLS, ROWS, field, col: lightColumns(W, ox, ww, CELL, COLS) };
  let fire = null, fc = null, gs = null, gsc = null;
  for (let y0 = 0; y0 < H; y0 += SH) {
    const h = Math.min(SH, H - y0);
    sc.drawImage(bitmap, 0, y0, W, h, 0, 0, W, h);
    const pixels = sc.getImageData(0, 0, W, h), glow = sc.createImageData(W, h);
    const any = gradeStrip(pixels.data, glow.data, W, h, y0, H, geo, emit, fireOnly);
    gc.putImageData(pixels, 0, y0);
    if (any) {
      if (!fire) { fire = new OffscreenCanvas(Math.ceil(W / glowDiv), Math.ceil(H / glowDiv)); fc = fire.getContext('2d'); fc.imageSmoothingEnabled = true; gs = new OffscreenCanvas(W, SH); gsc = gs.getContext('2d'); }
      gsc.clearRect(0, 0, W, SH); gsc.putImageData(glow, 0, 0);
      fc.drawImage(gs, 0, 0, W, h, 0, y0 / glowDiv, W / glowDiv, h / glowDiv);
    }
  }
  bitmap.close();
  const runs=fire && m.resident ? glowRuns(fc.getImageData(0,0,fire.width,fire.height).data,fire.width,fire.height) : null;
  let output=ground;
  if(m.size){
    output=new OffscreenCanvas(...m.size);
    const c=output.getContext('2d',{alpha:false});
    c.imageSmoothingQuality='high';
    c.drawImage(ground,0,0,...m.size);
  }
  return {ground:output.transferToImageBitmap(),fire:fire?.transferToImageBitmap() || null,runs};
}
if (typeof self !== 'undefined' && typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.onmessage = async ev => {
    const m = ev.data;
    try { const r = await bake(m); self.postMessage({ id: m.id, ok: true, ...r }, [r.ground, ...(r.fire ? [r.fire] : [])]); }
    catch (error) { self.postMessage({ id: m.id, ok: false, error: String(error) }); }
  };
}
