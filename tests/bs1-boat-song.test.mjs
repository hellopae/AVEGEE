// BS1 (owner 26 Dec) - Lung Chaew sings: once when the fourth harbour verse is written, again from the harbour menu; a verse or a hum at each record.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { importMap, readReleaseFile, assertModuleRelease, assertStylesheetRelease } from './helpers/release-imports.mjs';

// ---------- a browser just big enough for sfx.js ----------
const made = [], store = {};
let now = 0;
const timers = new Map(); let timerId = 1;
class FakeAudio {
  constructor() { made.push(this); this.paused = true; this.volume = 1; this.currentTime = 0; this.src = ''; this.ended = false; this.error = null; }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  removeAttribute(name) { if (name === 'src') this.src = ''; }
  load() {}
}
globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
globalThis.Audio = FakeAudio;
globalThis.Image = class { set src(value) {} };
globalThis.document = { hidden: false, documentElement: {}, addEventListener() {}, removeEventListener() {} };
globalThis.addEventListener = () => {};
globalThis.window = { AudioContext: class { constructor() { this.state = 'running'; } resume() {} suspend() {} }, requestIdleCallback: fn => fn() };
Object.defineProperty(globalThis, 'performance', { value: { now: () => now }, configurable: true });
globalThis.setInterval = fn => { const id = timerId++; timers.set(id, fn); return id; };
globalThis.clearInterval = id => { timers.delete(id); };
URL.createObjectURL = () => `blob:${made.length}-${Math.random()}`;
const advance = ms => { for (let t = 0; t < ms; t += 100) { now += 100; for (const fn of [...timers.values()]) fn(); } };

const S = await import('../src/sfx.js');
const Song = await import('../src/boat-song.js');
const B = await import('../src/boatman.js');
const { createGame } = await import('../src/game.js');
const { AUDIO } = S;
S.unlock();

const fresh = () => { const g = createGame(); g.save = () => true; g.onChange = () => {}; return g; };
function standAt(g, zone) {
  g.zone = zone;
  g.zoneTravel.ports[zone] = g.zoneTravel.visited[zone] = true;
  const { x, y } = B.HARBOUR_BELLS[zone];
  Object.assign(g.player, { x, y });
}
/** a sung piece on fake audio: `play` moves the audio clock and the wall clock together */
function run(options = {}) {
  const audio = options.audio === undefined ? new FakeAudio() : options.audio;
  const ended = [];
  const piece = Song.createSongRun({ seconds: 74.04, now: () => now, ...options, audio, onEnd: why => ended.push(why) });
  audio?.play();
  const go = (seconds, moving = true) => {
    for (let i = 0; i < Math.round(seconds * 10); i++) { now += 100; if (moving && audio && !audio.paused) audio.currentTime += 0.1; piece.tick(); }
  };
  return { audio, ended, piece, go };
}

test('the fourth harbour verse plays the song once: reward once, one note, the notice queued behind the scene', () => {
  const g = fresh(), coin = g.coin, zones = Object.keys(B.BOAT_POEMS);
  const out = zones.map(zone => { standAt(g, zone); return Song.recordVerse(g, [0, 1]); });
  assert.deepEqual(out.map(r => r.finale), [false, false, false, true]);
  assert.equal(g.coin, coin + 60);
  assert.deepEqual(g.journalNotes.filter(n => n.includes('ไม้แจว')), [B.OAR_NOTE.th]);
  assert.deepEqual(g.notices.filter(n => n === B.BOATMAN.doneNotice), [B.BOATMAN.doneNotice]);
  assert.deepEqual(Song.recordVerse(g, [1, 0]), { finale: false }, 'writing a verse again does not play it again');
  assert.equal(g.coin, coin + 60);
  assert.equal(g.journalNotes.filter(n => n.includes('ไม้แจว')).length, 1);
  assert.equal(Song.recordVerse(g, [5, 0]), null, 'a verse that is not one is not recorded');
});

test('closing the game in the middle of the song loses nothing: the reward is in the save before the scene starts', () => {
  const g = fresh(); let saved = null; g.save = () => { saved = JSON.parse(JSON.stringify(g.snapshot())); return true; };
  for (const zone of Object.keys(B.BOAT_POEMS)) { standAt(g, zone); Song.recordVerse(g, [0, 0]); }
  const coin = g.coin, again = fresh(); again.restore(saved);
  assert.equal(again.boatman.quest, 'done'); assert.equal(again.coin, coin);
  assert.ok(again.journalNotes.includes(B.OAR_NOTE.th)); assert.ok(again.notices.includes(B.BOATMAN.doneNotice));
});

test('an older save: the old oar note is not written a second time; a finished quest never plays the first-time scene again', () => {
  const g = fresh(); g.journalNotes = [B.OAR_NOTE.before]; B.ensureBoatman(g).quest = 'done';
  const coin = g.coin;
  for (const zone of Object.keys(B.BOAT_POEMS)) { standAt(g, zone); assert.deepEqual(Song.recordVerse(g, [1, 1]), { finale: false }); }
  assert.equal(g.coin, coin); assert.deepEqual(g.journalNotes, [B.OAR_NOTE.before]); assert.equal(g.notices.length, 0);
  const half = fresh(); half.journalNotes = [B.OAR_NOTE.before]; B.ensureBoatman(half).quest = 'active';
  for (const zone of Object.keys(B.BOAT_POEMS)) { standAt(half, zone); Song.recordVerse(half, [0, 0]); }
  assert.deepEqual(half.journalNotes, [B.OAR_NOTE.before]);
});

test('the lines on screen are VERSES itself, one line at a time, in both languages', () => {
  for (const lang of ['th', 'en']) {
    const shown = Song.BOAT_SONG.lines.map((row, i) => Song.songLine(i, lang));
    assert.deepEqual(shown, [1, 2, 3].flatMap(v => B.VERSES[v][lang].split('\n')));
  }
  const source = readFileSync('src/boat-song.js', 'utf8');
  for (const v of Object.values(B.VERSES)) for (const line of v.th.split('\n')) assert.ok(!source.includes(line.slice(0, 8)), 'not typed again');
});

test('the timeline: measured line starts, a picture per verse, the zone picture before and after', () => {
  assert.deepEqual(Song.BOAT_SONG.lines.map(l => l.at), [16.9, 24.9, 32.6, 40.1, 47.8, 56.1]);
  const at = [0, 16.8, 16.9, 25, 32.6, 47.8, 63.9, 64, 74];
  assert.deepEqual(at.map(t => Song.BOAT_SONG.slides[Song.slideAt(t)].pic), ['zone', 'zone', 1, 1, 2, 3, 3, 'zone', 'zone']);
  assert.deepEqual(at.map(t => Song.lineAt(t)), [-1, -1, 0, 1, 2, 4, 5, -1, -1]);
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) for (const slide of Song.BOAT_SONG.slides) {
    const file = Song.songPicture(slide.pic, zone);
    assert.ok(file.endsWith('.webp') && existsSync(file), file);
  }
});

test('the clock follows the audio and ends once', () => {
  const r = run(); r.go(20);
  assert.ok(Math.abs(r.piece.time - r.audio.currentTime) < 0.01); assert.equal(r.piece.withSound, true);
  r.go(55); assert.deepEqual(r.ended, ['end']); r.go(5); assert.deepEqual(r.ended, ['end']);
});

test('skip ends at once, only once; a scene taken away ends without calling anything', () => {
  const r = run(); r.go(10);
  assert.equal(r.piece.skip(), true); assert.equal(r.piece.skip(), false); r.go(80); assert.deepEqual(r.ended, ['skip']);
  const gone = run(); gone.go(3); gone.piece.stop(); gone.go(80); assert.deepEqual(gone.ended, []); assert.equal(gone.audio.paused, true);
});

test('no sound at all, a refused play, a broken file or a stall: the words go on and the piece ends by itself', () => {
  const silent = run({ audio: null }); silent.go(30);
  assert.equal(Math.round(silent.piece.time), 30); silent.go(45); assert.deepEqual(silent.ended, ['end']);

  const refused = run(); refused.piece.silence(); refused.go(75); assert.deepEqual(refused.ended, ['end']); assert.equal(refused.audio.paused, true);

  const broken = run(); broken.audio.error = { code: 4 }; broken.go(75); assert.deepEqual(broken.ended, ['end']);

  const stalled = run(); stalled.go(20); stalled.go(5, false);
  assert.ok(Math.abs(stalled.piece.time - 20) < 0.2, 'a short stall: the words wait for the voice'); assert.equal(stalled.piece.withSound, true);
  stalled.go(5, false); assert.equal(stalled.piece.withSound, false); stalled.go(60, false); assert.deepEqual(stalled.ended, ['end']);

  const never = run(); never.go(9, false); assert.equal(never.piece.withSound, false, 'a song that never starts is given up'); never.go(75, false); assert.deepEqual(never.ended, ['end']);
});

test('a page in the background stops the words too', () => {
  let hidden = false;
  const r = run({ audio: null, hidden: () => hidden }); r.go(10); hidden = true; r.go(30); hidden = false; r.go(1);
  assert.equal(Math.round(r.piece.time), 11);
});

test('the music: held under the song and back from where it was; turned down under a verse; the song at the player\'s own setting', async () => {
  await S.bgm('bgm-zone'); advance(1500);
  const zone = made.find(a => a.src.includes('bgm-zone'));
  assert.equal(zone.paused, false); zone.currentTime = 33;
  const release = S.holdBgm(); advance(1500);
  assert.equal(zone.paused, true); assert.equal(zone.currentTime, 33);
  await S.bgm('bgm-zone'); advance(500); assert.equal(zone.paused, true, 'asking for the music again does not break the hold');
  release(); release(); advance(1500);
  assert.equal(zone.paused, false); assert.equal(zone.currentTime, 33); assert.ok(Math.abs(zone.volume - AUDIO.bgm) < 1e-9);

  await S.bgm('bgm-story'); advance(1500);
  const story = made.find(a => a.src.includes('bgm-story')); story.currentTime = 12;
  const again = S.holdBgm({ now: true }); assert.equal(story.paused, true, 'no fade when the song starts in the same tap'); advance(1500);
  again(); advance(1500); assert.equal(story.paused, false); assert.equal(story.currentTime, 12, 'a song that is not a zone song keeps its place too');

  const restore = S.duckBgm(0.15); advance(1500); assert.ok(Math.abs(story.volume - AUDIO.bgm * 0.15) < 1e-9);
  restore(); advance(1500); assert.ok(Math.abs(story.volume - AUDIO.bgm) < 1e-9);

  const before = AUDIO.bgm; AUDIO.bgm = 0.4;
  const el = S.songAudio(Song.BOAT_SONG.url); assert.equal(el.volume, 0.4); assert.equal(el.src, 'audio/boat-song.mp3?v=bs1');
  AUDIO.bgm = 0.1; S.syncBgm(); assert.equal(el.volume, 0.1); S.dropSong(el); AUDIO.bgm = before;
  AUDIO.bgmOn = false; assert.equal(S.songAudio(Song.BOAT_SONG.url), null, 'music off: the song is not even fetched'); AUDIO.bgmOn = true;
  S.stopBgm(); advance(1500);
});

test('a verse: the file of the chosen lines, line by line; skip; a broken file hums', () => {
  assert.deepEqual([[0, 0], [0, 1], [1, 0], [1, 1]].map(c => Song.poemSong('th', c).url), [1, 2, 3, 4].map(n => `audio/boat-poem-th-${n}.mp3`));
  for (const p of [Song.HUM, Song.BOAT_SONG]) assert.ok(existsSync(p.url), p.url);

  const lit = [], ended = [];
  const play = () => made.at(-1);
  const verse = Song.playVerse({ zone: 'th', choices: [1, 0], onLine: i => lit.push(i), onEnd: () => ended.push(1) });
  const el = play(); assert.match(el.src, /boat-poem-th-3\.mp3/); assert.equal(verse.sung, true);
  for (let i = 0; i < 310; i++) { el.currentTime += 0.1; advance(100); }
  assert.deepEqual(lit, [0, 1, 2, 3]); assert.equal(ended.length, 1); assert.equal(el.paused, true);

  const skipped = Song.playVerse({ zone: 'th', choices: [0, 0], onEnd: () => ended.push(2) }); skipped.skip(); skipped.skip();
  assert.deepEqual(ended, [1, 2]);
  const stopped = Song.playVerse({ zone: 'th', choices: [0, 0], onEnd: () => ended.push(3) }); stopped.stop(); advance(40000);
  assert.deepEqual(ended, [1, 2], 'stop() is silent');

  const hum = Song.playVerse({ zone: 'nowhere', choices: [0, 0] }); assert.match(play().src, /boat-hum\.mp3/, 'a harbour without a recording hums'); assert.equal(hum.sung, false); hum.stop();
  for (const zone of ['asia', 'west', 'cyberhell']) {
    const zoned = Song.playVerse({ zone, choices: [1, 1] }); assert.match(play().src, new RegExp(`boat-poem-${zone}-4\\.mp3`)); assert.equal(zoned.sung, true); zoned.stop();
    Song.playVerse({ zone, choices: [0, 1] }); play().onerror(); assert.match(play().src, /boat-hum\.mp3/, `${zone}: the file fails, the hum stands in`); advance(20000);
  }

  Song.playVerse({ zone: 'th', choices: [0, 0] }); play().onerror(); assert.match(play().src, /boat-hum\.mp3/, 'the file fails: the hum stands in'); advance(20000);
});

test('the talk before and after is Rae\'s, word for word; line 15 of the crossing has her new wording; the menu choice too', () => {
  assert.deepEqual(B.BOAT_SONG_TALK.before.map(l => [l.who, l.th, l.en]), [
    ['boatman', 'กลอนจากสี่ท่า ข้าจำไว้ครบแล้ว ขอบใจท่านนัก', 'Four harbors, four verses. I have them all by heart now. Thank you.'],
    ['boatman', 'ข้ามีเพลงเก่าอยู่บทหนึ่ง มีคนเคยร้องให้ข้าฟังทุกค่ำ แต่ข้าไม่เคยได้ฟังจนจบ', 'I have an old song. Someone used to sing it to me every evening, but I never heard it to the end.'],
    ['boatman', 'คราวนี้มีกลอนของท่านเป็นเพื่อน ข้าจะลองร้องให้จบ ท่านฟังเถิด', 'This time I have your verses for company. I will try to sing it through. Listen.'],
  ]);
  assert.deepEqual(B.BOAT_SONG_TALK.after.map(l => [l.who, l.th, l.en]), [
    ['boatman', '...จบแล้ว ข้าฟังจนจบแล้ว ขอบใจนะ', '...It is finished. I have heard it to the end. Thank you.'],
    ['boatman', 'ข้าไม่ถามชื่อท่าน แต่ข้าจะจำท่านไว้', 'I will not ask your name. But I will remember you.'],
    ['yama', 'ผมก็จะจำเพลงนี้ไว้ครับ ลุงแจว', 'I will remember this song too, Uncle Chaew.'],
  ]);
  assert.equal(B.BOAT_LINES.mid[1].th, 'ลุงแจว: "ข้าได้ยินเสียงเพลงมากับน้ำบางคืน ฟังไม่ชัด แต่ใจข้าคุ้นนัก"');
  assert.equal(B.BOAT_LINES.mid[1].en, 'Lung Chaew: "Some nights I hear a song on the water. I cannot make it out, yet my heart knows it."');
  const i18n = readFileSync('src/i18n.js', 'utf8');
  for (const text of ['ฟังเพลงเรืออีกครั้ง', 'Hear the Boat Song Again']) assert.ok(i18n.includes(`'harbour.replaySong': '${text}'`), text);
});

test('release ids: every module this changed is re-requested', () => {
  const html = readReleaseFile('index.html');
  assert.match(importMap(html)['./src/boat-song.js'], /\?v=20261226-bs1/);
  assertModuleRelease('src/boat-song.js', html, 'src/ui.js');
  assertStylesheetRelease('src/boat-song.css', html);
  for (const name of ['boatman', 'game', 'ui', 'sfx', 'i18n']) assert.match(importMap(html)[`./src/${name}.js`], /-bs1(-|$)/, name);
});

// ---------- BS2: all sixteen verses are sung ----------
/** length of a constant-bitrate mp3 read off its frames (after the ID3 tag) */
function mp3Seconds(file) {
  const b = readFileSync(file);
  const id3 = b.toString('latin1', 0, 3) === 'ID3' ? 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]) : 0;
  let at = id3, frames = 0;
  while (at + 4 <= b.length && b[at] === 0xff && (b[at + 1] & 0xfe) === 0xfa) {   // MPEG-1 layer III
    const rate = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320][b[at + 2] >> 4] * 1000, hz = [44100, 48000, 32000][(b[at + 2] >> 2) & 3];
    at += Math.floor(144 * rate / hz) + ((b[at + 2] >> 1) & 1); frames++;
  }
  assert.ok(frames > 100, `${file} is read as mp3 frames`);
  return (frames - 1) * 1152 / 48000;   // the first frame is the encoder's header, not sound
}

test('four harbours x four verses: sixteen files on disk, four lines each, in order and inside the recording', () => {
  assert.deepEqual(Object.keys(Song.POEM_SONGS).sort(), Object.keys(B.BOAT_POEMS).sort());
  const urls = new Set();
  for (const zone of Object.keys(B.BOAT_POEMS)) for (const choices of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
    const song = Song.poemSong(zone, choices), name = `${zone} ${choices}`;
    assert.equal(song?.url, `audio/boat-poem-${zone}-${choices[0] * 2 + choices[1] + 1}.mp3`, name);
    assert.ok(existsSync(song.url), song.url); urls.add(song.url);
    const length = mp3Seconds(song.url);
    assert.ok(Math.abs(length - song.seconds) < 0.1, `${name}: ${song.seconds} s written, the file is ${length.toFixed(2)} s`);
    assert.equal(song.lines.length, 4, name);
    song.lines.forEach((at, i) => assert.ok(at > (i ? song.lines[i - 1] + 3 : 0) && at < length - 3, `${name}: line ${i + 1} at ${at}`));
  }
  assert.equal(urls.size, 16);
});

test('the journal in English reads the oar note in English - the save is not rewritten', async () => {
  const { setLang } = await import('../src/i18n.js');
  const { questJournalHtml } = await import('../src/quest-panels.js');
  const english = 'A small oar from Lung Chaew with four notches';
  for (const kept of [B.OAR_NOTE.th, B.OAR_NOTE.before]) {
    const g = fresh(); g.journalNotes = [kept, 'บันทึกอื่น'];
    assert.ok(questJournalHtml(g).includes(kept), 'Thai game: the line as it is saved');
    setLang('en');
    const html = questJournalHtml(g);
    assert.ok(html.includes(english) && !html.includes(kept), 'English game: the English line');
    assert.ok(html.includes('บันทึกอื่น'), 'another note is left as it is');
    assert.deepEqual(g.journalNotes, [kept, 'บันทึกอื่น']);
    setLang('th');
  }
});

test('release ids (BS2): the changed modules are re-requested', () => {
  const map = importMap(readReleaseFile('index.html'));
  for (const name of ['boat-song', 'quest-panels']) assert.match(map[`./src/${name}.js`], /-bs2(-|$)/, name);
});
