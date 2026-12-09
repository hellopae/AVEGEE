import {BORDER34_LAYOUT,BORDER34_WALK_MASK} from './frontier-layout-west-cyberhell.js';
import {BORDER23_LAYOUT,BORDER23_WALK_MASK} from './frontier-layout-asia-west.js';
import {BORDER34_REDRAW_CORRIDOR} from './frontier-walkmask-west-cyberhell-redraw.js';
import {BORDER23_REDRAW_CORRIDOR} from './frontier-walkmask-asia-west-redraw.js';
import {BORDER12_REDRAW} from './frontier-layout-th-asia.js';
import {withWallBands} from './border12-wall-bands.js';   // N3b: the owner's walk mask + the floor at the foot of the long wall (mask.png)
import {FRONTIER_CINEMATIC} from './frontier-view-metrics.js';
import {FRONTIER_MIX} from './frontier-fx-mix.js';
import {BORDER34_CHECKPOINT_VERTEX,BORDER34_TREES} from './frontier-walkmask-west-cyberhell.js';
import {BORDER23_CHECKPOINT_VERTEX} from './frontier-walkmask-asia-west.js';
import {FRONTIER_CORRIDOR_MASK} from './frontier-walkmask-th-asia.js';
import {FN1_ROUTE_RAILS} from './frontier-border-rails.js';
// M2 R1 — ROUTE GEOMETRY: one row per frontier route (the walk between two cities).
//
// Route 'th:asia' (Zone 1-2) is the reference: a 31-point trail on one full-screen picture, three checkpoints on trail
// vertices 7 / 15 / 23, six optional patrols, surface FX registered to the painting, and a boss cave at
// checkpoint 2 (Zone 1's inspector). Zones 2-3 and 3-4 have independent owner masks and centerlines.
//
// A route with `enabled:false` keeps the OLD system (a straight vertical corridor over three pictures, one per
// checkpoint, no patrols).  Switching a route on is data only:
//   1. put the picture in place (`background`, 16:9 RGB at 1672x941 or 3344x1882, the trail must follow `corridor`)
//   2. set `enabled: true`
export const FALLBACK_CORRIDOR = Object.freeze([[.12,.22],[.19,.25],[.21,.28],[.20,.31],[.26,.33],[.32,.38],[.37,.43],[.42,.43],[.47,.40],[.48,.36],[.54,.35],[.59,.34],[.63,.39],[.69,.43],[.74,.47],[.79,.51],[.77,.55],[.74,.58],[.72,.62],[.67,.63],[.63,.64],[.60,.68],[.58,.72],[.53,.75],[.62,.77],[.67,.80],[.72,.85],[.78,.87],[.84,.85],[.88,.80],[.91,.79]].map(Object.freeze));
export const DUNGEON_CORRIDOR = BORDER12_REDRAW.corridor;
export const LEGACY_CORRIDOR = Object.freeze([[.5,.925],[.5,.78],[.43,.65],[.53,.49],[.48,.35],[.5,.19]].map(Object.freeze));
export const LEGACY_CHECKPOINT_PROGRESS = Object.freeze([.25,.52,.79]);

// Oval pads on the trail that are walkable beyond the ±0.026 strip: start, bend, first checkpoint, cave yard, exit gate.
const PADS = Object.freeze([[.12,.22,.052,.036],[.26,.33,.062,.035],[.42,.43,.042,.028],[.53,.75,.085,.042],[.91,.79,.042,.033]].map(Object.freeze));
const CHECKPOINT_VERTEX = Object.freeze([7,15,23]);
const PATROL_PROGRESS = Object.freeze([.08,.19,.32,.48,.66,.90]);
// Which checkpoint's foe each patrol borrows (Zone 1-2: checkpoint foes 2,3,5 -> patrol foes 2,3,2,5,3,5).
const PATROL_FROM_CHECKPOINT = Object.freeze([0,1,0,2,1,2]);

const fallbackMask=FRONTIER_CORRIDOR_MASK;
/** The mixed-weather part of a route's ambient row (leaf groves, snow / rain patches, mist, torches, lit windows); see frontier-fx-mix.js. */
const mixAmbient=id=>{const {leafRegions,snowAreas,rainAreas,mist,snowFog,torches,windows}=FRONTIER_MIX[id];return {leafRegions,snowAreas,rainAreas,mist,snowFog,torches,windows};};
const row = (id, o) => ({
  id, enabled:false,
  corridor:FALLBACK_CORRIDOR, checkpointVertex:CHECKPOINT_VERTEX, pads:PADS,
  walkMask:fallbackMask,
  patrolProgress:PATROL_PROGRESS, patrolFoe:null,
  ambient:{ trees:[], waterfalls:[] },
  bossCave:null, captainCave:null,
  ...o,
});
/** The table.  `foes` = the foe kinds of the route's three checkpoints (zone-travel.js DUNGEON_ROUTES). */
export const ROUTE_GEOMETRY = {
  'th:asia': row('th:asia', {
    corridor:DUNGEON_CORRIDOR,checkpointVertex:BORDER12_REDRAW.checkpointVertex,
    walkMask:withWallBands(BORDER12_REDRAW.walkMask),pads:[],
    enabled:true,geometryVersion:3,background:'img/frontier-route/zone1-2-v7.webp',patrolFoe:[2,3,2,5,3,5],
    scenery:BORDER12_REDRAW.scenery, restPavilion:BORDER12_REDRAW.restPavilion, challengeCamp:BORDER12_REDRAW.challengeCamp,
    zoomLevels:[1.7,2.03].map(scale=>scale/FRONTIER_CINEMATIC.scale),
    ambient:{trees:[],waterfalls:[],leafArea:null,flowUrl:'img/frontier-route/zone1-2-v7-flow.webp'},
    bossCave:{zone:'th',checkpoint:2,eventKey:'thBorderBoss',breachKey:'frontierBreach',guide:BORDER12_REDRAW.guide,interactReach:.065},
  }),
  'asia:west': row('asia:west', {
    enabled:true, geometryVersion:2, background:'img/frontier-route/zone2-3-v5/overview.webp', foes:[6,7,9],
    ...BORDER23_LAYOUT,
    scenery:{...BORDER23_LAYOUT.scenery,layers:[...BORDER23_LAYOUT.scenery.layers,...FN1_ROUTE_RAILS['2-3']]},
    captainCave:{zone:'asia',breachKey:'asiaRageBreach',position:[.55,.72],interactReach:.055},
    corridor:BORDER23_REDRAW_CORRIDOR, checkpointVertex:BORDER23_CHECKPOINT_VERTEX, pads:[], walkMask:BORDER23_WALK_MASK,
    // B23-REDRAW: water flow is traced on v4; retain original falls as author anchors.
    // Autumn leaves stay west of the snow-covered mountains.
    // E1: the flow field and torches are traced on the v5 picture (scripts/bake-border-flow.py); weather is mixed over the whole map (frontier-fx-mix.js).
    ambient:{trees:[],waterfalls:[],flowUrl:'img/frontier-route/zone2-3-v5-flow.webp',waterfallAnchors:[[.066,.53,.08],[.264,.61,.10],
      [.621,.472,.08],[.615,.82,.07]],
      leafArea:null,snowArea:null,...mixAmbient('asia:west')},
  }),
  'west:cyberhell': row('west:cyberhell', {
    enabled:true, geometryVersion:2, background:'img/frontier-route/zone3-4-v3/overview.webp', foes:[10,11,12],
    ...BORDER34_LAYOUT,
    scenery:{...BORDER34_LAYOUT.scenery,layers:[...BORDER34_LAYOUT.scenery.layers,...FN1_ROUTE_RAILS['3-4']]},
    corridor:BORDER34_REDRAW_CORRIDOR, checkpointVertex:BORDER34_CHECKPOINT_VERTEX, pads:[], walkMask:BORDER34_WALK_MASK,
    ambient:{trees:[],bakedTrees:BORDER34_TREES,waterfalls:[],flowUrl:'img/frontier-route/zone3-4-v3-flow.webp',leafArea:null,snowArea:null,rainArea:null,...mixAmbient('west:cyberhell'),
      treeArt:{white:'img/theme-v4/town-tree-snow-th-v1.webp',teal:'img/frontier-route/tree-pine-v2.webp',purple:'img/theme-v4/town-tree-cyberhell-v1.webp'},
      treeAnchors:{white:[.569224354,.987804878],teal:[.567556297,.958841463],purple:[.5,.987804878]}},
  }),
};
for (const r of Object.values(ROUTE_GEOMETRY)) if (!r.patrolFoe) r.patrolFoe = PATROL_FROM_CHECKPOINT.map(i => r.foes[i]);

/** Does this route use the full-picture trail system (true) or the old vertical corridor (false)? */
export const isWildernessRoute = routeId => !!ROUTE_GEOMETRY[routeId]?.enabled;
export const routeRow = routeId => ROUTE_GEOMETRY[routeId] || null;
/** The boss-cave description of a route, or null (only Zone 1-2 has one). */
export const routeBossCave = routeId => (isWildernessRoute(routeId) ? ROUTE_GEOMETRY[routeId].bossCave : null);

/** Dev / test hook: switch a route on at run time. */
export function enableRoute(routeId) { ROUTE_GEOMETRY[routeId].enabled = true; }
export function disableRoute(routeId) { if (routeId === 'th:asia') throw new Error('reference route'); ROUTE_GEOMETRY[routeId].enabled = false; }

/** Post-invasion captain refuge; separate from the ruler's story encounter. */
export const routeChallengeCamp = routeId => routeRow(routeId)?.challengeCamp ?? null;
export const challengeCampForZone = zone => Object.values(ROUTE_GEOMETRY).find(r=>r.enabled&&r.id.startsWith(zone+':'))?.challengeCamp??null;
export const routeCaptainCave = routeId => isWildernessRoute(routeId)?routeRow(routeId)?.captainCave:null;
export const captainCaveForZone = zone => Object.values(ROUTE_GEOMETRY).find(r=>r.enabled&&r.captainCave?.zone===zone)?.captainCave||null;
