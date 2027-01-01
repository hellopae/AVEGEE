// VO1 — Yama's recorded voice: take picking, language fallback, no request when there is no line / sound is off,
// attack+hurt throttling, and the files + wiring that go with it. sfx.js touches Audio/AudioContext, so fake them (as audio28c does).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync, readFileSync } from 'node:fs';

const created = [], played = [];
class FakeAudio {
  constructor(url) { created.push(this); this.url = url; this._vol = 1; this.paused = true; this.ended = false; this.preload = ''; this.currentTime = 0; this.playCalls = 0; this.pauseCalls = 0; }
  get volume() { return this._vol; }
  set volume(v) { if (!(v >= 0 && v <= 1)) throw new RangeError('volume ' + v); this._vol = v; }
  play() { this.paused = false; this.playCalls++; played.push(this); return Promise.resolve(); }
  pause() { this.paused = true; this.pauseCalls++; }
}
const timers = []; let timerId = 1;
globalThis.setTimeout = (fn, ms) => { timers.push({ id: timerId, fn, ms }); return timerId++; };
globalThis.clearTimeout = id => { const i = timers.findIndex(t => t.id === id); if (i >= 0) timers.splice(i, 1); };
const flush = () => { while (timers.length) timers.shift().fn(); };
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.Audio = FakeAudio;
globalThis.document = { hidden: false, addEventListener() {}, removeEventListener() {} };
globalThis.addEventListener = () => {};
globalThis.window = { requestIdleCallback: fn => fn() };

const S = await import('../src/sfx.js');
const { AUDIO, YAMA_VOICE, VOICE_RULES, VOICE_GROUPS, pickTake, resolveVoice, voiceUrl, playYamaVoice, warmYamaVoice, resetYamaVoice } = S;
const reset = () => { created.length = 0; played.length = 0; timers.length = 0; resetYamaVoice(); Object.assign(AUDIO, { on: true, sfxOn: true, bgmOn: true, sfx: 0.55 }); };
let clock = 1e6; const now = () => clock;

test('VO1: nothing is requested just by loading the game (no preload at start)', () => {
  assert.equal(created.length, 0);
});

test('VO1: pickTake never repeats the previous take; one take stays itself; empty = null', () => {
  let last = null;
  for (let i = 0; i < 300; i++) { const t = pickTake(['a', 'b'], last, Math.random); assert.notEqual(t, last); last = t; }
  assert.equal(pickTake(['only'], 'only'), 'only');
  assert.equal(pickTake([], null), null);
  assert.equal(pickTake(['a', 'b'], 'a', () => 0.99), 'b');
  assert.equal(pickTake(['a', 'b'], 'b', () => 0), 'a');
});

test('VO1: language fallback - English asks for the Thai files until a yama-en set is added; unknown event = nothing', () => {
  const en = YAMA_VOICE.en;
  delete YAMA_VOICE.en;
  try {
    assert.equal(resolveVoice('fire', 'en').lang, 'th');
    assert.equal(resolveVoice('fire', 'th').lang, 'th');
    assert.equal(resolveVoice('nope', 'th'), null);
    YAMA_VOICE.en = { fire: ['fire-A'] };
    assert.equal(resolveVoice('fire', 'en').lang, 'en');
    assert.equal(resolveVoice('ice', 'en').lang, 'th', 'an event the English set does not have still speaks Thai');
    assert.equal(voiceUrl('en', 'fire-A'), 'audio/voice/yama-en-fire-A.mp3');
  } finally { YAMA_VOICE.en = en; }
});

test('VO1: every take in the table is a real, small mp3 in audio/voice/ (and 21 clips = 17 battle + 4 verdict)', () => {
  let n = 0;
  for (const [ev, takes] of Object.entries(YAMA_VOICE.th)) {
    assert.ok(VOICE_RULES[ev], `${ev} has a rule`);
    for (const t of takes) { const f = voiceUrl('th', t); n++; assert.ok(existsSync(f), f); const kb = statSync(f).size / 1024; assert.ok(kb > 2 && kb < 40, `${f} ${kb.toFixed(1)} KB`); }
  }
  assert.equal(n, 37);   // FB5-B1: + yama-th-team-name-A ("ประสานพิพากษา") · VO5: + 5 powers + 8 shouts · VO8: + mirror, roar, clock
  assert.equal(VOICE_GROUPS.battle.reduce((a, ev) => a + (YAMA_VOICE.th[ev]?.length || 0), 0), 31);   // 6 events x 2 takes + 2 shouts x 6 takes + one-take move names (VO8: + the Magic Clock)
  assert.equal(VOICE_GROUPS.verdict.length, 4);
});

test('VO1: a played event asks for the Thai file, at the effects volume, never the same take twice in a row, unavailable language = Thai files', () => {
  reset();
  const seen = [];
  for (let i = 0; i < 12; i++) { assert.equal(playYamaVoice('fire', i % 2 ? 'unknown' : 'th', { now }), true); flush(); seen.push(played.at(-1).url); }
  assert.ok(seen.every(u => /^audio\/voice\/yama-th-fire-[AB]\.mp3\?v=sfx2$/.test(u)), seen.join());
  for (let i = 1; i < seen.length; i++) assert.notEqual(seen[i], seen[i - 1]);
  assert.equal(played.at(-1).volume, 0.55);
  assert.equal(created.length, 2, 'two takes -> two reused <audio> elements');
});

test('VO1: sound off / sfx slider 0 / unknown event = silent AND no Audio is created (no request)', () => {
  reset(); AUDIO.on = false;
  assert.equal(playYamaVoice('win', 'th', { now }), false); assert.equal(warmYamaVoice('battle'), 0);
  reset(); AUDIO.sfxOn = false;
  assert.equal(playYamaVoice('win', 'th', { now }), false); assert.equal(warmYamaVoice('verdict'), 0);
  reset(); AUDIO.sfx = 0;
  assert.equal(playYamaVoice('verdict-punish', 'th', { now }), false);
  reset();
  assert.equal(playYamaVoice('no-such-line', 'th', { now }), false);
  flush(); assert.equal(created.length, 0);
  reset(); AUDIO.bgmOn = false;   // music switch must not silence the voice
  assert.equal(playYamaVoice('win', 'th', { now }), true);
});

test('VO1: muting while a delayed line is waiting cancels it', () => {
  reset();
  playYamaVoice('win', 'th', { now });   // win waits 350 ms
  AUDIO.sfxOn = false; flush();
  assert.equal(created.filter(a => a.playCalls).length, 0);
});

test('VO1: warm only touches the requested group, once per file', () => {
  reset();
  assert.equal(warmYamaVoice('battle', 'th'), 31); assert.equal(created.length, 31);
  assert.equal(warmYamaVoice('battle', 'unknown'), 31); assert.equal(created.length, 31, 'the same files are reused');
  assert.equal(warmYamaVoice('verdict', 'th'), 4); assert.equal(created.length, 35);
  assert.equal(warmYamaVoice('nonsense'), 0);
  assert.ok(created.every(a => a.playCalls === 0), 'warming never plays');
});

test('VO1: attack/hurt are chance-gated, on cooldown, and never talk over another voice', () => {
  reset();
  assert.equal(playYamaVoice('attack', 'th', { now, rand: () => 0.4 }), false, 'roll failed (SFX2: 40 %)');
  assert.equal(created.length, 0);
  assert.equal(playYamaVoice('attack', 'th', { now, rand: () => 0.1 }), false, 'a second hook for the same beat does not get a second roll');
  clock += 1300;
  assert.equal(playYamaVoice('attack', 'th', { now, rand: () => 0.1 }), true); flush();
  assert.equal(playYamaVoice('attack', 'th', { now, rand: () => 0.1 }), false, 'cooldown');
  clock += 5000;
  assert.equal(playYamaVoice('hurt', 'th', { now, rand: () => 0.1 }), false, 'the attack grunt is still playing');
  played.at(-1).paused = true;                                    // it finished
  assert.equal(playYamaVoice('hurt', 'th', { now, rand: () => 0.1 }), true); flush();
  // a move shout cuts a grunt instead of queuing behind it
  const grunt = played.at(-1);
  assert.equal(playYamaVoice('ice', 'th', { now }), true); flush();
  assert.equal(grunt.pauseCalls, 1); assert.match(played.at(-1).url, /yama-th-ice-[AB]\.mp3\?v=sfx2$/);
  clock += 5000;
  // over ~600 rolls about 40 % of attack calls play (FB5-BV1a: was a third, then 70 %; FB5-SF1: 90 %; SFX2: 40 %; cooldown disabled by moving the clock)
  let rolls = 0; for (let i = 0; i < 600; i++) { clock += 5000; created.forEach(a => { a.paused = true; }); if (playYamaVoice('attack', 'th', { now })) { rolls++; flush(); } }
  assert.ok(rolls > 190 && rolls < 290, `played ${rolls}/600`);
});

test('VO1: verdict lines come after the stamp sound (small delay), all four cases exist', () => {
  reset();
  for (const ev of VOICE_GROUPS.verdict) { playYamaVoice(ev, 'th', { now }); assert.equal(timers.at(-1).ms, 120); flush(); assert.match(played.at(-1).url, new RegExp(`yama-th-${ev}\\.mp3\\?v=sfx2$`)); }
});

test('VO1: ui.js wiring - one hook per beat, no hook for the Mirror House, the import-map id moved', () => {
  const ui = readFileSync('src/ui.js', 'utf8'), html = readFileSync('index.html', 'utf8');
  for (const needle of ["yamaVoice(k)", "yamaVoice('attack')", "yamaVoice('team-start')", "yamaVoice('team-finish')", "yamaHurtVoice()", "yamaVoice(b.over)", "yamaVoice('verdict-skip')", "yamaVoice('verdict-hold')", "warmYamaVoice('battle'", "warmYamaVoice('verdict'"])
    assert.ok(ui.includes(needle), needle);
  assert.match(ui, /stK === 'krajok' \? null/);
  assert.match(html, /"\.\/src\/sfx\.js": "\.\/src\/sfx\.js\?v=[^"]*-cb1(?:-|")/);
});
