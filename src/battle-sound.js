// SFX2 B1: what a blow sounds like = what is drawn for it. One table, read from the kinds the effect code already has (battle-fx-map.js recipes,
// battle-ultimate.js motifs / themes, battle-special.js drawn paths) plus what the striker holds in his combat drawing. No DOM, no audio: sfx.js plays.
import { ultimateStyles } from './battle-ultimate.js';
import { arenaMoves } from './battle-special.js';

/** sound kind -> layers. f = audio/sfx/fx-<f>.mp3 ('slash' = s1/s2/s3 in turn) · db = level · at = seconds from the blow (the file's own hit point is added by
 *  sfx.js) · len = cut after this long. Peaks are kept so that a kind never goes over full scale with the effects slider at the top (tests). */
export const BATTLE_SOUNDS = Object.freeze({
  blade:    [{ f:'slash' }],                                        // a sharp weapon cuts
  club:     [{ f:'b1', db:-5 }],                                    // club, hammer, mace, staff: a light thud, never the blade
  metal:    [{ f:'b1', db:-4 }, { f:'metal', db:-4 }],              // iron strikes
  burst:    [{ f:'b2' }],                                           // medium: a charge, a crash, earth spikes
  boom:     [{ f:'b1' }],                                           // heavy slam
  nova:     [{ f:'b3' }],                                           // the biggest (pillars of light)
  finisher: [{ f:'b3', db:-2 }, { f:'s1', db:-5 }],                 // the closing wave of the combined strike
  laser:    [{ f:'l1' }],                                           // machine beam
  holy:     [{ f:'l3' }],                                           // beam of light / water / mirror shards
  thunder:  [{ f:'t2', db:-5, at:-.2, len:.2 }, { f:'t1' }],        // the arc leads, the strike lands
});

// ---------- what the striker holds (combat-sprites catalog keys). Not listed = bare hands, claws, fangs, a scroll or a tablet: the old sound stays. ----------
const WEAPONS = {
  blade:['crew:asia:taan', 'crew:asia:guard', 'crew:west:taan', 'crew:west:plerng', 'crew:cyberhell:taan',
    'boss:th:zone-boss', 'boss:th:boss-tester', 'boss:west:hero-boss', 'boss:west:boss-tester', 'boss:west:leader-possessed',
    'foe:boss-guanyu-asia', 'foe:boss-hanuman-th', 'foe:boss-khunphaen-th', 'foe:char-musashi-asia', 'foe:col-s2',
    'foe:mob-skeleton-west', 'foe:mob-cyber-lancer-cyberhell', 'foe:mob-cyber-guard-cyberhell'],
  club:['crew:th:taan', 'crew:th:dam', 'crew:th:guard', 'crew:asia:plerng', 'crew:asia:dam', 'crew:west:dam',
    'boss:th:hero-boss', 'boss:th:boss-frontier', 'boss:th:leader-possessed', 'boss:asia:hero-boss', 'boss:asia:boss-frontier', 'boss:asia:leader-possessed',
    'boss:cyberhell:zone-boss', 'foe:boss-wukong-asia', 'foe:boss-wukong-clone-asia', 'foe:col-s5', 'foe:col-s9', 'foe:col-s10'],
  metal:['crew:cyberhell:dam', 'crew:cyberhell:guard', 'boss:asia:zone-boss', 'foe:col-s8', 'foe:mob-cyber-brute-cyberhell'],
};
const HELD = new Map(Object.entries(WEAPONS).flatMap(([kind, keys]) => keys.map(k => [k, kind])));
export const ARMED_SHEETS = Object.freeze([...HELD.keys()]);
/** 'blade' | 'club' | 'metal' | null (bare). `sheet` = one catalog key or the list to try in order. Yama always holds a sword. */
export function weaponSound(sheet) {
  for (const k of [sheet].flat()) {
    if (!k) continue;
    if (k.startsWith('yama:')) return 'blade';
    if (HELD.has(k)) return HELD.get(k);
  }
  return null;
}

/** drawn paths with their own picture (battle-special.js drawSpecial / arenaMoves) */
const DRAWN = Object.freeze({ shadowCleaver:'blade', musashi:'blade', judgment:'finisher', beam:'laser', charge:'burst', punch:'metal', thunder:'thunder', curtain:'nova' });
/** the ultimate motifs (battle-ultimate.js). 'held' = the picture is the striker's own attack: his weapon decides */
const MOTIF = Object.freeze({
  cleave:'blade', cross:'blade', spears:'blade',
  rush:'burst', spikes:'burst', dragon:'burst', pages:'burst',
  pillars:'boom', palm:'boom', coil:'boom', seal:'boom',
  chains:'metal', orbit:'club', shards:'holy', scan:'laser', beam:'laser', storm:'thunder', wings:'nova', wave:'finisher',
  clouds:'held', mist:'held', mask:'held', echo:null, bats:null, aegis:null, restore:null, grid:null,
});
/** fire, wind, ice keep the sound they had (owner 25 Dec) - unless the move is visibly a weapon's cut */
const KEPT_THEMES = new Set(['fire', 'wind', 'frost']);
const WEAPON_MOTIFS = new Set(['cleave', 'cross', 'spears', 'clouds', 'mist']);

/** the kind of a named move (boss skill, lamp helper, trained skill): its drawn path, else its motif; null = it keeps the sound it had */
export function moveSound(move, sheet = null) {
  const style = ultimateStyles[move];
  if (!style) return null;
  const path = DRAWN[arenaMoves[move]] ? arenaMoves[move] : move;
  if (DRAWN[path]) return DRAWN[path];
  if (move === 'ryujin') return 'holy';                      // drawn as a beam of water from the mouth (battle-ultimate.js waterBeam)
  if (move === 'revokeBolt') return 'thunder';               // drawn as lightning (battle-special.js)
  if (move === 'triBite' || move === 'eightFang') return 'burst';   // fangs, never the sword
  const { motif, theme } = style, kind = MOTIF[motif];
  if (KEPT_THEMES.has(theme) && !WEAPON_MOTIFS.has(motif)) return null;
  if (theme === 'wind') return null;
  return kind === 'held' ? weaponSound(sheet) : kind ?? null;
}

/** the existing synthesised sound of a recipe - what plays when a kind keeps its old sound, or when a file is not there */
const SYNTH = Object.freeze({ fire_s:'fire', fire_m:'fire', fire_l:'bigfire', fire_charge:'charge', ice:'ice', wind:'wind', hypno:'hypno', spear:'spear',
  heal:'restore', rage:'rage', clock:'clock', mirror:'mirror', burn:'fire' });
const THEME_SYNTH = Object.freeze({ fire:'bigfire', wind:'wind', frost:'ice' });

/**
 * The sound of one blow.
 *  move   = a key of ultimateStyles when a named move is drawn (else null)
 *  recipe = the battle-fx-map recipe drawn when there is no named move
 *  sheet  = the striker's combat drawing key(s)
 *  ours   = our side strikes (old sound 'hit'); false = we are struck (old sound 'hurt')
 * returns { fx: a BATTLE_SOUNDS kind, or null = the old sound stays, synth: the synthesised sound (old one / stand-in) } - never silent.
 */
export function blowSound({ move = null, recipe = null, sheet = null, ours = true } = {}) {
  const hit = ours ? 'hit' : 'hurt';
  if (ultimateStyles[move]) {
    const fx = moveSound(move, sheet), { theme, motif } = ultimateStyles[move];
    return { fx, synth:!fx && THEME_SYNTH[theme] || (!fx && (motif === 'restore' || motif === 'aegis') ? 'restore' : hit) };
  }
  const held = weaponSound(sheet);
  let fx = null;
  if (recipe?.startsWith('slash') || recipe?.startsWith('foe_claw')) fx = held;
  else if (recipe?.startsWith('club') || recipe?.startsWith('bash')) fx = held === 'blade' || held === 'metal' ? held : 'club';   // HIT1: a hard thing thuds (a ledger stack too)
  else if (recipe === 'pierce') fx = held;
  else if (recipe === 'foe_ult') fx = 'boom';
  return { fx, synth:SYNTH[recipe] || hit };
}

/** At damage contact keep a distinct percussive transient even for magic that
 * already has a cast sound. Healing and protection have no hostile contact. */
export function impactSound(options = {}) {
  const sound = blowSound(options);
  const {move, action, recipe, ours = true} = options;
  if (sound.synth === 'restore' || ['heal','shield','rage','clock','mirror'].includes(recipe)) return sound;
  if (move === 'wukong') return {fx:'club', synth:'hit'};
  if (action === 'crew:plerng') return {fx:'burst', synth:'bigfire'};
  if (sound.fx) return sound;
  const magic = ['fire','bigfire','charge','ice','wind','hypno','spear'].includes(sound.synth);
  if (!move && !magic && !action?.startsWith('crew:') && !recipe?.startsWith('foe_')) return sound;
  return {fx:magic || move ? 'burst' : 'boom', synth:ours ? 'hit' : 'hurt',
    ...(magic ? {element:sound.synth} : {})};
}
