// T3 BT5 (owner 17 Dec): when Yama casts the fireball his body must keep the size of the standing-with-sword pose, on the same feet.
// Root causes found in the browser (1280x720, camera zoom 1.1 in the command menu):
//  1. the sword-idle / slash canvases took their size from a RAW getBoundingClientRect, which already contains the camera zoom, and the camera zooms the canvas again
//     -> standing-with-sword drew zoom x bigger than every other pose (72.8 vs 66.3 world px).
//  2. a pose picture has its own transparent padding (Asia cast picture starts 12 % down) but was sized with the standing picture's box -> 58.6 vs 66.1.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = f => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

test('T3 BT5: the sword idle and the slash read the camera-at-rest rect, so they are never zoom x bigger than the other poses', () => {
  const sword = src('yama-sword.js'), ui = src('ui.js');
  assert.match(sword, /export function mountBattleSwordIdle\(stage, style, rectOf = /);
  assert.match(sword, /const r=rectOf\(standing\),ar=rectOf\(actor\)/, 'the idle canvas must not use the raw rect');
  assert.doesNotMatch(sword.slice(sword.indexOf('export function mountBattleSwordIdle')), /standing\.getBoundingClientRect\(\)/);
  assert.match(sword, /mountBattleSwordIdle\(stage, style, rectOf, weapon\)/, 'the hand-over after a slash keeps the same rect function');
  assert.match(ui, /mountBattleSwordIdle\(stage, battleHeroStyle\(\), camera\.rectOf, g\.weapons\?\.equipped\)/);
  assert.match(ui, /mountBattleSword\(stage, battleHeroStyle\(\), dash\?\.poseAt \|\| phaseAt, g\.weapons\?\.equipped, rate, camera\.rectOf\)/, 'the slash uses it for every attack, not only combos');
});

test('T3 BT5: fitBattleSprites sizes the hero from the box of the picture that is drawn (any pose picture, e.g. the coming cast-fire sheet) and keeps feet and body centre', () => {
  const s = src('battle-scale.js');
  assert.match(s, /const heroCurP = refImg !== hero \? measure\(hero\) : null/);
  assert.match(s, /const heroBox = hero\.classList\.contains\('face-native'\) \? hbNow : mirrorBox\(hbNow\)/);
  assert.match(s, /heroDx = standBox\.w \* st\.w \/ 2 - actorBoxes\.at\(-1\)\.w \* fitted\.at\(-1\)\.w \/ 2/);
  assert.match(s, /lastLayout\.heroBySrc\.set\(hero\.getAttribute\('src'\)/, 'each pose keeps its own fitted layout for the repaint that follows a pose swap');
});
