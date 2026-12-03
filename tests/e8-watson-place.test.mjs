// E8-1: where WATSON-03 stands in the interrogation room - on the free floor to the right of the command menu, not behind Yama (owner 4 Dec, ring + arrow + red line).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
globalThis.matchMedia = () => ({matches: false});
const {placeTrialWatson, TRIAL_WATSON: T} = await import('../src/watson-scan-dom.js');
const R = (l, t, r, b) => ({l, t, r, b});
const hit = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
const bodyOf = (at, s = at.scale) => R(at.footX - T.bodyL * s, at.groundY - T.bodyH * s, at.footX + T.bodyR * s, at.groundY);
// measured in the real game (Chromium, stage-local px = viewport minus the stage origin)
const L = {
  'desktop 1100x700': {s0: 1.11, you: R(59, 255, 159, 472), foe: R(452, 221, 587, 468),
    menu: [[161, 335, 333, 371], [166, 375, 338, 411], [172, 415, 343, 451], [177, 455, 348, 491], [182, 495, 354, 531]].map(a => R(...a)), others: [R(84, 427, 199, 622)], stageW: 587},
  'desktop 1366x768': {s0: 1.22, you: R(73, 279, 197, 517), foe: R(562, 243, 730, 515),
    menu: [[201, 367, 413, 403], [208, 407, 419, 443], [215, 447, 426, 483], [221, 487, 432, 523], [228, 527, 439, 563]].map(a => R(...a)), others: [R(105, 485, 220, 680)], stageW: 730},
  'desktop 1920x1080': {s0: 1.23, you: R(100, 492, 270, 732), foe: R(771, 449, 1001, 727),
    menu: [[277, 521, 518, 557], [285, 561, 526, 597], [293, 601, 534, 637], [301, 641, 542, 677], [309, 681, 550, 717]].map(a => R(...a)), others: [R(144, 763, 259, 957)], stageW: 1001},
  'phone 390x844': {s0: .563, you: R(14, 146, 79, 256), foe: R(277, 114, 360, 256),
    menu: [[84, 30, 209, 60], [88, 64, 213, 94], [92, 98, 217, 128], [96, 132, 221, 162], [100, 166, 225, 196]].map(a => R(...a)), others: [R(86, 288, 215, 337)], stageW: 360},
};
for (const [name, lay] of Object.entries(L)) {
  test(`E8-1 ${name}: old size (1.0x), ends at the owner's line, clear of Yama / Yama's card, tablet clear of the defendant, on Yama's ground line`, () => {
    const at = placeTrialWatson(lay); assert.ok(at, 'there is room');
    const body = bodyOf(at), menuR = Math.max(...lay.menu.map(m => m.r)), line = menuR + (lay.foe.l - menuR) * T.lineAt;
    assert.equal(at.scale, lay.s0, 'exactly the old size');
    assert.ok(body.r <= line + 1e-6, 'body ends at or before the line');
    for (const b of [lay.you, ...lay.others]) assert.equal(hit(body, b), false, 'no overlap with ' + JSON.stringify(b));
    assert.ok(body.l > lay.you.r, 'to the right of Yama');
    assert.ok(at.footX + T.tabletR * at.scale <= lay.foe.l, 'the held tablet does not reach the defendant');
    assert.ok(body.r < lay.foe.l, 'body clear of the defendant');
    assert.equal(at.groundY, lay.you.b, 'on Yama\'s ground line');
  });
}
test('E8-1 at 1100 and 1366 the menu covers part of him (he is behind it)', () => {
  for (const n of ['desktop 1100x700', 'desktop 1366x768']) { const at = placeTrialWatson(L[n]), b = bodyOf(at); assert.ok(L[n].menu.some(m => hit(b, m)), n + ' overlaps the menu'); }
});
test('E8-1 the menu is not an obstacle: the same spot with or without menu rects when the line is the same', () => {
  const lay = L['desktop 1100x700']; const a = placeTrialWatson(lay), b = placeTrialWatson({...lay, menu: [lay.menu.at(-1)]}); assert.equal(a.scale, b.scale);
});
test('E8-1 he is never drawn larger than before and is moved left (not shrunk) when the defendant is close; null when there is no spot at all', () => {
  const lay = L['desktop 1100x700'];
  const close = placeTrialWatson({...lay, foe: R(430, 221, 587, 468)}); assert.ok(close); assert.equal(close.scale, lay.s0); assert.ok(close.footX + T.tabletR * close.scale <= 430);
  assert.equal(placeTrialWatson({...lay, foe: R(160, 221, 587, 468)}), null, 'defendant right next to Yama: skipped');
});
test('E8-1 layering: the sprite sits behind the command menu (z-index below the menu\'s 25), takes no clicks, and the scan code uses the placement', () => {
  const src = readFileSync('src/watson-scan-dom.js', 'utf8');
  assert.ok(T.z < 25, 'z ' + T.z); assert.match(src, /pointer-events:none;z-index:'\+TRIAL_WATSON\.z/);
  assert.match(readFileSync('src/trial-comment8.css', 'utf8'), /\.trial-comment8 \.comment8-menu\{[^}]*z-index:25/);
  assert.match(src, /placeTrialWatson\(\{ you: R\(you\)/); assert.doesNotMatch(src, /W\.frame \* scale \* \.45/);
  assert.match(src, /comment8-menu button/);
});
