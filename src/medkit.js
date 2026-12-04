// medkit.js - the "กล่องยา" button of the team page (owner 4 Dec, B1 round 2): one medicine box from the bag fills a teammate's HP and ends his recovery rest.
// Same idea as the rice-ball button next to it: it spends a STOCKED item (the bag's medicine box, the one the merchant sells), not a new currency.
// Every number lives here, in one place, so the owner can change it later.
import { finishRecoveryRest } from './tea-staff-rest.js';
import { bossGuideCombatant, bossGuideFollowing } from './boss-guides.js';

export const MEDKIT = Object.freeze({
  /** medicine boxes of the bag that the button may spend, the plain one first (the large box is kept for last). */
  items:Object.freeze(['health', 'healthZ2', 'healthZ3', 'healthZ4', 'healthLarge']),
  /** how many boxes one press costs */
  cost:1,
  /** HP (0-100 bar of the team page) the teammate has after one press, whichever box was spent */
  fillTo:100,
});

/** the bag key the next press would spend (null = the bag holds none) */
export const medkitKey = g => MEDKIT.items.find(k => (g.inventory?.[k] || 0) >= MEDKIT.cost) || null;
export const medkitCount = g => MEDKIT.items.reduce((n, k) => n + (g.inventory?.[k] || 0), 0);

/** the actor a team card stands for: the roster (crew, Nira, the Guard) or the escort guide (a guest, not on the roster) */
export function medkitRecipient(g, id) {
  const guide = bossGuideFollowing(g) ? bossGuideCombatant(g) : null;
  if (guide && guide.id === id) return guide;
  return g.roster?.[id] || g.crew?.find(c => c.id === id) || (g.guard?.id === id ? g.guard : null) || null;
}
/** a card wants the button when his HP is not full or he is lying in recovery */
export const needsMedkit = c => !!c && !c.self && ((c.morale ?? 100) < MEDKIT.fillTo || !!c.recoverUntil || !!c.teaRest?.recovery);
export const canUseMedkit = (g, id) => !g.battle && !g.over && needsMedkit(medkitRecipient(g, id)) && !!medkitKey(g);

export function useMedkit(g, id) {
  if (!canUseMedkit(g, id)) return false;
  const c = medkitRecipient(g, id), key = medkitKey(g);
  if (c.teaRest?.recovery) finishRecoveryRest(c);     // gets up where his rest was meant to end him (post / position)
  c.morale = MEDKIT.fillTo; c.recoverUntil = 0;
  if (c.teaRest?.recovery) c.teaRest = null;
  g.inventory[key] -= MEDKIT.cost;
  if (g.inventory[key] <= 0) delete g.inventory[key];
  return true;
}
