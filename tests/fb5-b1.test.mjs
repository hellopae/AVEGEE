// FB5-B1 (owner clip 20 Dec 23:40): BV1a attack/hurt voices audible + every battle event wired, BV1b the move name slot ("team-name"),
// BV2 a crew member's drawn cast plays as the card fades, BV3 flame charge = a ram wrapped in fire that bursts ON the foe, BV4 hurt waits for the blow.
// The moving parts that need a browser (hurt delay, fire on the runner) are measured by scripts/fb5-b1-evidence.py; this file holds the rules and the wiring.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const created = [], played = [];
class FakeAudio {
  constructor(url) { created.push(this); this.url = url; this._vol = 1; this.paused = true; this.ended = false; this.preload = ''; this.currentTime = 0; this.playCalls = 0; this.pauseCalls = 0; this.ls = {}; }
  get volume() { return this._vol; }
  set volume(v) { this._vol = v; }
  play() { this.paused = false; this.ended = false; this.playCalls++; played.push(this); return Promise.resolve(); }
  pause() { this.paused = true; this.pauseCalls++; }
  addEventListener(n, f) { (this.ls[n] ||= []).push(f); }
  removeEventListener(n, f) { this.ls[n] = (this.ls[n] || []).filter(x => x !== f); }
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

const S = await import('../src/sfx.js');
const { AUDIO, YAMA_VOICE, VOICE_RULES, VOICE_GROUPS, playYamaVoice, resetYamaVoice } = S;
const TAKES = YAMA_VOICE.th;   // frozen table: a recording is simulated by swapping in a copy
const noName = () => { const { 'team-name':_gone, ...rest } = TAKES; YAMA_VOICE.th = rest; };   // before the recording existed
const withName = () => { YAMA_VOICE.th = TAKES; };
const reset = () => { created.length = 0; played.length = 0; timers.length = 0; resetYamaVoice(); Object.assign(AUDIO, { on: true, sfxOn: true, bgmOn: true, sfx: 0.55 }); YAMA_VOICE.th = TAKES; };
let clock = 1e6; const now = () => clock;
const ui = readFileSync('src/ui.js', 'utf8');

test('BV1a: attack / hurt shout most of the time (chance >= .6, cooldown <= 2 s) and never talk over a move voice (prio 1)', () => {
  for (const ev of ['attack', 'hurt']) {
    const r = VOICE_RULES[ev];
    assert.ok(r.chance >= .6 && r.chance <= 1, `${ev} chance ${r.chance}`);
    assert.ok(r.cooldown <= 2000 && r.cooldown >= 1200, `${ev} cooldown ${r.cooldown}`);
    assert.equal(r.prio, 1, `${ev} stays below the prio 2 move voices`);
  }
  reset();
  assert.equal(playYamaVoice('fire', 'th', { now }), true); flush();
  assert.equal(playYamaVoice('hurt', 'th', { now, rand: () => 0 }), false, 'a hit grunt does not cut the move name');
});

test('BV1a: every battle event of the voice table is called from the fight code (fire, ice, team-name, team-start, team-finish, attack, hurt, win, lose)', () => {
  for (const ev of VOICE_GROUPS.battle) {
    const direct = ui.includes(`yamaVoice('${ev}')`) || ui.includes(`yamaVoice(${ev === 'win' || ev === 'lose' ? 'b.over' : 'k'})`);
    assert.ok(direct || ev === 'hurt', `${ev} has a call site`);
  }
  assert.ok(ui.includes("yamaVoice('team-name')") && ui.includes("yamaVoice('team-start')") && ui.includes("yamaVoice('team-finish')"));
  assert.ok(ui.includes('yamaHurtVoice()'), 'hurt goes through yamaHurtVoice');
  assert.ok(/else if \(k === 'atk' && \(g\.battle\.actorId \|\| 'you'\) === 'you'\) yamaVoice\('attack'\)/.test(ui), 'a plain swing outside the melee path shouts too');
  assert.deepEqual([...VOICE_GROUPS.battle].filter(e => !YAMA_VOICE.th[e]), [], 'every battle event has a recording');
});

test('BV1b: team-name still degrades safely: no recording in the table = silent, no Audio created, team-start plays at once', () => {
  reset(); noName();
  assert.equal(VOICE_RULES['team-name'].prio, 2); assert.equal(VOICE_RULES['team-start'].after, 'team-name');
  assert.equal(playYamaVoice('team-name', 'th', { now }), false); flush();
  assert.equal(created.length, 0, 'no request for a file that does not exist');
  assert.equal(playYamaVoice('team-start', 'th', { now }), true); flush();
  assert.equal(played.length, 1); assert.match(played[0].url, /yama-th-team-start-[AB]\.mp3/);
});

test('BV1b: with a recording the name plays first and team-start waits for it to end (never cuts it)', () => {
  reset(); withName();
  assert.equal(playYamaVoice('team-name', 'th', { now }), true); flush();
  assert.equal(played.length, 1); assert.match(played[0].url, /yama-th-team-name-A\.mp3/);
  const name = played[0];
  assert.equal(playYamaVoice('team-start', 'th', { now }), true);   // (no flush: the fake timers would also fire the safety timer)
  assert.equal(played.length, 1, 'team-start is waiting, the name is still playing');
  assert.equal(name.pauseCalls, 0);
  name.finish();
  assert.equal(played.length, 2); assert.match(played[1].url, /yama-th-team-start-[AB]\.mp3/);
  assert.equal(name.pauseCalls, 0, 'the name was never cut');
  // the safety timer: a browser that never fires `ended` still gets the line
  reset(); withName();
  playYamaVoice('team-name', 'th', { now }); playYamaVoice('team-start', 'th', { now });
  assert.equal(played.length, 1); flush();
  assert.equal(played.length, 2, 'safety timer released team-start');
  // the closing blow (prio 2, no `after`) still cuts whatever is playing
  const open = played.at(-1); assert.equal(playYamaVoice('team-finish', 'th', { now }), true); flush();
  assert.equal(open.pauseCalls, 1);
  YAMA_VOICE.th = TAKES;
});

test('BV1b: the name is spoken before "พร้อมกันนะ" at the start of the move', () => {
  assert.ok(ui.indexOf("yamaVoice('team-name')") < ui.indexOf("yamaVoice('team-start')"));
  assert.ok(existsSync('audio/voice/yama-th-team-name-A.mp3') && YAMA_VOICE.th['team-name'].join() === 'team-name-A', 'the owner\'s recording is in the folder AND in the table');
});

test('BV2: a crew member\'s drawn cast starts as the card fades (the effect\'s charge), not under the card', () => {
  assert.ok(/crewCast\.at = Date\.now\(\) \+ \(cutMs \? Math\.max\(0, cutMs - 130\) : 0\)/.test(ui));
  assert.ok(/dash\?\.poseAt\|\|\(crewCast\.phaseAt===phaseAt\?crewCast\.at:phaseAt\)/.test(ui), 'the attack atlas entry reads it');
  const set = ui.indexOf('crewCast.phaseAt = phaseAt;'), paintAfter = ui.indexOf('startMoveFx(\'you\', k, cutMs ? cutMs - 120 : 0, cutMs)', set);
  assert.ok(set > 0 && paintAfter > set, 'set before the effect starts');
});

test('BV3: flame charge = a ram: it runs 340 ms, hits 60 ms after arriving, and stops against the foe (8 px gap)', async () => {
  const { planDash, dashTiming, createDashSequence } = await import('../src/battle-dash.js');
  const t = dashTiming({ contact: 60, pose: 900, leadIn: 1300, travel: 340 });
  assert.equal(t.arrive - t.launch, 340); assert.equal(t.hit - t.arrive, 60); assert.ok(t.returning > t.hit && t.end > t.returning);
  const delta = planDash({ l:100, r:140, t:300, b:340 }, { l:200, r:260, t:290, b:350 }, 8, null, null);
  assert.equal(100 + 40 + delta.x + 8, 200, 'his front edge ends 8 px from the foe\'s edge = touching');
  const seen = []; let pos = null;
  const run = createDashSequence({ timing:t, delta:{ x:delta.x, y:delta.y }, origin:null, onPosition:p => { pos = p; }, onPose:() => seen.push(['pose', pos.x]), onHit:() => seen.push(['hit', pos.x]), onReturn:() => seen.push(['return']), onFinish:() => seen.push(['finish', pos.x]) });
  for (let ms = 0; ms <= t.end + 20; ms += 16) run(ms);
  assert.deepEqual(seen.map(s => s[0]), ['pose', 'hit', 'return', 'finish']);
  assert.equal(seen[1][1], delta.x, 'the hit lands when he is AT the foe');
  assert.equal(seen[3][1], 0, 'and he is home again at the end');
  assert.ok(ui.includes("charge ? { travel:340 } : {}") && ui.includes('charge ? 60 :'));
});

test('BV3: the fire rides on the runner and bursts on the foe (no ball thrown from a hand)', async () => {
  const fx = readFileSync('src/battle-fx.js', 'utf8'), map = await import('../src/battle-fx-map.js'), mod = await import('../src/battle-fx.js').catch(() => null);
  assert.ok(map.RECIPE_IDS.includes('fire_wrap') && map.RECIPE_META.fire_wrap.hit === 0);
  if (mod) assert.deepEqual([...map.RECIPE_IDS].sort(), [...mod.IMPLEMENTED_RECIPES].sort());
  const wrap = fx.slice(fx.indexOf('R.fire_wrap = X'), fx.indexOf('R.fire_charge = X'));
  assert.ok(wrap.includes('const P = () =>') && /x:k => P\(\)\.x/.test(wrap), 'positions are read from the runner every frame');
  const rush = fx.slice(fx.indexOf('if (X.opts.rush) {'), fx.indexOf('for (let i = 0; i < 6; i++)', fx.indexOf('if (X.opts.rush) {')));
  assert.ok(rush.includes('fireBlast(t') && !rush.includes('fireFlight'), 'the rush branch bursts on the target only');
  assert.ok(ui.includes("recipe === 'fire_charge' && dash?.side === 'you' && dash.key === 'you' ? { rush:true } : {}") && ui.includes('...rushOpt,'));
  assert.ok(/action === 'flameCharge' && !reduced && !displayOnly/.test(ui) && ui.includes("recipe:'fire_wrap'"), 'the wrap starts with the run');
});

test('BV4: hurt pose / hit points / numbers / sound / voice wait for the blow in BOTH enemy-turn paths (hold -> paint -> release after the cue)', () => {
  const holds = [...ui.matchAll(/holdFoeHurt\(/g)].length, releases = [...ui.matchAll(/releaseFoeHurt\(/g)].length;
  assert.ok(holds >= 3 && releases >= 3, `${holds} holds / ${releases} releases (definition + 2 turn paths each)`);
  for (const marker of ['holdFoeHurt(nb.mid?.youHp)', 'holdFoeHurt(vitalsBeforeFoe.you?.hp, vitalsBeforeFoe)']) {
    const h = ui.indexOf(marker); assert.ok(h > 0, marker);
    const p = ui.indexOf('paint();', h), r = ui.indexOf('releaseFoeHurt(', p), c = ui.indexOf('startActionCue(', p), rLast = ui.indexOf('releaseFoeHurt(', c);
    assert.ok(h < p && p < r, 'paint comes between hold and release');
    assert.ok(c > 0 && rLast > c, 'a release follows the camera cue (cueImpactDate = the cue\'s impact moment = the number\'s moment)');
  }
  assert.ok(/sfx\('hurt'\); yamaHurtVoice\(\);   \/\/ VO1: the sound \+ voice belong to the blow/.test(ui), 'sound + voice are released with the impact');
  assert.ok(/struck: foeHurtLate\(\) \? null : 'you'/.test(ui), 'no struck shake before the blow');
  assert.ok(ui.includes('const hurtLate = hp?.hurtAt > Date.now()') && ui.includes('&& !hurtLate);'), 'the static hurt picture waits too');
  assert.ok(ui.includes('if (phase === \'foe\' && foeHurt.phaseAt === phaseAt && foeHurt.at) return foeHurt.at;'), 'every flinch of the team starts at the impact');
  assert.ok(ui.includes('const shownMorale = view.hurtAt'), 'teammates\' bars drop with the blow');
});

test('FB5-B1: cache ids carry the bump (-fb5b1 before -cb1) on every touched module', () => {
  const html = readFileSync('index.html', 'utf8');
  for (const m of ['ui', 'sfx', 'battle-fx', 'battle-fx-map']) {
    const lines = html.split('\n').filter(l => l.includes(`src/${m}.js?v=`) && l.includes('-cb1"'));
    assert.ok(lines.length >= 1 && lines.every(l => /-fb5b1(?:-sf1)?-cb1"/.test(l)), `${m}.js`);
  }
});
