// FX5 (owner 23:45): a teammate whose health / morale is gone lies down instead of standing at 0.
//  * Real picture: the sprite key `<key>:ko` of img/combat-animation-v1/manifest.json (e.g. `yama:th:ko`, `crew:th:taan:ko`, modes.ko = fall frames then the lying frame,
//    held on the last one by combat-sprites.js). It is picked up as soon as the Codex pose exists - no code change.
//  * Until then: a TEMPORARY fall - the figure tilts ~84 deg backwards (away from the foe, they all face right) about its feet in 300 ms and dims a little;
//    revived = it rises again in 300 ms. No picture is drawn or altered.
import { loadPoseCatalog } from './combat-sprites.js';
import { spriteKey } from './battle-facing.js';
export const KO = Object.freeze({ tiltDeg: -84, fallMs: 300, riseMs: 300, dim: .8 });
const tracks = new WeakMap();      // battle object -> Map(actor id -> {ko, since})

/** Does the pose catalog hold a drawn KO animation for this sprite key? */
export function hasKoPose(key, catalog = loadPoseCatalog()) {
  const rec = catalog && (catalog[key + ':ko'] || catalog[key]);
  return !!rec?.modes?.ko;
}
/** Match the resolved standing art, including the regional art when an enemy shares its kind across zones. */
export const foeKoKey = src => `foe:${spriteKey(src)}`;
/** Phase of one figure at `now`: 'up' | 'fall' | 'down' | 'rise'. A figure that is already down when the scene opens is simply 'down' (no fall played). */
export function koPhase(track, id, isKo, now) {
  const prev = track.get(id);
  if (!prev) { track.set(id, { ko: isKo, since: isKo ? now - 1e6 : now, rose: false }); return isKo ? 'down' : 'up'; }
  if (isKo && !prev.ko) { prev.ko = true; prev.since = now; prev.rose = false; }
  else if (!isKo && prev.ko) { prev.ko = false; prev.since = now; prev.rose = true; }
  if (prev.ko) return now - prev.since < KO.fallMs ? 'fall' : 'down';
  return prev.rose && now - prev.since < KO.riseMs ? 'rise' : 'up';
}
export const koClass = phase => phase === 'fall' ? 'ko-fall' : phase === 'down' ? 'ko-down' : phase === 'rise' ? 'ko-rise' : '';
export const koTrackOf = battle => { let t = tracks.get(battle); if (!t) { t = new Map(); tracks.set(battle, t); } return t; };
export const koSince = (battle, id) => koTrackOf(battle).get(id)?.since ?? 0;

// FA2c: the result button of a won fight waits for the last enemy's drawn KO. The fall frames (every frame but the held last one) play first, then a short pause, so the player
// sees the enemy go down (a soul: its surrender) before the "collect / take to the station" button appears. Only for enemies that have a drawn KO (no drawing = the old behaviour).
export const FOE_KO_PAUSE_MS = 400;
// FA2d: a BOSS stays down on screen longer (owner 13 Dec: "let it lie a little longer") - ~1.2 s after its fall - before the result button shows / the story finale cuts in.
export const FOE_BOSS_KO_HOLD_MS = 1200;
/** ms from the start of a drawn KO to its held (last) frame: the sum of every duration but the last. Reduced motion shows the lying frame at once (combat-sprites.js) = 0. */
export const koRestMs = (rec, reduced = false) => {
  const d = rec?.modes?.ko?.durations;
  return reduced || !Array.isArray(d) || d.length < 2 ? 0 : d.slice(0, -1).reduce((a, b) => a + b, 0);
};
/** ms still to wait before the result button may show (or a story finale may close the fight): the latest of `entries` ({ since, restMs, pauseMs? }: when the enemy's KO began, how long its
 *  fall takes, the pause after it - default FOE_KO_PAUSE_MS, a boss: FOE_BOSS_KO_HOLD_MS). 0 = show now. */
export const koResultWaitMs = (entries, now) => Math.max(0, ...entries.map(e => e.since + e.restMs + (e.pauseMs ?? FOE_KO_PAUSE_MS) - now));
/** the pause after the fall for one enemy: a boss lies longer than a mob / soul */
export const koPauseMsOf = foe => foe?.boss ? FOE_BOSS_KO_HOLD_MS : FOE_KO_PAUSE_MS;
