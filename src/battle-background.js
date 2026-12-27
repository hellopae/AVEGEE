import {themeBackground} from './theme-assets.js';
import {COL_EVENTS} from './z4b-colosseum.js';
import {routeChallengeCamp} from './route-geometry.js';
export const COLOSSEUM_BACKGROUND = 'img/z4-events/cut-col-gate.webp';
export const BATTLE_BIOMES=Object.freeze(['volcano','ice','forest']);
export function battleBiomeFor(zone,battle,position={}) {
  if(zone!=='th')return null;
  if(BATTLE_BIOMES.includes(battle?.sceneBiome))return battle.sceneBiome;
  if(battle?.dungeonToken||battle?.kind?.startsWith('frontier'))return 'forest';
  if(battle?.kind!=='mob')return null;
  if(position.x<1250)return 'volcano';
  if(position.x>3000&&position.y<1100)return 'ice';
  if(position.x>2650&&position.y>1450)return 'forest';
  return null;
}
// Checkpoints, chases and patrols all start their token with the two route endpoints.
// Older camp battles may have only the original platform URL to identify the road.
const legacyCamps = new Map([
  ['img/frontier-route/zone2-3-v5/arena-battle.webp','asia:west'],
  ['img/frontier-route/zone3-4-v3/arena-battle.webp','west:cyberhell'],
]);
function routePicture(battle,activeRoute,combat) {
  const legacy = legacyCamps.get(battle?.worldBackground);
  if (!battle?.dungeonToken && !battle?.challenge && !legacy) return null;
  if (battle.borderCourt || battle.sceneBiome==='cave' || battle.kind?.startsWith('frontier') || battle.kind==='practice' || battle.sceneBiome==='water-cave' ||
      (battle.kind==='zoneEvent' && COL_EVENTS.some(e=>e.k===battle.eventKey))) return null;
  const tokenRoute = typeof battle.dungeonToken==='string' && battle.dungeonToken.split(':',2).join(':');
  const route = activeRoute || tokenRoute || legacy;
  if (!route) return null;
  // The 1–2 reward screen keeps its overhead route map.
  if (combat && (route==='th:asia' || route==='asia:th')) return 'img/frontier-route/battle-border-v1.webp';
  const [from,to] = route.split(':');
  return (routeChallengeCamp(route) || routeChallengeCamp(`${to}:${from}`))?.battleBackground || null;
}
export function routeBattleBackground(battle,activeRoute) {
  return routePicture(battle,activeRoute,false);
}
export function battleBackground(zone,battle,position,activeRoute) {
  if(battle?.kind==='practice')return 'img/minigames/yard-'+zone+'.webp';
  const road = routePicture(battle,activeRoute,true);
  if (road) return road;
  if ((battle?.kind === 'practice' || battle?.challenge) && battle.worldBackground) return battle.worldBackground;
  if (battle?.kind === 'zoneEvent' && COL_EVENTS.some(e => e.k === battle.eventKey)) return COLOSSEUM_BACKGROUND;
  if (battle?.sceneBiome === 'water-cave') return 'img/z1-events/bg-cave-asia.webp';
  const atBorder = battle?.borderCourt || battle?.kind?.startsWith('frontier');   // FB13-EV3: the breach / gate fights of every zone
  if(zone==='th' && battle?.sceneBiome==='cave') return 'img/frontier-route/battle-cave-v1.webp';
  if (atBorder && ['th','asia','west','cyberhell'].includes(zone))
    return `img/frontier-route/battle-gate-${zone}-v1.webp`;
  if(zone==='th' && (battle?.sceneBiome==='border' || battle?.dungeonToken))
    return 'img/frontier-route/battle-border-v1.webp';
  const biome=battleBiomeFor(zone,battle,position);
  return biome?`img/map-zone1/battle-${biome}-v1.webp`:
    themeBackground(zone,atBorder?'frontier':'arena');
}
