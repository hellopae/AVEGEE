// One short-lived worker for fitting standing pictures and finding the
// contact rows of attack sheets. On failure the caller keeps its local path.
let worker, timer, nextId = 0, disabled = false;
const jobs = new Map();

function close() {
  clearTimeout(timer);
  worker?.terminate();
  worker = null;
}
function finish(id, result) {
  const job = jobs.get(id);
  if (!job) { result?.source?.close?.(); result?.close?.(); return; }
  clearTimeout(job.timeout);
  jobs.delete(id);
  job.resolve(result);
  if (!jobs.size) timer = setTimeout(close, 4000);
}
function fail() {
  disabled = true;
  for (const id of jobs.keys()) finish(id, null);
  close();
}

export function canScanOffThread() {
  return !disabled && typeof Worker === 'function' && typeof OffscreenCanvas === 'function'
    && typeof createImageBitmap === 'function' && /^https?:$/.test(globalThis.location?.protocol);
}

// The bitmap, when supplied, is a private copy. Never transfer a live sprite.
export function prepareAtlas(src, layout = null) {
  if (!canScanOffThread()) return Promise.resolve(null);
  return scanSprite(new URL(src,document.baseURI).href, null, null, layout);
}
export function scanSprite(source, size, cells, layout) {
  const bitmap = typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap ? source : null;
  return new Promise(resolve => {
    try {
      clearTimeout(timer);
      if (!worker) {
        worker = new Worker(new URL('./battle-scan-worker.js?v=fps47',import.meta.url), {type:'module'});
        worker.onmessage = ({data}) => finish(data.id,data.result);
        worker.onmessageerror = worker.onerror = fail;
      }
      const id = ++nextId;
      worker.postMessage({id,source,size,cells,layout},bitmap ? [bitmap] : []);
      jobs.set(id,{resolve,timeout:setTimeout(()=>finish(id,null),1200)});
    } catch {
      bitmap?.close?.();
      fail();
      resolve(null);
    }
  });
}

const ALPHA = 40;
/** first and last opaque column of every row of an RGBA block (-1 = an empty row) plus the opaque bounds; null for an empty picture */
export function rowEdges(data, width, height) {
  const left = new Int32Array(height).fill(-1), right = new Int32Array(height).fill(-1);
  let x0 = width, x1 = 0, y0 = height, y1 = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] > ALPHA) { left[y] = x; break; }
    if (left[y] < 0) continue;
    for (let x = width - 1; x >= 0; x--) if (data[(y * width + x) * 4 + 3] > ALPHA) { right[y] = x + 1; break; }
    x0 = Math.min(x0, left[y]); x1 = Math.max(x1, right[y]); y0 = Math.min(y0, y); y1 = y + 1;
  }
  return x1 ? { width, height, left, right, x0, x1, y0, y1 } : null;
}

export function attackTexture(image, layout, canvas) {
  canvas.width = 3*640; canvas.height = 2*512;
  const ctx = canvas.getContext('2d');
  for (const frame of new Set(layout.frames || [0,1,2,3,4,5])) {
    const origin = frame%3*640+128, top = Math.floor(frame/3)*512;
    const paint = (cell,x,y,w,h,dy=0,polygon,offset=(cell-frame)*346) => {
      ctx.save();
      ctx.translate(origin+offset,top+dy);
      if (polygon) {
        ctx.beginPath();
        for (const [px,py] of polygon) ctx.lineTo(px,py);
        ctx.closePath(); ctx.clip();
      }
      ctx.drawImage(image,cell%4*384+x,Math.floor(cell/4)*512+y,w,h,x,y,w,h);
      ctx.restore();
    };
    const [left,right,start=0] = layout.trim?.[frame] || [0,384];
    if (start) paint(frame,0,0,384,start);
    paint(frame,left,start,right-left,512-start);
    for (const part of layout.parts[frame] || []) paint(...part);
  }
  return canvas;
}
