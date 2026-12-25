import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {koResultWaitMs, koPauseMsOf, FOE_KO_PAUSE_MS, FOE_BOSS_KO_HOLD_MS} from '../src/battle-ko.js';

// FA2d (owner 13 Dec: "let it lie a little longer"): a boss lies ~1.2 s after its fall before the story finale cuts in / the result button shows.
const root = new URL('..', import.meta.url).pathname;
const ui = readFileSync(join(root, 'src/ui.js'), 'utf8').replace(/\r/g, '');
const stripped = ui.replace(/\/\*\*[\s\S]*?\*\//g, '');

test('FA2d 1: a boss holds ~1.2 s, a mob / soul keeps the FA2c 400 ms', () => {
  assert.equal(FOE_BOSS_KO_HOLD_MS, 1200);
  assert.equal(FOE_KO_PAUSE_MS, 400, 'FA2c ordinary pause is unchanged');
  assert.equal(koPauseMsOf({ boss:true }), 1200);
  assert.equal(koPauseMsOf({ boss:false }), 400);
  assert.equal(koPauseMsOf({}), 400);
  assert.equal(koPauseMsOf(null), 400);
});

test('FA2d 1: koResultWaitMs reads a per-entry pause; no pauseMs = the old 400', () => {
  // a boss KO of 5 frames (300 ms to the held frame) that began at t=1000: the held frame is reached at 1300, it must lie until 2500
  assert.equal(koResultWaitMs([{ since:1000, restMs:300, pauseMs:1200 }], 1000), 1500);
  assert.equal(koResultWaitMs([{ since:1000, restMs:300, pauseMs:1200 }], 1490), 1010, 'at the old 490 ms finale cut the boss still has >= 1 s to lie');
  assert.equal(koResultWaitMs([{ since:1000, restMs:300, pauseMs:1200 }], 2500), 0);
  assert.equal(koResultWaitMs([{ since:1000, restMs:300 }], 1000), 700, 'FA2c default unchanged');
  assert.equal(koResultWaitMs([{ since:1000, restMs:300 }, { since:1000, restMs:300, pauseMs:1200 }], 1000), 1500, 'the boss decides when a mob stands next to it');
  assert.equal(koResultWaitMs([], 0), 0, 'no foe with a drawn KO: nothing to wait for (the old behaviour)');
});

test('FA2d 2: the result button wait uses the boss pause per foe (foeKoResultWait)', () => {
  const fn = ui.slice(ui.indexOf('const foeKoResultWait'), ui.indexOf('const finishAfterKo'));
  assert.match(fn, /pauseMs:koPauseMsOf\(f\)/);
  assert.match(fn, /if \(b\.over !== 'win'\) return 0;/, 'a lost fight / a flee still shows its button at once');
  assert.match(fn, /if \(!pick\) continue;/, 'no drawn KO = no wait');
});

test('FA2d 3: every story-finale closing waits for the boss KO (finishAfterKo); none closes the arena at once any more', () => {
  const calls = stripped.match(/storyFinale\) \{[^}]*\}/g) || [];
  assert.equal(calls.length, 3, 'three closings of a story finale (dash end, skill replay end, direct command)');
  for (const c of calls) { assert.match(c, /finishAfterKo\(n?b\)/, c); assert.ok(!/[^r]finish\(\)/.test(c.replace('finishAfterKo', '')), c); }
});

test('FA2d 3: finishAfterKo paints first (the arena starts the fall), waits with the same helper as the button, and finish() drops the timer', () => {
  const fn = ui.slice(ui.indexOf('const finishAfterKo'), ui.indexOf('const fxRect = async'));
  assert.match(fn, /paint\(\);/);
  assert.match(fn, /foeKoResultWait\(b, \{ foes:b\.foes \}\)/);
  assert.match(fn, /if \(wait <= 1\) \{ finish\(\); return; \}/, 'no drawn KO = closes at once, as before');
  assert.match(fn, /setTimeout\(\(\) => \{ koFinishTimer = 0; finish\(\); \}, wait\)/);
  assert.match(fn, /if \(koFinishTimer\) return;/, 'a second call while waiting does nothing');
  assert.match(ui, /clearTimeout\(koFinishTimer\); koFinishTimer = 0;/, 'finish() drops the pending timer');
});

test('FA2d 4: the cases that must NOT wait still close at once - the hero-boss punishment (dad), deva descent, a lost fight', () => {
  assert.match(stripped, /phaseTimer=setTimeout\(\(\)=>\{phase=null;fxNow=null;g\.finishBattleCommand\(\);finish\(\);\},ACTION_CUT_MS\+400\)/, 'kind dad');
  // FB8-T3 EV1 (owner 23 Dec): the deva's descent no longer closes the fight - Kuroha comes down inside it
  assert.doesNotMatch(stripped, /g\.devaVisits\?\.asia\?\.phase === 'descending'\) \{ finish\(\); return; \}/);
  assert.match(stripped, /g\.battle !== b\) \{ b\.commandBusy = false; dash = null; phase = null; fxNow = null; finish\(\); return false; \}/);
  // the middle of a multi-wave fight never gets over === 'win' (pendingWave) and has no storyFinale
  const wait = ui.slice(ui.indexOf('const foeKoResultWait'), ui.indexOf('const finishAfterKo'));
  assert.match(wait, /b\.over !== 'win'/);
});

test('FA2d 5: when the result wait ends while a finale move\'s effect still runs, the arena keeps polling (holdFinaleExit) - no result button hidden for good', () => {
  // seen in the game: border boss finale (thBorderBoss), FA2c timing: the repaint at the end of the wait landed while the effect was still running (finaleBusy) and nothing repainted after it
  assert.match(ui, /koWaitTimer = setTimeout\(\(\) => \{ if \(g\.battle === b && dlg\.open\) \{ paint\(\); holdFinaleExit\(b\); \} \}, koWait \+ 30\)/);
  assert.match(ui, /const holdFinaleExit = b => \{\s*if \(b\?\.breachFinale !== 'done' \|\| fxIdle\(\)\) return;/);
});
