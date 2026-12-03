const SCAN_SOURCE = 'img/z4-events/guard-watson03-scan-v1.webp';
const FRAME_SIZE = 192;
const COLUMNS = 5;
const FRAME_MS = 80;
const FRAMES = 20;
const FOOT_X = 96;
const FOOT_Y = 185;
const STANDING_HEIGHT = 168;
const scans = new WeakMap();
let sheet = null;
/** E7-4: the sheet's numbers and loader, shared with the DOM overlay (watson-scan-dom.js) so the battle / trial scans play the very same frames */
export const WATSON_SCAN = Object.freeze({ src:SCAN_SOURCE, frame:FRAME_SIZE, columns:COLUMNS, rows:FRAMES / COLUMNS, frameMs:FRAME_MS, frames:FRAMES, footX:FOOT_X, footY:FOOT_Y, standingHeight:STANDING_HEIGHT });
export const watsonScanAllowed = () => !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export function watsonScanSheet() {
  if (!sheet) { sheet = new Image(); sheet.onerror = () => { sheet = null; }; sheet.src = SCAN_SOURCE; }
  return sheet?.naturalWidth === FRAME_SIZE * COLUMNS ? sheet : null;
}

export function startWatsonScan(guard) {
  if (!guard || scans.has(guard) || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  if (!sheet) {
    sheet = new Image();
    sheet.onerror = () => { sheet = null; };
    sheet.src = SCAN_SOURCE;
  }
  scans.set(guard, { requested:performance.now(), started:null });
}

export function stopWatsonScan(guard) {
  scans.delete(guard);
}

// The sprite faces right. Flip around the foot anchor without changing map position.
export function drawWatsonScan(ctx, guard, height, face, time) {
  const scan = scans.get(guard);
  if (!scan) return false;
  const ready = sheet?.naturalWidth === FRAME_SIZE * COLUMNS;
  if (scan.started === null && ready) scan.started = time;
  const elapsed = Math.max(0, time - (scan.started ?? scan.requested));
  const frame = Math.floor(elapsed / FRAME_MS);
  if (frame >= FRAMES) {
    stopWatsonScan(guard);
    return false;
  }
  if (!ready) return false;

  const scale = height / STANDING_HEIGHT;
  ctx.save();
  ctx.translate(guard.x, guard.y);
  ctx.scale(face < 0 ? -1 : 1, 1);
  ctx.drawImage(sheet, (frame % COLUMNS) * FRAME_SIZE, Math.floor(frame / COLUMNS) * FRAME_SIZE,
    FRAME_SIZE, FRAME_SIZE, -FOOT_X * scale, -FOOT_Y * scale, FRAME_SIZE * scale, FRAME_SIZE * scale);
  ctx.restore();
  return true;
}
