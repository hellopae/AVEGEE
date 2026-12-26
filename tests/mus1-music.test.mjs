// MUS1 (owner 26 Dec) - eleven Suno Pro songs: which one plays when, what is left in audio/, and what stays in memory.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

// ---------- a browser just big enough for sfx.js ----------
const made = [], revoked = [], store = {};
let now = 0;
const timers = new Map(); let timerId = 1;
class FakeAudio {
  constructor() { made.push(this); this.paused = true; this.volume = 1; this.currentTime = 0; this.src = ''; this.plays = 0; this.released = false; }
  play() { this.paused = false; this.plays++; return Promise.resolve(); }
  pause() { this.paused = true; }
  removeAttribute(name) { if (name === 'src') { this.src = ''; this.released = true; } }
  load() {}
}
globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
globalThis.Audio = FakeAudio;
globalThis.Image ??= class {};
globalThis.document = { hidden: false, documentElement: {}, addEventListener() {}, removeEventListener() {} };
globalThis.addEventListener = () => {};
globalThis.window = { AudioContext: class { constructor() { this.state = 'running'; } resume() {} suspend() {} }, requestIdleCallback: fn => fn() };
Object.defineProperty(globalThis, 'performance', { value: { now: () => now }, configurable: true });
globalThis.setInterval = fn => { const id = timerId++; timers.set(id, fn); return id; };
globalThis.clearInterval = id => { timers.delete(id); };
URL.createObjectURL = () => `blob:${made.length}-${Math.random()}`;
URL.revokeObjectURL = url => { revoked.push(url); };
const advance = ms => { for (let t = 0; t < ms; t += 40) { now += 40; for (const fn of [...timers.values()]) fn(); } };

const S = await import('../src/sfx.js');
const P = await import('../src/bgm-pick.js');
const { createGame } = await import('../src/game.js');
const { ZONE_EVENTS } = await import('../src/data.js');
const { storyOf } = await import('../src/story.js');
const { AUDIO } = S;

const SONGS = ['bgm-title', 'bgm-zone', 'bgm-zone-asia', 'bgm-zone-west', 'bgm-zone-cyberhell',
  'bgm-battle1', 'bgm-battle2', 'bgm-boss1', 'bgm-boss2', 'bgm-trial', 'bgm-story'];
const ZONES = ['th', 'asia', 'west', 'cyberhell'];
const src = key => S.BGM_FILES[key];
const el = key => [...made].reverse().find(a => a.src === src(key));
const playing = () => made.filter(a => !a.paused);
const only = key => { assert.deepEqual(playing().map(a => a.src), [src(key)], `only ${key} plays`); assert.ok(Math.abs(playing()[0].volume - AUDIO.bgm) < 1e-9); };
const play = async key => { await S.bgm(key); advance(1200); };

// ---------- the files ----------
// BS1 + BS2: the sung pieces of Lung Chaew (src/boat-song.js) lie beside the eleven songs - cut from five more Suno Pro files, their comment kept
const POEM_IDS = { th: 'e69d5cc7', asia: 'dd02ad14', west: 'ab738e7e', cyberhell: '2eb69538' };   // one source song per zone
const BOAT = ['boat-hum', 'boat-song', ...Object.keys(POEM_IDS).flatMap(z => [1, 2, 3, 4].map(n => `boat-poem-${z}-${n}`))];
test('audio/ holds exactly the eleven new songs and the eighteen boat pieces: no free-plan Suno file and no old battle song is left', () => {
  const files = readdirSync('audio').filter(f => !['sfx', 'voice', '.DS_Store'].includes(f)).sort();
  assert.deepEqual(files, [...SONGS, ...BOAT].map(k => `${k}.mp3`).sort());
  const ids = new Set();
  for (const f of files) {
    const head = readFileSync(`audio/${f}`).subarray(0, 4096).toString('latin1');
    for (const banned of ['3264724a', '7f8f0c7a']) assert.ok(!head.includes(banned), `${f} is the free-plan file ${banned}`);
    const m = head.match(/made with suno; created=2026-12-26T[\d:]+Z; id=([0-9a-f-]{36})/);
    assert.ok(m, `${f} keeps its Suno Pro comment (proof of the licence)`);
    if (f.startsWith('bgm-')) ids.add(m[1]);
    else assert.equal(m[1].slice(0, 8), POEM_IDS[f.match(/^boat-poem-(\w+)-\d/)?.[1]] ?? '4a5a5bea', `${f} comes from the owner's boat recording`);
  }
  assert.equal(ids.size, SONGS.length, 'eleven different songs');
});

test('every song is listed once, with its own release id, and the file is there', () => {
  assert.deepEqual(Object.keys(S.BGM_FILES).sort(), [...SONGS].sort());
  for (const [k, url] of Object.entries(S.BGM_FILES)) {
    assert.equal(url, `audio/${k}.mp3?v=mus1`);
    assert.ok(existsSync(`audio/${k}.mp3`));
  }
});

// ---------- zones ----------
test('each of the four zones has its own song', () => {
  assert.deepEqual(ZONES.map(zone => P.bgmFor({ zone })), ['bgm-zone', 'bgm-zone-asia', 'bgm-zone-west', 'bgm-zone-cyberhell']);
});

// ---------- ordinary fights ----------
test('ordinary fights take battle1 / battle2 in turn; one fight keeps its song through every wave and the sound button', () => {
  const g = createGame();
  const keys = [];
  for (let i = 0; i < 6; i++) {
    g.battle = null;
    assert.ok(g.startFrontierBattle(), 'a real frontier fight starts');
    keys.push(P.bgmFor(g));
    assert.equal(P.bgmFor(g), keys[i], 'asked again: same song');
    g.battle.wave++; g.battle.foes = [{ sp: 'spirit7' }];
    assert.equal(P.bgmFor(g, 'bgm-trial'), keys[i], 'a later wave (and the sound button) keeps it');
  }
  for (let i = 1; i < keys.length; i++) assert.notEqual(keys[i], keys[i - 1], 'never the same ordinary song twice running');
  assert.deepEqual([...new Set(keys)].sort(), ['bgm-battle1', 'bgm-battle2']);
  g.battle = { kind: 'zoneBoss', zone: 'asia', foes: [] };
  assert.equal(P.bgmFor(g), 'bgm-boss1');
  g.battle = { kind: 'frontier', zone: 'th', foes: [{ sp: 'spirit7' }] };
  assert.notEqual(P.bgmFor(g), keys.at(-1), 'a boss fight in between does not make the next ordinary fight repeat');
});

// ---------- bosses ----------
const eventBattle = (zone, k) => {
  const ev = ZONE_EVENTS[zone].find(e => e.k === k);
  assert.ok(ev, `${zone} has the event ${k}`);
  return { kind: 'zoneEvent', zone, eventKey: k, foes: ev.waves?.[0] || ev.foes || [ev.foe] };
};
test('zone bosses take boss1', () => {
  const g = createGame();
  for (const zone of ['asia', 'west']) {
    g.battle = null; g.zone = zone; g.bossGuarding[zone] = false; g.zoneCases[zone] = 40;
    g.zoneEvents[zone] = Object.fromEntries(ZONE_EVENTS[zone].map(e => [e.k, 'cleared']));
    assert.ok(g.startZoneBoss(), `${zone}: the real zone boss fight starts`);
    assert.equal(P.bgmFor(g), 'bgm-boss1', zone);
  }
  assert.equal(P.battleBgm(eventBattle('th', 'thBorderBoss')), 'bgm-boss1', 'Zone 1 zone boss (Yomathat)');
  g.battle = null; g.startYamaFight();
  assert.equal(P.bgmFor(g), 'bgm-boss1', "Yama's father");
});

test('border bosses take boss2 from the first wave, and so does every stage of the last battle', () => {
  const breach = createGame();
  assert.equal(P.battleBgm({ kind: 'frontierBreach', zone: 'th', wave: 1, foes: breach.frontierBreachFoes(1) }), 'bgm-boss2');
  for (const [zone, k] of [['asia', 'asiaRageBreach'], ['west', 'westVampireBreach'], ['cyberhell', 'cyberBreach']])
    assert.equal(P.battleBgm(eventBattle(zone, k)), 'bgm-boss2', `${k} - wave 1 has no boss yet, the border boss comes later`);
  for (const zone of ZONES) {
    const trial = ZONE_EVENTS[zone].find(e => e.challenge);
    if (trial) assert.equal(P.battleBgm(eventBattle(zone, trial.k)), 'bgm-boss2', `${zone} frontier trial ends with the border boss`);
  }
  for (const encounter of ['minion:1', 'minion:4', 'boss'])
    assert.equal(P.battleBgm({ kind: 'zoneEvent', zone: 'cyberhell', eventKey: 'cyberFinal', encounter, foes: [{ sp: 'spirit7' }] }), 'bgm-boss2', encounter);
});

test('every event of the game is ranked: demon groups are ordinary, named bosses take boss1, border bosses boss2', () => {
  const by = { ordinary: [], boss: [], border: [] };
  for (const zone of ZONES) for (const ev of ZONE_EVENTS[zone]) by[P.battleRank({ kind: 'zoneEvent', zone, eventKey: ev.k })].push(ev.k);
  for (const k of ['prisonBreak']) assert.ok(by.ordinary.includes(k), k);
  for (const k of ['sitaHanuman', 'khunPhaen', 'thBorderBoss', 'asiaWukong', 'westLoki']) assert.ok(by.boss.includes(k), k);
  // Arunadet's test is flagged on the live foe (game.js startDevaTest), not in the event table
  assert.equal(P.battleRank({ kind: 'devaTest', zone: 'th', foes: [{ sp: 'boss-tester-th', boss: true }] }), 'boss');
  for (const k of ['frontierBreach', 'asiaRageBreach', 'westVampireBreach', 'cyberBreach', 'cyberFinal']) assert.ok(by.border.includes(k), k);
});

// ---------- cutscenes ----------
test('every cutscene listed for bgm-story exists', () => {
  for (const key of P.STORY_BGM) assert.ok(storyOf(key)?.pages?.length, key);
  assert.ok(P.isStoryBgm('sita-return-hold'));
  assert.ok(!P.isStoryBgm('th'), 'the fight interlude keeps the boss song');
  assert.ok(!P.isStoryBgm('boatman-first'));
});

// ---------- playing ----------
test('end of a fight goes back to the song of the zone Yama is in, where it stopped', async () => {
  AUDIO.on = true; AUDIO.bgm = 0.22; S.unlock();
  const g = createGame(); g.zone = 'asia';
  await play(P.bgmFor(g)); only('bgm-zone-asia');
  el('bgm-zone-asia').currentTime = 33;
  g.startFrontierBattle();
  const fight = P.bgmFor(g);
  await play(fight); only(fight);
  g.battle = null;
  await play(P.bgmFor(g)); only('bgm-zone-asia');
  assert.equal(el('bgm-zone-asia').currentTime, 33);
});

test('another zone: the old zone song leaves memory and comes back at the same place', async () => {
  await S.preloadBgm('bgm-zone-asia').catch(() => {});
  const asia = el('bgm-zone-asia') || made.find(a => a.src === src('bgm-zone-asia'));
  asia.currentTime = 47;
  const before = revoked.length;
  await play('bgm-zone-west'); only('bgm-zone-west');
  assert.ok(asia.released, 'the element of the zone left behind is emptied');
  assert.equal(revoked.length, before, 'HIT2: the downloaded file stays - only a blob can be sought on a server without Range');
  await play('bgm-zone-asia'); only('bgm-zone-asia');
  assert.equal(el('bgm-zone-asia').currentTime, 47);
  assert.equal(made.filter(a => a.src.includes('bgm-zone')).length, 1, 'one zone song at a time');
});

test('a song that fails to load gives way to the Zone 1 song, and is tried again next time', async () => {
  await S.bgm('bgm-boss2');
  const broken = el('bgm-boss2');
  broken.onerror(); advance(1200);
  assert.deepEqual(playing().map(a => a.src), [src('bgm-zone')]);
  await S.bgm('bgm-boss1'); advance(1200);
  await play('bgm-boss2');
  assert.notEqual(el('bgm-boss2'), broken, 'a new element asks for the file again');
});

test('music switched off: silent in every scene', async () => {
  AUDIO.bgmOn = false;
  for (const key of SONGS) { await S.bgm(key); advance(200); for (const a of made) assert.ok(a.paused || a.volume === 0, `${key}: ${a.src}`); }
  AUDIO.bgmOn = true; S.syncBgm();
});

test('play() is called inside the click for every song (Brave): nothing is awaited first', () => {
  S.stopBgm(); advance(1200);
  for (const key of SONGS) {
    S.bgm(key);
    assert.ok(made.find(a => a.src === src(key) && a.plays > 0 && !a.paused), key);
  }
});

// ---------- loading ----------
test('loading: the only music of the first page is the title, and it does not hold the loading page; in the background only this zone and the next fight song', () => {
  const code = readFileSync('src/preload.js', 'utf8');
  const asked = [...code.matchAll(/['"`]audio:([^'"`]*)['"`]/g)].map(m => m[1]).filter(Boolean);
  assert.deepEqual(asked, ['${zoneBgm(zone)}', '${nextBattleBgm()}']);
  assert.match(code, /if \(boot && !owner\) \{[\s\S]*warmBgmFile\('bgm-title'\)/);
  assert.deepEqual([...code.matchAll(/warmBgmFile\('([^']+)'\)/g)].map(m => m[1]), ['bgm-title']);
});

test('no screen asks for a zone or fight song by name: they all go through bgmFor', () => {
  const ui = readFileSync('src/ui.js', 'utf8');
  assert.deepEqual([...ui.matchAll(/\bbgm\('([^']+)'\)/g)].map(m => m[1]).filter(k => !['bgm-title', 'bgm-trial', 'bgm-story'].includes(k)), []);
});

test('HIT2: asking for a zone song takes the whole file behind the game, once, and the way back plays that file from where it stopped', async () => {
  const real = globalThis.fetch;
  let asked = 0;
  globalThis.fetch = async url => { if (String(url).includes('bgm-zone-cyberhell')) asked++; return { ok:true, blob:async () => new Blob(['music'], { type:'audio/mpeg' }) }; };
  try {
    await play('bgm-zone-cyberhell'); only('bgm-zone-cyberhell');
    S.preloadBgm('bgm-zone-cyberhell').catch(() => {});   // the background tier of preload.js asks for it too
    await new Promise(done => setTimeout(done, 20));
    assert.equal(asked, 1, 'one download');
    const first = made.findLast(a => a.src === src('bgm-zone-cyberhell') && !a.released);
    first.currentTime = 25;
    await play('bgm-zone');
    await play('bgm-zone-cyberhell');
    const back = made.findLast(a => a.src.startsWith('blob:') && !a.paused);
    assert.ok(back, 'the song comes back from the downloaded file');
    assert.equal(back.currentTime, 25);
  } finally { globalThis.fetch = real; }
});

test('the border / final boss court plays the court song and gives the zone its song back when it closes', () => {
  const ui = readFileSync('src/ui.js', 'utf8');
  const court = ui.slice(ui.indexOf('function openBossJustice()'), ui.indexOf('function showBossJusticeMapStatus'));
  assert.equal((court.match(/bgm\('bgm-trial'\);openDlg\(/g) || []).length, 2);
  assert.equal((court.match(/onDlgClose\(\(\) => sceneMusic\(\)\)/g) || []).length, 2);
  assert.doesNotMatch(court, /pauseForDlg\(\);sceneMusic\(\)/);
});

