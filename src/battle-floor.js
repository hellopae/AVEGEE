// T3 / BT2: where the floor of a battle picture begins.
// Owner 17 Dec: "some characters step up onto the fence at the top ... do it for every battle scene in every zone, nobody floats above the floor".
// Every battle background is a drawn picture with a back edge (the foot of the balustrade / wall / rocks) behind which nothing can stand.
// This table holds that edge, measured on the real picture, as a fraction of the PICTURE height (0 = top edge, 1 = bottom edge), so the number survives any stage size.
// `floorLine()` turns it into stage pixels for the way the stage draws the picture (cover + centred, or the colosseum crop), and the formation, the turn step,
// the dash and the enemy rush all keep a character's FEET at or below that line. No picture is touched; only where a sprite may go.
//
// To add a battle picture: add a row here (size of the file + `top`), nothing else. tests/t3-battle-floor.test.mjs fails for any background the game can pick that has no row.
//   top  = foot of the back wall / balustrade, plus a hand-span of floor, as a fraction of the picture height. Measured on a 10 % grid, then checked with a red line drawn over the picture.
//   crop = only for a picture the stage shows enlarged ({size, posY}: `background-size: size*100%`, `background-position: right posY*100%`, see ui.js arenaCrop).

export const BATTLE_FLOORS = Object.freeze({
  // Zone 1 (Thai) - map-zone1 pictures: the court, the three biome fields; frontier-route: the border track and the cave
  'img/map-zone1/arena-v1.webp':                       { w:1672, h:941, top:.52 },   // balustrade foot ~.50
  'img/map-zone1/battle-volcano-v1.webp':              { w:1672, h:941, top:.45 },   // balustrade foot ~.43
  'img/map-zone1/battle-ice-v1.webp':                  { w:1672, h:940, top:.48 },   // iced balustrade foot ~.46
  'img/map-zone1/battle-forest-v1.webp':               { w:1672, h:940, top:.48 },   // pool edge / steps foot ~.46
  'img/frontier-route/battle-border-v1.webp':          { w:1672, h:941, top:.46 },   // open dirt starts ~.42
  'img/frontier-route/battle-cave-v1.webp':            { w:1672, h:941, top:.53 },   // lava rim ~.50
  // Zone 2 / 3 / 4 arenas, frontier gates and the water cave
  'img/z1-events/bg-cave-asia.webp':                   { w:1536, h:864, top:.54 },   // back wall base ~.52
  'img/theme-v4/arena-asia.webp':                      { w:1716, h:917, top:.37 },   // steps / railing foot ~.33
  'img/theme-v4/arena-west.webp':                      { w:1716, h:917, top:.36 },
  'img/theme-v4/arena-cyberhell.webp':                 { w:1715, h:917, top:.35 },
  'img/frontier-route/battle-gate-th-v1.webp': { w:1672, h:941, top:.53 },
  'img/frontier-route/battle-gate-asia-v1.webp': { w:1672, h:941, top:.46 },
  'img/theme-v4/frontier-asia.webp':                   { w:1678, h:937, top:.20 },   // top-down yard: the gate wall ends ~.17
  'img/frontier-route/battle-gate-west-v1.webp': { w:1672, h:941, top:.46 },
  'img/theme-v4/frontier-west.webp':                   { w:1679, h:937, top:.16 },
  'img/frontier-route/battle-gate-cyberhell-v1.webp': { w:1672, h:941, top:.46 },
  'img/theme-v4/frontier-cyberhell.webp':              { w:1678, h:937, top:.34 },
  'img/theme-v4/frontier-th.webp':                     { w:1678, h:937, top:.30 },   // Zone 1 gate fights use battle-gate-th-v1; kept so the fallback never goes un-clamped
  // Road and camp: stone paving starts just below the ridge at y=445 / 440.
  'img/frontier-route/battle-border-23-v1.webp':       { w:1672, h:941, top:.50, roadFocusX:.40 },
  'img/frontier-route/battle-border-34-v1.webp':       { w:1672, h:941, top:.50, roadFocusX:.60 },
  // Legacy camp platforms
  'img/frontier-route/zone2-3-v5/arena-battle.webp':   { w:926,  h:521, top:.30 },   // platform rim top ~.27
  'img/frontier-route/zone3-4-v3/arena-battle.webp':   { w:720,  h:405, top:.20 },
  // sword practice yard (rooms-wide/<zone>-dab)
  'img/rooms-wide/th-dab.webp':                        { w:1716, h:917, top:.51 },
  'img/rooms-wide/asia-dab.webp':                      { w:1716, h:917, top:.50 },
  'img/rooms-wide/west-dab.webp':                      { w:1716, h:916, top:.51 },
  'img/rooms-wide/cyberhell-dab.webp':                 { w:1715, h:917, top:.50 },
  // the colosseum: the stage draws the gate picture 210 % big, right edge, 51 % down (ui.js arenaCrop); `top` is in picture fractions as well
  'img/z4-events/cut-col-gate.webp':                   { w:1672, h:941, top:.55, crop:{ size:2.1, posY:.51 } },
});

/** the row for a background url as the game writes it (`url("img/...")`, a bare path, or a version-stamped one); null when the picture is not in the table */
export function floorEntry(url) {
  const m = String(url || '').match(/(img\/[^"')?#]+)/);
  return m ? BATTLE_FLOORS[m[1]] || null : null;
}

/** Horizontal cover alignment keeps the moving waterfall or lava in view on phones. */
export function roadBattlePosition(url) {
  const x = floorEntry(url)?.roadFocusX;
  return x == null ? null : `${x*100}% 50%`;
}

/** stage px (from the stage's top edge) of the line no foot may go above, for a stage of stageW x stageH; null = unknown picture (no clamp).
 *  The stage shows the picture with `background-size: cover` centred, or the crop of the row. */
export function floorLine(url, stageW, stageH) {
  const e = floorEntry(url);
  if (!e || !(stageW > 0 && stageH > 0)) return null;
  if (e.crop) return stageH * (1 - e.crop.size) * e.crop.posY + e.top * e.crop.size * stageH;
  const s = Math.max(stageW / e.w, stageH / e.h);
  return (stageH - e.h * s) / 2 + e.top * e.h * s;
}

/** the background url a stage element shows (`.cam-world` inline style, else the stage's own) */
export function stageBackground(stage) {
  const el = stage?.querySelector?.(':scope > .cam-world') || stage;
  return el?.style?.backgroundImage || '';
}

/** Lowest allowed translation so feet that stand at `footY` do not end above `floorY`: dy >= floorY - footY. null floorY = unlimited. */
export const minDy = (footY, floorY) => (Number.isFinite(floorY) ? floorY - footY : -Infinity);
