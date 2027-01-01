// FX1 (17 Dec 2569): TsubuNova flipbook pilot - Boon's lotus, the guard / Golden Aegis hexagon bubble, Yama's ice seal.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { FLIP, FLIP_KEYS, TEX_KEYS } from '../src/battle-fx-tex.js';
import { IMPLEMENTED_RECIPES, FLIPBOOK_KEYS } from '../src/battle-fx.js';
import { RECIPE_IDS, RECIPE_META, recipeFor } from '../src/battle-fx-map.js';
import { THIRD_PARTY_NOTICES } from '../src/third-party-notices.js';

const url = f => new URL('../' + f, import.meta.url);
const text = f => readFileSync(url(f), 'utf8');
const BUDGET_BYTES = 1.2 * 1024 * 1024;   // the brief: <= 1.2 MB per effect

/** width x height of a lossy / lossless / extended WebP from its header (no image library needed) */
function webpSize(file) {
  const b = readFileSync(url(file));
  assert.equal(b.toString('ascii', 0, 4), 'RIFF'); assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { w:1 + b.readUIntLE(24, 3), h:1 + b.readUIntLE(27, 3), alpha:!!(b[20] & 0x10) };
  if (kind === 'VP8 ') return { w:b.readUInt16LE(26) & 0x3fff, h:b.readUInt16LE(28) & 0x3fff, alpha:false };
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { w:(v & 0x3fff) + 1, h:((v >> 14) & 0x3fff) + 1, alpha:true }; }
  assert.fail('unknown webp ' + kind);
}

test('FX1: every flipbook sheet exists, has an alpha channel, 256 px cells, and fits the 1.2 MB budget', () => {
  assert.deepEqual([...FLIP_KEYS].filter(k => FLIPBOOK_KEYS.includes(k)).sort(), ['fx-tn-hexshield', 'fx-tn-icecrystal', 'fx-tn-lotus']);   // FX2a adds on-demand sheets next to these (fx2a-tsubunova.test.mjs)
  for (const k of FLIP_KEYS) {
    const d = FLIP[k], file = d.path;
    assert.ok(existsSync(url(file)), file);
    assert.ok(statSync(url(file)).size <= BUDGET_BYTES, `${file} ${statSync(url(file)).size} bytes`);
    const { w, h, alpha } = webpSize(file);
    assert.ok(alpha, `${file} keeps its alpha`);
    assert.ok(d.flip.cell <= 256, 'cell <= 256 px');
    assert.equal(w, d.flip.cols * d.flip.cell, `${file} width`);
    assert.equal(h, Math.ceil(d.flip.frames / d.flip.cols) * d.flip.cell, `${file} height`);
  }
});

test('FX1: flipbooks are not in TEX_KEYS (no idle prewarm / warmAllFx of ~3 MB atlases) and are preloaded one at a time', () => {
  for (const k of FLIP_KEYS) assert.ok(!TEX_KEYS.includes(k), k);
  assert.deepEqual([...FLIPBOOK_KEYS].sort(), ['fx-tn-hexshield', 'fx-tn-icecrystal', 'fx-tn-lotus']);   // the always-fetched set stays the FX1 three; later sheets load on demand (FX2a)
  const fx = text('src/battle-fx.js');
  assert.match(fx, /preloadTex\(\[FLIPBOOK_KEYS\[i\+\+\]\]\)/);
  assert.match(fx, /if \(i < FLIPBOOK_KEYS.length\) setTimeout\(next,/);
});

test('FX1: the three moves play their flipbook (keys wired in the recipes / the helper move / the UI)', () => {
  const fx = text('src/battle-fx.js'), ui = text('src/ui.js');
  assert.match(fx, /flipbook\('fx-tn-lotus'/, 'Boon lotus');
  assert.match(fx, /flipbook\('fx-tn-icecrystal'/, 'Yama ice seal');
  assert.match(fx, /key==='kumanthong'\) flipbook\('fx-tn-hexshield'/, 'Golden Aegis');
  assert.match(fx, /R\.shield = X =>[\s\S]*flipbook\('fx-tn-hexshield'/, 'general guard');
  assert.match(ui, /lotus:k === 'lotusSanctuary'/);
  assert.match(ui, /k === 'crew:boon'\);/);
  assert.match(ui, /recipe:'shield'/);
});

test('FX1: the new guard recipe is registered everywhere a recipe must be, and defend itself still has no recipe of its own', () => {
  assert.ok(RECIPE_IDS.includes('shield') && IMPLEMENTED_RECIPES.includes('shield'));
  assert.ok(RECIPE_META.shield && RECIPE_META.shield.hit === 0);
  assert.equal(recipeFor('defend'), null);
  assert.equal(recipeFor('crew:boon'), 'heal'); assert.equal(recipeFor('ice'), 'ice'); assert.equal(recipeFor('lotusSanctuary'), 'heal');
});

test('FX1: a heal that is not Boon\'s keeps the old flower + aura; reduced motion plays one still frame', () => {
  const fx = text('src/battle-fx.js');
  assert.match(fx, /X\.opts\.lotus && !mp && flipbook/);
  assert.match(fx, /if \(!lotus\) spr\('fx-heal-flower'/);
  assert.match(fx, /if \(!lotus\) spr\(aura/);
  assert.match(fx, /if \(E\.reduce\) \{ spr\(tex, \{ \.\.\.rest, cell:Math\.round\(still/);
  assert.match(fx, /if \(!texCell\(tex, 0\)\) return false;/, 'no stand-in: a sheet that is not loaded is skipped');
});

test('FX1: the MIT notice ships with the game - root file, the img/ licence, and a src/ module, all the same text', () => {
  const lic = text('img/fx/tsubunova/LICENSE-TsubuNova').trim();
  assert.match(lic, /^MIT License/); assert.match(lic, /TsubuNova contributors/);
  assert.equal(THIRD_PARTY_NOTICES[0].text, lic);
  assert.match(THIRD_PARTY_NOTICES[0].name, /TsubuNova/);
  const md = text('THIRD-PARTY-NOTICES.md');
  assert.ok(md.includes(lic) && md.includes('github.com/HarukiExplorer/tsubunova'));
  assert.ok(existsSync(url('img/fx/tsubunova/SOURCE-TsubuNova')));
});

test('FX1: the flipbook files and the notice are inside the Pages copy (deploy allowlist) - not excluded', async () => {
  const { pagesFiles } = await import('../scripts/pages-files.mjs');
  const files = pagesFiles();
  for (const f of ['img/fx/tsubunova/lotus.webp', 'img/fx/tsubunova/hexshield.webp', 'img/fx/tsubunova/icecrystal.webp', 'img/fx/tsubunova/LICENSE-TsubuNova', 'src/third-party-notices.js'])
    assert.ok(files.has(f), f);
});
