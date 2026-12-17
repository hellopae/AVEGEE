// FX2a (17 Dec 2569): more TsubuNova flipbooks - the ice seal of Severin's overdueSeal, the floor seals (sealPress gold, lockOn / systemRuling cyan), Thor's lightning - loaded on demand.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { FLIP, FLIP_KEYS, TEX_KEYS } from '../src/battle-fx-tex.js';
import { FLIPBOOK_KEYS, MOVE_FLIP, prepareFlipbooks } from '../src/battle-fx.js';
import { ultimateStyles } from '../src/battle-ultimate.js';
import { BOSS_SKILLS } from '../src/boss-skills-data.js';
import { THIRD_PARTY_NOTICES } from '../src/third-party-notices.js';

const url = f => new URL('../' + f, import.meta.url);
const text = f => readFileSync(url(f), 'utf8');
const BUDGET_BYTES = 1.2 * 1024 * 1024;
const NEW = ['fx-tn-sealcircle', 'fx-tn-sealgold', 'fx-tn-stormorb'];

function webpSize(file) {
  const b = readFileSync(url(file));
  assert.equal(b.toString('ascii', 0, 4), 'RIFF'); assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { w:1 + b.readUIntLE(24, 3), h:1 + b.readUIntLE(27, 3), alpha:!!(b[20] & 0x10) };
  assert.fail('expected an extended (alpha) webp, got ' + kind);
}

test('FX2a: the three new sheets exist, keep alpha, are 8x4 cells of 256 px and fit the 1.2 MB budget', () => {
  for (const k of NEW) {
    const d = FLIP[k]; assert.ok(d, k);
    assert.ok(existsSync(url(d.path)), d.path);
    assert.ok(statSync(url(d.path)).size <= BUDGET_BYTES, `${d.path} ${statSync(url(d.path)).size}`);
    const { w, h, alpha } = webpSize(d.path);
    assert.ok(alpha, d.path); assert.equal(w, 8 * 256); assert.equal(h, 4 * 256);
    assert.equal(d.flip.frames, 32); assert.equal(d.flip.cell, 256);
  }
});

test('FX2a: the new sheets are NOT loaded at battle start or page load - not in TEX_KEYS, not in the always-loaded FLIPBOOK_KEYS', () => {
  for (const k of NEW) { assert.ok(!TEX_KEYS.includes(k), k); assert.ok(!FLIPBOOK_KEYS.includes(k), k); assert.ok(FLIP_KEYS.includes(k), k); }
  const fx = text('src/battle-fx.js');
  assert.doesNotMatch(fx, /FLIPBOOK_KEYS = Object\.freeze\(\[[^\]]*(seal|storm)/);
});

test('FX2a: MOVE_FLIP names only moves that exist, and each one is lightning / seal / frost - never a physical blow or a fire move', () => {
  const skillIds = new Set(Object.values(BOSS_SKILLS).flat().map(s => s.id));
  const A_TEX = new Set(['fx-tn-icecrystal', 'fx-tn-sealcircle', 'fx-tn-sealgold', 'fx-tn-stormorb']);   // FX2b adds its own moves to MOVE_FLIP (fx2b-tsubunova.test.mjs)
  for (const [move, tex] of Object.entries(MOVE_FLIP).filter(([, t]) => A_TEX.has(t))) {
    assert.ok(FLIP[tex], tex);
    assert.ok(ultimateStyles[move], `${move} is a known move`);
    assert.ok(skillIds.has(move) || move === 'thor' || move === 'colMove9', `${move} is a boss skill, Thor's helper move, or the Colosseum bout-9 (Thor) move`);
    const st = ultimateStyles[move];
    assert.ok(['seal', 'storm'].includes(st.motif), `${move} motif ${st.motif}`);
    assert.ok(!['fire', 'impact', 'blade'].includes(st.theme), `${move} theme ${st.theme}`);
  }
  assert.match(text('src/z4b-colosseum.js'), /bout 9 = Thor/); assert.match(text('src/z4b-colosseum.js'), /id:`colMove\$\{b\.n\}`/);
  // the moves we looked at and did NOT give a flipbook
  for (const skipped of ['faFuenSlash', 'blueFlameClose']) assert.ok(!(skipped in MOVE_FLIP), skipped);
  assert.deepEqual(MOVE_FLIP.lockOn, MOVE_FLIP.systemRuling); assert.equal(MOVE_FLIP.sealPress, 'fx-tn-sealgold'); assert.equal(MOVE_FLIP.thor, MOVE_FLIP.colMove9);
});

test('FX2a: prepareFlipbooks fetches only what the named moves need, once, and nothing for a battle without such a move', () => {
  assert.deepEqual(prepareFlipbooks([]), []);
  assert.deepEqual(prepareFlipbooks(undefined), []);
  assert.deepEqual(prepareFlipbooks(['atk', 'heal', 'jab', 'unknownMove']), []);
  assert.deepEqual(prepareFlipbooks(['lockOn', 'systemRuling']), ['fx-tn-sealcircle']);
  assert.deepEqual(prepareFlipbooks(['lockOn']), [], 'already asked: no second fetch');
  assert.deepEqual(prepareFlipbooks(['thor', 'colMove9', 'sealPress']).sort(), ['fx-tn-sealgold', 'fx-tn-stormorb']);
});

test('FX2a: the UI asks for the sheets from the battle it is painting (foe skills + lamp helpers in the slots), and the layer is skipped when a sheet is not loaded', () => {
  const ui = text('src/ui.js'), fx = text('src/battle-fx.js');
  assert.match(ui, /prepareFlipbooks\(\[\.\.\.\(b\.foes \|\| \[\]\)\.flatMap\(f => \(f\.skills \|\| \[\]\)\.map\(sk => sk\.id\)\), \.\.\.LAMP\.slottedSummoners\(g\)\]\)/);
  assert.match(fx, /const \{ ft \}|const mv = spec\.move \|\| key, ft = MOVE_FLIP\[mv\]; if \(ft\) moveFlip\(ft, mv, t, d, duration\)/);
  assert.match(fx, /function moveFlip\([\s\S]*flipbook\(tex/);
  assert.match(fx, /if \(!texCell\(tex, 0\)\) return false;/);
});

test('FX2a: the three new files are covered by the MIT notice (same zip) and are in the Pages copy', async () => {
  assert.match(THIRD_PARTY_NOTICES[0].name, /TsubuNova/);
  const { pagesFiles } = await import('../scripts/pages-files.mjs');
  const files = pagesFiles();
  for (const k of NEW) assert.ok(files.has(FLIP[k].path), FLIP[k].path);
  assert.match(text('img/fx/tsubunova/SOURCE-TsubuNova'), /TsubuNova/);
});
