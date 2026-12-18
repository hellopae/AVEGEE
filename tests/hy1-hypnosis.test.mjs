// HY1 (18 Dec 2569): the hypnosis recipe plays a TsubuNova rings (#68 bass-drop, pink-violet, colours untouched) - a turning disc on the floor + a ring ball above the head - instead of the floor circle + tall ribbon column + spiral that hid the figure.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { FLIP, FLIP_KEYS, TEX_KEYS } from '../src/battle-fx-tex.js';
import { FLIPBOOK_KEYS, MOVE_FLIP, RECIPE_FLIP, prepareFlipbooks } from '../src/battle-fx.js';
import { THIRD_PARTY_NOTICES } from '../src/third-party-notices.js';

const url = f => new URL('../' + f, import.meta.url);
const text = f => readFileSync(url(f), 'utf8');
const KEY = 'fx-tn-hypno';

test('HY1: the sheet exists, keeps alpha, is 8x4 cells of 256 px and fits the 1.2 MB budget', () => {
  const d = FLIP[KEY]; assert.ok(d);
  assert.ok(existsSync(url(d.path)), d.path);
  assert.ok(statSync(url(d.path)).size <= 1.2 * 1024 * 1024, String(statSync(url(d.path)).size));
  const b = readFileSync(url(d.path));
  assert.equal(b.toString('ascii', 0, 4), 'RIFF'); assert.equal(b.toString('ascii', 8, 12), 'WEBP'); assert.equal(b.toString('ascii', 12, 16), 'VP8X');
  assert.ok(b[20] & 0x10, 'alpha'); assert.equal(1 + b.readUIntLE(24, 3), 8 * 256); assert.equal(1 + b.readUIntLE(27, 3), 4 * 256);
  assert.equal(d.flip.frames, 32); assert.equal(d.flip.cell, 256);
});

test('HY1: loaded on use only - not in TEX_KEYS, not in the always-loaded FLIPBOOK_KEYS; RECIPE_FLIP names the hypno recipe', () => {
  assert.ok(FLIP_KEYS.includes(KEY)); assert.ok(!TEX_KEYS.includes(KEY)); assert.ok(!FLIPBOOK_KEYS.includes(KEY));
  assert.equal(RECIPE_FLIP.hypno, KEY); assert.ok(!('hypno' in MOVE_FLIP));
  assert.deepEqual(prepareFlipbooks(['atk', 'heal']), []);
  assert.deepEqual(prepareFlipbooks(['hypno']), [KEY]);
  assert.deepEqual(prepareFlipbooks(['hypno']), [], 'asked once');
});

test('HY1: the recipe plays the rings (floor disc + ball above the head), falls back to the old layers only while the sheet is not loaded, and no longer stacks the figure-hiding ribbons with it', () => {
  const fx = text('src/battle-fx.js');
  const rec = fx.slice(fx.indexOf('R.hypno = X =>'), fx.indexOf('R.spear = X =>'));
  assert.match(rec, /const rings = flipbook\('fx-tn-hypno'/);
  assert.match(rec, /if \(rings\) flipbook\('fx-tn-hypno', \{ x:t\.x, y:t\.top - ch \* \.32/, 'the ball hovers above the head (top - .32 ch), not on it');
  const fall = rec.slice(rec.indexOf('if (!rings) {'), rec.indexOf("spr('fx-hypno-eye'"));
  for (const old of ['fx-hypno-circle', 'fx-common-ring-violet', 'fx-hypno-ribbons', 'fx-hypno-spiral']) assert.match(fall, new RegExp(old), old);
  assert.doesNotMatch(rec.slice(0, rec.indexOf('if (!rings) {')), /fx-hypno-ribbons|fx-hypno-spiral|fx-hypno-circle/);
  assert.match(rec, /spr\('fx-hypno-eye'/); assert.match(rec, /fx-common-sparks-violet/);
  assert.match(rec, /X\.hit = 500; cam\.dim\(\.5, 1500\);\s*return 1500;/, 'timing, camera and the hit time are unchanged');
});

test('HY1: the UI asks for the sheet where the recipe can be cast - a battle with the hypnosis power or Kan in the team, and the interrogation', () => {
  const ui = text('src/ui.js');
  assert.match(ui, /g\.abilities\?\.hypno \|\| g\.battleCrew\(\)\.some\(c => c\.k === 'kan'\)\) prepareFlipbooks\(\['hypno'\]\)/);
  assert.match(ui, /if \(g\.abilities\?\.hypno\) prepareFlipbooks\(\['hypno'\]\)/);
});

test('HY1: the file is credited in all three MIT notice places and is in the Pages copy', async () => {
  const n = THIRD_PARTY_NOTICES[0];
  assert.match(n.usedFor, /hypnosis rings/);
  const md = text('THIRD-PARTY-NOTICES.md'), src = text('img/fx/tsubunova/SOURCE-TsubuNova');
  assert.match(md, /hypnosis rings\)/); assert.match(md, /`hypnorings\.webp`/);
  assert.match(src, /^hypnorings\.webp\s+<- bass-drop\/Atlas\.png/m);
  const { pagesFiles } = await import('../scripts/pages-files.mjs');
  assert.ok(pagesFiles().has(FLIP[KEY].path), FLIP[KEY].path);
});
