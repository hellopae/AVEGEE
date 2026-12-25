// F13 (owner 15 Nov): the fences / parapets of the bridges were walkable ("Yama stands on the rail", b1.png).  The rails are painted into
// the ground picture, so the walk mask (8-unit cells) could not tell the deck from its rails.  Each bridge here is a narrow corridor:
// inside `rect` (the span of the bridge, landings NOT included) only points within `hw` world units of the deck's centre line `path`
// are floor (whatever the generated mask says: its 8-unit cells could not follow a 14-unit deck); the rails, the beam under the deck and the
// air beside it are not.  The bridge rects never include the landings, so the mask still decides everywhere else.  Coordinates: world units (3840 x 2560).
// Measured on the active ground of each zone (zone 1 v7r, zone 2/3 v8, zone 4 v7) with scripts/bridge-rail-overlay.py.
import { ASIA_RAIL_PARTS } from './town-bridge-rail-parts.js';
export const BRIDGE_RAILS = {
  th: [
    // A ice gate arch (owner b1)
    { rect:[2912, 380, 3088, 470], path:[[2901,430],[2912,426],[2931,419],[2966,412],[3000,409],[3034,411],[3069,418],[3088,424],[3098,429]], hw:7, open:true },
  ],
  asia: [
    // A upper-right red arch
    { front:ASIA_RAIL_PARTS.A, rect:[2855, 370, 3094, 470], path:[[2846,443],[2860,437],[2880,425],[2900,421],[2920,414],[2940,413],[2960,410],[2980,409],[3000,413],[3020,413],[3040,413],[3060,420],[3080,428],[3100,435]], hw:7, rail:[-12,14] },
    // cap is the painted upper edge in world coordinates, shared with the town baker.
    // B upper-left red diag
    { front:ASIA_RAIL_PARTS.B, cap:[[838,616],[880,623],[891,626],[892,625],[899,628],[918,632],[924,632],[930,635],[953,640],[956,642],[959,639],[963,639],[964,640],[965,644],[989,650],[1020,661],[1021,653],[1022,653],[1023,655],[1024,653],[1031,656],[1033,659],[1034,656],[1035,658],[1037,657]],
      rect:[842, 590, 1022, 670], path:[[838,612],[850,614],[910,624],[990,640],[1020,648],[1032,652]], hw:8 },
    // C left-mid red diag
    { front:ASIA_RAIL_PARTS.C, cap:[[811,952],[815,954],[850,958],[860,960],[865,963],[870,962],[925,973],[929,976],[935,975],[955,979],[959,980],[961,982],[962,981],[970,983],[986,989],[987,986],[988,994],[989,986],[995,987],[998,989],[999,988],[1008,990]],
      rect:[822, 925, 1006, 1005], path:[[816,949],[822,950],[850,954],[900,964],[950,974],[990,982],[1008,986]], hw:8 },
    // D right-mid red arch
    { front:ASIA_RAIL_PARTS.D, rect:[2402, 940, 2548, 1015], path:[[2396,993],[2400,992],[2446,989],[2497,990],[2548,996],[2556,998]], hw:6, rail:[-10,12] },
    // E lower-right red diag
    { front:ASIA_RAIL_PARTS.E, cap:[[3126,1593],[3143,1588],[3146,1588],[3147,1591],[3148,1587],[3160,1584],[3161,1587],[3182,1582],[3203,1579],[3207,1578],[3208,1575],[3217,1573],[3220,1577],[3247,1572],[3261,1571],[3265,1570],[3266,1567],[3275,1567],[3277,1569],[3285,1569],[3295,1567],[3308,1567],[3323,1565],[3324,1563],[3326,1562],[3340,1560],[3353,1560]],
      rect:[3142, 1525, 3335, 1608], path:[[3136,1586],[3143,1584],[3176,1576],[3240,1565],[3304,1560],[3326,1558],[3340,1556]], hw:8 },
  ],
  west: [
    // A upper-right stone arch, iron railing
    { rect:[2870, 360, 3088, 470], path:[[2866,432],[2870,431],[2895,421],[2916,413],[2950,407],[3000,404],[3050,408],[3070,413],[3085,420],[3096,425]], hw:7 },
    // B upper-left stone diag, iron railing
    { rect:[850, 580, 1020, 670], path:[[845,614],[860,614],[890,615],[950,625],[990,634],[1020,642],[1028,644]], hw:7 },
  ],
  cyberhell: [
    // A upper-right brass arch
    { rect:[2906, 380, 3086, 470], path:[[2900,428],[2908,427],[2930,418],[2965,413],[3000,412],[3040,414],[3070,418],[3083,424],[3092,428]], hw:7 },
    // B upper-left brass diag
    { rect:[850, 580, 1020, 670], path:[[845,610],[850,611],[910,622],[970,633],[1020,645],[1028,647]], hw:8 },
    // C left-mid brass diag
    { rect:[824, 925, 986, 1000], path:[[822,948],[850,952],[900,960],[950,966],[985,972],[1000,975]], hw:8 },
    // D right-mid plank
    { rect:[2412, 965, 2550, 1025], path:[[2408,997],[2420,996],[2463,998],[2514,1001],[2548,1005],[2556,1006]], hw:8 },
    // E lower-right plank
    { rect:[3135, 1520, 3330, 1610], path:[[3130,1586],[3165,1580],[3218,1573],[3283,1567],[3315,1566],[3332,1565]], hw:8 },
  ],
};
/** y of the deck centre line of bridge `b` at x (linear between path points; clamped at the ends) */
export function deckY(b, x) {
  const p = b.path;
  if (x <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const a = p[i - 1], c = p[i], t = c[0] === a[0] ? 0 : (x - a[0]) / (c[0] - a[0]); return a[1] + (c[1] - a[1]) * t; }
  return p[p.length - 1][1];
}
/** FB8 MP2: a baked occlusion strip that stands for a near rail which is now drawn from its painted parts (`front`).  It would hide the
 *  actor as one solid board, gaps included.  Post pins (single depth) stay: a post is solid. */
export function isNearRailStrip(zone, [depth, points], table = BRIDGE_RAILS) {
  if (!Array.isArray(depth) || points.length !== 4) return false;
  return (table[zone] || []).some(b => {
    if (!b.front) return false;
    // only where the traced runs stand: the strips of the landings beyond the end posts are other rails and stay
    const xs = b.front.bars.flatMap(run => run.map(p => p[0])), from = Math.min(...xs) - 2, to = Math.max(...xs) + 2;
    return depth.every(([x, y]) => x >= from && x <= to && y >= deckY(b, x) - 1 && y <= deckY(b, x) + b.hw + 32);
  });
}
const segDist2 = (x, y, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)) : 0;
  const px = a[0] + t * dx - x, py = a[1] + t * dy - y;
  return px * px + py * py;
};
/** Inside the rect of a bridge: 1 = on the deck strip (always floor), 0 = rail / beam / air (never floor).  -1 = not on any bridge: the zone's mask decides. */
export function bridgeSurface(zone, x, y, table = BRIDGE_RAILS) {
  const list = table[zone];
  if (!list) return -1;
  for (const b of list) {
    const r = b.rect;
    if (x < r[0] || x > r[2] || y < r[1] || y > r[3]) continue;
    let best = Infinity;
    for (let i = 1; i < b.path.length; i++) best = Math.min(best, segDist2(x, y, b.path[i - 1], b.path[i]));
    return best > b.hw * b.hw ? 0 : 1;
  }
  return -1;
}
/** true = this point is a rail / beam / air of a bridge of `zone`, i.e. must not be floor. */
export const onBridgeRail = (zone, x, y, table = BRIDGE_RAILS) => bridgeSurface(zone, x, y, table) === 0;
