// N1 (owner 3 Dec, MP9b): "where may a tree's shadow fall" for the Zone 1 city.  Zone 1's walk mask is only the paths (E3b could not use it as the floor of a shadow),
// so this is a second mask read from the painted ground by colour (scripts/build-shadow-ground-th.py -> town-shadow-ground-th.js): stone yards, earth, planks, snow yards = ground;
// cliff faces, lava, the soul river, the blue falls and the air beyond = not.  Nothing here is drawn.
import { TOWN_SHADOW_GROUND } from './town-shadow-ground-th.js';
let cells = null;
const build = () => {
  const { cols, rows, runs } = TOWN_SHADOW_GROUND;
  cells = new Uint8Array(cols * rows);
  let at = 0, on = 0;
  for (const n of runs) { if (on) cells.fill(1, at, at + n); at += n; on ^= 1; }
};
/** Is (x, y) in world units of the Zone 1 city ground a shadow can lie on? */
export function shadowGroundAt(x, y) {
  if (!cells) build();
  const { cols, rows, cell } = TOWN_SHADOW_GROUND;
  const i = Math.floor(x / cell), j = Math.floor(y / cell);
  return i >= 0 && j >= 0 && i < cols && j < rows && cells[j * cols + i] === 1;
}
/** The floor test the tree shadows of a zone are cut with: Zone 1 = painted ground + walk floor (bridges, stairs, dais); the others = the walk floor. */
export const shadowFloorFor = (zone, walkFloor) => zone === 'th' ? (x, y) => shadowGroundAt(x, y) || walkFloor(x, y) : walkFloor;
