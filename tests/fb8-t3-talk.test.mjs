// FB8-T3 item 8: the owner's corrections to T2's talk scenes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const ui = read('src/ui.js'), css = read('src/talk-box.css');

test('T2a: every talk scene dresses Yama in what he has on (map, interrogation, fight)', () => {
  assert.match(ui, /const talkContext = extra => \(\{ zone:g\.zone, heroZone:battleHeroStyle\(\),/);
  assert.match(ui, /const battleHeroStyle = \(\) => g\.battle\?\.heroOutfit \|\| g\.outfit \|\| g\.zone;/);
  assert.doesNotMatch(ui, /heroZone:g\.zone/);
});

test('T2b: the HUD is put away for the length of a scene window, and only hidden (it comes back untouched)', () => {
  const rule = css.match(/body:has\(dialog\[open\]\.story-talk,\.story-talk #talk-stage\) :is\(([^)]*)\)\{visibility:hidden!important\}/);
  assert.ok(rule, 'the rule');
  for (const part of ['#res', '.hud-top-right', '#coach', '#town-map-panel', '#team-hud', '.hud-bottom-left', '.map-controls', '#town-action'])
    assert.ok(rule[1].split(',').includes(part), part);
});
