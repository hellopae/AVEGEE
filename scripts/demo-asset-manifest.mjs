// Run from repo root. Pass Python http.server access logs from DM2 play.py
// to refresh the compact trace, or omit them to reproduce the checked-in build.
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { zoneAssets } from '../src/asset-preload.js';
import { townStartupAssets } from '../src/town-startup.js';
import { zoneGround } from '../src/town-terrain.js';
import { zoneRooms } from '../src/zone-rooms.js';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const serialize = data => JSON.stringify(data, null, 2) + '\n';
const source = read('img/preload-catalog.json');
const tracked = new Set(execFileSync('git', ['ls-files', '-z', 'src', 'img', 'audio', 'index.html'],
  {encoding:'utf8'}).split('\0').filter(Boolean));

// The web run warms the full shared list. Do not mistake those GETs for
// gameplay. "west" on a Thai lava mask denotes a compass direction.
function demoArt(path) {
  if (path === 'img/map-zone1/v5-fx/masks/lavafall-west.webp' ||
      path === 'img/weapons/weapon-icon-base.webp') return true;
  if (/(?:^|[-/])(?:asia|west|cyberhell|cyber|zone[234]|z[234])(?:[-/.]|$)/i.test(path)) return false;
  if (/\/mob-(?:gaki|kasha|nukekubi|hitodama|skeleton|bot|bug|worm)\b/.test(path)) return false;
  if (/\/(?:dungeon-|story-ending-|zone-world-map)|lucifer-eye|clock-reset|valkyrie-spear/.test(path)) return false;
  return !/^img\/(?:yama-sword-weapons|weapons)\//.test(path);
}
const catalog = {
  shared: source.shared.filter(demoArt),
  zones: { th: source.zones.th.filter(demoArt) },
};

// Preload also expands portrait poses, prepares every room and loads the
// terrain independently of the catalog. Strip revision tags for disk paths.
const files = new Set([
  'index.html', 'img/preload-catalog.json', 'img/intro-opening-v3.mp4',
  ...zoneAssets(catalog, 'th'), ...townStartupAssets('th'), ...zoneRooms('th'),
  ...zoneGround('th').map(tile => tile.url),
].map(p => p.split('?')[0]));

// Include the shared module graph, all three BGM tracks and the alternative
// poses, moves and effects that one attack-only playthrough cannot cover.
const unusedModules = new Set([
  'src/perf-monitor.js', 'src/version-check.js', 'src/route-occlusion-data/west-cyberhell.js',
  'src/minigames/krata.js', 'src/minigames/sawan.js', 'src/yama-sword-assets.js',
]);
const fallback = [
  /^img\/head-th-(praise|scold)-cutscene-/,
  /^img\/(?:ui|fx|guide|crew-walk-vertical\/th|yama-animation-v1\/th|construction\/th)\//,
  /^img\/(?:team-combat-v1|ko-pose-v1)\/th\/(?:yama|taan|nira|guard)[.-]/,
  /^img\/(?:foe-combat-v1\/(?:mob-pret|boss-frontier-th-signal-idle)\/|boss-combat-v1\/th\/boss-frontier|ko-pose-v1\/foes\/mob-pret\.)/,
  /^img\/skills-v1\/(?:(?:th|fx)\/(?:yama|taan|nira|guard|mercySeal)-|icons\/(?:laborJudgment|mercySeal|abyssGatebreaker|gatekeeperStand|teamJudgment)\.)/,
  /^img\/z1-events\/(?:skill-yama-fire-charge|cut-guard-joins|cut-tanthasura-army)/,
  /^img\/(?:nira-rig-v1\/th\/|yama-rig-v1\/th-|worker-rig-v1\/th-|workers\/worker-th-|rooms-wide\/th-krata|tea-rest\/crew-\w+-th-)/,
  /^img\/(?:hero-yama-th-|yama-wake\/hero-yama-th-|yama-consumables\/yama-th-|yama-sword-v[34]\/hero-yama-th-)/,
  /^img\/map-zone1\/(?:v7r\/sprites\/|v7r-clouds\/|v5-fx\/)/,
];
for (const path of tracked) {
  const code = /^src\/.*\.(js|css)$/.test(path) && !unusedModules.has(path);
  const music = /^audio\/bgm-(title|zone|battle)\.mp3$/.test(path);
  const extra = /\.(webp|png)$/.test(path) && fallback.some(re => re.test(path)) && demoArt(path);
  if (code || music || extra) files.add(path);
}

const trace = 'scripts/demo-route-assets.json';
const check = process.argv.includes('--check');
const logs = process.argv.slice(2).filter(arg => arg !== '--check');
const observed = new Set();
for (const log of logs) {
  for (const [, url, status] of readFileSync(log, 'utf8').matchAll(/"GET \/(img\/[^ ]+) HTTP\/[\d.]+" (\d+)/g)) {
    const path = decodeURIComponent(url.split('?')[0]);
    if (+status >= 400) throw new Error('Failed asset request: ' + path);
    if (demoArt(path)) observed.add(path);
  }
}
if (logs.length) {
  for (const required of ['img/manifest.json', 'img/z1-events/cut-guard-joins-th.webp']) {
    if (!observed.has(required)) throw new Error('Incomplete DM2 log, missing ' + required);
  }
  for (const path of files) observed.delete(path);
}
const route = logs.length ? [...observed].sort() : read(trace);
for (const path of route) files.add(path);
for (const path of files) {
  if (!tracked.has(path) || !statSync(path).isFile() || path.startsWith('img/') && !demoArt(path))
    throw new Error('Unexpected demo file: ' + path);
}
const manifest = serialize({ target:'demo', files:[...files].sort(), catalog });
if (check) {
  if (readFileSync('demo-assets.json', 'utf8') !== manifest || serialize(route) !== readFileSync(trace, 'utf8'))
    throw new Error('Stale demo manifest or route. Regenerate with scripts/demo-asset-manifest.mjs');
} else {
  if (logs.length) writeFileSync(trace, serialize(route));
  writeFileSync('demo-assets.json', manifest);
}
console.log(files.size + ' demo files, ' + route.length + ' additional route assets');
