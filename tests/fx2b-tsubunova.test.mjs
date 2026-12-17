// FX2b (17 Dec 2569): TsubuNova flipbooks for the cyber scans, the grid / restore, the water, the night and the holy-light moves - loaded on demand, one sheet per group.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { FLIP, FLIP_KEYS, TEX_KEYS } from '../src/battle-fx-tex.js';
import { FLIPBOOK_KEYS, MOVE_FLIP, prepareFlipbooks } from '../src/battle-fx.js';
import { ultimateStyles } from '../src/battle-ultimate.js';
import { BOSS_SKILLS } from '../src/boss-skills-data.js';

const url = f => new URL('../' + f, import.meta.url);
const text = f => readFileSync(url(f), 'utf8');
const BUDGET_BYTES = 1.2 * 1024 * 1024;
const NEW = ['fx-tn-scan', 'fx-tn-grid', 'fx-tn-gridviolet', 'fx-tn-tide', 'fx-tn-night', 'fx-tn-holy'];
const B_MOVES = {
  scanBeam:'fx-tn-scan', deleteRow:'fx-tn-scan',
  revokeBolt:'fx-tn-gridviolet', restoreBackup:'fx-tn-grid',
  ryujin:'fx-tn-tide', jormungandr:'fx-tn-tide', tailTide:'fx-tn-tide', wrathTide:'fx-tn-tide',
  lupin:'fx-tn-night', threeShadows:'fx-tn-night', batStorm:'fx-tn-night', lanternNight:'fx-tn-night',
  lucifer:'fx-tn-holy', eirlin:'fx-tn-holy',
  palmFromThrone:'fx-tn-holy',   // PT1: added later, owner OK 18 Dec
};
const HELPERS = ['ryujin', 'jormungandr', 'lupin', 'lucifer', 'eirlin'];   // lamp helpers (summoner keys): their move id is the helper key

function webpSize(file) {
  const b = readFileSync(url(file));
  assert.equal(b.toString('ascii', 0, 4), 'RIFF'); assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { w:1 + b.readUIntLE(24, 3), h:1 + b.readUIntLE(27, 3), alpha:!!(b[20] & 0x10) };
  assert.fail('expected an extended (alpha) webp, got ' + kind);
}

test('FX2b: the six new sheets exist, keep alpha, are 8x4 cells of 256 px and fit the 1.2 MB budget', () => {
  for (const k of NEW) {
    const d = FLIP[k]; assert.ok(d, k);
    assert.ok(existsSync(url(d.path)), d.path);
    assert.ok(statSync(url(d.path)).size <= BUDGET_BYTES, `${d.path} ${statSync(url(d.path)).size}`);
    const { w, h, alpha } = webpSize(d.path);
    assert.ok(alpha, d.path); assert.equal(w, 8 * 256); assert.equal(h, 4 * 256);
    assert.equal(d.flip.frames, 32); assert.equal(d.flip.cell, 256);
  }
});

test('FX2b: the new sheets are NOT loaded at battle start or page load - not in TEX_KEYS, not in the always-loaded FLIPBOOK_KEYS', () => {
  for (const k of NEW) { assert.ok(!TEX_KEYS.includes(k), k); assert.ok(!FLIPBOOK_KEYS.includes(k), k); assert.ok(FLIP_KEYS.includes(k), k); }
});

test('FX2b: MOVE_FLIP binds every group move to its sheet, and each is a move that exists - a boss skill or a lamp helper - not fire / physical-only / sci-fi-flash', () => {
  const skillIds = new Set(Object.values(BOSS_SKILLS).flat().map(s => s.id));
  for (const [move, tex] of Object.entries(B_MOVES)) {
    assert.equal(MOVE_FLIP[move], tex, move);
    assert.ok(ultimateStyles[move], `${move} is a known move`);
    assert.ok(skillIds.has(move) || HELPERS.includes(move), `${move} is a boss skill or a lamp helper`);
    assert.ok(!['fire', 'blade', 'impact', 'earth', 'wind', 'blood'].includes(ultimateStyles[move].theme), `${move} theme ${ultimateStyles[move].theme}`);
  }
  // the moves looked at in the battle and NOT given a flipbook (reasons in the FX2b report)
  for (const skipped of ['karmaFracture']) assert.ok(!(skipped in MOVE_FLIP), skipped);   // PT1: palmFromThrone left this list (owner OK 18 Dec 2569) - it has the holy halo now
  // FX2a bindings are untouched
  assert.equal(MOVE_FLIP.lockOn, 'fx-tn-sealcircle'); assert.equal(MOVE_FLIP.sealPress, 'fx-tn-sealgold'); assert.equal(MOVE_FLIP.thor, 'fx-tn-stormorb'); assert.equal(MOVE_FLIP.overdueSeal, 'fx-tn-icecrystal');
  // the violet sheet is only for the violet lightning, the teal one for the restore
  assert.notEqual(MOVE_FLIP.revokeBolt, MOVE_FLIP.restoreBackup);
});

test('FX2b: prepareFlipbooks fetches only the sheets of the named moves, once each; a battle with none of them fetches nothing', () => {
  assert.deepEqual(prepareFlipbooks(['atk', 'heal', 'jab', 'unknownMove']), []);
  assert.deepEqual(prepareFlipbooks(['scanBeam', 'deleteRow']), ['fx-tn-scan']);
  assert.deepEqual(prepareFlipbooks(['scanBeam']), [], 'already asked');
  assert.deepEqual(prepareFlipbooks(['restoreBackup']), ['fx-tn-grid'], 'revokeBolt would be the violet one, restoreBackup the teal one');
  assert.deepEqual(prepareFlipbooks(['ryujin', 'wrathTide', 'tailTide', 'jormungandr']), ['fx-tn-tide']);
  assert.deepEqual(prepareFlipbooks(['lupin', 'lucifer']).sort(), ['fx-tn-holy', 'fx-tn-night']);
  assert.deepEqual(prepareFlipbooks(['palmFromThrone']), [], 'the holy sheet is already asked for (lucifer), one request for all its moves');
  assert.equal(MOVE_FLIP.palmFromThrone, 'fx-tn-holy');
});

test('FX2b: the group sheets sit on the same engine as FX2a (flipbook() via moveFlip, one FLIP_PLACE entry per sheet) - no second loader', () => {
  const fx = text('src/battle-fx.js');
  const place = fx.slice(fx.indexOf('const FLIP_PLACE'), fx.indexOf('function moveFlip'));
  for (const k of NEW) assert.match(place, new RegExp(`'${k}'`), k);
  assert.match(fx, /else if \(FLIP_PLACE\[tex\]\)/);
  assert.doesNotMatch(fx, /__fxv/, 'the harness override is not shipped');
  assert.equal((fx.match(/export function prepareFlipbooks/g) || []).length, 1);
});

test('FX2b: the new files are credited in the MIT notice files and are in the Pages copy', async () => {
  const md = text('THIRD-PARTY-NOTICES.md'), src = text('img/fx/tsubunova/SOURCE-TsubuNova');
  for (const f of ['scan', 'grid', 'gridviolet', 'tide', 'night', 'holy']) { assert.match(md, new RegExp('`' + f + '\\.webp`'), f); assert.match(src, new RegExp('^' + f + '\\.webp', 'm'), f); }
  const { pagesFiles } = await import('../scripts/pages-files.mjs');
  const files = pagesFiles();
  for (const k of NEW) assert.ok(files.has(FLIP[k].path), FLIP[k].path);
});
