// Only shipped images: never include raw art, experiments or untracked references.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { pagesFiles } from './pages-files.mjs';
const shipped = pagesFiles();
// Preserve manually curated order/groups and exclusions during an asset prune.
if (process.argv.includes('--prune-missing')) {
  const current = JSON.parse(readFileSync('img/preload-catalog.json', 'utf8'));
  current.shared = current.shared.filter(path => shipped.has(path));
  for (const zone of Object.keys(current.zones)) current.zones[zone] = current.zones[zone].filter(path => shipped.has(path));
  writeFileSync('img/preload-catalog.json', JSON.stringify(current, null, 2) + '\n');
  console.log('Pruned missing entries; preserved curated order and groups');
  process.exit(0);
}
const { regionalSpiritAliases } = await import('../src/regional-spirits.js');
const zones = ['th', 'asia', 'west', 'cyberhell'];
const previousPortraits = new Set(zones.flatMap(zone =>
  Object.values(regionalSpiritAliases(zone))
    .filter(path => path.endsWith('-v3.webp'))
    .map(path => 'img/' + path.replace('-v3.webp', '-v2.webp'))));
const catalog = { shared: [], zones: Object.fromEntries(zones.map(z => [z, []])) };
const files = execFileSync('git', ['ls-files', '-z', 'img'], { encoding:'utf8' }).split('\0');
for (const path of files) {
  // A local archive can move tracked files before the deletion is staged.
  if (!shipped.has(path)) continue;
  if (path === 'img/item-mirror.webp' || path === 'img/fx-mirror.webp') continue;
  // Cover authoring master is retained for edits; the game loads the compressed WebP.
  if (path === 'img/cover-v4-full.png') continue;
  // PX2: the sword-ring sheet of the equipped sword loads as a battle opens (src/sword-ring.js), never at startup.
  if (path.startsWith('img/fx/pixelfx/')) continue;
  // TK1: half-body talk portraits load when a talk opens (src/talk-portraits.js), never at startup.
  if (path.startsWith('img/talk/')) continue;
  // SR1/SR1b keep the original portraits and cutscenes on disk for comparison.
  if (/^img\/(?:soul-(?:boy|deva|gen|girl|lord|monk|nun|nurse|pol|recruit|star)|spirit(?:10|[1-9]))\.webp$/.test(path) ||
      previousPortraits.has(path) ||
      path === 'img/deva-intro/deva-intro-th-beggar-v2.webp' ||
      /^img\/z3-events\/(?:cut-arrive-west(?:-v2)?|cut-freeze-west)\.webp$/.test(path)) continue;
  // Only preload the corrected animation; authoring sources stay outside the catalog.
  if (path.startsWith('img/yama-sword-v1/') || path === 'img/yama-sword-v2/hero-yama-th-sword.webp') continue;
  // Fa Fuen's slash, combat and cast sheets load on demand for the equipped outfit.
  if (path.startsWith('img/yama-') && /-(fafuen|kusanagi|lokishade|lumen)\.webp$/.test(path)) continue;
  // The Canvas rig supplies normal and Fang slashes. Frame sheets remain available on demand for previews and fallbacks.
  if (/^img\/yama-sword-v[34]\/hero-yama-[a-z]+-sword\.webp$/.test(path) ||
      /^img\/yama-sword-weapons\/hero-yama-[a-z]+-sword-fang\.webp$/.test(path)) continue;
  // These full frames are only fallbacks now. Tea rigs are loaded on entry to the tea room.
  if (/^img\/yama-animation-v1\/[^/]+\/(?:book-(?:idle|walk)|sword-(?:idle|hurt))\.webp$/.test(path) ||
      /^img\/yama-rig-v1\/[^/]+-tea\.webp$/.test(path)) continue;
  // Worker walks warm with the zone. Work poses and legacy fallbacks load on demand.
  if (/^img\/workers\/worker-[a-z]+-sheet-v2\.webp$/.test(path) ||
      /^img\/worker-rig-v1\/[^/]+-work\.webp$/.test(path)) continue;
  if (/hero-yama-.*-roar-cutscene-v3\.webp$/.test(path)) continue;
  // Annotated map review replaces nine station sprites in every zone.
  if (/^img\/theme-v4\/st-(dab|ngiw|krata|frontier|sawan|tarang|lan|krajok|sala)-(th|asia|west|cyberhell)\.webp$/.test(path)) continue;
  if (!/\.(png|jpe?g|webp)$/i.test(path) || path.startsWith('img/raw/')) continue;
  const name = path.split('/').at(-1);
  const folder = path.split('/')[1].toLowerCase();
  let zone = ({ thai:'th', asia:'asia', west:'west', cyberhell:'cyberhell' })[folder];
  zone ||= zones.find(z => new RegExp(`(?:^|-)${z}(?:-|\\.)`).test(name));
  // Original hero/crew portraits and Thai station backgrounds are still fallback assets.
  if (!zone && /^(hero-|crew-|BG-|intro-|st-)/.test(name)) zone = 'th';
  (zone ? catalog.zones[zone] : catalog.shared).push(path);
}
writeFileSync('img/preload-catalog.json', JSON.stringify(catalog, null, 2) + '\n');
for (const [key, list] of Object.entries({ shared:catalog.shared, ...catalog.zones }))
  console.log(`${key}: ${list.length} images, ${(list.reduce((s,p) => s + statSync(p).size, 0)/1048576).toFixed(1)} MB`);
