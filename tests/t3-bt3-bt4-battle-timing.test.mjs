// T3 BT3 / BT4 (owner 17 Dec clip): Yama's final slash of the team judgment must be seen; an enemy's rush must not stutter and its hit must land when it has arrived.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FOE_LUNGE_MS, FOE_LUNGE_ARRIVE, FOE_LUNGE_ARRIVE_MS, foeLungeContactMs, foeLungeDelayMs } from '../src/battle-fx-map.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const ui = read('src/ui.js'), css = read('src/battle-turns.css');

test('T3 BT4: the rush arrives at 36 % of .8 s and the keyframes agree with that number', () => {
  assert.equal(FOE_LUNGE_MS, 800); assert.equal(FOE_LUNGE_ARRIVE, .36); assert.equal(FOE_LUNGE_ARRIVE_MS, 288);
  assert.match(css, /\.fig\.foe\.lunge\.foe-aim\{animation:foeLungeAim \.8s /, 'duration in CSS = FOE_LUNGE_MS');
  assert.match(css, /@keyframes foeLungeAim\{0%\{transform:translate\(0,0\);animation-timing-function:cubic-bezier\(\.4,0,\.2,1\)\}36%,56%\{/, 'arrives at 36 %, eases in (no full-speed first frame)');
});

test('T3 BT4: the hit lands at the foe\'s drawn contact, never before the rush has arrived', () => {
  assert.equal(foeLungeContactMs(0), 288, 'a foe with no drawn contact: was 60 + 170 = 230 ms, before it had arrived');
  assert.equal(foeLungeContactMs(null), 288);
  assert.equal(foeLungeContactMs(150), 288);
  assert.equal(foeLungeContactMs(290), 290, 'every catalogue contact (290-520 ms) is kept as drawn');
  assert.equal(foeLungeContactMs(520), 520);
  // the three numbers of an ordinary blow in ui.js: effect delay, recoil, camera impact
  assert.match(ui, /Math\.max\(0, foeLungeContactMs\(fc\) - 170\)\), impactAt:impactIn\('foe-attack'\)/);
  assert.match(ui, /delay \+ Math\.max\(0, foeLungeContactMs\(fc\) - 170\)\) \+ \(impactIn\('foe-attack'\) \|\| 170\)/);
  assert.match(ui, /Math\.max\(wail \? 150 : FOE_LUNGE_ARRIVE_MS, strike \+/);
});

test('T3 BT4: a repainted element carries the rush on instead of restarting it', () => {
  const epoch = { key:null, at:0 };
  assert.equal(foeLungeDelayMs(epoch, 'a', 1000), 0, 'first paint of this rush: starts now');
  assert.equal(foeLungeDelayMs(epoch, 'a', 1180), -180, 'a repaint 180 ms in: the fresh element is 180 ms into the animation');
  assert.equal(foeLungeDelayMs(epoch, 'a', 1500), -500);
  assert.equal(foeLungeDelayMs(epoch, 'b', 4000), 0, 'the next turn is a new rush');
  assert.match(css, /animation-delay:var\(--foe-lunge-delay,0ms\)/);
  assert.match(ui, /fig\.style\.setProperty\('--foe-lunge-delay', `\$\{foeLungeDelayMs\(foeLungeEpoch,/);
});

test('T3 BT3: the judgment cut hands the clock back while the card is almost gone, so the whole slash (all 8 sword frames) is in the open', () => {
  assert.match(ui, /const JUDGMENT_CARD_TAIL_MS = 120;/);
  assert.match(ui, /const hold = end - JUDGMENT_CARD_TAIL_MS;/);
  assert.doesNotMatch(ui, /const hold = end - \(timing\.hit - stop\);/, 'the old rule hid the wind-up under a 78-100 % card');
  // the card's opacity at the moment the sword starts: ((end - age) / 430) ** 2 with end - age = tail
  const opacityAtSlashStart = Math.min(1, 120 / 430) ** 2;
  assert.ok(opacityAtSlashStart < .1, `${opacityAtSlashStart}`);
});
