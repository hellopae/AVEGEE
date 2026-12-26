// M2: battle move -> effect recipe. Pure data/functions (no DOM) so the mapping can be tested in node.
// Recipe ids are implemented in battle-fx.js (RECIPES). Damage values are never changed here — they only pick a visual tier.

/** Every recipe the engine knows. `heal` etc. are also drawn by the interrogation scene where relevant. */
export const RECIPE_IDS = Object.freeze([
  'slash', 'slash_cross', 'slash_multi', 'club', 'club_big',
  'punch', 'claw', 'pierce', 'bash_s', 'bash_m', 'bash_multi',
  'fire_s', 'fire_m', 'fire_l', 'fire_charge',
  'ice', 'wind', 'hypno', 'spear',
  'heal', 'shield', 'rage', 'clock', 'mirror',
  'foe_claw_s', 'foe_claw_m', 'foe_claw_l', 'foe_ult', 'foe_wail', 'burn',
]);

/** Fireball size tier from the damage the game already computed (fireDmg 40 +20 bigFire +2/level; Plerng 40+). */
export const FIRE_TIER_MEDIUM = 45;
export const FIRE_TIER_LARGE = 70;
export const fireTier = dmg => dmg >= FIRE_TIER_LARGE ? 'fire_l' : dmg >= FIRE_TIER_MEDIUM ? 'fire_m' : 'fire_s';

/** Enemy counter-attack tier from the damage dealt to our side. foeAtk is 7-15, mob 6-13, zone bosses up to ~40. */
export const FOE_TIER_MEDIUM = 14;
export const FOE_TIER_LARGE = 24;
export const foeTier = dmg => dmg >= FOE_TIER_LARGE ? 'foe_claw_l' : dmg >= FOE_TIER_MEDIUM ? 'foe_claw_m' : 'foe_claw_s';

/** BATTLE-FX (10 Nov): how hard an enemy hit looks, by who is hitting.  normal = ordinary demons · lord = border lords, possessed leaders, event captains
 *  (any `boss` foe that is not a zone boss) · boss = the zone boss / final boss.  Damage is never touched here — this only picks the visual weight.
 *  shake = extra camera shake power (px amplitude = 1 + power) · hitStop = ms the scene freezes at the moment of impact (camera.hitStop, 40..120)
 *  num = damage-number scale · rings/sparks/rocks = ground shock rings, spark count multiplier, flying rock chips · flash = full-screen colour flash alpha
 *  recoil = px the struck figure is pushed back and settles again */
export const FOE_RANKS = Object.freeze(['normal', 'lord', 'boss']);
export const FOE_RANK_FX = Object.freeze({
  normal: Object.freeze({ shake: 0,   hitStop: 60, num: 1,    rings: 1, sparks: 1,   rocks: 0,  flash: .1,  recoil: 7 }),
  lord:   Object.freeze({ shake: .8,  hitStop: 75, num: 1.25, rings: 2, sparks: 1.6, rocks: 6,  flash: .22, recoil: 12 }),
  boss:   Object.freeze({ shake: 1.6, hitStop: 90, num: 1.5,  rings: 3, sparks: 2.4, rocks: 12, flash: .34, recoil: 18 }),
});
export function foeRank(battle, foeId, ultimate = false) {
  const foe = battle?.foes?.find(f => f.id === foeId);
  if (!foe?.boss) return ultimate ? 'lord' : 'normal';
  return battle.kind === 'zoneBoss' || battle.encounter === 'boss' || /^zone-boss/.test(foe.sp || '') ? 'boss' : 'lord';
}
/** Hit colour per zone (flash / spark / ground ring texture variants that already exist as separate art keys — nothing is recoloured). */
export const ZONE_HIT_HUE = Object.freeze({
  th:        Object.freeze({ flash: 'rgb(255,120,70)',  spark: 'orange', ring: 'gold' }),
  asia:      Object.freeze({ flash: 'rgb(110,170,255)', spark: 'blue',   ring: 'blue' }),
  west:      Object.freeze({ flash: 'rgb(200,120,255)', spark: 'violet', ring: 'violet' }),
  cyberhell: Object.freeze({ flash: 'rgb(90,255,200)',  spark: 'green',  ring: 'green' }),
});

/** HIT1 (owner 26 Dec: "every hit is a sword cut - is there a punch one, so they do not repeat?"): a plain blow looks like what the striker holds in his attack
 *  drawing (judged one by one from the sprites, not from the names). slash = a blade · pierce = a point driven in (trident, iron fork, spear, crossbow bolt) ·
 *  bash_s / bash_m = something hard swung, light / heavy (hammer, ledger stack, tablet / spiked club, mace, log, staff, chain block) · punch = bare hand, fist or
 *  palm · claw = claws or fangs.  Yama always holds his sword; anybody else who is not listed punches - never a sword arc by default. */
export const STRIKER_RECIPE = Object.freeze({
  'crew:th:taan':'bash_m', 'crew:th:dam':'bash_s', 'crew:th:plerng':'punch', 'crew:th:boon':'punch', 'crew:th:kan':'punch', 'crew:th:guard':'bash_m',
  'crew:asia:taan':'pierce', 'crew:asia:dam':'bash_m', 'crew:asia:plerng':'bash_m', 'crew:asia:boon':'punch', 'crew:asia:kan':'punch', 'foe:boss-guanyu-asia':'slash',
  'crew:west:taan':'slash', 'crew:west:dam':'bash_s', 'crew:west:plerng':'pierce', 'crew:west:boon':'punch', 'crew:west:kan':'punch', 'crew:west:guard':'pierce',
  'crew:cyberhell:taan':'slash', 'crew:cyberhell:dam':'bash_s', 'crew:cyberhell:plerng':'punch', 'crew:cyberhell:boon':'punch', 'crew:cyberhell:kan':'punch', 'crew:cyberhell:guard':'bash_s',
  'crew:th:nira':'bash_s', 'crew:asia:nira':'bash_s', 'crew:west:nira':'bash_s', 'crew:cyberhell:nira':'bash_s',
  // escort guides and the helpers called from the lamp (their drawings are borrowed from the foes' atlas)
  'boss:th:zone-boss':'slash', 'foe:char-musashi-asia':'slash', 'guide:home67':'punch',
  'foe:boss-hanuman-th':'slash', 'foe:boss-wukong-asia':'bash_m', 'foe:boss-ryujin-asia':'claw', 'foe:boss-jormungandr-west':'claw', 'foe:char-lupin':'punch',
  'foe:col-s9':'bash_m', 'foe:col-s10':'punch', 'boss:asia:zone-boss':'bash_m', 'boss:west:boss-tester':'pierce', 'summon:kumanthong':'punch',
});
/** the actions that are just "he hits him": what is drawn on the foe follows the striker's drawing (opts.sheet) */
export const PLAIN_BLOWS = Object.freeze(new Set(['strike', 'helper:attack', 'helper:move', 'teamJudgment']));
/** a foe hypnotised into hitting itself, by what battle-sound.js says it holds ('blade' | 'club' | 'metal' | null) */
export const selfHitRecipe = held => held === 'blade' ? 'slash' : held ? 'bash_m' : 'punch';

const CREW_RECIPE = {
  taan: 'club',            // ทัณฑ์/โกคุ ฟาดกระบอง
  dam: 'bash_multi',       // ดำ โจมตีช่วย (ค้อน / ท่อนซุง ทุบรัว)
  nira: 'heal',            // นิรา ฟื้นบารมี - nothing is drawn on the foe
  kan: 'hypno',            // กานต์ สะกดจิต
  boon: 'heal',            // บุญ ฟื้นบารมี
  plerng: null,            // เพลิง ปล่อยไฟ — tier by damage (FB11 BT1: a fireball that travels, not the ram)
};

/** Each zone's Gate Guard attacks with his own weapon (BL2): Kumphan's mace · Guan Yu's guandao · Van Helsing's crossbow · WATSON-03's energy shield.
 *  Picked by the Guard's OWN zone (opts.zone = actor.homeZone); the club effect is Zone 1's only. */
export const GUARD_RECIPE = Object.freeze({ th:'club_big', asia:'slash_cross', west:'spear', cyberhell:'shield' });

/** Fixed (action key -> recipe). Items that heal are handled by `heal` below. */
const ACTION_RECIPE = {
  copperInferno:'fire_l', mercySeal:'heal', lotusSanctuary:'heal', laborJudgment:'club_big', shadowCleaver:'slash_multi', abyssGatebreaker:'club_big', karmaFracture:'slash', teamJudgment:'slash',
  eyeAwaitingPermission:'hypno', letterDelivered:'heal', gatekeeperStand:'club_big',
  atk: 'slash', strike: 'slash',
  fire: null,                 // tier by damage
  flameCharge: 'fire_charge',
  windFan: 'wind', wind: 'wind',
  ice: 'ice',
  hypno: 'hypno',
  valkyrieSpear: 'spear',
  rage: 'rage',
  cooldownClock: 'clock', clockReset: 'clock',
  mirror: 'mirror',
  health: 'heal', tea: 'heal', holyWater: 'heal', food: 'heal', spareHeart: 'heal', healthLarge: 'heal', holyWaterLarge: 'heal', phoenixFeather: 'heal',
};

/** Which recipe an action key (the `k` used by openBattle: 'atk', 'fire', 'crew:plerng', 'tea', ...) plays.
 *  opts: { dmg, crit, replay } pick a tier, { zone } the Gate Guard's own zone, { sheet } the striker's combat drawing (plain blows). Returns null for moves with no effect (defend/flee). */
export function recipeFor(action, opts = {}) {
  const { dmg = 0, crit = false, replay = 0 } = opts;
  if (action === 'defend' || action === 'flee') return null;
  if (opts.sheet && PLAIN_BLOWS.has(action)) return opts.sheet.startsWith('yama:') ? 'slash' : STRIKER_RECIPE[opts.sheet] || 'punch';
  if (action === 'guard' || action === 'crew:guard') return GUARD_RECIPE[opts.zone] || GUARD_RECIPE.th;
  if (typeof action === 'string' && action.startsWith('crew:')) {
    const k = action.slice(5);
    return CREW_RECIPE[k] === undefined ? 'slash' : CREW_RECIPE[k] || fireTier(dmg);
  }
  if (action === 'foe') return foeTier(dmg);
  if (action === 'fire') return fireTier(dmg);
  if (action === 'atk') return crit ? 'slash_cross' : replay > 0 ? 'slash_multi' : 'slash';
  return ACTION_RECIPE[action] || 'slash';
}

/** Weapon id (fang/chain/cane/trojan) -> slash colour set. Texture key suffix of fx-slash-arc-*. */
export const WEAPON_SLASH = Object.freeze({ kusanagi:'cyan', fafuen:'white', lokishade:'white', lumen:'cyan', fang:'ember', chain:'white', cane:'crimson', trojan:'cyan' });
export const slashColorOf = weapon => WEAPON_SLASH[weapon] || 'white';

/** Every action key the battle can issue, for the "all moves covered" test. */
export const ALL_ACTIONS = Object.freeze([
  'atk', 'strike', 'fire', 'flameCharge', 'windFan', 'rage', 'valkyrieSpear', 'cooldownClock', 'hypno', 'ice',
  'guard', 'crew:taan', 'crew:plerng', 'crew:dam', 'crew:kan', 'crew:boon',
  'tea', 'health', 'holyWater', 'healthLarge', 'holyWaterLarge', 'food', 'foe',
]);

/** T2 (17 Dec 2569): the anime fireball.  The hand charges FIRE_CHARGE_MS (the player can see it: >= 250 ms), then the ball flies FIRE_FLIGHT_MS[recipe] and hits.
 *  The effect starts a little before the cutscene card is gone (the same card -> arena hand-over every move uses), so the whole turn is longer than the old fireball by
 *  fireLeadExtra(recipe) ms (<= ~400): the camera cue and the turn timer are told the same number (ui.js). Damage / MP / balance are untouched. */
export const FIRE_CHARGE_MS = 300;
export const FIRE_FLIGHT_MS = Object.freeze({ fire_s:170, fire_m:180, fire_l:190 });
export const FIRE_HIT_MS = Object.freeze({ fire_s:FIRE_CHARGE_MS + FIRE_FLIGHT_MS.fire_s, fire_m:FIRE_CHARGE_MS + FIRE_FLIGHT_MS.fire_m, fire_l:FIRE_CHARGE_MS + FIRE_FLIGHT_MS.fire_l });
/** extra ms a fireball turn takes compared with the old one (old: impact 60 ms before the card ends; new: starts 130 ms before the card ends) */
export const fireLeadExtra = recipe => FIRE_HIT_MS[recipe] ? FIRE_HIT_MS[recipe] - 70 : 0;

/** Per-recipe metadata. `hit` = ms from the recipe's own start to the moment damage lands (damage numbers + shake line up with it).
 *  `camera` = what the M1 battle camera should do for this move (docs/battle-camera-api.md §5.1): hit weight, single/all targets, dim the background, flash. */
export const RECIPE_META = Object.freeze({
  slash:       { hit:130, camera:{ power:1, scope:'single', dim:false, flash:false } },
  slash_cross: { hit:170, camera:{ power:3, scope:'single', dim:true,  flash:true } },
  slash_multi: { hit:415, camera:{ power:2, scope:'single', dim:false, flash:false } },
  club:        { hit:110, camera:{ power:2, scope:'single', dim:false, flash:false } },
  club_big:    { hit:110, camera:{ power:3, scope:'single', dim:true,  flash:true } },
  // HIT1: the new plain blows keep the plain cut's moment and camera, Dam's three blows keep those of the flurry
  punch:       { hit:130, camera:{ power:1, scope:'single', dim:false, flash:false } },
  claw:        { hit:130, camera:{ power:1, scope:'single', dim:false, flash:false } },
  pierce:      { hit:130, camera:{ power:1, scope:'single', dim:false, flash:false } },
  bash_s:      { hit:130, camera:{ power:1, scope:'single', dim:false, flash:false } },
  bash_m:      { hit:130, camera:{ power:1, scope:'single', dim:false, flash:false } },
  bash_multi:  { hit:415, camera:{ power:2, scope:'single', dim:false, flash:false } },
  fire_s:      { hit:FIRE_HIT_MS.fire_s, camera:{ power:1, scope:'single', dim:true,  flash:false } },
  fire_m:      { hit:FIRE_HIT_MS.fire_m, camera:{ power:2, scope:'single', dim:true,  flash:false } },
  fire_l:      { hit:FIRE_HIT_MS.fire_l, camera:{ power:3, scope:'single', dim:true,  flash:true } },
  fire_charge: { hit:0, camera:{ power:2, scope:'single', dim:false, flash:false } },
  ice:         { hit:250, camera:{ power:2, scope:'all',    dim:true,  flash:true } },
  wind:        { hit:300, camera:{ power:2, scope:'all',    dim:true,  flash:false } },
  hypno:       { hit:500, camera:{ power:1, scope:'all',    dim:true,  flash:false } },
  spear:       { hit:400, camera:{ power:3, scope:'single', dim:true,  flash:true } },
  heal:        { hit:300, camera:{ power:1, scope:'all',    dim:false, flash:false } },
  shield:      { hit:0,   camera:{ power:1, scope:'single', dim:false, flash:false } },
  rage:        { hit:0,   camera:{ power:1, scope:'single', dim:true,  flash:false } },
  clock:       { hit:0,   camera:{ power:1, scope:'single', dim:true,  flash:false } },
  mirror:      { hit:0,   camera:{ power:1, scope:'single', dim:false, flash:false } },
  foe_claw_s:  { hit:170, camera:{ power:1, scope:'single', dim:false, flash:false } },
  foe_claw_m:  { hit:170, camera:{ power:2, scope:'single', dim:false, flash:false } },
  foe_claw_l:  { hit:170, camera:{ power:3, scope:'single', dim:true,  flash:true } },
  foe_ult:     { hit:80,  camera:{ power:3, scope:'all',    dim:true,  flash:true } },
  foe_wail:    { hit:320, camera:{ power:2, scope:'all',    dim:true,  flash:false } },   // FA2: the small foes' howl / spite (wailSwarm, curseChorus) - a wave from the foe over the whole team
  burn:        { hit:0,   camera:{ power:1, scope:'single', dim:false, flash:false } },
});

/** Which M1 camera cue a move plays, and when that cue's impact lands (ms at speed x1). Mirrors docs/battle-camera-api.md §4 so M2 can start
 *  a recipe early enough for its own hit moment to coincide. Pass the real CAMERA_TIMING from battle-camera.js to override these defaults. */
export const DEFAULT_CUE_TIMING = Object.freeze({ attack:360, skill:520, 'foe-attack':340, heal:300, skillCutExtra:60 });
/** T3 BT4: the enemy's rush (battle-turns.css `foeLungeAim`, .8 s) reaches its target at 36 % of its length and holds there until 56 %. The hit effect, the number, the camera impact and the
 *  recoil all land at the rush's real contact: the contact frame of the foe's drawn move, but never before the foe has arrived. */
export const FOE_LUNGE_MS = 800, FOE_LUNGE_ARRIVE = .36;
export const FOE_LUNGE_ARRIVE_MS = Math.round(FOE_LUNGE_MS * FOE_LUNGE_ARRIVE);
export const foeLungeContactMs = poseContact => Math.max(FOE_LUNGE_ARRIVE_MS, Number(poseContact) > 0 ? Math.round(poseContact) : 0);
/** T3 BT4: a repainted element must carry the rush on from where it was: `epoch` = { key, at } is kept between repaints; returns the (negative) animation-delay to give the fresh element. */
export function foeLungeDelayMs(epoch, key, now) {
  if (epoch.key !== key) { epoch.key = key; epoch.at = now; }
  return Math.min(0, -Math.round(now - epoch.at)) || 0;
}
export function cueKindFor(phaseKind, action) {
  if (phaseKind === 'foe') return 'foe-attack';
  if (action === 'atk' || action === 'strike') return 'attack';
  if (action === 'crew:nira' || action === 'phoenixFeather') return 'skill';   // HIT1: their picture on the foe is gone, their camera cue stays as it was
  const r = recipeFor(action);
  return r === 'heal' ? 'heal' : 'skill';
}
export function cueImpactAt(kind, cutMs = 0, timing = DEFAULT_CUE_TIMING) {
  if (kind === 'skill' || kind === 'foe-attack' && cutMs > 0) return cutMs > 0 ? cutMs + (timing.skillCutExtra ?? 60) : timing.skill;
  return timing[kind] ?? 0;
}

/** Melee recipes: their hit moment is lined up with the attacker's contact frame (Codex combat-sprites atlases / the sword animation).
 *  Everything else (projectiles, area spells) is launched at about half of the contact time, so the cast pose leads into it. */
export const MELEE_RECIPES = new Set(['slash', 'slash_cross', 'slash_multi', 'club', 'club_big', 'punch', 'claw', 'pierce', 'bash_s', 'bash_m', 'bash_multi']);
/** ms from the start of an attack pose to its contact frame: the manifest has no explicit hit frame, so use the end of the first half of the frames
 *  (6 frames [100,90,100,...] -> 290 ms). Pure; undefined/empty -> 0 (unknown). */
export const poseContactMs = (durations, contactFrame) => Array.isArray(durations) && durations.length
  ? durations.slice(0, Number.isInteger(contactFrame) && contactFrame >= 0 ? contactFrame : Math.ceil(durations.length / 2)).reduce((a, b) => a + b, 0) : 0;   // FA2: a record that names its contact frame (modes.<mode>.contact) wins over the "first half" guess
/** Sword swing (yama-sword.js SWORD_FRAME_MS): contact is the end of frame 4 (cut + follow-through start). */
export const swordContactMs = frameMs => Array.isArray(frameMs) ? frameMs.slice(0, 4).reduce((a, b) => a + b, 0) : 0;
/** start delay of a recipe so it lines up with the attacker's animation. contactMs = 0 when unknown (falls back to a small fixed lead-in). */
export function leadInMs(recipe, contactMs, fallbackMelee = 110) {
  const hit = RECIPE_META[recipe]?.hit ?? 0;
  if (MELEE_RECIPES.has(recipe)) return contactMs > 0 ? Math.max(0, contactMs - hit) : fallbackMelee;
  return contactMs > 0 ? Math.round(contactMs * .5) : 0;
}

/** Cast and flight use the same elemental texture; utility powers stay on the caster. */
export const POWER_VISUALS = Object.freeze({
  fire:{ projectile:'fx-fire-orb', hand:'fx-fire-orb', impact:'fx-fire-explosion', cast:'fire' },
  flameCharge:{ projectile:'fx-fire-orb', hand:'fx-fire-orb', impact:'fx-fire-explosion', cast:'fire' },
  ice:{ projectile:'fx-ice-crystal-a', hand:'fx-ice-glow-core', impact:'fx-ice-crystal-cluster', cast:'neutral' },
  windFan:{ projectile:'fx-wind-blade', hand:'fx-wind-vortex', impact:'fx-wind-vortex', cast:'neutral' },
  hypno:{ projectile:'fx-hypno-spiral', hand:'fx-hypno-spiral', impact:'fx-hypno-eye', cast:'neutral' },
  valkyrieSpear:{ projectile:'fx-spear-lance', hand:'fx-common-flash-star-white', impact:'fx-spear-pierce-cone', cast:'neutral' },
  rage:{ projectile:null, hand:'fx-aura-rage', impact:'fx-aura-rage', cast:'fire' },
  cooldownClock:{ projectile:null, hand:'fx-clock-ring', impact:'fx-clock-ring', cast:'neutral' },
  mirror:{ projectile:null, hand:'fx-mirror-glint', impact:'fx-mirror-glint', cast:'neutral' },
  roar:{ projectile:null, hand:null, impact:null, cast:'neutral' },
});
export const powerVisual = action => POWER_VISUALS[({ wind:'windFan', clockReset:'cooldownClock', clock:'cooldownClock', spear:'valkyrieSpear', fire_s:'fire', fire_m:'fire', fire_l:'fire', fire_charge:'flameCharge' })[action] || action] || null;
