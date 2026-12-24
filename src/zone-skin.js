// M2 — ZONE SKIN: which painted town art / light rules a zone uses.  No imports (data.js, art, scene and every town-*
// module read this file; it must stay at the bottom of the import graph).
//
// Zone 1 ('th') is the reference skin and is always on.  Zones 2-4 ('asia' / 'west' / 'cyberhell') keep their OLD map
// system (one 1678x937 picture, walk mask read from colours) until their skin is switched on.  Switching a zone on
// is data only:
//   1. put the art files in place (names below, see PLANNED_ART and `terrain`)
//   2. list the finished role groups in that zone's `use` (e.g. ['judgment','houses','trees','lamp','torch','rock'])
//      — a role that is not listed falls back to the zone-1 sprite, so a half-finished skin still plays
//   3. set `enabled: true`
// Nothing in the engine mentions a zone name any more: isTownZone(), the terrain chunk loader, the flow map, the
// scenery / shade / light code and syncSceneZone() all read the active skin from here.
export const TOWN_SKIN_ZONES = Object.freeze(['th', 'asia', 'west', 'cyberhell']);

// ---- role keys stay the historical ones ('town-tree-th' = "the main tree", whatever the zone) so every call
//      site and test keeps working; only the file each key resolves to changes per zone. ----
const ZONE1_ART = Object.freeze({
  'town-judgment-th':        'img/theme-v4/town-judgment-th-v2.webp',
  'town-tree-th':            'img/theme-v4/town-tree-th-v1.webp',
  'town-tree-red-th':        'img/theme-v4/town-tree-red-th-v1.webp',
  'town-tree-snow-th':       'img/theme-v4/town-tree-snow-th-v1.webp',
  'town-tree-gold-th':       'img/theme-v4/town-tree-gold-th-v1.webp',   // G1: gold banyans by the heaven gate (Codex E2, 20 Nov)
  'town-prop-palm':          'img/theme-v4/town-palm-th-v1.webp',
  'town-prop-lamp-gold':     'img/theme-v4/town-lamp-gold-th-v1.webp',
  'town-prop-rock':          'img/map-zone1/prop-rock-v1.webp',
  'town-prop-torch-pillar':  'img/map-zone1/torch-pillar-v1.webp',
  'town-residence-front-one':'img/town-district/house-front-one-v1.webp',
  'town-residence-right-one':'img/town-district/house-right-one-v1.webp',
  'town-residence-left-two': 'img/town-district/house-left-two-v1.webp',
  'town-residence-right-two':'img/town-district/house-right-two-v1.webp',
});

// Z2: change any filename on one row when the replacement art arrives. Coordinates live in town-layout.js.
export const ASIA_TOWN_SPRITES = {
  stations: {
    sala:'img/map-v5/st-sala-asia-v3.webp',
    tea:'img/theme-v4/st-tea-asia-v3.webp',
    sawan:'img/map-v5/st-sawan-asia-v3.webp',
    krajok:'img/map-v5/st-krajok-asia-v3.webp',
  },
  judgment: {'town-judgment-th':'img/theme-v4/town-judgment-asia-v4.webp'},   // v4 (owner 24 Dec): an open court like the other zones, no pavilion; v3 stays in img/
  houses: {
    'town-residence-front-one':'img/town-district/house-front-one-asia-v3.webp',
    'town-residence-right-one':'img/town-district/house-right-one-asia-v3.webp',
    'town-residence-left-two':'img/town-district/house-left-two-asia-v3.webp',
    'town-residence-right-two':'img/town-district/house-right-two-asia-v3.webp',
  },
  trees: {
    'town-tree-th':'img/frontier-route/tree-pine-v2.webp',
    'town-tree-red-th':'img/frontier-route/tree-maple-v2.webp',
    'town-tree-snow-th':'img/theme-v4/town-tree-c-west-v1.webp',
    'town-prop-palm':'img/theme-v4/town-landmark-asia-v1.webp',
    'town-tree-sakura':'img/theme-v4/town-tree-sakura-asia-v1.webp',
    'town-tree-willow':'img/theme-v4/town-tree-willow-asia-v1.webp',
  },
  lamp: {'town-prop-lamp-gold':'img/theme-v4/town-lamp-asia-v3.webp'},
  torch: {'town-prop-torch-pillar':'img/map-zone2/torch-pillar-v3.webp'},
};

/** File naming convention for a zone's sprites (Mind's art spec, M1).  k = asia | west | cyberhell, folder = map-zone2/3/4. */
export const PLANNED_ART = (k, folder) => Object.freeze({
  judgment: { 'town-judgment-th':        `img/theme-v4/town-judgment-${k}-v2.webp` },
  houses:   { 'town-residence-front-one':`img/town-district/house-front-one-${k}-v1.webp`,
              'town-residence-right-one':`img/town-district/house-right-one-${k}-v1.webp`,
              'town-residence-left-two': `img/town-district/house-left-two-${k}-v1.webp`,
              'town-residence-right-two':`img/town-district/house-right-two-${k}-v1.webp` },
  trees:    { 'town-tree-th':            `img/theme-v4/town-tree-${k}-v1.webp`,      // main tree (Zone 1: green)
              'town-tree-red-th':        `img/theme-v4/town-tree-b-${k}-v1.webp`,    // beside the lava (Zone 1: red)
              'town-tree-snow-th':       `img/theme-v4/town-tree-c-${k}-v1.webp`,    // cold side (Zone 1: snow)
              'town-prop-palm':          `img/theme-v4/town-landmark-${k}-v1.webp` },// landmark tree (Zone 1: palm)
  lamp:     { 'town-prop-lamp-gold':     `img/theme-v4/town-lamp-${k}-v1.webp` },
  torch:    { 'town-prop-torch-pillar':  `img/${folder}/torch-pillar-v1.webp` },
  rock:     { 'town-prop-rock':          `img/${folder}/prop-rock-v1.webp` },
  ...(k==='asia'?Object.fromEntries(Object.entries(ASIA_TOWN_SPRITES).filter(([group])=>group!=='stations')):{}),
});

const FLAME_FIRE = 'img/fx/fx-fire-flame-{k}.webp';            // frames a, b, c
const FACADE_SIZES = Object.freeze({ sala:[280,330], tea:[260,270], sawan:[260,300], krajok:[280,340] });
const ZONE1_FACADES = Object.freeze(Object.fromEntries(Object.keys(FACADE_SIZES).map(k => [k, `img/map-v5/st-${k}-th-v2.webp`])));

// Light sources.  `fire` is the original reader (hot orange/red = fire).  A `hue` source marks bright, saturated pixels
// of that hue range as glowing (Mind M1 spec section 6).  `color` is the glow tint, rgb 0-255.
const FIRE = Object.freeze({ type:'fire' });
const ICE = Object.freeze({ type:'hue', hue:[185,210], vMin:.85, sMin:.8, color:[127,216,255] });         // #7FD8FF  zone 3 ice
const CYAN = Object.freeze({ type:'hue', hue:[175,195], vMin:.85, sMin:.8, color:[53,232,255] });         // #35E8FF  zone 4 energy / pylon flame
const VIOLET = Object.freeze({ type:'hue', hue:[265,285], vMin:.85, sMin:.8, color:[164,104,255] });      // #A468FF  zone 4 crystal

const terrain = (folder, name) => ({
  dir:`img/${folder}/v1/`, preview:`img/${folder}/v1/${name}-terrain-v1-preview.webp`,
  fullPx:{ w:4915, h:3277 }, chunk:1024, repairs:false,
});

// Zone 1 ground sets.  Swap the painted ground by changing ZONE1_GROUND_SET only; everything else (tile grid, preview, minimap, fluid masks, sprites) reads the set.
//   v5   the 1x ground (4915 x 3277, 1024 px chunks) with the old runtime repairs.  REMOVED from the repo (FB3-CLEAN2, 26 Nov 2026, with img/map-zone1/repairs/ and v4 except flow-v4.png): last in git at 6e752785
//        (git checkout 6e752785 -- img/map-zone1/v5 img/map-zone1/repairs, then put the `v5` entry back below).
//   v7   Codex's 2x ground (Z1-HD-ASSEMBLE, 9830 x 6554): 13 parts were HD redraws, 7 spots were still v5 + repairs enlarged 2x.  REMOVED from the repo at the merge to main
//        (12 Nov 2026, 25 MB, superseded by v7r); it is in git history at 3a33380c if it is ever needed again.
//        Served as 1024 px tiles (10 x 7, cut by scripts/install-z1-ground.py): the camera at phone zoom keeps few decoded tiles in memory (FX3: 2048 px chunks 100-130 MB, tiles 35-50 MB).
//        The repairs of v5 are painted for v5 pixels, so v7 turns them off.  `sprites` = the rails drawn over the central bridge / pier (src/town-ground-sprites.js).
//   v7r  v7 after Codex's native repairs of those 7 spots were joined into the pack (docs/art-reviews/2026-11-12-z1-v7r-assemble, scripts/assemble-v7r.py; installed by scripts/install-z1-ground.py <pack> --name v7r --activate).
//        ACTIVE.  The pier rails (sprites.json `off`) stay off: the repaired pier stair has them painted in.
// Folders are built from the name on purpose: a set that is not installed yet must not leave a literal URL to a missing file.
const hd2x = (name, folder = 'map-zone1', preview = 'zone1-terrain-v7-preview.webp', sprites = true) => { const dir = `img/${folder}/${name}/`; return Object.freeze({ dir, preview:dir + preview,
  fullPx:Object.freeze({ w:9830, h:6554 }), chunk:1024, repairs:false, ...(sprites ? { sprites:dir + 'sprites.json' } : {}) }); };
export const ZONE1_GROUND = Object.freeze({
  v7r: hd2x('v7r'),
});
export const ZONE1_GROUND_SET = 'v7r';

// Zone 2 (Asia) and zone 3 (West) ground sets, same switch as zone 1 (14 Nov 2026, scripts/install-ground.py <pack> --zone 2|3 --activate).
//   v2 / v1  the 1x ground of each zone (4915 x 3277, 1024 px chunks).  REMOVED from the repo (FB3-CLEAN2, 26 Nov 2026; only the flow masks flow-v2.png / flow-v1.png stay, flowUrl below reads them):
//            last in git at 6e752785 (git checkout 6e752785 -- img/map-zone2/v2 img/map-zone3/v1, then put the `v2` / `v1` entry back below).
//   v7       Codex's 2x ground (Z234-HD-ASSEMBLE, 9830 x 6554, cut to 1024 px tiles, WebP q88).  REMOVED from the repo too (FB3-CLEAN2; zones 2 and 3 run on v8, zone 4 on its own v7).  Last in git at 6e752785
//            (git checkout 6e752785 -- img/map-zone2/v7 img/map-zone3/v7, then add `v7: hd2x('v7', 'map-zoneN', 'zoneN-terrain-v7-preview.webp', false)` back).  Description of the set:  It carries its own list of spots restored from the 1x art (15 in Asia, 1 in West),
//            see docs/art-reviews/2026-11-14-z23-ground-integrate/.  No runtime repairs, no ground sprites.
//   Zone 3 v8 (15 Nov 2026, scripts/build-z3-snow.py): v7 + snow drawn by code where v7's cliff tops and road edges were thinner than v1's (a drift only grows out of v7's own snow, 2x, lit from the upper left,
//            colours sampled from v1's snow) + Codex round 1's repainted central bridge head.  Nothing else of v7 is touched.  ACTIVE for zone 3.  (v7 itself is gone from the tree, see above.)
// To go back: restore the files named above from git, put the entry back and set ZONE2_GROUND_SET = 'v2' / ZONE3_GROUND_SET = 'v1'.
const ground1x = (folder, name, ver) => Object.freeze({ dir:`img/${folder}/${ver}/`, preview:`img/${folder}/${ver}/${name}-terrain-${ver}-preview.webp`,
  fullPx:Object.freeze({ w:4915, h:3277 }), chunk:1024, repairs:false });
export const ZONE2_GROUND = Object.freeze({ v8: hd2x('v8', 'map-zone2', 'zone2-terrain-v7-preview.webp', false) });
export const ZONE2_GROUND_SET = 'v8';
export const ZONE3_GROUND = Object.freeze({ v8: hd2x('v8', 'map-zone3', 'zone3-terrain-v7-preview.webp', false) });
export const ZONE3_GROUND_SET = 'v8';
// Zone 4 (Cyberhell), 14 Nov 2026: same switch.  v3 = the old 1x ground (4915 x 3277, 1024 px chunks).  REMOVED from the repo (FB3-CLEAN2, with map-zone4/v1 and v2): last in git at 6e752785
//   (git checkout 6e752785 -- img/map-zone4/v3, then put the `v3` entry back below and set ZONE4_GROUND_SET = 'v3').  The legacy loader src/cyberhell-terrain.js read v3, but only for a zone that is not a
//   town zone (scene.js drawMapGround) - zone 4 is one, so it never ran.
//   v7 = Codex's 2x ground (Z4-HD-ASSEMBLE, 9830 x 6554, 1024 px tiles WebP q88).  ACTIVE.  No runtime repairs, no ground sprites.
export const ZONE4_GROUND = Object.freeze({ v7: hd2x('v7', 'map-zone4', 'zone4-terrain-v7-preview.webp', false) });
export const ZONE4_GROUND_SET = 'v7';

/** The table.  Edit data here; never branch on a zone name elsewhere. */
export const ZONE_SKIN = {
  th: {
    enabled: true,
    terrain: ZONE1_GROUND[ZONE1_GROUND_SET],
    // Z1-V5-FX: painted fluid / cloud frames (layout is in world units, so it does not care which ground set is on).
    fluidFx: { dir:'img/map-zone1/v5-fx/' },
    flowUrl: 'img/map-zone1/v4/flow-v4.png',
    use: ['judgment','houses','trees','lamp','torch','rock'],
    art: { ...ZONE1_ART },
    stations: { suffix:'th', facade:{ ...ZONE1_FACADES }, facadeSizes:{ ...FACADE_SIZES } },
    stationFlip: null,                 // null = STATION_FLIP[zone] of data.js
    treeTint: true, treeTintAuto: false,   // the shared green tree is baked darker (town-scenery TREE_TINT)
    light: { emit:[FIRE], flame:FLAME_FIRE },
  },
  asia: {
    enabled: true,
    // C3/L3: registered repaint with a separately traced, walk-floor-excluding flow field.
    terrain: ZONE2_GROUND[ZONE2_GROUND_SET],
    rootAnchors:{'tree-pine-v2.webp':[.567556297,.958841463],'tree-maple-v2.webp':[.569224354,.987804878]},
    flowUrl: 'img/map-zone2/v2/flow-v2.png',
    // FLUID-Z234 (15 Nov): lava / water flow by the WebGL fluid shader (no drawn frames: shaderOnly).  Masks + flow maps are in world units, so every ground set (v7 / v8) shares them.
    fluidFx: { dir:'img/map-zone2/fx/', shaderOnly:true },
    use: ['judgment','houses','trees','lamp','torch','rock'],
    // Own Asia tree sprites disable TREE_TINT through finalize().
    stations: { suffix:'asia', facade:{...ASIA_TOWN_SPRITES.stations}, facadeSizes:{ ...FACADE_SIZES } },
    stationFlip: null,
    light: { emit:[FIRE], flame:FLAME_FIRE },
  },
  west: {
    enabled: true,
    terrain: ZONE3_GROUND[ZONE3_GROUND_SET],
    flowUrl: 'img/map-zone3/v1/flow-v1.png',
    fluidFx: { dir:'img/map-zone3/fx/', shaderOnly:true },   // FLUID-Z234: only the water that is still liquid flows; ice, snow and icicles are outside the mask and stay still
    use: ['judgment','houses','trees','lamp','torch','rock'],
    stations: { suffix:'west', facade:{
      sala:'img/map-v5/st-sala-west-v2.webp',
      tea:'img/theme-v4/st-tea-west-v2.webp',
      sawan:'img/map-v5/st-sawan-west-v2.webp',
      krajok:'img/map-v5/st-krajok-west-v2.webp',
    }, facadeSizes:{ ...FACADE_SIZES } },
    stationFlip: null,
    // Mind M1 section 6: ice / glacier glows pale blue; real fire (braziers, torches) stays warm orange.
    light: { emit:[FIRE, ICE], flame:FLAME_FIRE,
             night:{ tint:'#16254F', highlight:'#9CC8FF' } },   // data only: no grade formula yet (needs Mind's multipliers)
  },
  cyberhell: {
    enabled: true,
    terrain: ZONE4_GROUND[ZONE4_GROUND_SET],
    flowUrl: null,
    fluidFx: { dir:'img/map-zone4/fx/', shaderOnly:true },   // FLUID-Z234
    use: ['judgment'],
    stations: { suffix:'cyberhell', facade:{}, facadeSizes:{ ...FACADE_SIZES } },
    stationFlip: null,
    // Mind M1 section 6: cyan energy + violet crystal glow; lava / orange fire stays; torch flame is cyan.
    light: { emit:[FIRE, CYAN, VIOLET], flame:'img/fx/fx-cyan-flame-{k}.webp',
             night:{ tint:'#1B0F3A' } },                         // data only (see west)
  },
};
const FOLDER = { asia:'map-zone2', west:'map-zone3', cyberhell:'map-zone4' };
function finalize(zone, rebuildArt = true) {
  const s = ZONE_SKIN[zone];
  if (zone !== 'th' && rebuildArt) {
    const planned = PLANNED_ART(zone, FOLDER[zone]);
    s.art = Object.assign({}, ...(s.use || []).map(group => planned[group] || {}));
  }
  // a zone with its own main tree no longer needs the shared tree darkened in code (unless the table says otherwise)
  if (s.treeTintAuto !== false) { s.treeTintAuto = true; s.treeTint = !s.art['town-tree-th']; }
  s.light.emit = s.light.emit || [FIRE];
  return s;
}
for (const z of TOWN_SKIN_ZONES) finalize(z);

export const townSkinOf = zone => (ZONE_SKIN[zone]?.enabled ? ZONE_SKIN[zone] : null);
/** Does this zone use the painted-town map system (chunked ground, 3840x2560 world, scenery, houses)? */
export const isTownZone = zone => !!townSkinOf(zone);
/** Zone-1 default for a role key (what every zone used before skins existed). */
export const ZONE1_TOWN_ART = ZONE1_ART;
/** File for a role key in a skin-enabled zone, or null (caller falls back to the zone-1 file). */
export const townSkinArt = (zone, key) => townSkinOf(zone)?.art[key] || null;

// ---- active zone: the skin the shared town modules (terrain chunks, flow, shade, light) are drawing right now ----
let active = 'th';
const listeners = new Set();
export const activeTownZone = () => active;
export const activeTownSkin = () => ZONE_SKIN[active];
export function setActiveTownZone(zone) {
  const next = isTownZone(zone) ? zone : 'th';
  if (next === active) return active;
  active = next;
  for (const fn of listeners) fn(active);
  return active;
}
export const onActiveTownZone = fn => { listeners.add(fn); return () => listeners.delete(fn); };

/** Dev / test hook: switch a zone's skin on at run time (patch is merged over the table entry).
 *  `fake: true` borrows Zone 1's ground and sprites so the engine can be exercised before the real art exists. */
export function enableTownSkin(zone, patch = {}, { fake = false } = {}) {
  const s = ZONE_SKIN[zone];
  if (!s || zone === 'th') throw new Error('unknown or reference zone ' + zone);
  if (fake) Object.assign(s, { terrain:{ ...ZONE_SKIN.th.terrain }, flowUrl:ZONE_SKIN.th.flowUrl, art:{ ...ZONE1_ART }, treeTint:true, treeTintAuto:false });
  Object.assign(s, patch, { enabled:true });
  if ('treeTint' in patch) s.treeTintAuto = false;
  finalize(zone, !fake && !('art' in patch));
  return s;
}
export function disableTownSkin(zone) {
  if (zone === 'th') throw new Error('zone 1 is always a town');
  ZONE_SKIN[zone].enabled = false;
  if (active === zone) setActiveTownZone('th');
}

/** Image-box foot for art with an off-center visible trunk; collision feet remain logical. */
export function townArtFoot(image,x,y,w,h){
  const name=String(image?.src||'').split('?')[0].split('/').pop();
  const a=activeTownSkin().rootAnchors?.[name]||[.5,1];
  return {x:x+w*(.5-a[0]),y:y+h*(1-a[1])};
}
