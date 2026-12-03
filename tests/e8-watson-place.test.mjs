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
  test(`E8-1 ${name}: he stands right of the menu, ends at the owner's line, clear of Yama / menu / card, tablet clear of the defendant`, () => {
    const at = placeTrialWatson(lay); assert.ok(at, 'there is room');
    const body = bodyOf(at), menuR = Math.max(...lay.menu.map(m => m.r)), line = menuR + (lay.foe.l - menuR) * T.lineAt;
    assert.ok(at.scale <= lay.s0 + 1e-9 && at.scale >= lay.s0 * T.floor, 'size between the floor and the old size: ' + (at.scale / lay.s0).toFixed(2));
    assert.ok(body.r <= line + 1e-6, 'body ends at or before the line');
    for (const b of [lay.you, ...lay.menu, ...lay.others]) assert.equal(hit(body, b), false, 'no overlap with ' + JSON.stringify(b));
    assert.ok(at.footX > lay.you.r, 'to the right of Yama');
    assert.ok(at.footX + T.tabletR * at.scale <= lay.foe.l, 'the held tablet does not reach the defendant');
    assert.equal(at.groundY, lay.you.b, 'on Yama\'s ground line');
  });
}
test('E8-1 desktop keeps most of the old size; he is never drawn larger than before', () => {
  const at = placeTrialWatson(L['desktop 1920x1080']); assert.ok(at.scale / L['desktop 1920x1080'].s0 > .8);
  const wide = placeTrialWatson({...L['desktop 1920x1080'], menu: []}); assert.ok(wide.scale <= L['desktop 1920x1080'].s0 + 1e-9);
});
test('E8-1 no room (menu runs right up to the defendant) -> null, the scan is skipped', () => {
  const lay = L['desktop 1100x700']; assert.equal(placeTrialWatson({...lay, foe: R(360, 221, 587, 468), stageW: 587}), null);
});
test('E8-1 the scan code uses the placement, not the old spot beside Yama', () => {
  const src = readFileSync('src/watson-scan-dom.js', 'utf8');
  assert.match(src, /placeTrialWatson\(\{ you: R\(you\)/); assert.doesNotMatch(src, /W\.frame \* scale \* \.45/);
  assert.match(src, /comment8-menu button/);
});
