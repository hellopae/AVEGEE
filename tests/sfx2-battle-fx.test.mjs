// SFX2 B1: every blow of the game has a sound (recorded kind or the kept synthesised one), the sound matches the drawing, and the recorded effects play on the audio clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { BATTLE_SOUNDS, ARMED_SHEETS, blowSound, weaponSound } from '../src/battle-sound.js';
import { ultimateStyles } from '../src/battle-ultimate.js';
import { COMBAT_SKILLS } from '../src/combat-skills.js';
import { ALL_ACTIONS } from '../src/battle-fx-map.js';
import { moveTable, catalogSheets, YAMA_ACTIONS, NOT_A_BLOW } from '../scripts/sfx2-move-table.mjs';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const ui = read('src/ui.js'), fx = read('src/battle-fx.js'), rows = moveTable();
const synthNames = (await import('../src/sfx.js')).SFX_NAMES;

test('SFX2: no blow is silent - yama, team, guard, helpers, bosses, colosseum, small foes', () => {
  assert.ok(rows.length > 300, 'the table covers the game: ' + rows.length);
  for (const r of rows) {
    assert.ok(synthNames.includes(r.synth), `${r.who} ${r.move}: stand-in '${r.synth}' is a real synthesised sound`);
    if (r.fx) assert.ok(BATTLE_SOUNDS[r.fx], `${r.who} ${r.move}: kind '${r.fx}'`);
  }
  const has = m => rows.some(r => r.move === m || r.who === 'helper ' + m);
  for (const m of Object.keys(ultimateStyles)) assert.ok(has(m), 'named move in the table: ' + m);
  for (const a of [...ALL_ACTIONS.filter(a => a !== 'foe'), ...Object.keys(COMBAT_SKILLS)]) assert.ok(NOT_A_BLOW.includes(a) || has(a), 'action in the table: ' + a);
  assert.ok(YAMA_ACTIONS.length >= 9);
});

test('SFX2: the sound follows what is drawn - blade only for a sharp weapon', () => {
  const sheets = new Set(catalogSheets().concat(Object.keys(JSON.parse(read('img/combat-animation-v1/manifest.json')).sprites)));
  const all = [...sheets].join(' ');
  for (const k of ARMED_SHEETS) assert.ok(all.includes(k), 'a drawing that exists: ' + k);
  const kind = (who, move) => rows.find(r => r.who === who && r.move === move)?.fx ?? null;
  assert.equal(kind('yama th', 'atk'), 'blade');
  assert.equal(kind('th taan', 'strike'), 'club');
  assert.equal(kind('th plerng', 'strike'), null, 'a fist keeps the thud');
  assert.equal(kind('cyberhell dam', 'crew:dam'), 'metal');
  for (const [move, want] of [['colMove7', 'laser'], ['colMove8', 'metal'], ['colMove9', 'thunder'], ['colMove10', 'nova'], ['colMove4', 'burst'], ['scanBeam', 'laser'], ['revokeBolt', 'thunder']])
    assert.equal(blowSound({ move, ours:false }).fx, want, move);
  for (const k of catalogSheets().filter(k => /foe:(mob-(pop|werewolf|krahang|gaki)|spirit-|soul-)/.test(k))) assert.notEqual(weaponSound(k), 'blade', k);
  // fire, wind, ice, hypnosis, healing and guarding keep the sound they had
  for (const a of ['fire', 'ice', 'windFan', 'hypno', 'rage']) assert.equal(rows.find(r => r.who === 'yama th' && r.move === a).fx, null, a);
  for (const m of ['noMoreHolding', 'featherGale', 'blueFlameClose', 'sipOfNight']) assert.equal(blowSound({ move:m, ours:false }).fx, null, m);
});

test('SFX2: eleven effect files, all present, together under 300 KB, cut by the script that is in the tree', () => {
  const files = ['s1', 's2', 's3', 'b1', 'b2', 'b3', 'l1', 'l3', 't1', 't2', 'metal'];
  let total = 0;
  for (const f of files) {
    const u = new URL(`../audio/sfx/fx-${f}.mp3`, import.meta.url);
    assert.ok(existsSync(u), f);
    total += statSync(u).size;
    assert.ok(read('audio/sfx/CREDITS.md').includes(`fx-${f}.mp3`), 'source noted: ' + f);
  }
  assert.ok(total < 300 * 1024, 'total ' + total);
  assert.ok(existsSync(new URL('../scripts/sfx2-cut-battle-fx.py', import.meta.url)));
});

/** a WebAudio that only writes down what is booked */
function fakeAudio() {
  const starts = [], gains = [];
  const param = value => ({ value, setValueAtTime(v) { this.value = v; }, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime(v, t) { this.to = v; this.at = t; } });
  const node = extra => ({ connect(o) { return o; }, ...extra });
  class AC {
    constructor() { this.currentTime = 10; this.state = 'running'; this.destination = {}; AC.last = this; }
    resume() { return Promise.resolve(); }
    createGain() { const g = node({ gain:param(1) }); gains.push(g); return g; }
    createBufferSource() { const s = node({ buffer:null, start(when, offset) { starts.push({ name:s.buffer?.name, when, offset, src:s }); }, stop() {} }); return s; }
    createOscillator() { return node({ frequency:param(0), start() {}, stop() {} }); }
    createBiquadFilter() { return node({ frequency:param(0), Q:param(0) }); }
    createBuffer(c, n) { return { getChannelData:() => new Float32Array(n) }; }
    decodeAudioData(data, ok) { ok({ name:data.name, duration:1.2 }); return Promise.resolve(); }
  }
  return { AC, starts, gains };
}

test('SFX2 playback: booked for the blow, the lead-in ahead of it, one sound for a group, slashes in turn, mute and slider, files missing = old sound', async () => {
  const fake = fakeAudio(), saved = { window:globalThis.window, fetch:globalThis.fetch, warn:console.warn };
  globalThis.window = { AudioContext:fake.AC };
  let fail = true;
  globalThis.fetch = async url => ({ ok:!fail, status:fail ? 404 : 200, arrayBuffer:async () => ({ name:/fx-(\w+)\.mp3\?v=sfx2/.exec(url)?.[1] }) });
  console.warn = () => {};
  try {
    const S = await import('../src/sfx.js?sfx2-test');
    S.AUDIO.sfx = .55; S.AUDIO.sfxOn = true; S.AUDIO.on = true;
    S.unlock();
    assert.equal(S.playBattleSound('blade', .25), false, 'not loaded: the caller plays the synthesised sound');
    await new Promise(r => setTimeout(r, 20));
    assert.equal(S.playBattleSound('blade', .25), false, 'every file failed: still the synthesised sound, no throw');
    await new Promise(r => setTimeout(r, 20));
    fail = false;
    assert.equal(S.warmBattleFx(), 11);
    await new Promise(r => setTimeout(r, 20));
    const ac = fake.AC.last, near = (a, b) => Math.abs(a - b) < 1e-9;
    const book = (kind, secs) => { const n = fake.starts.length; assert.equal(S.playBattleSound(kind, secs), true, kind); return fake.starts.slice(n); };
    const [a] = book('blade', .5);
    assert.ok(near(a.when + S.BATTLE_FX_HIT[a.name], ac.currentTime + .5), 'the cut lands on the blow');
    assert.equal(book('blade', .5).length, 0, 'struck together = one sound');
    for (const time of [.590,.645,.700,.755]) assert.equal(book('club',time).length,1,'separate Wukong contacts');
    const cuts = [a.name];
    for (const t of [1, 2, 3, 4, 5]) cuts.push(book('blade', t)[0].name);
    assert.deepEqual(cuts, ['s1', 's2', 's3', 's1', 's2', 's3'], 'in turn, never the same twice running');
    const thunder = book('thunder', 7);
    assert.deepEqual(thunder.map(s => s.name), ['t2', 't1']);
    assert.ok(near(thunder[0].when, ac.currentTime + 7 - .2) && near(thunder[1].when, ac.currentTime + 7), 'the arc leads, the strike lands');
    const [late] = book('laser', 0);
    assert.ok(near(late.when, ac.currentTime) && near(late.offset, S.BATTLE_FX_HIT.l1), 'booked late: cut into the file so the blow is on time');
    assert.ok(S.battleSoundLead('nova') >= S.BATTLE_FX_HIT.b3);
    const level = () => { const before = fake.gains.length; book('boom', 9 + fake.starts.length); return fake.gains[before].gain.value; };
    const full = level(); S.AUDIO.sfx = .22; assert.ok(near(level() / full, .22 / .55), 'the effects slider rules');
    S.AUDIO.sfx = .55;
    for (const off of ['sfxOn', 'on']) { S.AUDIO[off] = false; const n = fake.starts.length; assert.equal(S.playBattleSound('boom', 60), false); assert.equal(fake.starts.length, n, off + ' off = nothing booked'); S.AUDIO[off] = true; }
  } finally { globalThis.window = saved.window; globalThis.fetch = saved.fetch; console.warn = saved.warn; }
});

test('SFX2 wiring: loaded on battle entry, booked by the drawing\'s own hit, the name stays heard', () => {
  assert.ok(ui.includes("if (typeof warmBattleFx === 'function') warmBattleFx();"));
  assert.ok(ui.includes('bookBlowSound(blowKey, Math.max(0, timing.hit - elapsed), blow);'));
  assert.ok(ui.includes('if (blow) spec.onImpact = ms => playBlow(blow, ms);'), 'arena paths');
  assert.ok(ui.includes('if (blow) p.onImpact = ms => playBlow(blow, ms);'), 'recipes');
  assert.ok(ui.includes('finally { if (blow && !sounded) playBlow(blow); }'), 'nothing drawn = it still plays');
  assert.equal((fx.match(/spec\.onImpact\?\.\(/g) || []).length, 2);
  assert.match(read('src/sfx.js'), /if \(rule\.prio >= 2\) duckBattleFx\(el\);/);
  assert.match(read('index.html'), /"\.\/src\/battle-sound\.js": "\.\/src\/battle-sound\.js\?v=20261225-sfx2b1-hit1fx-contact27"/);
  // every module this round changed has a new cache id (a cached old sfx.js would not have the names ui.js now imports)
  for (const m of ['sfx', 'ui', 'battle-fx']) assert.match(read('index.html'), new RegExp(`"\\./src/${m}\\.js": "[^"]*-sfx2b1[-"]`), m);
});

// SFX2 B2: the robot / alien versions of seven move names, made from the recordings in git by the script (never on top of themselves)
test('SFX2 B2: seven robot / alien move names TH + EN, a new voice cache id, the script reads only the untouched recordings', async () => {
  const script = read('scripts/sfx2-robot-voices.py');
  assert.match(script, /ORIGIN = 'a10cbd54'/);
  assert.ok(script.includes("['git', '-C', str(GAME), 'show', f'{ORIGIN}:{name}']"));
  const ids = ['boss-colMove8', 'guard-cyberhell', 'boss-scanBeam', 'boss-phishingFlood', 'boss-deleteRow', 'boss-gateRush', 'boss-colMove7'];
  for (const id of ids) {
    assert.ok(script.includes(`'${id}':`), id);
    for (const lang of ['th', 'en']) assert.ok(existsSync(new URL(`../audio/voice/skill-${lang}-${id}.mp3`, import.meta.url)), lang + ' ' + id);
  }
  for (const kept of ['revokeBolt', 'logSweep', 'crew-boon']) assert.ok(!script.includes(`'boss-${kept}':`) && !script.includes(`'${kept}':`), 'kept as recorded: ' + kept);
  assert.equal((await import('../src/sfx.js')).VOICE_VER, 'sfx2');
  assert.match(read('index.html'), /"\.\/src\/sfx\.js": "[^"]*-sfx2b2-/);
});
