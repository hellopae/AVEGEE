import {townSkinOf} from './zone-skin.js';
// World-space silhouettes of the painted central river bridge, including its
// parapets/front face. These hide vessels only; they never alter walk masks.
// Q4-4 (owner 31 Oct): the old rectangles stood 10-20 units off the painted rails (zone 2 boat chopped before the pillar, zone 4 boat
// drawn over the right rail). These outlines follow the rails and end bulbs measured on the zone terrain at the river rows (y 1740-1910),
// (see output/coordination/2026-10-31-q4/q4-4-*); above/below that band the rails run straight and the stairs flare out as before.
const TOWN_BRIDGES={
 cyberhell:[[1845,1460],[2009,1460],[2009,1830],[2017,1850],[2021,1870],[2021,1910],[2035,2000],[1805,2000],[1831,1910],[1831,1870],[1837,1850],[1846,1830]],
 // F15 (owner 15 Nov): outlines re-measured on the ACTIVE ground pictures (zone 1 v7r, zone 2/3 v8, zone 4 v7) at the river rows - zone 1 stood ~12 units off both rails
 // (the boat was cut in open water, leaving a visible gap before the bridge), zone 2 had a notch on the right rail at y1790 and 4 units of slack at the bulbs.
 th:[[1854,1460],[1994,1460],[1994,1820],[1997,1840],[2002,1860],[2009,1870],[2014,1880],[2018,1892],[2040,1980],[1805,1980],[1828,1895],[1833,1880],[1838,1870],[1847,1860],[1853,1840],[1855,1830]],
 asia:[[1846,1432],[2003,1432],[2003,1825],[2007,1832],[2007,1850],[2013,1860],[2021,1870],[2027,1890],[2036,1900],[2030,2010],[1810,2010],[1808,1900],[1820,1890],[1825,1870],[1829,1860],[1840,1850],[1840,1820],[1843,1790]],
 west:[[1850,1432],[2004,1432],[2004,1830],[2010,1850],[2012,1900],[2030,2010],[1810,2010],[1836,1900],[1838,1850],[1850,1830]],
};
// Same foreground silhouette previously repainted over the legacy ferry.
const LEGACY_BRIDGE=[[770,620],[904,620],[904,757],[943,790],[943,880],[988,937],[676,937],[704,872],[704,790],[770,755]];
export const ferryBridge=zone=>townSkinOf(zone)?(TOWN_BRIDGES[zone]||null):LEGACY_BRIDGE;
export function ferryBerth(zone,pier){
 const reviewed=!!townSkinOf(zone)&&!!TOWN_BRIDGES[zone];
 return {x:pier.x,y:pier.y+(reviewed?60:120),hop:reviewed?8:40};
}
export function withFerryOcclusion(ctx,zone,draw){
 const bridge=ferryBridge(zone);
 if(!bridge)return draw();
 ctx.save();
 try{
  ctx.beginPath();ctx.rect(-4096,-4096,16384,16384);
  bridge.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
  ctx.clip('evenodd');draw();
 }finally{ctx.restore();}
}

// E2 (owner 29 Nov, MP3): while the court is closed the boat no longer rows on the spot - it drifts to and fro along the river in front of the berth.
/** Milliseconds for one full there-and-back drift. Peak speed is ~40 world units per second, the pace of the arrival ferry. */
export const BOAT_PATROL_MS = 26000;
/** [left, right] x of the drift. It starts at the berth the ferry leaves from (right end) and never goes nearer to the pier / bridge than `ferry.from` + 80
 *  (the bridge outlines above all lie left of `from`), nor further than 340 units, nor shorter than 120. */
export function boatLane(ferry) {
  const hi = ferry.to[0], lo = Math.min(hi - 120, Math.max(ferry.from[0] + 80, hi - 340));
  return [lo, hi];
}
/** Where the drifting boat wants to be at `time` ms: a sine between the lane ends, so it slows to a stop at each end before it turns. */
export function boatPatrolTarget(lane, time) {
  const [lo, hi] = lane;
  return (lo + hi) / 2 - (hi - lo) / 2 * Math.cos(time * 2 * Math.PI / BOAT_PATROL_MS);
}
/** Moves `state` ({x, v}) towards `target` by at most `maxSpeed` units per second over `dtMs` and returns it. `v` (signed, units per second) drives the wake and
 *  the way the bow faces; a boat that is told to jump (the court reopens while it is far from its ferry berth) glides instead. */
export function stepBoat(state, target, dtMs, maxSpeed = 90) {
  if (!Number.isFinite(state.x)) { state.x = target; state.v = 0; return state; }
  const dt = Math.max(0, Math.min(250, dtMs)) / 1000;
  if (!(dt > 0)) return state;
  const step = Math.max(-maxSpeed * dt, Math.min(maxSpeed * dt, target - state.x));
  state.x += step; state.v = step / dt;
  return state;
}
/** 0..1 strength of the wake for a boat moving at `v` units per second (0 at rest, 1 at the patrol's peak and above). */
export const boatWake = v => Math.max(0, Math.min(1, Math.abs(v) / 38));
