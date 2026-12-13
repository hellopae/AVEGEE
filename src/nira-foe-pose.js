// FA2e: Nira under a spell (west wave 4 of Valdric's fight) fights as an ENEMY with the poses she already has on our side: img/nira-combat/nira-<zone>-sheet-v2.webp
// (4x4 cells of 320 px, every cell drawn facing RIGHT with the feet at (160, 296) and a 274 px body - measured on the four v2 sheets; row 1 = attack, row 2 = hurt, 150 ms a cell,
// the same timing nira-combat.js plays on our side). The pose catalog (img/combat-animation-v1/manifest.json, Codex's) has no attack record for her, only `crew:<zone>:nira:ko`,
// so the records are added IN MEMORY when the catalog loads - no manifest or picture is changed. Idle: none on purpose, her standing picture stays (like every foe without an idle sheet).
import { niraCombatSheet, niraSheetIsV2 } from './nira-combat.js';

const CELL = 320, FEET = [160, 296], BODY = 274, STEP = 150;
const row = r => [0, 1, 2, 3].map(c => r * 4 + c);
const modes = () => ({ attack:{ frames:row(1), durations:Array(4).fill(STEP) }, hurt:{ frames:row(2), durations:[STEP, STEP, STEP, 260] } });

/** Add `crew:<zone>:nira` (attack + hurt) to a pose catalog (`sprites` of the manifest) for every zone with a v2 Nira sheet; a record the manifest already has is never replaced. Returns the catalog. */
export function withNiraFoePoses(sprites) {
  if (!sprites) return sprites;
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    const key = `crew:${zone}:nira`;
    if (!sprites[key] && niraSheetIsV2(zone)) sprites[key] = { src:niraCombatSheet(zone), frameWidth:CELL, frameHeight:CELL, cols:4, rows:4, anchor:[...FEET], bodyHeight:BODY, modes:modes() };
  }
  return sprites;
}
