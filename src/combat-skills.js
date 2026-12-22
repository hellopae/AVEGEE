import { getLang } from './i18n.js';
import {drillRank} from './station-mastery.js';
import { ALLY_ZONE_SCALE, TRAINING_RULES } from './data.js';
import { actorTraining, effectiveAllyStats } from './progression.js';

// VO2N: keep .name a string for battle, rewards and training, even after a language switch.
// Thai buttons need explicit word breaks. English wraps at spaces.
function voicedSkill(thParts, en, stats) {
  const parts = { th:thParts, en:[en] };
  return { ...stats,
    get name() { return this.chipParts.join(''); },
    get chipParts() { return parts[getLang()]; },
  };
}

// C1: identity is the roster ID, never a localized name or a kind shared by branches.
export const COMBAT_SKILLS = Object.freeze({
  copperInferno:voicedSkill(['เพลิงอาญา','ทองแดง'], 'Copper Inferno', { actor:'plerng', station:'krata', damage:1.4, morale:6 }),
  mercySeal:{ chipParts:['ตราเมตตา','พิทักษ์'], actor:'nira', station:'sawan', name:'ตราเมตตาพิทักษ์', heal:1.5, shield:18, cap:36, buff:.15, morale:6 },
  lotusSanctuary:voicedSkill(['บัวบุญ','คุ้มชีพ'], 'Lotus Sanctuary', { actor:'boon', station:'sawan', heal:1.3, shield:24, cap:48, buff:.2, morale:6 }),
  laborJudgment:voicedSkill(['กระบอง','พิพากษา','หินผา'], 'Judgement Club', { actor:'taan', station:'lan', damage:1.45, morale:6 }),
  shadowCleaver:voicedSkill(['คมเงา','ทลายตรวน'], 'Shadow Cleaver', { actor:'dam', station:'lan', damage:1.45, morale:6 }),
  abyssGatebreaker:voicedSkill(['ทวารบาล','ทลาย','โลกันต์'], 'Lokantara Breaker', { actor:'guard', station:'lokan', damage:1.3, morale:8 }),
  karmaFracture:voicedSkill(['กระจกกรรม','สะท้อนคม'], 'Karma Mirror', { actor:'kan', station:'krajok', base:28, morale:6 }),
  teamJudgment:{ chipParts:['ประสาน','พิพากษา'], actor:'yama', name:'บัญชาการประสานยมทูตพิพากษา', shortName:'ประสานพิพากษา', mp:24, turns:5 },
  // QUEST-REWARDS (10 พ.ย. 2569) — ท่าไม้ตายจากฉากต่อสู้ท้ายภารกิจ (Rae: Output/Rae/2026-11-10-avegee-quest-battle-script.md)
  // ผูกกับ roster ID (rosterId) ไม่ผูกกับชนิดตัวละคร: ซาโตริ@บูรพาได้ท่านี้ ซาโตริ/ซิบิลที่โซนอื่นไม่ได้ · ปลดล็อกจากภารกิจ ไม่ผ่านการฝึก (quest = id ภารกิจ)
  // ใช้ภาพ/effect ของท่าเดิมของตัวละครเดียวกันไปก่อน (combat-skill-assets.js) จนกว่า Codex จะวาดชุดใหม่
  eyeAwaitingPermission:{ chipParts:['เนตร','รอคำอนุญาต'], actor:'kan', rosterId:'asia:kan', quest:'sqKan', station:null,
    name:'เนตรรอคำอนุญาต', reflect:1.6, shield:14, cap:28, team:true, target:'foe', morale:10 },
  letterDelivered:voicedSkill(['พระคุณ','ปลดปล่อย'], 'Saving Grace', { actor:'boon', rosterId:'west:boon', quest:'sqBoon', station:null,
    heal:.7, shield:8, cap:16, buff:.1, team:true, cleanse:true, morale:10 }),
  gatekeeperStand:{ chipParts:['ทวารบาล','ยืนรับแค้น'], actor:'guard', rosterId:'th:guard', quest:'sqGuard', station:null,
    name:'ทวารบาลยืนรับแค้น', damage:.7, area:true, taunt:true, morale:10 },
});
// training-based skill of this actor kind (one per kind) — quest skills never appear here
export const skillForActor = actor => Object.keys(COMBAT_SKILLS).find(k => !COMBAT_SKILLS[k].quest && COMBAT_SKILLS[k].actor === (actor?.kind || actor?.k));
/** does this actor own that skill? quest skills belong to one roster ID only (e.g. 'asia:kan'), the others to every actor of the kind */
export const skillBelongsTo = (skill, actor) => {
  const def = COMBAT_SKILLS[skill];
  return !!def && !!actor && def.actor === (actor.kind || actor.k) && (!def.rosterId || def.rosterId === actor.id);
};
export const questSkillsForActor = actor => Object.keys(COMBAT_SKILLS).filter(k => COMBAT_SKILLS[k].quest && skillBelongsTo(k, actor));
/** unlock a quest skill straight into the owner's training record (same record the training path writes, so save/restore already carries it) */
export function unlockQuestSkill(game, skill) {
  const def = COMBAT_SKILLS[skill];
  if (!def?.rosterId) return false;
  const zone = def.rosterId.split(':')[0];
  const zones = (game.training.zones ||= {});
  const record = (zones[zone] ||= {})[def.rosterId] ||= { exp:0, readyAtTick:0, attempts:{} };
  const move = (record.moves ||= {})[skill] ||= { successes:0, high:false, unlocked:false };
  if (move.unlocked) return false;
  Object.assign(move, { successes:2, high:true, unlocked:true });
  return true;
}
export const questSkillUnlocked = (game, skill) => {
  const def = COMBAT_SKILLS[skill];
  const rec = def?.rosterId && game.training?.zones?.[def.rosterId.split(':')[0]]?.[def.rosterId];
  return !!rec?.moves?.[skill]?.unlocked;
};
export const skillUnlocked = (game, actor, skill = skillForActor(actor)) => !!skill && !!actorTraining(game.training, actor, game.zone).moves?.[skill]?.unlocked;
export function trainingSkill(actor, station) {
  const skill = skillForActor(actor);
  return COMBAT_SKILLS[skill]?.station === station ? skill : null;
}
export function recordSkillTraining(record, actor, station, score) {
  const skill = trainingSkill(actor, station);
  if (!skill || !Number.isFinite(score) || score < 60 || score > 100) return null;
  const progress = (record.moves ||= {})[skill] ||= { successes:0, high:false, unlocked:false };
  if (progress.unlocked) return null;
  progress.successes = Math.min(2, progress.successes + 1);
  progress.high ||= score >= 80;
  if (progress.successes >= 2 && progress.high) { progress.unlocked = true; return skill; }
  return null;
}
export function skillScale(game, actor) {
  const zone = actor.homeZone === 'global' ? game.zone : actor.homeZone || game.zone;
  return (ALLY_ZONE_SCALE[zone] || ALLY_ZONE_SCALE.th).ally * TRAINING_RULES.multipliers[actorTraining(game.training, actor, game.zone).level - 1];
}
export function skillEffect(game, actor, skill) {
  const def = COMBAT_SKILLS[skill], stats = effectiveAllyStats(actor, game.zone, game.training);
  const scale = skillScale(game, actor);
  return { damage:def.base ? Math.round(def.base * scale) : Math.round((stats.dmg || 0) * (def.damage || 0)),
    heal:Math.round((stats.heal || 0) * (def.heal || 0)),
    shield:Math.min(def.cap || 0, Math.round((def.shield || 0) * scale)), buff:def.buff || 0 };
}
export function grantProtection(battle, id, effect) {
  const state = (battle.protection ||= {})[id] ||= {};
  state.shield = Math.max(state.shield || 0, effect.shield);
  if (effect.goldenBell) state.goldenBell = true;
  else delete state.goldenBell;
  state.buff = Math.min(.2, Math.max(state.buff || 0, effect.buff));
  state.attacks = 2;
  // Recipient end-turn serial avoids expiring a self-cast on the casting turn.
  state.expires = (battle.actorTurns?.[id] || 0) + 2;
}
export function absorbShield(battle, id, damage) {
  const state = battle.protection?.[id], absorbed = Math.min(state?.shield || 0, damage);
  if (state) state.shield -= absorbed;
  return { damage:damage - absorbed, absorbed };
}
export function attackBuff(battle, id, damage) {
  const state = battle.protection?.[id];
  if (!state?.buff || !state.attacks || damage <= 0) return damage;
  state.attacks--;
  const result = Math.round(damage * (1 + state.buff));
  if (!state.attacks) state.buff = 0;
  return result;
}
/** FB3-EV14 (owner 26 Nov 2026: "ยมทูตแต่ละคนโจมตีเบาจัง ทั้งๆที่เป็นท่าไม้ตาย"): every ally's hit is now COMBO_CREW_MULT x that ally's own normal-move damage
 *  (was a flat 8 x zone/training scale - about a quarter of a normal blow), Yama's closing blow is COMBO_YAMA_BASE + COMBO_YAMA_PER_LEVEL per level above 1
 *  (was 60 + 4). A boss never loses more than COMBO_BOSS_CAP of its full HP to one combo (so it can open a boss but not end one on its own). */
export const COMBO_CREW_MULT = 2, COMBO_YAMA_BASE = 120, COMBO_YAMA_PER_LEVEL = 8, COMBO_BOSS_CAP = .6, COMBO_NO_STRIKE_BASE = 30;
export function teamCombo(game) {
  // B1 round 2 (owner 4 Dec "Yomathat deals damage too"): the escort guide is a combo member with the same formula as the crew - his own blow (game.allyStats: the strength the battle
  // menu already shows him with) x COMBO_CREW_MULT. Nobody else's multiplier changes.
  const power=1+.05*drillRank(game,'lokan');
  return [...game.battleActors().filter(a => a.id !== 'you' && !a.summoned)
    .map(a => { const own = (a.guestGuide ? game.allyStats(a) : effectiveAllyStats(a, game.zone, game.training)).dmg ?? Math.round(COMBO_NO_STRIKE_BASE * skillScale(game, a));   // Kan / Boon have no blow of their own: a plain 30 at their scale
      return { actorId:a.id, kind:a.k, homeZone:a.homeZone, damage:Math.round(COMBO_CREW_MULT * own * power) }; }),
    { actorId:'you', kind:'yama', damage:Math.round((COMBO_YAMA_BASE + COMBO_YAMA_PER_LEVEL * (game.level - 1))*power) }];
}
export function applyCombo(battle, hits) {
  let target = battle.foes.find(f => f.id === battle.selectedFoeId && f.hp > 0);
  const taken = new Map();   // total this combo has taken from each foe (for the boss cap)
  return hits.map(hit => {
    const roomOf = f => f.boss ? Math.max(0, Math.floor(f.maxHp * COMBO_BOSS_CAP) - (taken.get(f.id) || 0)) : Infinity;
    if (!(target?.hp > 0 && roomOf(target) > 0)) target = battle.foes.find(f => f.hp > 0 && roomOf(f) > 0) || battle.foes.find(f => f.hp > 0);   // a capped boss: the rest of the combo falls on its attendants
    if (!target) return { ...hit, foeId:null, dealt:0 };
    const room = roomOf(target);
    const dealt = Math.min(hit.damage, target.hp, room);
    taken.set(target.id, (taken.get(target.id) || 0) + dealt);
    target.hp -= dealt;
    return { ...hit, foeId:target.id, dealt };
  });
}
