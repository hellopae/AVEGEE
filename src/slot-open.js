// N3-MP6 (owner 3 Dec, v4.mov): "an unbuilt building cannot be walked through although the plot is empty".
// The owner's town walk mask leaves the silhouette of every building blocked.  While a plot is empty (or only a scaffold) the cells under the part of the building that would be solid
// (the lower 40% of its silhouette, the same rectangles game.syncBlocks blocks once it stands) become floor; the moment the building is finished they close again and
// game.syncBlocks pushes anyone standing there to the nearest open ground.  Nothing is drawn or recoloured - only the walk grid changes.
import { TOWN_WALK_CELL as C, TOWN_WALK_COLS as COLS, TOWN_WALK_ROWS as ROWS } from './town-walkmask.js?v=k1d-n1';

/** the K1d solid rectangles of one building (lower 40% of the alpha silhouette); same rule as game.syncBlocks */
export function solidRects(blk) {
  if (!blk || !blk.length) return [];
  const top = Math.min(...blk.map(b => b[1])), bot = Math.max(...blk.map(b => b[3])), cut = top + (bot - top) * .6;
  return blk.filter(b => b[3] > cut).map(b => [b[0], Math.max(b[1], cut), b[2], b[3]]);
}

/** cells (row * COLS + col) to open for the given solid rectangles; isFloor(x,y) = the floor without any slot opening.
 *  Thin spill-over (under 3 cells wide, e.g. a sliver of cliff edge inside the rectangle) is dropped: only the real hole in the plaza opens. */
export function slotOpenCells(rectLists, isFloor) {
  const out = new Set();
  for (const rects of rectLists) {
    const mine = new Set();
    for (const r of rects) for (let j = Math.floor(r[1] / C); j <= Math.floor(r[3] / C); j++) for (let i = Math.floor(r[0] / C); i <= Math.floor(r[2] / C); i++) {
      if (i < 0 || j < 0 || i >= COLS || j >= ROWS) continue;
      if (!isFloor(i * C + C / 2, j * C + C / 2)) mine.add(j * COLS + i);
    }
    const has = (i, j) => mine.has(j * COLS + i);
    const core = new Set();   // erosion by a 3 x 3 square
    for (const k of mine) { const i = k % COLS, j = (k / COLS) | 0; let all = true;
      for (let dj = -1; dj <= 1 && all; dj++) for (let di = -1; di <= 1; di++) if (!has(i + di, j + dj)) { all = false; break; }
      if (all) core.add(k); }
    for (const k of core) { const i = k % COLS, j = (k / COLS) | 0;   // dilation back, only inside the original
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (has(i + di, j + dj)) out.add((j + dj) * COLS + i + di); }
  }
  return out;
}
