import test from 'node:test';
import assert from 'node:assert/strict';
import {assertModuleRelease, readReleaseFile} from './helpers/release-imports.mjs';

// FPS58: a fight that only waits was redrawn 60 times a second because the breathing moved on every frame while the weather is painted 30 times.
const queue = [];
globalThis.requestAnimationFrame = cb => queue.push(cb);
const frame = now => { for (const cb of queue.splice(0)) cb(now); };
const {onBeat, atBeat, breatheOnBeat, BEAT_MS} = await import('../src/battle-beat.js');
const HZ60 = 1000 / 60;

test('the beat is every second frame at 60 Hz and every fourth at 120 Hz, the same answer for everyone in one frame', () => {
  for (const [step, every, start] of [[HZ60, 2, 1000], [1000 / 120, 4, 5000]]) {
    const on = [];
    for (let i = 0; i < 40; i++) {
      const now = start + i * step, answer = onBeat(now);
      assert.equal(onBeat(now), answer, 'second caller of the same frame');
      if (answer) on.push(i);
    }
    assert.deepEqual(on.slice(1).map((i, n) => i - on[n]), Array(on.length - 1).fill(every));
  }
  assert.ok(Math.abs(BEAT_MS - 2 * HZ60) < 0.01);
});

test('breathing is moved on the beat only, on its own clock, and holds during a hit-stop', () => {
  let frozen = false, paused = 0;
  const writes = [];
  const breath = {animationName:'battleBreath', time:100, get currentTime() { return this.time; }, set currentTime(t) { this.time = t; writes.push(t); }, pause() { paused++; }};
  const other = {animationName:'bossWarnPulse', pause() { assert.fail('only the breathing is touched'); }};
  const stage = {isConnected:true, querySelector:() => frozen ? {} : null, getAnimations:() => [breath, other]};
  breatheOnBeat(stage);
  const start = 20000;
  for (let i = 0; i < 12; i++) frame(start + i * HZ60);
  assert.equal(writes.length, 6, 'half of the frames');
  assert.ok(paused >= 6, 'the compositor no longer moves it by itself');
  assert.ok(Math.abs(writes.at(-1) - (100 + 10 * HZ60)) < 0.01, 'it goes on from where it was: ' + writes.at(-1));
  frozen = true;
  const held = breath.time;
  for (let i = 12; i < 24; i++) frame(start + i * HZ60);
  assert.equal(breath.time, held);
  frozen = false;
  for (let i = 24; i < 26; i++) frame(start + i * HZ60);
  assert.ok(breath.time - held <= 2 * BEAT_MS, 'no jump after the hit-stop: ' + (breath.time - held));
  stage.isConnected = false;
  frame(start + 26 * HZ60);
  assert.equal(queue.length, 0, 'the loop ends with its arena');
});

test('the breathing loop ends when the fight window closes with the arena still in it', () => {
  const dialog = {open:true};
  breatheOnBeat({isConnected:true, closest:() => dialog, querySelector:() => null, getAnimations:() => []});
  frame(30000);
  assert.equal(queue.length, 1);
  dialog.open = false;
  frame(30000 + HZ60);
  assert.equal(queue.length, 0);
});

test('a sprite drawn at the beat waits for the next beat frame', () => {
  const ran = [];
  atBeat(() => ran.push('drawn'));
  assert.equal(ran.length, 0);
  for (let i = 0; i < 2; i++) frame(40000 + i * HZ60);
  assert.equal(ran.length, 1);
});

test('the beat module and every file that changed with it carry their release version', () => {
  const html = readReleaseFile('index.html');
  assert.match(assertModuleRelease('src/battle-beat.js', html, 'src/ui.js'), /\?v=fps58$/);
  for (const [file, importer] of [['src/scene-atmosphere.js', 'src/ui.js'], ['src/yama-sword.js', 'src/ui.js'], ['src/combat-sprites.js', 'src/ui.js'], ['src/nira-combat.js', 'src/ui.js'], ['src/ui.js', null]])
    assert.match(assertModuleRelease(file, html, importer), /-fps58$/, file);
});
