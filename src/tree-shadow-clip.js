// E3b (owner 3 Dec, MP9b): a tree's shadow is cut at the edge of the floor, so it never hangs over a cliff face, a wall or the sky.
// Pure helpers (no canvas): the floor grid under a shadow, and the box a sheared sprite shadow covers.  town-shade.js bakes each tree's shadow once and multiplies it with this grid.
// "Floor" = townFloorAt() of town-layout.js: the owner's walk mask of the zone + stairs, bridges, dais - the same floor the player walks on, so a later fix of that mask (N1-N3) is followed for free.

/** Floor under a rectangle of the map as a coarse grid: Uint8Array cols x rows, 1 = floor (or within `grow` map units of floor, so the shadow's own soft edge is not bitten off).
 *  (x0, y0) = top-left of the grid in map units, `cell` = map units per grid cell, floorAt(x, y) = the floor test (sampled at the cell centre). */
export function floorGrid(floorAt, x0, y0, cols, rows, cell, grow = 0) {
  const raw = new Uint8Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) raw[j * cols + i] = floorAt(x0 + (i + .5) * cell, y0 + (j + .5) * cell) ? 1 : 0;
  const r = Math.max(0, Math.round(grow / cell));
  if (!r) return raw;
  // separable box dilation (Chebyshev radius r)
  const tmp = new Uint8Array(cols * rows), out = new Uint8Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { let v = 0; for (let k = Math.max(0, i - r); k <= Math.min(cols - 1, i + r) && !v; k++) v = raw[j * cols + k]; tmp[j * cols + i] = v; }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { let v = 0; for (let k = Math.max(0, j - r); k <= Math.min(rows - 1, j + r) && !v; k++) v = tmp[k * cols + i]; out[j * cols + i] = v; }
  return out;
}

/** The box (map units) that the shadow of a sprite caster covers.  c = { x, y, left, top, w, h, lift, flip } as made by town-shade.js spriteCaster(); `kx`, `ky` = the sun's shear (town-shade SUN).
 *  The shadow is the sprite sheared by (x' = x + u - kx*lift*v, y' = y - ky*lift*v) with v running up from the foot, so the box is the hull of the four corners. */
export function shadowBox(c, kx, ky) {
  const xs = [], ys = [];
  for (const u of [c.left, c.left + c.w]) for (const v of [c.top, c.top + c.h]) { xs.push(c.x + u - kx * c.lift * v); ys.push(c.y - ky * c.lift * v); }
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { x:x0, y:y0, w:x1 - x0, h:y1 - y0 };
}

/** Share (0..1) of a shadow bitmap's alpha that survives the floor grid - what the evidence script and the tests report. alpha = Uint8 array (bw x bh), grid = floorGrid result (cols x rows) over the same box. */
export function shadowKept(alpha, bw, bh, grid, cols, rows) {
  let all = 0, kept = 0;
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const a = alpha[y * bw + x]; if (!a) continue; all += a;
    const i = Math.min(cols - 1, Math.floor((x + .5) / bw * cols)), j = Math.min(rows - 1, Math.floor((y + .5) / bh * rows));
    if (grid[j * cols + i]) kept += a;
  }
  return all ? kept / all : 1;
}
