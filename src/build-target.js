// Electron packaging stamps the staged copy. A demo package cannot opt out via URL.
const PACKAGED_TARGET = 'full';
export const BUILD_TARGET = PACKAGED_TARGET === 'demo' ||
  new URLSearchParams(globalThis.location?.search).get('demo') === '1' ? 'demo' : 'full';
export const isDemo = BUILD_TARGET === 'demo';

export const zoneAllowed = zone => !isDemo || zone === 'th';
export const stationAllowed = key => !isDemo || key === 'krata';
export const roomAllowed = (key, recovery) => stationAllowed(key) || (key === 'tea' && recovery);
export const frontierAllowed = g => !isDemo || g.breachPending()?.key === 'frontierBreach';
