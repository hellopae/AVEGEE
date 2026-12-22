import { TOWN_SIZE, TOWN_DAIS, townContains, townPathCell, townLayoutZone } from './town-layout.js?v=k1d';
import { BRIDGE_RAILS } from './town-bridge-rails.js';
// walk.js — พื้นที่ที่เดินได้ (6 ก.ย. 2569)
// เดิมยมบาทเดินทะลุลาวากับแม่น้ำวิญญาณได้ ทำให้ฉากเสียความหมาย
//
// วิธีคิด: ธารลาวาเป็นรูปทรงงูเลื้อย วัดเป็นกรอบสี่เหลี่ยมด้วยมือไม่สวย
// เลย **อ่านสีจากภาพฉากปัจจุบัน** — ลาวาเป็นสีเดียวในฉากที่ R สูงกว่า B มาก
// ข้อดีคือถ้าเป้วาดฉากใหม่แล้วลาวาย้ายที่ ทางเดินขยับตามเองโดยไม่ต้องแก้โค้ด
// ส่วนแม่น้ำ/ผาหินรอบโซนเป็นเส้นตรง เลยกำหนดเป็นกรอบใน data.js ตรง ๆ (NO_WALK / WALK_OK)

import { SCENE, NO_WALK, WALK_OK, WALK_OK_POLY } from './data.js';

let CELL = 8;                                   // ความละเอียดตาราง (พิกัดฉาก)
let COLS = Math.ceil(SCENE.w / CELL);
let ROWS = Math.ceil(SCENE.h / CELL);
let mask = null;                                  // null = ยังไม่สร้าง · 'off' = อ่านพิกเซลไม่ได้
let maskImage = null;

/** ล้างตารางภาพ/เส้นทางของโซนเดิมก่อนใช้ขนาดและภาพฉากใหม่ */
export function resetWalk() {
  version++; blocksSig = null;
  CELL = SCENE.w === TOWN_SIZE.w ? townPathCell() : 8;
  COLS = Math.ceil(SCENE.w / CELL);
  ROWS = Math.ceil(SCENE.h / CELL);
  mask = null;
  maskImage = null;
  okGrid = null;
  discs = []; discSig = '[]'; avoidGrid = null;   // 30D: ย้ายโซน — วงตัวละครของโซนเก่าหมดความหมาย
}

export const walkGridSize = () => ({ cols:COLS, rows:ROWS });

/** เลขรุ่นของผังเดิน — เพิ่มทุกครั้งที่ผังเปลี่ยนจริง (ภาพ mask เพิ่งโหลด · ย้ายโซน · รายการอาคารเปลี่ยน)
 *  game.js ใช้รู้ว่าเส้นทางที่คำนวณไว้ก่อนหน้า "เก่า" แล้ว (ชุด 29C: นิราเดินทะลุลาวาที่ mask ยังไม่โหลดจนติดขอบ) */
let version = 0, blocksSig = null;
export const walkVersion = () => version;

const inRect = (x, y, r) => x >= r[0] && y >= r[1] && x <= r[2] && y <= r[3];
export function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}
// ลาวาจริงเป็นส้ม-แดงจัด: แดงสูง เขียวต่ำกว่าแดงมาก น้ำเงินแทบไม่มี
// เงื่อนไขเดิม (แดง-น้ำเงิน > 90) ไปกินไม้สะพานสีน้ำตาลอ่อน (219,162,121) ด้วย
// ผลคือราวสะพานไม้เหนือลาวากลายเป็นกำแพงขวางทางทั้งเส้น เดินข้ามไม่ได้ (เจอ 7 ก.ย. 2569)
// เกณฑ์เขียวคือตัวแยก: ลาวา g/r ราว 0.3-0.4 · ไม้ g/r ราว 0.7
const isLava = (d, x, y) => {
  const i = ((y | 0) * SCENE.w + (x | 0)) * 4;
  const r = d[i], g = d[i + 1], b = d[i + 2];
  return r > 150 && r - b > 90 && g < r * 0.62;
};

/** สร้างตารางจากภาพที่แสดง หรือภาพผังลาวาเดียวกัน (โซนหิมะใช้อย่างหลัง) */
export function buildWalk(im, maskSource = im) {
  if (SCENE.w === TOWN_SIZE.w) return false; // Explicit town streets govern navigation; no color guessing.
  if (!im || !im.naturalWidth || !maskSource || !maskSource.naturalWidth
      || (mask && maskImage === maskSource)) return false;
  maskImage = maskSource;
  version++;
  const c = document.createElement('canvas');
  c.width = SCENE.w; c.height = SCENE.h;
  const cx = c.getContext('2d', { willReadFrequently: true });
  cx.drawImage(maskSource, 0, 0, SCENE.w, SCENE.h);
  let d;
  try { d = cx.getImageData(0, 0, SCENE.w, SCENE.h).data; }
  catch { mask = 'off'; okGrid = null; return false; } // เปิดจาก file:// จะโดน canvas taint → ปล่อยเดินได้เหมือนเดิม
  mask = new Uint8Array(COLS * ROWS);
  for (let ry = 0; ry < ROWS; ry++) {
    for (let rx = 0; rx < COLS; rx++) {
      const x0 = rx * CELL, y0 = ry * CELL;
      let hit = 0;
      // สุ่ม 4 มุมของช่อง — ติดลาวาแม้แต่มุมเดียวก็ถือว่าห้ามเข้า
      // (ให้ลาวา "อ้วน" กว่าจริงนิดหน่อย ดีกว่าปล่อยให้เหยียบขอบไฟ)
      for (const [dx, dy] of [[2, 2], [CELL - 2, 2], [2, CELL - 2], [CELL - 2, CELL - 2]]) {
        const x = Math.min(SCENE.w - 1, x0 + dx), y = Math.min(SCENE.h - 1, y0 + dy);
        if (isLava(d, x, y)) { hit = 1; break; }
      }
      mask[ry * COLS + rx] = hit;
    }
  }
  okGrid = null;                                  // ตารางหาเส้นทางต้องสร้างใหม่
  sealIslands();
  return true;
}

/** อุดเกาะเล็ก ๆ ที่เดินไปไม่ถึง — ก้อนหินกลางธารลาวาอ่านสีแล้วเป็น "เดินได้"
 *  ปล่อยไว้ของที่ตก/เปรตจะไปโผล่บนนั้นแล้วเอาไม่ได้ตลอดเกม
 *  เก็บไว้เฉพาะผืนใหญ่ที่สุดผืนเดียว ที่เหลือถือว่าห้ามเข้า */
function sealIslands() {
  const G = grid();
  const comp = new Int32Array(COLS * ROWS).fill(-1);
  let bestId = -1, bestN = 0, id = 0;
  for (let s = 0; s < G.length; s++) {
    if (!G[s] || comp[s] >= 0) continue;
    const q = [s]; comp[s] = id;
    for (let h = 0; h < q.length; h++) {
      const cur = q[h], cx = cur % COLS, cy = cur / COLS | 0;
      for (const [dx, dy] of DIRS) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const nk = ny * COLS + nx;
        if (!G[nk] || comp[nk] >= 0) continue;
        comp[nk] = id; q.push(nk);
      }
    }
    if (q.length > bestN) { bestN = q.length; bestId = id; }
    id++;
  }
  for (let i = 0; i < G.length; i++) if (G[i] && comp[i] !== bestId) mask[i] = 1;
  okGrid = null;
}

// ---------- หาเส้นทาง ----------
let okGrid = null;
const DIRS = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];

/** ตารางเดินได้แบบแบน — cache ไว้เพราะ BFS ถามช่องเดิมซ้ำหลายรอบ */
function grid() {
  if (okGrid) return okGrid;
  okGrid = new Uint8Array(COLS * ROWS);
  repX = new Float32Array(COLS * ROWS); repY = new Float32Array(COLS * ROWS);
  for (let cy = 0; cy < ROWS; cy++)
    for (let cx = 0; cx < COLS; cx++) {
      const k = cy * COLS + cx;
      okGrid[k] = canWalk(cx * CELL + CELL / 2, cy * CELL + CELL / 2) ? 1 : 0;
      repX[k] = cx * CELL + CELL / 2; repY[k] = cy * CELL + CELL / 2;
    }
  if (SCENE.w === TOWN_SIZE.w) placeFootholds(okGrid);
  return okGrid;
}

// N1 (owner 3 Dec, MP1 / MP2a): a bridge deck is 14-20 units wide, the path grid is 8-16.  A deck that runs diagonally leaves cell centres that touch only
// corner to corner (the "no corner cutting" rule then cuts the bridge in two and Yama walks round the whole map), and a centre that lies 1-2 units from a rail
// fails the 3-unit side margin of clearLine.  So a boundary cell (one with a blocked neighbour) gets a FOOTHOLD: the point of the cell that has the most room
// round it, and a blocked cell that holds a good point is opened.  Cells inside open ground keep their centre, so wide plazas path exactly as before.
// Every edge is still validated by clearLine on the real map, so a foothold can never open a way through a wall.
let repX = null, repY = null;
const FOOT_OFFSETS = [[0,0],[-.28,0],[.28,0],[0,-.28],[0,.28],[-.28,-.28],[.28,-.28],[-.28,.28],[.28,.28],[-.42,0],[.42,0],[0,-.42],[0,.42]];
const ROOM = [[1,0],[-1,0],[0,1],[0,-1],[.7071,.7071],[-.7071,.7071],[.7071,-.7071],[-.7071,-.7071]];
/** how much room is round (x,y): the shortest free run (1-unit steps, 0..FOOT_ROOM) over eight directions */
const FOOT_ROOM = 5;
function roomAround(x, y) {
  let least = FOOT_ROOM;
  for (const [dx, dy] of ROOM) {
    let r = 0;
    while (r < least && canWalk(x + dx * (r + 1), y + dy * (r + 1))) r++;
    if (r < least) least = r;
  }
  return least;
}
const FOOT_REACH = 180;      // footholds only where a bridge is within this many units (the landing roads at both ends too): the rest of the map paths exactly as it did
function placeFootholds(G) {
  const rowStep = COLS, open = new Uint8Array(G);
  // zone 1 (th) only has its ice-gate arch in the rail table; its four stone bridges stand at the same places as the east city's decks B-E (the table of 'asia'), so those count too
  const zone = townLayoutZone(), decks = [...(BRIDGE_RAILS[zone] || []), ...(zone === 'th' ? BRIDGE_RAILS.asia.slice(1) : [])].map(b => b.rect);
  if (!decks.length) return;
  const nearDeck = (x, y) => decks.some(r => x >= r[0] - FOOT_REACH && x <= r[2] + FOOT_REACH && y >= r[1] - FOOT_REACH && y <= r[3] + FOOT_REACH);
  for (let cy = 0; cy < ROWS; cy++)
    for (let cx = 0; cx < COLS; cx++) {
      const k = cy * rowStep + cx;
      if (!nearDeck(cx * CELL + CELL / 2, cy * CELL + CELL / 2)) continue;
      // boundary = some 8-neighbour centre differs from this one (a wholly blocked or wholly open surrounding needs nothing)
      let differs = false;
      for (let dy = -1; dy <= 1 && !differs; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx, ny = cy + dy;
          if ((dx || dy) && nx >= 0 && ny >= 0 && nx < COLS && ny < ROWS && open[ny * rowStep + nx] !== open[k]) { differs = true; break; }
        }
      if (!differs) continue;
      const x0 = cx * CELL + CELL / 2, y0 = cy * CELL + CELL / 2;
      let best = -1, bx = x0, by = y0;
      for (const [ox, oy] of FOOT_OFFSETS) {
        const x = x0 + ox * CELL, y = y0 + oy * CELL;
        if (!canWalk(x, y)) continue;
        const room = roomAround(x, y), d = ox * ox + oy * oy;
        // a point with 4+ units of room is as good as any; among those the nearest the centre wins
        const score = Math.min(room, 4) * 10 - d;
        if (score > best) { best = score; bx = x; by = y; }
        if (room >= 4 && !ox && !oy) break;
      }
      if (best < 0) continue;                       // nothing walkable in this cell
      G[k] = 1; repX[k] = bx; repY[k] = by;
    }
}

/** เดินเส้นตรงจาก a ไป b ได้ตลอดสายไหม — ใช้ดัดเส้นทางให้ไม่หักซิกแซก */
export function clearLine(a, b, walkable = canWalk) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  // Sprite floor overrides meet the painted grid at the front steps. Check each
  // world unit near the dais so smoothing cannot skip a narrow blocked seam.
  const nearDais = SCENE.w === TOWN_SIZE.w
    && Math.max(a[0], b[0]) >= TOWN_DAIS.x - TOWN_DAIS.w / 2
    && Math.min(a[0], b[0]) <= TOWN_DAIS.x + TOWN_DAIS.w / 2
    && Math.max(a[1], b[1]) >= TOWN_DAIS.y - TOWN_DAIS.w * 2 / 3
    && Math.min(a[1], b[1]) <= TOWN_DAIS.y + 8;
  const n = Math.ceil(len / Math.min(nearDais ? 1 : 4, CELL / 2));
  // K1d: the painted city's walkable ground has stair-stepped diagonal edges (bridges, stairs). A sight line that
  // grazes such an edge would pass the check yet leave the character stuck on a notch, so the town also
  // requires a 3-unit margin on both sides of the line.
  const margin = SCENE.w === TOWN_SIZE.w && len > 0 ? 3 : 0, nx = margin ? -dy / len * margin : 0, ny = margin ? dx / len * margin : 0;
  for (let i = 1; i <= n; i++) {
    const x = a[0] + dx * i / n, y = a[1] + dy * i / n;
    if (!walkable(x, y)) return false;
    if (margin && (!walkable(x + nx, y + ny) || !walkable(x - nx, y - ny))) return false;
  }
  return true;
}

/** เส้นทางเดินจาก (fx,fy) ไป (tx,ty) — BFS บนตารางเดียวกับ canWalk
 *  คืนลิสต์จุดแวะ (ไม่รวมจุดเริ่ม) · null ถ้าขยับไม่ได้เลย
 *  ไปไม่ถึงจริง ๆ จะพาไปช่องที่เดินถึงและใกล้ปลายทางที่สุดแทน — ดีกว่ายืนนิ่งเฉย
 *  ใช้ BFS เพราะแผนที่แค่ 191×88 ช่อง ไม่ต้องถึง A* */
const edgeCaches=new WeakMap();
export function findPath(fx, fy, tx, ty, avoid = false) {
  const G = avoid ? gridAvoid(fx, fy) : grid();
  const live = avoid ? discs.filter(d => !inDisc(fx, fy, d)) : [];
  const walkable = avoid && live.length ? (x, y) => canWalk(x, y) && !live.some(d => inDisc(x, y, d)) : canWalk;
  const cell = (x, lim) => Math.max(0, Math.min(lim - 1, x / CELL | 0));
  const sx = cell(fx, COLS), sy = cell(fy, ROWS);
  const gx = cell(tx, COLS), gy = cell(ty, ROWS);
  const start = sy * COLS + sx, goal = gy * COLS + gx;
  if (start === goal) return clearLine([fx,fy],[tx,ty],walkable)?[[tx,ty]]:null;
  let edges=edgeCaches.get(G);if(!edges){edges=new Uint8Array(G.length*9);edgeCaches.set(G,edges);}

  const prev = new Int32Array(COLS * ROWS).fill(-2);
  prev[start] = -1;
  const q = [start];
  // A valid foot position can lie in a blocked coarse cell beside the boss pier.
  // Seed visible nearby cells so the actor can leave that edge without teleporting.
  // Feet on the very brink of a deck have no sight line with the 3-unit side margin: then a plain walkable line is enough for the first step.
  const plainLine = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let i = 1; i <= n; i++) if (!walkable(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  // In a one-cell-wide passage the feet may not see the next cell although the cell's own point does (beside the post of the ice bridge):
  // the walk may then begin through that point instead of going round the map.
  const viaRep = new Set(), ownPoint = [repX[start], repY[start]], ownRep = G[start] && (clearLine([fx, fy], ownPoint, walkable) || plainLine([fx, fy], ownPoint));
  const seedNearby = () => { for (const sees of [(a, b) => clearLine(a, b, walkable), plainLine]) {
    if (q.length > 1) break;
    for (let yy = Math.max(0, sy - 2); yy <= Math.min(ROWS - 1, sy + 2); yy++) {
      for (let xx = Math.max(0, sx - 2); xx <= Math.min(COLS - 1, sx + 2); xx++) {
        const k = yy * COLS + xx, point = [repX[k], repY[k]];
        if (G[k] && prev[k] === -2 && sees([fx, fy], point)) { prev[k] = start; q.push(k); }
      }
    }
  } };
  if (!ownRep && canWalk(fx, fy)) seedNearby();
  let best = start, bestD = (sx - gx) ** 2 + (sy - gy) ** 2, found = -1;

  for (let h = 0; h < q.length; h++) {
    const cur = q[h], cx = cur % COLS, cy = cur / COLS | 0;
    if (cur === goal) { found = cur; break; }
    const d = (cx - gx) ** 2 + (cy - gy) ** 2;
    if (d < bestD) { bestD = d; best = cur; }
    for (const [dx, dy] of DIRS) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const nk = ny * COLS + nx;
      if (prev[nk] !== -2 || !G[nk]) continue;
      // ห้ามตัดมุมทะแยงลอดกำแพง
      if (dx && dy && (!G[cy * COLS + nx] || !G[ny * COLS + cx])) continue;
      // Cell centers alone can straddle a narrow river/wall gap. Validate the
      // entire edge; cache fixed-grid edges until terrain/blocks change.
      const edge=cur*9+(dy+1)*3+dx+1,cacheable=!avoid&&cur!==start;
      let safe=cacheable?edges[edge]:0;
      if(!safe){
        safe=clearLine(cur===start?[fx,fy]:[repX[cur],repY[cur]],[repX[nk],repY[nk]],walkable)?1:2;
        if(safe===2&&cur===start&&ownRep&&clearLine([repX[start],repY[start]],[repX[nk],repY[nk]],walkable)){safe=1;viaRep.add(nk);}
        if(cacheable)edges[edge]=safe;
      }
      if(safe!==1)continue;
      prev[nk] = cur; q.push(nk);
    }
    if (h === 0 && q.length === 1 && ownRep && canWalk(fx, fy)) seedNearby();      // the cell's own point is boxed in as well
  }

  let node = found >= 0 ? found : best;
  if (node === start) return null;
  const cells = [];
  while (node !== start && node >= 0) { cells.push(node); node = prev[node]; }
  cells.reverse();
  const pts = cells.map(k => [repX[k], repY[k]]);
  if (viaRep.has(cells[0])) pts.unshift([repX[start], repY[start]]);
  if (found >= 0 && clearLine(pts.length>1?pts.at(-2):[fx,fy],[tx,ty],walkable)) pts[pts.length - 1] = [tx, ty];        // ปลายทางใช้พิกัดที่คลิกจริง

  // ดัดเส้นทาง: มองข้ามจุดแวะที่เดินตรงข้ามไปได้เลย (มองไกลสุด 40 ช่อง กันช้า)
  const all = [[fx, fy], ...pts], out = [];
  let i = 0;
  while (i < all.length - 1) {
    let j = Math.min(all.length - 1, i + 40);
    while (j > i + 1 && !clearLine(all[i], all[j], walkable)) j--;
    out.push(all[j]); i = j;
  }
  return out;
}

// ---------- 30D: วงรอบตัวละครที่ยืนนิ่ง (ยมทูต/พ่อค้า/ยักษ์/บอส) — ใช้กับ "ยมบาท" เท่านั้น ----------
// ยมบาทเดินทับตัวยมทูตที่ยืนอยู่ไม่ได้ ต้องอ้อม · ใช้ canWalk ตรง ๆ ไม่ได้เพราะยมทูตเองก็ยืนอยู่ในวงของตัวเอง
// ผู้เรียกที่เป็นยมบาทส่ง avoid=true เข้า stepTo / findPath / nearestWalk · ตัวละครอื่นไม่รู้จักวงพวกนี้
export const NPC_RX = 30, NPC_RY = 20;           // ครึ่งความกว้าง/สูงของวงรีฐานตัวละคร (พิกัดฉาก)
let discs = [], discSig = '', avoidGrid = null, avoidKey = '', avoidBase = null;
/** discs = [[x,y]...] — เรียกทุกเฟรมได้ ถูกจำไว้แค่เมื่อตำแหน่งเปลี่ยนเกิน 2px */
export function setNpcDiscs(list) {
  const next = (list || []).filter(p => p && Number.isFinite(p[0]) && Number.isFinite(p[1]))
    .map(p => [Math.round(p[0] / 2) * 2, Math.round(p[1] / 2) * 2]);
  const sig = JSON.stringify(next);
  if (sig === discSig) return;
  discSig = sig; discs = next; avoidGrid = null;
}
export const npcDiscs = () => discs;
const discValue = (x, y, d) => ((x - d[0]) / NPC_RX) ** 2 + ((y - d[1]) / NPC_RY) ** 2;
const inDisc = (x, y, d) => discValue(x, y, d) < 1;
/** ยืนที่ (x,y) ทับตัวยมทูตที่ยืนนิ่งอยู่ไหม */
export const inNpcDisc = (x, y) => discs.some(d => inDisc(x, y, d));
/** เดินได้และไม่ทับตัวใคร */
export const canWalkAvoid = (x, y) => canWalk(x, y) && !inNpcDisc(x, y);

/** ตารางหาเส้นทางที่ปิดวงตัวละครไว้ด้วย — วงที่ผู้เล่นยืนอยู่ข้างในตอนเริ่มถูกเปิดไว้ (ไม่งั้นออกจากวงไม่ได้) */
function gridAvoid(fx, fy) {
  const base = grid();
  if (!discs.length) return base;
  const live = discs.filter(d => !inDisc(fx, fy, d));
  if (avoidBase !== base) { avoidBase = base; avoidGrid = null; }   // ผังเดินเปลี่ยน (อาคาร/โซน) → ตารางเก่าใช้ไม่ได้
  if (live.length === discs.length && avoidGrid && avoidKey === 'all') return avoidGrid;
  const g2 = new Uint8Array(base);
  for (const d of live) {
    const x0 = Math.max(0, (d[0] - NPC_RX - CELL) / CELL | 0), x1 = Math.min(COLS - 1, (d[0] + NPC_RX + CELL) / CELL | 0);
    const y0 = Math.max(0, (d[1] - NPC_RY - CELL) / CELL | 0), y1 = Math.min(ROWS - 1, (d[1] + NPC_RY + CELL) / CELL | 0);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++)
      if (inDisc(cx * CELL + CELL / 2, cy * CELL + CELL / 2, d)) g2[cy * COLS + cx] = 0;
  }
  if (live.length === discs.length) { avoidGrid = g2; avoidKey = 'all'; }
  return g2;
}

/** ฐานอาคารที่สร้างแล้ว — เดินทับไม่ได้ (9 ก.ย. 2569)
 *  game.js เป็นคนส่งเข้ามาทุกครั้งที่รายการสถานีเปลี่ยน (สร้างเสร็จ · ถูกเผาพัง · ย้ายโซน) */
let blocks = [], holes = [];
export function setBlocks(rects, keepOpen, openSig = '') {   // openSig: N3 - which empty plots are open floor (town-layout setTownSlotOpen); a change must re-plan the paths too
  const sig = JSON.stringify([rects, keepOpen, openSig]);
  if (sig !== blocksSig) { blocksSig = sig; version++; }
  blocks = (rects || []).filter(Boolean);
  // holes = จุดที่ต้องเหยียบได้เสมอถึงกรอบอาคารจะทับ — จุดยืนของผู้คุมประจำหลังนั้น
  // (หอทะเบียนกรรมวางจุดยืนไว้ "ใต้ชายคา" พอปิดฐานอาคารแล้วยมทูตเข้าประจำที่ไม่ได้เลย)
  holes = (keepOpen || []).filter(Boolean);
  okGrid = null;                                  // ตารางหาเส้นทางต้องสร้างใหม่
}

/** จุดนี้เหยียบได้ไหม */
export function canWalk(x, y) {
  if (x < 0 || y < 0 || x > SCENE.w || y > SCENE.h) return false;
  if (SCENE.w === TOWN_SIZE.w) {
    if (!townContains(x,y)) return false;
    for(const h of holes) if(inRect(x,y,h)) return true;
    return !blocks.some(r=>inRect(x,y,r));
  }
  for (const r of WALK_OK) if (inRect(x, y, r)) return true;   // สะพาน/ท่าเรือ ทับกรอบห้ามได้
  for (const p of WALK_OK_POLY) if (inPoly(x, y, p)) return true; // 30D: สะพาน+เกาะหน้าประตูชายแดน (ไม่รวมน้ำสองข้าง)
  // NO_WALK (แม่น้ำวิญญาณ · ผาหิน) ต้องมาก่อน holes เสมอ
  // ไม่งั้นทางเดินที่เจาะให้ผู้คุมจะทะลุลงแม่น้ำ แล้วตัวละครเดินลงไปติดอยู่ในนั้น
  // (เจ้าของเจอ 10 ก.ย. 2569: ยืนค้างอยู่ใต้ศาลาน้ำชา ขยับไปไหนไม่ได้เลย)
  for (const r of NO_WALK) if (inRect(x, y, r)) return false;
  for (const h of holes) if (inRect(x, y, h)) return true;     // จุดยืนของผู้คุม (ทะลุตัวอาคารได้อย่างเดียว)
  for (const r of blocks) if (inRect(x, y, r)) return false;   // ตัวอาคาร
  if (!mask || mask === 'off') return true;
  const rx = Math.min(COLS - 1, x / CELL | 0), ry = Math.min(ROWS - 1, y / CELL | 0);
  return !mask[ry * COLS + rx];
}

/** ขยับตัวละครไปทาง (dx,dy) เท่าที่พื้นให้เดิน — ชนแล้วไถลไปตามขอบ ไม่ติดหนึบ
 *  คืน false เมื่อไปต่อไม่ได้เลย (ผู้เรียกใช้ยกเลิกจุดหมายที่ตั้งไว้) */
export function stepTo(p, dx, dy, avoid = false) {
  const ok = (x, y) => canWalk(x, y) && (!avoid || stepClear(p, x, y));
  if (ok(p.x + dx, p.y + dy)) { p.x += dx; p.y += dy; return true; }
  if (dx && ok(p.x + dx, p.y)) { p.x += dx; return true; }
  if (dy && ok(p.x, p.y + dy)) { p.y += dy; return true; }
  // N1 (owner 3 Dec, MP2a "the bridge is hard to walk with keys"): a deck that runs at a slant has no free x-only or y-only step, so the two slides above find nothing and the
  // key sticks to the rail.  Turn the push toward the side that is open (smallest turn first, up to 75 degrees; a full step, then half, then a quarter - to creep up to the rail
  // instead of stopping 5 units short of it), keeping the part of the push that runs along the bank (cos).  Open ground never gets here: the straight step already worked.
  const narrow = isNarrowSpot(p.x, p.y);       // turns past 20 degrees only on a bridge / stair / lane: on a plaza a push straight into a wall just stops, it does not drift sideways
  for (const turn of narrow ? [.35, .7, 1.05, 1.3] : [.35]) for (const scale of [1, .5, .25]) for (const sign of [1, -1]) {
    const c = Math.cos(turn * sign), sn = Math.sin(turn * sign), k = c * scale;
    const mx = (dx * c - dy * sn) * k, my = (dx * sn + dy * c) * k;
    if (ok(p.x + mx, p.y + my)) { p.x += mx; p.y += my; return true; }
  }
  return false;
}

/** ก้าวไป (x,y) ได้ไหมโดยไม่ทับตัวยมทูตที่ยืนอยู่ — ถ้าตอนนี้ยืนในวงของใครอยู่แล้ว (เขาเดินมายืนทับเรา)
 *  วงนั้นถูกมองข้าม จะได้เดินออกมาได้ทุกทิศ ไม่ติดอยู่ในวง (เส้นทางก็มองข้ามวงนั้นเหมือนกัน — ดู findPath) */
function stepClear(p, x, y) {
  for (const d of discs) {
    if (inDisc(x, y, d) && !inDisc(p.x, p.y, d)) return false;
  }
  return true;
}

/** FB2-3: how wide is the walkable corridor at (x,y)?  Smallest over four axes of (free run one way + free run the other way), capped at CORRIDOR_CAP.
 *  A bridge, a stair or a lane is under NARROW_WIDTH; a plaza is the cap.  A character who stands still on a narrow spot closes the route for Yama
 *  (the stand-still disc is 60 x 40), so idle / stalled assistants must never wait on one.  Cached per 8-unit cell, cleared when the walk map changes. */
export const NARROW_WIDTH = 110, CORRIDOR_CAP = 130;
const AXES = [[1, 0], [0, 1], [Math.SQRT1_2, Math.SQRT1_2], [Math.SQRT1_2, -Math.SQRT1_2]];
let corridorCache = new Map(), corridorVersion = -1;
export function corridorWidth(x, y) {
  if (corridorVersion !== version) { corridorCache = new Map(); corridorVersion = version; }
  const key = (Math.round(x / 8) * 8) + ',' + (Math.round(y / 8) * 8);
  let w = corridorCache.get(key);
  if (w !== undefined) return w;
  const cx = Math.round(x / 8) * 8, cy = Math.round(y / 8) * 8;
  if (!canWalk(cx, cy)) w = 0;
  else {
    w = CORRIDOR_CAP;
    for (const [dx, dy] of AXES) {
      let a = 0, b = 0;
      while (a < CORRIDOR_CAP && canWalk(cx + dx * (a + 6), cy + dy * (a + 6))) a += 6;
      while (b < CORRIDOR_CAP && canWalk(cx - dx * (b + 6), cy - dy * (b + 6))) b += 6;
      w = Math.min(w, a + b);
      if (w < NARROW_WIDTH) break;
    }
  }
  corridorCache.set(key, w);
  return w;
}
export const isNarrowSpot = (x, y) => corridorWidth(x, y) < NARROW_WIDTH;

/** จุดที่เดินได้ที่ใกล้ (x,y) ที่สุด — ใช้ตอนคลิกสั่งเดินลงลาวา/ลงน้ำ
 *  extra = เงื่อนไขเพิ่มที่จุดนั้นต้องผ่านด้วย (เช่น "ต้องไม่ถูกอาคารบัง" ของยมทูต) */
export function nearestWalk(x, y, extra, avoid = false) {
  const ok = (px, py) => canWalk(px, py) && (!avoid || !inNpcDisc(px, py)) && (!extra || extra(px, py));
  if (ok(x, y)) return [x, y];
  for (let r = CELL * 2; r <= 260; r += CELL * 2) {
    for (let a = 0; a < 20; a++) {
      const th = a / 20 * Math.PI * 2;
      const nx = x + Math.cos(th) * r, ny = y + Math.sin(th) * r;
      if (ok(nx, ny)) return [nx, ny];
    }
  }
  return extra ? nearestWalk(x, y, undefined, avoid) : null;       // หาจุดที่เห็นตัวไม่ได้ ก็เอาจุดที่เดินได้ไว้ก่อน
}
