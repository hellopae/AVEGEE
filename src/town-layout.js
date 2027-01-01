// Zone 1 (Suvarnabhumi) layout on the painted terrain img/map-zone1/v2 (3840x2560 world units,
// 1.28 painted px per unit). Everything below was placed from the owner's drawing
// (k1-placement-Kittanate.jpg, 2500x1667 -> world = x * 1.536).
// Ground is painted; here live only invisible rules: what can be walked on (mask), where each
// building / house / decoration stands (foot point), and the anchors used by the game.
import { TOWN_WALK_CELL, TOWN_WALK_COLS, TOWN_WALK_ROWS } from './town-walkmask.js?v=k1d-n1';
import { TOWN_OWNER_WALK_RUNS } from './town-owner-walkmask.js';
// M2: walk masks the owner draws for zones 2-4 (null until drawn = the zone uses Zone 1's mask). Generated files, see town-zone layout below.
import { TOWN_OWNER_WALK_RUNS as ASIA_WALK_RUNS } from './town-owner-walkmask-asia.js';
import { TOWN_OWNER_WALK_RUNS as WEST_WALK_RUNS } from './town-owner-walkmask-west.js';
import { TOWN_OWNER_WALK_RUNS as CYBERHELL_WALK_RUNS } from './town-owner-walkmask-cyberhell.js';
import { ASIA_TREE_POINTS } from './town-asia-trees.js';
import { ASIA_N3_STATIONS, ASIA_N3_HOUSES, ASIA_N3_TREES, ASIA_N3_REPLACED_OLD, ASIA_FB11_GONE, ASIA_FB11_MOVED } from './town-asia-n3.js';
import { CYBERHELL_LAYOUT } from './town-cyberhell-layout.js';
import { daisBlocks, daisFloorAt } from './town-dais-geometry.js';
import { bridgeSurface } from './town-bridge-rails.js';
import { WEST_TREE_POINTS } from './town-west-trees.js';
import { G1_HOUSES, G1_STATION_K, G1_TREES, G1_TREE_MOVES, G1_TREE_REMOVED, G1_ROCKS } from './town-zone1-g1.js';
import {townFor} from './route-blockout/town-floor.js';
import {fixedBases,touchesBase} from './route-blockout/town-bases.js';
export const TOWN_MAP_VERSION = 3;
export const TOWN_SIZE = { w:3840, h:2560 };
// First water row of the soul river on the painting (y 1740..1990); used for invader spawn height.
export let TOWN_RIVER_Y = 1740;
// Invaders land on the north bank, just above the water. These are open stretches of ground at y = TOWN_RIVER_Y-50.
export const TOWN_SHORE_SPANS = [[520,720],[1620,1820],[2060,2250]];
export const TOWN_PLAZA = [1860,1090];
// Foot (x,by) is the bottom-centre of the painted building; (x,y) is the door / working point
// in front of it. mapScale resizes the existing sprite so its painted footprint matches the drawing.
const site = (x,by,bw,mapScale,doorDx=0,doorDy=44) => ({x:x+doorDx,y:by+doorDy,bx:x,by,bw,mapScale,
  sx:x+doorDx,sy:by-70,hit:[x-bw/2,by-bw*.9,x+bw/2,by]});
export const TOWN_STATION_SITES = {
  krata:site(470,565,258,1.32,0,12),   dab:site(465,1038,255,1.43),   ngiw:site(551,1496,286,1.46),
  tarang:site(1651,449,292,1.70,16,44), sawan:site(2536,412,237,.89), lokan:site(3534,507,267,1),
  lan:site(3232,912,283,2.26),    krajok:site(3482,1499,255,.86),
  tea:site(1527,1398,215,.86,0,14),    sala:site(2252,1382,209,.68,-8,36),
};
// The judgement dais is a separate painted sprite drawn by scene.js; (x,y) is its foot centre.
export const TOWN_DAIS = { x:1862, y:1057, w:307 };
export const TOWN_SPOTS = {
  plaza:{x:1862,y:1090}, bench:{x:1862,y:1078}, throne:{x:1862,y:917},
  bossPier:{x:2240,y:1680}, ferry:{from:[2225,1780],to:[2640,1780]},
  // FB3-T5 (owner EV11 / EV20): where Khun Phaen and the elder brother stand while they wait - ON the dais floor, left of the throne (Nira is on the right, 1938,950)
  daisFoe:{x:1800,y:950},
};
// L1: Nira stands ON the judgement dais (the old spot was hidden behind a banyan). The platform floor is
// x 1760-1965 / y 905-980 (measured on town-judgment-th-v2); the throne seat is at (1862,917), the stairs at
// x 1822-1898 and the soul queue starts at y 1100, so she strolls only inside TOWN_NIRA_STAGE (right of the throne).
export const TOWN_NIRA_STAGE = [1914,934,1962,968];
// Zone 1 only: crew who stroll inside a rectangle instead of a radius around home.
// FB-UI 2 (owner 10 Nov): an idle Taan waits on the plaza in front of the judgement dais - the middle of the map, so a new build
// never sends him far. He strolls only inside this rectangle (the open strip beside the dais's left corner: outside the banyan canopies, clear of the soul queue at x~1856).
export const TOWN_TAAN_STAGE = [1650,1040,1668,1054];
export const TOWN_CREW_STAGE = { nira:TOWN_NIRA_STAGE, taan:TOWN_TAAN_STAGE };
export const TOWN_CREW = {
  // T3/1 (owner 18 Nov, G6): every reaper waits by his own building - Dam beside the canteen, Kan beside the mirror tower (was beside the registry hall), Plerng by the kettle hall,
  // Boon by the heaven gate; Nira and Taan on the plaza in front of the judgement dais.  Points measured on the walk mask of each zone (reachable from the plaza).
  nira:[1938,950], taan:[1662,1052], dam:[1613,698],
  plerng:[542,640], kan:[3542,1583], boon:[2460,470],
};
export const TOWN_GUARD_POST = [1720,2190];
export const TOWN_CHALLENGE = [2100,2195];
export const TOWN_MERCHANT = {x:1700,y:1640};
export const TOWN_FRONTIER = {...site(1917,2510,292,1.82,0,-310),reach:105,
  sy:2330,hit:[1771,2230,2063,2510]};
// Souls wait in a line down the central road and bridge, nearest the dais first.
export const TOWN_QUEUE = [[1856,1100],[1856,1190],[1856,1260],[1860,1330],
  [1880,1400],[1910,1470],[1924,1540]];
export const TOWN_ENTRY = {gate:[1917,2200],nira:[1870,2200],
  goal:[1922,1078],niraGoal:[1938,950]};

// ---- walkable ground: plazas, roads, stairs, bridges and the dock (traced from the painting) ----
const mask = new Uint8Array(TOWN_WALK_COLS*TOWN_WALK_ROWS);
const fillMask = runs => {
  mask.fill(0);
  let i=0,on=0;
  for(const run of runs){ if(on)mask.fill(1,i,i+run); i+=run; on^=1; }
};
fillMask(TOWN_OWNER_WALK_RUNS);
// Zone-1 hand patches (stairs, lava road, cauldron court) were added on top of the owner's mask. A zone whose mask the
// owner drew from the full overlay (which already contains them) switches them off: townZoneLayout({patches:false}).
let usePatches = true, ownerFloorOnly = false;
export const TOWN_WALK_MASK = { cell:TOWN_WALK_CELL, cols:TOWN_WALK_COLS, rows:TOWN_WALK_ROWS, data:mask };
// Upper bridge-to-city flight, painted in the v5 r1-c2 terrain tile.
export const TOWN_UPPER_BRIDGE_STAIRS = [[1050,675],[1130,743],[1485,505],[1420,455]];
export const TOWN_UPPER_BRIDGE_LANDING = [[1380,480],[1510,490],[1510,550],[1380,550]];
// Keep the painted west-city stair flight and its landing open. The lower east-bank landing
// is separate; an earlier broad patch incorrectly connected it across the lava.
export const TOWN_LAVA_STAIRS = [[1018,954],[1095,950],[1500,995],[1505,1072],[1434,1092],[1120,1142],[1044,1115],[1004,1018]];
export const TOWN_LAVA_STAIR_LANDING = [[1018,954],[1095,955],[1156,1010],[1112,1095],[1042,1082],[1004,1018]];
// MAP-REVIEW (1-2): the old west-to-east patch crossed the lava waterfall below the bridge.
// Only open the cobbled landing on the east bank; the bridge/stair route above remains the crossing.
export const TOWN_LAVA_LOWER_ROAD = [[1320,1175],[1432,1160],[1480,1218],[1380,1230],[1320,1200]];
// P5: the cobbled east half of the cauldron (krata) courtyard.  The owner-reference mask (town-owner-walkmask.js) paints it
// blocked as one big lobe between the cauldron's own footprint and the torch ring, so Yama stopped dead at the torch line and the
// east bridge could not be entered from the plaza (owner image 10, 22 Oct).  The painting shows plain open pavement there.
// Only the pavement is opened: the west edge stays 12 units clear of the cauldron's masked footprint (x <= 570), the cauldron
// body itself is still solid through the station blocks, and torch/prop colliders still apply.
export const TOWN_CAULDRON_COURT = [[582,412],[686,412],[696,444],[696,492],[712,502],[712,596],[516,596],[516,560],[582,556]];
const PATCH_POLYS=[TOWN_UPPER_BRIDGE_STAIRS,TOWN_UPPER_BRIDGE_LANDING,TOWN_LAVA_STAIRS,TOWN_LAVA_STAIR_LANDING,TOWN_LAVA_LOWER_ROAD,TOWN_CAULDRON_COURT]
  .map(points=>({points,x1:Math.min(...points.map(p=>p[0])),y1:Math.min(...points.map(p=>p[1])),x2:Math.max(...points.map(p=>p[0])),y2:Math.max(...points.map(p=>p[1]))}));
// Rebuilt by applyTownZoneLayout when a zone moves a station / spot (the array itself is never replaced).
const interactionPads=[...Object.values(TOWN_STATION_SITES),...Object.values(TOWN_SPOTS)].filter(s=>typeof s.x==='number');
/** FB3-MP4 (owner map5, drawn on the Zone 1 town): the red bush / rock slope right of the lava bridge and the rock ledge under the stairs looked like ground but are not.
 *  Polygons traced from the owner's cyan lines (the screenshot was matched to the game view: 2.1 px per world unit, Yama at 1147,969). Zone 1 only; a bridge deck is still decided by its own strip first. */
export const TOWN_OWNER_BLOCKS = Object.freeze({
  th:Object.freeze([
    Object.freeze([[1008,903],[1426,903],[1426,950],[1385,972],[1353,990],[1300,1008],[1278,1025],[1250,1033],[1210,1032],[1162,1023],[1120,1012],[1096,1006],[1088,998],[1094,982],[1083,975],[1049,970],[1008,943]]),
    Object.freeze([[1376,1031],[1337,1042],[1304,1057],[1290,1070],[1295,1087],[1309,1101],[1328,1112],[1356,1122],[1386,1130],[1386,1031]]),   // the ledge under the stairs - kept clear of the stair lane (tests/town-navigation lower bridge stairs)
  ]),
});
const OWNER_BLOCK_BOX = Object.fromEntries(Object.entries(TOWN_OWNER_BLOCKS).map(([z,list])=>[z,list.map(poly=>({poly,x1:Math.min(...poly.map(p=>p[0])),x2:Math.max(...poly.map(p=>p[0])),y1:Math.min(...poly.map(p=>p[1])),y2:Math.max(...poly.map(p=>p[1]))}))]));
export const townOwnerBlocked = (x,y,zone=appliedZone) => !!OWNER_BLOCK_BOX[zone]?.some(b=>x>=b.x1&&x<=b.x2&&y>=b.y1&&y<=b.y2&&townInPolygon(x,y,b.poly));
const floorAt = (x,y,preview) => {
  if(!(x>=0&&y>=0&&x<TOWN_SIZE.w&&y<TOWN_SIZE.h))return false;
  if(preview&&projection?.covers(x,y)){
    // The projected spans include both curbs. A legacy deck override
    // would reopen the ice posts, or even an owner exclusion.
    if(townOwnerBlocked(x,y))return false;
    if(Math.abs(x-TOWN_DAIS.x)<=TOWN_DAIS.w/2&&y<=TOWN_DAIS.y&&y>=TOWN_DAIS.y-TOWN_DAIS.w*2/3){
      if(daisBlocks(x,y,appliedZone,TOWN_DAIS))return false;
      if(daisFloorAt(x,y,appliedZone,TOWN_DAIS))return true;
    }
    return projection.paved(x,y);
  }
  { const deck=bridgeSurface(appliedZone,x,y); if(deck>=0)return deck===1; }
  if(townOwnerBlocked(x,y))return false;   // F13: a bridge is a narrow deck strip; rails / beams are not floor (town-bridge-rails.js)
  if(daisBlocks(x,y,appliedZone,TOWN_DAIS))return false;
  if(daisFloorAt(x,y,appliedZone,TOWN_DAIS))return true;
  // An owner-complete floor must never be reopened by legacy door/UI pads.
  if(ownerFloorOnly)return mask[((y/TOWN_WALK_CELL)|0)*TOWN_WALK_COLS+((x/TOWN_WALK_CELL)|0)]===1;
  // Keep feet on the pier top; edge tolerance must never open its front face or water.
  if(x>=2150&&x<2350&&y>=1700&&y<1860
    &&(x<2188||x>2292||y>1796))return false;
  // Screenshot overlays and the red building footprints cover some interaction
  // anchors. Keep only their small door pads; prop collision remains authoritative.
  // The shop speech/button banner obscures a strip of the paved merchant court
  // in the reference screenshot; it is UI, not a terrain barrier.
  if(x>=1620&&x<=1730&&y>=1508&&y<=1560)return true;
  if(interactionPads.some(s=>(x-s.x)**2+(y-s.y)**2<48**2))return true;
  // LOAD-01b: a point outside a polygon's bounding box can be neither inside nor on its edge, so skip the exact test there.
  if(usePatches&&PATCH_POLYS.some(q=>x>=q.x1&&x<=q.x2&&y>=q.y1&&y<=q.y2&&townInPolygon(x,y,q.points)))return true;
  return mask[((y/TOWN_WALK_CELL)|0)*TOWN_WALK_COLS+((x/TOWN_WALK_CELL)|0)]===1;
};
export const townFloorAt=(x,y)=>floorAt(x,y,true);
// The legacy shadow clip belongs to the artwork. Navigation changes must
// not brighten or darken the paving and cliff faces around tree roots.
export const townPaintFloorAt=(x,y)=>floorAt(x,y,false);
// Landmarks that must stay connected to the plaza (stairs, bridges, dock); checked by tests.
export const TOWN_STAIRS = [
  {key:'upper-bridge-stairs',point:[1280,600]}, {key:'lava-east-stairs',point:[1270,1050]}, {key:'krata-descent',point:[516,670]}, {key:'krata-lower',point:[480,800]},
  {key:'dab-descent',point:[524,1172]}, {key:'ngiw-descent',point:[596,1280]}, {key:'ngiw-mid',point:[610,1570]},
  {key:'tarang',point:[1744,560]}, {key:'civic-north',point:[1854,770]}, {key:'civic-south',point:[1854,1160]},
  {key:'west-terrace',point:[1656,1484]}, {key:'east-terrace',point:[2212,1484]},
  {key:'bridge-north',point:[1920,1544]}, {key:'bridge-south',point:[1920,1944]}, {key:'gate',point:[1920,2364]},
  {key:'dock',point:[2224,1724]}, {key:'sawan',point:[2500,616]}, {key:'heaven-link',point:[2252,834]},
  {key:'ice-quarry',point:[3516,650]}, {key:'quarry-lower',point:[3090,1050]}, {key:'forest',point:[3320,1250]},
];

// ---- houses: small dark houses placed by the owner. Foot-centre, drawn width, sprite and facing ----
const HOUSE_RATIO = {'front-one':1122/1402,'right-one':1094/1438,'left-two':1518/1036,'right-two':1518/1036};
const house = (key,x,y,w,flip=false) => ({key,x,y,w,flip,h:w*HOUSE_RATIO[key]});
// Index 3 is the CANTEEN SLOT (no house is drawn there; data.js builds the canteen on it).
// Q4-8 (owner arrows 31 Oct, same spot in every zone): the canteen moved from beside the dais to where the house at (1551,655) stood
// (upper-left, just under the Tarang plaza; (1572,646) is the nearest spot whose door is owner floor in all three masks), and that house is gone. The slot keeps index 3 so the code that skips it is unchanged.
export const TOWN_HOUSE_SITES = [
  house('left-two',1945,699,119), house('front-one',2118,766,129), house('front-one',1546,1073,129),
  house('front-one',1572,646,118),
  house('right-one',2239,1014,147,true),
  house('front-one',2010,1294,138), house('right-two',1551,1661,120,true), house('right-two',2283,1588,114,true),
  house('front-one',639,751,142),  house('right-one',710,1204,149),
];
// Only the ground floor of a house is solid; the roof can be walked behind and is faded by scenery.
const houseRect = h=>{
  // N3: a house that carries `vis` = [left,right,bottom] (fractions of its sprite canvas, measured from the art's alpha) blocks only the painted building,
  // not the empty canvas beside / under it (right-one / right-two are 60 % of their canvas).  Mirrored houses flip the fractions.
  if(h.vis){
    const [a,b,bot]=h.flip?[1-h.vis[1],1-h.vis[0],h.vis[2]]:h.vis,left=h.x-h.w/2+a*h.w,right=h.x-h.w/2+b*h.w,floor=h.y-h.h*(1-bot),band=Math.min(46,h.h*(bot-.0)*.34);
    return [left+(right-left)*.06,floor-band,right-(right-left)*.06,floor];
  }
  const band=Math.min(46,h.h*.34);
  return [h.x-h.w/2+h.w*.06,h.y-band,h.x+h.w/2-h.w*.06,h.y];
};
export const TOWN_HOUSES = TOWN_HOUSE_SITES.filter((_,i)=>i!==3).map(houseRect);

// ---- decorations (the owner's marks): each owns one foot point, art width and a small ground root ----
// kind: tree | rock | palm | lamp | torch. biome picks the baked tint (lava = red leaves, ice = snow).
// key: art to resolve (tree and rock use existing sprites; palm, lamp and torch have key null: placeholders
// drawn in code until the real drawings arrive - see the Toby K1d report for the asset specs).
// h is only needed for placeholders drawn in code (no sprite yet); sprites derive their height from the art.
const deco = (id,kind,x,y,w,biome,rx,ry,key,h) => ({id,kind,x,y,w,rx,ry,biome,h,
  key:key===undefined?(kind==='tree'?'town-tree-th':kind==='rock'?'town-prop-rock':null):key});
const trees = (list,tag)=>list.map(([x,y,w,biome],i)=>deco(`${tag}-${i}`,'tree',x,y,w,biome,16,11));
export const TOWN_PROP_SITES = [
  // green / orange trees (owner: green marks)
  ...trees([
    // The tree that used to stand at 1436,691 is intentionally omitted.  Its canopy sat over
    // the newly painted upper-west stair and made the shortest route appear to cut through the
    // trunk.  Map-Zone1-3 keeps this whole landing clear so movement follows the stone flight.
    [1738,835,156,'city'],[2060,743,136,'city'],
    [1757,1133,159,'city'],[1962,1137,159,'city'],[2185,977,136,'city'],[2945,1146,202,'city'],
    [1413,1457,175,'city'],[1818,1478,161,'city'],[2016,1478,161,'city'],[2314,1453,161,'city'],
    [2346,1678,159,'city'],[3231,1453,198,'city'],[3567,1632,200,'city'],
    // The upper bridge landing is a route, not a grove.  Four old trees here made Yama walk
    // through trunks and could close the corridor entirely once their root colliders loaded.
    [1805,493,106,'city'],[1837,499,106,'city'],[1939,470,115,'city'],
  ],'tree'),
  // red leaves beside the lava (owner: red marks)
  ...trees([
    [298,950,144,'lava'],[355,1096,150,'lava'],[693,879,156,'lava'],[674,1102,161,'lava'],
    [749,1336,156,'lava'],[365,1498,152,'lava'],[388,1557,152,'lava'],[803,1534,144,'lava'],
  ],'lava-tree'),
  // snow trees by the ice gate (owner: white marks)
  ...trees([[3375,545,131,'ice'],[3677,586,140,'ice']],'snow-tree'),
  // palm and banyan flanking the great stair to the river (owner: pasted pictures)
  // FB2-1: the palm was lit brighter than every other tree; it is now the same banyan sprite as its twin on the other side
  deco('banyan-west','tree',1780,1663,167,'city',16,11),
  deco('banyan','tree',2068,1663,167,'city',16,11),
  // rocks beside the quarry
  ...[[3014,868,77],[3496,887,119],[3312,981,79],[3241,996,52]].map(([x,y,w],i)=>deco(`rock-${i}`,'rock',x,y,w,'ice',w*.34,w*.14)),
  // Additional fire pillars flank the civic stairs, river approach and entry plaza.
  ...[[1710,1080],[2100,1080],[1788,1405],[2050,1405],[1790,1560],[2050,1560],
      [1770,2080],[2070,2080],[1770,2250],[2070,2250]]
    .map(([x,y],i)=>deco(`hell-pillar-${i}`,'torch',x,y,34,'lava',7,5,null,112)),
  // gold lanterns around the heaven gate (owner: yellow marks)
  ...[[2356,397],[2398,349],[2388,474],[2429,509],[2490,497],[2605,522],[2678,518],[2726,490],[2723,409],[2675,365]]
    .map(([x,y],i)=>deco(`lamp-${i}`,'lamp',x,y,34,'heaven',7,5,null,74)),
  // torches around the cauldron courtyard (owner: red marks)
  ...[[470,359],[557,378],[305,403],[261,455],[300,518],[349,566],[417,599],[492,614],[605,422],[662,436],[712,484],[733,541],[599,618],[664,599]]
    .map(([x,y],i)=>deco(`torch-${i}`,'torch',x,y,34,'lava',7,5,null,70)),
];
// `block` replaces only the blocking oval: the picture, its shadow, depth and fading stay on the prop's own x/y.
const propCollider = p=>{
  const {x,y,rx,ry}=p.block||p;
  return {id:p.id,x,y,rx,ry,bounds:[x-rx,y-ry,x+rx,y+ry]};
};
export const TOWN_PROP_COLLIDERS = TOWN_PROP_SITES.map(propCollider);
export function townPropBlocks(x,y) {
  return TOWN_PROP_COLLIDERS.some(p=>x>=p.bounds[0]&&x<=p.bounds[2]
    &&y>=p.bounds[1]&&y<=p.bounds[3]&&((x-p.x)/p.rx)**2+((y-p.y)/p.ry)**2<=1);
}
export const townInRect = (x,y,[x1,y1,x2,y2])=>x>=x1&&x<=x2&&y>=y1&&y<=y2;
export function townInPolygon(x,y,points) {
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++) {
    const [ax,ay]=points[i],[bx,by]=points[j];
    const cross=(x-ax)*(by-ay)-(y-ay)*(bx-ax);
    if(Math.abs(cross)<1e-8&&x>=Math.min(ax,bx)&&x<=Math.max(ax,bx)
      &&y>=Math.min(ay,by)&&y<=Math.max(ay,by))return true;
    if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
  }
  return inside;
}
// N3-MP6: the owner's walk mask has every building's silhouette left blocked, also where nothing is built yet (the empty plot was a wall).  game.syncBlocks hands in the cells of the plots
// that are still empty (or only scaffolding): they count as floor until the building stands (src/slot-open.js decides which cells).
// Broad phase only. Keep fractional line samples exact, including diagonals
// that graze a corner. Rebuild on zone/plan changes, never per path.
let slotOpen=null,centralBases=[],nearby=[];
const bucketColumns=TOWN_SIZE.w/64;
function indexBases(plans){
  nearby=[];
  function add(item,left,top,right,bottom){
    for(let row=top>>6;row<=bottom>>6;row++)for(let col=left>>6;col<=right>>6;col++)
      (nearby[row*bucketColumns+col]??=[]).push(item);
  }
  for(const p of TOWN_PROP_COLLIDERS)add(p,...p.bounds);
  if(projection?.sealedCorners)for(const plan of plans){
    for(const [l,t,r,b] of projection.sealedCorners[plan.id]??[])
      add({closed:true,l,t,r:r+1,b:b+1},l,t,r,b);
  }
  for(const b of [...centralBases,...plans])add(b,b.left-4,b.top-2,b.right+4,b.bottom+2);
}
export function setTownSlotOpen(cells,plans=[]){
  slotOpen=cells&&cells.size?cells:null;
  if(projection)indexBases(plans);
}
export const townSlotOpenAt=(x,y)=>!!slotOpen&&slotOpen.has(((y/TOWN_WALK_CELL)|0)*TOWN_WALK_COLS+((x/TOWN_WALK_CELL)|0));
export function townContains(x,y) {
  if(!Number.isFinite(x)||!Number.isFinite(y))return false;
  // The projected paving includes vacant plots. Never let a coarse open
  // slot cell override an owner exclusion, a cliff or a structural base.
  if(projection?.covers(x,y)){
    if(!townFloorAt(x,y))return false;
    const list=nearby[(y>>6)*bucketColumns+(x>>6)];
    if(list)for(const b of list){
      if(b.closed){
        if(x>=b.l&&x<b.r&&y>=b.t&&y<b.b)return false;
      }else if(b.polygon?touchesBase(b,x,y):((x-b.x)/b.rx)**2+((y-b.y)/b.ry)**2<=1)return false;
    }
    return true;
  }
  if(!townFloorAt(x,y)&&!townSlotOpenAt(x,y))return false;
  return !TOWN_HOUSES.some(r=>townInRect(x,y,r))&&!townPropBlocks(x,y);
}

// ================= M2: layout per zone =================
// Zones 2-4 use Zone 1's whole city (same roads, stations, dais, houses, props). A zone's entry below only lists what
// differs; `null` / missing = inherit Zone 1.  Everything is applied IN PLACE into the shared objects above (same pattern as
// syncSceneZone in data.js), so the ~12 modules that import TOWN_* never have to change.
//   walkRuns : run-length mask (see town-owner-walkmask-<zone>.js, written by scripts/extract-town-owner-mask.py --zone)
//   patches  : false = leave out Zone 1's hand-made walkable polygons (the zone's own mask already contains the stairs)
//   stations : { key: {x,y,bx,by,bw,mapScale,sx,sy,hit} }   patch per station site
//   spots    : { key: {...} }                                 patch per spot (bench, throne, bossPier, ...)
//   dais     : { x, y, w }
//   houses   : [{key,x,y,w,flip}, ...]                        replaces the whole house list
//   props    : [...]                                          replaces the whole decoration list (same shape as TOWN_PROP_SITES)
// Preserve all non-tree decorations (including the 34 lamps/torches) at Zone 1 feet.
const ASIA_TREE_KEYS = {green:'town-tree-th', red:'town-tree-red-th', white:'town-tree-snow-th', teal:'town-tree-willow'};
const ASIA_TREE_FALLBACK = {white:'town-tree-snow-th', teal:'town-tree-th'};
const ASIA_PROPS = [
  ...TOWN_PROP_SITES.filter(p=>p.kind!=='tree'&&p.kind!=='palm'),
  ...ASIA_TREE_POINTS.map((p,i)=>({
    ...deco(`asia-tree-${i}`, 'tree', p.x*TOWN_SIZE.w, p.y*TOWN_SIZE.h,
      160*(p.big?1.4:1), 'city', 16, 11, ASIA_TREE_KEYS[p.kind]),
    treeKind:p.kind, big:!!p.big, on_walk:p.on_walk, fallbackKey:ASIA_TREE_FALLBACK[p.kind],
  })).filter((_,i)=>!ASIA_N3_REPLACED_OLD.includes(i)),
  // N3: the trees the owner drew on his 9 screen photos (town-asia-n3.js); same sprites as the rest of the zone, depth by foot like every tree.
  ...ASIA_N3_TREES.map((p,i)=>({
    ...deco(`asia-n3-tree-${i}`, 'tree', p.x, p.y, 160, 'city', 16, 11, ASIA_TREE_KEYS[p.kind]),
    treeKind:p.kind, big:false, on_walk:true, fallbackKey:ASIA_TREE_FALLBACK[p.kind],
  })),
].filter(p=>!ASIA_FB11_GONE.includes(p.id)).map(p=>ASIA_FB11_MOVED[p.id]?{...p,...ASIA_FB11_MOVED[p.id]}:p);   // FB11 MP1-MP3: picture, shadow, blocking and fading all read this list
// N3: zone 2 buildings the owner framed in blue.  Scale the Zone 1 site about its foot by k, then move the foot (door, label and hit box ride along).
const scaledSite = (key,{k,bx,by}) => {
  const s=TOWN_STATION_SITES[key],mv=(v,o,n)=>n+(v-o)*k;
  return {...s,bx,by,bw:s.bw*k,mapScale:s.mapScale*k,x:mv(s.x,s.bx,bx),y:mv(s.y,s.by,by),sx:mv(s.sx,s.bx,bx),sy:mv(s.sy,s.by,by),
    hit:[mv(s.hit[0],s.bx,bx),mv(s.hit[1],s.by,by),mv(s.hit[2],s.bx,bx),mv(s.hit[3],s.by,by)].map(v=>Math.round(v*10)/10)};
};
// vis = alpha box of the sprite (img/town-district/house-*-asia-v3.webp): [left, right, bottom] as fractions of the canvas.
const HOUSE_VIS = {'front-one':[.0036,1,1,.328],'right-one':[.0063,.6022,.9854,.4132],'left-two':[.003,.997,.998,.283],'right-two':[.0029,.5946,.9888,.3821]};   // [left, right, bottom, top]; houseRect reads the first three
const ASIA_HOUSES = TOWN_HOUSE_SITES.map((h,i)=>{
  const n=ASIA_N3_HOUSES[i];return n&&i!==3?{...h,flip:i===7?!h.flip:h.flip,x:n.x,y:n.y,w:n.w,h:n.w*HOUSE_RATIO[h.key],vis:HOUSE_VIS[h.key]}:n?{...h,x:n.x,y:n.y,w:n.w,h:n.w*HOUSE_RATIO[h.key],doorDx:24,doorDy:5}:{...h};   // canteen (index 3): its door sits 5 below the foot - the old +38 fell off the plaza once the building came down to the owner's frame (N3)
});
const ASIA_STATIONS = Object.fromEntries(Object.entries(ASIA_N3_STATIONS).map(([key,v])=>[key,scaledSite(key,v)]));
const WEST_PROPS = [
  ...TOWN_PROP_SITES.filter(p=>p.kind!=='tree'&&p.kind!=='palm'),
  ...WEST_TREE_POINTS.map((p,i)=>({
    ...deco(`west-tree-${i}`, 'tree', p.x*TOWN_SIZE.w, p.y*TOWN_SIZE.h,
      160, 'city', 16, 11, p.key),
    treeKind:p.kind, species:p.species, ownerFoot:true,
  })),
];
// G1 (owner 18-19 Nov): zone 1 only.  Zones 2-4 restore BASE (the layout above), so nothing here reaches them.
const G1_HOUSE_SITES = TOWN_HOUSE_SITES.map((h,i)=>{
  const g=G1_HOUSES[i];if(!g)return {...h};
  const w=Math.round(h.w*(g.k??1)*10)/10;
  return {...h,w,flip:g.flip===undefined?h.flip:g.flip,h:w*HOUSE_RATIO[h.key]};
});
const G1_PROP_SITES = [
  ...TOWN_PROP_SITES.filter(p=>!G1_TREE_REMOVED.includes(p.id)).map(p=>{
    const m=G1_TREE_MOVES[p.id];return m?{...p,x:m[0],y:m[1],w:m[2]}:{...p};
  }),
  // biome 'heaven' = the owner's yellow trees (gold tree near the heaven gate): there is no gold tree art yet, so they draw the green banyan until Codex draws one
  // (spec in the G1 report; then map biome 'heaven' to the new file in townPropArtKey)
  ...G1_TREES.map(([id,x,y,w,biome])=>deco(id,'tree',x,y,w,biome,16,11)),
  ...G1_ROCKS.map(([x,y,w],i)=>deco(`g1-rock-${i}`,'rock',x,y,w,'ice',w*.34,w*.14)),
];
const G1_STATIONS = {
  tea:site(1527,1398,215*G1_STATION_K.tea,.86*G1_STATION_K.tea,0,14),
  sala:site(2252,1382,209*G1_STATION_K.sala,.68*G1_STATION_K.sala,-8,36),
};
export const TOWN_ZONE_LAYOUT = {
  th:        { stations:G1_STATIONS, houses:G1_HOUSE_SITES, props:G1_PROP_SITES },
  // ART-DAIS2: front-facing repaint; throne seat ~[768,458], clear right-hand floor ~[1030..1270,520..650].
  // Keep the platform/queue fixed and fit only the ruler point and Nira's floor/home to the new painting.
  asia:      { walkRuns:ASIA_WALK_RUNS, patches:ASIA_WALK_RUNS?false:true, props:ASIA_PROPS, pathCell:8, stations:ASIA_STATIONS, houses:ASIA_HOUSES,
    spots:{throne:{x:1862,y:966}},entry:{niraGoal:[1938,968]},crew:{nira:[1938,968],dam:[1468,664]},crewStage:{nira:[1914,956,1956,982],taan:TOWN_TAAN_STAGE} },
  west:      { spots:{throne:{x:1862,y:970}}, entry:{niraGoal:[1938,974]}, crewStage:{nira:[1914,964,1950,982],taan:TOWN_TAAN_STAGE}, crew:{nira:[1938,974],boon:[2460,468],dam:[1620,708]}, walkRuns:WEST_WALK_RUNS, patches:WEST_WALK_RUNS?false:true, props:WEST_PROPS, pathCell:8, strictFloor:true, stations:{ngiw:{x:532,y:1508}} },
  cyberhell: { ...CYBERHELL_LAYOUT, walkRuns:CYBERHELL_WALK_RUNS },
};
const clone = v => structuredClone(v);
const BASE = {
  runs:TOWN_OWNER_WALK_RUNS, stations:clone(TOWN_STATION_SITES), spots:clone(TOWN_SPOTS), dais:{...TOWN_DAIS}, crew:clone(TOWN_CREW),
  merchant:clone(TOWN_MERCHANT),guard:clone(TOWN_GUARD_POST),challenge:clone(TOWN_CHALLENGE),frontier:clone(TOWN_FRONTIER),queue:clone(TOWN_QUEUE),entry:clone(TOWN_ENTRY),riverY:TOWN_RIVER_Y,crewStage:clone(TOWN_CREW_STAGE),
  houses:TOWN_HOUSE_SITES.map(h=>({...h})), props:TOWN_PROP_SITES.map(p=>({...p})),
};
const layoutListeners = new Set();
/** Call fn() after a zone layout was applied (light field, shadow field, ...). */
export const onTownLayoutChange = fn => { layoutListeners.add(fn); return () => layoutListeners.delete(fn); };
let appliedZone = 'th', projection;
export const townLayoutZone = () => appliedZone;
// Owner-painted Asia and west bridges need the full 8-unit mask resolution; other zones retain16.
export const townPathCell = () => TOWN_ZONE_LAYOUT[appliedZone]?.pathCell || 16;
export function applyTownZoneLayout(zone, table = TOWN_ZONE_LAYOUT, force = false) {
  const L = table[zone] || {};
  // Same zone again: nothing to do (syncSceneZone runs on every zone change).
  if (!force && table === TOWN_ZONE_LAYOUT && zone === appliedZone && projection===townFor(zone)) return false;
  projection=townFor(zone);
  appliedZone = zone;
  // mask + patches
  fillMask(L.walkRuns || BASE.runs);
  usePatches = L.patches !== false;
  ownerFloorOnly = L.strictFloor === true;
  // stations: back to Zone 1, then this zone's patches
  for (const k of Object.keys(TOWN_STATION_SITES)) {
    if(BASE.stations[k])Object.assign(TOWN_STATION_SITES[k], clone(BASE.stations[k]));
    else delete TOWN_STATION_SITES[k];
  }
  for (const [k, patch] of Object.entries(L.stations || {})) Object.assign(TOWN_STATION_SITES[k] ||= {}, clone(patch));
  for (const k of Object.keys(TOWN_SPOTS)) Object.assign(TOWN_SPOTS[k], clone(BASE.spots[k]));
  for (const [k, patch] of Object.entries(L.spots || {})) if (TOWN_SPOTS[k]) Object.assign(TOWN_SPOTS[k], clone(patch));
  for (const [key,patch] of Object.entries(projection?.spots||{}))Object.assign(TOWN_SPOTS[key],patch);
  Object.assign(TOWN_DAIS, BASE.dais, L.dais || {});
  for(const [target,key] of [[TOWN_MERCHANT,'merchant'],[TOWN_FRONTIER,'frontier'],[TOWN_ENTRY,'entry']]) {
    for(const field of Object.keys(target))delete target[field];
    Object.assign(target,clone(BASE[key]),clone(L[key]||{}));
  }
  for(const [target,key] of [[TOWN_GUARD_POST,'guard'],[TOWN_CHALLENGE,'challenge'],[TOWN_QUEUE,'queue']])target.splice(0,target.length,...clone(L[key]||BASE[key]));
  TOWN_RIVER_Y=L.riverY??BASE.riverY;
  for(const key of Object.keys(TOWN_CREW_STAGE))delete TOWN_CREW_STAGE[key];
  Object.assign(TOWN_CREW_STAGE,clone(L.crewStage||BASE.crewStage));
  if(projection?.crewStage)Object.assign(TOWN_CREW_STAGE,clone(projection.crewStage));
  // Zone-specific homes keep NPC feet clear of the owner mask's cliff edge.
  for (const [key,home] of Object.entries(BASE.crew)) TOWN_CREW[key].splice(0,2,...(L.crew?.[key] || home));
  if(projection&&zone==='th'){
    // Dam stood below the coping. Keep his x beside the canteen.
    TOWN_CREW.dam[1]=683;
    // Nearest integer pads reached exactly from the dais, with or without
    // the facade. Retain the old interaction pads for the painted shadows.
    for(const [key,sx,sy] of [
      ['krata',470,463],['dab',461,951],['ngiw',557,1402],['lokan',3534,428],
      ['lan',3237,809],['krajok',3479,1410],['sawan',2536,328],
    ])Object.assign(TOWN_STATION_SITES[key],{sx,sy});
    TOWN_STATION_SITES.tarang.sy=456;
    TOWN_STATION_SITES.tea.sy=1322;
    TOWN_STATION_SITES.sala.sy=1310;
  }
  // houses / props: lists keep their identity
  const houses = (L.houses || BASE.houses).map(h => ({...h, h:h.w*HOUSE_RATIO[h.key]}));
  TOWN_HOUSE_SITES.splice(0, TOWN_HOUSE_SITES.length, ...houses);
  TOWN_HOUSES.splice(0, TOWN_HOUSES.length, ...TOWN_HOUSE_SITES.filter((_,i)=>i!==3).map(houseRect));
  TOWN_PROP_SITES.splice(0, TOWN_PROP_SITES.length, ...(L.props || BASE.props).map(p => ({...p})));
  TOWN_PROP_COLLIDERS.splice(0,TOWN_PROP_COLLIDERS.length,...TOWN_PROP_SITES.map(p=>{
    // prop-rock-v1 is a square with transparent padding. Its lowest
    // opaque row is 1083/1254. Keep the image and its cast shadow fixed.
    if(projection&&zone==='th'&&p.kind==='rock')
      return propCollider({...p,y:p.y-p.w*.248,rx:p.w*.39,ry:p.w*.12});
    return propCollider(p);
  }));
  if(projection){
    centralBases=fixedBases(houses,projection);
    indexBases([]);
  }
  interactionPads.splice(0, interactionPads.length,
    ...[...Object.values(TOWN_STATION_SITES), ...Object.values(TOWN_SPOTS)].filter(s => typeof s.x === 'number'));
  if(projection&&zone==='th'){
    // The old service point is below the lip, west of the bank stair.
    const site=TOWN_STATION_SITES.ngiw;
    interactionPads[interactionPads.indexOf(site)]={...site};
    Object.assign(site,{x:561,y:1530});
  }
  if(projection?.service){
    for(const [key,pad] of Object.entries(projection.service)){
      const site=TOWN_STATION_SITES[key];
      interactionPads[interactionPads.indexOf(site)]={...site};
      Object.assign(site,pad);
    }
  }
  if(projection?.homes){
    for(const [key,home] of Object.entries(projection.homes))TOWN_CREW[key].splice(0,2,...home);
  }
  for (const fn of layoutListeners) fn(zone);
  return true;
}
// G1: zone 1 is the layout the module starts in, so its own entry is applied once here (BASE above stays the old layout for zones 2-4).
applyTownZoneLayout('th', TOWN_ZONE_LAYOUT, true);
