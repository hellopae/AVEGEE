// Regression guard for the PNG/JPEG -> WebP conversion (1ee18746): paths that are BUILT at runtime (artUrl(key,ext,zone), manifest lists, pose / alias tables,
// preload catalog, strip-art json, construction sheets) must point at files that exist.  tests/clean-404.test.mjs only sees string literals.
// The browser counterpart is scripts/asset-404-scan.py (real 4xx + broken <img> while walking the game).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertModuleRelease } from './helpers/release-imports.mjs';
import { pagesFiles } from '../scripts/pages-files.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const exists = p => existsSync(join(root, p));
const json = p => JSON.parse(readFileSync(join(root, p), 'utf8'));
const manifest = json('img/manifest.json');
globalThis.fetch = async () => ({ ok: true, json: async () => manifest });
globalThis.Image = class {};
const { artUrl, bindZone, SPIRIT_KINDS } = await import('../src/art.js');
const D = await import('../src/data.js');
const { SPIRIT_ARCHETYPES, regionalSpiritAliases } = await import('../src/regional-spirits.js');
const { SOUL_POSE_ASSETS } = await import('../src/soul-poses.js');
await new Promise(r => setImmediate(r));
const ZONES = ['th', 'asia', 'west', 'cyberhell'];
const POSES = ['', '-profile', '-work', '-atk', '-side', '-walk', '-cry', '-build-work'];
const IMG_EXT = /\.(png|jpe?g|webp|gif)$/i;

function keyUniverse() {
  const keys = new Set();
  for (const c of ['nira', 'taan', 'boon', 'plerng', 'kan', 'dam', 'guard']) for (const p of POSES) keys.add(`crew-${c}${p}`);
  for (const b of ['hero-yama', 'hero-boss']) for (const p of [...POSES, '-walk-4dir', '-unconscious', '-tea-clean']) keys.add(b + p);
  for (const s of D.STATIONS) for (const p of POSES) keys.add(`st-${s.k}${p}`);
  for (const k of D.MOB.kinds) keys.add(k.img);
  for (const it of Object.values(D.ITEMS)) if (it.img) keys.add(it.img);
  for (let i = 1; i <= SPIRIT_KINDS; i++) for (const p of POSES) keys.add(`spirit${i}${p}`);
  for (const a of [...SPIRIT_ARCHETYPES, 'recruit', 'graduate']) for (const p of POSES) keys.add(`spirit-${a}${p}`);
  for (const k of ['soul-monk', 'soul-deva', 'scene-v2-opt', 'BG-Turn-Base', 'BG-Frontier', 'BG-Tea', 'intro-zone1', 'worker-rice', 'st-canteen', 'crew-dam-cook', 'crew-plerng-cook', 'zone-boss']) keys.add(k);
  return keys;
}

test('artUrl never builds a legacy-extension path when the shipped file has another extension (the 1ee18746 regression class)', () => {
  const bad = new Set(); let checked = 0;
  for (const z of ZONES) {
    bindZone(() => z);
    for (const key of keyUniverse()) for (const ext of ['png', 'webp', 'jpeg', 'jpg']) {
      const url = artUrl(key, ext, z);
      if (!url) continue;
      checked++;
      if (exists(url)) continue;
      const stem = url.replace(IMG_EXT, '');
      const sibling = ['webp', 'png', 'jpeg', 'jpg'].find(e => exists(`${stem}.${e}`));
      if (sibling) bad.add(`${key} (${z}, ext ${ext}) -> ${url} but ${stem}.${sibling} exists`);
    }
  }
  assert.ok(checked > 2000, `universe too small: ${checked}`);
  assert.deepEqual([...bad], []);
});

test('every art the game actually resolves for its own keys exists as a file (art that was never delivered keeps its placeholder, not a request)', () => {
  // The first run after the conversion showed 0 requests that 404 for these; keep the list of "never delivered, drawn by code" explicit so a NEW gap is noticed.
  const optional = new Set(['item-heart']);                        // glyph placeholder until Kittanate draws it (src/data.js spareHeart)
  const missing = [];
  for (const it of Object.values(D.ITEMS)) { if (!it.img || optional.has(it.img)) continue; bindZone(() => 'th'); const u = artUrl(it.img); if (u && !exists(u)) missing.push(`${it.img} -> ${u}`); }
  for (const k of D.MOB.kinds) { for (const z of ZONES) { bindZone(() => z); const u = artUrl(k.img, 'png', z); if (u && !exists(u)) missing.push(`${k.img}@${z} -> ${u}`); } }
  assert.deepEqual(missing, []);
});

test('img/manifest.json: every listed file (zones, rest, critical, walk sheets) exists', () => {
  const missing = [];
  const walk = (v, where) => {
    if (typeof v === 'string') { if (IMG_EXT.test(v) && !exists(v) && !exists('img/' + v)) missing.push(`${where}: ${v}`); }
    else if (Array.isArray(v)) v.forEach(x => walk(x, where));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, where + '/' + k);
  };
  for (const k of ['critical', 'rest', 'zones', 'crewWalks', 'heroWalks']) walk(manifest[k], k);
  assert.deepEqual(missing, []);
});

test('img/preload-catalog.json lists only files that exist', () => {
  const c = json('img/preload-catalog.json');
  assert.deepEqual([...c.shared, ...Object.values(c.zones).flat()].filter(p => !exists(p)), []);
});

test('regional spirit aliases and the soul pose tables point at shipped files', () => {
  const missing = [];
  for (const z of ZONES) for (const [k, p] of Object.entries(regionalSpiritAliases(z))) if (!exists('img/' + p)) missing.push(`alias ${z} ${k} -> ${p}`);
  for (const [base, poses] of Object.entries(SOUL_POSE_ASSETS)) { if (!exists(base)) missing.push('pose base ' + base); for (const p of Object.values(poses)) if (!exists(p)) missing.push('pose ' + p); }
  assert.deepEqual(missing, []);
});

test('strip-art json (worker cook / carry, construction): image files exist at the size the json declares', async () => {
  const sizeOf = p => { const b = readFileSync(join(root, p)); assert.equal(b.toString('ascii', 8, 12), 'WEBP', p); return b; };
  for (const z of ZONES) { const m = json(`img/workers/worker-${z}-cook-v1.json`); sizeOf('img/workers/' + m.image); }
  sizeOf('img/workers/' + json('img/workers/worker-th-carry-v1.json').image);
  const c = json('img/construction/th/construction.json');
  const { validConstructionManifest } = await import('../src/construction-sheets.js');
  assert.equal(validConstructionManifest(c), true);
  for (const s of c.stages) { assert.ok(exists('img/construction/th/' + s.sheet), s.sheet); }
});

test('construction: the th sheets are plugged in at 704 px frames drawn 256 world units wide, foot on the station foot point', async () => {
  const cs = await import('../src/construction-sheets.js');
  const m = json('img/construction/th/construction.json');
  assert.equal(m.frameW, 704); assert.equal(m.frameH, 704); assert.deepEqual(m.foot, [352, 640]); assert.equal(m.worldWidth, 256);
  const draws = [], ctx = { globalAlpha: 1, drawImage: (...a) => draws.push(a) };
  const sheets = [0, 1, 2].map(() => ({ width: 5632, height: 704 }));
  cs.resetConstructionForTest(); cs.setConstructionForTest('th', m, sheets);
  for (const def of [{ k: 'canteen', bx: 720, by: 400, bw: 150 }, { k: 'krata', bx: 1443, by: 503, bw: 240 }]) {
    draws.length = 0;
    assert.equal(cs.drawConstruction(ctx, def, .5, 0, 'th'), true);
    const [, sx, sy, sw, sh, x, y, w, h] = draws[0];
    assert.equal(sw, 704); assert.equal(sh, 704);
    assert.equal(w, 256, 'worldWidth wins over def.bw');
    assert.ok(Math.abs(x + 352 * (w / 704) - def.bx) < 1e-9, 'foot x on bx'); assert.ok(Math.abs(y + 640 * (h / 704) - def.by) < 1e-9, 'foot y on by');
  }
  cs.resetConstructionForTest();
});

const { zoneAssets, revisedImageUrl } = await import('../src/asset-preload.js');
const { townStartupAssets } = await import('../src/town-startup.js');
const { useLocalAtlas } = await import('../src/town-local-atlas.js');
const { weaponSpriteSrc, WEAPON_IDS } = await import('../src/weapons.js');
const { castFireSrc } = await import('../src/yama-cast-fire.js');
const { yamaAnimationSrc, yamaPoseSrc } = await import('../src/yama-animation.js');
const { swordSheet } = await import('../src/yama-sword.js');
const { SKILL_ICONS } = await import('../src/combat-skill-assets.js');
const { ALL_CASES } = await import('../src/cases.js');
const { applySoulPortrait } = await import('../src/soul-portraits.js');
const { NIRA_RIG_WALK } = await import('../src/nira-rig-assets.js');

function treeFiles(directory, prefix = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = prefix + entry.name;
    return entry.isDirectory() ? treeFiles(join(directory, entry.name), path + '/') : [path];
  });
}

const deployInputs = new Set(['index.html', '.nojekyll', ...['src', 'img', 'audio']
  .flatMap(dir => treeFiles(join(root, dir), dir + '/'))]);
const shipped = pagesFiles();
const required = new Map();

function requirePath(path, origin) {
  const url = path.split(/[?#]/, 1)[0];
  if (!required.has(url)) required.set(url, origin);
}

function collect(value, origin) {
  if (Array.isArray(value)) {
    value.forEach(entry => collect(entry, origin));
  } else if (value && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      collect(key, origin);
      collect(entry, origin);
    }
  } else if (typeof value === 'string' && /\.(?:webp|png|jpe?g|gif|svg|mp4|mp3|ogg|m4a|css|m?js|json|atlas|woff2?)(?:[?#].*)?$/.test(value)) {
    const path = value.split(/[?#]/, 1)[0];
    const candidates = /^(?:img|audio|src)\//.test(path) ? [path]
      : [posix.join(posix.dirname(origin), path), path];
    for (const candidate of candidates) {
      if (deployInputs.has(candidate)) requirePath(candidate, origin);
    }
  }
}

for (const source of shipped) {
  if (source.endsWith('.json') && source.startsWith('img/')) {
    collect(json(source), source);
  } else if (source.endsWith('.atlas')) {
    readFileSync(join(root, source), 'utf8').split(/\r?\n/).forEach(line => collect(line.trim(), source));
  } else if (/\.(?:html|js|css)$/.test(source)) {
    const content = readFileSync(join(root, source), 'utf8')
      .replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    for (const [, , url] of content.matchAll(/(["'`])((?:\.\.?\/|img\/|audio\/|src\/)[^"'`\n<>]+)\1/g)) collect(url, source);
    for (const [, url] of content.matchAll(/\burl\(\s*["']?([^\s"')]+)/g)) collect(url, source);
  }
}

const preloadCatalog = json('img/preload-catalog.json');
for (const zone of ZONES) {
  bindZone(() => zone);
  for (const key of keyUniverse()) for (const ext of ['png', 'webp', 'jpeg', 'jpg']) {
    const url = artUrl(key, ext, zone);
    // Placeholder art has no file in the source tree.
    if (deployInputs.has(url)) requirePath(url, `artUrl(${key}, ${zone})`);
  }
  for (const outfit of ZONES) {
    zoneAssets(preloadCatalog, zone, outfit).forEach(url => requirePath(url, `preload ${zone}/${outfit}`));
  }
  for (const { k, sp } of ALL_CASES) {
    const oldSoul = { caseK: k, sp };
    applySoulPortrait(oldSoul, zone);
    requirePath(artUrl(oldSoul.sp, 'webp', zone), `saved soul ${k}/${zone}`);
  }
  Object.values(regionalSpiritAliases(zone)).forEach(path => requirePath('img/' + path, `spirit aliases ${zone}`));
  requirePath(NIRA_RIG_WALK[zone].src, 'Nira hybrid atlas');
  townStartupAssets(zone).forEach(url => requirePath(url, `town startup ${zone}`));
  for (const mode of ['book-walk', 'book-idle', 'sword-idle', 'sword-hurt']) {
    requirePath(yamaAnimationSrc(zone, mode), 'Yama frame fallback');
  }
  for (const pose of ['book', 'combat', 'tea']) requirePath(yamaPoseSrc(zone, pose), 'Yama pose atlas');
  requirePath(yamaPoseSrc(zone, 'combat', 'fafuen'), 'Fa Fuen idle and hurt');
  requirePath(castFireSrc(zone, 'fafuen'), 'Fa Fuen cast');
  for (const weapon of WEAPON_IDS) requirePath(weaponSpriteSrc(weapon, zone), 'weapon sheet');
  requirePath(swordSheet(zone).src, 'base sword fallback');
}
for (const [base, poses] of Object.entries(SOUL_POSE_ASSETS)) {
  [base, ...Object.values(poses)].forEach(url => requirePath(url, 'soul pose fallback'));
}
for (const name of [...Array.from({ length: 10 }, (_, i) => `Button${i + 1}`), 'b1', 'b2', 'b3', 'b4',
  'pin-talk', 'pin-talk-new', 'pin-talk-more', 'icon-sound-close', 'icon-music-close', 'icon-music']) {
  requirePath(`img/ui/${name}.webp`, 'dynamic UI icon');
}
Object.values(SKILL_ICONS).forEach(url => requirePath(url, 'skill icon'));

function assertRequiredPaths(stage) {
  const missing = [...required].filter(([path]) => !stage.has(path)).map(([path, origin]) => `${path} ← ${origin}`);
  assert.deepEqual(missing, [], 'Pages stage misses runtime dependencies');
}

test('PT3: Guanyin on the cloud resolves to the shipped zone 2 sprite', () => {
  const path = artUrl('char-guanyin-cloud-asia', 'png', 'asia');
  assert.equal(path, 'img/z2-events/char-guanyin-cloud-asia.webp');
  assert.ok(shipped.has(path));
});

test('Pages stage keeps runtime URLs with exact path casing', () => {
  // The local Mac terrain atlas is gated by avegee: protocol even in performance mode.
  assert.equal(useLocalAtlas('th', { dir: 'img/map-zone1/v7r/' }), false);
  assertRequiredPaths(shipped);
  if (process.env.SITE_ROOT) assertRequiredPaths(new Set(treeFiles(process.env.SITE_ROOT)));
});

test('Pages image revision agrees with direct icon URLs and leaves protected fallback frames on their original URL', () => {
  for (const url of Object.values(SKILL_ICONS)) {
    assert.equal(revisedImageUrl(url.split('?')[0]), url);
    assert.equal(revisedImageUrl(url), url);
  }
  const protectedFrame = yamaAnimationSrc('th', 'book-idle');
  assert.equal(revisedImageUrl(protectedFrame), protectedFrame);
  assert.match(revisedImageUrl(yamaAnimationSrc('th', 'book-walk')), /\?v=dr1b1-frames$/);
});

test('Pages image revision covers the recompressed facades, atlas sources, soul art and cutscenes', () => {
  const { sprites } = json('img/combat-animation-v1/manifest.json');
  const graceWalk = 'img/West/crew-boon-west-walk-v2.webp';
  const satoriAttack = 'img/crew-combat-v1/asia/kan.webp';
  assert.equal(artUrl('crew-boon-walk', 'png', 'west'), graceWalk);
  assert.equal(sprites['crew:asia:kan'].src, satoriAttack);
  assert.match(assertModuleRelease('src/asset-preload.js'), /\?v=[^-]+-[^-]+-fb9pt3-fb8c3\b/);
  const fb8c2 = new Set([
    'asia/plerng-idle', 'asia/kan-idle', 'west/taan-idle', 'west/plerng-idle',
    'cyberhell/plerng-idle', 'cyberhell/kan-idle', 'th/taan-idle', 'west/boon',
  ].map(name => `img/crew-combat-v1/${name}.webp`));
  for (const path of fb8c2) assert.ok(Object.values(sprites).some(record => record.src === path), path);
  for (const path of new Set([
    ...Object.values(sprites).map(record => record.src),
    graceWalk,
    'img/map-v5/st-sala-th-v2.webp',
    'img/soul-poses/officer-th-caught-lie-v1.webp',
    'img/soul-card-scared/spirit-clerk-cyberhell-v3-scared.webp',
    'img/z3-events/cut-cerberus-howl-west.webp',
    'img/hero-yama-cyberhell-fire-cutscene-v3.webp',
    'img/CyberHell/crew-guard-cyberhell-cutscene.webp',
  ])) {
    assert.ok(shipped.has(path), path);
    const url = revisedImageUrl(path);
    // FA6a-fix: Hanuman's attack / heavy sheets were redrawn in place (white background removed) - their own revision tag keeps old pictures out of browser caches
    const fb5c5 = /^img\/(?:foe-combat-v1\/mob-(?:tanee|krahang|pop)\/(?:attack|group|heavy|ko)|ko-pose-v1\/foes\/mob-(?:tanee|krahang|pop))\.webp$/.test(path);
    const f4b = /^img\/(?:boss-combat-v1\/th\/boss-tester|foe-combat-v1\/mob-pret2?\/idle)\.webp$/.test(path);
    const sd5 = exists('art-src/sd1/' + path);
    const repaired = ['crew-combat-v1/asia/taan','crew-combat-v1/asia/taan-idle',
      'crew-combat-v1/th/guard','crew-combat-v1/cyberhell/plerng','crew-combat-v1/cyberhell/dam'];
    const pg9 = ['kan','boon']
      .some(key => path === `img/team-combat-v1/cyberhell/${key}-ko.webp`);
    const pg8 = ['guard','taan','dam','plerng']
      .some(key => path === `img/team-combat-v1/cyberhell/${key}-ko.webp`);
    const pg7 = ['plerng','kan','boon','dam']
      .some(key => path === `img/team-combat-v1/west/${key}-ko.webp`);
    const pg6 = ['asia/kan','asia/boon','west/guard','west/taan']
      .some(key => path === `img/team-combat-v1/${key}-ko.webp`);
    const pg5 = ['th/kan','asia/taan','asia/dam','asia/plerng']
      .some(key => path === `img/team-combat-v1/${key}-ko.webp`);
    const pg4 = ['taan','dam','plerng','boon']
      .some(key => path === `img/team-combat-v1/th/${key}-ko.webp`);
    const pg3 = ['west/yama','west/nira','cyberhell/yama','cyberhell/nira']
      .some(key => path === `img/team-combat-v1/${key}-ko.webp`);
    const pg2 = ['asia/yama','asia/nira','asia/guard','th/guard','th/nira']
      .some(key => path === `img/team-combat-v1/${key}-ko.webp`);
    const pilot = /^img\/(?:team|guide|summon)-combat-v1\//.test(path);
    assert.equal(url, `${path}?v=${path === graceWalk || path === satoriAttack ? 'fb8c3' : fb8c2.has(path) ? 'fb8c2' : path.includes('/boss-orochi-asia/') ? 'fb5k1' : fb5c5 ? 'fb5c5' : f4b ? 'f4b' : sd5 ? 'sd5' : pg9 ? 'pg9' : pg8 ? 'pg8' : pg7 ? 'pg7' : pg6 ? 'pg6' : pg5 ? 'pg5' : pg4 ? 'pg4' : pg3 ? 'pg3' : pg2 ? 'pg2' : pilot ? 'pgc' : repaired.includes(path.slice(4,-5)) ? 'tv5r2' : /^img\/foe-combat-v1\/boss-hanuman-th\/(?:attack|heavy)\.webp$/.test(path) ? 'fa6afix' : 'dr1b2'}`);
    assert.equal(revisedImageUrl(url), url);
  }
});

for (const path of [
  'img/frontier-route/zone1-2-v8/rest-pavilion.webp',
  'img/nira-rig-v1/th/nira-th-hybrid.webp',
]) {
  test(`Pages guard rejects excluding ${path}`, () => {
    const stage = pagesFiles({ extra: ['/' + path] });
    assert.equal(stage.has(path), false);
    assert.throws(() => assertRequiredPaths(stage), error => error.actual?.some(entry => entry.startsWith(path + ' ←')));
  });
}
