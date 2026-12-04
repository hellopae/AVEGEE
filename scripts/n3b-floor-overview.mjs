// N3b evidence (item 5): the walk floor of each city zone as an 8-unit grid (every building built), written as PGM files next to the out dir, for scripts/n3b-floor-overview.py
//   node scripts/n3b-floor-overview.mjs <out-dir>
import { setup, walk } from '../tests/helpers/m2-map.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const out = process.argv[2] || '/tmp'; mkdirSync(out, { recursive: true });
for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
  setup(zone); const C = 8, COLS = 480, ROWS = 320, buf = Buffer.alloc(COLS * ROWS);
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) buf[j * COLS + i] = walk.canWalk(i * C + 4, j * C + 4) ? 255 : 0;
  writeFileSync(`${out}/floor-${zone}.pgm`, Buffer.concat([Buffer.from(`P5\n${COLS} ${ROWS}\n255\n`), buf]));
}
process.exit(0);
