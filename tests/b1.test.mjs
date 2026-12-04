// B1 (owner 3 Dec, battle scene): one short test per item.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { planDash, isMeleeAction } from '../src/battle-dash.js';
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');

test('B1-BT1a: the flame charge is a melee run (it was a fire effect thrown from where Yama stood) and its own card plays before he launches', () => {
  assert.equal(isMeleeAction('flameCharge'), true);
  assert.match(ui, /\['guard', 'flameCharge'\]\.includes\(action\)/);
  assert.match(ui, /!\(k === 'flameCharge' && g\.battle\.breachFinale\)/, 'the case-15 closing move keeps its own scene');
});

test('B1-BT2b: every runner stops at the near visible edge of the foe, whatever the foe size or side', () => {
  for (const foeW of [30, 49, 120, 300]) for (const srcW of [28, 54, 80]) {
    const src = { l:100, r:100 + srcW, t:500, b:600 }, foe = { l:900, r:900 + foeW, t:480, b:620 };
    const d = planDash(src, foe);
    assert.equal(src.r + d.x, foe.l - 8, `foe ${foeW} runner ${srcW}: stops 8px before the foe's near edge, not at its centre`);
  }
});

test('B1-BT2a/b: the distance is measured again after the repaint that gives the runner .turn-forward (the step it was missing made it stop inside the foe, under its picture)', () => {
  assert.match(ui, /const aim = tgtFoeId \? foeImg\(tgtFoeId\)/);
  assert.match(ui, /delta2 = planDash\(src2, tgt2\)/);
  assert.match(ui, /createDashSequence\(\{ timing, delta:delta2,/);
});

test('B1-BT2c: the escort guide runs in with the team combo as a hit with no number of his own', () => {
  assert.match(ui, /a => a\.guestGuide\), aim = hits\.find/);
  assert.match(ui, /dealt:0, visualOnly:true/);
});

test('B1-BT1b: the escort guide has a cutscene card for his special (zone 1 = the full-frame flame-blade card)', () => {
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /GUIDE_CUTSCENE = Object\.freeze\(\{ th:'img\/zone-boss-cutscene\.webp' \}\)/);
  assert.doesNotMatch(ui, /if\(k==='guide'\)return null;/);
});

test('B1-BT3a: our crew standing pictures drawn facing left are mirrored to face right; attack / hurt untouched; a hypnotised crew member keeps facing our team', async () => {
  const f = await import('../src/battle-facing.js');
  assert.equal(f.teamAtlasFace('crew:asia:plerng', 'idle'), -1);
  assert.equal(f.teamAtlasFace('crew:asia:plerng', 'attack'), 1);
  assert.equal(f.teamAtlasFace('crew:asia:plerng', 'hurt'), 1);
  assert.equal(f.teamAtlasFace('crew:th:boon', 'idle'), 1);   // stands square to the camera: left alone
  assert.equal(f.foeAtlasFace('crew:asia:plerng', 'idle'), 1);   // enemy side: the left-facing standing picture already looks at our team
  assert.equal(f.foeAtlasFace('crew:asia:plerng', 'attack'), -1);
  assert.match(ui, /face:c\.guestGuide\?-1:teamAtlasFace\(atlasKey,mode\)/);
});

test('B1-BT3b: the zone 2 Guard (Guan Yu) card is drawn facing right, so the default mirror is switched off for that one file', async () => {
  const { ACTION_CUTSCENE_PRESENTATION: P } = await import('../src/cutscene-presentation.js');
  assert.equal(P['img/Asia/crew-guard-asia-cutscene.webp']?.flip, false);
});
