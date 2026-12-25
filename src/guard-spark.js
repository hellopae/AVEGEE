// PX3 (25 Dec 2569, owner): a clash spark when an enemy's blow lands on someone who is defending.  The hexagon dome of the guard stance is unchanged.
// Only hits the game itself marked `reduced` (game.js: the victim was defending) get one, and each hit only once however many repaints or paths see it.
// The drawing is playGuardSpark() in battle-fx.js.
const played = new WeakSet();

/** the guarded hits of this blow that have not had their spark yet (and marks them) */
export function guardedHits(dmg) {
  return (dmg?.enemyHits || []).filter(h => h.reduced && !played.has(h) && !!played.add(h));
}
