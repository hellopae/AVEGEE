// B1: stage-local opaque bounds; no combat arithmetic or random rolls here.
import { GIANT_FRAMES } from './battle-foe-size.js';
import { spriteKey } from './battle-facing.js';
import { LossWeakMap } from './gpu-budget.js';

/** FB8 FT3b (owner, 23 Dec: "Guan Yu gets smaller when he strikes"): sheet px of the BODY (crown to feet) for drawings whose own `bodyHeight` is not that.
 *  A team-mate is scaled by his body so he is as tall striking as standing; a weapon over his head does not count.
 *  - the allied guard borrows Guan Yu's mirrored thrust: the sheet's 416 is the tip of the blade, his hat is at 340 (measured on the three upright cells)
 *  - WATSON-03's action sheet is drawn about 1.18x larger than his standing one (head and eyes against the idle sheet) */
export const ALLY_BODY_HEIGHT = Object.freeze({
  'foe:boss-guanyu-asia':Object.freeze({ attack:340 }),
  'crew:cyberhell:guard':Object.freeze({ attack:440, hurt:440 }),
});

// Maximum rightward extent from the foot anchor, in fitted body heights.
// Measured across idle and attack cells after mirroring, rounded up. Keep a
// single stop for the entire pose so the actor doesn't slide between frames.
const ALLY_REACH = {
  th:        { guard:.493, dam:.482, taan:.523, kan:.461, boon:.463, plerng:.437, nira:.464, guide:.540 },
  asia:      { guide:.697, guard:301/ALLY_BODY_HEIGHT['foe:boss-guanyu-asia'].attack, dam:.492, taan:.560, kan:.479, boon:.472, plerng:.491, nira:.486 },
  west:      { guide:.405, guard:.583, dam:.442, taan:.481, kan:.413, boon:.421, plerng:.453, nira:.537 },
  cyberhell: { guard:.508, dam:.458, taan:.526, kan:.452, boon:.409, plerng:.445, nira:.470 },
};
const SUMMON_REACH = {
  hanuman:.789, wukong:.735, musashi:.697, ryujin:.611, jormungandr:.666, lupin:.580,
  thor:.694, lucifer:.519, yomathat:.540, liangang:.559, eirlin:.503, kumanthong:.388
};
// Yama's standing image omits the slash overlay. Maximum right edge at
// contact for each outfit, including the longer Trojan animation.
const SLASH_REACH = { th:335/355, asia:327/352, west:293/346, cyberhell:332/320 };
const TROJAN_REACH = { th:348/355, asia:337/352, west:310/346, cyberhell:337/320 };
// Leftward reach from the foot anchor, including idle and recoil cells.
// A lethal skill also holds its pose while the wider KO cells play.
const FOE_REACH = {
  'boss-ryujin-asia':181/370, 'boss-jormungandr-west':201/404,
  'boss-cerberus-west':228/403, 'boss-cerberus-gate-west':236/405,
  'zone-boss':179/341, 'boss-tester-west':166/344, 'char-lupin':160/400,
  'zone-boss-asia':135/335, 'zone-boss-west':154/340,
  'zone-boss-cyberhell':134/336, 'boss-frontier-cyberhell':172/333
};
const KO_REACH = {
  'boss-ryujin-asia':220/370, 'boss-jormungandr-west':269/404,
  'boss-cerberus-west':295/403, 'boss-cerberus-gate-west':301/405,
  'zone-boss':188/341, 'boss-tester-west':238/344, 'char-lupin':302/400,
  'zone-boss-asia':260/335, 'zone-boss-west':233/340, 'zone-boss-cyberhell':280/336
};

const MELEE_ACTIONS = new Set(['atk', 'strike', 'guard', 'flameCharge', 'crew:taan', 'crew:dam', 'helper:attack']);   // FB3-EV5: a standing helper's plain blow runs at the foe like a teammate's
/** B1-BT1a: 'flameCharge' (พุ่งชนเพลิง) runs INTO the foe like a blow; it used to be a fire effect thrown from where Yama stood. */
/** FB11 BT1 (owner e49 / e50): a move made from a distance is thrown from where its owner stands. "เพลิงพิพากษา" is a fireball, not a charge, and the Gate Guard of the West
 *  shoots (crossbow and lantern), so neither runs up to the enemy. `zone` = the home zone of the one who acts (only the Guard's blow depends on it). */
export const isMeleeAction = (action, zone) => MELEE_ACTIONS.has(action) && !(action === 'guard' && zone === 'west');

export const isFlameCharge = action => action === 'flameCharge';

// BA6. The atlas and the dash advance on the same clock, including pauses and the story finale.
export const CHARGE_ANIMATION = Object.freeze({
  frames:[0,1,2,3,2,3,4,5], durations:[120,80,65,65,65,65,105,175],
});
export function chargeTiming(leadIn, reduced, hold = 280) {
  const [crouch, lunge, ...rest] = CHARGE_ANIMATION.durations;
  const travel = lunge + rest.slice(0,4).reduce((sum, ms) => sum + ms, 0);
  return dashTiming({leadIn, windup:crouch, reduced, travel, contact:0, pose:hold});
}

// Only read the two active cells, once per pose frame. The nearest row of
// the silhouette matters when a small fighter aims at a tall boss.
const drawnEdges = new LossWeakMap();
export function comboEdge(sprite, frame, rect, aimY) {
  const image = !!sprite.naturalWidth;
  const width = image ? sprite.naturalWidth : sprite.width;
  const height = image ? sprite.naturalHeight : sprite.height;
  let edges = drawnEdges.get(sprite);
  if (!edges || edges.frame !== frame || edges.width !== width || edges.height !== height) {
    let data;
    try {
      const canvas = image ? document.createElement('canvas') : sprite;
      if (image) { canvas.width = width; canvas.height = height; }
      const ctx = canvas.getContext('2d');
      if (image) {
        if (getComputedStyle(sprite).transform.startsWith('matrix(-')) { ctx.translate(width,0); ctx.scale(-1,1); }
        ctx.drawImage(sprite,0,0);
      }
      data = ctx.getImageData(0, 0, width, height).data;
    } catch { return null; }
    let left = width, right = 0, tip = 0, top = height, bottom = 0;
    const rows = new Uint16Array(height).fill(width);
    for (let y = 0; y < height; y++) {
      for (let x = 0, i = y * width * 4 + 3; x < width; x++, i += 4) {
        if (data[i] <= 40) continue;
        if (x < rows[y]) rows[y] = x;
        if (x >= right) { right = x + 1; tip = y; }
      }
      if (rows[y] < width) { top = Math.min(y, top); bottom = y + 1; }
      left = Math.min(left, rows[y]);
    }
    if (!right) return null;
    edges = {frame, width, height, top, bottom, left, right, tip, rows};
    drawnEdges.set(sprite, edges);
  }
  // Standing image boxes are already trimmed by spriteRectSync.
  const sx = image ? (rect.r - rect.l) / (edges.right - edges.left) : rect.width / width;
  const sy = image ? (rect.b - rect.t) / (edges.bottom - edges.top) : rect.height / height;
  const originY = image ? rect.t - edges.top * sy : rect.top;
  if (aimY == null) return {x:image ? rect.r : rect.left + edges.right * sx, y:originY + (edges.tip + .5) * sy};
  let nearest = Infinity;
  for (let y = 0; y < height; y++) {
    if (edges.rows[y] === width || (edges.rows[y] - edges.left) * sx > 4) continue;
    const row = originY + (y + .5) * sy;
    if (Math.abs(row - aimY) < Math.abs(nearest - aimY)) nearest = row;
  }
  return {x:image ? rect.l : rect.left + edges.left * sx, y:nearest};
}

// Apply after painted contact refinement, which can otherwise override
// both the edge stop and the room reserved for a giant's longer attack.
export function limitBeastDash(delta, limits, reach = null, giantTarget = false) {
  if (reach != null) delta.x = giantTarget ? Math.min(delta.x, reach) : reach;
  if (!limits) return;
  delta.x = Math.max(limits.minX, Math.min(limits.maxX, delta.x));
  delta.y = Math.max(limits.minY, Math.min(limits.maxY, delta.y));
}

/** floorY (T3 / BT2): stage y of the back edge of the floor, in the same frame as source / target. The runner's FEET never end above it - a tall target or a combo lift
 *  used to carry the runner up onto the fence behind the floor. null = no limit. */
export function planDash(source, target, gap = 8, ally = null, floorY = null) {
  const out = planDashRaw(source, target, gap, ally);
  if (Number.isFinite(floorY)) out.y = Math.max(out.y, floorY - source.b);
  return out;
}
function planDashRaw(source, target, gap = 8, ally = null) {
  if (ally) {
    // A skill may already be at centre, even to the right of the first foe
    // in a crowded row. Our side always faces right and stops on the left.
    const key = spriteKey(ally.targetSrc);
    const slash = (key === 'boss-tester-west' || GIANT_FRAMES[key]) && ally.swordStyle
      && (ally.weapon === 'trojan' ? TROJAN_REACH : SLASH_REACH)[ally.swordStyle];
    const reach = ally.charge ? .46 : ally.combo && ally.kind === 'yama' ? 1 : slash || SUMMON_REACH[ally.summonKey] || ALLY_REACH[ally.zone]?.[ally.kind] || 0;
    // The game resolves all hits up front. During the replay the KO
    // silhouette only applies when its actual frame is drawn.
    const near = (!ally.combo && ally.falls && KO_REACH[key]) || FOE_REACH[key] || 0;
    const right = Math.max(source.r, (source.l + source.r)/2 + reach * (source.b - source.t));
    const left = Math.min(target.l, (target.l + target.r)/2 - near * (target.b - target.t));
    const lift = ally.combo ? Math.max(0, (target.b - target.t) - (source.b - source.t)) * .4 : 0;
    return { x:left - gap - right, y:target.b - source.b - lift, face:1 };
  }
  const right = (target.l + target.r) >= (source.l + source.r);
  return { x:right ? target.l - gap - source.r : target.r + gap - source.l,
    y:target.b - source.b, face:right ? 1 : -1 };
}
// Keep the original centre when there is room. Reserve up to one body
// height for the approach without backing out of a safe formation slot.
export function planCastX(source, centreX, foes, ally) {
  const centre = centreX - (source.l + source.r) / 2;
  let stop = Infinity;
  for (const { rect, targetSrc, falls } of foes) {
    if (rect) stop = Math.min(stop, planDash(source, rect, 8, { ...ally, targetSrc, falls }).x);
  }
  return Math.min(centre, stop, Math.max(0, stop - (source.b - source.t)));
}
export function dashTiming({ contact = 260, pose = 580, reduced = false, leadIn = 0, windup = 60, travel: travelMs = 170 } = {}) {
  const launch = Math.max(0, leadIn) + (reduced ? 0 : windup), travel = reduced ? 0 : travelMs;
  const arrive = launch + travel, hit = arrive + contact;
  const returning = arrive + Math.max(pose, contact + 100);
  return { launch, arrive, hit, returning, end:returning + travel, reduced };
}
export function dashPosition(elapsed, delta, timing, origin) {
  if (timing.reduced) return { x:0, y:0 };
  let p = elapsed < timing.launch ? 0 : elapsed < timing.arrive
    ? (elapsed - timing.launch) / (timing.arrive - timing.launch)
    : elapsed < timing.returning ? 1 : elapsed < timing.end
    ? 1 - (elapsed - timing.returning) / (timing.end - timing.returning) : 0;
  p = Math.max(0, Math.min(1, p));
  // A staged skill starts at centre, but always returns to the formation.
  if (origin && elapsed < timing.arrive) return { x:origin.x + (delta.x-origin.x)*p, y:origin.y + (delta.y-origin.y)*p };
  return { x:delta.x * p || 0, y:delta.y * p || 0 };
}
// A single monotonic clock dispatches each event once, even when a background tab skips frames.
// finish is deliberately after the position has returned to zero.
/** FPS57: a move must never leave the turn stuck.  The dash loop books its next frame itself, so one callback that threw ended the loop with the
 *  turn still locked.  Called from that catch: deal the blow if it was not dealt yet (`hit` false = the command was refused and has reset itself),
 *  finish the move if finishing had not begun, and always give the turn back (`release`).  Each step may throw again without stopping the next. */
export function recoverBrokenMove({ struck, finishing, hit, finish, release, report }) {
  const safely = fn => { try { return fn(); } catch (error) { report(error); } };
  const refused = !struck && safely(hit) === false;
  if (!refused && !finishing) safely(finish);
  safely(release);
}
export function createDashSequence({ timing, delta, origin, onPosition, onPose, onHit, onReturn, onFinish }) {
  const fired = new Set();
  return elapsed => {
    if (fired.has('finish')) return;
    onPosition(dashPosition(elapsed, delta, timing, origin));
    for (const [name, at, fn] of [['pose',timing.arrive,onPose],['hit',timing.hit,onHit],
      ['return',timing.returning,onReturn],['finish',timing.end,onFinish]]) {
      if (elapsed >= at && !fired.has(name)) { fired.add(name); if (fn?.() === false) { fired.add('finish'); return; } }
    }
  };
}
