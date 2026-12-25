import { townFor } from './route-blockout/town-floor.js';
import { pathWalkPose } from './escort.js';
import { MERCHANT } from './data.js';
import { Z3_ARRIVE } from './z3c-arrival.js';
export const WEST_RESCUE = { x:380, y:460 };
export function westRescuePending(g) {
  return g.zone === 'west' && ['pending','active'].includes(g.zoneEventStatus('westHypnotized'));
}
export function westRescueActors(g) {
  if (!westRescuePending(g)) return [];
  const pads=townFor(g.zone)?.rescue;
  const actors=[
    { id:'rescue:taan', art:'crew-taan', x:310, y:460 },
    { id:'rescue:merchant', art:MERCHANT.img, x:230, y:500 },
    ...[[375,380], [460,450], [440,555]].map(([x,y], i) => ({
      id:`rescue:spirit:${i + 1}`, art:Z3_ARRIVE.spiritSprites[i], x, y,
    })),
  ];
  if(pads)actors.forEach((a,i)=>{[a.x,a.y]=pads[i];});
  return actors;
}
export function westSpiritsFrozen(g) {
  return g.zone === 'west' && ['pending','active'].includes(g.zoneEventStatus('westVampireBreach'));
}
export const WEST_DEVA_RUN_MS = 2600;
export const WEST_DEVA_EXIT_MS = 1800;
export function westDevaPosition(visit) {
  const p = Math.min(1, (visit.elapsed || 0) / (visit.arrived ? WEST_DEVA_EXIT_MS : WEST_DEVA_RUN_MS));
  const route=townFor('west')?.devaRoute;
  if(route)return pathWalkPose(visit.arrived?route.exit:route.arrival,p);
  return pathWalkPose(visit.arrived ? [[870,480],[1160,400]] : [[870,850],[870,480]], p);
}
