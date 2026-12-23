// T3/2 (owner 18 Nov, G3): where the hell merchant stands on each border route - in the yard in front of the cave (normalized route coordinates, cells of the painted floor).
// FB6-EV9b (owner 23 Dec): on border 1-2 he now waits on the road just before the turn up to Tanthasura's arena.
import { isWildernessRoute,routeRow } from './route-geometry.js';
export const ROUTE_MERCHANT = Object.freeze({
  'th:asia': Object.freeze([.551, .336]),
  'asia:west': Object.freeze([.48, .74]),        // left of the captain, who stands at [.55,.72]
});
/** the merchant's spot on a border route, or null */
export const routeMerchant = routeId => (isWildernessRoute(routeId) ? routeRow(routeId).merchantHouse?.position || ROUTE_MERCHANT[routeId] || null : null);
