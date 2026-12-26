// boat-song.js — BS1 (owner 26 Dec): Lung Chaew sings for real. The full-screen song scene, and one verse of a harbour poem (or a short hum) when it is recorded.
// The words are never typed here: the scene reads VERSES of boatman.js. The pictures are img/boat/*. The sound plays through sfx.js (player's music setting).
import { VERSES } from './boatman.js';
import { songAudio, dropSong, duckBgm } from './sfx.js';
import { revisedImageUrl } from './asset-preload.js';

/** Times in seconds, read off the waveform / spectrogram of the file (each line starts a little before the voice). */
export const BOAT_SONG = Object.freeze({
  url:'audio/boat-song.mp3', seconds:74.04,
  linesEnd:64,   // the closing hum has no words
  lines:Object.freeze([
    { at:16.9, verse:1, line:0 }, { at:24.9, verse:1, line:1 },
    { at:32.6, verse:2, line:0 }, { at:40.1, verse:2, line:1 },
    { at:47.8, verse:3, line:0 }, { at:56.1, verse:3, line:1 },
  ]),
  // pic: 'zone' = Yama and Nira aboard, dressed for the zone Yama is in · 1-3 = the verse paintings. pan = where the camera looks on a narrow screen (0 = left edge, 1 = right edge).
  slides:Object.freeze([
    { at:0, pic:'zone', pan:[0.05, 0.92] },
    { at:16.9, pic:1, pan:[0, 0.22] },
    { at:32.6, pic:2, pan:[0.18, 0.95] },
    { at:47.8, pic:3, pan:[0.24, 0.52] },
    { at:64, pic:'zone', pan:[0.92, 0.3] },
  ]),
});
export const HUM = Object.freeze({ url:'audio/boat-hum.mp3', seconds:7.5 });
/** One verse per combination of the two chosen lines, in the order of boatPoem (choices[0]*2 + choices[1]). A file that cannot be loaded hums instead. */
export const POEM_SONGS = Object.freeze({
  th:Object.freeze([
    { url:'audio/boat-poem-th-1.mp3', seconds:30.4, lines:[0.3, 8.05, 16.25, 23.95] },
    { url:'audio/boat-poem-th-2.mp3', seconds:30.55, lines:[0.3, 8.2, 16.4, 24] },
    { url:'audio/boat-poem-th-3.mp3', seconds:30.35, lines:[0.25, 8.05, 16.35, 23.85] },
    { url:'audio/boat-poem-th-4.mp3', seconds:31.35, lines:[0.3, 8.1, 16.3, 23.9] },
  ]),
  asia:Object.freeze([
    { url:'audio/boat-poem-asia-1.mp3', seconds:30.6, lines:[0.3, 7.7, 16, 23.8] },
    { url:'audio/boat-poem-asia-2.mp3', seconds:30.3, lines:[0.3, 7.8, 16.1, 23.9] },
    { url:'audio/boat-poem-asia-3.mp3', seconds:30.2, lines:[0.3, 7.95, 16, 23.8] },
    { url:'audio/boat-poem-asia-4.mp3', seconds:31.05, lines:[0.3, 8.1, 16, 23.85] },
  ]),
  west:Object.freeze([
    { url:'audio/boat-poem-west-1.mp3', seconds:20.1, lines:[0.25, 4.7, 10.4, 15.55] },
    { url:'audio/boat-poem-west-2.mp3', seconds:20.15, lines:[0.25, 4.7, 10.25, 14.9] },
    { url:'audio/boat-poem-west-3.mp3', seconds:19, lines:[0.25, 4.65, 9.95, 14.75] },
    { url:'audio/boat-poem-west-4.mp3', seconds:20.9, lines:[0.25, 4.4, 9.7, 14.55] },
  ]),
  cyberhell:Object.freeze([
    { url:'audio/boat-poem-cyberhell-1.mp3', seconds:29.25, lines:[0.3, 7.4, 15.35, 22.5] },
    { url:'audio/boat-poem-cyberhell-2.mp3', seconds:29, lines:[0.25, 7.3, 15.25, 22.4] },
    { url:'audio/boat-poem-cyberhell-3.mp3', seconds:29, lines:[0.3, 7.75, 15.4, 22.45] },
    { url:'audio/boat-poem-cyberhell-4.mp3', seconds:29.65, lines:[0.3, 7.95, 15.55, 22.8] },
  ]),
});
export const poemSong = (zone, choices) => POEM_SONGS[zone]?.[choices?.[0] * 2 + choices?.[1]] || null;

const lastAt = (rows, seconds) => rows.reduce((hit, row, i) => seconds >= (row.at ?? row) ? i : hit, -1);
export const slideAt = seconds => Math.max(0, lastAt(BOAT_SONG.slides, seconds));
/** index into BOAT_SONG.lines of the line being sung, -1 = no words */
export const lineAt = seconds => seconds >= BOAT_SONG.linesEnd ? -1 : lastAt(BOAT_SONG.lines, seconds);
export const songLine = (index, lang = 'th') => {
  const row = BOAT_SONG.lines[index];
  return row ? (VERSES[row.verse][lang] || VERSES[row.verse].th).split('\n')[row.line] : '';
};
export const songPicture = (pic, zone) => pic === 'zone' ? `img/boat/cut-boatman-song-${zone}.webp` : `img/boat/cut-boat-song-${pic}.webp`;

/** Record a verse at the harbour. null = not recorded · finale = this very record completed the quest (the song scene plays, once in a save). */
export function recordVerse(g, choices) {
  const done = g.boatman?.quest === 'done';
  if (!g.boatCompose(choices)) return null;
  return { finale:!done && g.boatman.quest === 'done' };
}

/**
 * The clock of a sung piece. It follows the audio while the audio moves; with no audio (music off), a file that fails, a refused play() or a
 * stall of `stall` seconds it runs on its own, so the words go on and the piece always ends. onEnd is called once, whichever way it ends.
 */
export function createSongRun({ seconds, audio = null, onEnd = () => {}, now = () => performance.now(), hidden = () => false, stall = 8 } = {}) {
  let time = 0, last = now(), live = audio, seen = null, stuck = 0, over = false;
  const silence = () => { live?.pause?.(); live = null; };
  const finish = why => { if (over) return false; over = true; onEnd(why); return true; };
  return {
    get time() { return time; },
    get over() { return over; },
    get withSound() { return !!live; },
    silence,
    tick() {
      if (over) return time;
      const at = now(), dt = Math.min(1, Math.max(0, (at - last) / 1000)); last = at;
      if (hidden()) return time;   // the page is in the background: the sound is paused (sfx.js), so are the words
      if (live?.error) silence();
      else if (live?.ended) { time = Math.max(time, live.currentTime || 0); live = null; }
      if (live) {
        const a = live.currentTime || 0;
        if (!live.paused && a > 0 && a !== seen) { seen = a; stuck = 0; time = Math.max(time, a); }
        else if ((stuck += dt) >= stall) silence();
      } else time += dt;
      time = Math.min(seconds, time);
      if (time >= seconds - 0.05) finish('end');
      return time;
    },
    skip() { return finish('skip'); },
    /** the window went away: end without calling anything */
    stop() { over = true; silence(); },
  };
}

const ease = p => p * p * (3 - 2 * p);
/** Put one painting in its frame: it covers the frame, drifts and closes in slowly. A narrow frame pans across the painting instead. */
function aim(img, frame, pan, progress, still) {
  const w = frame.clientWidth, h = frame.clientHeight, nw = img.naturalWidth || 1672, nh = img.naturalHeight || 941;
  if (!w || !h) return;
  const narrow = w / h < 1.2;
  if (still && narrow) { img.style.width = `${w}px`; img.style.transform = `translate3d(0px,${(h - w * nh / nw) / 2}px,0)`; return; }
  const p = still ? 0.5 : ease(Math.min(1, Math.max(0, progress)));
  const base = Math.max(w / nw, h / nh), zoom = still ? 1 : 1.02 + 0.06 * p;
  const width = nw * base * zoom, height = nh * base * zoom;
  const fx = narrow ? pan[0] + (pan[1] - pan[0]) * p : 0.4 + 0.2 * p;
  img.style.width = `${nw * base}px`;
  img.style.transform = `translate3d(${(-(width - w) * fx).toFixed(2)}px,${(-(height - h) * 0.5).toFixed(2)}px,0) scale(${zoom.toFixed(4)})`;
}

/**
 * The song scene inside `root` (the game's dialog). Call it from the tap that leads into the song: play() then counts as the player's own.
 * `audio` = songAudio(BOAT_SONG.url) made earlier so it could load, or null. onEnd() once, after the last note or the skip button.
 * alive() false = another window took the dialog: the scene ends silently. held() true = the pause window is up: song and words wait.
 * Returns { skip, stop }.
 */
export function mountBoatSong(root, { zone, lang = 'th', audio = null, skipLabel = 'Skip', onEnd = () => {}, alive = () => true, held = () => false } = {}) {
  const doc = root.ownerDocument;
  root.innerHTML = `<div class="bs-stage" tabindex="-1">
    <div class="bs-picture">${BOAT_SONG.slides.map(s => `<img alt="" draggable="false" src="${revisedImageUrl(songPicture(s.pic, zone))}">`).join('')}</div>
    <p class="bs-lyric" aria-live="polite"></p>
    <button type="button" class="bs-skip"></button>
  </div>`;
  const stage = root.querySelector('.bs-stage'), frame = stage.querySelector('.bs-picture'), lyric = stage.querySelector('.bs-lyric');
  const images = [...frame.querySelectorAll('img')], skip = stage.querySelector('.bs-skip');
  const still = !!doc.defaultView.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  skip.textContent = `${skipLabel} ›`;
  stage.focus({ preventScroll:true });   // not the button: a held Space / Enter from the talk must not skip the song
  let request = 0, shownLine = null, waiting = false;
  const close = () => { cancelAnimationFrame(request); dropSong(audio); };
  const run = createSongRun({ seconds:BOAT_SONG.seconds, audio, hidden:() => doc.hidden || held(), onEnd:() => { close(); onEnd(); } });
  skip.onclick = () => run.skip();
  audio?.play()?.catch(() => run.silence());
  const paint = () => {
    const time = run.time, slide = slideAt(time), line = lineAt(time);
    BOAT_SONG.slides.forEach((s, i) => {
      const img = images[i];
      img.classList.toggle('on', i === slide);
      // the picture that is fading out keeps its last framing
      aim(img, frame, s.pan, (time - s.at) / ((BOAT_SONG.slides[i + 1]?.at ?? BOAT_SONG.seconds) - s.at), still);
    });
    stage.dataset.slide = String(slide);
    stage.dataset.time = time.toFixed(2);
    stage.dataset.sound = run.withSound ? 'audio' : 'clock';
    if (line !== shownLine) {
      shownLine = line;
      lyric.textContent = songLine(line, lang);
      lyric.dataset.line = String(line);
      lyric.classList.remove('in'); void lyric.offsetWidth; if (line >= 0) lyric.classList.add('in');
    }
  };
  const step = () => {
    if (run.over) return;
    if (!alive()) { run.stop(); close(); return; }
    if (held() !== waiting) {
      waiting = !waiting;
      if (run.withSound) { if (waiting) audio.pause(); else audio.play()?.catch(() => run.silence()); }
    }
    run.tick();
    if (run.over) return;
    paint();
    request = requestAnimationFrame(step);
  };
  paint();
  request = requestAnimationFrame(step);
  return { skip:() => run.skip(), stop() { if (!run.over) { run.stop(); close(); } } };
}

/**
 * One harbour: the verse the player chose if it was recorded in song, otherwise a short hum. The zone music is turned down meanwhile.
 * onLine(0-3) as each line starts, onEnd() once when it ends or is skipped (not after stop()). Returns { sung, skip, stop }.
 */
export function playVerse({ zone, choices, onLine = () => {}, onEnd = () => {}, timers = globalThis } = {}) {
  let song = poemSong(zone, choices), audio = null, run = null, restore = null, timer = 0, line = -1;
  const release = () => { timers.clearInterval(timer); dropSong(audio); audio = null; restore?.(); restore = null; };
  const end = () => { release(); onEnd(); };
  const start = piece => {
    audio = songAudio(piece.url);
    if (!audio && !song) { end(); return; }   // music off and nothing to read along with
    restore = duckBgm(0.15);
    const mine = createSongRun({ seconds:piece.seconds, audio, onEnd:end, hidden:() => !!globalThis.document?.hidden });
    run = mine;
    const broken = () => {
      if (mine !== run || mine.over) return;
      mine.stop(); release();
      if (song) { song = null; start(HUM); } else end();   // the verse file cannot be loaded: the hum stands in
    };
    if (audio) audio.onerror = broken;
    audio?.play()?.catch(() => mine.silence());
    timer = timers.setInterval(() => {
      const time = mine.tick();
      if (mine.over || !song) return;
      const at = lastAt(song.lines, time);
      if (at !== line) { line = at; onLine(at); }
    }, 100);
  };
  start(song || HUM);
  return {
    get sung() { return !!song; },
    skip() { run?.skip(); },
    stop() { if (run && !run.over) { run.stop(); release(); } },
  };
}
