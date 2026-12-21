import {zoneClaimed,recordZoneWin,giveReplayItem} from './station-mastery.js';
import { finishPersonalSkillTraining } from './training.js';
// G5: real-time cooldowns; game ticks are work periods, not calendar days.
export const STOKE_COOLDOWN = 20_000;
export const TRAIN_COOLDOWN = 300_000;
export const FIRE_MAX_LEVEL = 4;
export const FIRE_BONUS_PER_LEVEL = .03;   // Claudy 10 ต.ค.: ลด .05 → .03 หลัง G4 ทำให้ cyber breach เป็นหน้าผา (สูงสุด 3 ระดับ = +9%)
// Zone 1 stone courtyard and carpet. The forge cuts into the right edge;
// the jars sit inside the courtyard, with a narrow strip of stone in front.
export const KRATA_WALK = [{
  poly:[
    [.033,.563],[.061,.541],[.119,.482],[.109,.446],[.181,.422],[.182,.379],
    [.246,.322],[.245,.438],[.756,.438],[.753,.320],[.778,.328],[.811,.367],
    [.830,.441],[.862,.488],[.850,.547],[.768,.572],[.722,.606],[.759,.710],
    [.826,.715],[.861,.756],[.962,.765],[.992,.752],[.992,.772],[.858,.802],
    [.566,.810],[.577,1],[.423,1],[.434,.810],[.204,.802],[.196,.727],
    [.151,.673],[.063,.646],[.039,.609],
  ],
  holes:[[[.064,.580],[.095,.573],[.138,.580],[.142,.630],[.118,.636],[.084,.640],[.061,.629]]],
}];
export function normalizeFireControl(value) {
  const out = { actors:{}, stokeReadyAt:0 };
  if (!value || typeof value !== 'object') return out;
  out.stokeReadyAt = Number.isFinite(value.stokeReadyAt) ? Math.max(0,value.stokeReadyAt) : 0;
  for (const [id, state] of Object.entries(value.actors || {})) {
    if (!state || typeof state !== 'object') continue;
    out.actors[id] = { level:Math.max(0,Math.min(FIRE_MAX_LEVEL,Math.floor(Number(state.level)||0))), readyAt:Number.isFinite(state.readyAt)?Math.max(0,state.readyAt):0 };
  }
  return out;
}
export const stokePosition = elapsed => .5 + .44 * Math.sin(elapsed * Math.PI / 850);
export const stokeHit = pos => pos >= .42 && pos <= .58;
export const trainingRadius = elapsed => 2.2 - (elapsed % 2200) / 2200 * 1.65;
/** FB3-MN3 (owner m2: "still hard ... at most 3 hits whatever I do"). Cause found by driving the real overlay: a press is already judged at pointerdown (not at release) and 5 hits are possible when pressed
 *  exactly on the green ring - but the window was tight and one-sided in practice: a person reacts ~250 ms after seeing the ring touch the green one (ring speed .00075/ms = .19 of radius), so the press arrived at
 *  radius ~.8 where the old rules gave NO hit (hit band .88-1.12, the ring reset at .86), while every tap in the long early stretch (1.12 - 2.2, ~1.1 s of every 1.65 s ring) cost one of only 3 misses.
 *  Now: the hit band is .74-1.14 (credits up to ~300 ms of reaction time), taps far from the green ring (> TRAINING_FAR) are free, and the ring is only retried below TRAINING_RESET. Press = pointerdown / Space / Enter, never release. */
export const TRAINING_HIT_MIN = .74, TRAINING_HIT_MAX = 1.14, TRAINING_FAR = 1.5, TRAINING_RESET = .68;
export const trainingHit = radius => radius >= TRAINING_HIT_MIN && radius <= TRAINING_HIT_MAX;
/** a tap while the white ring is still far away: ignored, costs nothing */
export const trainingFar = radius => radius > TRAINING_FAR;
export function trainingAttempt(state, hit) {
  if (state.done) return state;
  const next = {...state, hits:state.hits + (hit?1:0), misses:state.misses + (hit?0:1)};
  next.done = next.hits >= 5 || next.misses >= 3;
  next.won = next.hits >= 5;
  return next;
}
export const krataMethods = {
  fireActorId(actor = 'yama') { return actor === 'yama' ? 'yama' : actor && typeof actor === 'object' && actor.k === 'plerng' ? actor.id || `${actor.homeZone || this.zone}:plerng` : null; },
  fireControlState(actor = 'yama') { return this.fireControl?.actors?.[this.fireActorId(actor)] || {level:0,readyAt:0}; },
  controlledFireDamage(base, actor = 'yama') { return Math.round(base * (1 + FIRE_BONUS_PER_LEVEL * this.fireControlState(actor).level)); },
  activePunishmentSlots(st, now = Date.now()) {
    if (!st || !this.stations.includes(st) || !['krata','lokan'].includes(st.def.k) || st.build || st.repair || st.fire >= 100) return [];
    return st.slots.filter(s => (!s.pendingUntil || s.pendingUntil <= now) && s.progress < s.need);
  },
  krataSlots(st, now = Date.now()) {
    return st?.def.k === 'krata' ? this.activePunishmentSlots(st, now) : [];
  },
  stokeWhy(st, now = Date.now()) {
    if (!this.krataSlots(st,now).length) return 'g5.noSouls';
    return (this.fireControl?.stokeReadyAt || 0) > now ? 'g5.cooldown' : '';
  },
  beginStoke(st, now = Date.now()) {
    if (this.stokeWhy(st,now) || this._krataSession) return null;
    this.fireControl = normalizeFireControl(this.fireControl);
    this.fireControl.stokeReadyAt = now + STOKE_COOLDOWN;
    const session = {kind:'stoke',st,zone:this.zone}; this._krataSession = session;
    this.save(); return session;
  },
  finishStoke(session, hit, now = Date.now()) {
    if (!session || this._krataSession !== session || session.kind !== 'stoke') return false;
    this._krataSession = null;
    this.fireControl.stokeReadyAt = now + STOKE_COOLDOWN;
    if (session.zone !== this.zone || !this.stations.includes(session.st)) return false;
    if (hit) for (const slot of this.krataSlots(session.st,now)) slot.progress += (slot.need-slot.progress)*.2;
    this.save(); return true;
  },
  fireTrainingWhy(actor, now = Date.now()) {
    const id = this.fireActorId(actor);
    if (!id || (actor !== 'yama' && !this.crew.includes(actor))) return 'g5.unavailable';
    const state = this.fireControlState(actor);
    return state.readyAt > now ? 'g5.trainWait' : '';
  },
  beginFireTraining(actor, now = Date.now()) {
    if (this.fireTrainingWhy(actor,now) || this._krataSession) return null;
    const session = {kind:'training',actor,id:this.fireActorId(actor),zone:this.zone,hits:0,misses:0,done:false};
    this._krataSession = session; return session;
  },
  attemptFireTraining(session, hit, now = Date.now()) {
    if (!session || this._krataSession !== session || session.kind !== 'training' || session.zone !== this.zone) return null;
    if (session.actor !== 'yama' && !this.crew.includes(session.actor)) { this._krataSession=null; return null; }
    const before = { zones:structuredClone(this.zoneRewards), inventory:{...this.inventory}, fireControl:structuredClone(this.fireControl), training:structuredClone(this.training), session:{...session} };
    Object.assign(session,trainingAttempt(session,hit));
    if (session.done) {
      this._krataSession = null;
      if (session.won) {
        this.fireControl = normalizeFireControl(this.fireControl);
        const state = this.fireControlState(session.actor);
        const repeat=zoneClaimed(this,'fire')||state.level>=FIRE_MAX_LEVEL;
        if(repeat)session.item=giveReplayItem(this);
        else recordZoneWin(this,'fire');
        this.fireControl.actors[session.id] = {level:state.level+(repeat?0:1),readyAt:now+TRAIN_COOLDOWN};
        if (session.actor !== 'yama') session.unlockedSkill = finishPersonalSkillTraining(this, session.actor, 'krata', Math.round(100 * session.hits / (session.hits + session.misses)));
        if (!this.save()) {
          this.zoneRewards=before.zones;this.inventory=before.inventory;delete session.item;this.fireControl = before.fireControl; this.training = before.training;
          Object.assign(session,before.session); this._krataSession = session; return null;
        }
      }
    }
    return session;
  },
  cancelKrata(session) { if (this._krataSession === session) this._krataSession = null; },
};
