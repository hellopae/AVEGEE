// FB5-SF1 (owner 21 Dec: "attack / hurt voices still never play", "the border demons make no sound")
//  SF1  a voice file that fails to load used to keep the voice channel "busy" for ever (an <audio> that failed has paused:false, ended:false)
//       -> every attack / hurt shout was dropped. Failed lines are now ignored, logged (VOICE_FAILS + console.warn), and a stale line times out.
//  SF2  monster attack / hurt sounds: 5 families x {attack,hurt} x {A,B} CC0 files, credits file, wiring in ui.js.
// Browser behaviour (real frontier fights in Chromium / Chrome / Brave) is measured by scripts/fb5-sf1-evidence.py; this file holds the rules and the wiring.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';

const created = [], played = [];
class FakeAudio {
  constructor(url) { created.push(this); this.url = url; this._vol = 1; this.paused = true; this.ended = false; this.error = null; this.duration = NaN; this.preload = ''; this.currentTime = 0; this.ls = {}; }
  get volume() { return this._vol; }
  set volume(v) { if (!(v >= 0 && v <= 1)) throw new RangeError('volume ' + v); this._vol = v; }
  play() { this.paused = false; this.ended = false; played.push(this); return this.rejectWith ? Promise.reject(this.rejectWith) : Promise.resolve(); }
  pause() { this.paused = true; }
  addEventListener(n, f) { (this.ls[n] ||= []).push(f); }
  removeEventListener(n, f) { this.ls[n] = (this.ls[n] || []).filter(x => x !== f); }
  fail(code = 4) { this.error = { code }; (this.ls.error || []).slice().forEach(f => f()); }   // what Chrome does for a 404: error set, paused stays false
  finish() { this.paused = true; this.ended = true; (this.ls.ended || []).slice().forEach(f => f()); }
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
const warns = []; console.warn = (...a) => warns.push(a.join(' '));

const S = await import('../src/sfx.js');
const { AUDIO, VOICE_FAILS, FOE_SFX_GROUPS, FOE_SFX_KINDS, FOE_SFX_TAKES, FOE_SFX_VER, foeSfxUrl, foeSoundGroup, playFoeSfx, warmFoeSfx, resetFoeSfx, playYamaVoice, resetYamaVoice, playSkillVoice } = S;
const reset = () => { created.length = 0; played.length = 0; timers.length = 0; warns.length = 0; VOICE_FAILS.length = 0; resetYamaVoice(); resetFoeSfx(); Object.assign(AUDIO, { on: true, sfxOn: true, bgmOn: true, sfx: 0.55 }); };
let clock = 1e6; const now = () => clock;
const ui = readFileSync('src/ui.js', 'utf8');
const sfxSrc = readFileSync('src/sfx.js', 'utf8');

// ---------------- SF1
test('SF1: a skill voice that failed to load (404) does not keep Yama\'s attack / hurt shouts blocked', () => {
  reset();
  assert.ok(playSkillVoice('laborJudgment', 'th'), 'the skill line is scheduled');
  const broken = created.find(a => /skill-th-laborJudgment/.test(a.url));
  assert.ok(broken && !broken.paused, 'it is "playing" (play() was called)');
  broken.fail();                                       // Chrome: paused stays false, ended stays false, error = 4
  assert.equal(VOICE_FAILS.length, 1, 'the failure is recorded');
  assert.ok(warns.some(w => /\[voice\].*skill-th-laborJudgment.*load error 4/.test(w)), 'and one console.warn leaves a trace in DevTools');
  clock += 5000;
  assert.equal(playYamaVoice('attack', 'th', { rand: () => 0, now }), true, 'attack shout plays right after');
  flush();
  assert.ok(played.some(a => /yama-th-attack-/.test(a.url)), 'the attack file was played');
});

test('SF1: a rejected play() frees the channel at once and is logged; a line that never ends frees it after its own length + 1.5 s', async () => {
  reset();
  S.warmYamaVoice('battle', 'th');
  const hurtA = created.find(a => /yama-th-win-A/.test(a.url)); hurtA.rejectWith = Object.assign(new Error('x'), { name: 'NotAllowedError' });
  clock += 5000; assert.equal(playYamaVoice('win', 'th', { rand: () => 0, now }), true); flush();
  await Promise.resolve(); await Promise.resolve();
  assert.ok(VOICE_FAILS.some(f => /play\(\) rejected: NotAllowedError/.test(f.why)), 'rejection recorded');
  clock += 5000; assert.equal(playYamaVoice('attack', 'th', { rand: () => 0, now }), true, 'channel is free after the rejection'); flush();

  // stale: a line that is "playing" for much longer than it is long
  reset(); S.warmYamaVoice('battle', 'th');
  clock += 5000; playYamaVoice('win', 'th', { rand: () => 0, now }); flush();
  const win = played.at(-1); win.duration = 2;
  const realNow = Date.now; Date.now = () => realNow() + 1000;
  clock += 5000; assert.equal(playYamaVoice('attack', 'th', { rand: () => 0, now }), false, 'a 2 s line still counts as playing 1 s in');
  Date.now = () => realNow() + 4000;
  clock += 5000; assert.equal(playYamaVoice('attack', 'th', { rand: () => 0, now }), true, 'but not 4 s in (2 s + 1.5 s)');
  Date.now = realNow; flush();
});

test('SF1 / SFX2: attack / hurt shout four times in ten (owner 25 Dec), one per 3 s at most and never over a move voice (prio 1)', () => {
  assert.match(sfxSrc, /attack:\{ delay:150, prio:1, chance:\.4, cooldown:3000 \}, hurt:\{ delay:0, prio:1, chance:\.4, cooldown:3000 \}/);
});

// ---------------- SF2
test('SF2: foeSoundGroup maps every foe sprite in the game to a family (and boss / unknown fall back sensibly)', () => {
  const g = s => foeSoundGroup({ sp: s });
  for (const s of ['mob-pret', 'mob-pret2', 'mob-krahang', 'mob-pop', 'mob-tanee', 'mob-gaki', 'mob-kasha', 'mob-nukekubi', 'mob-hitodama', 'mob-skeleton', 'soul-nun', 'spirit7', 'mob-q-tale', 'leader-th-possessed']) assert.equal(g(s), 'ghost', s);
  assert.equal(g('mob-werewolf'), 'beast');
  assert.equal(g('boss-cerberus-gate-west'), 'boss');
  for (const s of ['mob-bot', 'mob-bug', 'mob-worm']) assert.equal(g(s), 'cyber', s);
  for (const s of ['mob-cyber-guard', 'mob-cyber-lancer', 'mob-cyber-brute', 'something-new']) assert.equal(g(s), 'demon', s);
  for (const s of ['zone-boss', 'boss-frontier-th', 'hero-boss', 'zone-boss-cyberhell']) assert.equal(g(s), 'boss', s);
  assert.equal(foeSoundGroup({ sp: 'mob-pret', boss: true }), 'boss', 'the boss flag wins');
  assert.equal(foeSoundGroup(undefined), 'demon');
  // every sprite key that MOB.kinds can put into a frontier / mob fight has a real family
  const data = readFileSync('src/data.js', 'utf8'), kinds = [...data.matchAll(/img:'(mob-[a-z0-9-]+)'/g)].map(m => m[1]);
  assert.ok(kinds.length >= 17, 'found the mob sprite keys');
  for (const k of new Set(kinds)) assert.ok(FOE_SFX_GROUPS.includes(g(k)), k);
});

test('SF2: every group has 2 attack + 2 hurt files: real, <= 0.8 s worth of mp3, small, CC0-credited', () => {
  const credits = readFileSync('audio/sfx/CREDITS.md', 'utf8');
  assert.equal(FOE_SFX_GROUPS.length * FOE_SFX_KINDS.length * FOE_SFX_TAKES.length, 20);
  for (const group of FOE_SFX_GROUPS) for (const kind of FOE_SFX_KINDS) for (const take of FOE_SFX_TAKES) {
    const url = foeSfxUrl(group, kind, take), file = `foe-${group}-${kind}-${take}.mp3`;
    assert.equal(url, 'audio/sfx/' + file);
    assert.ok(existsSync(url), url);
    const size = statSync(url).size; assert.ok(size > 1500 && size < 14000, `${file} ${size} bytes (96 kbit/s, <= 0.8 s)`);
    const head = readFileSync(url).subarray(0, 3); assert.ok((head[0] === 0xFF && (head[1] & 0xE0) === 0xE0) || head.toString() === 'ID3', `${file} is an mp3`);
    assert.ok(credits.includes(file), `${file} is listed in CREDITS.md`);
  }
  for (const s of ['CC0', 'opengameart.org', 'kenney']) assert.ok(credits.includes(s), s);
  const rows = credits.split('\n').filter(l => /^\| (ghost|demon|beast|cyber|boss) \|/.test(l));
  assert.equal(rows.length, 20, 'one credit row per file');
  for (const r of rows) assert.ok(/https:\/\/opengameart\.org\/content\/[a-z0-9-]+/.test(r), 'a source page URL: ' + r.slice(0, 40));
});

test('SF2: monster sounds are silent when muted / sfx 0 / unknown group, and request nothing', () => {
  reset();
  Object.assign(AUDIO, { sfxOn: false }); assert.equal(playFoeSfx('attack', 'ghost', { now }), false); assert.equal(created.length, 0);
  Object.assign(AUDIO, { sfxOn: true, sfx: 0 }); assert.equal(playFoeSfx('hurt', 'ghost', { now }), false);
  Object.assign(AUDIO, { sfx: .55 }); assert.equal(playFoeSfx('hurt', 'nope', { now }), false); assert.equal(playFoeSfx('roar', 'ghost', { now }), false);
  assert.equal(created.length, 0, 'no <audio> was made');
  assert.equal(warmFoeSfx(['ghost']) , 4, '2 kinds x 2 takes of one family are fetched on warm'); assert.equal(warmFoeSfx(['nope']), 0);
});

test('SF2: plays the file of the family + kind, volume follows the sfx slider, A / B never twice in a row, several monsters at once = one sound', () => {
  reset();
  clock += 1e4; assert.equal(playFoeSfx('attack', 'beast', { rand: () => 0, now }), true);
  const first = played.at(-1); assert.match(first.url, /^audio\/sfx\/foe-beast-attack-[AB]\.mp3\?v=sf2$/); assert.equal(first.volume, .55);
  assert.equal(playFoeSfx('attack', 'beast', { rand: () => 0, now }), false, 'a second monster striking at the same moment adds nothing');
  first.finish(); clock += 600;
  assert.equal(playFoeSfx('attack', 'beast', { rand: () => 0, now }), true);
  assert.notEqual(played.at(-1).url, first.url, 'the other take');
  played.at(-1).finish(); clock += 600;
  Object.assign(AUDIO, { sfx: .3 }); assert.equal(playFoeSfx('hurt', 'boss', { rand: () => .9, now }), true);
  assert.match(played.at(-1).url, /foe-boss-hurt-B\.mp3\?v=sf2$/); assert.equal(played.at(-1).volume, .3);
  assert.ok(FOE_SFX_VER && sfxSrc.includes("FOE_SFX_VER = 'sf2'"));
});

test('SF2: never over Yama\'s own priority-2 line (a move name, win, verdict) - but over his plain attack / hurt shouts it is fine', () => {
  reset(); S.warmYamaVoice('battle', 'th');
  clock += 1e4; playYamaVoice('fire', 'th', { rand: () => 0, now }); flush();            // prio 2, "playing"
  assert.equal(playFoeSfx('attack', 'ghost', { now }), false, 'Yama is shouting a move name');
  played.at(-1).finish(); clock += 1e4;
  playYamaVoice('attack', 'th', { rand: () => 0, now }); flush();                         // prio 1
  assert.equal(playFoeSfx('hurt', 'ghost', { now }), true, 'a plain shout does not block the monster');
  reset(); S.warmYamaVoice('battle', 'th'); clock += 1e4;
  playYamaVoice('win', 'th', { rand: () => 0, now });                                     // delay 350 -> waiting = pending prio 2
  assert.equal(playFoeSfx('attack', 'ghost', { now }), false, 'a priority-2 line is only scheduled');
});

test('SF2: a monster file that fails to load is logged and does not block the next one', () => {
  reset(); clock += 1e4;
  playFoeSfx('attack', 'cyber', { rand: () => 0, now }); const el = played.at(-1); el.fail();
  assert.ok(VOICE_FAILS.some(f => /foe-cyber-attack-A/.test(f.url)));
  clock += 1e3; assert.equal(playFoeSfx('attack', 'cyber', { rand: () => 0, now }), true, 'the broken <audio> does not count as playing');
});

test('SF2: wiring - the monster strikes (dash pose frame + plain enemy turn), the blow lands on it (dash hit + casts), the battle warms its families', () => {
  assert.ok(ui.includes("playFoeSfx, warmFoeSfx, foeSoundGroup } from './sfx.js'"));
  assert.ok(/warmFoeSfx\(B\.foes\?\.map\(foeSoundGroup\)\)/.test(ui), 'warm on battle open');
  assert.ok(ui.includes("if (side === 'foe' && !displayOnly) foeSfx('attack', key);"), 'attack at the foe dash\'s pose frame');
  assert.ok(ui.includes("foeSfx('attack', attacker?.id);"), 'attack at the plain / group enemy turn');
  assert.ok(/else if \(!displayOnly && b\.dmg\?\.foe > 0\) foeSfx\('hurt', /.test(ui), 'hurt at the dash hit (same instant as the number)');
  assert.ok(/if \(g\.battle\?\.dmg\?\.foe > 0\) \{ const hit = g\.battle\.dmg; setTimeout\(\(\) => foeSfx\('hurt'/.test(ui), 'hurt for casts / items / team moves');
  const hurtHooks = [...ui.matchAll(/foeSfx\('hurt'/g)].length, attackHooks = [...ui.matchAll(/foeSfx\('attack'/g)].length;
  assert.equal(hurtHooks, 3); assert.equal(attackHooks, 2);   // FB8-T3 EV1: the third hurt is Kuroha's fan throwing the last spirits
});

test('SF1/SF2: cache ids carry -sf1 before -cb1 on the two touched modules', () => {
  const html = readFileSync('index.html', 'utf8');
  for (const m of ['ui', 'sfx']) {
    const lines = html.split('\n').filter(l => l.includes(`src/${m}.js?v=`));
    assert.ok(lines.length >= 1 && lines.every(l => /-fb5b1-sf1-cb1(?:-|")/.test(l)), `${m}.js`);
  }
});
