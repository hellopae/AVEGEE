import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { zoneAssets } from '../src/asset-preload.js';
import { townStartupAssets } from '../src/town-startup.js';
import { zoneGround } from '../src/town-terrain.js';
import { zoneRooms } from '../src/zone-rooms.js';

const root = new URL('../', import.meta.url);
const json = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const {target, files, catalog} = json('demo-assets.json');
const included = new Set(files);

test('demo manifest contains real files with unique Windows paths', () => {
  execFileSync(process.execPath, ['scripts/demo-asset-manifest.mjs', '--check'], {cwd:root});
  assert.equal(target, 'demo');
  assert.equal(new Set(files.map(path => path.toLowerCase())).size, files.length);
  for (const path of files) {
    assert.match(path, /^(index\.html|(?:src|img|audio)\/[^?\\]+)$/);
    assert.ok(!path.split('/').includes('..') && statSync(new URL(path, root)).isFile(), path);
  }
});

test('DM2 trace, expanded catalog, room gate, terrain and battle fallbacks are installed', () => {
  for (const path of [
    ...json('scripts/demo-route-assets.json'), ...zoneAssets(catalog), ...townStartupAssets('th'),
    ...zoneRooms('th'), ...zoneGround('th').map(tile => tile.url),
    'index.html', 'src/build-target.js', 'img/preload-catalog.json', 'img/manifest.json',
    'img/intro-opening-v3.mp4', 'audio/bgm-title.mp3', 'audio/bgm-battle.mp3', 'audio/bgm-zone.mp3',
    'img/head-th-praise-cutscene-v1.webp', 'img/head-th-scold-cutscene-v1.webp',
    'img/weapons/weapon-icon-base.webp', 'img/foe-combat-v1/mob-pret/ko.webp',
    'img/boss-combat-v1/th/boss-frontier-heavy.webp', 'img/skills-v1/th/yama-teamJudgment-cut-02.webp',
    'img/z1-events/cut-guard-joins-th.webp',
  ]) assert.ok(included.has(path.split('?')[0]), path);
});

test('demo drops foreign art even from shared and th, leaving the full catalog intact', () => {
  assert.deepEqual(Object.keys(catalog.zones), ['th']);
  assert.ok(json('img/preload-catalog.json').shared.some(p => p.includes('-asia-sword-')));
  assert.ok(catalog.shared.includes('img/cover-v4.webp'));
  assert.ok(catalog.zones.th.includes('img/boss-frontier-th.webp'));
  for (const path of files.filter(p => p.startsWith('img/'))) {
    if (path === 'img/map-zone1/v5-fx/masks/lavafall-west.webp') continue;
    assert.doesNotMatch(path, /(?:^|[/-])(?:asia|west|cyberhell|cyber|zone[234]|z[234])(?:[-/.]|$)|\/(?:story-ending-|dungeon-|yama-sword-weapons\/|mob-(?:bot|bug|worm|gaki|hitodama|kasha|nukekubi|skeleton)\b)/i);
  }
  assert.ok(!included.has('src/version-check.js'));
});
