// N3b: how much of the zone's floor can Yama reach (every building built, 8-unit grid, 4-connected) and which floor islands the buildings cut off.
//   node scripts/n3b-reach.mjs [zone=asia] [minIsland=8]   (run from a repo root; prints JSON)
import { setup, walk } from '../tests/helpers/m2-map.mjs';
const zone = process.argv[2] || 'asia', minIsland = +(process.argv[3] || 8);
const { spawn } = setup(zone);
const C = 8, COLS = 480, ROWS = 320, seen = new Int32Array(COLS * ROWS), comps = [];
const ok = (i, j) => walk.canWalk(i * C + C / 2, j * C + C / 2);
for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
  if (seen[j * COLS + i] || !ok(i, j)) continue;
  const id = comps.length + 1, q = [[i, j]]; seen[j * COLS + i] = id; let n = 0, x1 = i, x2 = i, y1 = j, y2 = j;
  for (let h = 0; h < q.length; h++) { const [a, b] = q[h]; n++; x1 = Math.min(x1, a); x2 = Math.max(x2, a); y1 = Math.min(y1, b); y2 = Math.max(y2, b);
    for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = a + da, v = b + db; if (u < 0 || v < 0 || u >= COLS || v >= ROWS || seen[v * COLS + u] || !ok(u, v)) continue; seen[v * COLS + u] = id; q.push([u, v]); } }
  comps.push({ id, cells: n, box: [x1 * C, y1 * C, (x2 + 1) * C, (y2 + 1) * C] });
}
const main = comps.reduce((m, c) => c.cells > m.cells ? c : m, comps[0]);
console.log(JSON.stringify({ zone, spawn, mainCells: main.cells, islands: comps.filter(c => c !== main && c.cells >= minIsland).sort((a, b) => b.cells - a.cells) }));
process.exit(0);
