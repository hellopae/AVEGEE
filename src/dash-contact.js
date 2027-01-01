// FB8 FT1 / FT2 (owner, 23 Dec: "they rush in and do not reach"): a runner stops where the drawn weapon / hand of its blow meets the PAINTED body of the
// target - read row by row from the pixels of both pictures. A box-to-box gap cannot do this: a wing tip or a horn sets the box, and the body is far behind it.
// The maths is pure (profiles in, one number out); only readEdges touches a canvas.
export {rowEdges} from './battle-scan.js';
import {canScanOffThread, scanSprite, rowEdges} from './battle-scan.js';
import {imageBytes} from './asset-preload.js';
import { LossWeakMap } from './gpu-budget.js';

const STEP = 2;          // stage px between two sampled rows
export const CONTACT_SHARE = .35;    // at least this share of the rows that can meet should meet...
export const CONTACT_PUSH = .12;     // ...but the runner never goes further than this part of its own height past the first touch

// Reading pixels back costs tens of ms: a sheet cell is read once per picture, a standing picture once per address (the arena builds a new <img> on every repaint).
const cellCache = new LossWeakMap(), pictureCache = new Map();
function readEdges(source, sx, sy, sw, sh, flip = false) {
  const canvas = document.createElement('canvas'); canvas.width = sw; canvas.height = sh;
  const c = canvas.getContext('2d', { willReadFrequently:true });
  if (flip) { c.translate(sw, 0); c.scale(-1, 1); }
  c.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
  try { return rowEdges(c.getImageData(0, 0, sw, sh).data, sw, sh); } catch { return null; }
}

// Group the sampled cells into one job per sheet. The synchronous hit
// test below remains authoritative if an attack beats the prefetch.
const warming = new WeakMap();
export async function warmCellEdges(sheet, rec, frames, face) {
  if (!canScanOffThread()) {
    for (const frame of frames) cellEdges(sheet,rec,frame,face(rec,frame));
    return;
  }
  if (warming.has(sheet)) return;
  const w=rec.frameWidth, h=rec.frameHeight;
  const cells=frames.map(frame=>{
    const side=face(rec,frame);
    return {key:frame+':'+side, x:frame%rec.cols*w, y:Math.floor(frame/rec.cols)*h, flip:side===-1};
  }).filter(cell=>!cellCache.get(sheet)?.has(cell.key));
  if (!cells.length) return;
  warming.set(sheet,true);
  try {
    const source=sheet.src ? await imageBytes(sheet) : await createImageBitmap(sheet);
    if (!source) return;
    const results=await scanSprite(source,{w,h},cells);
    if (!results) return;
    let cache=cellCache.get(sheet);
    if (!cache) cellCache.set(sheet,cache=new Map());
    cells.forEach(({key},i)=>{if(!cache.has(key))cache.set(key,results[i]);});
  } catch { /* cellEdges can still measure the live picture */ }
  finally { warming.delete(sheet); }
}

/** rows of one cell of a loaded pose sheet, mirrored when the arena draws it mirrored (face -1) */
export function cellEdges(sheet, rec, frame, face = 1) {
  let cells = cellCache.get(sheet); if (!cells) cellCache.set(sheet, cells = new Map());
  const key = `${frame}:${face}`;
  if (!cells.has(key)) cells.set(key, readEdges(sheet, (frame % rec.cols) * rec.frameWidth, Math.floor(frame / rec.cols) * rec.frameHeight, rec.frameWidth, rec.frameHeight, face === -1));
  return cells.get(key);
}

/** rows of a whole <img> (mirrored as CSS shows it) */
export function pictureEdges(img, flip = false) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  if (!w || !h) return null;
  const key = `${img.src}|${flip}`;
  if (!pictureCache.has(key)) {
    if (pictureCache.size > 80) pictureCache.clear();
    pictureCache.set(key, readEdges(img, 0, 0, w, h, flip));
  }
  return pictureCache.get(key);
}
/** rows of a pose canvas as it is now; `key` names what is drawn on it (sheet, cell, size), so the same cell is read once */
export function canvasEdges(canvas, key = null) {
  if (!canvas.width || !canvas.height) return null;
  const name = key && `canvas|${key}|${canvas.width}x${canvas.height}`;
  if (name && pictureCache.has(name)) return pictureCache.get(name);
  const edges = readEdges(canvas, 0, 0, canvas.width, canvas.height);
  if (name && edges) pictureCache.set(name, edges);
  return edges;
}

/** A picture in stage px: its whole frame starts at (x, y) and one of its pixels is (sx, sy) stage px. */
export const placed = (edges, x, y, sx, sy = sx) => edges && {
  t:y + edges.y0 * sy, b:y + edges.y1 * sy,
  at(stageY) {
    const row = Math.floor((stageY - y) / sy);
    return row < 0 || row >= edges.height || edges.left[row] < 0 ? null : { l:x + edges.left[row] * sx, r:x + edges.right[row] * sx };
  },
};
/** the picture whose PAINTED part fills `box` (what fxRect measures) */
export const fitted = (edges, box) => {
  if (!edges || !box || !(box.r > box.l) || !(box.b > box.t)) return null;
  const sx = (box.r - box.l) / (edges.x1 - edges.x0), sy = (box.b - box.t) / (edges.y1 - edges.y0);
  return placed(edges, box.l - edges.x0 * sx, box.t - edges.y0 * sy, sx, sy);
};
/** one cell of a pose sheet placed as combat-sprites.js draws it: feet on `foot`, `height` = the body height on screen */
export const posed = (edges, rec, foot, height, bodyHeight = rec.bodyHeight) => {
  const s = height / bodyHeight;
  return placed(edges, foot.x - rec.anchor[0] * s, foot.y - rec.anchor[1] * s, s);
};
/** several frames of one blow as one shape (the furthest each row ever reaches) */
export const union = profiles => {
  const list = profiles.filter(Boolean);
  if (!list.length) return null;
  return {
    t:Math.min(...list.map(p => p.t)), b:Math.max(...list.map(p => p.b)),
    at(y) {
      let out = null;
      for (const p of list) { const row = p.at(y); if (row) out = out ? { l:Math.min(out.l, row.l), r:Math.max(out.r, row.r) } : row; }
      return out;
    },
  };
};

/** The horizontal move that brings `runner` onto `target`. dir 1 = the runner comes from the left (its right edge hits), -1 = from the right.
 *  dy = the vertical move of the same run. null = the two never share a row (keep the old box rule). */
export function contactShift(runner, target, { dir = 1, dy = 0 } = {}) {
  if (!runner || !target) return null;
  const shifts = [];
  for (let y = Math.max(target.t, runner.t + dy); y < Math.min(target.b, runner.b + dy); y += STEP) {
    const t = target.at(y), r = runner.at(y - dy);
    if (t && r) shifts.push(dir > 0 ? t.l - r.r : r.l - t.r);   // along the run: how far until this row touches
  }
  if (shifts.length < 4) return null;
  shifts.sort((a, b) => a - b);
  const touch = shifts[0], wanted = shifts[Math.floor(shifts.length * CONTACT_SHARE)];
  return dir * (touch + Math.min(wanted - touch, (runner.b - runner.t) * CONTACT_PUSH));
}

/** Frames of a blow that matter for reach: the contact cell and its neighbours, in playing order. */
export function contactFrames(anim, contactMs) {
  let t = Math.max(0, contactMs), i = 0;
  while (i < anim.durations.length - 1 && t >= anim.durations[i]) t -= anim.durations[i++];
  return [...new Set([i - 1, i, i + 1].filter(n => n >= 0 && n < anim.frames.length).map(n => anim.frames[n]))];
}
