// A missing entry means never received. Sold entries still count towards the collection.
export const KEEPSAKES = Object.freeze({
  ryujinDew: { zone:'asia', event:'z2Ryujin', scene:'z2-ryujin-win', sell:20, icon:'img/z2-events/icon-ryujin-dew.webp' },
  cerberusSeal: { zone:'asia', event:'z3Cerberus', scene:'z3gate-cerberus-win', sell:25, icon:'img/z3-events/icon-cerberus-seal.webp' },
  jormCoil: { scene:'z3-sev-collateral', sell:30, icon:'img/z3-events/icon-jorm-coil.webp' },
  colPrajiad: { zone:'west', event:'colS3', sell:30, icon:'img/z4-events/icon-col-prajiad.webp' },
  medusaMirror: { zone:'west', event:'colS5', sell:35, icon:'img/z4-events/icon-col-medusa-mirror.webp' },
  immutableRecord: { zone:'cyberhell', event:'cyberSala', scene:'z4-sala-win', sell:40, evidence:true, icon:'img/z4-events/icon-immutable-record.webp' },
  patchKey: { scene:'z4-lupin-win', sell:45, evidence:true, icon:'img/z4-events/icon-patch-spare-key.webp' },
});
export const keepsakeIds = Object.keys(KEEPSAKES);
export const buybackPrice = id => KEEPSAKES[id].sell + 10;

export function restoreKeepsakes(g, saved) {
  g.keepsakes = {};
  let added = 0;
  for (const id of keepsakeIds) {
    const { zone, event, scene } = KEEPSAKES[id];
    if (saved?.[id] === 'bag' || saved?.[id] === 'sold') {
      g.keepsakes[id] = saved[id];
      continue;
    }
    if (scene && g.storyQueue.some(p => p.key === scene)) continue;
    // Defeating the serpent alone is insufficient. Patch must have finished his quest.
    const proof = (scene && g.storySeen[scene]) || (event && g.zoneEvents[zone]?.[event] === 'cleared')
      || (id === 'jormCoil' && g.magic.unlocked.jormungandr)
      || (id === 'patchKey' && g.lupin?.phase === 'done');
    if (proof && g.grantKeepsake(id, true)) added++;
  }
  if (added) g.queueNotice(`keepsake-legacy-${added}`);
}
