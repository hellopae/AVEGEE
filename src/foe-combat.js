// FA2: which drawn pose (sprite key + mode) an ENEMY plays in a fight. Pure functions (no DOM) so tests and ui.js share one answer.
//
// Key order for one enemy, best first:
//   boss:<zone>:<id>  (the zone / frontier / tester bosses and possessed rulers)  ·  crew:<zone>:<id>  (a hypnotised teammate, `controlled`)  ·  foe:<standing-picture stem>
// The key always comes from the STANDING picture (`standingSrc`, kept on the figure as data-standing-src), never from the picture on screen:
// a beaten soul swaps to its "scared" drawing, and `foe:soul-pol-scared` would not exist.
// A record is found per mode: `<key>:<mode>` first (one sheet per mode: `foe:mob-pret:heavy`), else `<key>` (one sheet with several modes: `boss:th:zone-boss`).
// KO: `<key>:ko` - the old `foe:<stem>:ko` pictures (img/ko-pose-v1/foes) are exactly this shape, so they keep working.
import { bossSpriteKey, castRecord, poseRecord } from './combat-sprites.js';
import { spriteKey, teamPoseKey } from './battle-facing.js';

/** FA2e: is enemy `f` one of OUR team fighting for the enemy? Then it plays its own crew atlas (`crew:<zone>:<id>`), as the old `hypno` foes already did.
 *  `hypno` = the Signal events (it ALSO draws the green scan lines - index.html `.signal-controlled` - so it is only set where that look is wanted);
 *  `controlled` = the same "our teammate" fact with no look attached; `crewK` = the west wave-4 team under Valdric's spell (kept for fights saved before the flag existed). */
export const foeIsControlled = f => !!f && !!(f.hypno || f.controlled || f.crewK);

/** FA2f: body heights (the `bodyHeight` of a pose record = the height the STANDING figure has in that sheet's own pixels) to use for a controlled teammate on the ENEMY side, per mode, where the
 *  manifest's number makes the figure draw smaller / bigger than the standing picture on screen. Measured in the game (Output/Toby/fa2f/*-before-measure.json) and from the sheets' first frames:
 *   - crew:west:guard (Van Helsing): attack / hurt sheet is drawn 326 px tall standing but its record said 428 -> he shrank to 0.76 of his standing height on BOTH sides; fixed at the source (manifest 428 -> 326, round 8), so no entry here.
 *     PG6 scales the former KO by 326/451. Scale the enemy override by the same factor (397 -> 287) to keep the held length at 1.15 x standing height.
 *   - crew:th:plerng: the idle sheet (flame included) is 293 px tall, record 275 -> 1.06 x the standing picture; 293 = 1.00.
 *  Enemy side only: our own side keeps the manifest numbers (a change there would move teammates the owner has already accepted). mountCombatSprites reads it per mode via `entry.bodyHeights`. */
export const FOE_SIDE_CREW_BODY_HEIGHT = Object.freeze({
  'crew:west:guard': Object.freeze({ ko:287 }),
  'crew:th:plerng': Object.freeze({ idle:293 }),
});

/** Candidate sprite keys of one enemy (see above). `zone` = the zone the fight is in, `controlled` = a hypnotised teammate fighting for the enemy. */
export function foeCombatKeys(standingSrc, zone, controlled = false) {
  const keys = [], boss = bossSpriteKey(String(standingSrc || ''), zone, controlled), stem = spriteKey(standingSrc);
  // The Asia hiring duel uses the guard portrait without a control spell.
  // Prefer Guan Yu's own sheets, keeping the crew idle as a fallback.
  if (!controlled && zone === 'asia' && stem === 'crew-guard-asia')
    keys.push('foe:boss-guanyu-asia', 'crew:asia:guard');
  if (boss) keys.push(boss);
  if (stem) keys.push(`foe:${stem}`);
  return keys;
}

/** The mode a catalog record plays, or null. */
export const foePoseMode = (catalog, key, mode) => poseRecord(catalog, key, mode)?.modes?.[mode] || null;

/** What the foe's current turn uses: `skill` = { id, kind:'groupHit'|'heavyHit', phase:'warn'|'use' } of THIS foe (or null), `ultimate` = battle.ultimate.
 *  A move is only "used" in phase 'use' (a 'warn' turn is announced after an ordinary blow); b.ultimate alone never decides - heavyHit makes none, and a summon / heal makes none either. */
export function foeAttackKind(skill, ultimate) {
  if (skill?.phase === 'use') {
    if (skill.kind === 'groupHit' || ultimate?.skill === skill.id) return 'group';
    if (skill.kind === 'heavyHit') return 'heavy';
  }
  return ultimate && !ultimate.skill ? 'group' : 'attack';   // the old, unwarned boss ultimates (no skill id) hit the whole team too
}

/** Modes to try, most specific first. A mode with no drawing falls back to the next: skill pose -> group / heavy -> attack -> idle. */
export function foeModeChain({ down = false, struck = false, attacking = false, skill = null, ultimate = null } = {}) {
  if (down) return ['ko'];
  if (struck) return ['hurt', 'idle'];
  if (!attacking) return ['idle'];
  const kind = foeAttackKind(skill, ultimate), chain = [];
  if (skill?.phase === 'use' && skill.id) chain.push(skill.id);
  if (kind !== 'attack') chain.push(kind);
  chain.push('attack', 'idle');
  return chain;
}

/** First (mode, key) of the chain that has a drawing: { key, mode, rec } or null (= draw nothing, the standing picture stays). */
export function resolveFoePose(catalog, keys, modes) {
  if (!catalog) return null;
  for (const mode of modes) for (const candidate of keys) {
    // A controlled guard needs the same intact thrust as his allied version.
    const key = teamPoseKey(candidate, mode);
    const rec = poseRecord(catalog, key, mode);
    if (rec?.modes?.[mode]) return { key, mode, rec };
    const cast = castRecord(catalog, key, mode);
    if (cast) return { key, mode:'cast', rec:cast };
  }
  return null;
}

/** The skill of foe `id` for this paint: { id, kind, phase } from battle.skillNotice, else null. */
export function foeSkillOf(battle, id) {
  const n = battle?.skillNotice;
  if (!n || n.foeId !== id || !n.skillId) return null;
  const foe = battle.foes?.find(f => f.id === id);
  const kind = foe?.skills?.find(s => s.id === n.skillId)?.kind || (battle.ultimate?.skill === n.skillId ? 'groupHit' : null);
  return { id: n.skillId, kind, phase: n.phase };
}

/** Mirror to apply to a drawn foe sheet (-1 = mirror, 1 = as drawn). New enemy sheets are drawn facing LEFT (toward our team) = 1; a sheet may say otherwise with `face`.
 *  `fallback` is battle-facing.js foeAtlasFace (borrowed teammate sheets are drawn facing right = -1). */
export const foePoseFace = (pick, fallback) => pick?.rec?.face === -1 || pick?.rec?.face === 1 ? pick.rec.face : fallback(pick.key, pick.mode);

/** ms from the start of a pose to its contact frame. ONE number for the picture, the camera and the effect: `modes[mode].contact` (a frame index) when the record names it,
 *  else null (callers keep their old rule for the old attack sheets so nothing that exists moves). */
export function foeContactMs(rec, mode) {
  const anim = rec?.modes?.[mode], f = anim?.contact;
  if (!anim || !Number.isInteger(f) || f < 0) return null;
  return anim.durations.slice(0, Math.min(f, anim.durations.length)).reduce((a, b) => a + b, 0);
}

/** FA2b: moves that are a RUSH (the boss charges the team) and keep the dash even if one day they lose their card. Skill ids, so no foe is named in code. */
export const FOE_RUSH_SKILLS = Object.freeze(['armyCharge', 'skyDash', 'simoCharge']);

/** FA2b: does the foe stay where it stands for this blow? The small foes' howl / spite (a group move with no card, drawn as a `group` sheet) is a sound that leaves them -
 *  the wave runs to the team by itself. Heavy / attack blows and every move with a card (the bosses') dash as before; a rush skill dashes whatever its card says.
 *  `ultimate` = battle.ultimate, `mode` = the drawn mode the foe plays. */
export const foeStaysPut = (ultimate, mode) => mode === 'group' && !!ultimate?.noCard && !FOE_RUSH_SKILLS.includes(ultimate.skill);

/** FA2b: a drawn move under a full-screen card. The card hides the arena until it starts to fade, so the move starts early enough that frame `revealFrame` (the wind-up,
 *  frame 2 = index 1) begins just as the card starts to fade. Returns ms from the start of the turn to START the sheet (never negative). */
export const FOE_CARD_REVEAL_FRAME = 1;
export function foeCardPoseStart(rec, mode, fadeAtMs, revealFrame = FOE_CARD_REVEAL_FRAME) {
  const durations = rec?.modes?.[mode]?.durations;
  if (!Array.isArray(durations)) return Math.max(0, fadeAtMs);
  return Math.max(0, fadeAtMs - durations.slice(0, Math.min(revealFrame, durations.length)).reduce((a, b) => a + b, 0));
}

/** FA2b: ms from the start of a card turn to the END of the drawn move (the whole sheet played from `foeCardPoseStart`), plus a short tail. The turn is never shorter than
 *  `baseMs` (the old card turn), and never longer than `baseMs + maxExtraMs`. */
export function foeCardTurnMs(rec, mode, fadeAtMs, baseMs, { tailMs = 30, maxExtraMs = 600 } = {}) {
  const durations = rec?.modes?.[mode]?.durations;
  if (!Array.isArray(durations)) return baseMs;
  const end = foeCardPoseStart(rec, mode, fadeAtMs) + durations.reduce((a, b) => a + b, 0) + tailMs;
  return Math.min(baseMs + maxExtraMs, Math.max(baseMs, Math.round(end)));
}
