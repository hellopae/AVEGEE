// FB3-BT2: how tall an enemy stands on the battle stage, as a multiple of the team's "adult" height (Kan / Dam / Plerng / Taan = 1.0).
// Owner 26 Nov: "an ordinary human soul is already much bigger than the team" -> every enemy is sized from the MEASURED visible pixels of its picture
// (transparent padding never counts), by a tier table, so a ghost is about as tall as Boon / Kan, a demon a little taller, a boss clearly taller but not a wall.
// No pixel of any picture is touched: only the box the <img> is drawn in changes.
import { isPret, PRET_SCALE } from './enemy-art.js';
import { spriteKey } from './battle-facing.js';
import { BATTLE_TRIM } from './character-scale.js';
const BOON_TRIM = BATTLE_TRIM.boon;

/** Visible height of a foe in units of the team's adult height. */
export const FOE_TIER = Object.freeze({
  human:1.00,      // souls of people, spirits, story souls and fighters who are plain humans (EV12: Khun Phaen is one of these)
  ghost:1.00,      // ordinary ghosts
  minion:1.10,     // small odd monsters and machines
  demon:1.25,      // demons and big animals: "a little bigger"
  brute:1.40,      // the heavy ones of a demon family
  boss:1.65,       // bosses: clearly bigger, never a wall in front of the team
  bigBoss:1.85,    // the zone bosses / throne bosses
  giant:2.00,      // the dragon and the great serpent
});
/** Wide pictures (crouching, floating hair, snakes): never wider than this many times the tier height. */
export const FOE_MAX_ASPECT = 1.5;
/** Khun Phaen is "an ordinary man" (EV12). At .965 he stood a head below the team on the stage (owner 17 Dec, BT1: "a little small - as big as the Yomathat team").
 *  1.04 = a touch above the adult unit of the team (Kan / Dam / Plerng / Taan = 1.0): measured on the Thai court with the 5-member team his visible height is 0.120 of the stage height
 *  against 0.115 for Kan / Plerng / Taan, 0.107 Boon, 0.098 Yama - the tallest figure of the team, still within 5 % of Kan, and far below the boss tier (Hanuman 1.65). */
export const KHUNPHAEN_UNITS = 1.04;

const SPECIAL = Object.freeze({
  'boss-frontier-th':FOE_TIER.bigBoss * 1.5,
  'boss-frontier-cyberhell':FOE_TIER.bigBoss * 1.5,
  'boss-khunphaen-th':KHUNPHAEN_UNITS,
  'boss-tester-west':FOE_TIER.human, // Eirlin uses the same adult unit as her summon.
  'mob-q-ashsmoke':FOE_TIER.ghost*.8,
  'mob-hitodama':FOE_TIER.ghost*.9, 'mob-hitodama-asia':FOE_TIER.ghost*.9,
  'mob-pop':FOE_TIER.minion, 'mob-kasha-asia':FOE_TIER.minion,
  'mob-bot':FOE_TIER.minion, 'mob-bot-cyberhell':FOE_TIER.minion, 'mob-bug':FOE_TIER.minion, 'mob-bug-cyberhell':FOE_TIER.minion,
  'mob-worm':FOE_TIER.minion, 'mob-worm-cyberhell':FOE_TIER.minion,
  'mob-werewolf':FOE_TIER.demon, 'mob-krahang':FOE_TIER.minion,
  'mob-cyber-guard':FOE_TIER.demon, 'mob-cyber-guard-cyberhell':FOE_TIER.demon,
  'mob-cyber-lancer':FOE_TIER.demon, 'mob-cyber-lancer-cyberhell':FOE_TIER.demon,
  'mob-cyber-brute':FOE_TIER.brute, 'mob-cyber-brute-cyberhell':FOE_TIER.brute,
  'mob-q-ashsmoke-big':FOE_TIER.demon, 'mob-q-gauze-big':FOE_TIER.demon, 'mob-q-tale-big':FOE_TIER.demon,
  'col-s4':FOE_TIER.bigBoss, 'col-s7':FOE_TIER.human, 'col-s8':2.25,
  'col-s9':FOE_TIER.bigBoss, 'col-s10':FOE_TIER.giant,
  'boss-orochi-asia':FOE_TIER.giant * 1.8,
  'boss-ryujin-asia':FOE_TIER.giant, 'boss-jormungandr-west':FOE_TIER.giant,
  'boss-cerberus-west':FOE_TIER.boss, 'boss-cerberus-gate-west':FOE_TIER.boss, 'guard-cerberus-west':FOE_TIER.boss,   // wide (three heads): boss tier, so it is not bigger than it was
  'boss-wukong-clone-asia':FOE_TIER.boss,   // FB11 WK5 (owner e12): a clone stands exactly as tall as Wukong himself
  'boss-hanuman-th':FOE_TIER.boss, 'boss-wukong-asia':FOE_TIER.boss, 'boss-guanyu-asia':FOE_TIER.boss, 'boss-guanyu-asia-guard':FOE_TIER.boss,
  'boss-loki-west':FOE_TIER.boss, 'boss-phantom404-cyberhell':FOE_TIER.boss,
  'hero-boss':FOE_TIER.bigBoss, 'zone-boss':FOE_TIER.bigBoss,
});

/** Tier (units of the team's adult height) for one enemy picture. Unknown pictures are treated as ordinary ghosts, never as bosses. */
export function foeUnits(src, { boss = false, battleKind } = {}) {
  if (battleKind === 'soul') return FOE_TIER.human * 1.5;
  const key = spriteKey(src).replace(/^(.*?)(-profile)$/, '$1');
  if (isPret(key)) return PRET_SCALE;
  if (key === 'zone-boss-west' || /^boss zone3/i.test(key)) return FOE_TIER.giant;
  if (Object.hasOwn(SPECIAL, key)) return SPECIAL[key];
  if (/^(hero-boss|zone-boss|boss zone\d)/i.test(key)) return FOE_TIER.bigBoss;
  if (/^(boss-frontier|boss-tester)/.test(key)) return FOE_TIER.bigBoss;
  if (/^leader-.*-possessed$/.test(key)) return FOE_TIER.boss;
  if (/^boss-/.test(key)) return FOE_TIER.boss;
  if (/^crew-guard/.test(key)) return 1.25;          // a hypnotised teammate keeps the height he has on our side
  if (/^crew-nira/.test(key)) return .95;
  if (/^crew-boon/.test(key)) return FOE_TIER.human * BOON_TRIM;
  if (/^crew-/.test(key)) return FOE_TIER.human;
  if (/^(spirit|soul|char|col-s|guard-)/.test(key)) return FOE_TIER.human;
  if (/^mob-q-/.test(key)) return FOE_TIER.ghost;
  if (/^mob-/.test(key)) return FOE_TIER.ghost;
  if (/\/soul-poses\//.test(String(src))) return FOE_TIER.human;
  return boss ? FOE_TIER.boss : FOE_TIER.ghost;
}

/** Size of the enemy picture's box so that its VISIBLE part is `units` x adultVis tall (width capped for wide pictures and for the room it has).
 *  box = visible fraction of the picture { w, h } (0-1) · aspect = naturalWidth / naturalHeight · returns { w, h } px of the whole <img> box. */
export function planFoeSize({ box, aspect, adultVis, units, roomW = Infinity }) {
  if (!box || !(box.h > 0) || !(box.w > 0) || !(aspect > 0) || !(adultVis > 0)) return null;
  let visH = adultVis * units;
  const visW = h => h * (box.w * aspect) / box.h;       // visible width at visible height h
  const maxW = Math.min(visH * FOE_MAX_ASPECT, roomW);
  if (visW(visH) > maxW) visH = maxW * box.h / (box.w * aspect);
  const h = visH / box.h;
  return { h, w:h * aspect, visH };
}

// Orochi's widest frame reaches 297 px right of the anchor and the tallest
// reaches 419 px above it, for a standing height of 401 px. Fit once for all poses.
export function orochiLayout(width, height, hudTop = height, queueBottom = 0) {
  const narrow = width < height * 1.4;
  const center = width * (narrow ? .68 : .785);
  const feet = Math.min(height * .72, hudTop - 8);
  const maxHeight = Math.min(height * .42, (width - center - 8) * 401 / 297,
    (feet - queueBottom - 8) * 401 / 419);
  return { center, feet, maxHeight };
}
