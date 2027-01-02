import { OROCHI_CASE, OROCHI_CASE_EN } from './z2b-orochi.js';
import { KEEPSAKES, keepsakeIds, restoreKeepsakes } from './keepsakes.js';
import {LOTUS_CHAR} from './emoji-safe.js';
import {strengthRank,awardDrill,loadZoneRewards,drillRank,allyHp,allyHpMax,moralePoints} from './station-mastery.js';
import {storyPowerLocked,grantStoryBattleAbilities,restoreStoryAbilities} from './story-progression.js';
import {LEGACY_SAVE_KEY,validSlot,writeSaveSlot,readSaveSlot,clearSaveSlot,recordPlayTime} from './save-slots.js';
import {punishmentLevel,normalizePunishment,advancePunishments} from './punishment.js';
import { CYBERHELL_LAYOUT } from './town-cyberhell-layout.js';
import { SIGNAL_KEYS, RETURN_GUARD_EVENTS, signalStory, signalReady, signalRequirements, refreshSignalClose, finishSignalStory, migrateSignal } from './signal-arc.js';
import { initializeQuests, unlockQuestPorts, advanceQuest, recordQuestVerdict, merchantAvailable, advanceMerchant, finishQuestFight, SIDE_QUESTS } from './side-quests.js';
import { QUEST_FIGHTS, questFightFoes } from './quest-fights.js';
import { COMBAT_SKILLS, skillForActor, skillBelongsTo, skillUnlocked, skillEffect, grantProtection, absorbShield, attackBuff, teamCombo, applyCombo } from './combat-skills.js';
import { partyCap, selectablePartyMax, scaleEncounter } from './party-balance.js';
import { rollFrontierFoeCount, FRONTIER_REWARD_SCALE } from './encounter-balance.js';
import {useMedkit} from './medkit.js';
import {startTeaRest,advanceTeaRest,startRecoveryTeaRest,finishRecoveryRest} from './tea-staff-rest.js';
import { WANTHONG, KHUN_PHAEN_WINS } from './z1-wanthong.js';   // T5'/1
import { YOMATHAT } from './z1-yomathat.js';   // T5'/2-3
import { GATE, GATE_GRANT, GATE_VICTORY } from './z2-gate.js';   // T5'/4-5
import { GUANYIN, PETAL_NOTE, PETAL_NOTE_BEFORE } from './z2b-guanyin.js';   // T6/2
import { Z3_ARRIVE, Z3_PHANTOM_NOTE } from './z3c-arrival.js';   // T7/1
import { Z3_FRONTIER, Z3_FRONTIER_TEXT, Z3_HYPNO_TEAM, VH_JOURNAL } from './z3c-frontier.js';   // T7/2
import { LOKI } from './z3d-cases.js';   // T7b/3
import { EIRLIN } from './z3e-eirlin.js';   // T7b/4
import { SEV, SEV_LINES, SEV_JOURNAL } from './z3f-severin.js';   // T7b-2/5
import { Z4A, Z4A_ZONE4 } from './z4a-border.js';   // T8a
import { COL } from './z4b-colosseum.js';   // T8a/2
import { Z4C_JOURNAL, Z4C_HINT_AFTER, Z4_KIN } from './z4c-cases.js';   // T8b
import { Z4T, Z4T_TEXT, Z4T_JOURNAL } from './z4d-trojan.js';   // T8b/2
import { Z4S } from './z4e-sala.js';   // T8b/5
import { Z4G_KEYS } from './seized-keys.js';   // T8c
import { walkBackTarget, walkBackCavePending, fatherCavePending, zoneSeized, returnGuardPending, harbourOpen } from './seized.js';   // T8c
import { Z4L } from './z4f-lupin.js';   // T8b/6
import { Z4H, Z4H_RULER_START, Z4H_DUEL, finalBannerLabel } from './z4h-final.js';   // T8d
import { WUKONG_FLAME } from './z2b-wukong.js';   // T6/3
import { HARBOR } from './z2b-harbor.js';   // T6/4
import { RYUJIN, RYUJIN_STRIKE_LOG } from './z2b-ryujin.js';   // T6/5
import { CERBERUS, GUARD_LINES } from './z2b-cerberus.js';   // T6/6-7
import { BOATMAN, ensureBoatman, heardCount, canListen, canSing, boatLine, VERSE_OF_ZONE, BOATMAN_TEXT, BOAT_POEMS, HARBOUR_BELLS, boatPoem, OAR_NOTE } from './boatman.js';   // T5'/7
/** T5'/0: a lost side-quest fight also ends at the tea house (owner: "every kind of fight"). Set false to go back to "a lost quest fight costs nothing and stays on the map". */
export const QUEST_FIGHT_LOSE_TO_TEA = true;
/** T7: the lines of a zone event in the language of the game (data.js `lines` = Thai, `linesEn` = English when the script has it). */
/** T7/2: one of Rae's {th,en} texts in the language of the game (a list of lines is joined with a newline). */
const langPick = o => { const v = o ? (getLang() === 'en' ? o.en : o.th) : ''; return Array.isArray(v) ? v.join('\n') : v; };
const evLines = ev => (getLang() === 'en' && ev.linesEn) ? ev.linesEn : (ev.lines || {});
import {foremanCourier,foremanPhase,foremanStarving,foremanHungerBeat,advanceForeman,foremanSay} from './foreman.js';   // FOREMAN: Dam leads the workers (owner 14 Nov)
import {canteenState,prepareCooks,stepCanteen,orderRice,cancelRice,feedActor,orderCanteenMeal,advanceCanteenDiner,foodAvailable,takeFood,restoreMeal} from './canteen.js';
import {HISTORY_VERSION,syncHistory,noteBattleHistory,headId} from './history-unlock.js';
import {initializeBossJustice,queueBossJustice,bossJusticeCase,bossJusticeActive,bossJusticePending,completeBossJusticeStory,advanceBossJustice,reconcileArenaDocket} from './boss-justice.js';
import {PLERNG_WARRANT_FOOD,spiritTrait,lockSoulTrait,keeperRole,hiddenIssues,revealOneIssue,CLUE_HOLDER,justiceCorrect,keeperWorkPlan,KAN_SUPPORT} from './interrogation.js';
import {freeConstructionWorker,clearFinishedBuildJobs,normalizeWorkers,feedWorker,restWorkerAtTea,zoneWorkers,workerHireWhy,hireWorker,setWorkerMode,setWorkerServeTarget,dismissWorker,stepWorkers,advanceWorkers,workerSupervisionMultiplier,assignWorkerEscort,advanceWorkerEscort,releaseWorkerEscort,workerDiscs} from './workers.js';
import {initializeBossGuides,bossGuideState,bossGuideWaiting,bossGuideFollowing,bossGuideDismissed,bossGuideCombatant,recordBossGuideWin,queueBossGuideStory,completeBossGuideStory} from './boss-guides.js';
import {dungeonBackground} from './dungeon-art.js';
import {routeBattleBackground} from './battle-background.js';
import {themeBackground} from './theme-assets.js';
import {dungeonAtCheckpoint,dungeonAtPatrol,dungeonAtExit,dungeonChaseReach,dungeonPoint,DUNGEON_PROGRESS,DUNGEON_TOTAL,dungeonRouteTotal,dungeonCheckpointProgress} from './dungeon-view.js?v=l5';
import {retreatS} from './dungeon-chase.js?v=l5';
import { routeBossCave, routeCaptainCave, captainCaveForZone, routeChallengeCamp, challengeCampForZone } from './route-geometry.js';
import {initializeZoneTravel,openDungeonRoutes,beginDungeon,dungeonStatus,nextDungeonEncounter,resolveDungeonEncounter,leaveDungeon,restartDungeonAtMouth,activateHarbour,harbourDestinations,canTravelZone,finishZoneArrival,dungeonPatrols} from './zone-travel.js';
import {foeFit} from './foe-turn-fit.js';
import {ensureTurnQueue,activeCombatUnit,completeCombatTurn,combatTimeline,foeTurnsOf,foeHitScale,makeFoeBurn,burnTickDamage} from './battle-turns.js';
import { CREW_HOME_STATION, HOME_RADIUS } from './crew-presence.js';
import {townFor,prepareTown,recoverFeet} from './route-blockout/town-floor.js';
import {stationPlan} from './route-blockout/town-bases.js';
import { TOWN_CREW, TOWN_CREW_STAGE, TOWN_GUARD_POST, TOWN_SPOTS, TOWN_RIVER_Y, TOWN_SHORE_SPANS, setTownSlotOpen, townPaintFloorAt, townLayoutZone } from './town-layout.js?v=k1d';
import { solidRects, slotOpenCells } from './slot-open.js';
import { isTownZone, TOWN_SKIN_ZONES } from './zone-skin.js';
import { gateKarma, gateTotalKarma, relieveGateKarma } from './h4-location-ui.js';
import { krataMethods, normalizeFireControl } from './krata-control.js';
import { westSpiritsFrozen, WEST_DEVA_RUN_MS, WEST_DEVA_EXIT_MS } from './west-events.js';
import { YAMA_SKILL_SECONDS, yamaSkillRemaining } from './yama-cooldown.js?v=j1';
import { actorStanding, specialCooldown, weightedTarget, targetWeight, recoverActor, RECOVERY_MS } from './actor-recovery.js';
import { effectiveAllyStats, normalAttack, normalizeTraining, migrateStatTraining, merchantStock, medicineResult } from './progression.js';
import { isFrontierDuoBattle } from './nira-combat.js';
import { trainingTargets, trainingWhy, beginTraining, finishTraining } from './training.js?v=minigame-review-20261011';
import { migrateFinalEvent, nextFinalEncounter, winFinalEncounter, acknowledgeFinalReward, RULER_ORDER, MINION_WAVES, finalPhaseAfterBattle } from './final-event.js';
import { LEGACY_ITEM_IDS, PHOENIX_FEATHER, FINAL_EVENT, TEAM_PRESSURE, BOSS_BALANCE, BOSS_ULTIMATE, BOSS_ULTIMATE_RHYTHM, bossUltimateDue, WEAPONS, WEAPON_EFFECT_COOLDOWN, CHALLENGE_STORY_KEY, CHALLENGE_BOSS_LEAVES, CHALLENGE_REST_WAVE, CHALLENGE_REPLAY, CHALLENGE_EXP, CHALLENGE_STAND, challengeKeyOf } from './data.js';
import { ROSTER_VERSION, TEAM_LIMITS, ROSTER_BACKUP_KEY, rosterId, actorFromLegacy, snapshotRoster, teamIds, teamKeys, migrateRosterSave, syncRoster } from './roster.js';
import { mirrorBeam } from './mirror-charge.js';
import { buildLocked, buildUnlockLv, recommendedBuild, Z1_BUILD_PLAN } from './unlocks.js';
import { authorityPunishmentCutscene } from './narrative-cutscenes.js';
import { buildVerdictScene, buildVerdictReview } from './verdict-scene.js';
import { calcRemorse, remorseOf, isRepentant } from './remorse.js';
import { meleeSwing, capWithRage, weaponOnHit } from './weapons.js';
// game.js — สถานะเกม · วาระ (tick) · สูตรตัดสิน
import { SINS, DEEDS, MERITS, WHO, STATIONS, CREW, BAL, EVENTS, SCENE, SPOTS, QUEUE_LINE, GUARD_POST,
         POWERS, DENIALS, HARD_CASES, ITEMS, ITEM_SPOTS, DOC_BONUS,
         MOB, GUARD, LEVELS, SPIRIT_OF, spiritFor, safeSp, starsOf,
         SELF, ORDER_TIERS, KARMA_TIERS, KARMA_RELIEF, TARANG, KRAJOK,
         SOLID_LINES, SOLID_BY_SIN, ADMIT_TPL, MERIT_SOLID, CRACK_LINES, HOLD_LINES, RETURN,
         voice, SEX_OF, BATTLE, bossUltimate, YAMA_FIGHT, ZONES, FOE_TALK, MOB_TALK,
         STATION_CAP, BUILD_TIME, REPAIR_TIME, DAD, CREW_HELP_LV, ORDER_WARN, crewName, FRONTIER,
         MERCHANT, BOON_SHOP, UPGRADES, authorityOf, fmtAuthority, BOSS_NAMES,
         syncSceneZone, ZONE_EVENTS, ZONE_BOSS_AT, scaleFoeHp, scaleFoeAtk, ZONE_ENTRY, isTrialDestination, isFrontierBreachEvent, guardName, guardMoveName } from './data.js';
import { CASES_BY_ZONE, ALL_CASES, isPure, CASE_EVERY } from './cases.js';
import { WALK_SLICE_MS } from './walk-motion.js';
import { canWalk, stepTo, nearestWalk, findPath, setBlocks, resetWalk, walkVersion, setNpcDiscs, canWalkAvoid, clearLine } from './walk.js?v=k1d';
import { DEVA_MAP } from './deva-map.js';
import { standPoints } from './npc-stand.js';
import { footOf, blockRectsOf, artEpoch, hiddenAt, artUrl } from './art.js';
import { t, getLang, sourceText } from './i18n.js';
import { planSkill, skillState, summonFoes, settleSummons, hasSkills, pickText } from './boss-skills.js';
import { BOSS_SKILLS, crowdSkillsFor } from './boss-skills-data.js';
import { STORY, ABILITY_REWARDS, storyOf } from './story.js';
import { TH_STORY_CASES, TH_STORY_CASE_KEYS, EVENT_AFTER_CASE, storyCaseDone, owedStoryCase, storyCaseRow, isStoryCaseKey, guardUnlocked, BREACH_FINALE_AT, SITA, SITA_CASE, SITA_CHOICE_KEYS } from './z1-events.js';
import { KIN_BY_KEY as Z2_KIN_BY_KEY, Z3_KIN, Z3_KIN_AWAY } from './z3g-kin.js';   // T7c/6: one lookup for the relatives of Zone 2 and Zone 3
import { Z2_KIN, Z2_TEXT, Z2_JOURNAL, WUKONG_CAMEO, Z2_KIN_REPEAT_LINE, refreshGranaryText } from './z2-events.js';
import { lt } from './lamp-text.js';
import { freshMagic, ensureMagic, receiveLamp, unlockSummoner, summonerOf, rechargeTreasures, treasureState, devUpgradeLamp, setSlot, summonWhy, summonDamage, summonGuard, spendSummon, lampAllSpent, lampOwned, SUMMON_USES, HELPER_ACTS, SUMMON_LEAVE_MS, helperActor, helperActDamage, helperGuardAct } from './lamp.js';   // T4: Magic Lamp / summon state (global, not per zone)
import { applySoulPortrait, reconcileSoulPortraits, reconcileSoulTraits } from './soul-portraits.js';
import { escortCrewPosition, pathLength, ESCORT_PICKUP_SPEED } from './escort.js';
const EVENT_WEAPON_STORIES = {
  fafuen:KHUN_PHAEN_WINS, kusanagi:['z2-orochi-gift'], lokishade:[LOKI.winStory], lumen:[Z4A.lumenWin],
};
const ZONE_BOSS_SKILL_KEY = { th:'yomathat', asia:'lianGang', west:'severin', cyberhell:'archonZero' };   // BOSS-SKILLS: data-driven boss moves
/** L2: share of damage that still gets through while the target is in the defend stance (was an inline .5) */
export const DEFEND_DAMAGE_RATIO = 0.5;

const clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
const LOTUS_BOON_CUT = 8;   // ดอกบัวหนึ่งดอกที่มอบให้บุญลดกรรมของยมบาทน้อย (ค่าเดิมของ offerLotusBoon)
/** ชื่อกับคำบรรยายซ้ำกันไหม — ใช้ตัดบรรทัดล่างที่พูดซ้ำของเดิม */
export const sameLabel = (a, b) => !a || !b || a.includes(b) || b.includes(a);
const pick = a => a[Math.floor(Math.random() * a.length)];
/** สุ่มแบบกันซ้ำข้ามวิญญาณ (เพิ่ม 17 ก.ย. 2569 — เจ้าของทัก "วิญญาณติดกันพูดบรรทัดเดิมซ้ำ")
 *  จำบรรทัดที่ใช้ล่าสุด 30 บรรทัดไว้ใน g.recentLines (ข้ามทุกกองรวมกัน เพราะเนื้อความแต่ละกอง
 *  ไม่ซ้ำกันอยู่แล้ว ไม่ต้องแยก state ต่อกอง) — สุ่มจากบรรทัดที่ "ไม่อยู่ในนั้น" ก่อนเสมอ
 *  ถ้ากองนั้นบรรทัดสั้นจนหมดกอง (เช่น soul.pool.deny ของสำนวนเขียนมือมีแค่ 2 บรรทัด) ค่อยยอมสุ่มซ้ำ */
const RECENT_CAP = 30;
function pickFresh(pool, recent) {
  if (!pool || !pool.length) return null;
  const fresh = pool.filter(t => !recent.includes(t));
  const chosen = pick(fresh.length ? fresh : pool);
  recent.push(chosen);
  if (recent.length > RECENT_CAP) recent.shift();
  return chosen;
}
/** เหมือน pickFresh แต่ตัดออกจาก arr เองด้วย (ใช้กับลูปที่ splice ทีละบรรทัดกันซ้ำภายในดวงเดียวกันอยู่แล้ว) */
function spliceFresh(arr, recent) {
  const freshIdxs = [];
  for (let i = 0; i < arr.length; i++) if (!recent.includes(arr[i])) freshIdxs.push(i);
  const idx = freshIdxs.length ? freshIdxs[Math.floor(Math.random() * freshIdxs.length)]
                                : Math.floor(Math.random() * arr.length);
  const [chosen] = arr.splice(idx, 1);
  recent.push(chosen);
  if (recent.length > RECENT_CAP) recent.shift();
  return chosen;
}
let SEQ = 1;
// Keep the old single-foe API as accessors for saved tests and bossUltimate;
// HP and status have exactly one owner, the foe object.
function prepareBattle(b, hp, maxHp = hp) {
  if (!b.foes) b.foes = [{ id: 'foe-1', who:b.who, sub:b.sub, sp:b.sp,
    hp, maxHp, atk:b.foeAtk, stun:0, confuse:0 }];
  b.selectedFoeId ||= b.foes[0].id;
  b.counterIndex ||= 0;
  const selected = () => b.foes.find(f => f.id === b.selectedFoeId) || b.foes[0];
  Object.defineProperties(b, {
    foeHp:{ get:() => selected().hp, set:v => { selected().hp = v; }, configurable:true },
    foeMax:{ get:() => selected().maxHp, configurable:true },
    stun:{ get:() => selected().stun, set:v => { selected().stun = v; }, configurable:true },
    confuse:{ get:() => selected().confuse, set:v => { selected().confuse = v; }, configurable:true },
  });
  return b;
}
const soulFitsZone = (s, zone) => zone !== 'asia' || (/^A(?:[1-9]|1\d|20)$/.test(s && s.case || '') || ALL_CASES.some(c=>(c.quest||c.z2)&&c.k===s?.case&&c.zone===zone));

export function createGame() {
  syncFrontierPos('th'); // Set the city before crew/station instances capture their home geometry.
  const g = {
    training: normalizeTraining(),
    tick: 0, coin: BAL.startCoin, food: BAL.startFood,
    playTimeMs: 0, playTimePartial: false,
    // ข้อ A คุณเป้ 24 ก.ย. 2569 (ชุดที่ 8) — สถานะอิ่ม/หิวของยมทูตที่ "กำลังทำงาน" อยู่ตอนนี้
    // คำนวณใหม่ทุกวาระใน step() · fed/workingCrew ใช้แสดงผลบนจอเท่านั้น ไม่ต้องเซฟ (คิดใหม่ได้ทุกครั้ง)
    fed: true, workingCrew: new Set(),
    order: 72, karma: 0, hp: BAL.startHp,
    // ข้อ A คุณเป้ 24 ก.ย. 2569 — ตวาดข่มขู่ (roar) เลิกใช้ ammo/item แล้ว เปลี่ยนเป็นคูลดาวน์เวลาจริง
    // readyAt: 0 = ใช้ได้ทันทีตั้งแต่เริ่มเกม · ammo/max ของ roar เหลือไว้เฉยๆ ไม่ได้ใช้กันอีกแล้ว (กันเซฟเก่าพัง)
    powers: POWERS.map(p => ({ ...p, cd: 0, ammo: 0, max: p.k === 'roar' ? 3 : 2, readyAt: 0 })),
    // ข้อ A คุณเป้ 24 ก.ย. 2569 — ลูกไฟในฉากต่อสู้แยกกระสุนออกจากตวาดข่มขู่แล้ว (เดิมแชร์ powerOf('roar').ammo
    // ก้อนเดียวกัน ตอนนี้ตวาดข่มขู่ไม่มี ammo อีกแล้ว ลูกไฟจึงต้องมีสระของตัวเอง)
    fireAmmo: 3, fireAmmoMax: 3,
    star5: 0, level: 1, exp: 0, mp: LEVELS[0].mpMax, mpMax: LEVELS[0].mpMax,
    hits: 0, hpMax: BAL.startHp,
    orderWarns: 0, orderWarnAt: 0,    // คำเตือนเรื่องคิวล้นที่ได้ไปแล้ว (ดู ORDER_WARN)
    greens: 0,                        // คำตัดสินสีเขียว (78 ขึ้นไป) — เกณฑ์เลื่อนขั้นตั้งแต่ 9 ก.ย. 2569
    reds: 0,                          // คำตัดสินสีแดงติดกัน — ครบ 3 พ่อลงมาตบเอง
    player: { x: SPOTS.bench.x + 60, y: SPOTS.bench.y, tx: null, ty: null, face: 1, path: null },
    items: [],                         // ของที่วางอยู่บนพื้นของสาขาปัจจุบัน
    inventory: {},                    // ของที่เก็บเข้ากระเป๋าแล้ว — ติดตัวข้ามโซน
    mobs: [], guard: null, fxHits: [], transits: [], afterlifeWalks: [], courtArrivals: [],
    workerState:normalizeWorkers(),
    interrogationSupport:{version:1,kanReadyAt:{},insights:0},teamReports:[],nextTeamReportId:1,
    historySeen: {},           // Q2: การ์ดคู่มือประวัติตัวละครที่เปิดแล้ว (เก็บใน save ไม่ถอยกลับ) — ดู history-unlock.js
    talk: { seen: {} },        // P4: ธงว่าเคยคุยบท "ครั้งแรก" ของตัวละครแล้ว (บรรยากาศล้วน ไม่มีผลต่อเกม)
    queue: [], held: [], sentences: [], reborn: 0, ascended: 0, logs: [], closed: [], over: null,
    recentLines: [],                  // บรรทัดคำให้การ 30 บรรทัดหลังสุด — กันวิญญาณติดกันพูดซ้ำ (17 ก.ย. 2569)
    // เดินวาระตั้งแต่เข้าเกม (8 ก.ย. 2569) — เดิมเป็น true แล้วไม่มีอะไรปลดให้เลย
    // ทุกกล่องข้อความจำค่า paused ตอนเปิดแล้วคืนค่าเดิมตอนปิดอย่างซื่อสัตย์
    // ค่าเดิมคือ "พัก" เกมเลยค้างตั้งแต่วินาทีแรก: ทัณฑ์ 0% ยมทูตยืนนิ่ง ไม่มีอะไรขยับ
    // (เจ้าของถามว่าทำไมความคืบหน้าเป็น 0% หมด — นี่คือคำตอบ)
    paused: false, courtClosed: false, speed: 1,
    nextArrive: 4, nextEvent: BAL.eventEvery, nextPay: BAL.payEvery, nextKpi: BAL.kpiEvery,
    kpiPassed: 0, casesDone: 0, scoreSum: 0,
    // ตอนเริ่มเกมมีสามคน: ท่าน · นิรา (อ่านสำนวน) · ทัณฑ์ (ลงทัณฑ์) — คนอื่นต้องจ้างเอง
    crew: CREW.filter(c => c.hire === 0).map(c => mkCrew(c, 'th')),
    self: { ...SELF, morale: 100 },   // เก็บไว้เพื่ออ่านเซฟเก่า แต่ไม่เปิดให้ลงทัณฑ์เอง
    taught: [],                       // ขั้นบทเรียนที่สอนไปแล้ว (ดู TUTOR ใน data.js)
    ledger: [],                       // ทุกคำตัดสินที่เคยออก — ใช้เปิด "แฟ้มของท่าน" ตอนจบ
    returning: [],                    // คดีที่ตัดสินเบาไป รอกลับมาใหม่
    returned: 0,                      // นับว่ากลับมาแล้วกี่คดี
    stations: [],
    zone: 'th',                       // โซนที่กำลังคุมอยู่ (ดู ZONES ใน data.js)
    zoneCases: {}, zoneEvents: {}, eventMapClosed: {}, legacyBossGate:false, bossCleared: {}, bossRetryAt: {}, bossPending: false,
    zoneRewards:{},stationDrills:{},
    magic: freshMagic(),               // T4: Magic Lamp / summon state (src/lamp.js) - one for the whole game, saved at the top level of a save
    orochi:{version:1, route:'main'}, storyCaseDone: {}, home67: null, lupin: null, notices: [], kinSeen: {}, kinDone: {}, kinRest: {}, apeVerdict: null, z1EventsVersion: 1,   // Z1-EVENTS: judged story cases · queued notice windows (ui.js openStoryNotice)
    gameCompleted: false, teaBeds: {}, pendingRecovery:null,
    miniGoals: {}, offlineGrant: 0,
    bossGuides:{version:1,zones:{}}, bossGuarding: {}, bossWalk: null, zoneEntry: null,
    frontier: { zones: { th:{ clears:0, team:['taan','nira'] } } },           // ระลอกชายแดนแยกตามโซน ไม่ทับความคืบหน้ากัน
    party: { members: ['taan','nira'], guard: false },
    upgrades: { powers: {} },
    abilities: {},
    discoverySeen: {}, discoveryQueue: [],
    devaVisits: {}, storyQueue: [], storySeen: {}, niraRest: null,
    pendingReward: null,               // ชุด 28B — สรุปรางวัลหลังชนะ รอ ui.js เด้งหน้าต่าง (ไม่เซฟ)
    // ฉากมาถึงของบอสประจำโซน — โผล่ครั้งแรกก่อนสู้เท่านั้น รีแมตช์ไม่เล่นซ้ำ (17 ก.ย. 2569)
    bossArriveSeen: {},
    zoneIntroSeen: {},
    outfit: 'th',                     // ชุด Yama ที่เลือก — ปลดตามโซน แต่ไม่บังคับให้ตรงโซนปัจจุบัน
    outfitsOwned: ['th'],
    // G3b — ประลองปีศาจชายแดน + อาวุธประจำโซน: challenge[zone] = { checkpoint, paidWave, wins } · weapons = { owned:{id:true}, equipped:id|null }
    challenge: {}, keepsakes: {}, weapons: { owned: {}, equipped: null },
    usedCases: [],                    // สำนวนที่มีชื่อซึ่งผ่านมาแล้ว — ไม่ส่งซ้ำจนกว่าจะหมดชุด
    fights: 0,                        // ฉากต่อสู้ที่เกิดขึ้นแล้ว (ใช้เป็นเงื่อนไขบทเรียน)
    spawns: 0,                        // วิญญาณที่ส่งมาแล้วทั้งหมด — ใช้จับจังหวะสำนวนที่เขียนมือ
    battle: null,                     // ฉากต่อสู้ที่กำลังเปิดอยู่ (null = ไม่มี)
    onChange: () => {},
  };

  // สถานีตั้งต้น: หอทะเบียน + กระทะทองแดง (ที่เหลือสร้างเอาเอง)
  // ตะรางรอวาระมีให้ฟรีตั้งแต่เริ่ม (ชุด 27D — มี event แหกคุก) ไม่ต้องซื้อ
  g.stations = [mkStation('sala'), mkStation('krata'), mkStation('tarang')];
  syncFrontierPos(g.zone);          // เกมใหม่เริ่มโซน 1 เสมอ — ตั้งขนาดฉากและล้าง walk mask
  g.player.x = SPOTS.bench.x + 60; g.player.y = SPOTS.bench.y;

  Object.assign(g, API, krataMethods);
  g.fireControl = normalizeFireControl();
  g.teamLimits = { ...TEAM_LIMITS };
  syncRoster(g);
  g.log(`พญายม: "โซนนี้เละมาสามร้อยปีแล้ว นี่เบี้ยกรรม ${BAL.startCoin} ไปสร้างที่ลงทัณฑ์กับหาคนเอาเอง"`, 'boss');
  g.spawnSoul();
  // The opening case waits off-map until the player explicitly opens the court.
  // UI.toggleCourt() then dispatches the real ferry instead of showing the soul on the dais stairs.
  g.courtArrivals=[];
  initializeZoneTravel(g);
  initializeQuests(g);
  return g;
}

function syncFrontierPos(zone,g) {
  if(g)prepareTown(zone,true)?.then(()=>{
    if(g.zone!==zone||townLayoutZone()!==zone||!townFor(zone))return;
    // Rebind shared station definitions and rebuild any path begun during load.
    syncSceneZone(zone);
    resetWalk();
    for(const actor of g.crew){
      const home=CREW.find(d=>d.k===actor.k);
      if(home){actor.hx=home.hx;actor.hy=home.hy;}
    }
    g.syncBlocks(true);
  });
  syncSceneZone(zone);
  resetWalk();
}

function mkCrew(def, zone = 'th') {
  // hunger 100 = อิ่มเต็ม (ข้อ D ชุด 13 คุณเป้ 26 ก.ย. 2569) — ลดลงระหว่างทำงาน ป้อนข้าวปั้นแล้วขึ้น
  return actorFromLegacy({ at:null, tired:false }, zone, def.k);
}

/** สถานีหนึ่งหลังรับวิญญาณได้พร้อมกันหลายดวง (9 ก.ย. 2569 — เดิมทีละดวง)
 *  slots = [{soul, intensity, progress, need, verdict}] · ผู้คุมคนเดียวดูทั้งหลัง
 *  build = เวลาที่จะสร้างเสร็จ (0 = เสร็จแล้ว) · fire = ไฟไหม้จากผีที่บุกมา (0-100) */
function mkStation(k, build = 0) {
  const def = STATIONS.find(s => s.k === k);
  // mgCd (ชุดที่ 9) = วาระ (g.tick) ที่จะเล่นมินิเกม "เร่งการทำงาน" ซ้ำที่สถานีนี้ได้อีกครั้ง
  // ใช้ตัวเลข tick แบบเดียวกับ visitCd/kanCd ที่มีอยู่แล้ว — 0 แปลว่าเล่นได้ทันที
  return { def, slots: [], crewK: null, intensity: 3, build, buildWait:false, repair:0, repairWait:false, arrivalElapsed:0, fire: 0,
           speedLv:0, capLv:0, fuelLv:0, mgCd:0 };
}

// ---------- สร้างสำนวนคดี ----------
/** คดีที่ถูกกับผิดปนกัน — ด้านที่ทำให้เห็นใจถูกซ่อนไว้ ต้องใช้พลังถึงจะเจอ */
function mkHardSoul(tags, g) {
  const ok = (!tags || !tags.length) ? HARD_CASES
           : HARD_CASES.filter(h => tags.includes(h.seen.s));
  const c = pick(ok.length ? ok : HARD_CASES);
  const soul = {
    id: SEQ++, who: c.who, sex: SEX_OF[c.who] || 'm', hard: true, waited: 0, said: [],
    deeds: [{ ...c.seen, known: true }, { ...c.hidden, known: false }],
    merits: [{ ...c.merit, fake: false, hiddenMerit: true }],
    denied: null,
  };
  soul.deserved = deservedOf(soul);
  soul.resist = soul.deserved >= BAL.resistFrom && Math.random() < BAL.resistChance;
  soul.sp = spiritFor(soul.who, soul.sex);     // หน้าตาต้องตรงกับสำนวน — รวมถึงเพศด้วย
  soul.said.push({ kind: 'deny', text: c.line });
  soul.lines = mkLines(soul, g);
  soul.presses = BAL.presses;
  return lockSoulTrait(soul);   // P2: colour fixed once, on entering court
}

/** สำนวนที่ส่งมาต้องเป็นกรรมที่โซนนี้ "มีที่ลง" อยู่จริง
 *  เจ้าของบอก 7 ก.ย. 2569 ว่าคดีที่มาไม่ตรงกับสถานีที่มี ทำให้ลงทัณฑ์ให้ตรงกรรมไม่ได้เลย
 *  ตอนนี้จึงกรองด้วย tags ของสถานีที่สร้างแล้ว — สร้างสถานีเพิ่ม = เปิดสำนวนแนวนั้นเข้ามา
 *  (ถ้าไม่มีสถานีลงทัณฑ์สักหลัง ค่อยปล่อยทุกแนวตามเดิม ไม่งั้นคิวจะว่างเปล่า) */
function poolOf(tags, zone = 'th') {
  const allowed = DEEDS.filter(d => !d.zone || d.zone === zone);
  const themed = zone === 'cyberhell' ? allowed.filter(d => d.zone === zone) : [];
  const source = themed.length ? themed : allowed;
  if (!tags || !tags.length) return source;
  const pool = source.filter(d => tags.includes(d.s));
  return pool.length ? pool : source;
}

function mkSoul(tags, hiddenBonus = 0, g) {
  const POOL = poolOf(tags, g?.zone);
  const n = 1 + (Math.random() < 0.5 ? 1 : 0) + (Math.random() < 0.2 ? 1 : 0);
  const deeds = [];
  let guard = 0;
  while (deeds.length < n && guard++ < 40) {
    const d = pick(POOL);
    if (!deeds.some(x => x.t === d.t)) deeds.push({ ...d, known: true });
  }
  // เรื่องที่สำนวนไม่ได้เขียนไว้ — ต้องใช้พลังถึงจะเจอ (ยังอยู่ในแนวที่โซนนี้รับได้เหมือนกัน
  // ไม่งั้นความจริงที่ขุดขึ้นมาจะกลายเป็นกรรมที่ไม่มีสถานีไหนรับ = ตัดสินยังไงก็ธรรมตก)
  if (Math.random() < clamp(BAL.hiddenChance + hiddenBonus, 0, 1)) {
    const h = pick(POOL);
    if (!deeds.some(x => x.t === h.t)) deeds.push({ ...h, known: false });
  }
  // เลือกตัวตนก่อนสุ่มบุญ — บุญบางข้อผูกเพศ (เช่น "บวชให้แม่" = ชาย) ต้องกรองตามเพศของคนที่ได้รับ
  const who = pick(WHO);
  const sex = SEX_OF[who] || 'm';
  const meritPool = MERITS.filter(m => !m.sex || m.sex === sex);
  const asMerit = ({ sex: _sex, ...m }, fake) => ({ ...m, fake });
  // บุญ: บางอันเป็นของจริง บางอันเขากุขึ้นเอง
  const merits = [];
  if (Math.random() < 0.65) merits.push(asMerit(pick(meritPool), false));
  if (Math.random() < BAL.fakeMeritChance) {
    const f = pick(meritPool);
    if (!merits.some(m => m.t === f.t)) merits.push(asMerit(f, true));
  }

  const soul = {
    id: SEQ++, who, sex, deeds, merits, waited: 0,
    said: [],          // สิ่งที่ปรากฏบนโต๊ะแล้ว (คำแก้ตัว/คำสารภาพ/ผลของพลัง)
    denied: null,      // เรื่องที่เขาปฏิเสธ
  };
  soul.deserved = deservedOf(soul);
  // ดวงที่กรรมหนักพอ มีสิทธิ์ไม่ยอมเดินลงไปเอง — ต้องปราบก่อนถึงจะลากเข้าสถานีได้
  soul.resist = soul.deserved >= BAL.resistFrom && Math.random() < BAL.resistChance;
  soul.sp = spiritFor(soul.who, soul.sex);     // หน้าตาต้องตรงกับสำนวน — รวมถึงเพศด้วย

  // คำแก้ตัวตั้งต้น — ปฏิเสธเรื่องที่หนักที่สุดในสำนวน
  const worst = [...deeds].filter(d => d.known).sort((a, b) => b.w - a.w)[0];
  if (worst && Math.random() < 0.6) {
    soul.denied = worst.t;
    soul.said.push({ kind: 'deny', text: `"${voice(pick(DENIALS), soul.sex)}" — เรื่อง${worst.t}` });
  }
  for (const m of merits) soul.said.push({ kind: 'claim', text: `"${m.t}" (เขาอ้างเอง ยังไม่มีใครยืนยัน)` });
  soul.lines = mkLines(soul, g);
  soul.presses = BAL.presses;
  return lockSoulTrait(soul);   // P2: colour fixed once, on entering court
}

/** สำนวนที่มีชื่อ มีหน้า มีเรื่อง — เขียนมือไว้ที่ src/cases.js
 *  ต่างจาก mkSoul ตรงที่ทุกบรรทัดถูกเขียนให้ตรงกับ "คนคนนั้น" ไม่ใช่ประกอบจากตาราง
 *  รูป (sp) เพศ (sex) และเนื้อสำนวน จึงตรงกันเสมอโดยไม่ต้องพึ่งการสุ่ม */
/** Z1-EVENTS (13 Nov 2026) — bring a save written before the new Zone 1 order into it without replaying or stranding anything:
 *   · Zone 1 already finished -> the Sita / Hanuman beat is marked done (never replayed)
 *   · elder brother already announced under the old order (case 10) but not fought -> he steps back until Sita's case and case 15 are done
 *   · nurse already heard by chance -> counted as heard
 *   · Guard hired at Nira's desk before the border event -> back to his gate, hire refunded, training kept for when he joins
 *   · a beggar soul still standing around after the deva revealed himself (owner e1) -> gone */
function migrateZ1Events(g, d) {
  if (d.z1EventsVersion === 1) return;
  const th = g.zoneEvents.th ||= {};
  if (g.bossCleared?.th || th.thBorderBoss === 'cleared') {
    th.sitaHanuman = 'cleared'; g.storyCaseDone.sitaledger = true; g.storyCaseDone.nurse = true;
  } else if (th.thBorderBoss && th.sitaHanuman !== 'cleared') {
    delete th.thBorderBoss; delete g.eventMapClosed['th:thBorderBoss'];
    g.bossGuarding.th = false; g.bossPending = false; if (g.bossArriveSeen) delete g.bossArriveSeen.th;
  }
  const active = g.zone === 'th';
  if (active && g.usedCases?.includes('nurse') && !g.queue.some(s => s.case === 'nurse')) g.storyCaseDone.nurse = true;
  if (active && g.guard && !guardUnlocked(g, 'th')) {
    g.guardReserve = snapshotRoster({ [g.guard.id]:g.guard })[g.guard.id];
    delete g.roster[g.guard.id]; g.guard = null; g.coin += GUARD.hire;
    g.log(`🛡️ ${guardName('th')}กลับไปเฝ้าประตูชายแดน — คืนค่าจ้าง ${GUARD.hire} เบี้ยกรรม (จะมาร่วมทีมหลังเหตุปีศาจบุกชายแดน)`, 'event');
  }
  if (active && g.devaVisits?.th) g.revealDevaSoul(null);
  if (active) g.refreshZoneEvents('th');
}

// EV4: page 3 already reveals the code. Preserve both flags and consume any old pending popup without saving mid-restore.
function recordSitaClue(g) {
  g.notices = g.notices.filter(id => id !== 'sita-phantom');
  g.storySeen['notice:sita-phantom'] = true;
  if (!(g.journalNotes ||= []).includes(SITA.journal)) g.journalNotes.push(SITA.journal);
}

function mkCaseSoul(c) {
  if (c.k === 'orochiman' && getLang() === 'en') c = OROCHI_CASE_EN;
  const soul = {
    id: SEQ++, case: c.k, kind: c.kind, who: c.who, name: c.name, sex: c.sex,
    sp: safeSp(c.sp, c.sex),   // 17 ก.ย. 2569: A4 sp:4 อ่านเป็นหญิงทั้งที่ sex:'m' — กันซ้ำที่ต้นเหตุ ไม่ใช่แก้เคสเดียว
    face: c.face, ...(c.faceNote ? { faceNote:c.faceNote } : {}), waited: 0, said: [], denied: null, resist: !!c.resist,
    calm: !!c.calm,        // ห้ามเข้าฉากต่อสู้เลย แม้กลับมาเป็นคดีซ้ำ (ดู cases.js เรื่องเจ้าอาวาส)
    pure: isPure(c),
    secret: c.secret || null, reward: c.reward || null, fail: c.fail || null,
    // ชั้น `seen` ยังเป็นข้อมูลในแฟ้มสำหรับตรรกะสอบสวน แต่ปิดจาก UI จนกว่าจะเริ่มสืบ
    deeds:  [...c.seen.map(d => ({ ...d, known: true, visible: false })),
             ...(c.hidden || []).map(d => ({ ...d, known: false }))],
    merits: (c.merits || []).map(m => ({ ...m })),
  };
  // คนบริสุทธิ์กับเทวดา "ไม่มีวาระที่สมควรได้รับ" — ทางเดียวที่ถูกคือส่งประตูสวรรค์
  soul.deserved = soul.pure ? 0 : deservedOf(soul);
  // บทเปิดกับบทเฉลยต้องผ่าน voice() ด้วย — เดิมผ่านแค่ t เพราะสิบเรื่องแรกเขียนสรรพนามตายตัว
  // (เจ้าอาวาสเขียนเป็น token ทั้งเรื่อง ถ้าไม่ผ่านจะเห็น "{i}" โผล่บนจอ · 10 ก.ย. 2569)
  soul.said.push({ kind: 'deny', text: voice(c.line, c.sex) });
  soul.lines = (c.claims || []).map((l, i) => ({
    ...l, t: voice(l.t, c.sex), ...(l.reveal ? { reveal: voice(l.reveal, c.sex) } : {}), i, used: false }));
  soul.presses = BAL.presses;
  return lockSoulTrait(soul, c);   // P2: colour fixed once, on entering court
}

/** คำให้การ 4 บรรทัดของวิญญาณ — หัวใจของมินิเกมไต่สวน
 *
 *  กติกาที่ทำให้มัน "อ่านออก" ไม่ใช่เดา:
 *    weak = บรรทัดที่ขัดกับสิ่งที่อยู่ในสำนวนตรงหน้าอยู่แล้ว ผู้เล่นเทียบเองได้
 *      · deny  — ปฏิเสธกรรมที่สำนวนเขียนไว้ชัด ๆ → จี้แล้วสารภาพเรื่องเดียวกับข้ออ้าง
 *      · boast — อวดบุญที่เป็นบุญปลอม               → จี้แล้วบุญนั้นถูกลบทิ้ง
 *      · plea  — คดีที่ตัดสินยาก คำขอร้องของเขาเอง    → จี้แล้วเจอด้านที่ทำให้เห็นใจ
 *    solid = ยอมรับทุกอย่างตรงกับสำนวน จี้ไปก็ไม่ได้อะไร
 *  จี้ได้ 2 ครั้งต่อคดี = พลาดได้หนึ่งครั้ง
 */
function mkLines(soul, g) {
  const recent = (g && g.recentLines) || [];
  const out = [];
  if (soul.hard) {
    const plea = soul.said.find(x => x.kind === 'deny');
    out.push({ kind: 'plea', t: (plea ? plea.text : voice('"{i}ขอพูดอะไรสักอย่างได้ไหม{p}ท่าน"', soul.sex)).replace(/^"|"$/g, '') });
  } else {
    // ปฏิเสธชนิดบาปที่หนักที่สุดในสำนวนที่ผู้เล่นเห็นแล้ว
    const known = soul.deeds.filter(d => d.known).sort((a, b) => b.w - a.w);
    const deny = known.length && [
      `เรื่อง${known[0].t} {i}ไม่ได้ทำอย่างที่สำนวนเขียน{p}`,
      `เรื่อง${known[0].t} {i}เลิกมานานแล้ว{p} ท่านไปถามคนที่บ้านก็ได้`,
      `เรื่อง${known[0].t} {i}โดนใส่ความ{p} คนอื่นเป็นคนทำ`,
      `ใครว่ามา{p}ว่า{i}${known[0].t} ขอฟังจากปากเขาเองสักครั้ง`,
      `ตอนนิราอ่านว่า “${known[0].t}” {i}ยังนึกว่าท่านหยิบสำนวนผิดเล่ม`,
      `“${known[0].t}” หรือ{p} ชื่อเป็นชื่อ{i}จริง แต่เรื่องที่ต่อท้ายนั่นไม่ใช่`,
      `ถ้าจะจดเรื่อง${known[0].t} ขอให้จดด้วยว่า{i}ค้านตั้งแต่วันแรก`,
      `คนเล่าเรื่อง${known[0].t}ให้ท่านฟัง เคยถาม{i}สักคำหรือยัง`,
    ];
    if (deny) out.push({ kind: 'deny', t: voice(Array.isArray(deny) ? pickFresh(deny, recent) : deny, soul.sex), sin: known[0].s, deedIndex:soul.deeds.indexOf(known[0]) });
  }
  // A separate, explicit claim keeps hidden facts discoverable without switching subjects.
  const hidden = !soul.hard && soul.deeds.filter(d => !d.known).sort((a,b) => b.w-a.w)[0];
  if (hidden) {
    const excuses = [
      `ส่วนเรื่อง${hidden.t} {i}ไม่เกี่ยวข้องด้วย{p}`,
      `เดี๋ยวก่อน{p} เรื่อง${hidden.t} ใครเอามาปนกับเรื่องของ{i}`,
      `จะให้{i}เล่าเรื่อง${hidden.t}ได้ยังไง ในเมื่อ{i}เพิ่งได้ยินที่ศาลนี้เอง`,
      `ถ้ามีใครบอกว่า{i}${hidden.t} ก็เรียกเขามาถามเถอะ{p} {i}ไม่เคยบอกอย่างนั้น`,
    ];
    out.push({kind:'deny', t:voice(excuses[soul.id % excuses.length],soul.sex),
    sin:hidden.s, deedIndex:soul.deeds.indexOf(hidden)});
  }
  const fake = soul.merits.find(m => m.fake);
  if (fake) out.push({ kind: 'boast', t: voice(`ท่านดูบุญ{my}ด้วย{na} — ${fake.t}`, soul.sex), merit: fake.t });

  // ---- บรรทัดที่ "ตรงกับสำนวน" ----
  // เจ้าของทัก 8 ก.ย. 2569 ว่าสี่บรรทัดนี้ดูซ้ำทุกคดี เพราะเดิมสุ่มจากกองกลางกองเดียว 5 บรรทัด
  // ของใหม่ต่อกันสามชั้น ชั้นแรกผูกกับ "ข้อความในสำนวนจริง" จึงไม่มีทางซ้ำข้ามคดีได้เลย
  // เดิมโยนทุกกองรวมกันแล้วสุ่ม — กองกลางมี 24 บรรทัด กองเฉพาะคดีมี 3-4
  // โอกาสออกจึงเป็นของกองกลางเกือบทั้งหมด คดีคนละดวงเลยพูดเหมือนกัน
  // (เจ้าของทัก 10 ก.ย. 2569) · ตอนนี้บังคับลำดับ: อ้างสำนวนตรง ๆ → ตามชนิดบาป → กองกลาง
  const known = soul.deeds.filter(d => d.known);
  const used = new Set();
  const add = t => {
    if (!t || used.has(t) || out.length >= 4) return false;
    used.add(t);
    out.push({ kind: 'solid', t: voice(t, soul.sex) });
    return true;
  };

  // FB3-MN6: the admitting line must not be about a deed that a `deny` line above already disowns ("โดนใส่ความ" next to "จริง" = two claims that fight each other, owner m5).
  // The two random draws are taken exactly as before (the stream of every seeded simulation stays put); only WHICH deed fills the template changes.
  let hole = -1;
  const disowned = new Set(out.filter(l => l.kind === 'deny' && Number.isInteger(l.deedIndex)).map(l => soul.deeds[l.deedIndex]));
  if (known.length) {                                   // 1. อ้างข้อความในสำนวนตรง ๆ (ไม่มีทางซ้ำข้ามคดี)
    const drawn = pick(known), tpl = pickFresh(ADMIT_TPL, recent);
    const d = !disowned.has(drawn) ? drawn : known.find(x => !disowned.has(x));
    if (d) add(tpl.replace(/\{d\}/g, d.t));
    else {                                              // every known deed is already denied: speak up for his real merit instead (if there is a written line for it)
      const m = (soul.merits || []).find(x => x.fake !== true && MERIT_SOLID[x.t]);
      if (m) add(MERIT_SOLID[m.t]);
      else { hole = out.length; out.push({ kind:'solid', t:'' }); }   // a placeholder keeps the count, so every later draw is the one it always was; it is filled below without drawing
    }
  }
  // soul.pool = บทขากลับที่สำนวนที่มีชื่อเขียนเอง (เช่น เจ้าอาวาส) — ใช้แทนชั้น 2 และ 3 ทั้งหมด
  const bySin = soul.pool ? [...(soul.pool.solid || [])] : []; // 2. ตามชนิดบาปของคดีนี้
  if (!soul.pool) for (const d of known) bySin.push(...(SOLID_BY_SIN[d.s] || []));
  while (bySin.length && out.length < 3) add(spliceFresh(bySin, recent));

  const rest = soul.pool ? [...(soul.pool.solid || [])] : [...SOLID_LINES]; // 3. กองกลางเป็นตัวเติมท้าย
  let guard2 = 0;
  while (rest.length && out.length < 4 && guard2++ < 60)
    add(spliceFresh(rest, recent));
  if (hole >= 0) {                                      // FB3-MN6: fill the placeholder with the first unused general line (no random draw) - or drop it if every line is used
    const fill = [...(soul.pool ? soul.pool.solid || [] : []), ...SOLID_LINES].find(l => !used.has(l));
    if (fill) out[hole] = { kind:'solid', t:voice(fill, soul.sex) }; else out.splice(hole, 1);
  }
  // สลับลำดับ ไม่งั้นบรรทัดที่จี้ได้จะอยู่บนสุดทุกคดี
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.map((l, i) => ({ ...l, i, used: false }));
}

/** บาปหนักสุดของดวง ใช้กฎเดียวกันทั้งวาระที่สมควรได้และโบนัสสถานี */
export function primarySinOf(soul) {
  return soul.deeds.reduce((best, deed) => !best || deed.w > best.w ? deed : best, null)?.s ?? null;
}

/** วาระที่สมควรได้รับ คิดจาก "ความจริงทั้งหมด" ไม่ใช่จากที่ผู้เล่นเห็น */
export function deservedOf(soul) {
  const ws = soul.deeds.map(d => d.w).sort((a, b) => b - a);
  const raw = ws[0] || 0;
  const merit = soul.merits.filter(m => !m.fake).reduce((s, m) => s + m.v, 0);
  const relief = soul.deeds.filter(d => d.w < 0).reduce((sum,d) => sum + d.w,0);
  return clamp(Math.round(raw + relief - merit), 1, 5);
}

// Pending cases adopt the current rule; sentences already handed down keep their verdicts.
export function refreshPendingSentences(state) {
  const prisoners = (state.stations || []).flatMap(st => (st.slots || []).filter(slot => !slot.verdict).map(slot => slot.soul));
  for (const soul of [...(state.queue || []), ...(state.held || []), ...prisoners]) {
    if (!soul) continue;
    if (Array.isArray(soul.deeds) && Array.isArray(soul.merits))
      soul.deserved = soul.pure ? 0 : deservedOf(soul);
  }
}

const GATE_ASCEND_REWARD = 60;   // the head's reward for a soul with no karma left that reaches heaven

const API = {
  log(text, kind = '') {
    this.logs.unshift({ t: this.tick, text, kind });
    if (this.logs.length > 90) this.logs.pop();
  },

  spawnSoul() {
    if (this.queue.length >= 14) return;
    this.spawns = (this.spawns || 0) + 1;
    const tags = this.activeTags();
    const s = this.nextNamedCase(tags)
      || ((this.casesDone >= 2 && Math.random() < 0.22)
            ? mkHardSoul(tags, this)
            : mkSoul(tags, this.orderTier().hidden, this));
    if (s.case) this.log(`📁 สำนวนมีชื่อเข้าคิว — ${s.name} (${s.who})`, 'event');
    else if (s.hard) this.log(`⚖️ สำนวน #${String(s.id).padStart(3, '0')} หนา​ผิดปกติ — นิราวางไว้แล้วไม่พูดอะไร`, 'event');
    else this.log(`วิญญาณเข้าคิว — ${s.who} (สำนวน #${String(s.id).padStart(3, '0')})`);
    applySoulPortrait(s, this.zone);
    this.queue.push(s);
    // New cases visibly arrive at the harbour. They are in the queue at once so
    // the player can open the trial immediately; the map only delays where the
    // spirit is drawn while a hired assistant escorts it to the dais.
    if(!this.courtClosed)this.startCourtArrival(s);
  },

  niraCourtCourier() {
    const c=this.crewOf('nira');
    return !zoneWorkers(this).length&&actorStanding(c)&&!this.niraRest&&!c.teaRest&&!c.escort&&!c.buildK&&!c.at&&!this.mapTravel?c:null;
  },

  /** FOREMAN: who walks a docked soul to the queue before workers exist - Dam when he is hired and free, otherwise Nira exactly as before (Dam down / building / keeping a post / not hired) */
  courtCourier() { return foremanCourier(this) || this.niraCourtCourier(); },

  startCourtArrival(soul) {
    if(!soul||soul.courtDisembarked||this.courtArrivals.some(a=>a.soulId===soul.id)||this.afterlifeWalks.some(w=>w.destination==='arrival'&&w.soul.id===soul.id))return false;
    const phase=this.courtArrivals.some(a=>a.phase==='ferry')?'queued':'ferry';
    this.courtArrivals.push({soulId:soul.id,phase,elapsed:0,duration:3600,zone:this.zone});
    return true;
  },
  cancelCourtArrival(id) {
    this.courtArrivals=this.courtArrivals.filter(a=>a.soulId!==id);
    const i=this.afterlifeWalks.findIndex(w=>w.destination==='arrival'&&w.soul.id===id);
    if(i<0)return;const [walk]=this.afterlifeWalks.splice(i,1);this.releaseEscort(walk);
  },

  /** Cases remain off the judgment stairs until their ferry has reached the harbour. */
  caseReady(soul=this.queue[0]) {
    if(!soul)return false;
    return !this.courtArrivals.some(a=>a.soulId===soul.id&&['queued','ferry'].includes(a.phase));
  },

  advanceCourtArrivals(dt) {
    if(!Number.isFinite(dt)||dt<=0)return;
    let ferry=this.courtArrivals.find(a=>a.zone===this.zone&&a.phase==='ferry');
    if(!ferry&&!this.courtClosed){
      ferry=this.courtArrivals.find(a=>a.zone===this.zone&&a.phase==='queued');
      if(ferry){ferry.phase='ferry';ferry.elapsed=0;}
    }
    if(ferry&&!this.courtClosed){
      ferry.elapsed=Math.min(ferry.duration,ferry.elapsed+dt);
      if(ferry.elapsed>=ferry.duration){
        ferry.phase='dock';
        const soul=this.queue.find(s=>s.id===ferry.soulId);
        if(soul)soul.courtDisembarked=true;
      }
    }
    for(const arrival of this.courtArrivals.filter(a=>a.zone===this.zone&&a.phase==='dock')){
      const soul=this.queue.find(s=>s.id===arrival.soulId);
      if(!soul){this.courtArrivals=this.courtArrivals.filter(a=>a!==arrival);continue;}
      const dock=this.harbourPoint(),tail=QUEUE_LINE[Math.min(Math.max(0,this.queue.indexOf(soul)),QUEUE_LINE.length-1)];
      if(this.startAfterlifeWalk(soul,[dock.x,dock.y],tail,'arrival'))arrival.phase='escort';
    }
  },

  /** ถึงคิวของสำนวนที่เขียนมือหรือยัง — คืน null ถ้ายังไม่ถึง หรือไม่มีเรื่องไหนที่โซนนี้รับได้
   *  กติกาสองข้อที่ทำให้ไม่มีทางเจอคดีที่ "ตัดสินให้ถูกไม่ได้เลย":
   *    · คดีปกติต้องมีสถานีที่รับชนิดกรรมของเขาอยู่แล้วอย่างน้อยหนึ่งหลัง
   *    · คดีคนบริสุทธิ์/เทวดา ส่งมาก็ต่อเมื่อสร้างประตูสวรรค์แล้วเท่านั้น */
  /** ประตูสวรรค์ที่สร้างเสร็จแล้ว (นั่งร้านยังอยู่ = ยังไม่นับ) */
  gateBuilt() { return this.has('sawan') && !this.stations.some(st => st.def.k === 'sawan' && (st.build||st.repair)); },
  /** HOTFIX 22 ต.ค. 2569 — คดีขอทานในวัด (เทวดา) ยังค้างส่งอยู่ไหม: คดีที่ 5 ขึ้นไป ยังไม่เคยตัดสิน และด่านเทวดายังไม่เริ่ม
   *  เดิมเช็คแค่ zoneCases.th === 4 แล้วบังคับเข้าคิวแม้ไม่มีประตูสวรรค์ (ขั้น 3) → ผู้เล่นใหม่เจอคดีที่ตัดสินถูกไม่ได้ */
  devaCaseOwed() { return this.storyCaseOwed() === 'devaMonk'; },
  /** Z1-EVENTS: the Zone 1 story case that is due now ('nurse' = 5th case, 'devaMonk' = 6th, 'sitaledger' = 12th) or null. See src/z1-events.js. */
  storyCaseOwed() { return owedStoryCase(this); },
  /** Is this queued soul the story case that must be heard first? (It cannot be jailed, deferred or skipped.) */
  storyCaseReserved(soul) {
    const owed = this.storyCaseOwed();
    return !!owed && !!soul && soul.case === owed && (!storyCaseRow(this.zone, owed)?.needsGate || this.gateBuilt());
  },
  ensureDevaCase() { this.ensureStoryCase(); this.ensureKinCases(); },
  /** Z2-EVENTS: what a verdict in Zone 2 sets going. The old ape (7th case) opens Wukong's descent, Satori's father (13th) ends with the farewell,
   *  a relative of the crew ends with its choice window. Never touches the score: these are ordinary cases, judged and scored as any other. */
  z2AfterVerdict(r, soul) {
    if (soul.case === 'apeelder') {
      this.storyCaseDone.apeelder = true; this.apeVerdict = r.right ? 'heaven' : 'punished';   // r.right = a pure soul sent to the gate of heaven (a pure soul at any other station is always `heaven:true, right:false`)
      this.refreshZoneEvents('asia');
      this.queueStory(r.right ? 'z2-wukong-open' : 'z2-wukong-open-b');
      this.bossPending = this.bossReady();
    } else if (soul.case === GUANYIN.caseKey) {
      // T6/2 (Rae R2 B 2.1): she comes down whatever was ruled - two versions of her first line (the ordinary court's `right`), never a score for pleasing her
      this.storyCaseDone.guanyinfather = r.right ? 'ok' : 'off';
      this.queueNotice(GUANYIN.afterNotice);
    } else if (soul.case === 'satorifather') {
      this.storyCaseDone.satorifather = true;
      this.queueStory(this.crewOf('kan') ? 'z2-satori-farewell' : 'z2-satori-farewell-b');
      this.refreshZoneEvents('asia'); this.bossPending = this.bossReady();
    }
    if (soul.kin) { this.kinDone[soul.kin] = { verdict:r.right ? 'heaven' : 'punished', choice:null }; this.queueNotice(`kin-after-${soul.kin}`); }
  },
  /** T8b (Rae R2 D 3 / 5): the story cases of Zone 4 are ordinary cases (judged and scored as any other). Each leaves its [PHANTOM-404] line in the journal (once) and counts as judged for the cases that come after it. */
  z4AfterVerdict(r, soul) {
    if (soul.kin) { this.kinDone[soul.kin] = { verdict:r.right ? 'heaven' : 'punished', choice:null }; this.queueNotice(`kin-after-${soul.kin}`); return; }   // WATSON-03's quest: his question + the two choices (ui.js openKinAfter)
    const k = soul.case; if (!Z4C_JOURNAL[k]) return;
    this.storyCaseDone[k] = true;
    if (!(this.journalNotes ||= []).includes(Z4C_JOURNAL[k].th)) this.journalNotes.push(Z4C_JOURNAL[k].th);
  },
  /** T8b: HOME-67's extra lines on the Zone 4 pier - one for each of Rae's clue cases that has been judged (aiscam: "the same tag means the same hand", kin9: "its name has AI in it") */
  home67HintLines() { return Object.entries(Z4C_HINT_AFTER).filter(([k]) => this.storyCaseDone?.[k]).map(([, v]) => v); },
  /** T7b/3 (Rae R2 C 3): the fairy-tale cases are ordinary cases (judged and scored as any other). Loki's priest (case 7) is the one that goes on: whatever is ruled, the man on the dais drops the robe - the fight westLoki opens (its window is NLK-2). */
  z3AfterVerdict(r, soul) {
    if (soul.case === 'redhood' || soul.case === 'gingerwitch') this.storyCaseDone[soul.case] = true;
    if (soul.case === LOKI.caseKey) { this.storyCaseDone[LOKI.caseKey] = true; this.refreshZoneEvents('west'); }
    if (soul.kin) { this.kinDone[soul.kin] = { verdict:r.right ? 'heaven' : 'punished', choice:null }; this.queueNotice(`kin-after-${soul.kin}`); }   // T7c/6: a relative of the crew - the crew member's question + the two choices (ui.js openKinAfter)
  },
  /** T5'/1 (Rae R2 A 4.4): Lady Wanthong (case 13) has been ruled. The writ is out, the guard has not stepped in yet - Khun Phaen kicks the doors open. Two versions of the scene:
   *  `punish` = she was sent to a punishment station (any level) · `free` = she was sent to the gate of heaven (not sentenced). The soul goes on to where the player sent her (no special removal);
   *  the scene is queued once, then the fight khunPhaen opens (refreshZoneEvents). Scoring is the ordinary court's: a twist case sent to the gate scores as a wrong destination (open question for the owner). */
  wanthongAfterVerdict(r) {
    this.storyCaseDone[WANTHONG.caseKey] = true; this.wanthongPath = r.heaven ? 'free' : 'punish';
    this.refreshZoneEvents('th');
    this.queueStory(`z1-khunphaen-open-${this.wanthongPath}`);
    this.bossPending = this.bossReady();
  },
  /** Z2-EVENTS relatives: is the crew member who owns this relative's case hired in Zone 2 right now? */
  kinHired(row) { return row.crew === 'guard' ? !!this.guard : this.crew.some(c => c.k === row.crew); },
  /** Each relative's case is unlocked by hiring its crew member (owner 14 Nov): the soul is put in the queue once, with its notice window.
   *  The old bandit case (A2) is an existing case: when it is in the queue, or is drawn later, the relative is attached to it. */
  ensureKinCases() {
    // The relatives come after the zone's opening (the deva's test is passed): Taan is hired from the first day, his relative must not walk in before the fire is out.
    // T7c/6: Zone 3's relatives come after Eirlin's test (case 10), at the tail of the queue (Rae part C 6.1)
    // T8b: Zone 4's relative (WATSON-03's quest) comes after the record hall (case 10) is won and twelve cases are judged (Rae 4.4 `after:12`)
    const rows = this.zone === 'asia' ? Z2_KIN : this.zone === 'west' ? Z3_KIN : this.zone === 'cyberhell' ? Z4_KIN : null;
    if (!rows || this.over || this.zoneEventStatus(this.zone === 'asia' ? 'asiaDevaTest' : this.zone === 'west' ? 'westDevaTest' : 'cyberSala') !== 'cleared') return;
    // FB8-T3 EV2: one at a time in every zone - the next one comes only when the one before has been judged and an ordinary case has been judged after it.
    // Pending = a relative's soul still waiting to be judged (on the dais, in the queue or held). A save with several already waiting keeps them all.
    if (this.kinRest?.[this.zone] || rows.some(row => !this.kinDone[row.k] && [...this.queue, ...(this.held || [])].some(s => s.kin === row.k))) return;
    for (const row of rows) {
      if (this.kinSeen[row.k] || !this.kinHired(row) || (this.zoneCases[this.zone] || 0) < (row.atCases || 0)) continue;
      let soul = row.existing ? this.queue.find(s => s.case === row.k && !s.kin) : null;
      // A2 already drawn (and judged) before Kuro was hired: the copy that comes now is the same soul a second time - the notice says so (kinRepeatLine)
      const repeat = !!row.existing && !soul && this.usedCases.includes(row.k);
      if (!soul) {
        const def = row.def || ALL_CASES.find(c => c.k === row.k);
        if (!def) continue;
        soul = applySoulPortrait(mkCaseSoul(def), this.zone);
        if (def.assist) soul.assist = { ...def.assist, used:false };
        this.queue.push(soul);
        if (!this.usedCases.includes(row.k)) this.usedCases.push(row.k);
      }
      soul.kin = row.k; if (repeat) soul.kinRepeat = true; this.kinSeen[row.k] = true; this.queueNotice(`kin-${row.k}`);
      return;
    }
  },
  /** The line that explains why the same soul stands in the queue twice (only the old bandit case A2, when it was judged before its relative was hired). '' = nothing to explain. */
  kinRepeatLine(k) { return this.queue.find(s => s.kin === k)?.kinRepeat ? Z2_KIN_REPEAT_LINE : ''; },
  /** Rae 7.3 follow-up: once the Gokū relative's case is closed (verdict + his closing choice), Akura says two more lines the next time he is talked to in the cave. null = nothing to say. */
  kinFollowUpLines() {
    const rec = this.kinDone?.chaincmd, row = Z2_KIN_BY_KEY.chaincmd;
    if (this.zone !== 'asia' || !rec || rec.choice == null || rec.followSeen || !row?.followUp?.length) return null;
    return row.followUp;
  },
  /** T5'/6: a relative's case that carries a `reward` (Guan Yu's old comrade) pays it once, when the choice is made. */
  payKinReward(k) {
    const row = Z2_KIN_BY_KEY[k], rec = this.kinDone?.[k];
    if (!row?.reward || !rec || rec.paid) return false;
    rec.paid = true; this.coin += row.reward.coin || 0;
    for (const [item, n] of Object.entries(row.reward.items || {})) this.inventory[item] = (this.inventory[item] || 0) + n;
    if (row.reward.badge && !(this.journalNotes ||= []).includes(row.reward.badge.th)) this.journalNotes.push(row.reward.badge.th);
    this.save(); return true;
  },
  kinRewardText(k, en = false, label = null) {
    const r = Z2_KIN_BY_KEY[k]?.reward; if (!r) return '';
    const items = Object.entries(r.items || {}).map(([i, n]) => `${label?.(i) || ITEMS[i]?.name || i} ×${n}`).join(' · ');
    return `${en ? 'Received' : 'ได้รับ'}: ${r.coin} ${en ? 'karma coins' : 'เบี้ยกรรม'}${items ? ' · ' + items : ''}${r.badge ? ' · ' + (en ? r.badge.en : r.badge.th) : ''}`;
  },
  /** T7c/6 (Rae 5.3 B, 7.1): what a relative's closing choice sets going. Sibyl's second choice sends her to serve a penalty beside the spirit (she cannot work until she is back: the crew's tea-house recovery, then NH back-window);
   *  Noir's first choice is a journal line. Other choices are only words. */
  kinChoiceMade(k, idx) {
    if (k === Z3_KIN_AWAY.choiceOf && idx === Z3_KIN_AWAY.choiceIndex) {
      const c = this.crewOf(Z3_KIN_AWAY.crew), rec = this.kinDone?.[k];
      if (c && rec && !rec.away) { rec.away = true; this.queueNotice(Z3_KIN_AWAY.awayNotice); this.downActor(c); this.save(); }
    }
    if (k === 'soupcook' && idx === 0 && !(this.journalNotes ||= []).includes(Z3_KIN_AWAY.journalCook)) { this.journalNotes.push(Z3_KIN_AWAY.journalCook); this.save(); }
  },
  kinFollowUpSeen() { const rec = this.kinDone?.chaincmd; if (rec && !rec.followSeen) { rec.followSeen = true; this.save(); } },
  /** The relative's lines of the interrogation ("during") join the log at the first question, once. */
  kinSpeaks(soul) {
    const row = soul?.kin && Z2_KIN_BY_KEY[soul.kin];
    if (!row || soul.kinSpoke) return;
    soul.kinSpoke = true;
    (soul.said ||= []).push(...row.during.map(text => ({ kind:'kin', text })));
  },
  /** Fakecup: the relative (Homura) reads the pattern on the cup and tells the truth himself - no hypnosis, no karma. */
  kinAssistWhy(soul) {
    if (!soul?.assist || soul.assist.used) return soul?.assist ? 'ใช้ไปแล้วในคดีนี้' : 'ไม่มีให้ในคดีนี้';
    if (this.over || this.battle) return 'รอให้จบการต่อสู้ก่อน';
    if ((!this.queue.includes(soul) && this.orochi.file !== soul) || !this.caseReady(soul)) return 'ต้องมีวิญญาณมาถึงแท่นสอบสวนก่อน';
    if (!hiddenIssues(soul).length) return 'ไม่มีข้อเท็จจริงที่ยังไม่เปิดเผยเหลือแล้ว';
    return '';
  },
  kinAssist(soul) {
    if (this.kinAssistWhy(soul)) return null;
    const deed = soul.deeds.filter(d => !d.known)[soul.assist.reveals || 0] || soul.deeds.find(d => d.known === false);
    if (deed) { deed.known = true; deed.visible = true; }
    else revealOneIssue(soul);
    soul.assist.used = true;
    (soul.said ||= []).push(...soul.assist.lines.map((text, i) => ({ kind:i ? 'kin' : 'truth', text })));
    this.log(`🔎 ${soul.assist.by}เฉลยเอง · ไม่ต้องสะกดจิต ไม่เสียกรรม`, 'act');
    this.save(); this.onChange();
    return soul.assist;
  },
  /** Zone 2: the Guard has to be beaten once before he takes the post (Rae 7.1). Pressing hire opens his test; winning it hires him. */
  guardTestNeeded() { return this.zone === 'asia' && !this.guard && this.zoneEventStatus('asiaGuardTest') !== 'cleared'; },
  requestGuardTest() {
    if (!this.guardTestNeeded() || this.battle) return false;
    const states = this.zoneEvents.asia ||= {};
    if (states.asiaGuardTest !== 'pending' && states.asiaGuardTest !== 'active') states.asiaGuardTest = 'pending';
    this.save(); this.onChange(); return true;
  },
  ensureStoryCase() {
    const owed = this.storyCaseOwed();
    if (!owed) return;
    const row = storyCaseRow(this.zone, owed), def = owed === SITA_CASE.k ? SITA_CASE : row.def || ALL_CASES.find(c => c.k === owed);
    if (!def) return;
    // 'monk' pure = soul จาก build E3 ช่วงสั้น ๆ ที่เขียนทับเจ้าอาวาส — ย้ายมาเป็น devaMonk
    const queued = this.queue.find(s => s.case === owed || owed === 'devaMonk' && s.case === 'monk' && s.pure);
    if (row.needsGate && !this.gateBuilt()) {
      // ยังไม่มีประตูสวรรค์ — คดีรอก่อน ไม่บล็อกคดีอื่น · เซฟเก่าที่ถูกบังคับเข้าคิวไปแล้ว ดึงออกจากคิว (สร้างใหม่ตอนประตูเสร็จ)
      if (queued && this.caseReady(queued)) this.queue.splice(this.queue.indexOf(queued), 1);
      return;
    }
    if (owed === 'devaMonk' && queued && (!queued.pure || queued.case !== 'devaMonk' || queued.name !== 'ขอทานในวัด' || queued.sp !== 'soul-deva' || queued.sex !== 'm')) {
      const replacement = applySoulPortrait(mkCaseSoul(def), 'th');
      Object.assign(queued, replacement, { id:queued.id });
    }
    if (owed === 'sitaledger' && queued && !queued.faceNote) {   // FB3-EV1: a save made before her hearing became the ordinary room - give her the new brief and statements (same soul id, same position in the queue)
      Object.assign(queued, mkCaseSoul(def), { id:queued.id, storyHearing:true, waited:queued.waited });
    }
    if (queued && this.queue[0] !== queued && this.caseReady(queued)) {       // drawn earlier by chance (nurse) -> it is the next case now
      this.queue.splice(this.queue.indexOf(queued), 1); this.queue.unshift(queued);
    }
    if (!queued) {
      const soul = owed === 'sitaledger' ? mkCaseSoul(def) : applySoulPortrait(mkCaseSoul(def), this.zone);
      if (owed === 'sitaledger') soul.storyHearing = true;
      if (owed === 'satorifather') soul.noKanSupport = true;   // Z2-EVENTS: Satori keeps his promise not to feed the answer
      this.queue.unshift(soul);
      if (!this.usedCases.includes(owed)) this.usedCases.push(owed);
      if (owed === 'sitaledger') this.queueNotice('sita-arrive');
      if (row.notice) this.queueNotice(row.notice);                  // Z2-EVENTS: the window that introduces the case
    }
  },
  /** e1 (owner 13 Nov): the temple beggar IS the deva. Once he is judged he reveals himself - so no beggar soul waits for an escort, serves a
   *  sentence, queues at the heaven gate or comes back as a returning case afterwards. Pays what finish() would have paid, once. */
  revealDevaSoul(soul, r = null) {
    const id = soul?.id, mine = x => x?.id === id || x?.case === 'devaMonk';
    for (const st of this.stations || []) {
      const i = st.slots.findIndex(slot => mine(slot.soul)); if (i < 0) continue;
      const [slot] = st.slots.splice(i, 1), v = r || slot.verdict;
      if (Number.isFinite(v?.coin)) this.coin += v.coin;
      this.closed.unshift({ soul:slot.soul, zone:this.zone, verdict:v, stK:st.def.k, crewK:st.crewK, intensity:slot.intensity, tick:this.tick });
      if (this.closed.length > 12) this.closed.pop();
      if (!st.slots.length) { const c = this.crewOf(st.crewK); st.crewK = null; if (c) { c.at = null; c.path = null; } }
    }
    this.transits = (this.transits || []).filter(v => {
      if (v.id !== id) return true;
      const c = this.crewOf(v.crew); if (c?.escort === id) c.escort = null;
      return false;
    });
    for (let i = (this.afterlifeWalks || []).length - 1; i >= 0; i--) {
      const walk = this.afterlifeWalks[i]; if (!mine(walk.soul) || walk.zone && walk.zone !== 'th') continue;
      this.afterlifeWalks.splice(i, 1); this.releaseEscort(walk);
    }
    this.sentences = (this.sentences || []).filter(x => !mine(x.soul) || x.zone !== 'th');
    this.held = (this.held || []).filter(x => !mine(x.soul || x));
    this.returning = (this.returning || []).filter(x => !mine(x.soul || x));
    this.queue = this.queue.filter(x => !mine(x) || this.storyCaseOwed() === 'devaMonk');
    this.courtArrivals = (this.courtArrivals || []).filter(a => this.queue.some(q => q.id === a.soulId));
  },
  lockedZoneOneBuilds() {
    return Z1_BUILD_PLAN.filter(p => this.buildLocked(p.k));
  },
  queueBuildOpenNotices(previouslyLocked) {
    for (const { k } of previouslyLocked) {
      if (this.buildLocked(k)) continue;
      const def = STATIONS.find(s => s.k === k);
      this.log(`🔓 ปลดล็อก${def.name} — สร้างได้แล้ว`, 'good');
      this.queueNotice(`build-open-${k}`);
    }
  },
  countZoneVerdict() {
    const previouslyLocked = this.zone === 'th' ? this.lockedZoneOneBuilds() : [];
    this.zoneCases[this.zone] = (this.zoneCases[this.zone] || 0) + 1;
    this.queueBuildOpenNotices(previouslyLocked);
  },

  /** Z1-EVENTS notice windows (case 5 nurse ledger, case 12 Sita arrival / Hanuman). Persisted, shown once each by ui.js. */
  queueNotice(id) { if (!this.notices.includes(id) && !this.storySeen[`notice:${id}`]) this.notices.push(id); },
  ackNotice(id) {
    this.notices = this.notices.filter(n => n !== id); this.storySeen[`notice:${id}`] = true;
    if (id === 'sita-phantom') recordSitaClue(this);
    if (id === 'z2-ape-phantom' && !(this.journalNotes ||= []).includes(Z2_JOURNAL.phantom2)) this.journalNotes.push(Z2_JOURNAL.phantom2);
    if (id === GATE.arriveNotice) this.queueStory('z2-guanyu-open');   // T5'/4 (NG-1): the button leads into the scene, then the fight
    if (id === Z4A_ZONE4.giftNotice) this.setOutfit(Z4A_ZONE4.outfit);   // T8a/3: "the robes change over automatically when you press Understood"
    if (id === CERBERUS.arriveNotice) this.queueStory(CERBERUS.openStory);   // T6/6 (NC-1): the button leads into the scene, then the fight
    if (id === RYUJIN.arriveNotice) this.queueStory('z2-ryujin-open');   // T6/5 (NR-1): the button leads into the scene, then the fight
    if (id === YOMATHAT.caveNotice) this.queueStory(YOMATHAT.fatherStory);   // T5'/3 (NF-1): the button leads into the cage scene
    if (id === GUANYIN.afterNotice) this.queueStory(`${GUANYIN.thanksStory}-${this.storyCaseDone.guanyinfather === 'off' ? 'off' : 'ok'}`);   // T6/2 (NGY-2): the button leads into her scene
    if (id === 'z2-satori-arrive') this.queueStory(this.crewOf('kan') ? 'z2-satori-ask' : 'z2-satori-ask-b');   // the notice leads into Satori's request
    this.save();
  },
  /** Case 12 (R1 A): Sita's hearing closes with one of THREE verdicts - 'punish' / 'free' / 'hold' (Nira advises the last). Whatever is chosen Hanuman comes down:
   *  a sentence is never carried out (he arrives before the writ reaches a guard), she is never escorted or scored against, the three paths score the same (Rae A4).
   *  It counts as the 12th case; Hanuman then descends (story -> notice -> the test fight sitaHanuman). `sentence` = what the player picked for 'punish' (station, guard, level) - only logged. */
  resolveSitaCase(choice, sentence = null) {
    const i = this.queue.findIndex(s => s.case === SITA.caseKey), pickK = SITA_CHOICE_KEYS.includes(choice) ? choice : null;
    if (i < 0 || !pickK || this.battle || this.over || this.zone !== 'th') return false;
    const [soul] = this.queue.splice(i, 1);
    this.cancelCourtArrival(soul.id);
    this.casesDone++; this.countZoneVerdict();
    this.storyCaseDone[SITA.caseKey] = true; this.sitaChoice = pickK;
    this.ledger.push({ id:soul.id, who:soul.who, tick:this.tick, over:0, short:0, karma:0, stars:5, score:null, tham:null,
      boss:'great', heaven:false, right:true, deserved:0, back:false, story:SITA.caseKey,
      archiveSoul:{ name:soul.name, who:soul.who, sp:soul.sp, case:soul.case, sex:soul.sex, deeds:[] } });
    const pick = SITA.hearing.choices.find(c => c.k === pickK);
    this.log(`⚖️ ${pick.label}${pickK === 'punish' && sentence?.station ? ` · ${sentence.station}` : ''}`, 'good');
    this.refreshZoneEvents('th');
    this.queueStory(`sita-hanuman-open-${pickK}`);
    this.bossPending = this.bossReady();
    this.save(); this.onChange();
    return true;
  },
  // The verdict and lamp are story progress. Only a combat victory earns battle rewards.
  finishHanuman(lost) {
    this.zoneEvents.th.sitaHanuman = 'cleared';
    this.refreshZoneEvents('th');
    if (lost) this.queueStory('sita-hanuman-lose');
    for (const key of ['sita-hanuman-win', 'sita-phantom', 'sita-lamp', `sita-return-${this.sitaChoice || 'hold'}`]) this.queueStory(key);
    this.bossPending = this.bossReady();
  },
  /** T4: the end of `sita-lamp` - the lamp is in Yama's hands, Hanuman is its first flame (NA-1 says so). Once. */
  giveLamp() {
    if (!receiveLamp(this)) return false;
    this.queueNotice('lamp-received'); this.storySeen['notice:lamp-tower-open'] = true; this.save(); this.onChange(); return true;   // FB3-T5: the Mirror Tower opens with the lamp (unlocks.js EVENT_UNLOCKS) · FB3-T8: the lamp window says so itself (one window), so the separate tower window is marked seen
  },
  /** T4 (D4): a helper's own event has been passed - he is unlocked and the window "a new helper in the lamp" shows once. The lamp itself can come later. */
  unlockHelper(k, deferSave = false) {
    if (!unlockSummoner(this, k)) return false;
    this.queueNotice(`lamp-helper-${k}`);
    if (!deferSave) { this.save(); this.onChange(); }
    return true;
  },
  /** T4: the Mirror Tower refills the treasures - 'mirror' | 'lamp' | 'clock' | 'all'. Returns the ones that were really refilled (free, owner/Rae open question 3). */
  rechargeMagic(item = 'all') {
    const done = rechargeTreasures(this, item);
    if (done.length) { this.log(`🔮 เติมพลัง ${done.join(' · ')}`, 'good'); this.save(); this.onChange(); }
    return done;
  },
  canChargeTowerTreasure(item) {
    if (!this.stations.some(st => st.def.k === 'krajok' && !st.build)) return false;
    const {state} = treasureState(this, item);
    return state === 'spent' || state === 'partial';
  },
  chargeTowerTreasure(item, angle, aspect = 16/9) {
    if (!this.canChargeTowerTreasure(item) || !Number.isFinite(angle) || !Number.isFinite(aspect) ||
        aspect <= 0 || !mirrorBeam(angle, aspect).hit) return false;
    return this.rechargeMagic(item).length > 0;
  },
  /** T4: put helper `k` in lamp slot `i` (k = null empties it). Returns true when it was done. */
  placeHelper(i, k) {
    if (setSlot(this, i, k)) return false;
    this.save(); this.onChange(); return true;
  },
  /** T4 TEMPORARY (LAMP_DEV_UPGRADE_BUTTON): the Mirror Tower of `zone` lifts the lamp to that zone's level. '' = done · 'noLamp' · 'already' · 'off'. */
  upgradeLampDev(zone = this.zone) {
    const r = devUpgradeLamp(this, zone);
    if (!r) { this.save(); this.onChange(); }
    return r;
  },
  advanceQuest(id, choice = null) { return advanceQuest(this,id,choice); },
  merchantAvailable() { return merchantAvailable(this); },
  continueAfterEnding() {
    if (!this.gameCompleted || this.finalEventState().phase !== 'completed') return false;
    this.over = null; this.paused = false; unlockQuestPorts(this); this.save(); this.onChange(); return true;
  },
  enqueueQuestCase(id) {
    const c=ALL_CASES.find(c=>c.k===id&&c.quest&&c.zone===this.zone);
    if(!c || this.queue.length>=14 || this.queue.some(s=>s.case===id) || this.usedCases.includes(id)) return false;
    const soul=mkCaseSoul(c);
    if(c.k==='hospice'&&this.sideQuests.sqBoon?.choice===0)soul.remorseBonus=15;
    applySoulPortrait(soul,this.zone);this.queue.push(soul);this.usedCases.push(id);
    if(!this.courtClosed)this.startCourtArrival(soul);return true;
  },
  nextNamedCase(tags) {
    if (this.casesDone < 1) return null;
    if (this.zone === 'th' && this.spawns % CASE_EVERY !== 0) return null;
    const pool = CASES_BY_ZONE[this.zone] || [];
    // Z1-EVENTS: story cases come at their own count (ensureStoryCase), never by chance - except the nurse once the story is past her (old saves)
    const reserved = k => this.zone === 'th' && TH_STORY_CASE_KEYS.includes(k) && !(k === 'nurse' && storyCaseDone(this, 'nurse'));
    let left = pool.filter(c => c.k !== 'devaMonk' && !c.story && !reserved(c.k) && !c.quest && !this.usedCases.includes(c.k));
    // บูรพาไม่ถอยกลับไปสุ่มสำนวนไทยเมื่อ A1-A20 ครบชุด — ล้างรอบแล้วคละใหม่
    if (!left.length && this.zone === 'asia' && pool.length) {
      const keys = new Set(pool.filter(c=>!c.quest && !c.story).map(c => c.k));
      this.usedCases = this.usedCases.filter(k => !keys.has(k));
      left = pool.filter(c=>!c.quest && !c.story);
    }
    if (!left.length) return null;
    const ok = left.filter(c => {
      if (isPure(c)) return this.has('sawan');
      if (!tags.length) return true;
      // P1: สำนวนที่เห็นในแฟ้มตรงที่ลงอยู่แล้ว "และ" บาปหนักสุดของเขา (ที่อาจซ่อนอยู่) ต้องมีที่ลงด้วย
      // ไม่งั้นสถานีที่ยังล็อกอยู่ (เช่น ดงต้นงิ้ว) จะเป็นคำตอบของคดีที่ผู้เล่นสร้างให้ไม่ได้
      return c.seen.some(d => tags.includes(d.s)) && tags.includes(primarySinOf({ deeds:[...c.seen, ...(c.hidden || [])] }));
    });
    if (!ok.length) return null;
    const c = pick(ok);
    this.usedCases.push(c.k);
    return applySoulPortrait(mkCaseSoul(c), this.zone);
  },

  /** สถานีนี้รับได้กี่ดวง — หลังที่ไม่ได้ใช้ลงทัณฑ์ (แรง 0) รับไม่ได้เลย */
  stCap(st) { return st && st.def.pow > 0 ? STATION_CAP + (st.capLv || 0) : 0; },
  /** ยังรับเพิ่มได้อีกกี่ดวง (นั่งร้าน/อาคารพัง/กำลังซ่อมยังไม่รับ) */
  stFree(st) { return st && !st.build && !st.repair && st.fire < MOB.burnMax
    ? this.stCap(st) - st.slots.length : 0; },
  /** ดวงที่อยู่หน้าสุดของสถานี */
  stFront(st) { return st && st.slots.length ? st.slots[0] : null; },

  actorStanding(actor) { return actorStanding(actor); },
  partyCap() { return partyCap(this); },
  partyMax() { return selectablePartyMax(this); },
  prepareEncounter() {
    const b = this.battle; if (!b || b.over) return;
    if (b.balance?.wave !== (b.wave || 0)) scaleEncounter(b, b.balance?.partySize ?? this.battleActors().filter(a => !a.guestGuide && !a.summoned).length);
  },
  skillUnlocked(actor, skill) { return skillUnlocked(this, actor, skill); },
  skillWhy(skill, actor = this.battleActors().find(a => a.id === this.battle?.actorId)) {
    const def = COMBAT_SKILLS[skill], b = this.battle;
    if (!def || !b || !actor || !this.battleActors().some(a => a.id === actor.id)) return 'ไม่อยู่ในสนาม';
    if (skill === 'teamJudgment') {
      if (actor.id === 'you' && b.breachFinale === 'ready') return '';   // Z1-EVENTS: the story's closing move - free, no cooldown
      if (actor.id !== 'you' || !this.abilities.teamJudgment) return 'ชนะฝ่าชายแดนไทยเพื่อปลดล็อก';
      if (this.teamJudgmentRemaining()) return `อีก ${this.teamJudgmentRemaining()} เทิร์นยามา`;
      return this.mp < def.mp ? 'พลังเวทไม่พอ' : '';
    }
    if (!skillBelongsTo(skill, actor) || !skillUnlocked(this, actor, skill)) return def.quest ? 'ได้จากการสู้ท้ายภารกิจ' : 'ฝึกเฉพาะตัว 2 ครั้ง ≥60 และมีครั้ง ≥80';
    if ((actor.morale || 0) < def.morale) return 'กำลังใจไม่พอ';
    const why = actor.k === 'guard' ? this.guardHelpWhy() : this.crewHelpWhy(actor);
    // พระคุณปลดปล่อย is the cure for rope/gauze, so it can still be cast by an ally who is sealed (otherwise Grace could be silenced out of her own answer)
    return def.cleanse && why && why === this.sealWhy(actor) ? '' : why;
  },
  teamJudgmentRemaining() { const b = this.battle; return Math.max(0, (b?.teamReadyTurn || 0) - (b?.actorTurns?.you || 0)); },
  guardActive() { return (!isFrontierDuoBattle(this.battle) || !!this.battle?.guardGuest) && this.battle?.eventKey !== 'westHypnotized' && actorStanding(this.guard) && !(this.battle?.absentActors || []).includes(this.guard.id); },
  enemyGuard() {
    const b = this.battle;
    return this.guardActive() && !(b?.absentActors || []).includes(this.guard.id) ? this.guard : null;
  },
  enemyTarget() { return weightedTarget(this.battleCrew(), this.enemyGuard()); },
  /** QUEST-REWARDS: who this foe hits. Taunt (ทวารบาลยืนรับแค้น) pulls everything to its caster; a foe with `aim` prefers the guard / the support line.
   *  Foes without `aim` and fights without taunt fall through to enemyTarget() untouched (no extra random draw, so older fights replay identically). */
  foeTarget(foe) {
    const b = this.battle, taunt = b?.taunt && this.battleActors().find(a => a.id === b.taunt.id);
    if (taunt) return taunt.id === 'you' ? { id:'you' } : { id:taunt.id, actor:taunt };
    if (foe?.aim && Math.random() < (foe.aimChance ?? .7)) {
      const pool = this.battleActors().filter(a => a.id !== 'you' && (foe.aim === 'guard' ? a.k === 'guard' : ['boon', 'nira', 'kan'].includes(a.k)));
      if (pool.length) { const a = pool[Math.floor(Math.random() * pool.length)]; return { id:a.id, actor:a }; }
    }
    return this.enemyTarget();
  },
  /** B5-R: ศัตรูกระจายตีไปยังลูกน้อง/Guard ทำให้ยมบาทรอดง่ายขึ้น — ชดเชยด้วย TEAM_PRESSURE (data.js) */
  teamPressure(B) {
    const pick = table => table[B.encounter] ?? table[B.eventKey] ?? table[B.kind] ?? table.default;
    return Math.min(pick(TEAM_PRESSURE.max), 1 + pick(TEAM_PRESSURE.share) * Math.max(0, targetWeight(this.battleCrew(), this.enemyGuard()) / 2 - 1));
  },
  /** KO-CREW (owner 6 Nov): is this teammate on the field of the battle that is open right now? (Then a fall keeps them in the scene, lying down.) */
  battleParticipant(actor) {
    const b = this.battle; if (!b || !actor) return false;
    if (actor.guestGuide) return isFrontierDuoBattle(b) && actor === bossGuideCombatant(this, !!b.home67Guest);
    if (actor.k === 'guard') return (!isFrontierDuoBattle(b) || (!!b.guardGuest && actor === this.guard)) && b.eventKey !== 'westHypnotized';
    if (actor.k === 'nira' && isFrontierDuoBattle(b)) return true;
    const keys = b.team || this.party?.members || [];
    if (this.isFinalBattle(b)) return teamIds(keys, this.roster, this.zone).includes(actor.id);
    return keys.includes(actor.k);
  },
  /** Teammates who fell in the open battle: not in battleActors() (no turn, no target, not hit) but still drawn - lying down - until the battle is over. */
  battleFallen() {
    const b = this.battle; if (!b?.fallen?.length) return [];
    const guide = isFrontierDuoBattle(b) && bossGuideCombatant(this, !!b.home67Guest);
    return b.fallen.map(id => id === guide?.id ? guide : id === this.guard?.id ? this.guard : this.roster[id]).filter(Boolean);
  },
  // Expedition guests stay visible but have never been revival targets.
  revivableFallen() {
    return this.battleFallen().filter(actor => !actor.guestGuide && !(this.battle.guardGuest && actor.k === 'guard'));
  },
  /** Recovery rest at the tea house (same startRecoveryTeaRest + RECOVERY_MS for everyone). The Guard walks back to his gate post when it is over. */
  startActorRecoveryRest(actor, now) {
    actor.recoveryVersion = 2;
    const rest = startRecoveryTeaRest(this,actor,actor.homeZone === 'global' ? this.zone : actor.homeZone || this.zone,now);
    if (actor.k === 'guard') rest.returnAt = [...(nearestWalk(GUARD_POST[0], GUARD_POST[1]) || GUARD_POST)];
    return actor.teaRest = rest;
  },
  downActor(actor, now = Date.now()) {
    if (!actor || actor.recoverUntil) return false;
    // KO-CREW: a teammate who falls DURING a battle stays in the scene lying down. The tea-house rest (same RECOVERY_MS, same startRecoveryTeaRest)
    // starts when the battle is over: updateActorRecovery meets morale 0 with no battle open and comes back through here.
    // The Guard is a teammate like the others (owner 6 Nov): 0 HP, lies down, rests at the tea house afterwards, then returns to his post.
    if (this.battle && this.battleParticipant(actor)) {
      if ((this.battle.fallen ||= []).includes(actor.id)) return false;
      actor.morale = 0;
      this.battle.fallen.push(actor.id);
      // The escort and guest guard already rested from the blow, even before
      // they were drawn on the field. Keep that deadline across saves.
      if (actor.guestGuide || (actor.k === 'guard' && this.battle.guardGuest)) {
        actor.recoverUntil = now + RECOVERY_MS;
        this.startActorRecoveryRest(actor, now);
      }
      if (!(this.battle.absentActors ||= []).includes(actor.id)) this.battle.absentActors.push(actor.id);
      this.releaseActorFromWork(actor);
      return true;
    }
    actor.morale = 0; actor.recoverUntil = now + RECOVERY_MS;
    if (this.battle && !(this.battle.absentActors ||= []).includes(actor.id)) this.battle.absentActors.push(actor.id);
    this.releaseActorFromWork(actor);
    this.startActorRecoveryRest(actor, now);
    return true;
  },
  /** ปล่อยตัวละครออกจากงานที่ทำอยู่ (สถานี/พาวิญญาณ/ก่อสร้าง) — ใช้ทั้งตอนล้มและตอนไปพักศาลา */
  releaseActorFromWork(actor) {
    actor.at = null; actor.eatOrder=null; actor.path = null; actor.escort = null;
    for (const walk of this.afterlifeWalks) if (walk.escort?.k === actor.k) walk.escort = null;
    for (const transit of this.transits) if (transit.crew === actor.k) { transit.crew = null; transit.crewName = ''; }

    if (actor.buildK) {
      const stations = actor.homeZone === this.zone ? this.stations : this.zoneSave[actor.homeZone]?.stations || [];
      const st = stations.find(s => (s.def?.k || s.k) === actor.buildK);
      if (st?.build) st.buildWait = true;
      if (st?.repair) st.repairWait = true;
      actor.buildK = null;
      if (actor.homeZone === this.zone) this.restoreBuilders();
    }
    return true;
  },
  /** ไปพักที่ศาลาน้ำชา (G1: Guard · G4: ยมทูตทุกคนที่ไม่ใช่ผู้อ่าน/ตัวผู้เล่น) — พักได้เมื่อ HP ไม่เต็ม (L3: เดิมยมทูตต้อง <50 ตอนนี้กดได้ทุกคนที่ไม่เต็ม)
   *  ระหว่างเดิน/พัก actorStanding=false → ไม่ร่วมต่อสู้ (ยังอยู่ในรายชื่อทีม) แล้วกลับจุดทำงานเองตอนเต็ม */
  restActor(id = this.guard?.id, now = Date.now()) {
    const c = this.roster[id];
    if (!c || canteenState(this).orders.some(o=>o.cook===c.k) || c.reader || c.self || c.homeZone !== this.zone || !actorStanding(c) || c.morale >= 100 && (c.hunger??100) >= 100 || this.battle) return false;
    const tea = this.stations.find(st => st.def.k === 'tea' && !st.build && !st.repair);
    if (!tea) return false;
    if (c.x == null) { c.x = c.hx; c.y = c.hy; }   // ยมทูตที่ยังไม่เคยถูกวางลงแผนที่ — เริ่มจากจุดประจำ
    if (c.x == null) return false;
    const requested = nearestWalk(tea.def.sx ?? tea.def.x, tea.def.sy ?? tea.def.y);
    if (!requested) return false;
    const path = findPath(c.x, c.y, ...requested);
    if (!path?.length && Math.hypot(c.x-requested[0],c.y-requested[1]) > 6) return false;
    const dest = path?.at(-1) || requested;
    if (Math.hypot(dest[0]-requested[0],dest[1]-requested[1]) > 100) return false;
    c.teaRest = startTeaRest(this,c,this.zone,dest,path,now);
    if(!c.teaRest)return false;
    c.path = null; c.target = null;
    this.releaseActorFromWork(c);
    this.save(); this.onChange(); return true;
  },
  restGuard(id = this.guard?.id, now = Date.now()) { return this.restActor(id, now); },
  updateGuardRest(c, now) {
    return advanceTeaRest(this,c,now);
  },
  updateActorRecovery(now = Date.now()) {
    syncRoster(this);
    let changed = false;
    for (const actor of Object.values(this.roster)) {
      if (this.battle?.guardGuest && actor.k === 'guard' && this.battle.fallen?.includes(actor.id)) continue;
      if (actor.recoverUntil && !actor.teaRest) {
        this.startActorRecoveryRest(actor, now);
        changed = true;
      }
      if (actor.teaRest) {
        if (actor.teaRest.recovery && this.battle && !(this.battle.absentActors || []).includes(actor.id)) (this.battle.absentActors ||= []).push(actor.id);
        changed = this.updateGuardRest(actor, now) || changed; continue;
      }
      if (this.battle?.fallen?.includes(actor.id) && actor.morale > 0) {      // revived in the middle of the battle: back on its feet and in the fight
        this.battle.fallen = this.battle.fallen.filter(id => id !== actor.id); this.battle.absentActors = (this.battle.absentActors || []).filter(id => id !== actor.id); changed = true;
      }
      if (actor.morale <= 0 && !actor.recoverUntil) changed = this.downActor(actor, now) || changed;
      if (actor.recoverUntil && now >= actor.recoverUntil) {
        if (this.battle && !(this.battle.absentActors || []).includes(actor.id)) (this.battle.absentActors ||= []).push(actor.id);
        const point = nearestWalk(actor.k === 'guard' ? GUARD_POST[0] : actor.hx || GUARD_POST[0],
          actor.k === 'guard' ? GUARD_POST[1] : actor.hy || GUARD_POST[1]);
        changed = recoverActor(actor, now, point || GUARD_POST) || changed;
      }
      // T7c/6: Sibyl has served her penalty and is back on her feet -> the "back at work" window (once)
      if (actor.k === Z3_KIN_AWAY.crew && this.kinDone?.[Z3_KIN_AWAY.choiceOf]?.away && !actor.recoverUntil && !actor.teaRest && actor.morale > 0) {
        this.kinDone[Z3_KIN_AWAY.choiceOf].away = false; this.queueNotice(Z3_KIN_AWAY.backNotice); changed = true;
      }
    }
    for(const worker of this.workerState?.workers || []) if(worker.teaRest && typeof worker.teaRest==='object') changed=advanceTeaRest(this,worker,now)||changed;
    if (changed) this.save();
  },
  advanceBattleTime(dt, active = !this.paused) {
    if (!this.battle || this.battle.over || !active || globalThis.document?.hidden) return;
    for (const key of Object.keys(this.battle.skillRemainingMs || {}))
      this.battle.skillRemainingMs[key] = Math.max(0, this.battle.skillRemainingMs[key] - Math.max(0, dt));
    for (const actor of [...this.battleCrew(), this.guard].filter(Boolean))
      actor.helpRemainingMs = Math.max(0, (actor.helpRemainingMs || 0) - Math.max(0, dt));
  },
  crewOf(k) {
    if (k === 'me') return this.self;        // ท่านลงไปคุมเอง — ไม่มีค่าแรง ไม่ต้องจ้าง
    return this.crew.find(c => c.k === k);
  },

  /** ความคืบหน้าชายแดนต้องแยกสาขา — แพ้/ย้ายโซนไม่ล้างระลอกเดิม */
  frontierOf(zone = this.zone) {
    this.frontier ||= { zones:{} };
    if (!this.frontier.zones) {
      const old = { clears:this.frontier.clears || 0, team:[...(this.frontier.team || [])] };
      this.frontier = { zones:{ th:old } };
    }
    return this.frontier.zones[zone] ||= { clears:0, team:[] };
  },

  isFinalBattle(b = this.battle) {
    return b?.kind === 'zoneEvent' && b.eventKey === 'cyberFinal';
  },
  finalTeamSelection() {
    return this.zone === 'cyberhell' && this.zoneCaptivesFree() &&
      ['pending', 'active'].includes(this.zoneEventStatus('cyberFinal'));
  },
  finalTeamCandidates() {
    syncRoster(this);
    return Object.values(this.roster).filter(c => !c.self &&
      c.kind !== 'guard' && (c.kind === 'nira' || c.homeZone === this.zone || this.canMoveZone(c.homeZone)));
  },
  finalTeamWhy(c, now = Date.now()) {
    if (!c || !this.finalTeamCandidates().includes(c)) return 'ยังไม่ปลดล็อกสาขา';
    if (c.recoverUntil) return 'กำลังพักฟื้น / Recovering';
    if (c.morale <= 0) return 'กำลังใจหมด';
    return '';
  },
  finalPartyCrew() {
    const ids = this.party?.finalMembers || [];
    const candidates = this.finalTeamCandidates();
    return ids.map(id => candidates.find(c => c.id === id)).filter(Boolean);
  },

  partyCrew() {
    const chosen = new Set(this.party?.members || []);
    return this.crew.filter(c => chosen.has(c.k));
  },

  toggleParty(k) {
    if (this.finalTeamSelection()) {
      const c = this.finalTeamCandidates().find(c => c.id === k || c.id === rosterId(this.zone, k));
      if (!c) return false;
      this.party.finalMembers ||= [];
      const team = this.party.finalMembers, i = team.indexOf(c.id);
      if (i >= 0) team.splice(i, 1);
      else {
        if (team.length >= this.partyMax() || this.finalTeamWhy(c)) return false;
        team.push(c.id);
      }
      // Legacy kind callers still refer to the local person; IDs remain canonical.
      if (!k.includes(':')) {
        const local = this.party.members.indexOf(k);
        if (i >= 0 && local >= 0) this.party.members.splice(local, 1);
        else if (i < 0 && local < 0 && this.party.members.length < this.partyMax()) this.party.members.push(k);
      }
      if (this.isFinalBattle() && this.zoneEventRestReady())
        this.battle.team = this.finalPartyCrew().filter(c => !this.finalTeamWhy(c)).map(c => c.id);
      this.save(); this.onChange(); return true;
    }
    const c = this.crew.find(x => x.k === k && !x.self);
    if (!c) return false;
    this.party ||= { members:[], guard:false };
    const i = this.party.members.indexOf(k);
    if (i >= 0) this.party.members.splice(i, 1);
    else { if (this.party.members.length >= this.partyMax()) return false; this.party.members.push(k); }
    // ทีมต่อสู้เป็นเพียงรายชื่อเรียกเข้าฉากสู้ งานและตำแหน่งบนแผนที่ไม่เปลี่ยน
    this.save(); this.onChange(); return true;
  },

  has(k) { return this.stations.some(st => st.def.k === k); },

  /** คิวรับได้กี่ดวงก่อนระเบียบจะเริ่มตก
   *  ตะรางเปลี่ยนบทตั้งแต่ 8 ก.ย. 2569 — เดิมเป็นแค่ตัวเลขที่ดันเพดานคิวขึ้นเฉย ๆ
   *  ตอนนี้เป็น "ที่ขังจริง" ที่ผู้เล่นสั่งย้ายดวงไหนเข้าไปก็ได้ (ดู jail/release)
   *  ดวงที่ถูกขังจึงไม่นับอยู่ในคิวเลย ไม่ต้องบวกเพดานให้อีก */
  queueCap() { return BAL.queueMax; },

  /** ตะรางยังรับได้อีกกี่ดวง */
  jailFree() { return this.has('tarang') ? TARANG.hold - this.held.length : 0; },

  /** ขังไว้ก่อน — ทางออกตอน "สถานีที่ตรงกรรมไม่ว่าง แต่คิวกำลังล้น"
   *  ไม่นับเป็นคำตัดสิน ไม่ได้คะแนน ไม่เสียคะแนน แค่ซื้อเวลา แลกกับค่าข้าวทุกวาระ */
  jail(soulId) {
    if (this.storyCaseReserved(this.queue.find(s => s.id === soulId))) return false;
    if (this.jailFree() <= 0) return false;
    const i = this.queue.findIndex(x => x.id === soulId);
    if (i < 0) return false;
    const soul = this.queue.splice(i, 1)[0];
    this.held.push(soul);
    this.log(`ขัง${soul.name || soul.who} (สำนวน #${String(soul.id).padStart(3, '0')}) ไว้ในตะรางก่อน — ` +
             `ค่าข้าว ${TARANG.feed} เบี้ยต่อวาระ`, 'act');
    this.onChange();
    return true;
  },

  /** เรียกออกจากตะรางมาขึ้นแท่น */
  release(soulId) {
    const i = this.held.findIndex(x => x.id === soulId);
    if (i < 0) return false;
    const soul = this.held.splice(i, 1)[0];
    this.queue.unshift(soul);
    this.log(`🔓 เบิกตัว${soul.name || soul.who}ออกจากตะรางมาขึ้นแท่น`, 'act');
    this.onChange();
    return true;
  },

  /** เลื่อนคดีที่ยืนอยู่หน้าแท่นไปท้ายคิว — ฟรี ไม่มีโทษ
   *  มีไว้แก้ทางตันที่เจ้าของเจอ 8 ก.ย. 2569: สำนวนเป็นฉ้อโกง แต่กระทะทองแดงไม่ว่าง
   *  ตัดสินให้ตรงกรรมไม่ได้เลย และไม่มีปุ่มอะไรให้กดนอกจากตัดสินผิด ๆ ไปก่อน */
  defer() {
    if (this.storyCaseReserved(this.queue[0])) return false;
    if (this.queue.length < 2) return false;
    const soul = this.queue.shift();
    this.queue.push(soul);
    this.log(`ให้${this.queue[0].name || this.queue[0].who}ขึ้นแทน — ` +
             `สำนวน #${String(soul.id).padStart(3, '0')} เลื่อนไปท้ายคิว`, 'act');
    this.onChange();
    return true;
  },

  /** ชนิดกรรมที่โซนนี้ "มีที่ลง" ตอนนี้ — คิวจะส่งมาแต่แนวนี้ */
  activeTags() {
    const t = new Set();
    for (const st of this.stations) for (const tag of st.def.tags) t.add(tag);
    return [...t];
  },

  /** ขั้นของระเบียบ/กรรมตอนนี้ — ทั้งผลจริงในเกมและข้อความอธิบายอยู่ใน data.js ที่เดียว */
  orderTier() { return ORDER_TIERS.find(t => this.order >= t.min) || ORDER_TIERS[ORDER_TIERS.length - 1]; },
  karmaTier() { return KARMA_TIERS.find(t => this.karma <= t.max) || KARMA_TIERS[KARMA_TIERS.length - 1]; },


  /** The deeds press() will uncover, in the same order as the interrogation. */
  pressDeeds(soul, line) {
    const hidden = soul.deeds.filter(d => !d.known);
    if (line.kind === 'deny' && Number.isInteger(line.deedIndex)) {
      const deed = soul.deeds[line.deedIndex];
      return deed ? [deed] : [];
    }
    if (line.kind === 'deny' && line.sin) {
      const related = soul.deeds.filter(d => d.known && d.s === line.sin).sort((a,b) => b.w-a.w)[0];
      return related ? [related] : hidden.filter(d => d.s === line.sin).slice(0,1);
    }
    return line.kind === 'deny' ? hidden.slice(0,1) : line.kind === 'plea' ? hidden : [];
  },
  roarTarget(soul) {
    if (!soul?.lines || soul.pure || soul.presses <= 0) return null;
    const sin = primarySinOf(soul);
    return soul.lines.find(l => !l.used && this.pressDeeds(soul, l).some(d => d.s === sin)) || null;
  },
  roarWhy(soul) {
    if (soul?.pure) return 'ดวงนี้ไม่มีบาปให้จับ';
    if (soul?.presses <= 0) return 'ไม่มีข้อหลักฐานให้สอบสวนเหลือแล้ว';
    return this.roarTarget(soul) ? '' : 'ไม่มีข้อไหนนำไปสู่บาปหลักแล้ว';
  },
  discover(kind, k) {
    const id = `${kind}:${k}`;
    if (this.discoverySeen[id] || this.discoveryQueue.includes(id)) return;
    this.discoveryQueue.push(id);
  },
  syncDiscoveries() {
    if (this.abilities.cooldownClock) this.inventory.cooldownClock = 1;
    for (const [k, n] of Object.entries(this.inventory)) if (n > 0 && ITEMS[k]) this.discover('item', k);
    for (const p of this.powers) if (!this.powerLocked(p)) this.discover('power', p.k);
    // hypno: ใช้ popup 'power:hypno' (บอกทั้งสอบสวน+ต่อสู้) แทน 'ability:hypno' จะได้ไม่เด้งซ้ำสองครั้ง
    for (const [k, yes] of Object.entries(this.abilities)) if (yes && k !== 'cooldownClock' && k !== 'hypno' && ABILITY_REWARDS[k]) this.discover('ability', k);
  },
  /** FB13-CS1b (owner 27 Dec, e23): the reward page said what this power is and how to use it - its own "new power" window does not follow. */
  seePowerNotice(k) {
    const id = `ability:${k}`;
    this.discoverySeen[id] = true; this.discoveryQueue = this.discoveryQueue.filter(x => x !== id);
  },
  acknowledgeDiscovery(id) {
    if (this.discoveryQueue[0] !== id) return false;
    this.discoveryQueue.shift(); this.discoverySeen[id] = true; this.save(); return true;
  },
  outfitWhy(k) {
    const z = ZONES.find(z => z.k === k);
    if (!z) return 'ไม่รู้จักชุดนี้';
    if (this.outfitsOwned?.includes(k)) return '';
    return `ได้รับเมื่อผู้ตรวจการพาไปถึงประตู${z.name}`;
  },

  powerOf(k) { return this.powers.find(p => p.k === k); },
  /** ข้อ A คุณเป้ 24 ก.ย. 2569 — roar (ตวาดข่มขู่) ใช้คูลดาวน์เวลาจริงแทน ammo/cd แบบคดี
   *  พลังอื่น (mirror/hypno/ice) ยังเป็นระบบเดิม: cd นับเป็นคดี + ต้องมี ammo (item) */
  powerReady(k) {
    const p = this.powerOf(k);
    if (!p || this.powerLocked(p)) return false;
    if (p.realtime) return Date.now() >= (p.readyAt || 0);
    if (k === 'hypno' || k === 'ice') return p.cd === 0 && this.mp >= BATTLE.mpCost[k];
    return p.cd === 0 && (p.ammo > 0 || k === 'mirror' && (this.inventory.mirror || 0) > 0);
  },

  /** ใช้พลังกับวิญญาณที่ยืนอยู่หน้าแท่น — คืนข้อความที่จะขึ้นบนโต๊ะ */
  usePower(k, soul) {
    if (!this.powerReady(k) || !soul || k === 'roar' && this.roarWhy(soul)) return null;
    const p = this.powerOf(k);
    const def = POWERS.find(x => x.k === k);
    if (p.realtime) p.readyAt = Date.now() + (def.cdMs || 0);   // คูลดาวน์เวลาจริง ไม่กินกระสุน
    else {
      p.cd = def.cd;
      if (k === 'hypno' || k === 'ice') this.mp -= BATTLE.mpCost[k];
      else if (k === 'mirror' && p.ammo <= 0) {
        if (--this.inventory.mirror <= 0) delete this.inventory.mirror;
      } else p.ammo--;
    }                                           // เริ่มนับ cooldown แบบคดี + กินของหนึ่งชิ้น
    this.karma = clamp(this.karma + p.karma, 0, 100);

    const hidden = soul.deeds.filter(d => !d.known);
    if (['mirror','hypno'].includes(k) && soul.deeds.some(d=>d.private && (!d.known || d.visible===false)) && !soul.privateOpened) {
      // Mirror exposes the full answer; hypnosis exposes the deed itself. Charge once for either route.
      soul.privateOpened=true; this.karma=clamp(this.karma+6,0,100);
      soul.said.push({kind:'truth',text:'ซาโตริ: เรื่องนี้เขายังไม่ได้อนุญาตให้ใครรู้ · กรรมท่าน +6'});
    }
    const fakes = soul.merits.filter(m => m.fake && !m.exposed);
    let out = [];
    const sealed = soul.deeds.filter(d => d.known && d.visible === false);
    sealed.forEach(d => { d.visible = true; out.push({ kind: 'truth', text: `📂 นิราเปิดรายการกรรมชั้นแรก — ${d.t}` }); });

    if (k === 'mirror') {
      soul.revealed ||= {};
      soul.revealed.mirror = true;
      // ความลับของสำนวนเขียนมือยังเปิดผ่านกระจกตามเดิม
      if (soul.secret && !soul.secretSeen) {
        soul.secretSeen = true;
        out.push({ kind: 'truth', text: soul.secret });
      }
      const line = this.roarTarget(soul);
      if (line) soul.roarHint = line.i;
      else delete soul.roarHint;
      out.push({ kind:'hint', text: line ? `💢 ข้อ ${line.i + 1} นำไปสู่บาปหลัก — กดสอบสวนข้อที่มี 💢` : this.roarWhy(soul) });
      const station = this.trialAnswer(soul).station;
      out.push({ kind: 'truth', text: station
        ? `🔮 กระจกเผยสถานี ความแรง และผู้คุม${this.stations.some(st => st.def.k === station.k && !st.build) ? '' : ' — ต้องสร้างสถานีก่อน'}`
        : '🔮 ยังไม่มีสถานีที่ตรงกรรมของดวงนี้' });

    } else if (k === 'roar') {
      const line = this.roarTarget(soul);
      soul.roarHint = line.i;
      out.push({ kind:'confess', text:`💢 “ยอมแล้ว… ถามเรื่องข้อ ${line.i + 1} เถอะ” — ข้อนี้นำไปสู่บาปหลัก กดสอบสวนข้อที่มี 💢` });

    } else if (k === 'ice') {
      const line = soul.lines?.find(x => !x.used);
      if (line) {
        line.used = true;
        out.push({ kind:'truth', text:`❄️ ความกลัวสงบลง เขาพูดช้าลง: “${line.t}”` });
      } else out.push({ kind:'hint', text:'❄️ เขาสงบลง แต่ไม่มีคำให้การใหม่เหลือแล้ว' });
    } else if (k === 'hypno') {                  // เห็นหมด แต่กรรมตกที่เรา
      soul.revealed ||= {};
      soul.revealed.hypno = true;
      hidden.forEach(d => { d.known = true; out.push({ kind: 'truth', text: `🌀 ในใจเขามี: ${d.t}` }); });
      fakes.forEach(m => { m.exposed = true; out.push({ kind: 'truth', text: `🌀 "${m.t}" เป็นเรื่องที่เขาแต่งขึ้น` }); });
      if (!out.length) out.push({ kind: 'truth', text: '🌀 ในใจเขาไม่มีอะไรมากไปกว่าที่พูดออกมาแล้ว' });
      out.push({ kind: 'hint', text: `การรื้อใจคนเป็นกรรมของเราด้วย — กรรมท่าน +${p.karma}` });
    }

    soul.said.push(...out);
    return out;
  },
  // นิราเป็นคนอ่านสำนวน ไม่ใช่ผู้คุม — เธอไม่โผล่ในช่อง "ใครคุม" อีกแล้ว (7 ก.ย. 2569)
  /** จี้คำให้การบรรทัดที่ i — หัวใจของมินิเกมไต่สวน
   *  คืนข้อความที่จะขึ้นบนโต๊ะ (หรือ null ถ้ากดไม่ได้) */
  press(soul, i) {
    if (!soul || !soul.lines) return null;
    const L = soul.lines[i];
    if (!L || L.used || soul.presses <= 0) return null;
    L.used = true;
    this.kinSpeaks(soul);                      // Z2-EVENTS: the relative's lines join the log at the first question
    if (soul.roarHint === i) delete soul.roarHint;
    soul.presses--;
    const out = [];
    const sealed = soul.deeds.filter(d => d.known && d.visible === false);
    sealed.forEach(d => { d.visible = true; out.push({ kind: 'truth', text: `📂 นิราเปิดรายการกรรมชั้นแรก — ${d.t}` }); });

    const accepting = spiritTrait(soul).key === 'accepting';
    if (L.kind === 'deny') {
      // จนมุม — เรื่องที่สำนวนไม่ได้เขียนไว้โผล่ออกมาเอง ไม่ต้องเสียพลังสักอย่าง
      const hidden = this.pressDeeds(soul, L)[0];
      // Preserve the same draw for seeded replays. Scripted hearings already skip the generic reaction.
      if (!soul.storyHearing) pickFresh(CRACK_LINES, this.recentLines);
      if (L.reveal) out.push({ kind:'truth', text:L.reveal });
      if (hidden) {
        hidden.known = true;
        hidden.visible = true;
        if (accepting && !soul.storyHearing && !L.reveal)
          out.push({ kind:'truth', text:`"${voice('{i}ยอมรับเรื่องนี้{p}', soul.sex)}" — ${hidden.t}` });
        else out.push({ kind:'truth', text:`นิราเปิดข้อเท็จจริงในสำนวน — ${hidden.t}` });
      } else if (soul.denied) {
        const disputed = soul.denied;
        soul.denied = null;
        out.push(accepting
          ? { kind:'confess', text:`"${voice('{i}ยอมรับเรื่องนี้{p}', soul.sex)}" — ${disputed}` }
          : { kind:'truth', text:`นิราพบหลักฐานในสำนวน — ${disputed}` });
      } else if (!soul.storyHearing && !L.reveal) {
        out.push({ kind:'hint', text:accepting ? 'นิราบันทึกคำยืนยันไว้แล้ว' : 'เขายังยืนยันคำให้การเดิม' });
      }

    } else if (soul.case === 'orochiman' && L.truth) {
      // The free crossings are real. Do not discredit the merit as a fabricated boast.
      out.push({kind:'truth', text:L.reveal});
    } else if (L.kind === 'boast') {
      const m = soul.merits.find(x => x.t === L.merit);
      if (m) m.exposed = true;
      out.push({ kind: 'truth', text: L.reveal || `⚖️ ท่านถามกลับสองคำ เขาก็ตอบไม่ได้ — "${L.merit}" ไม่เคยเกิดขึ้น` });
      out.push({ kind: 'hint', text: 'บุญข้อนี้ไม่นับ ทำเครื่องหมาย (ไม่นับ) ไว้ในสำนวนแล้ว วาระที่สมควรได้รับจะไม่ถูกลดลงเพราะมันอีก' });

    } else if (L.kind === 'plea') {
      // คดีที่ถูกกับผิดปนกัน — จี้แล้วเจอด้านที่ทำให้เห็นใจ
      const hidden = this.pressDeeds(soul, L);
      if (L.reveal) out.push({ kind:accepting ? 'confess' : 'truth', text:`⚖️ ${L.reveal}` });
      if (hidden.length) {
        hidden.forEach(d => { d.known = true; out.push({ kind:'truth', text:`⚖️ ${accepting ? 'เขาเล่าต่อจนจบ' : 'นิราตรวจพบเพิ่มเติม'} — ${d.t}` }); });
      } else if (!L.reveal) {
        out.push({ kind: 'truth', text: '⚖️ เขาเล่าซ้ำอีกรอบ ไม่มีอะไรเพิ่มจากที่พูดไปแล้ว' });
      }

    } else {
      out.push({ kind: 'hint', text: `↳ ${pickFresh(HOLD_LINES, this.recentLines)}` });
    }

    soul.said.push(...out);
    this.onChange();
    return out;
  },

  freeCrew() { return this.crew.filter(c => actorStanding(c) && !c.at && !c.reader); },

  spiritTrait(soul) { return spiritTrait(soul); },
  kanClueCost() {
    return {mp:this.interrogationSupport.insights>0?0:KAN_SUPPORT.mpCost,morale:KAN_SUPPORT.moraleCost,
      cooldownSeconds:KAN_SUPPORT.cooldownMs/1000,insight:this.interrogationSupport.insights>0};
  },
  kanClueWhy(soul) {
    if(soul?.noKanSupport)return Z2_TEXT.satori.blocked;   // Z2-EVENTS case 13: Satori promised not to feed the answer about his own father
    if(this.over||this.battle)return 'รอให้จบการต่อสู้ก่อน';
    if(!soul||(!this.queue.includes(soul)&&this.orochi.file!==soul)||!this.caseReady(soul))return 'ต้องมีวิญญาณมาถึงแท่นสอบสวนก่อน';
    const c=this.crewOf('kan');
    const who=(CLUE_HOLDER[this.zone]||CLUE_HOLDER.th)[0];
    if(!actorStanding(c))return `${who}ยังไม่พร้อม · ต้องจ้างและให้พักฟื้นก่อน`;
    if(c.at||c.buildK||c.escort)return `${who}กำลังทำงาน · ต้องว่างจากงานคุม สร้าง ซ่อม หรือนำส่งก่อน`;
    if(!hiddenIssues(soul).length)return 'ไม่มีข้อเท็จจริงที่ยังไม่เปิดเผยเหลือแล้ว';
    const wait=Math.ceil(((this.interrogationSupport.kanReadyAt[c.id||`${this.zone}:kan`]||0)-Date.now())/1000);
    if(wait>0)return `${who}พักพลัง · รออีก ${wait} วินาที`;
    const cost=this.kanClueCost();
    if(this.mp<cost.mp)return `พลังเวทไม่พอ · ต้องใช้พลังเวท ${cost.mp}`;
    if(c.morale<=cost.morale)return `กำลังใจ${who}ไม่พอ · ต้องมีมากกว่า ${cost.morale} เพื่อเปิดเบาะแส`;
    return '';
  },
  kanRevealClue(soul) {
    if(this.kanClueWhy(soul))return null;
    const c=this.crewOf('kan'),cost=this.kanClueCost(),line=revealOneIssue(soul,this.zone);if(!line)return null;
    this.mp-=cost.mp;c.morale-=cost.morale;
    if(cost.insight)this.interrogationSupport.insights--;
    this.interrogationSupport.kanReadyAt[c.id||`${this.zone}:kan`]=Date.now()+KAN_SUPPORT.cooldownMs;
    (soul.said||=[]).push(line);
    this.log(`${(CLUE_HOLDER[this.zone]||CLUE_HOLDER.th)[0]}เปิดข้อเท็จจริง 1 ประเด็น · ${cost.insight?'ใช้เบาะแสที่เตรียมไว้':`พลังเวท −${cost.mp}`} · กำลังใจ${(CLUE_HOLDER[this.zone]||CLUE_HOLDER.th)[0]} −${cost.morale} · พักพลัง 30 วินาที`,'act');
    this.save();this.onChange();return line;
  },
  keeperTrialInfo(soul,c,stationKey) {
    const role=keeperRole(c?.k),trait=spiritTrait(soul);
    let why=!actorStanding(c)?'กำลังพักฟื้น':c.buildK?'กำลังสร้างหรือซ่อมอาคาร':c.escort?'กำลังนำส่งวิญญาณ':c.at&&c.at!==stationKey?'กำลังคุมงานที่สถานีอื่น':'';
    if(!why&&c?.k==='plerng'&&this.food<PLERNG_WARRANT_FOOD)why=`เสบียงไม่พอ · เพลิงใช้เพิ่ม ${PLERNG_WARRANT_FOOD} หน่วยต่อหมาย`;
    const support=zoneWorkers(this).filter(w=>w.mode!=='rest'&&w.stamina>0&&!w.recovering);
    const stationed=support.filter(w=>w.funded&&w.arrived&&w.job?.kind==='supervise'&&w.job.station===stationKey).length;
    const workerNote=c?.k==='dam'?` · คนงานถึงสถานีที่เลือก ${stationed} คน; ว่าง ${support.filter(w=>!w.job).length} คน` : '';
    return {benefit:role.benefit,cost:role.cost+workerNote,matching:trait.keeper===c?.k,why,available:!why};
  },
  acknowledgeTeamReport(id) {
    const report=this.teamReports.find(r=>String(r.id)===String(id));if(!report||report.seen)return false;
    report.seen=true;this.save();return true;
  },

  /** สถานีที่เลือกเป็น "สถานที่" ในห้องสอบสวนได้ (เฉพาะที่รับวิญญาณไปลงทัณฑ์/ส่งสวรรค์จริง — ดู isTrialDestination) */
  trialDestinations() { return this.stations.filter(x => isTrialDestination(x.def)); },

  /** FB8 EV5 (owner 23 Dec): a story / quest soul whose right answer is heaven may arrive before the gate is built (the old ape of
   *  Zone 2). It is never postponed and never cut: heaven takes it from the hearing itself, no station and no keeper needed. */
  canSendToHeavenUnbuilt(soul) {
    // FB8-T3 GT (owner 23 Dec): every story, quest or relative's soul has this choice - offering it to the pure ones only gave the answer away
    if (!soul || this.gateBuilt()) return false;
    return !!soul.kin || isStoryCaseKey(this.zone, soul.case) || !!ALL_CASES.find(c => c.k === soul.case)?.quest;
  },
  sendToHeavenUnbuilt(soulId) {
    const soul = this.queue.find(s => s.id === soulId);
    if (this.over || this.battle || !soul || !this.canSendToHeavenUnbuilt(soul) || this.hearingBlock(soulId)) return false;
    if (soul.storyHearing) return false;   // Sita closes in her own hearing (resolveSitaCase)
    const def = STATIONS.find(d => d.k === 'sawan');
    this.cancelCourtArrival(soul.id);
    this.queue.splice(this.queue.indexOf(soul), 1);
    const verdict = this.judge({ def, crewK:null }, { soul, intensity:1 });
    // what the same soul pays by the ordinary road: the verdict coin, then the head's reward when the gate has checked it
    if (verdict.right) { this.ascended++; this.coin += verdict.coin + GATE_ASCEND_REWARD; }
    this.closed.unshift({ soul, zone:this.zone, verdict, stK:def.k, crewK:null, intensity:1, tick:this.tick });
    if (this.closed.length > 12) this.closed.pop();
    if (verdict.right) this.log(`🌟 ${soul.who}ขึ้นสวรรค์ — ประตูสวรรค์เปิดรับจากแท่นพิพากษา · +${verdict.coin + GATE_ASCEND_REWARD} เบี้ยกรรม`, 'good');
    this.applyVerdict(verdict, soul, def.name);
    if (!verdict.right) this.gateRefuses(soul);
    this.save(); this.onChange();
    return true;
  },

  /** The places the hearing room lists for this soul: the stations, plus the unbuilt gate when heaven takes this soul straight from here. */
  trialChoices(soul) {
    const dests = this.trialDestinations();
    if (!this.canSendToHeavenUnbuilt(soul)) return dests;
    return [{ def:STATIONS.find(d => d.k === 'sawan'), slots:[], openGate:true }, ...dests.filter(x => x.def.k !== 'sawan')];
  },

  /** What the interrogation room offers for this soul and this pick (FB8 EV5): the screen draws it and the tests walk it.
   *  A punishment station always takes a level 1-5 - also for a soul the mirror shows should not be punished (a wrong verdict, as in any case). */
  trialWarrant(soul, pick = {}) {
    const dests = this.trialChoices(soul);
    const openGate = dests.some(x => x.openGate);
    const viaOpenGate = openGate && pick.st === 'sawan';
    const station = dests.find(x => x.def.k === pick.st)?.def || null;
    const heaven = !!station?.heaven;
    const forces = heaven ? [] : [1, 2, 3, 4, 5];
    const blocked = viaOpenGate ? this.hearingBlock(soul.id, !!soul.storyHearing)
      : station && pick.cr ? this.assignBlock(soul.id, pick.st, pick.cr, !!soul.storyHearing) : null;   // FB3-EV1: Sita's hearing is this same room
    const missing = viaOpenGate ? [] : [!station && 'where', !pick.cr && 'who', !(heaven || pick.inten) && 'force'].filter(Boolean);
    return { openGate, viaOpenGate, dests, station, heaven, forces, blocked, missing, ready:!missing.length && !blocked };
  },

  /** เฉลยเฉพาะคดีที่ใช้พลังแล้ว; แนะนำบทบาทผู้คุมแยกจากความถูกต้องของคำตัดสิน
   *  เลือกคะแนนสูงสุดในกลุ่มที่รับหมายได้ตอนนี้ก่อน ถ้าไม่มีให้แสดงคนคะแนนสูงสุดพร้อมเหตุผล */
  trialAnswer(soul) {
    if (!soul?.revealed?.mirror && !soul?.revealed?.hypno) return null;
    const station = STATIONS.find(st => soul.pure ? st.heaven : st.tags.includes(primarySinOf(soul))) || null;
    const answer = { station, intensity: soul.pure ? 0 : null, crew: null, unavailable: null };
    if (!soul.revealed.mirror || !station) return answer;
    if (station.heaven && this.canSendToHeavenUnbuilt(soul)) return answer;   // no keeper takes it there
    const st = this.stations.find(x => x.def.k === station.k) || mkStation(station.k);
    // สถานีที่มีดวงอยู่แล้วเปลี่ยนผู้คุมไม่ได้ จึงพิจารณาเฉพาะผู้คุมประจำ
    const candidates = this.crew.filter(c => !c.reader && !c.self && actorStanding(c) && (!st.slots.length || c.k === st.crewK));
    const available = candidates.filter(c => !this.assignBlock(soul.id, st.def.k, c.k));
    // Operational recommendation only; keeper skill never changes justice.
    const ranked = (available.length ? available : candidates).map(c => ({ c,
      score: (spiritTrait(soul).keeper===c.k?100:0)+c.rabiab+c.panya,
    })).sort((a, b) => b.score - a.score);
    answer.crew = ranked[0]?.c || null;
    if (answer.crew && !available.length) answer.unavailable = this.assignBlock(soul.id, st.def.k, answer.crew.k) || { key:'crewMissing' };
    return answer;
  },

  // ---------- มอบหมายคดี ----------
  /** `forStoryHearing` = the caller is Sita's own hearing (ui.js openTrial): the checks of an ordinary writ apply (station, keeper) but the soul is still never assigned - resolveSitaCase closes the case */
  /** Why this soul cannot be ruled on at all right now, whatever station and keeper are picked (story order, still arriving). */
  hearingBlock(soulId, forStoryHearing = false) {
    const reservedSoul = this.queue.find(s => this.storyCaseReserved(s)), reservedCase = !!reservedSoul;
    const archive = this.orochi.file?.id === soulId && this.orochi.file;
    const selectedSoul = archive || this.queue.find(s => s.id === soulId);
    if (!archive && this.zone === 'asia' && this.zoneCases.asia === 8 && this.orochi.route === 'main' &&
        !this.storyCaseDone.orochiman && this.zoneEventStatus('asiaWukong') !== 'cleared')
      return {key:'devaCaseFirst', text:getLang() === 'en' ? 'Face Wukong first.' : 'รับมือหงอคงก่อน'};
    if(selectedSoul&&!this.caseReady(selectedSoul))return {key:'soulArriving'};
    if (!archive && reservedCase && selectedSoul && selectedSoul !== reservedSoul) return { key:'devaCaseFirst', text:`โปรดตัดสินคดี${reservedSoul.name}ก่อน` };
    if (selectedSoul?.storyHearing && !forStoryHearing) return { key:'storyHearing' };   // Sita is never sentenced or escorted: her case closes in its own hearing (resolveSitaCase)
    return null;
  },
  assignBlock(soulId, stKey, crewK, forStoryHearing = false) {
    const held = this.hearingBlock(soulId, forStoryHearing);
    if (held) return held;
    const archive = this.orochi.file?.id === soulId && this.orochi.file;
    const selectedSoul = archive || this.queue.find(s => s.id === soulId);
    const st = this.stations.find(s => s.def.k === stKey);
    if (!st || !isTrialDestination(st.def)) return { key: 'stationMissing' };
    if (!selectedSoul) return { key: 'soulMissing' };
    if (this.stFree(st) <= 0) return { key: 'stationFull' };
    const c = this.crewOf(st.slots.length && actorStanding(this.crewOf(st.crewK)) ? st.crewK : crewK);
    if (!actorStanding(c) || c.self || c.reader) return { key: 'crewMissing' };
    if (c.escort && !(st.slots.length && st.crewK === c.k && c.at === stKey)) return { key: 'crewEscort' };
    if (c.buildK || c.eatOrder || canteenState(this).orders.some(o=>o.cook===c.k)) return { key: 'crewBuilding' };
    if (c.at && c.at !== stKey) return { key: 'crewAt', station: STATIONS.find(s => s.k === c.at)?.name || c.at };
    if(c.k==='plerng'&&this.food<2)return {key:'keeperCost',text:'เพลิงต้องใช้เสบียงเพิ่ม 2 หน่วยก่อนรับหมาย'};
    return null;
  },
  orochiArchiveAvailable() {
    return this.orochi.route === 'archive' && this.zoneEventStatus('asiaOrochi','asia') !== 'cleared';
  },
  openOrochiFile() {
    if (!this.orochiArchiveAvailable() || this.storyCaseDone.orochiman || this.battle || this.over || bossJusticeActive(this)) return null;
    return this.orochi.file ||= applySoulPortrait(mkCaseSoul(OROCHI_CASE), 'asia');
  },
  revealOrochi(r, soul) {
    this.storyCaseDone.orochiman = r.destinationCorrect ? 'ok' : 'off';
    if (soul === this.orochi.file) {
      delete this.orochi.file;
      (this.zoneEvents.asia ||= {}).asiaOrochi = 'pending';
    } else this.coin += r.coin;
    this.log(soul.reward, 'event');
    this.queueStory(r.destinationCorrect ? 'z2-orochi-reveal' : 'z2-orochi-reveal-b');
  },
  orochiRevealed() {
    return !!(this.storySeen['z2-orochi-reveal'] || this.storySeen['z2-orochi-reveal-b']);
  },
  assign(soulId, stKey, crewK, intensity) {
    if (this.assignBlock(soulId, stKey, crewK)) return false;
    if (this.orochi.file?.id !== soulId) this.cancelCourtArrival(soulId);
    const st = this.stations.find(s => s.def.k === stKey);
    const si = this.queue.findIndex(s => s.id === soulId);
    // สถานีที่มีผู้คุมประจำอยู่แล้ว ดวงถัดไปเข้าเวรของคนเดิม (หนึ่งหลังหนึ่งผู้คุม)
    const useK = st.slots.length && actorStanding(this.crewOf(st.crewK)) ? st.crewK : crewK;
    const c = this.crewOf(useK);
    const soul = si < 0 ? this.orochi.file : this.queue.splice(si, 1)[0];
    // The disguise vanishes at sentencing. Never dispatch an escort or create a punishment slot.
    if (soul.case === 'orochiman') {
      const r = this.judge({...st, crewK:useK}, {soul, intensity});
      if (soul === this.orochi.file) this.revealOrochi(r, soul);
      else this.applyVerdict(r, soul, st.def.name);
      this.save();
      return true;
    }
    c.cook=false;
    const work={...keeperWorkPlan(soul,useK),keeperId:c.id||c.k,keeperName:c.name,assistedTicks:0};
    this.food-=work.foodCost;
    // หลังออกหมาย วิญญาณยังยืนรอที่แท่น: ผู้คุมเดินมารับก่อน แล้วค่อยเดินคู่กันไปสถานี
    // เส้นทางทั้งสองช่วงใช้พื้นเดินจริง จึงไม่ลอยตัดลาวา/แม่น้ำเหมือน animation รุ่นแรก
    const route = findPath(QUEUE_LINE[0][0], QUEUE_LINE[0][1], st.def.x, st.def.y);
    const now = Date.now();
    let arriveAt = now;
    if (route?.length) {
      const outbound = [QUEUE_LINE[0], ...route];
      const delivered=this.startAfterlifeWalk(soul,QUEUE_LINE[0],[st.def.x,st.def.y],'station',{station:st.def.k,name:st.def.name,intensity},useK);
      if(delivered){const walk=this.afterlifeWalks.findLast(w=>w.destination==='station'&&w.soul.id===soul.id);arriveAt=now+(walk?.duration||0);}
      else if (!c.self && !st.slots.length) {
        const from = [c.x ?? c.hx, c.y ?? c.hy];
        const pickupRoute = findPath(from[0], from[1], QUEUE_LINE[0][0], QUEUE_LINE[0][1]);
        const pickup = [from, ...(pickupRoute?.length ? pickupRoute : [QUEUE_LINE[0]])];
        const pathLength = path => path.slice(1).reduce((sum, p, i) =>
          sum + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]), 0);
        const pickupDuration = Math.max(900, pathLength(pickup) / 0.085);
        const pickupAt = now + 250;
        const departAt = pickupAt + pickupDuration + 650; // หยุดรับตัวให้ผู้เล่นอ่านจังหวะออก
        const travelDuration = Math.max(2400, pathLength(outbound) / 0.060);
        arriveAt = departAt + travelDuration;
        this.transits.push({ id:soul.id, sp:soul.sp, name:st.def.name,
          crew:useK, crewName:c.name, crewGlyph:c.glyph, pickup, outbound,
          pickupAt, departAt, arriveAt });
        c.escort = soul.id;
      } else {
        const started = now + 900;
        const duration = Math.min(9000, Math.max(3000, route.length * 330));
        arriveAt = started + duration;
        this.transits.push({ id:soul.id, sp:soul.sp, path:outbound,
          started, duration, arriveAt, name:st.def.name, crew:useK });
      }
    }
    // อย่าตัดรายการเก่าทิ้งตามจำนวน: แต่ละรายการผูกกับผู้คุมที่กำลังเดินไปรับจริง
    // scene.js จะเก็บกวาดเองเมื่อเดินถึง จึงไม่มีรายการสะสมถาวร
    const slot = { soul, intensity: clamp(intensity, 1, 5), progress: 0, need: 0,
      verdict: null, pendingUntil: arriveAt, work,
      resistanceTicks:work.trait==='resisting'&&!work.resistanceControl?2:0 };
    slot.need = 18 + soul.deserved * 8 + slot.intensity * 7;
    if(!st.def.heaven){slot.sentenceClock=1;slot.elapsedMs=0;slot.durationMs=punishmentLevel(slot.intensity).seconds*1000;slot.need=slot.durationMs;}
    st.slots.push(slot);
    st.crewK = useK;
    st.intensity = slot.intensity;
    c.path = null;                       // ทิ้งเส้นทางเดินเล่นเดิม แล้วเดินไปประจำสถานีใหม่
    c.at = st.def.k;
    this.log(`${c.name} รับสำนวน #${String(soul.id).padStart(3, '0')} เข้า${st.def.name} · วาระ ${slot.intensity}`
             + (st.slots.length > 1 ? ` (คุมอยู่ ${st.slots.length} ดวง)` : ''), 'act');
    slot.verdict = this.judge(st, slot);   // คำตัดสินให้คะแนนทันทีที่ออกหมาย ไม่ใช่ตอนทัณฑ์จบ
    this.applyVerdict(slot.verdict, soul, st.def.name);
    return true;
  },

  // ---------- สูตรตัดสิน ----------
  judge(st, slot) {
    const soul = slot.soul, c = this.crewOf(st.crewK);
    const tags = st.def.tags;
    const rabOf = () => clamp(48 + (c?.rabiab || 0) * 5 - this.queue.length * 4, 0, 100);

    // ---- ประตูสวรรค์: สูตรกลับด้านทั้งหมด ----
    // คนบริสุทธิ์กับเทวดา "ไม่มีวาระ" — วัดกันแค่ว่าท่านส่งเขาไปถูกทางไหม
    // นี่คือทางเดียวที่เกมยอมให้ตอบว่า "ไม่ต้องลงทัณฑ์"
    if (st.def.heaven || soul.pure) {
      const right = !!st.def.heaven && !!soul.pure;
      const rab = rabOf();
      const tham = right ? 100 : 0;
      const ked  = right ? 100 : 0;
      const score = right?100:0;
      // ลงทัณฑ์คนที่ไม่มีกรรม = กรรมทั้งก้อนตกที่ผู้ตัดสิน ไม่มีส่วนลดจากเมตตาของผู้คุม
      const karma = soul.pure && !st.def.heaven ? 14
                  : st.def.heaven && !soul.pure ? 8 : 0;
      const coin = right ? Math.round(BAL.coinPerCase * 1.4 * this.orderTier().coin) : 0;
      return { tham, ked, rab, score, karma, coin, short: 0, over: 0, heaven: true, right,
        destinationCorrect:right,reason:right?'ส่งผู้บริสุทธิ์ไปประตูสวรรค์โดยไม่ลงทัณฑ์':'เลือกปลายทางผิด · ผู้บริสุทธิ์ต้องไม่รับทัณฑ์ และผู้มีกรรมยังส่งสวรรค์ไม่ได้' };
    }
    const positive = soul.deeds.filter(d => d.w > 0);
    const totalW = positive.reduce((s, d) => s + d.w, 0);
    const hitW = positive.filter(d => tags.includes(d.s)).reduce((s, d) => s + d.w, 0);
    // น้ำหนักลบลดวาระที่สมควรได้ แต่ไม่นำมาหักคะแนนความตรงของสถานี
    let tham = tags.length === 0 || totalW === 0 ? 42
      : !Number.isFinite(totalW) || !Number.isFinite(hitW) ? 0
      : clamp(Math.round(100 * hitW / totalW), 0, 100);

    const short = 0, over = 0;
    const ked = 100; // Legacy result field: force no longer changes appropriateness.
    const rab = clamp(48 + c.rabiab * 5 - this.queue.length * 4, 0, 100);

    const destinationCorrect=tags.includes(primarySinOf(soul));
    // Justice depends on destination and sentence, never on the keeper or crowd.
    let score = Math.round((0.50 * tham + 0.33 * ked)/.83);
    if(!destinationCorrect||short||over)score=Math.min(77,score);

    // บาปตกที่ยมบาท — กลไกหลักของเกม
    let karma = 0;
    if (over > 0) karma += over * 5;
    if (tham < 40) karma += 4;                       // ลงทัณฑ์ผิดฝาผิดตัว
    karma = Math.round(karma * 10) / 10;

    // ระเบียบของโซนคูณเข้ากับรายได้ — นี่คือเหตุผลที่ต้องแคร์แถบระเบียบทุกวาระ
    const baseCoin = Math.round(BAL.coinPerCase * (score / 100) * (0.7 + soul.deserved * 0.12)
                            * this.orderTier().coin);
    const bonus = baseCoin > 0 && tags.includes(primarySinOf(soul))
      ? Math.round(baseCoin * BAL.matchBonus) : 0;
    const reason=[!destinationCorrect?'สถานที่ไม่ตรงกรรมหลัก':null,
      destinationCorrect?'เลือกสถานที่ตรงกรรม · ความแรงกำหนดเวลาและสีเท่านั้น':null,
      soul.merits?.some(m=>m.fake&&m.exposed)?'เปิดโปงคำอ้างบุญปลอมแล้ว':null].filter(Boolean).join(' · ');
    return { tham, ked, rab, score, karma, coin: baseCoin + bonus, bonus, short, over,destinationCorrect,reason };
  },

  /** ผลของคำตัดสิน — คะแนน กรรม บารมี และเสียงจากพ่อ (เกิดทันทีที่ออกหมาย) */
  applyVerdict(r, soul, stationName = '') {
    if (soul.case === 'orochiman') {
      if (this.storyCaseDone.orochiman) return;
      this.revealOrochi(r, soul);
    }
    recordQuestVerdict(this,soul,r);
    if (Number.isFinite(r.karma)) this.karma = clamp(this.karma + r.karma, 0, 100);
    if (Number.isFinite(r.score)) this.order = clamp(this.order + (r.score - 55) / 12, 0, 100);
    this.casesDone++; if (Number.isFinite(r.score)) this.scoreSum += r.score;
    (this.kinRest ||= {})[this.zone] = !!soul.kin;   // FB8-T3 EV2: after a relative's verdict the next one waits for one ordinary case
    this.countZoneVerdict();
    this.refreshZoneEvents(this.zone);
    // เป้าหมายสั้น ๆ รายสาขา: เปิดหลักฐานที่ซ่อนอยู่และตัดสินได้ดีสามคดี
    const goal = this.miniGoals[this.zone] ||= { truth:0, earned:false };
    if (!goal.earned && r.score >= 78 && soul.said?.some(x => x.kind === 'truth' || x.kind === 'confess')) {
      goal.truth++;
      if (goal.truth >= 3) {
        goal.earned = true; this.coin += 90;
        this.log('📜 เปิดโปงความจริงครบ 3 สำนวน — +90 เบี้ยกรรม และหลักฐานช่วยเตรียมศึกบอสโซนนี้', 'good');
      }
    }
    this.bossPending = this.bossReady();
    // กรรมของท่านยิ่งหนา เปรตยิ่งขึ้นถี่ — มันตามกลิ่นกรรมมา
    const every = Math.max(2, Math.round(MOB.spawnEvery * this.karmaTier().mob));
    if (this.casesDone % every === 0) this.spawnMob();
    this.powers.forEach(p => { if (p.cd > 0) p.cd--; });

    // สำนวนที่เขียนมือมีบทเฉลยของตัวเอง — พูดทันทีที่หมายถูกประทับ
    if (soul.pure) {
      if (r.right) { if (soul.reward) this.log(`🕊️ ${soul.reward}`, 'good'); }
      else if (soul.fail) this.log(`🕊️ ${soul.fail}`, 'bad');
    }

    const tag = r.score >= 78 ? 'good' : r.score >= 50 ? '' : 'bad';
    this.log(`คำตัดสิน #${String(soul.id).padStart(3, '0')} — ธรรม ${r.tham} · เข็ด ${r.ked} · รวม ${r.score}`, tag);
    // เขียวสะสมไว้เลื่อนขั้น · แดงสามครั้งติดกันพ่อลงมาเอง (เตือนก่อนสองครั้ง)
    if (tag === 'good') { this.greens++; this.reds = 0; }
    else if (tag === 'bad') {
      this.reds++;
      // P3: the head rebukes on exactly the verdicts that count as red (score < 50); the rebuke tier follows the red streak, not the stars
      const redStep = Math.min(this.reds, DAD.redsToCome);
      this.pendingVerdictScene = buildVerdictScene({ kind:'blame', zone:this.zone, step:redStep, who:soul.who,
        station:stationName, score:r.score, tham:r.tham, ked:r.ked, id:soul.id });
      if (this.reds < DAD.redsToCome) {
        // ข้อ G คุณเป้เจอ 25 ก.ย. 2569 — โซน 2-4 ใช้ชื่อผู้ตรวจการของตัวเอง ไม่ใช่ "พญายม" ของโซน 1
        const warnText = fmtAuthority(DAD.warn[this.reds - 1] || DAD.warn[0], this.zone);
        this.log(`⚠️ ${warnText} (คำตัดสินแดง ${this.reds}/${DAD.redsToCome})`, 'boss');
        // เตือนครั้งที่ warnFireballAt (รองสุดท้าย) มาพร้อมลูกไฟจริง ไม่ใช่แค่คำพูด
        // (คุณเป้สั่ง 17 ก.ย. 2569: "เห็นเป็นภาพ/เอฟเฟกต์ ไม่ใช่แค่ตัวเลข")
        const withFireball = this.reds === DAD.warnFireballAt;
        if (withFireball) {
          const floor = this.hpMax * DAD.warnFireballFloor;
          this.hp = Math.max(floor, this.hp - this.hpMax * DAD.warnFireballFrac);
          this.fxHits.push({ t: Date.now(), x: this.player.x, y: this.player.y });
          this.log(fmtAuthority(`🔥 พญายมปล่อยลูกไฟลงมาเตือน — บารมีเหลือ ${Math.max(0, Math.round(this.hp))}`, this.zone), 'bad');
        }
        // P3: tier 1 — the rebuke scene already spoke, so the "looks down and says nothing" line would contradict it
        this.pendingWarn = { n: this.reds, of: DAD.redsToCome, text: this.reds === 1 ? '' : warnText, fireball: withFireball };
      } else {
        this.pendingWarn = { n:this.reds, of:DAD.redsToCome, text:fmtAuthority(DAD.line1, this.zone), fireball:false };
        this.reds = 0; this.dadFight = true;
      }
    } else this.reds = 0;
    if (r.over > 0) this.log(`  ↳ เกินกรรมไป ${r.over} วาระ · กรรมตกที่ท่าน +${r.karma}`, 'bad');
    if (r.short > 0) this.log('  ↳ เบาไป วิญญาณยังไม่สำนึก จดไว้ในทะเบียนกลับมาใหม่', 'bad');
    if (r.tham < 40) this.log('  ↳ ทัณฑ์ไม่ตรงชนิดกรรมของเขา', 'bad');

    // ลงทัณฑ์เกินกรรมตั้งแต่สองวาระขึ้นไป = พ่อหักบารมีเสมอ ต่อให้คะแนนรวมยังสวย
    // นี่คือข้อเดียวที่ท่านสั่งไว้ตั้งแต่วันแรก
    r.stars = starsOf(r.score);
    // ลงทัณฑ์เกินกรรมตั้งแต่สองวาระ = พ่อหักบารมีเสมอ ต่อให้คะแนนรวมยังสวย
    if (r.heaven && !r.right) { r.boss = 'terrible'; r.stars = 0; }
    else if (r.heaven && r.right) r.boss = 'great';
    else if (r.over >= 2 && r.score >= 50) { r.boss = 'cruel'; r.stars = Math.min(r.stars, 2); }
    else if (r.score < 35)  r.boss = 'terrible';
    else if (r.score < 50)  r.boss = 'bad';
    else if (r.score >= 82) r.boss = 'great';
    else                    r.boss = 'ok';
    if (this.pendingVerdictScene && this.pendingVerdictScene.id === soul.id) this.pendingVerdictScene.stars = r.stars;   // P3: the scene shows the same stars as the verdict

    if (tag !== 'bad' && r.stars === 0) this.fireball('คำตัดสินนี้ไม่มีดาวสักดวง');
    else if (tag !== 'bad' && r.boss === 'cruel') this.fireball('เกินกรรมไปสองวาระ');
    else if (tag !== 'bad' && r.stars <= 1) { this.hp -= 10; this.log(fmtAuthority('พญายมส่ายหน้า — บารมีหายไป 10', this.zone), 'bad'); }
    else if (r.stars === 5) {
      this.star5++;
      // กรรมของท่านเองสูงเท่าไหร่ พ่อก็ยิ่งไม่อยากคืนบารมีให้ (ดู KARMA_TIERS)
      const heal = BAL.hpGoodHeal * this.karmaTier().heal;
      const hpBefore = this.hp;
      if (heal > 0) this.hp = Math.min(this.hpMax, this.hp + heal);
      this.coin += 60;
      // ห้าดาวคือทางลดกรรมที่ไม่ต้องจ่ายเงิน — ตัดสินให้ตรงกรรมคือการล้างกรรมของตัวเอง
      const cut = Math.min(this.karma, KARMA_RELIEF.star5);
      if (cut > 0) this.karma = Math.round((this.karma - cut) * 10) / 10;
      // P3: the praise scene only reports what was already granted above (nothing is paid out when the scene opens, so a reload cannot repeat it)
      const healed = Math.round((this.hp - hpBefore) * 10) / 10;
      this.pendingVerdictScene = buildVerdictScene({ kind:'praise', zone:this.zone, who:soul.who, station:stationName,
        reward:['เบี้ยกรรม +60', cut > 0 ? `กรรมท่าน −${cut}` : '', healed > 0 ? `บารมี +${healed}` : ''].filter(Boolean).join(' · '),
        stars:5, score:r.score, tham:r.tham, ked:r.ked, id:soul.id });
      this.log(`⭐⭐⭐⭐⭐ ห้าดาว! (${this.star5} ครั้งแล้ว) +60 เบี้ยกรรม`
               + (cut > 0 ? ` · กรรมท่าน −${cut}` : '')
               + (heal > 0 ? '' : ' · กรรมท่านสูงเกินกว่าที่พ่อจะคืนบารมีให้'), 'good');
    } else if (r.stars === 4) this.coin += 25;

    if (Number.isFinite(r.score)) this.gainExp(Math.max(8, Math.round(r.score * .35)), 'สอบสวน');
    this.hp = clamp(this.hp, 0, this.hpMax);
    // จดทุกคำตัดสินไว้ — ตอนจบเกมนิราจะวางแฟ้มชื่อของท่านเอง แล้วเปิดอ่านได้จริง
    // boss = คำตัดสินของพ่อต่อคำตัดสินของเรา — เก็บลงแฟ้มด้วยตั้งแต่ 12 ก.ย. 2569
    // (ข้อ 2 ของเจ้าของ: ศาลาห้องสมุดต้องบอกว่า "พ่อว่าอย่างไร" กับคดีที่ผ่านไปแล้ว)
    // เซฟเก่าไม่มีฟิลด์นี้ — ui.js เดาย้อนจากคะแนนให้ ดู dadGrade()
    this.ledger.push({ id: soul.id, who: soul.who, tick: this.tick,
                       over: r.over, short: r.short, karma: r.karma,
                       stars: r.stars, score: r.score, tham: r.tham,
                       boss: r.boss, heaven: !!r.heaven, right: !!r.right,
                       deserved: soul.deserved, back: !!soul.back,
                       // closed retains only 12 cases; keep card identity/deeds with the ledger.
                       archiveSoul:{name:soul.name,who:soul.who,sp:soul.sp,case:soul.case,sex:soul.sex,
                         deeds:(soul.deeds || []).map(d=>({t:d.t}))} });
    if (this.ledger.length > 300) this.ledger.shift();
    if (this.zone === 'th' && TH_STORY_CASE_KEYS.includes(soul.case)) this.storyCaseDone[soul.case] = true;
    if (this.zone === 'th' && soul.case === WANTHONG.caseKey) this.wanthongAfterVerdict(r);   // T5'/1: whatever was ruled, Khun Phaen comes
    if (this.zone === 'west') this.z3AfterVerdict(r, soul);   // T7b/3: Loki's reveal / the fairy-tale cases
    if (this.zone === 'cyberhell') this.z4AfterVerdict(r, soul);   // T8b: Zone 4's story cases (the teacher, the relatives)
    if (this.zone === 'asia') this.z2AfterVerdict(r, soul);   // Z2-EVENTS: the old ape / Satori's father / the crew's relatives
    // Case 5 (owner spec): the nurse's file was mis-numbered by Nira's former desk mate - said once, when the case closes.
    if (this.zone === 'th' && soul.case === 'nurse' && !this.devaVisits.th) this.queueNotice('nurse-ledger');
    if (this.zone === 'th' && soul.case === 'devaMonk' && !this.devaVisits.th && this.devaTestStatus() !== 'cleared') {
      this.zoneEvents.th.devaTest = 'pending';
      this.devaVisits.th = { phase:'intro', right:!!r.right };
      this.queueStory(r.right ? 'deva-th-praise' : 'deva-th-warning');
      this.revealDevaSoul(soul, r);
    }
    this.ensureDevaCase();
    // A5: ordinary grades and non-red over-punishment also receive a head's
    // comment. Existing praise/rebuke scenes keep their tier and granted reward.
    if (!this.pendingVerdictScene || this.pendingVerdictScene.id !== soul.id)
      this.pendingVerdictScene = buildVerdictReview({zone:this.zone,verdict:r,who:soul.who,station:stationName,id:soul.id});
    this.pendingVerdictScene.reason = r.reason || null;
    this.pendingVerdict = { ...r, who: soul.who, id: soul.id, scene:true };
    this.holdVerdictForFight(soul, tag === 'bad');
    this.checkEnd();
  },

  /** FB11 OR1 (owner): when the verdict is followed by a fight, the zone head's comment / stars / reward page waits until that fight is won.
   *  Only the page waits (and the red warning that belongs to it): score, coins and karma are already given above. A third red verdict (the head comes himself) is not held. */
  holdVerdictForFight(soul, red = false) {
    const eventKey = this.zone === 'west' && soul.case === LOKI.caseKey ? LOKI.eventKey
      : Object.keys(EVENT_AFTER_CASE).find(k => EVENT_AFTER_CASE[k] === soul.case);
    if (!eventKey || this.dadFight || !this.pendingVerdictScene || this.zoneEventStatus(eventKey, this.zone) !== 'pending') return;
    (this.heldVerdictScenes ||= []).push({ zone:this.zone, eventKey, scene:this.pendingVerdictScene, warn:red ? this.pendingWarn || null : null });
    this.pendingVerdictScene = null;
    if (red) this.pendingWarn = null;
  },
  heldVerdictDue() {
    return (this.heldVerdictScenes || []).find(h => this.zoneEventStatus(h.eventKey, h.zone) === 'cleared') || null;
  },
  /** The fight is won and its own scenes have been told: the page is handed to the ordinary verdict window. It leaves the list here, so it opens once. */
  releaseHeldVerdict() {
    const held = this.heldVerdictDue();
    if (!held || this.battle || this.storyQueue.length || this.pendingVerdictScene || this.pendingWarn) return false;
    this.heldVerdictScenes.splice(this.heldVerdictScenes.indexOf(held), 1);
    this.pendingVerdictScene = held.scene; this.pendingWarn = held.warn;
    return true;
  },

  /** Keep a soul outside the destination roster until its map walk is complete. */
  startAfterlifeWalk(soul, from, to, destination, entry = null, keeperK = null, courier = null) {
    // Before hiring unlocks, Nira covers dock pickup. Once workers exist, their
    // normal role/supply availability applies; Nira must not bypass a stopped workforce.
    if(destination==='station'&&!zoneWorkers(this).length)return false;
    if(destination==='arrival'&&!(zoneWorkers(this).length?zoneWorkers(this).some(w=>w.mode==='auto'&&!w.recovering&&w.stamina>0):this.courtCourier()))return false;
    const start = nearestWalk(from[0], from[1]);
    const end = nearestWalk(to[0], to[1]);
    const route = start && end && findPath(start[0], start[1], end[0], end[1]);
    if (!route?.length || Math.hypot(route.at(-1)[0] - end[0], route.at(-1)[1] - end[1]) > 18) {
      // A docked passenger must wait for a valid physical delivery route.
      if(destination==='arrival')return false;
      this.finishAfterlifeWalk({ soul, destination, entry });
      return false;
    }
    const path = [start, ...route];
    const length = path.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]), 0);
    const walk = { soul, destination, entry, path, elapsed:0,
      duration:Math.max(1100, length / 0.09), zone:this.zone, ...(courier ? {courier} : {}) };
    if (destination === 'prison') this.assignEscort(walk, keeperK);
    else if(destination==='station'){walk.keeperK=keeperK;if(!this.assignEscort(walk,keeperK))walk.awaitKeeper=true;}
    else if (['gate','queue','arrival'].includes(destination)) {
      // Assistants can cover Nira's other delivery routes too. Preserve the
      // existing courier if none is free; do not pull keepers off their posts.
      const fallbackCourier=walk.courier;
      delete walk.courier;
      const assigned=assignWorkerEscort(this,walk)||(destination==='arrival'&&this.assignEscort(walk,'nira'));
      if(!assigned&&destination==='arrival')return false;
      if(!assigned&&fallbackCourier)walk.courier=fallbackCourier;
    }
    this.afterlifeWalks.push(walk);
    return true;
  },

  /** ชุด 29C ข้อ 2 — วิญญาณที่รับทัณฑ์ครบไม่เดินเข้าตะรางเอง: ยมทูตที่คุมการลงทัณฑ์นำไปส่ง (ยมทูตนำ วิญญาณตามติด)
   *  ยมทูตคนนั้นยังมีดวงอื่นให้คุมอยู่ / ไม่ว่าง / ไม่มี → ใช้ยมทูตที่ว่างและอยู่ใกล้จุดรับที่สุด
   *  ไม่มีใครว่างเลย → วิญญาณเดินคนเดียวเหมือนเดิม · ท่านเอง (self) กับนิรา (reader) ไม่ถูกเรียกใช้
   *  ตำแหน่งยมทูตขยับใน advanceAfterlife · ส่งเสร็จปล่อยตัว (releaseEscort) ให้ระบบเดินปกติพากลับไปทำงานเอง */
  assignEscort(walk, keeperK = null) {
    if (walk.destination!=='station'&&assignWorkerEscort(this,walk)) return true;
    const start = walk.path[0];
    const dist = c => Math.hypot((c.x ?? c.hx) - start[0], (c.y ?? c.hy) - start[1]);
    const reader=walk.destination==='arrival'?this.courtCourier():null;
    if(walk.destination==='arrival'&&!reader)return false;
    const free = reader?[reader]:this.crew.filter(c => actorStanding(c) && !c.self && !c.reader && !c.escort && !c.buildK && !c.eatOrder && !canteenState(this).orders.some(o=>o.cook===c.k) && (!c.at||walk.destination==='station'&&c.k===keeperK&&c.at===walk.entry?.station) && !c.cook);
    const ranked = [...free.filter(c => c.k === keeperK), ...free.filter(c => c.k !== keeperK).sort((a, b) => dist(a) - dist(b))];
    for (const c of ranked) {
      if(walk.destination==='station'&&c.k!==keeperK)continue;
      const cx = c.x ?? c.hx, cy = c.y ?? c.hy;
      let pickup = [[cx, cy]];
      if (dist(c) > 6) {
        const from = canWalk(cx, cy) ? [cx, cy] : nearestWalk(cx, cy);
        const route = from && findPath(from[0], from[1], start[0], start[1]);
        if (!route?.length || Math.hypot(route.at(-1)[0] - start[0], route.at(-1)[1] - start[1]) > 18) continue;
        pickup = [[cx, cy], ...route];
      }
      const delay = Math.round(pathLength(pickup) / ESCORT_PICKUP_SPEED);
      walk.delay = delay;
      walk.duration += delay;
      walk.escort = { k:c.k, pickup, ...(reader?{courtCourier:true}:{}) };
      c.escort = walk.soul.id; c.path = null; c.x = cx; c.y = cy;
      if (reader && c.k === 'dam') foremanSay(c, 'foreman.say.pickup');
      return true;
    }
    return false;
  },

  /** ส่งตัวเสร็จ (หรือเลิกกลางคัน) — คืนยมทูตให้ระบบเดินปกติ: ยืนที่ปลายทางแล้วเดินกลับจุดประจำเอง */
  releaseEscort(walk) {
    if (walk.courier && !walk.escort) {                    // T3/1: the courier finishes where the soul does, then walks back to his post by himself
      const d = this.crewOf(walk.courier), end = walk.path?.at(-1);
      if (actorStanding(d) && end) { d.x = end[0]; d.y = end[1]; d.path = null; d.wait = 0; }
      return;
    }
    if (releaseWorkerEscort(this,walk)) return;
    const c = walk.escort && this.crewOf(walk.escort.k);
    if (!actorStanding(c) || c.self) return;
    if(walk.escort.courtCourier){
      if(c.escort!==walk.soul.id)return;
      const end=walk.elapsed>=walk.duration?walk.path.at(-1):null,pos=end?{x:end[0],y:end[1]}:escortCrewPosition(walk);
      c.escort=null;if(pos){c.x=pos.x;c.y=pos.y;}c.path=null;c.wait=0;return;
    }
    if (c.escort === walk.soul.id) c.escort = null;
    const end = walk.path.at(-1);
    c.x = end[0]; c.y = end[1]; c.path = null; c.wait = 0;
  },

  finishAfterlifeWalk(walk) {
    const { soul, destination, entry } = walk;
    if (destination === 'prison' || destination === 'gate') {
      if (!this.sentences.some(x => x.soul.id === soul.id && x.zone === (entry?.zone || this.zone)))
        this.sentences.push(entry);
    } else if (destination === 'queue') {
      if (!this.queue.some(x => x.id === soul.id)) this.queue.push(soul);
      this.returned++;
    } else if(destination==='arrival') {
      soul.courtDisembarked=true;
      this.courtArrivals=this.courtArrivals.filter(a=>a.soulId!==soul.id);
    }
  },

  advanceAfterlife(dt) {
    if(this.mapTravel)return;
    if (bossJusticeActive(this)) return;
    if (this.paused || this.over || westSpiritsFrozen(this) || zoneSeized(this) || !Number.isFinite(dt) || dt <= 0) return;   // T8c: a seized zone stands still
    advancePunishments(this,dt);this._punishmentFrameAdvanced=true;
    this.advanceCourtArrivals(dt);
    for (let i = this.afterlifeWalks.length - 1; i >= 0; i--) {
      const walk = this.afterlifeWalks[i];
      if(walk.awaitKeeper){
        const st=this.stations.find(s=>s.def.k===walk.entry?.station),slot=st?.slots.find(s=>s.soul.id===walk.soul.id);
        if(!this.assignEscort(walk,walk.keeperK)){if(slot)slot.pendingUntil=Date.now()+walk.duration;continue;}
        walk.awaitKeeper=false;if(slot)slot.pendingUntil=Date.now()+walk.duration;
      }
      walk.elapsed += dt;
      if (walk.elapsed < walk.duration) {
        advanceWorkerEscort(this,walk);
        const c = (walk.escort || walk.courier) && this.crewOf(walk.escort?.k || walk.courier);   // T3/1: a courier (Dam walking a soul back to the queue) moves its real body too, so there is only one Dam
        if (actorStanding(c) && !c.self) {               // ยมทูตที่นำทางอยู่ — ตำแหน่งจริงตามเส้นทาง (ให้ตำแหน่งที่คลิกเลือก/ที่เซฟตรงกับที่เห็นบนจอ)
          const pos = escortCrewPosition(walk.courier && !walk.escort ? { ...walk, escort:{ k:walk.courier } } : walk);
          c.x = pos.x; c.y = pos.y; c.face = pos.face; c.path = null;
        }
        continue;
      }
      this.afterlifeWalks.splice(i, 1);
      this.releaseEscort(walk);
      if (walk.destination !== 'exit') this.finishAfterlifeWalk(walk);
      this.onChange();
    }
  },

  /** A soul that still carries karma was sent to the gate of heaven. An ordinary soul comes back to be judged again. A story, quest or known soul
   *  does not (owner, FB9-T4): his after-verdict scene has already played, so the case is closed as a wrong verdict with no reward. */
  gateRefuses(soul) {
    const once = !!soul.kin || SIDE_QUESTS.some(q => q.caseId === soul.case) || ['th', 'asia', 'west', 'cyberhell'].some(zone => isStoryCaseKey(zone, soul.case));
    if (once) { this.log(`❌ ${soul.who}ยังมีกรรม — ประตูสวรรค์ไม่รับ คดีปิดเป็นคำตัดสินผิด`, 'bad'); return; }
    soul.beaten = false; this.queue.push(soul);
    this.log(`↩️ ${soul.who}ยังมีกรรม — ประตูสวรรค์ส่งกลับเข้าคิวให้ตัดสินใหม่`, 'bad');
  },

  finish(st, slot) {
    const i = st.slots.indexOf(slot);
    if (i < 0) return;
    const soul = slot.soul, c = this.crewOf(st.crewK);
    const r = slot.verdict || this.judge(st, slot);
    const work=slot.work,correct=justiceCorrect(r),benefits=[];
    const sameKeeper=work&&work.keeperId===(c?.id||c?.k);
    if(correct&&sameKeeper&&!st.def.heaven){
      if(work.completionOrder){const before=this.order;this.order=clamp(this.order+work.completionOrder,0,100);benefits.push(`ระเบียบเมือง +${Math.round((this.order-before)*10)/10}`);}
      if(work.completionKarma){const before=this.karma;this.karma=clamp(this.karma+work.completionKarma,0,100);benefits.push(`กรรมยามา −${Math.round((before-this.karma)*10)/10}`);}
      if(work.resistanceControl){soul.fear=true;benefits.push('วิญญาณเข็ดจากทัณฑ์ · ยังต้องตรวจการสำนึกที่ตะราง');}
      if(work.keeper==='kan'){
        const before=this.interrogationSupport.insights;
        this.interrogationSupport.insights=Math.min(3,before+1);
        if(this.interrogationSupport.insights>before)benefits.push('กานต์เตรียมเบาะแสคดีถัดไป 1 ครั้ง · ไม่เสียพลังเวท แต่ยังใช้กำลังใจและพักพลัง');
      }
    }
    if(work?.assistedTicks>0)benefits.push(`ดำประสานคนงานช่วยคุมหมู่ ${work.assistedTicks} วาระ`);
    if(work?.foodCost)benefits.push(`ใช้เสบียงเพิ่ม ${work.foodCost} หน่วยเมื่อรับหมาย`);
    if(work&& !sameKeeper)benefits.push('เปลี่ยนผู้คุมระหว่างงาน · ไม่รับโบนัสผู้คุมเดิม');
    if(!correct)benefits.push('ไม่รับโบนัสจากคำตัดสินที่ผิดหรือระดับทัณฑ์ไม่ตรงกรรม');
    const report={id:this.nextTeamReportId++,soulName:soul.name||soul.who,keeperName:c?.name||work?.keeperName||'ผู้คุม',correct,
      summary:st.def.heaven?'นำส่งประตูสวรรค์เสร็จแล้ว':'ลงทัณฑ์ครบวาระแล้ว · ส่งต่อให้ตะรางตรวจการสำนึก',benefits,tick:this.tick,zone:this.zone,seen:false};
    this.teamReports.unshift(report);this.teamReports=this.teamReports.slice(0,20);
    this.log(`รายงานทีม #${soul.id} · ${report.keeperName} · ${benefits.join(' · ')||'คุมงานได้ตามปกติ'}`,'act');
    let toPrison = null;
    if (st.def.heaven && !r.right) {
      this.gateRefuses(soul);
    } else if (st.def.heaven) {
      this.sentences.push({ soul, verdict:r, intensity:slot.intensity,
        stage:'gate', checked:false, zone:this.zone, rewardEligible:!!r.right,
        stationK:st.def.k, keeperK:st.crewK || null, keeperName:c?.name || work?.keeperName || null, need:slot.need,...(slot.sentenceClock===1?{durationMs:slot.durationMs}:{}), servedAt:this.tick });
      this.log(`🕊️ ${soul.who}ถึงประตูสวรรค์ — รอให้บุญตรวจกรรมคงเหลือ`, 'act');
    } else {
      // P4: เก็บสถานี/ผู้คุม/วาระเต็ม/ความสำนึกไว้ให้ใบวินิจฉัย · remorse คำนวณตายตัวตรงนี้ครั้งเดียว (ดู remorse.js · น้ำหนักที่ data.js REMORSE)
      const entry = { soul, verdict:r, intensity:slot.intensity,
        stage:'prison', readyAt:this.tick + 6, inspected:false, repentant:null, zone:this.zone,
        stationK:st.def.k, keeperK:st.crewK || null, keeperName:c?.name || work?.keeperName || null,
        need:slot.need,...(slot.sentenceClock===1?{durationMs:slot.durationMs}:{}), servedAt:this.tick, remorse:calcRemorse({ soul, keeperK:st.crewK, intensity:slot.intensity, verdict:r }) };
      const prison = this.stations.find(x => x.def.k === 'tarang' && !x.build);
      // 29C: ออกเดินหลังปลดผู้คุมออกจากเวร (ด้านล่าง) เพื่อให้รู้ว่ายมทูตคนนั้นว่างไปส่งได้ไหม
      toPrison = prison ? { soul, entry, from:[st.def.x, st.def.y], to:[prison.def.x, prison.def.y] } : null;
      if (!prison) this.sentences.push(entry);
      this.log(`🔒 ${soul.who}รับทัณฑ์ครบแล้ว — ส่งเข้าตะรางรอการสำนึก`, 'act');
    }
    if (Number.isFinite(r.coin)) this.coin += r.coin;
    const bonusText = Number.isFinite(r.bonus) && r.bonus > 0
      ? ` (${t('verdict.matchBonus')} +${r.bonus} ${t('verdict.coins')})` : '';
    this.log(`${st.def.heaven ? 'การส่งตัว' : 'ทัณฑ์'}ของ ${soul.who} ครบวาระแล้ว · +${r.coin} เบี้ยกรรม${bonusText}`, 'good');
    // เก็บสำนวนที่ปิดแล้วไว้ให้กดดูเฉลยย้อนหลังได้ในแผงข้อมูล (เก็บ 12 คดีล่าสุดพอ)
    this.closed.unshift({ soul, zone:this.zone, verdict: r, stK: st.def.k, crewK: st.crewK,
                          intensity: slot.intensity, tick: this.tick });
    if (this.closed.length > 12) this.closed.pop();
    st.slots.splice(i, 1);
    // ผู้คุมออกเวรเฉพาะตอนไม่เหลือดวงในหลังนั้นแล้ว
    const keeperK = st.crewK;
    if (!st.slots.length) {
      st.crewK = null;
      if (c) { c.at = null; c.path = null; }
    }
    if (toPrison) this.startAfterlifeWalk(toPrison.soul, toPrison.from, toPrison.to, 'prison', toPrison.entry, keeperK);
  },

  sentenceOf(id, stage) {
    return this.sentences.find(x => x.soul.id === id && x.zone === this.zone && x.stage === stage);
  },

  inspectPrison(id) {
    const x = this.sentenceOf(id, 'prison');
    if (!x || this.tick < x.readyAt) return false;
    if (x.inspected) return true;
    x.inspected = true;
    // P4: ตัดสินจากตัวเลขความสำนึกที่สุ่มไว้ตอนจบทัณฑ์ · เซฟเก่าที่ไม่มี remorse ใช้การสุ่มแบบเดิม
    const rem = remorseOf(x);
    x.repentant = rem !== undefined ? isRepentant(rem) : x.verdict.short <= 0 || Math.random() > RETURN.chance;
    this.log(`📋 นิราตรวจ ${x.soul.who} — ${x.repentant ? 'สำนึกแล้ว ส่งไปประตูสวรรค์ได้' : 'ยังไม่เข็ด ต้องกลับเข้าคิว'}`, x.repentant ? 'good' : 'bad');
    this.onChange();
    return true;
  },

  moveFromPrison(id) {
    const x = this.sentenceOf(id, 'prison');
    if (!x || !x.inspected) return false;
    if (x.repentant) {
      if (!this.stations.some(st => st.def.k === 'sawan' && !st.build)) return false;
      this.sentences.splice(this.sentences.indexOf(x), 1);
      x.stage = 'gate'; x.checked = false;
      x.rewardEligible = x.verdict.right !== false;
      const prison = this.stations.find(st => st.def.k === 'tarang');
      const gate = this.stations.find(st => st.def.k === 'sawan' && !st.build);
      if (prison && !prison.build) this.startAfterlifeWalk(x.soul,
        [prison.def.x, prison.def.y], [gate.def.x, gate.def.y], 'gate', x);
      else this.sentences.push(x);
      this.log(`🕊️ ส่ง${x.soul.who}จากตะรางไปประตูสวรรค์ ให้บุญตรวจกรรม`, 'act');
    } else {
      this.sentences.splice(this.sentences.indexOf(x), 1);
      const R = { fromId:x.soul.id, gave:x.intensity, who:x.soul.who,
        sp:x.soul.sp, sex:x.soul.sex, name:x.soul.name, calm:!!x.soul.calm,
        zone:x.zone, caseK:x.soul.case || null, deeds:x.soul.deeds.map(d => ({ ...d, known:true })),
        merits:x.soul.merits.filter(m => !m.fake).map(m => ({ ...m })) };
      const soul = this.mkReturnSoul(R);
      const prison = this.stations.find(st => st.def.k === 'tarang' && !st.build);
      const tail = QUEUE_LINE[Math.min(this.queue.length, QUEUE_LINE.length - 1)];
      if (prison) this.startAfterlifeWalk(soul, [prison.def.x, prison.def.y], tail, 'queue', null, null, 'dam');
      else { this.queue.push(soul); this.returned++; }
      this.log(`↩️ ${x.soul.who}ยังไม่เข็ด — นิราส่งกลับเข้าคิวให้ตัดสินใหม่`, 'bad');
    }
    this.onChange();
    return true;
  },

  inspectGate(id) {
    const x = this.sentenceOf(id, 'gate');
    if (!x) return false;
    x.karmaLeft = gateKarma(x);
    x.checked = true;
    this.log(`📜 บุญตรวจ${x.soul.who} — กรรมคงเหลือ ${x.karmaLeft}`, 'act');
    this.onChange();
    return true;
  },

  resolveGate(id) {
    const x = this.sentenceOf(id, 'gate');
    if (!x || !x.checked) return false;
    this.sentences.splice(this.sentences.indexOf(x), 1);
    if (x.karmaLeft > 0) {
      this.reborn++;
      this.log(`✨ ${x.soul.who}ยังมีกรรม ${x.karmaLeft} — บุญส่งไปเกิดใหม่`, 'good');
    } else {
      this.ascended++;
      const reward = x.rewardEligible === false ? 0 : GATE_ASCEND_REWARD;
      this.coin += reward;
      this.log(`🌟 ${x.soul.who}หมดกรรม — บุญส่งขึ้นสวรรค์${reward ? ` · พ่อให้รางวัล ${reward} เบี้ยกรรม` : ''}`, 'good');
    }
    // The verdict is final; keep only a brief visible departure at the gate.
    const gate = this.stations.find(st => st.def.k === 'sawan' && !st.build);
    if (gate) this.afterlifeWalks.push({ soul:x.soul, destination:'exit',
      path:[[gate.def.x, gate.def.y]], elapsed:0, duration:1050, zone:this.zone,
      exitKind:x.karmaLeft > 0 ? 'reborn' : 'ascended' });
    this.onChange();
    return true;
  },

  /** สร้างวิญญาณที่ถูกส่งกลับเข้าคิว — สำนวนเดิมและกรรมเดิม ไม่แต่งกรรมใหม่ */
  mkReturnSoul(R) {
    // สำนวนที่มีชื่อมีบทถามขากลับได้ แต่ห้ามเพิ่มข้อกล่าวหาใหม่หลังจบชีวิต
    const B = (R.caseK && ALL_CASES.find(c => c.k === R.caseK) || {}).back;
    const soul = {
      id: SEQ++, who: R.who, sp: R.sp, sex: R.sex || SEX_OF[R.who] || 'm', name: R.name,
      case: R.caseK || null,
      waited: 0, said: [],
      deeds: R.deeds.map(d => ({ ...d, known:true })), merits: R.merits, denied: null,
      back: { id: R.fromId, gave: R.gave }, calm: !!R.calm,
      pool: B ? { deny: B.deny, solid: B.solid } : null,
    };
    soul.deserved = deservedOf(soul);
    soul.resist = !soul.calm && soul.deserved >= BAL.resistFrom && Math.random() < BAL.resistChance;
    soul.said.push({ kind: 'confess', text: voice(
      `"ท่านให้{i}ไป ${R.gave} วาระ แต่{i}ยังไม่สำนึก{p} เลยถูกส่งกลับมา ก่อนจะไปเกิดใหม่"`, soul.sex) });
    soul.lines = mkLines(soul, this);
    soul.presses = BAL.presses;
    lockSoulTrait(soul);   // P2: everything is known on the way back, so this reads resist / accept only
    return applySoulPortrait(soul, R.zone || this.zone);
  },

  // ---------- หนึ่งวาระ ----------
  step() {
    if(this.battle)noteBattleHistory(this);   // Q2: เจอบอส/เทวดา/หัวหน้าในฉากต่อสู้ = เปิดการ์ดคู่มือ
    if(this.mapTravel)return;
    this.updateActorRecovery();
    if (this.paused || this.over || bossJusticeActive(this) || this.finalEventOnMap() || westSpiritsFrozen(this) || zoneSeized(this)) return;   // T8c: a seized zone stands still (no new souls, no work, no order loss)
    if(!this._punishmentFrameAdvanced)advancePunishments(this,BAL.tickMs);
    this._punishmentFrameAdvanced=false;
    this.tick++;
    stepWorkers(this);
    // คดีที่ตัดสินเบาไป — ครบกำหนดแล้วยังไม่สำนึก จึงกลับเข้าคิวเดิม
    for (let i = this.returning.length - 1; i >= 0; i--) {
      if (this.tick < this.returning[i].at) continue;
      const R = this.returning[i];
      // Keep legacy returns without a source zone out of newly opened branches.
      const zone = R.zone || 'th';
      if (zone !== this.zone && !this.zoneSave?.[zone]) continue;
      this.returning.splice(i, 1);
      R.zone = zone;
      const soul = this.mkReturnSoul(R);
      if (zone !== this.zone) this.zoneSave[zone].queue.push(soul);
      else this.queue.push(soul);
      this.returned++;
      this.log(`↩️ ${soul.who}ยังไม่สำนึกหลัง ${R.gave} วาระ — ถูกส่งกลับเข้าคิวก่อนเกิดใหม่ ` +
               `(เดิมสำนวน #${String(R.fromId).padStart(3, '0')})`, 'bad');
    }

    // วิญญาณมาใหม่
    if (!this.courtClosed && --this.nextArrive <= 0) {
      this.spawnSoul();
      // ระเบียบเละ = ข้างบนไม่สนใจว่าโซนนี้รับไหวไหม ส่งลงมาถี่ขึ้น
      this.nextArrive = Math.max(5, Math.round(BAL.arriveEvery * this.orderTier().arrive));
    }
    if (!this.courtClosed) this.queue.forEach(s => s.waited++);

    // ---------- เสบียง (ข้อ A คุณเป้ 24 ก.ย. 2569 ชุดที่ 8) ----------
    // ผู้กินคือ "ยมทูตที่กำลังทำงาน" ไม่ใช่สถานี — คุมสถานีอยู่ (มี activeSlots) หรือกำลังเดินออกไปรับดวงใหม่ (escort)
    // ท่านเอง (SELF) ไม่กินเสบียง ไม่มีค่าจ้าง เหมือนเดิม — ไม่มีผลอิ่ม/หิวกับสถานีที่ท่านคุมเอง
    // อิ่ม (เสบียงพอ) = ทำงานไวขึ้น (foodFullMul) · หิว (เสบียงหมด) = ทำงานช้าลง (foodHungryMul) แต่ไม่หยุดสนิท
    const workingCrew = new Set();
    for (const st of this.stations) {
      if (st.build || st.repair || !st.slots.length || st.fire >= MOB.burnMax) continue;
      const c = this.crewOf(st.crewK);
      if (!actorStanding(c) || c.self || c.escort) continue;
      const activeSlots = st.slots.filter(slot => !slot.pendingUntil || Date.now() >= slot.pendingUntil);
      if (activeSlots.length) workingCrew.add(c.k);
    }
    for (const c of this.crew) if (actorStanding(c) && c.escort) workingCrew.add(c.k);
    const workingCount = workingCrew.size;
    let fed = true;
    if (workingCount > 0) {
      const need = BAL.foodEatRate * workingCount;
      fed = this.food >= need;
      this.food = Math.max(0, this.food - (fed ? need : this.food));
      if (!fed && this.tick % 6 === 0)
        this.log('🍙 เสบียงหมด — ยมทูตที่กำลังทำงานอยู่ช้าลง (ยังไม่หยุดงาน)', 'bad');
    }
    this.fed = fed; this.workingCrew = workingCrew;
    const foodMul = workingCount === 0 ? 1 : (fed ? BAL.foodFullMul : BAL.foodHungryMul);

    // ---------- ความหิวรายคน (ข้อ D ชุด 13 คุณเป้ 26 ก.ย. 2569) ----------
    // นี่คือแถบใหม่ แยกจากกองเสบียงกลางด้านบน (this.food/fed/foodMul ไม่ถูกแตะ ยังคุมความเร็วทั้งทีมเหมือนเดิม)
    // c.hunger ของแต่ละคนลดลงเรื่อย ๆ ระหว่างทำงาน — ป้อนข้าวปั้น (feedCrew) แล้วขึ้นทันที โดยหักเสบียง
    // จากกองกลางเดียวกัน (ถ้าป้อนบ่อยจนกองกลางหมดเร็วขึ้น ระบบอัตโนมัติด้านบนก็จะเจอ "หิว" ไวขึ้นด้วย
    // ตั้งใจให้สองระบบเชื่อมกันผ่านทรัพยากรก้อนเดียว ไม่ใช่ของฟรีแยกขาด)
    // ถ้าใครหิวจนหมดแถบ (0) โดนบทลงโทษเพิ่มอีกชั้นหนึ่งเฉพาะตัวเขา (hungerMul) ต่างหากจาก foodMul ของทีม
    for (const k of workingCrew) {
      const c = this.crewOf(k);
      if (c) c.hunger = Math.max(0, (c.hunger ?? 100) - BAL.hungerDrain);
    }
    foremanHungerBeat(this, workingCrew.has('dam'));   // QUEST-DAM-B (owner 15 Nov): Dam hungers while he does the foreman's work, like a worker

    // สถานีทำงาน
    let hasSala = false;
    for (const st of this.stations) {
      if (st.def.k === 'sala' && !st.build && !st.repair && st.fire < MOB.burnMax) hasSala = true;
      if (st.build || st.repair || !st.slots.length) continue;
      if (st.fire >= MOB.burnMax) continue;       // ไหม้จนใช้การไม่ได้ ทัณฑ์หยุดหมด
      const c = this.crewOf(st.crewK);
      if (!actorStanding(c)) continue;
      if (!c.self && c.escort) continue;       // ผู้คุมออกไปรับดวงใหม่ งานในสถานีรอเขากลับมาก่อน
      // ยังอยู่ระหว่างเดินทางไปสถานี — ไม่เริ่มลงทัณฑ์ก่อนถึงจริง
      const activeSlots = st.slots.filter(slot => !slot.pendingUntil || Date.now() >= slot.pendingUntil);
      if (!activeSlots.length) continue;
      // คุมหลายดวงพร้อมกัน = แต่ละดวงเดินช้าลง ไม่ใช่ได้ฟรี
      const share = 1 / (0.55 + 0.45 * activeSlots.length);
      // สถานีที่ท่านคุมเอง เดินช้ากว่ามาก และเดินเฉพาะตอนท่านยืนอยู่ตรงนั้นจริง ๆ
      // (จะให้เร็วเท่ายมทูตไม่ได้ ไม่งั้นไม่มีเหตุผลจะจ้างใครเลย) — ไม่กินเสบียง ไม่มีผลอิ่ม/หิว
      if (c.self) {
        const d = Math.hypot((st.def.sx ?? st.def.x) - this.player.x, (st.def.sy ?? st.def.y) - this.player.y);
        if (d > 140) {
          if (this.tick % 10 === 0) this.log(`${st.def.name} หยุดรอ — ท่านคุมเองแต่ไม่ได้ยืนอยู่ตรงนั้น`, 'bad');
          continue;
        }
        for (const slot of [...activeSlots]) {
          if(st.def.heaven)slot.progress += st.def.pow * 0.7 * share * (1 + (st.speedLv || 0) * .12);
          if (slot.progress >= slot.need) this.finish(st, slot);
        }
        continue;
      }
      const mf = 0.55 + 0.45 * (c.morale / 100);
      // ข้อ D ชุด 13 — หมดแถบหิวส่วนตัว (0) โดนช้าเพิ่มอีกชั้น เฉพาะคนนั้น แยกจาก foodMul ของทั้งทีม
      const hungerMul = (c.hunger ?? 100) > 0 ? 1 : BAL.hungerPenalty;
      for (const slot of [...activeSlots]) {
        if(slot.resistanceTicks>0){slot.resistanceTicks--;continue;}
        const work=slot.work,sameKeeper=work?.keeperId===(c.id||c.k);
        const assisted=workerSupervisionMultiplier(this,st),crowd=!!(sameKeeper&&work.crowdSupport&&activeSlots.length>1&&assisted>1);
        if(crowd)work.assistedTicks++;
        const roleSpeed=sameKeeper?work.speedMultiplier:1;
        // Dam coordinates the same exclusive, physically arrived workers; no second passive workforce.
        const crowdMul=crowd?1.25:1;
        if(st.def.heaven)slot.progress += (c.raeng * 0.55 + st.def.pow * 0.9) * mf * share * (1 + (st.speedLv || 0) * .12) * foodMul * hungerMul * assisted * roleSpeed * crowdMul;
        if (slot.progress >= slot.need) this.finish(st, slot);
      }
      c.morale = Math.max(0, c.morale - BAL.moraleDrain * this.orderTier().morale);
      if (!c.morale) this.downActor(c);
    }

    // บารมีฟื้นเองช้า ๆ ตอนไม่ได้อยู่ในฉากต่อสู้ — ฟื้นได้ถึงเพดานที่ตั้งไว้เท่านั้น
    // (ไม่ได้ให้เต็มฟรี ยังต้องพึ่งห้าดาว/หีบยา/ศาลาน้ำชาถ้าจะเอาเต็ม)
    if (!this.battle && this.hp > 0) {
      const cap = this.hpMax * BAL.hpRegenCap;
      if (this.hp < cap) this.hp = Math.min(cap, this.hp + BAL.hpRegen);
    }

    // พักฟื้นกำลังใจ
    const tea = this.stations.some(s => s.def.k === 'tea' && !s.build);
    for (const c of this.crew) {
      if (!actorStanding(c)) continue;
      if (!c.at) c.morale = Math.min(100, c.morale + (tea ? BAL.moraleRest * 1.0 + BAL.moraleRestTea * 0.5 : BAL.moraleRest));
    }

    if (this.guardActive() && !this.mobs.length)
      this.guard.morale = Math.min(100, this.guard.morale + (tea ? BAL.moraleRest + BAL.moraleRestTea * .5 : BAL.moraleRest));

    // เปรตกัดกินระเบียบไปเรื่อย ๆ ถ้าไม่ไปปราบ
    if (this.mobs.length) {
      if (!this.courtClosed) this.order = clamp(this.order - MOB.drain * this.mobs.length, 0, 100);
      // ชุด 27D — เลิกหย่อนลูกไฟบนแผนที่ตอน MP หมดแล้ว: ฟาดปกติไม่กิน MP จึงไม่มีทางติดตาย
      // และ MP ฟื้นได้จากนั่งพักศาลาน้ำชา / หอส่องกรรม / น้ำชา / เลื่อนขั้น
    }

    // ชุด 27D คุณเป้ 1 ต.ค. 2569 — เลิกวางของบนแผนที่ให้เดินเก็บ (ทั้งสุ่มเป็นระยะและจากสถานี) "เยอะไป"
    // ได้ของตอนปราบเปรต/ชนะศัตรูแทน ดู winLoot()

    // กรรมของท่านเองที่สูงเกินไป กัดระเบียบของโซนไปด้วย
    const kt = this.karmaTier();
    if (!this.courtClosed && kt.drain) this.order = clamp(this.order - kt.drain, 0, 100);

    // ระเบียบ
    const over = Math.max(0, this.queue.length - this.queueCap());
    if (!this.courtClosed) {
      if (over > 0) this.order = clamp(this.order - BAL.orderDrainPerOver * over, 0, 100);
      else if (hasSala) {
        const nira = this.crew.find(c => c.k === 'nira');
        if (nira && !this.niraRest && !(nira.recoverUntil > Date.now()) && nira.morale > 0)
          this.order = clamp(this.order + BAL.orderGainSala * this.allyStats(nira).orderRegenMultiplier, 0, 100);
      }
    }

    // ตะราง: ส่วนที่ขังไว้ต้องเลี้ยงข้าวทุกวาระ — ไม่งั้นมันจะเป็นของฟรีที่ไม่มีข้อเสีย
    if (this.held.length && !this.courtClosed) {
      this.coin -= TARANG.feed * this.held.length;
      this.held.forEach(x => x.waited++);
      if (this.tick % 20 === 0)
        this.log(`🔒 ตะรางขังอยู่ ${this.held.length} ดวง — ค่าข้าว ${(TARANG.feed * this.held.length).toFixed(1)} เบี้ยต่อวาระ`);
    }

    // หอส่องกรรม: เติมพลังให้เองเป็นระยะ จะได้ไม่มีวันตันเพราะของหมด
    // ข้อ A คุณเป้ 24 ก.ย. 2569 — mirror/hypno/roar มีทางได้ของของตัวเองแล้ว (แผนที่+กานต์ / ซื้อจากบุญ / คูลดาวน์เวลาจริง)
    // เหลือแค่ ice ที่ยังพึ่งการเติมอัตโนมัติแบบเดิมนี้อยู่ — ไม่งั้น mirror จะกลายเป็นเติมไม่จำกัดฟรีซ้ำซ้อนกับ
    // ทางที่ตั้งใจไว้ใหม่ (ข้อ 2 ในใบงาน "ให้รับได้เป็นระยะ ไม่ใช่รับไม่จำกัด" หมายถึงสองทางที่ระบุเท่านั้น)
    if (this.has('krajok') && this.tick % KRAJOK.every === 0) {
      if (this.mp < this.mpMax) {
        this.mp = Math.min(this.mpMax, this.mp + 5);
        this.log(`🔮 หอส่องกรรมเติม${t('battle.mp')}ให้ 5`, 'good');
      }
    }

    // ค่าแรง — ข้อ A4 คุณเป้ 24 ก.ย. 2569 (ชุดที่ 8): ยมทูตกินเสบียงเป็นค่าจ้างแทนแล้ว ไม่หักเบี้ยกรรมรายวาระอีก
    // เหลือแค่ยักษ์ทวารบาลที่ยังจ่ายเป็นเบี้ยทุกงวดเหมือนเดิม (ไม่ได้คุมสถานี/ออกรับดวง จึงไม่เข้าเงื่อนไข "กำลังทำงาน" ที่กินเสบียง)
    if (!this.courtClosed && --this.nextPay <= 0) {
      if (this.guard) {
        this.coin -= GUARD.pay;
        this.log(`💸 จ่ายค่าแรง${guardName(this.zone)} — ${GUARD.pay} เบี้ยกรรม`);
      }
      this.nextPay = BAL.payEvery;
    }

    // เหตุการณ์
    if (!this.courtClosed && --this.nextEvent <= 0) {
      const ev = pick(EVENTS);
      this.log(`【${ev.title}】${ev.text}`, 'event');
      ev.apply(this);
      this.updateActorRecovery();
      this.pendingEvent = ev;
      this.nextEvent = BAL.eventEvery;
    }

    // พ่อตรวจ
    if (!this.courtClosed && --this.nextKpi <= 0) { this.kpi(); this.nextKpi = BAL.kpiEvery; }

    this.checkEnd();
    this.onChange();
  },

  kpi() {
    const avg = this.casesDone ? Math.round(this.scoreSum / this.casesDone) : 0;
    const pass = this.order >= 55 && avg >= 62;
    if (pass) {
      this.kpiPassed++;
      this.coin += 150;
      this.log(`📜 ตรวจการรอบที่ ${this.kpiPassed} — ผ่าน (ระเบียบ ${Math.round(this.order)} · คะแนนเฉลี่ย ${avg}) +150 เบี้ย`, 'good');
    } else {
      this.order = clamp(this.order - 10, 0, 100);
      this.log(`📜 ตรวจการ — ไม่ผ่าน (ระเบียบ ${Math.round(this.order)} · คะแนนเฉลี่ย ${avg}) ระเบียบถูกหัก 10`, 'bad');
    }
    this.pendingKpi = { pass, avg };
  },

  checkEnd() {
    if (bossJusticeActive(this)) return;
    // ---- ระเบียบหมด: ตักเตือนก่อนสามครั้ง ----
    // เดิมแตะศูนย์ปุ๊บจบเกมปั๊บ ผู้เล่นใหม่ไม่ทันรู้ด้วยซ้ำว่าตัวเองพลาดตรงไหน
    if (this.order <= 0 && !this.over && !this.battle
        && this.orderWarns < ORDER_WARN.times && this.tick >= (this.orderWarnAt || 0)) {
      this.orderWarns = (this.orderWarns || 0) + 1;
      this.orderWarnAt = this.tick + ORDER_WARN.gap;
      this.order = ORDER_WARN.restore;                 // ยกให้ตั้งหลักใหม่
      // ข้อ G คุณเป้เจอ 25 ก.ย. 2569 — ผู้ตักเตือนเป็นผู้ตรวจการของโซนนั้น ไม่ใช่ "พญายม" ของโซน 1 เสมอไป
      this.pendingOrderWarn = { n: this.orderWarns, of: ORDER_WARN.times,
                                text: fmtAuthority(ORDER_WARN.lines[this.orderWarns - 1] || ORDER_WARN.lines[0], this.zone) };
      this.log(fmtAuthority(`⚠️ พญายมตักเตือนเรื่องคิวล้น (${this.orderWarns}/${ORDER_WARN.times}) — ระเบียบถูกยกให้ตั้งหลักใหม่`, this.zone), 'boss');
      this.onChange();
      return;
    }

    // กรรมเต็ม บารมีหมด หรือระเบียบพังหลังคำเตือนครบ ไม่บังคับเริ่มโซนใหม่แล้ว
    // พ่อลงมาปราบและส่งไปกระทะทองแดง จากนั้นยกค่าขั้นต่ำให้กลับมาตั้งหลักได้
    const punish = this.karma >= 100 ? 'karma'
                 : this.hp <= 0 ? 'hp'
                 : (this.order <= 0 && this.orderWarns >= ORDER_WARN.times) ? 'order' : null;
    if (punish && !this.over && !this.battle && !this.pendingDadPunish) {
      this.dadFight = punish;
      this.startDadFight();
      return;
    }

    if (this.coin <= -300) this.over = {
      k: 'coin', title: 'นรกล้มละลาย',
      text: 'ยมทูตไม่ได้ค่าแรงสามวาระติด ทุกคนวางเครื่องมือแล้วเดินออกไปพร้อมกัน',
    };
    // The ending is awarded by the Zone 4 boss gauntlet, not by a KPI tick.
  },

  /** ลูกไฟจากพญายม — โดนห้าครั้งบารมีหมด */
  fireball(why) {
    this.hits++;
    this.hp -= this.hpMax / 5;
    this.fxHits.push({ t: Date.now(), x: this.player.x, y: this.player.y });
    this.log(`🔥 ลูกไฟจากบัลลังก์ — ${why} · บารมีเหลือ ${Math.max(0, Math.round(this.hp))} (โดนแล้ว ${this.hits}/5)`, 'bad');
    this.checkEnd();
  },

  gainExp(amount, source = 'ต่อสู้') {
    if (!Number.isFinite(amount) || amount <= 0) return;
    this.exp += Math.round(amount);
    this.log(`✨ ได้ EXP ${Math.round(amount)} จาก${source}`, 'good');
    while (LEVELS[this.level]?.exp != null && this.exp >= LEVELS[this.level].exp) this.checkLevel();
  },

  checkLevel() {
    const nx = LEVELS[this.level];              // เลเวลถัดไป (index = level เพราะ level เริ่มที่ 1)
    if (!nx || this.exp < nx.exp) return;
    const previouslyLocked = this.lockedZoneOneBuilds();
    this.level++;
    // ของที่ได้ต้องจับต้องได้ทุกขั้น — พลังที่เพิ่งปลดล็อกต้องมีกระสุนติดมือทันที
    // ไม่งั้นผู้เล่นเห็นแค่ชื่อขั้นเปลี่ยน แล้วก็ยังกดอะไรใหม่ไม่ได้อยู่ดี
    if (this.level >= 2) this.powers.forEach(p => { p.max++; });
    if (this.level >= 3) this.coin += 300;
    if (this.level >= 4) this.coin += 500;
    // ข้อ L คุณเป้เจอ 25 ก.ย. 2569 — บารมีสูงสุดเพิ่มทีละน้อยทุกขั้น (อ่านจาก LEVELS.hpMax ตรง ๆ
    // ไม่ใช่ค่าคงที่ 120 เฉพาะขั้น 4 อีกต่อไป) เต็มให้ทันทีเหมือนพฤติกรรมเดิม
    if (nx.hpMax) { this.hpMax = nx.hpMax + 5*strengthRank(this); this.hp = this.hpMax; }
    if (nx.mpMax) { this.mpMax = nx.mpMax + 3*drillRank(this,'sawan'); this.mp = this.mpMax; }
    this.powers.forEach(p => { if (p.lv <= this.level) p.ammo = Math.max(p.ammo, p.lv === this.level ? p.max : 1); });
    if (this.level >= 5) this.powers.forEach(p => { p.ammo = p.max; });
    // Dale ตรวจชุด 11 พบ 25 ก.ย. 2569 — ของ 'ice' อาจสุ่มตกและถูกเก็บตั้งแต่ก่อนเลเวลปลดล็อกคัมภีร์น้ำแข็ง
    // (dropItem ไม่เช็คเลเวล) ตอนนั้น collectItem เก็บมันไว้เฉยๆ ใน inventory.ice เพราะ powerLocked
    // ถ้าไม่รีโหลดหน้าเว็บ (restore() migrate ให้ตอนโหลดเท่านั้น) ของชิ้นนี้จะค้างกดใช้ไม่ได้ไปตลอด
    // เพราะ useBag บล็อก 'ice'/'fire' แบบไม่มีเงื่อนไขแล้ว (ดู useBag ข้อ H) — กวาดล้างของค้างทันทีที่
    // เลเวลอัพปลดล็อกพลังนั้น ไม่ต้องรอ reload
    this.migrateBagCombatItems();
    this.log(`🎖️ เลื่อนขั้นเป็น "${nx.name}" — ${nx.bonus}`, 'good');
    this.queueBuildOpenNotices(previouslyLocked);
    this.pendingLevel = nx;
    // การเดินทางปลดด้วยบอสประจำสาขา เลเวลใช้เพิ่มค่าพลังเท่านั้น
  },

  /** พลังนี้ปลดล็อกแล้วหรือยัง — ใช้ที่เดียวทั้งเกม (เดิมเช็คจำนวนคดีกระจายอยู่สี่จุด) */
  powerLocked(p) {
    const storyLock=storyPowerLocked(this,p);
    return storyLock ?? (!p || this.level < (p.lv || 1));
  },
  /** เรียกยมทูตมาช่วยในฉากต่อสู้ได้หรือยัง */
  canCallCrew() { return this.level >= CREW_HELP_LV; },

  // ---------- โลกที่เดินได้ ----------
  /** เดินตัวละครทุกตัว เก็บของ ชนเปรต — เดินตามเวลาจริง ไม่ผูกกับวาระ */
  stepWorld(dt) {
    if(this.mapTravel)return;
    if(bossJusticeActive(this)){advanceBossJustice(this,dt);return;}
    this.updateActorRecovery();
    if (this.paused || this.over) return;
    advanceMerchant(this,dt);
    refreshSignalClose(this);
    this.syncBlocks();                 // อาคารที่สร้างเสร็จ/ถูกเผาพัง กันทางเดินให้ตรงเสมอ
    // เดินได้เฉพาะพื้นที่เหยียบได้ — ลาวากับแม่น้ำวิญญาณกันไว้ที่ src/walk.js
    const P = this.player;
    // เซฟเก่า (หรือฉากที่วาดใหม่) อาจทำให้ยืนค้างกลางลาวา — ดันขึ้นฝั่งให้เอง
    if (!canWalk(P.x, P.y)) {
      const p = nearestWalk(P.x, P.y);
      if (p) { P.x = p[0]; P.y = p[1]; P.tx = null; P.path = null; }
    }
    // ชุด 27D รอบ 2 — พญายมมานั่งเก้าอี้ (ui.js ตั้ง g.bossUntil ตอนแสดงคำตัดสิน) ถ้ายมบาทยืนทับเขาอยู่
    // ให้ถอยไปยืนข้างแท่นฝั่งขวา (พ้นแถวคิวที่ 880,440) ครั้งเดียวต่อการปรากฏ — ผู้เล่นเดินกลับมาเองได้ ไม่ฉุดซ้ำ
    if (this.bossUntil && this.bossUntil !== this.bossDodged && performance.now() < this.bossUntil) {
      this.bossDodged = this.bossUntil;
      const T = SPOTS.throne;
      if (Math.hypot(P.x - T.x, (P.y - T.y) * 1.6) < 90) {
        const exits=[[T.x-100,T.y+65],[T.x+116,T.y+80],[T.x,T.y+120]];
        for(const [x,y] of exits){const target=nearestWalk(x,y);if(target&&Math.hypot(target[0]-T.x,(target[1]-T.y)*1.6)>=100&&this.walkTo(...target))break;}
      }
    }
    // 30D — จุดเท้าของตัวละครที่ยืนนิ่ง: ยมบาทเดินทับไม่ได้ (walk.js วงรอบตัว ใช้กับยมบาทอย่างเดียว)
    setNpcDiscs([...standPoints(this),...workerDiscs(this)]);
    // เดินตามเส้นทางที่ findPath วางไว้ — อ้อมลาวาเองได้ ไม่ไปยืนจ่อกำแพงแล้วค้าง
    // Use the same elapsed time and speed, including the remainder after a waypoint.
    // A blocked step may replan once, never spin against a newly occupied tile.
    if (!P.path?.length) P.tx = null;
    const speed = 0.125;
    let remaining = speed * dt;
    while (P.path?.length && remaining > 0) {
      const w = P.path[0];
      const dx = w[0] - P.x, dy = w[1] - P.y, d = Math.hypot(dx, dy);
      // M2: cut the corner only when the next leg is clear from where the hero stands. Skipping a waypoint 5px early
      // beside a wall notch aims the hero straight into it (cyberhell/tea and west/krata from the zone gate got stuck).
      const cutCorner = d < 5 && !(P.path.length > 1 && d > 0.6 && !clearLine([P.x, P.y], P.path[1]));
      if (cutCorner) {
        P.path.shift();
        if (!P.path.length) { P.path = null; P.tx = null; }
      } else {
        const step = Math.min(remaining, speed * WALK_SLICE_MS, d);
        P.face = dx < 0 ? -1 : 1;
        if (!stepTo(P, dx / d * step, dy / d * step, true)) {
          // ติดเพราะมีตัวละครเดินมายืนขวาง (พื้นยังเดินได้) → วางเส้นทางอ้อมใหม่ แล้วค่อยยอมแพ้ถ้ายังไม่มีทาง
          const now = performance.now();
          const retry = P.tx != null && now >= (P.replanAt || 0);
          P.replanAt = now + 250;
          const again = retry ? findPath(P.x, P.y, P.tx, P.ty, true) : null;
          if (again?.length) P.path = again; else { P.path = null; P.tx = null; }
          break;
        }
        remaining -= step;
      }
    }
    P.x = clamp(P.x, 40, SCENE.w - 40);
    P.y = clamp(P.y, 60, SCENE.h - 40);
    if (this.finalEventOnMap()) {
      this.advanceFinalArrival(dt);
      // Keep Nira accessible while management and raider activity are paused.
      const nira = this.crewOf('nira');
      if (nira && nira.x == null) { nira.x = nira.hx; nira.y = nira.hy; }
      return;
    }

    if (zoneSeized(this)) {   // T8c (Rae R2 D 7): the reapers of a seized zone are controlled and stand still at their posts - nothing runs here until the lord of the zone is freed (Yama and Nira can still walk)
      for (const c of this.crew) if (c.x == null) { c.x = c.hx; c.y = c.hy; }
      return;
    }
    prepareCooks(this);stepCanteen(this,dt);
    this.restoreBuilders();
    advanceWorkers(this,dt);
    this.advanceWestDeva(dt);

    // ยืนตรงนี้แล้วยังเห็นตัวไหม — จุดที่ "ลึกกว่าฐานอาคาร" คือจุดที่อาคารวาดทับทั้งตัว
    // เจ้าของทักซ้ำ 12 ก.ย. 2569 ว่ายมทูตถูกฉากทับ ครึ่งแรกแก้ที่ลำดับการวาด (art.depthOf)
    // ครึ่งหลังคือตรงนี้: ห้ามส่งยมทูตไปยืนในจุดที่ยังไงก็มองไม่เห็นตัว
    const seen = (x, y) => !this.stations.some(st => !st.build && hiddenAt(st.def, x, y));

    // ยมทูตเดินเตร็ดเตร่รอบจุดประจำ แล้วพูดตามนิสัยเป็นระยะ
    for (const c of this.crew) {
      if (!actorStanding(c)) continue;
      if(c.mealSeq)continue;                              // T3/12: handed a rice ball - he stops, takes it, eats it (stepCanteen runs the clock)
      if(advanceCanteenDiner(this,c,dt))continue;
      const building = c.buildK ? STATIONS.find(d => d.k === c.buildK) : null;
      if (c.k === 'nira' && this.niraRest) { this.settleNiraAtTea(); continue; }
      const post = building || (c.at ? STATIONS.find(d => d.k === c.at) : ['dam','plerng'].includes(c.k)?STATIONS.find(d=>d.k===CREW_HOME_STATION[c.k]):null);   // T3/1 (G6): idle Dam waits at the canteen (was the thorn grove), Plerng at the kettle hall
      let hx = post ? post.x : c.hx, hy = post ? post.y : c.hy;
      // จุดประจำบางจุดวางไว้ตั้งแต่ก่อนที่ตัวอาคารจะกันทางเดิน — ตกอยู่ใต้ชายคาพอดี
      // ปล่อยไว้ยมทูตจะยืนจมอยู่ในอาคาร มองไม่เห็นทั้งเกม (เจ้าของเจอ 10 ก.ย. 2569)
      if (!canWalk(hx, hy) || !seen(hx, hy)) {
        const o = nearestWalk(hx, hy, seen);
        if (o) { hx = o[0]; hy = o[1]; }
      }
      if (c.x == null) { c.x = c.hx ?? hx; c.y = c.hy ?? hy; c.face = 1; }

      if (!canWalk(c.x, c.y)) {                 // โดนอาคารที่เพิ่งสร้างทับอยู่ → ดันออกมา
        const o = nearestWalk(c.x, c.y, seen);
        if (o) { c.x = o[0]; c.y = o[1]; c.path = null; }
      }

      // ตอนรับตัว scene.js เป็นผู้วาดตำแหน่งยมทูตกับวิญญาณจาก timeline เดียวกัน
      // ห้ามระบบเดินเล่นขยับตัวจริงซ้อนอยู่ข้างใต้; ถึงสถานีแล้วค่อยคืนให้ระบบปกติ
      if (c.escort) {
        if (this.afterlifeWalks.some(w => w.escort?.k === c.k && w.soul.id === c.escort)) continue;   // 29C: กำลังนำวิญญาณไปตะราง — ตำแหน่งขยับใน advanceAfterlife
        const escort = this.transits.find(v => v.id === c.escort && v.crew === c.k);
        if (escort && (westSpiritsFrozen(this) || Date.now() < escort.arriveAt)) continue;
        c.escort = null;
        c.x = hx; c.y = hy; c.path = null; c.wait = 500;
      }

      // FOREMAN: Dam's own work (field jobs before workers exist / standing at the kitchen after) replaces the ordinary roaming; building and escorting stay with the code below
      if (c.k === 'dam' && advanceForeman(this, c, dt)) continue;

      const job = building && this.stations.find(st => st.def.k === building.k);
      const arriving = job && (job.buildWait || job.repairWait);
      // Count active walking time only; pause/hidden-tab gaps must not trigger a jump.
      // A disconnected path (or a changing building footprint) must not strand a job.
      if (arriving) {
        job.arrivalElapsed = (job.arrivalElapsed || 0) + Math.max(0, Math.min(dt, 120));
        if (job.arrivalElapsed >= 30000 && canWalk(hx, hy)) {
          c.x = hx; c.y = hy; c.path = null;
        }
      }

      // ช่างต้องเดินมาถึงพื้นที่ก่อน เวลา BUILD_TIME จึงเริ่มนับจริง
      if (building && Math.hypot(hx - c.x, hy - c.y) < 42) {
        const st = this.stations.find(x => x.def.k === building.k);
        if(st?.workerWork?.kind === 'repair'){
          if(!st.workerWork.ready&&!zoneWorkers(this).length)st.workerWork.remaining=Math.max(0,st.workerWork.remaining-Math.min(dt,120));
          if(st.workerWork.remaining<=0)st.workerWork.ready=true;
        } else if (st?.buildWait) {
          st.buildWait = false; st.build = Date.now() + (st.workerWork?.remaining ?? BUILD_TIME);
          st.workerWork = null;
          c.wait = 900;
          // ข้อ G คุณเป้เจอ 25 ก.ย. 2569 — "ทัณฑ์" ตรงนี้คือชื่อตัวละคร ไม่ใช่คำว่า "การลงทัณฑ์"
          // ต้องใช้ c.name (ผ่าน crewName() ให้ชื่อตามโซนอยู่แล้ว) ไม่ใช่พิมพ์ "ทัณฑ์" ตรง ๆ
          this.log(`🔨 ${c.name}มาถึง${building.name}แล้ว — เริ่มลงมือก่อสร้าง`, 'act');
        } else if (st?.repairWait) {
          st.repairWait = false; st.repair = Date.now() + REPAIR_TIME;
          c.wait = 900;
          this.log(`🔧 ${c.name}มาถึง${building.name}แล้ว — เริ่มซ่อม`, 'act');
        }
      }
      if (building && this.stations.some(st => st.def.k === building.k &&
          (st.build && !st.buildWait || st.repair && !st.repairWait))) {
        c.x = hx; c.y = hy; c.path = null;
        continue;
      }

      // Pending jobs approach the same walkable/visible point used by arrival.
      // Do not roam in the 42–73.6 unit gap, or follow an obsolete roaming path.
      if (arriving || c.cook) {
        if (!c.workTarget || c.workTarget[0] !== hx || c.workTarget[1] !== hy) {
          c.workTarget = [hx, hy]; c.path = null; c.wait = 0;
        }
        if (!c.path?.length) {
          c.wait = Math.max(0, (c.wait || 0) - Math.min(dt, 120));
          if (!c.wait) { c.path = findPath(c.x, c.y, hx, hy); c.wait = 200; }
        }
        const w = c.path?.[0];
        if (w) {
          const dx = w[0] - c.x, dy = w[1] - c.y, d = Math.hypot(dx, dy);
          if (d < 5) { c.x = w[0]; c.y = w[1]; c.path.shift(); }
          else {
            const sp = Math.min(0.11 * Math.min(dt, 120), d);
            if (!stepTo(c, dx / d * sp, dy / d * sp)) c.path = null;
            if (Math.abs(dx) > 1) c.face = dx < 0 ? -1 : 1;
          }
        }
        continue;
      }

      if (this.chatHold === c.k) continue;   // TF1 (O2): spoken to on the map - he stands and faces Yama (duties above are never held)

      // เดินตามเส้นทางเหมือนตัวเรา — เดิมเดินตรงเข้าหาจุดหมาย พอมีลาวาขวางก็ค้างอยู่ขอบไฟ
      // (เห็นชัดตอนสั่งไปประจำสถานีที่อยู่คนละฝั่งแผนที่ — ยืนนิ่งกันเป็นกอง)
      const onDuty = !!post;
      const roam = onDuty ? 46 : (c.roam ?? 140);       // ว่างงานเดินเล่นกว้าง · เข้าเวรอยู่ติดที่
      const far = Math.hypot(hx - c.x, hy - c.y) > roam * 1.6;
      const sp = (far ? 0.11 : 0.05) * dt;              // กลับเข้าที่เร็วกว่าเดินเล่น

      if (c.path && c.path.length) {
        const w = c.path[0];
        const dx = w[0] - c.x, dy = w[1] - c.y, d = Math.hypot(dx, dy);
        if (d < 5) c.path.shift();
        else {
          // K1d: never step past the waypoint. A 13-unit step over a 5..13-unit hop used to overshoot and
          // bounce forever (found on the painted map where waypoints are 8 units apart near stairs).
          const hop = Math.min(sp, d);
          if (!stepTo(c, dx / d * hop, dy / d * hop)) c.path = null;
          if (Math.abs(dx) > 1) c.face = dx < 0 ? -1 : 1;
        }
      } else if (c.wait > 0) {
        c.wait -= dt;
      } else {
        // อยู่ไกลบ้าน = กลับเข้าที่ก่อน · อยู่แถวบ้านแล้ว = เดินเล่นรอบ ๆ
        let tx = far ? hx : hx + (Math.random() - 0.5) * roam * 2;
        let ty = far ? hy : hy + (Math.random() - 0.5) * roam;
        // L1: a crew member with a Zone 1 stage (Nira on the dais) never strolls outside that rectangle
        const stage = isTownZone(this.zone) ? TOWN_CREW_STAGE[c.k] : null;
        if (stage && !onDuty) { tx = clamp(tx, stage[0], stage[2]); ty = clamp(ty, stage[1], stage[3]); }
        // จุดหมายต้องเป็นจุดที่ "เห็นตัว" ด้วย ไม่ใช่แค่เดินได้ — ไม่งั้นเดินเล่นไปหลังอาคารแล้วหายไปเฉย ๆ
        let ok = canWalk(tx, ty) && seen(tx, ty) ? [tx, ty] : nearestWalk(tx, ty, seen);
        // G6: snapping a pick that is off the floor to the nearest floor can push it past the home radius (Taan 194, Kan 181).
        // The reaper then counts as "returning" and his room stands empty. Stay where he is and pick again after the pause.
        if (ok && !far && Math.hypot(ok[0] - hx, ok[1] - hy) > HOME_RADIUS) ok = null;
        if (ok) {
          c.path = findPath(c.x, c.y, ok[0], ok[1]);
          // เซฟเก่าอาจจำตัวไว้ในช่องเปิดเล็กใต้ฐานอาคาร: canWalk=true แต่ช่องนั้น
          // ไม่ได้เชื่อมกับแผนที่หลัก จึงหาเส้นทางไม่ได้และยืนนิ่งตลอดไป
          // ถ้ากำลังพยายามกลับจุดประจำแล้วยังออกไม่ได้ ให้ย้ายไปยังพื้นโล่งใกล้บ้านใหม่ทันที
          if (far && !c.path) {
            const rescue = nearestWalk(hx, hy, seen);
            if (rescue) { c.x = rescue[0]; c.y = rescue[1]; c.path = null; }
          }
        }
        c.wait = far ? 200 : 700 + Math.random() * 2600;
      }
      if (!c.sayUntil || Date.now() > c.sayUntil + 9000) {
        if (Math.random() < 0.0006 * dt) {
          c.say = pick(c.says); c.sayUntil = Date.now() + 4200;
        }
      }
    }

    // ของบนแผนที่ด้านนอก — ของที่มาจากสถานีเก็บในฉากภายในของสถานีนั้น
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      if (it.from) continue;
      if (Math.hypot(it.x - P.x, it.y - P.y) > 42) continue;
      this.collectItem(i);
    }

    // ---- นั่งร้านถอดออกเมื่อครบเวลา ----
    for (const st of this.stations) {
      if (!st.build) continue;
      if (!st.workerWork?.ready && (st.buildWait || Date.now() < st.build)) continue;
      st.buildWait = false;
      st.build = 0; st.workerWork = null;
      clearFinishedBuildJobs(this);
      const builder = this.crew.find(c => c.buildK === st.def.k);
      if (builder) { builder.buildK = null; builder.wait = 0; builder.path = builder.workTarget = null; }
      const extra = st.buildExtra ?? (this.buildExtra && this.buildExtra.k === st.def.k ? this.buildExtra.text : '');
      this.log(`🏗️ สร้าง${st.def.name}เสร็จแล้ว${extra}`, 'good');
      this.syncBlocks(true);          // นั่งร้านหายแล้ว ตัวอาคารกันทางเดินทันทีในเฟรมเดียวกัน
      this.onChange();
    }

    for (const st of this.stations) {
      // FB13-BD2 (owner 27 Dec): a repair the workers have finished is done at once - Taan no longer has to come and accept it.
      // A save that was waiting for that check carries workerWork.ready and finishes here on the first tick.
      const helpersDone = st.workerWork?.kind === 'repair' && st.workerWork.ready;
      if (!st.repair || !helpersDone && (st.repairWait || Date.now() < st.repair)) continue;
      st.repair = 0; st.repairWait = false; st.fire = 0;st.workerWork=null;
      clearFinishedBuildJobs(this);
      const builder = this.crew.find(c => c.buildK === st.def.k);
      if (builder) { builder.buildK = null; builder.wait = 0; builder.path = builder.workTarget = null; }
      this.log(`🔧 ซ่อม${st.def.name}เสร็จแล้ว`, 'good');
      this.onChange();
    }

    // ---- เปรตเดินไปเผาอาคาร (9 ก.ย. 2569) ----
    // เดิมมันเดินสุ่มไปมาเฉย ๆ แล้วเกมตัดเข้าฉากต่อสู้ให้ทันทีที่โผล่
    // ตอนนี้มันมีเป้าหมายจริง: อาคารที่ใกล้ที่สุด ปล่อยไว้ก็ไหม้จนพัง
    // 29C: event ชายแดนบุกไม่มีตัวปีศาจเดินบนแผนที่แล้ว (ปีศาจรออยู่ที่ชายแดน) · ของที่ค้างมากับเซฟเก่าเก็บทิ้ง
    this.mobs = this.mobs.filter(m => !m.eventKey || (this.zoneEventStatus(m.eventKey) === 'pending' && !Object.values(SIGNAL_KEYS).includes(m.eventKey) && !isFrontierBreachEvent(this.zone, m.eventKey)));
    for (const [tag, closed] of Object.entries(this.eventMapClosed)) {
      if (!closed) continue;
      const [zone, key] = tag.split(':');
      if (key === 'cyberFinal' || Object.values(SIGNAL_KEYS).includes(key) || isFrontierBreachEvent(zone, key)) continue;
      if (zone === this.zone && (key === 'prisonBreak' || key === 'frontierBreach' ||
          (ZONE_EVENTS[zone] || []).some(ev => ev.k === key &&
            (ev.mode === 'waves' || /prison/i.test(ev.k)))))
        this.ensureEventRaider(key);
    }
    const burnable = this.stations.filter(st => st.fire < MOB.burnMax && !st.repair);
    // ระยะจาก "ขอบอาคาร" ไม่ใช่จุดกึ่งกลาง — หลังใหญ่ ๆ อย่างหอทะเบียนกรรม
    // ยืนติดกำแพงแล้วยังห่างจุดกึ่งกลางเป็นร้อยพิกเซล มันจะยืนเฉย ๆ ไม่เผาสักที
    const nearBuilding = (st, x, y) => {
      const r = footOf(st.def);
      if (!r) return Math.hypot((st.def.bx ?? st.def.x) - x, (st.def.by ?? st.def.y) - y) <= MOB.burnReach;
      const dx = Math.max(r[0] - x, 0, x - r[2]);
      const dy = Math.max(r[1] - y, 0, y - r[3]);
      return Math.hypot(dx, dy) <= MOB.burnReach;
    };
    for (let i = this.mobs.length - 1; i >= 0; i--) {
      const m = this.mobs[i];
      // เลือกเป้าหมายใหม่เมื่อยังไม่มี หรือหลังที่หมายไว้ไหม้จนพังไปแล้ว
      let tgt = burnable.find(st => st.fire < MOB.burnMax && st.def.k === m.at);
      if (!tgt) {
        let bd = Infinity;
        for (const st of burnable) {
          if (st.fire >= MOB.burnMax) continue;
          const d = Math.hypot((st.def.bx ?? st.def.x) - m.x, (st.def.by ?? st.def.y) - m.y);
          if (d < bd) { bd = d; tgt = st; }
        }
        m.at = tgt ? tgt.def.k : null;
        m.path = null;
      }
      if (tgt && nearBuilding(tgt, m.x, m.y)) {
        m.path = null;
        tgt.fire = Math.min(MOB.burnMax, tgt.fire + MOB.burnRate * dt);
        if (tgt.fire >= MOB.burnMax) this.burnDown(tgt);
      } else if (tgt) {
        // เดินตามเส้นทางเหมือนยมทูต — เดินตรงเข้าหาแล้วชนกำแพงอาคารจะค้างอยู่ตรงนั้นทั้งเกม
        if (!m.path || !m.path.length) m.path = findPath(m.x, m.y, tgt.def.x, tgt.def.y) || [];
        const w = m.path[0];
        if (w) {
          const dx = w[0] - m.x, dy = w[1] - m.y, d = Math.hypot(dx, dy) || 1;
          if (d < 6) m.path.shift();
          else if (!stepTo(m, dx / d * 0.035 * dt, dy / d * 0.035 * dt)) m.path = null;
        }
      }

      if (this.huntMob && !this.guardActive() && Math.hypot(m.x - P.x, m.y - P.y) < MOB.fabReach) {
        this.huntMob = false;
        P.path = null; P.tx = null; // หยุดเมื่อถึงระยะเข้าสู้
      }
    }
    // ความเสียหายคงอยู่หลังไล่เปรต เพื่อให้เรียกทัณฑ์มาซ่อมได้

    // ยักษ์ทวารบาลไล่ปราบเอง
    // ชุดที่ 10 (ข้อ C1) — เอาโหมด "เดินตามผู้เล่น" ออก (คุณเป้สั่ง 25 ก.ย. 2569) เหลือแค่สองสถานะ:
    // ไล่ปราบเปรตที่อยู่ในโซน หรือไม่งั้นกลับไปยืนเฝ้าหัวสะพาน — เซฟเก่าที่ guard.x ค้างอยู่ใกล้ผู้เล่น
    // (จากตอนยังตามอยู่) จะเดินกลับ GUARD_POST เองตามปกติ ไม่ต้อง migrate อะไรเป็นพิเศษ
    this.cerberusGuardTick();   // T6/6: the guardian of the western gate
    const guardTarget = this.mobs.find(m => !m.eventKey), guardEating = !!this.guard?.mealSeq;   // T3/12: the Guard stands still while he takes and eats the rice ball
    if (guardEating) return;
    if (this.guardActive() && guardTarget) {
      const G = this.guard, m = guardTarget;
      if (!canWalk(G.x, G.y)) {
        const p = nearestWalk(G.x, G.y);
        if (p) { G.x = p[0]; G.y = p[1]; G.path = null; }
      }
      const d = Math.hypot(m.x - G.x, m.y - G.y);
      if (d < MOB.reach) {
        G.path = null;
        this.strike(this.mobs.indexOf(m), guardName(this.zone));
      } else {
        // The mob moves and may stop against a building; follow a walkable route instead of the blocked straight line.
        if (!G.path?.length || !G.target || Math.hypot(m.x - G.target[0], m.y - G.target[1]) > 32) {
          G.path = findPath(G.x, G.y, m.x, m.y);
          G.target = [m.x, m.y];
        }
        const w = G.path?.[0];
        if (w) {
          const dx = w[0] - G.x, dy = w[1] - G.y, wd = Math.hypot(dx, dy);
          if (wd < 6) { G.x = w[0]; G.y = w[1]; G.path.shift(); }
          else if (!stepTo(G, dx / wd * Math.min(0.075 * dt, wd), dy / wd * Math.min(0.075 * dt, wd))) G.path = null;
        }
        if (Math.hypot(m.x - G.x, m.y - G.y) < MOB.reach) {
          this.strike(this.mobs.indexOf(m), guardName(this.zone));
          G.morale = Math.max(0, G.morale - 2); if (!G.morale) this.downActor(G);
        }
      }
    } else if (this.guardActive()) {
      // ว่างงาน → กลับไปเฝ้า "หัวสะพานที่วิญญาณข้ามมา" (เจ้าของสั่ง 10 ก.ย. 2569)
      // เดิมยืนอยู่ท่าเรือฝั่งขวาซึ่งไม่มีอะไรผ่าน มีผีบุกก็ยังวิ่งไปจัดการเหมือนเดิม
      const G = this.guard, gp = GUARD_POST;
      if (Math.hypot(gp[0] - G.x, gp[1] - G.y) < 6) {
        G.x = gp[0]; G.y = gp[1]; G.path = null; G.target = null;
      } else {
        if (!G.path?.length || G.target?.[0] !== gp[0] || G.target?.[1] !== gp[1]) {
          G.path = findPath(G.x, G.y, gp[0], gp[1]);
          G.target = gp;
        }
        const w = G.path?.[0];
        if (w) {
          const dx = w[0] - G.x, dy = w[1] - G.y, wd = Math.hypot(dx, dy);
          // ถึงจุดแวะแล้ว "วางตัวลงบนจุดนั้นเลย" — เส้นตรงจุดแวะถัดไปถูกตรวจว่าโล่งจากจุดนั้นเป๊ะ ๆ
          // ถ้าปล่อยให้ค้างห่างไป 6px แล้วเดินต่อ จะเฉียดกำแพงบางหนึ่งช่องแล้วติด (เฟรมเล็กในเบราว์เซอร์)
          if (wd < 6) { G.x = w[0]; G.y = w[1]; G.path.shift(); }
          else if (!stepTo(G, dx / wd * Math.min(0.075 * dt, wd), dy / wd * Math.min(0.075 * dt, wd))) G.path = null;
        }
      }
    }
  },

  /** ข้อ H คุณเป้เจอ 25 ก.ย. 2569 (แก้เพิ่มโดย Dale ตอนรีวิวชุด 11) — กวาดของ fire/ice ที่ค้างอยู่ใน
   *  กระเป๋าทั่วไป (เก็บมาตั้งแต่ก่อนแพตช์นี้ หรือเก็บตอนพลังยังล็อกอยู่) ให้กลายเป็นกระสุน/พลังพร้อมใช้
   *  ทันที เรียกทั้งตอนโหลดเซฟ (restore) และตอนเลเวลอัพปลดล็อกพลังใหม่ (checkLevel) กันของค้างกดใช้
   *  ไม่ได้ไปตลอดเพราะปุ่ม "ใช้" ในกระเป๋าปิดถาวรสำหรับสองไอเทมนี้แล้ว */
  migrateBagCombatItems() {
    if (this.inventory.fire) {
      this.mp = Math.min(this.mpMax, this.mp + this.inventory.fire * BATTLE.mpCost.fire);
      delete this.inventory.fire;
    }
    if (this.inventory.ice) {
      this.mp = Math.min(this.mpMax, this.mp + this.inventory.ice * BATTLE.mpCost.ice);
      delete this.inventory.ice;
    }
  },

  /** เก็บของด้วย index เดียวกันทั้งแผนที่หลักและฉากภายในสถานี */
  collectItem(i) {
    const it = this.items[i], def = it && ITEMS[it.k];
    if (!it || !def || it.k === 'mirror' && this.devaTestStatus('th') !== 'cleared') return false;
    this.discover('item', it.k);
    // ข้อ H คุณเป้เจอ 25 ก.ย. 2569 — ลูกไฟ/คัมภีร์น้ำแข็งใช้ได้เฉพาะฉากต่อสู้ (มีปุ่มของตัวเองในวงคำสั่ง
    // ต่อสู้อยู่แล้ว ดู BATTLE.items/battleAct) เดิมเก็บเข้ากระเป๋าทั่วไปก่อน แล้วต้องเปิดกระเป๋ามากด "ใช้"
    // อีกทีถึงจะเติมเป็นกระสุน/พลังจริง ซึ่งกดได้แม้ไม่ได้ต่อสู้อยู่ (ไม่มีความหมาย ไม่มีศัตรูให้ลง)
    // เปลี่ยนเป็นพร้อมใช้ทันทีที่เก็บแทน ตัวเลข/เพดานเหมือนเดิมทุกอย่าง แค่ย้ายจังหวะเร็วขึ้นมาตอนเก็บ
    // (ปุ่ม "ใช้" ในกระเป๋าปิดถาวรสำหรับสองไอเทมนี้แล้ว ดู bagUseWhy ใน ui.js)
    if (it.k === 'fire') {
      this.mp = Math.min(this.mpMax, this.mp + BATTLE.mpCost.fire);
      this.log(`${def.glyph} เก็บ${def.name} — ${t('battle.mp')} ${Math.round(this.mp)}/${this.mpMax}`, 'good');
    } else if (it.k === 'ice') {
      this.mp = Math.min(this.mpMax, this.mp + BATTLE.mpCost.ice);
      this.log(`${def.glyph} เก็บ${def.name} — ${t('battle.mp')} ${Math.round(this.mp)}/${this.mpMax}`, 'good');
    } else {
      // พลังยังไม่ปลดล็อก (เช่นเก็บคัมภีร์น้ำแข็งก่อนถึงขั้นที่ปลดล็อก) หรือของชิ้นอื่นที่ไม่ใช่สองชิ้นนี้
      // — เก็บเข้ากระเป๋าตามปกติเหมือนเดิมทุกกรณี
      this.inventory[it.k] = (this.inventory[it.k] || 0) + 1;
      this.log(`🎒 เก็บ${def.name}ใส่กระเป๋าแล้ว`, 'good');
    }
    if (it.from) {
      const src = this.stations.find(x => x.def.k === it.from);
      if (src) src.visitCd = this.tick + (src.def.visit?.cool || 4);
    }
    this.items.splice(i, 1);
    this.onChange();
    return true;
  },

  /** โต๊ะนิราใช้ของจากกระเป๋า: ข้าวปั้นเติมหิว กล่องยาเติม HP */
  giveCrewItem(k, id) {
    const c = this.roster[id], food = /^food(Z[234])?$/.test(k), health = /^health(Z[234]|Large)?$/.test(k);
    if (this.battle || !c || c.reader || c.self || !actorStanding(c) || !(this.inventory[k] > 0) || !(food || health)) return false;
    if (food) {
      if ((c.hunger ?? 100) >= 100) return false;
      c.hunger = Math.min(100, (c.hunger ?? 100) + BAL.feedHunger);
    } else {
      const result = medicineResult(k, allyHp(this,c), allyHpMax(this,c), 0, 0);
      if (!result) return false;
      c.morale = moralePoints(this,result.hp,c);
    }
    if (--this.inventory[k] <= 0) delete this.inventory[k];
    this.save(); this.onChange(); return true;
  },

  canGiveBorderItem(actor, item) {
    if (!actor || this.battle || this.pendingRecovery || this.over) return false;
    if (item === 'food') return actorStanding(actor) && !actor.mealSeq && foodAvailable(this) >= 1 &&
      ((actor.hunger ?? 100) < 100 || (actor.morale ?? 100) < 100);
    return ['health', 'healthLarge'].includes(item) && this.inventory[item] > 0 &&
      (!actor.teaRest || actor.teaRest.recovery) && (actor.morale ?? 100) < 100;
  },

  // Gates use the same party before a dungeon route has been created.
  healBorderCompanion(id, item, {atGate=false}={}) {
    if (!atGate && !dungeonStatus(this)) return false;
    const guide = bossGuideCombatant(this);
    const actor = id === 'nira' ? this.crewOf('nira') : id === guide?.id ? guide : null;
    if (!this.canGiveBorderItem(actor,item)) return false;
    if (item === 'food') {
      if (!takeFood(this)) return false;
      restoreMeal(actor);
    } else {
      const result = medicineResult(item, allyHp(this,actor), allyHpMax(this,actor), 0, 0);
      if (!result) return false;
      actor.morale = moralePoints(this,result.hp,actor);
      actor.recoverUntil = 0;
      if (actor.teaRest?.recovery) actor.teaRest = null;
      if (--this.inventory[item] <= 0) delete this.inventory[item];
    }
    this.save();
    this.onChange();
    return true;
  },

  /** ใช้ของที่พกอยู่ ผู้เล่นเป็นคนเลือกจังหวะเอง ไม่กินของทันทีที่เดินผ่าน */
  useBag(k, recipientId = 'you') {
    if (recipientId !== 'you') return false;
    if (ITEMS[k]?.consumable) {
      if (this.battle) return false;
      return this.useMedicine(k);
    }
    const def = ITEMS[k], n = this.inventory[k] || 0;
    if (!def || n < 1 || def.battleOnly || def.keyItem) return false;
    // ข้อ H คุณเป้เจอ 25 ก.ย. 2569 — ลูกไฟ/คัมภีร์น้ำแข็งใช้ได้เฉพาะฉากต่อสู้เท่านั้น (ปุ่มในกระเป๋า
    // ปิดถาวรแล้ว ดู bagUseWhy ใน ui.js) กันไว้ที่ชั้นข้อมูลด้วยอีกชั้น เผื่อมีทางเรียกอื่นนอก UI ปกติ
    if (k === 'fire' || k === 'ice' || k === 'mirror' || k === 'lotus' || k === 'food') return false;
    if (def.hp && this.hp >= this.hpMax && !(k === 'tea' && this.mp < this.mpMax)) return false;
    if (def.mp && !def.hp && this.mp >= this.mpMax) return false;   // น้ำมนต์ (ชุด 28B) — MP เต็มแล้วไม่กินของ
    if (def.karma < 0 && this.karma <= 0) return false;
    if (def.power) {
      const p = this.powerOf(def.power);
      if (!p || this.powerLocked(p) || p.ammo >= p.max) return false;
      p.ammo = Math.min(p.max, p.ammo + (def.ammo || 1));
      p.cd = 0;
    }
    // ข้อ A คุณเป้ 24 ก.ย. 2569 — ลูกไฟ (item 'fire') เติม g.fireAmmo ของตัวเอง ไม่ผ่านระบบ power/ammo อีกแล้ว
    if (def.fireAmmo) {
      if (this.fireAmmo >= this.fireAmmoMax) return false;
      this.fireAmmo = Math.min(this.fireAmmoMax, this.fireAmmo + def.fireAmmo);
    }
    if (def.hp) this.hp = clamp(this.hp + def.hp, 0, this.hpMax);
    if (def.mp) this.mp = Math.min(this.mpMax, this.mp + def.mp);
    if (def.food) this.food += def.food;
    if (def.karma) this.karma = clamp(this.karma + def.karma, 0, 100);
    if (--this.inventory[k] <= 0) delete this.inventory[k];
    this.log(`${def.glyph ? def.glyph + ' ' : ''}ใช้${def.name} — ${def.say}`, 'good');
    this.onChange();
    return true;
  },

  /** บอก walk.js ว่าตอนนี้มีอาคารกินพื้นที่ตรงไหนบ้าง
   *  วัดจากพิกเซลของสไปรท์จริง (art.footOf) — รูปยังโหลดไม่เสร็จก็ลองใหม่รอบหน้า
   *  เรียกถี่ ๆ ได้ ทำงานจริงเฉพาะตอนรายการสถานีเปลี่ยน */
  syncBlocks(force = false) {
    const sig = artEpoch() + '|' + this.stations.map(st => (st.build ? '~' : '') + st.def.k).join(',');
    if (!force && sig === this.blockSig) return;
    const rects = [], holes = [];
    const layout=townFor(this.zone),plans=layout?[]:null;
    const geometryOnly=plans&&typeof Image==='undefined';
    let waiting = false;
    const R = 16;
    // A site can straddle the preview boundary. Retain the original
    // alpha rectangles on the untraced side, including its empty slot.
    const crossesEdge=def=>layout?.covers(def.bx,def.by)&&(
      def.bx-def.bw/2<layout.bounds[0]||def.bx+def.bw/2>=layout.bounds[2]);
    for (const st of this.stations) {
      // A standing facade (including fire) uses its full traced base.
      // Scaffolding is open paving and requires no legacy door hole.
      if(layout?.covers(st.def.bx,st.def.by)){
        if(st.build)continue;
        const plan=stationPlan(st.def,layout);
        if(plan){
          plans.push(plan);
          if(crossesEdge(st.def)&&!geometryOnly){
            const blk=blockRectsOf(st.def);
            if(!blk)waiting=true;
            else for(const [l,t,r,b] of solidRects(blk)){
              const [left,,right]=layout.bounds;
              if(l<left)rects.push([l,t,Math.min(r,left-1),b]);
              if(r>=right)rects.push([Math.max(l,right),t,r,b]);
            }
          }
          continue;
        }
      }
      const r = st.build || geometryOnly ? null : footOf(st.def);
      // ช่องยืนของผู้คุมต้อง "ทะลุออกได้" ด้วย ไม่ใช่เป็นหลุมกลางอาคาร
      // (เจ้าของเจอ 10 ก.ย. 2569: รีเฟรชแล้วตัวละครไปโผล่ในศาลาน้ำชา แล้วเดินออกไม่ได้เลย)
      // เปิดเป็นทางเดินแคบ ๆ จากจุดยืนลงมาจนพ้นฐานอาคาร
      const bottom = Math.max(st.def.y + R, r ? r[3] + 26 : st.def.y + R);
      holes.push([st.def.x - R, st.def.y - R, st.def.x + R, bottom]);
      if (st.build) continue;                     // ยังเป็นนั่งร้าน เดินผ่านได้อยู่
      // H2: ตัวอาคารทั้งหลังเหยียบไม่ได้ (เงาจริงของสไปรท์ ไม่ใช่แค่แถบฐาน) — ดู art.blockRectsOf
      const blk = r ? blockRectsOf(st.def) : null;
      if (blk && blk.length) {
        // K1d: in the painted city the player may walk BEHIND a building (roof and spires are drawn over
        // Yama by foot depth). Only the lower 40% of the silhouette is solid; the plaza stays reachable.
        if (isTownZone(this.zone)) {
          const top = Math.min(...blk.map(b => b[1])), bot = Math.max(...blk.map(b => b[3])), cut = top + (bot - top) * .6;
          for (const b of blk) if (b[3] > cut){
            const y1=Math.max(b[1],cut),y2=b[3];
            if(y2>=y1)rects.push([b[0],y1,b[2],y2]);
          }
        } else rects.push(...blk);
      } else waiting = true;
    }
    // N3-MP6: an empty plot (no station, or a scaffold) is open floor; the cells close when the building is finished (the push-out below then moves anyone standing there)
    let openSig = '';
    if (isTownZone(this.zone)) {
      const lists = [];
      for (const def of STATIONS) {
        if ((layout?.covers(def.bx,def.by)&&!crossesEdge(def)) || def.k === 'frontier') continue;
        const st = this.stations.find(s => s.def.k === def.k);
        if (st && !st.build) continue;
        const blk = geometryOnly ? null : blockRectsOf(def);
        if (!blk) { waiting = true; continue; }
        lists.push(solidRects(blk));
      }
      const cells = slotOpenCells(lists, townPaintFloorAt);
      setTownSlotOpen(cells,plans||[]);
      openSig = this.zone + ':' + cells.size + ':' + [...cells].reduce((h, k) => (h * 31 + k) >>> 0, 7);
      if(plans)openSig+='|'+plans.map(p=>p.id).join(',');
    } else setTownSlotOpen(null);
    setBlocks(rects, holes, openSig);
    // ถ้าอาคารเพิ่งสร้างครอบตำแหน่งผู้เล่น ให้ย้ายออกสู่พื้นเดินใกล้ที่สุดทันที
    // ไม่ปล่อยให้เซฟค้างอยู่ในฐานอาคารจนกดเดินไม่ได้อีก
    const projected = layout?.covers(this.player.x,this.player.y);
    const insideBase = rects.some(r => this.player.x >= r[0] && this.player.x <= r[2]
                                      && this.player.y >= r[1] && this.player.y <= r[3]);
    if (insideBase || !canWalk(this.player.x, this.player.y)) {
      // ห้ามใช้ nearestWalk จุดเดียว: ช่องบริการของบางหลัง (โดยเฉพาะศาลาน้ำชา)
      // อาจเป็นทางตันที่ปลายชนแม่น้ำ จึงกวาดหารอบฐานจนเจอพื้นจริงนอกอาคาร
      let p = projected ? recoverFeet(this.player.x,this.player.y,canWalk) : null;
      outer: for (let radius = 32; !p && radius <= 240; radius += 16) {
        for (let i = 0; i < 16; i++) {
          const a = Math.PI / 2 + i * Math.PI / 8;
          const q = [this.player.x + Math.cos(a) * radius,
                     this.player.y + Math.sin(a) * radius];
          if (canWalk(q[0], q[1])
              && !rects.some(r => q[0] >= r[0] && q[0] <= r[2] && q[1] >= r[1] && q[1] <= r[3])) {
            p = q; break outer;
          }
        }
      }
      p ||= nearestWalk(this.player.x, this.player.y + 70);
      if (p) {
        this.player.x = p[0]; this.player.y = p[1];
        this.player.tx = null; this.player.ty = null; this.player.path = null;
      }
    }
    this.blockSig = waiting ? null : sig;         // ยังมีรูปไม่มา — ให้ลองใหม่รอบหน้า
    // ชุด 29C — ผังเดินเปลี่ยนจริง (ภาพ mask เพิ่งโหลดหลังย้ายโซน ฯลฯ) → เส้นทางที่วางไว้ตอนยังไม่มี mask เป็นเส้นตรงข้ามลาวา
    // ตัวละครที่เดินตามมันจะลื่นไถลติดขอบไปเรื่อย ๆ (นิราตอนเข้าโซนใหม่) วางเส้นทางใหม่ให้ตรงกับผังปัจจุบัน
    if (walkVersion() !== this.walkSeen) {
      this.walkSeen = walkVersion();
      const P = this.player;
      if (P.path?.length && P.tx != null) P.path = findPath(P.x, P.y, P.tx, P.ty);
      for (const c of this.crew) if (c.path?.length) { c.path = null; c.wait = 0; }
    }
  },

  /** อาคารไหม้จนใช้การไม่ได้ — ดวงที่ค้างอยู่กลับเข้าคิว รอซ่อมหลังไล่เปรต */
  burnDown(st) {
    if (!this.stations.includes(st)) return;
    for (const slot of st.slots) { slot.soul.beaten = false; this.queue.push(slot.soul); }
    st.slots = [];
    const c = this.crewOf(st.crewK);
    if (c) { c.at = null; c.path = null; }
    st.crewK = null;
    this.order = clamp(this.order - 8, 0, 100);
    this.log(`🔥 ${st.def.name}ถูกเผาจนใช้การไม่ได้ — ระเบียบตก 8 · ไล่เปรตแล้วเรียก${zoneWorkers(this).length ? 'คนงาน' : 'ทัณฑ์'}มาซ่อม`, 'bad');
    this.onChange();
  },

  /** สั่งเดินไปที่จุดหนึ่ง — วางเส้นทางอ้อมลาวา/แม่น้ำให้เอง */
  walkTo(x, y, hunt = false) {
    if(this.mapTravel)return false;
    if (!hunt) this.huntMob = false;
    const P = this.player;
    const t = canWalkAvoid(x, y) ? [x, y] : nearestWalk(x, y, undefined, true);   // 30D: ไม่ทับตัวยมทูตที่ยืนอยู่
    if (!t) return false;
    const path = findPath(P.x, P.y, t[0], t[1], true);
    if (!path || !path.length) return false;
    P.tx = t[0]; P.ty = t[1]; P.path = path;
    return true;
  },

  /** เปรตที่อยู่ใกล้ตัวเราที่สุด */
  nearestMob() {
    const P = this.player;
    let bi = -1, bd = Infinity;
    this.mobs.forEach((m, i) => {
      const d = Math.hypot(m.x - P.x, m.y - P.y);
      if (d < bd) { bd = d; bi = i; }
    });
    return bi < 0 ? null : { i: bi, m: this.mobs[bi], d: bd };
  },

  /** ปุ่มสู้ระยะไกลใช้เดินไปหาปีศาจ; ผู้เล่นกดเข้าฉากต่อสู้เมื่อถึงตัว */
  attack() {
    if (this.guardActive()) return false;
    const n = this.nearestMob();
    if (n) {
      if (n.d <= MOB.fabReach) return false;
      if (this.walkTo(n.m.x, n.m.y, true)) {
        this.huntMob = true;
        this.log('เดินเข้าไปหาเปรต — ถึงระยะแล้วเข้าสู้', 'act');
        return true;
      }
      this.log('เปรตตนนั้นอยู่ฝั่งที่เดินไปไม่ถึง — รอให้มันเดินเข้ามาก่อน', 'bad');
      return false;
    }
    this.log('ไม่มีเปรตอยู่ใกล้ให้ต่อสู้', 'event');
    return false;
  },

  /** ยักษ์ทวารบาลปราบปีศาจบนแผนที่; ผู้เล่นสู้เองได้เมื่อยังไม่จ้างยักษ์ */
  strike(i, by) {
    const m = this.mobs[i];
    if (!m || by === 'ท่าน') return false;
    if (m.cool && Date.now() < m.cool) return false;
    m.hp--; m.cool = Date.now() + 600;
    this.fxHits.push({ t: Date.now(), x: m.x, y: m.y });
    if (m.hp > 0) { this.log(`⚔️ ${by}ฟาด${MOB.kinds[m.kind ?? 0].nameKey ? t(MOB.kinds[m.kind ?? 0].nameKey) : MOB.kinds[m.kind ?? 0].name}เข้าเต็ม ๆ — มันยังไม่ล้ม`, 'act'); return true; }
    this.mobs.splice(i, 1);
    this.coin += MOB.bounty;
    this.order = clamp(this.order + 3, 0, 100);
    this.log(`💥 ${by}ปราบ${MOB.kinds[m.kind ?? 0].nameKey ? t(MOB.kinds[m.kind ?? 0].nameKey) : MOB.kinds[m.kind ?? 0].name}ได้หนึ่งตน +${MOB.bounty} เบี้ยกรรม · ระเบียบ +3${this.winLoot()}`, 'good');
    return true;
  },

  /** ชุด 27D — ของรางวัลเมื่อปราบเปรต/ชนะศัตรู: 1 ชิ้นต่อชัยชนะ สุ่มจาก MOB.winLoot เข้ากระเป๋าตรง ๆ
   *  คืนข้อความ " · ได้ 🍙ห่อเสบียง" ไว้ต่อท้ายบรรทัดแจ้งผลของผู้เรียก */
  winLoot() {
    const k = pick(MOB.winLoot), def = ITEMS[k];
    this.inventory[k] = (this.inventory[k] || 0) + 1;
    return ` · ${t('loot.got')} ${def.glyph || '🎁'}${def.name}`;
  },

  /** เซฟเก่าที่ยังมีของวางบนแผนที่/ในสถานี — เก็บเข้ากระเป๋าให้หมดตอนโหลด (ใช้ collectItem เดิม:
   *  ลูกไฟ/น้ำแข็งกลายเป็น MP ส่วนที่เหลือเข้ากระเป๋า) เพราะระบบของตกบนแผนที่ถูกยกเลิกแล้ว */
  sweepMapItems() {
    for (let i = this.items.length - 1; i >= 0; i--) if (!this.collectItem(i)) this.items.splice(i, 1);
  },

  /** ตะรางรอวาระมีทุกโซนตั้งแต่ต้น — เซฟ/สาขาเก่าที่ยังไม่มีให้เติมให้ (ไม่ซ้ำถ้ามีแล้ว) */
  ensureTarang() {
    if (!this.stations.some(st => st.def.k === 'tarang')) this.stations.push(mkStation('tarang'));
  },

  // P1 (22 ต.ค. 2569): ไม่มีการซื้อเตียงแล้ว — สร้างศาลาน้ำชาเสร็จก็นอนได้เลย (ดู teaBedReady)
  // teaBeds ใน state/เซฟยังอยู่เป็นข้อมูลเก่า (เซฟที่เคยซื้อเตียงไว้ไม่เสียอะไร ไม่คืนเงิน) แต่ไม่มีใครอ่านเพื่อกั้นการนอนอีก
  /** นอนได้ไหม = ศาลาน้ำชาของโซนนี้สร้างเสร็จแล้ว */
  teaBedReady() { return this.stations.some(st => st.def.k === 'tea' && !st.build); },
  /** สถานีนี้ยังล็อกอยู่ไหม — เซฟเก่าที่สร้างไปแล้วไม่ล็อก */
  buildLocked(k) { return buildLocked(this, k); },
  buildUnlockLv(k) { return buildUnlockLv(k); },
  /** สถานีที่แนะนำให้สร้างถัดไป (key) หรือ null */
  recommendedBuild() { return recommendedBuild(this); },
  finishTeaSleep() {
    if (this.pendingRecovery) { this.pendingRecovery.stage = 'wake'; this.save(); this.onChange(); }
  },
  /** T5'/0: Nira wakes the tea house - every fallen teammate resting here (recovery rest, not an ordinary "go and rest") stands up at once and goes back to their post. */
  releaseRecoveryTeam() {
    let n = 0;
    for (const actor of Object.values(this.roster || {}))
      if (actor.teaRest?.recovery && actor.teaRest.zone === this.zone && finishRecoveryRest(actor)) n++;
    if (n) this.save();
    return n;
  },
  completeTeaRecovery() {
    this.releaseRecoveryTeam();
    this.hp = this.hpMax;
    this.pendingRecovery = null;
    this.save(); this.onChange();
  },

  // ---------- Phase 3 · ฉากต่อสู้ ----------
  // "วิญญาณที่โทษหนัก ๆ ร้ายกาจ จะขัดขืน ต้องสู้" — เจ้าของสั่ง 7 ก.ย. 2569
  // ตัวเกมยังเป็นเกมบริหารเหมือนเดิม ฉากต่อสู้เป็น "ด่านกั้น" ก่อนออกหมาย ไม่ใช่ระบบแยก
  // แพ้ = เขาหลุดกลับเข้าคิว ท่านเสียบารมี · ชนะ = ออกหมายได้ตามปกติ

  /** คดีนี้ต้องสู้ก่อนไหม — เฉพาะดวงที่สำนวนระบุว่าขัดขืน และยังไม่เคยถูกปราบ
   *  คนบริสุทธิ์กับเทวดาไม่มีทางเข้าเงื่อนไขนี้ (เขาไม่ขัดขืนอะไรทั้งนั้น) */
  needBattle(soul) {
    return !!soul && !!soul.resist && !soul.beaten && !soul.pure;
  },

  startBattle(soul) {
    if (bossJusticeActive(this)) return null;
    if (this.battle) return this.battle;
    applySoulPortrait(soul, this.zone);
    const hp = scaleFoeHp(this.zone, Math.max(46, Math.round((soul.deserved || 3) * BATTLE.hpPerLv)));
    this.fights++;
    this.battle = {
      kind: 'soul', zone: this.zone, soulId: soul.id, sex: soul.sex || 'm',   // T1b: `zone` so the balance rows (<zone>:soul) find the fight
      foeAtk: scaleFoeAtk(this.zone, BATTLE.foeAtk),   // ชุด 28B — ตัวคูณโซนอยู่ใน FOE_SCALE
      // ชื่อสำนวนเป็นคำบรรยายลักษณะแล้ว (ไม่มีชื่อ-นามสกุลจริง 10 ก.ย. 2569)
      // บางเรื่องจึงซ้ำกับ who เกือบทั้งบรรทัด — ซ้ำเมื่อไหร่ไม่ต้องโชว์บรรทัดล่าง
      who: soul.name || soul.who, sub: sameLabel(soul.name, soul.who) ? '' : soul.who, sp: soul.sp || 7,
      youHp: Math.max(24, Math.round(this.hp)), youMax: this.hpMax,
      turn: 1, over: null,
      log: [],
      talk: `"ท่านจะลากข้าไปได้ก็ต่อเมื่อข้าล้มเท่านั้น"`,   // ช่องข้อความโชว์แค่บทพูด
      dmg: null,                                            // เลขความเสียหายรอบล่าสุด {foe,you}
    };
    prepareBattle(this.battle, hp);
    this.battle.foes[0].skills = crowdSkillsFor('soul');   // T1b: a resisting spirit has a group move and a heavy blow (boss-skills-data.js CROWD_SKILLS)
    this.onChange();       // เรื่องพักเกมเป็นของ pauseForDlg() ใน ui.js ที่เดียว
    return this.battle;
  },

  /** ฉากต่อสู้กับปีศาจที่ขึ้นมาก่อกวน — ทางต่อสู้ของผู้เล่นทุกตัว */
  startMobBattle(i) {
    if (bossJusticeActive(this)) return null;
    if (this.guardActive()&&!this.mobs[i]?.dungeonToken) return null;
    if (this.battle) return this.battle;
    const m = this.mobs[i];
    if (!m) return null;
    const kind = MOB.kinds[m.kind ?? 0] || MOB;
    this.fights++;
    this.battle = {
      kind: 'mob', zone: this.zone, mobId: m.id ?? i, mobIndex: i, dungeonToken:m.dungeonToken || null,
      expeditionParty:!!m.dungeonToken&&(bossGuideFollowing(this)||bossGuideDismissed(this)),// O1: first escort = Yama+Nira+guide; walking the route again after the farewell = Yama+Nira only
      worldBackground:m.dungeonToken ? routeBattleBackground({dungeonToken:m.dungeonToken},this.zoneTravel?.active?.route) ||
        dungeonBackground(this.zone,this.zoneTravel?.active?.route,this.zoneTravel?.active?.checkpoint) : null,
      ...(m.dungeonToken?{team:[...this.frontierOf().team]}:{}),
      who: kind.nameKey ? t(kind.nameKey) : kind.name, sub: t('mob.fromRiver'), sp: kind.img,
      foeAtk: scaleFoeAtk(this.zone, MOB.fightAtk),   // ชุด 28B — ตัวคูณโซนอยู่ใน FOE_SCALE
      youHp: Math.max(20, Math.round(this.hp)), youMax: this.hpMax,
      turn: 1, over: null,
      log: [],
      talk: `${kind.name}กระโจนเข้าใส่ ${kind.line || ''}`.trim(),
      dmg: null,
    };
    prepareBattle(this.battle, scaleFoeHp(this.zone, MOB.fightHp));
    this.battle.foes[0].skills = crowdSkillsFor('mob');   // T1b: same for the wandering ghosts
    this.onChange();       // เรื่องพักเกมเป็นของ pauseForDlg() ใน ui.js ที่เดียว
    return this.battle;
  },

  /** QUEST-REWARDS (10 Nov 2026): the end-of-quest fight of sqKan / sqBoon / sqGuard (src/quest-fights.js · script by Rae).
   *  Uses the normal battle loop but with its own kind 'questFight': no coin / EXP / loot (the quest pays on closing), flee allowed, a defeat costs nothing.
   *  The quest owner joins the team when he or she is hired and standing (the Guard joins on his own as always); otherwise the owner stands by (battle.ownerJoined=false). */
  startQuestFight(id) {
    const def = QUEST_FIGHTS[id];
    if (!def || this.battle || this.over || bossJusticeActive(this)) return null;
    const ownerCrew = !def.owner || def.owner === 'guard' ? null : this.crewHelpers().find(c => c.k === def.owner);
    const ownerJoined = !def.owner ? true : def.owner === 'guard' ? this.guardActive() : !!ownerCrew;   // no owner (the feather quest): nobody to wait for
    const members = (this.party?.members || []).filter(k => k !== def.owner);
    const team = [...(ownerCrew ? [def.owner] : []), ...members].slice(0, this.partyMax());
    this.fights++;
    this.battle = { kind:'questFight', questId:id, zone:this.zone, title:def.title, team, ownerJoined,
      foes:[], who:def.title, sub:'', sp:'mob-hitodama',
      youHp:Math.max(28, Math.round(this.hp)), youMax:this.hpMax, turn:1, over:null, log:[], dmg:null,
      talk:'', ownerName:def.ownerName };
    const foes = questFightFoes(this, id, this.battleActors().filter(a => !a.guestGuide && !a.summoned).length);
    Object.assign(this.battle, { foes, selectedFoeId:foes[0].id, who:foes[0].who, sub:foes[0].sub, sp:foes[0].sp, talk:foes[0].who });
    prepareBattle(this.battle);
    this.prepareEncounter();
    return this.battle;
  },

  startSwordPractice() {
    const station = this.stations.find(st => st.def.k === 'dab' && !st.build && !st.repair && !st.fire);
    if (!station || this.battle || this.mapTravel || this.over || this.pendingRecovery ||
        this.pendingReward || bossJusticeActive(this) || zoneSeized(this)) return null;
    this.save();
    const practice = {
      hp:this.hp, mp:this.mp, coin:this.coin, karma:this.karma,
      crew:this.crew, guard:this.guard, roster:this.roster,
      inventory:this.inventory, powers:this.powers, magic:this.magic,
    };
    this.crew = structuredClone(this.crew);
    this.guard = structuredClone(this.guard);
    this.roster = { ...this.roster };
    for (const actor of [...this.crew,this.guard].filter(Boolean)) this.roster[actor.id] = actor;
    this.inventory = { ...this.inventory };
    this.powers = structuredClone(this.powers);
    this.magic = structuredClone(this.magic);
    this.mp = this.mpMax;
    const who = t('practice.dummy'), sp = 'sword-practice-dummy', hp = 120;
    this.battle = prepareBattle({ kind:'practice', zone:this.zone, practice, who, sp,
      foes:[{id:'sword-practice-dummy',who,sp,hp,maxHp:hp,atk:[3,5],stun:0,confuse:0}],
      youHp:this.hpMax, youMax:this.hpMax, turn:1, over:null, log:[], dmg:null });
    this.prepareEncounter();
    return this.battle;
  },

  /** เลือกยมทูตเข้าทีมชายแดน (สูงสุดสองคน) */
  setFrontierTeam(k) {
    const c = this.crew.find(x => x.k === k && !x.self);
    if (!c) return false;
    const state = this.frontierOf();
    const team = state.team;
    const i = team.indexOf(k);
    if (i >= 0) team.splice(i, 1);
    else {
      if (team.length >= this.partyMax()) return false;
      team.push(k);
    }
    this.save(); this.onChange();
    return true;
  },

  /** เริ่มหนึ่งระลอกที่ชายแดน ใช้ระบบต่อสู้เดิม แต่จำกัดผู้ช่วยตามทีมที่จัดไว้
   *  ข้อ A ชุด 14 — target = ศัตรูตัวที่ผู้เล่นเลือกเองบนแผนที่ชายแดน (src/frontier.js)
   *  { kindIdx, id, level } ไม่ใส่ target (เรียกเฉย ๆ) = พฤติกรรมเดิมทุกประการ (สุ่มตัว) เผื่อเรียกที่อื่น */
  startFrontierBattle(target) {
    if (bossJusticeActive(this)) return null;
    if (this.battle || this.over) return null;
    const state = this.frontierOf();
    // ระดับของตัวนั้นจับตอนมันโผล่บนแผนที่ชายแดน (src/frontier.js en.level) ไม่ใช่ตอนกดเริ่มสู้ —
    // ตัวที่ยืนรออยู่นานไม่ควรยากขึ้นย้อนหลังเพราะเราไปปราบตัวอื่นก่อนหน้าจนระลอกขยับ
    const wave = target?.level || (state.clears || 0) + 1;
    let kind = target && MOB.kinds[target.kindIdx];
    if (!kind) {
      const pool = (this.zoneDef().mobs || []).map(i => MOB.kinds[i]).filter(Boolean);
      kind = pick(pool);
    }
    const hp = scaleFoeHp(this.zone, 64 + wave * 14);   // ชุด 28B — คูณตามโซน
    // BATTLE-FX (10 พ.ย. 2569, คุณเป้) — ปีศาจชายแดนสุ่ม 1–3 ตัวต่อการต่อสู้ (30/45/25 %) · ตัวแรกคือตัวที่ผู้เล่นเดินไปชน ที่เหลือสุ่มจากปีศาจของโซน
    const frontierCount = rollFrontierFoeCount();
    const pool = (this.zoneDef().mobs || []).map(i => MOB.kinds[i]).filter(Boolean);
    const kinds = [kind, ...Array.from({ length:frontierCount - 1 }, () => pick(pool.length ? pool : [kind]))];
    const foeAtk = scaleFoeAtk(this.zone, [8 + Math.floor(wave / 2), 14 + wave]);
    this.fights++;
    this.battle = {
      kind:'frontier', zone:this.zone, wave, team:[...state.team],worldBackground:themeBackground(this.zone,'frontier'), frontierCount,
      foes:kinds.map((k, i) => ({ id:`foe-${i + 1}`, who:k.nameKey ? t(k.nameKey) : k.name, sub:`ผู้บุกรุกระลอกที่ ${wave}`, sp:k.img, hp, maxHp:hp, atk:[...foeAtk], stun:0, confuse:0 })),
      frontierMobId: target?.id ?? null,   // ui.js ใช้ตอนจบฉาก — ชนะแล้วลบตัวนี้ออกจากแผนที่ชายแดน
      bg: artUrl('BG-Frontier', 'webp', this.zone),
      who:kind.nameKey ? t(kind.nameKey) : kind.name, sub:`ผู้บุกรุกระลอกที่ ${wave}`, sp:kind.img,
      foeAtk,
      youHp:Math.max(28, Math.round(this.hp)), youMax:this.hpMax,
      turn:1, over:null, log:[], dmg:null,
      talk:frontierCount > 1 ? `${kind.name}กับพวกอีก ${frontierCount - 1} ตนฝ่าประตูชายแดนเข้ามา ${kind.line || ''}`.trim() : `${kind.name}ฝ่าประตูชายแดนเข้ามา ${kind.line || ''}`.trim(),
    };
    prepareBattle(this.battle, hp);
    this.prepareEncounter(); this.onChange();
    return this.battle;
  },

  bossReady() {
    // The first and last branches use their case-ten story event instead of
    // opening a second, ordinary boss fight on top of it.
    if (this.zone === 'cyberhell' || (this.zone === 'th' && !this.legacyBossGate)) return false;
    return !this.bossCleared[this.zone] && !this.bossGuarding[this.zone] &&
      (this.zoneCases[this.zone] || 0) >= (ZONE_BOSS_AT[this.zone] || 10) && this.zoneEventGateReady();
  },

  zoneEventGateReady() {
    if (this.zone === 'th' && this.legacyBossGate) return true;
    return (ZONE_EVENTS[this.zone] || []).every(ev =>
      (ev.k === 'asiaOrochi' && (this.orochi.route === 'archive' || (!this.storyCaseDone.orochiman && this.zoneEventStatus('asiaRageBreach') === 'cleared'))) || ev.signal || ev.returnGuard || ev.atCases >= (ZONE_BOSS_AT[this.zone] || 10) || this.zoneEventStatus(ev.k) === 'cleared');
  },

  bossCanChallenge() {
    return !this.battle && !this.over && !!this.bossGuarding[this.zone] &&
      !this.bossCleared[this.zone] && this.zoneEventGateReady() &&
      Math.hypot(this.player.x - SPOTS.bossPier.x, this.player.y - SPOTS.bossPier.y) <= 150;
  },

  /** T7b-2/5 (Rae 5.5): after Severin has left, HOME-67 stands on the pier of Zone 3 until Yama has answered "I am ready" */
  home67Waiting() { return this.zone === 'west' && this.home67?.phase === 'waiting'; },
  /** "I am ready": the join scene + NH-3; `home67Joined` stays on for part D (the walk to Frontier 3-4 with Yama + Nira + HOME-67 is T8). */
  joinHome67() {
    if (!this.home67Waiting() || this.battle) return false;
    this.home67 = { phase:'joined' }; this.home67Joined = true;
    Object.assign(bossGuideState(this, 'west'), { following:true, farewell:false });   // T8a: he is the guest of the walk through Frontier 3-4 (the guide record of Zone 3) and stays in Zone 4 until the harbour
    this.queueStory(SEV.home67Join); this.queueNotice(SEV.home67JoinNotice); this.save(); this.onChange(); return true;
  },
  bossPierCanTalk() {
    if (this.home67Talk() && !this.battle && !this.over && Math.hypot(this.player.x - SPOTS.bossPier.x, this.player.y - SPOTS.bossPier.y) <= 150) return true;
    return !this.battle && !this.over && !!this.bossCleared[this.zone] && !bossGuideDismissed(this) &&
      Math.hypot(this.player.x - SPOTS.bossPier.x, this.player.y - SPOTS.bossPier.y) <= 150;
  },

  startZoneBoss(retry = false) {
    if (bossJusticeActive(this)) return null;
    const rematch = retry === 'rematch';
    if (this.battle || !(rematch ? this.bossPierCanTalk() : retry === 'alert'
      ? (this.bossReady() || (!!this.bossGuarding[this.zone] && this.zoneEventGateReady()))
      : retry ? this.bossCanChallenge() : this.bossReady())) return null;
    // T7b-2/5 (Rae R2 C 5.1): Severin brings the serpent as collateral - the first engagement is the serpent's fight (nothing of the boss state is touched; it yields and the boss fight comes next)
    if (this.zone === 'west' && !rematch && this.zoneEventStatus(SEV.jormKey) !== 'cleared') {
      const states = this.zoneEvents.west ||= {};
      if (states[SEV.jormKey] !== 'pending' && states[SEV.jormKey] !== 'active') states[SEV.jormKey] = 'pending';
      return this.startZoneEvent(SEV.jormKey);
    }
    const z = this.zoneDef(), n = ZONES.findIndex(x => x.k === z.k);
    const hp = scaleFoeHp(z.k, (['asia','west'].includes(z.k) ? BOSS_BALANCE[z.k].hp : 200 + n * 35), 'boss');   // ชุด 28B — ตัวคูณบอส
    this.bossPending = false;
    this.bossWalk = null;
    this.bossGuarding[z.k] = false;
    this.fights++;
    this.battle = {
      kind: 'zoneBoss', zone: z.k, who: z.bossName, sub: z.bossSub,
      // 17 ก.ย. 2569: เดิมต่อ -<zone> เองตรงนี้ แต่ artUrl()/zoneStem() ต่อให้อยู่แล้วทุกคีย์
      // (เหมือน sp:'hero-boss' ด้านล่าง) — ต่อซ้อนสองรอบ เลยหาไฟล์ไม่เจอ บอสโซน 2-4 เลยตกไปใช้
      // spirit7.webp (ผีทั่วไป) แทนภาพบอสจริงในฉากต่อสู้ ทั้งที่ไฟล์ zone-boss-<zone>.png มีอยู่แล้ว
      sp: 'zone-boss',
      // แก้รอบ 1 ข้อ C ชุด 13 คุณเป้ 26 ก.ย. 2569 — แฟ้มหลักฐานเป็นโบนัสอัตโนมัติแล้ว (ผูกกับเนื้อเรื่องจริง
      // คือภารกิจสาขาสำเร็จ ไม่ต้องกดปุ่มเลือก) ตัด "ยมทูตคุ้มกัน" (แทนด้วยปุ่มนิรา — จัดทีมจริงดีกว่าโบนัส
      // สถิติลอย ๆ) กับ "เตรียมลูกไฟ" ออก (ซื้อลูกไฟที่พ่อค้าได้แล้ว ดู MERCHANT.stock/buyMerchant)
      youHp: Math.max(24, Math.round(this.hp)), youMax: this.hpMax,
      turn: 1, over: null, log: [], talk: z.k === 'asia' ? Z2_TEXT.lian.lines.start : z.k === 'west' ? langPick(SEV_LINES.start) : z.bossTalk, dmg: null,   // Z2-EVENTS: Rae 5.4 - Lian Gang's own words in the fight · T7b-2/5: Severin's (Rae 4.4)
      ...(z.k === 'asia' ? { halfLine:Z2_TEXT.lian.lines.half } : z.k === 'west' ? { halfLine:langPick(SEV_LINES.half) } : {}),
      ultimateUsed:false, ultimateLastTurn:0, ultimate:null,
      prepStarted: false, proofBonus: this.miniGoals[z.k]?.earned ? 24 : 0,
    };
    if (z.k === 'asia' || z.k === 'west') {
      const mob = MOB.kinds[z.mobs[0]];
      const bossHp = hp - (this.miniGoals[z.k]?.earned ? 24 : 0);
      this.battle.foes = [
        { id:`${z.k}-boss`, who:z.bossName, sub:z.bossSub, sp:'zone-boss', boss:true,
          hp:bossHp, maxHp:hp, atk:[14 + n * 2, 22 + n * 3], stun:0, confuse:0 },
        ...Array.from({ length:2 }, (_, i) => ({ id:`${z.k}-demon-${i}`, who:mob.nameKey ? t(mob.nameKey) : mob.name,
          sub:'ผู้ติดตามบอส', sp:mob.img, hp:48 + n * 8, maxHp:48 + n * 8,
          atk:scaleFoeAtk(z.k, [7 + n, 12 + n], 'event'), stun:0, confuse:0 })),
      ];
      this.battle.selectedFoeId = this.battle.foes[0].id;
    }
    prepareBattle(this.battle, hp - (this.miniGoals[z.k]?.earned ? 24 : 0), hp);
    this.battle.foes[0].boss = true;
    const zoneMoves = BOSS_SKILLS[ZONE_BOSS_SKILL_KEY[z.k]];   // BOSS-SKILLS set A: Lian Gang / Severin (and the same table for the other zones' boss cards)
    if (zoneMoves) this.battle.foes[0].skills = structuredClone(zoneMoves);
    this.prepareEncounter(); this.onChange();
    return this.battle;
  },

  /** กินหีบยาเติมบารมีระหว่างเตรียมศึก (แก้รอบ 1 ข้อ C ชุด 13 คุณเป้ 26 ก.ย. 2569)
   *  ใช้หีบยาจากกระเป๋าโดยตรง (ITEMS.health) — กินได้หลายครั้งถ้ามีของพอ ไม่ใช่ครั้งเดียวเหมือนของเดิม
   *  ไม่มีของ/บารมีเต็มแล้ว → คืน false (ฝั่ง UI ปิดปุ่มพร้อมชี้ไปปุ่มพ่อค้านรก) */
  useMedicine(k, context = 'bag') {
    if (!['bag','prep','battle'].includes(context) || !(this.inventory[k] > 0)) return false;
    const b = this.battle;
    if (context === 'prep' && (!b || b.over || !this.zoneEventRestReady() &&
      (b.kind !== 'zoneBoss' || b.prepStarted || b.turn !== 1))) return false;
    if (context === 'battle' && (!b || b.over || b.pendingWave)) return false;
    if (context === 'bag' && b) return false;
    const result = medicineResult(k, b ? b.youHp : this.hp, b ? b.youMax : this.hpMax, this.mp, this.mpMax, context);
    if (!result) return false;
    if (b) b.youHp = result.hp; else this.hp = result.hp;
    this.mp = result.mp;
    if (--this.inventory[k] <= 0) delete this.inventory[k];
    this.save();
    if (context !== 'battle') this.onChange();
    return true;
  },

  useBossMedicine(k = 'health') {
    return !!ITEMS[k]?.hp && this.useMedicine(k, 'prep');
  },

  useHolyWater(k = 'holyWater') {
    return !!ITEMS[k]?.mp && this.useMedicine(k, 'prep');
  },

  normalAttack(base) {
    return normalAttack(base, this.level, this.zone, this.training);
  },

  allyStats(actor) {
    if(actor?.guestGuide)return {...effectiveAllyStats('taan',actor.homeZone,this.training),desc:'พลังผู้ตรวจการ'};
    return effectiveAllyStats(actor, this.zone, this.training);
  },

  /** กดปุ่ม "เข้าสู้" แยกจากปุ่มเตรียมศึก (ข้อ C ชุด 13) — เลือกเตรียมศึกไปแล้วกี่อย่างก็ได้ (0-3)
   *  กดปุ่มนี้เมื่อไหร่ค่อยเปิดวงคำสั่งต่อสู้จริง จะได้ไม่พลาดกดแค่ทีเดียวแล้วเข้าเลย */
  startBossFight() {
    if (bossJusticeActive(this)) return null;
    const b = this.battle;
    if (!b || b.kind !== 'zoneBoss' || b.prepStarted || b.turn !== 1) return false;
    b.prepStarted = true;
    this.onChange();
    return true;
  },

  /** ฉากที่ไม่มีทางชนะ — บารมีหมดแล้วพ่อลงมาเอง (แทนหน้าจอจบเกมแบบเดิม) */
  startYamaFight() {
    if (bossJusticeActive(this)) return null;
    if (this.battle) return this.battle;
    this.battle = {
      kind: 'yama', who: 'พญายมบาท', sub: 'ผู้เป็นพ่อของท่าน', sp: 'hero-boss',
      youHp: 1, youMax: this.hpMax, turn: 1, over: null,
      log: [], talk: YAMA_FIGHT.line1, dmg: null,
    };
    prepareBattle(this.battle, YAMA_FIGHT.hp);
    this.onChange();       // เรื่องพักเกมเป็นของ pauseForDlg() ใน ui.js ที่เดียว
    return this.battle;
  },

  /** พ่อลงมาตบเองเพราะตัดสินพลาดติดกันสามสำนวน — ไม่ใช่จบเกม
   *  ตบทีเดียวเหลือบารมี DAD.hpLeft แล้วเกมเดินต่อ (เจ้าของสั่ง 9 ก.ย. 2569) */
  startDadFight() {
    if (bossJusticeActive(this)) return null;
    if (this.battle) return this.battle;
    const reason = typeof this.dadFight === 'string' ? this.dadFight : 'verdict';
    this.dadFight = false;
    // ข้อ G คุณเป้เจอ 25 ก.ย. 2569 — โซน 2-4 ใช้ชื่อ+บทบาทของผู้ตรวจการโซนนั้นแทน "พญายมบาท/ผู้เป็นพ่อของท่าน"
    const auth = authorityOf(this.zone);
    this.battle = {
      kind: 'dad', who: auth.full, sub: auth.role, sp: 'hero-boss',
      youHp: Math.max(1, Math.round(this.hp)), youMax: this.hpMax,
      turn: 1, over: null, log: [], reason,
      talk: reason === 'karma' ? '"กรรมของเจ้าเต็มบัญชีแล้ว ถึงเวลารับผลด้วยตัวเอง"'
          : reason === 'order' ? '"ข้าเตือนเรื่องคิวล้นครบแล้ว คราวนี้เจ้าต้องรับผลเอง"'
          : reason === 'hp' ? '"แม้แต่บารมีของตนเองยังรักษาไว้ไม่ได้หรือ"'
          : DAD.line1,
      dmg: null,
    };
    prepareBattle(this.battle, YAMA_FIGHT.hp);
    this.prepareEncounter(); this.onChange();
    return this.battle;
  },

  prisonBreakStatus(zone = this.zone) {
    return this.zoneEvents[zone]?.prisonBreak || 'locked';
  },
  frontierBreachStatus(zone = this.zone) {
    return this.zoneEvents[zone]?.frontierBreach || 'locked';
  },
  /** ชุด 29C ข้อ 9 — event ปีศาจชายแดนบุก 3 ช่วง: (1) หน้าต่างแจ้งเตือน (2) ผู้เล่นเดินไปชายแดนเอง (3) ถึงแล้วเปิดหน้าต่างเตรียมทีม
   *  ไม่มีตัวจับเวลา — event รอได้ไม่จำกัด เดินไปถึงเมื่อไรก็ได้ · ช่วง (2) คือ "สถานะ pending + ผู้เล่นรับทราบแล้ว (eventMapClosed)"
   *  ทั้งสองค่าเซฟอยู่แล้ว (status 'active' ที่ค้างจะกลับเป็น pending ตอนโหลด) จึงเซฟ/โหลดกลางทางแล้ว event ยังค้างถูกต้องโดยไม่ต้องมีฟิลด์ใหม่
   *  คืน { key, ev } ของ event ที่ต้องไปชายแดน หรือ null */
  breachMarch() {
    if (this.battle || this.over) return null;
    for (const ev of ZONE_EVENTS[this.zone] || []) {
      if (ev.team !== 'frontier' || this.zoneEventStatus(ev.k) !== 'pending') continue;
      if (ev.signal && returnGuardPending(this)) continue;
      if (ev.k === 'frontierBreach' && this.devaTestStatus() !== 'cleared') continue;
      if (this.eventMapClosed[`${this.zone}:${ev.k}`]) return { key:ev.k, ev };
    }
    return null;
  },
  /** f1 (owner 13 Nov): the frontier event that is waiting at the border right now, whether or not its alert window was acknowledged.
   *  Every way into the border scene asks this, so the border boss is there the first time Yama walks down. */
  breachPending() {
    if (this.battle || this.over) return null;
    for (const ev of ZONE_EVENTS[this.zone] || []) {
      if (ev.team !== 'frontier' || ev.signal || this.zoneEventStatus(ev.k) !== 'pending') continue;
      if (ev.k === 'frontierBreach' && this.devaTestStatus() !== 'cleared') continue;
      return { key:ev.k, ev };
    }
    return null;
  },
  /** ยมบาทถึงประตูชายแดนแล้วหรือยัง (ระยะเดียวกับปุ่ม "เข้าด่านชายแดน") */
  nearFrontierGate(pad = 0) {
    return Math.hypot(this.player.x - FRONTIER.x, this.player.y - FRONTIER.y) <= FRONTIER.reach + pad;
  },
  dismissEventAlert(key, raider = false) {
    this.eventMapClosed[`${this.zone}:${key}`] = true;
    if (raider) this.ensureEventRaider(key);
    this.save();
  },
  ensureEventRaider(key) {
    if (key === 'cyberFinal') return;
    if (this.zoneEventStatus(key) !== 'pending' || this.mobs.some(m => m.eventKey === key)) return;
    const kind = this.zone === 'west' ? 10 : this.zone === 'cyberhell' ? 11 : this.zone === 'asia' ? 6 : 0;
    const p = nearestWalk(760, 680) || [760, 680];
    this.mobs.push({ id:SEQ++, x:p[0], y:p[1], hp:MOB.hp, kind, eventKey:key,
      eventArt:this.zone === 'th' && key === 'prisonBreak' ? ZONE_EVENTS.th[0].foes[0].sp : null });
  },
  devaTestStatus(zone = this.zone) {
    return this.zoneEvents[zone]?.devaTest || 'locked';
  },
  zoneEventStatus(key, zone = this.zone) {
    return this.zoneEvents[zone]?.[key] || 'locked';
  },
  refreshZoneEvents(zone = this.zone) {
    const states = this.zoneEvents[zone] ||= {};
    if(zone==='cyberhell' && states.cyberFinal==='pending' && !signalReady(this)) {
      delete states.cyberFinal;
      if(this.finalEvent?.phase==='ready')this.finalEvent.phase='locked';
    }
    // T8c (owner 19 Nov): the record hall (case 10) waits until the field court of Trojan-9 is over - the alert N10-1 used to come up while the court was open and the button did nothing (startZoneEvent refuses during a court)
    if (zone === 'cyberhell' && states[Z4S.eventKey] === 'pending' && bossJusticePending(this, zone)) delete states[Z4S.eventKey];
    for (const ev of ZONE_EVENTS[zone] || []) {
      if (ev.returnGuard || ev.returnCave || states[ev.k] || (this.zoneCases[zone] || 0) < ev.atCases) continue;
      if (zone === 'cyberhell' && ev.k === Z4S.eventKey && bossJusticePending(this, zone)) continue;   // T8c: not while the court of Trojan-9 sits
      // ด่านเทวดาโซนไทยเริ่มหลังตัดสินคดีขอทานในวัดแล้วเท่านั้น (คดีนั้นรอประตูสวรรค์ — applyVerdict เป็นคนเปิดด่าน)
      if (zone === 'th' && ev.k === 'devaTest' && !this.devaVisits.th) continue;
      // Z1-EVENTS: Hanuman descends only after Sita's hearing is closed (resolveSitaCase)
      if (zone === 'th' && ev.k === 'sitaHanuman' && !this.storyCaseDone[EVENT_AFTER_CASE.sitaHanuman]) continue;
      // T5'/1: Khun Phaen comes down only once Lady Wanthong has been ruled (wanthongAfterVerdict)
      if (zone === 'th' && ev.k === 'khunPhaen' && !this.storyCaseDone[EVENT_AFTER_CASE.khunPhaen]) continue;
      // Z2-EVENTS: Wukong comes down only once the old ape's case is judged (z2AfterVerdict)
      if (zone === 'asia' && ['asiaWukong','asiaOrochi'].includes(ev.k) && !this.storyCaseDone[EVENT_AFTER_CASE[ev.k]]) continue;
      if (zone === 'west' && ev.k === LOKI.eventKey && !this.storyCaseDone[LOKI.caseKey]) continue;   // T7b/3: Loki shows himself only once the priest has been ruled
      if (signalRequirements(this,ev,zone)) {
        states[ev.k] = 'pending';
        if (zone === this.zone && ev.k === 'asiaPrisonFire') {
          const st = this.stations.find(s => s.def.k === 'tarang' && !s.build);
          if (st) { st.fire = MOB.burnMax; this.burnDown(st); }
        }
      }
    }
    if (zone === 'west') {
      if (['pending','active'].includes(states.westVampireBreach)) this.westFreezeAt ||= Date.now();
      if (states.westVampireBreach === 'pending' && zone === this.zone) this.queueStory(Z3_FRONTIER.freezeStory);   // T7/2 (Rae 2.3): the square falls silent (N5-1 is the event alert that follows)
      if (states.westDevaTest === 'pending' && !this.devaVisits.west)
        this.devaVisits.west = { phase:'descending', elapsed:0 };
    }
    if (zone === 'cyberhell' && states.cyberRescue === 'pending') {
      const visit = this.devaVisits.cyberhell ||= { phase:this.storySeen['deva-cyberhell'] ? 'waiting' : 'intro' };
      if (zone === this.zone && visit.phase === 'intro') this.queueStory('deva-cyberhell');
    }
    unlockQuestPorts(this);
    if(zone===this.zone)refreshSignalClose(this);
    return states;
  },
  zoneEventFoes(ev, wave = 1) {
    if (ev.k === Z3_FRONTIER.eventKey && wave === Z3_FRONTIER.hypnosisWave) {
      // T7/2 (Rae R2 C 2.1 + owner 19 Nov): wave 4 is a FIXED team under Valdric's spell - Poena + Noir + Nira + Cerberus (green eyes). Van Helsing is not touched and fights beside Yama.
      return Z3_HYPNO_TEAM.map((c, i) => {
        const hp = scaleFoeHp('west', c.k === 'cerberus' ? 85 : 65, 'event');
        return { id:`west-hypnotized-${i}`, who:`${getLang() === 'en' ? c.en : c.th} · ${langPick(Z3_FRONTIER_TEXT.hypnoFoe)}`, sub:langPick(Z3_FRONTIER_TEXT.banners).split('\n')[3], sp:c.sp,
          crewK:c.k, controlled:true, boss:false, hp, maxHp:hp, atk:scaleFoeAtk('west', c.k === 'cerberus' ? [12,18] : [10,15], 'event'), stun:0, confuse:0 };
      });
    }
    const groups = ev.mode === 'waves' ? ev.waves[wave - 1] : ev.foes || [ev.foe];
    const zone = Object.keys(ZONE_EVENTS).find(z => ZONE_EVENTS[z].includes(ev)) || this.zone;
    return (groups || []).flatMap((entry, group) => Array.from({ length:entry.count || 1 }, (_, i) => {
      const mob = MOB.kinds[entry.kind ?? 0];
      const kindOf = entry.boss ? 'boss' : 'event';   // ชุด 28B
      const hp = scaleFoeHp(zone, entry.hp, kindOf);
      const reaper = entry.controlledCrew && CREW.find(c=>c.k===entry.controlledCrew);
      const name = (getLang() === 'en' && entry.nameEn) || (reaper ? crewName(reaper,zone) : entry.name);
      return { id:`${ev.k}-${wave}-${group}-${i}`, who:entry.sp === 'boss-tester-cyberhell' ? `ลูเมน-${String(i + 1).padStart(2,'0')}` : name || (mob.nameKey ? t(mob.nameKey) : mob.name),
        sub:ev.bossApart && entry.boss ? t('event.frontierBreach.bossSub') : ev.banners ? (getLang() === 'en' ? ev.banners.en : ev.banners.th)[wave - 1] : ev.mode === 'waves' ? `ระลอก ${wave}/${ev.bossApart ? ev.waves.length - 1 : ev.waves.length}` : '',
        sp:entry.sp || mob.img, boss:!!entry.boss, hypno:!!entry.hypno, ...((entry.skillsEach ? entry.skillsEach[i] : entry.skills) ? { skills:structuredClone(entry.skillsEach ? entry.skillsEach[i] : entry.skills) } : {}), ...(entry.partyScale ? { partyScale:structuredClone(entry.partyScale) } : {}),
        hp, maxHp:hp, atk:scaleFoeAtk(zone, entry.atk, kindOf), stun:ev.signal && entry.boss && !entry.ignoresSignalCall && this.signalChoices[ev.k]==='call' ? 1 : 0, confuse:0 };
    }));
  },
  zoneEventMissingItem(key) {
    const item = ZONE_EVENTS[this.zone]?.find(event => event.k === key)?.requiresItem;
    return item && !(this.inventory[item] > 0) ? item : null;
  },
  startZoneEvent(key, signalChoice = null, replayColosseum = false) {
    if (bossJusticeActive(this) || this.zoneEventMissingItem(key)) return null;
    const zone = key === 'asiaOrochi' && this.orochi.route === 'archive' ? 'asia' : this.zone;
    if (key === 'asiaOrochi' && (this.pendingRecovery || !this.orochiRevealed())) return null;
    const ev = (ZONE_EVENTS[zone] || []).find(e => e.k === key);
    if (key === 'cyberFinal') return this.startFinalEncounter();
    if (!ev || this.battle || this.over) return null;
    if (replayColosseum ? !ev.colBout || !this.colosseumReplayDue() : this.zoneEventStatus(key, zone) !== 'pending') return null;
    if (ev.returnCave && (!this.walkBackReady('asia') || !walkBackCavePending(this) || !this.storySeen[Z4G_KEYS.caveOpen])) return null;
    if (ev.returnGuard && (!this.returnGuardAtGate() || !this.storySeen[Z4G_KEYS.guardStory[this.zone]])) return null;
    if (ev.signal && returnGuardPending(this)) return null;
    if(ev.signal && (ev.mode==='story' || !signalRequirements(this,ev) || !this.storySeen[signalStory(key,'open')] || !['call','rush'].includes(signalChoice || this.signalChoices[key]))) return null;
    if(ev.signal)this.signalChoices[key]=signalChoice || this.signalChoices[key];
    const foes = this.zoneEventFoes(ev, 1);
    if (!foes.length) return null;
    const state = this.zoneEvents[zone];
    if (!replayColosseum) {
      // Starting directly replaces the alert dialog, bypassing its dismiss handler.
      // waitingEvents needs this acknowledgement on loss or mid-fight reload.
      this.eventMapClosed[`${zone}:${key}`] = true;
      state[key] = 'active';
    }
    this.fights++;
    if (key === 'westVampireBreach' && !this.guard) {   // T7/2: Van Helsing steps in as the Guard of this fight; he stays only if it is won (benchLockedGuard)
      this.guard = actorFromLegacy({ x:GUARD_POST[0], y:GUARD_POST[1] }, 'west', 'guard'); this.guard.breachGuest = true; syncRoster(this);
    }
    // 29C: ศึกระลอกชายแดนใช้ทีมที่จัดไว้ในหน้าต่างเตรียมทีมที่ชายแดน (เดิมใช้ทีมของโต๊ะนิรา ทำให้ที่เลือกไว้ไม่มีผล)
    const frontierTeam = ev.team === 'frontier'
      ? this.frontierOf().team.filter(k => this.crewHelpers().some(c => c.k === k)) : [];
    if (key === Z4T.eventKey && !this.guard) {   // T8b/2: WATSON-03 steps out as the Guard of this fight; he stays only if it is won (benchLockedGuard)
      this.guard = actorFromLegacy({ x:GUARD_POST[0], y:GUARD_POST[1] }, 'cyberhell', 'guard'); this.guard.breachGuest = true; syncRoster(this);
    }
    if (key === 'westVampireBreach' && !frontierTeam.length) frontierTeam.push(...this.crewHelpers().slice(0,2).map(c => c.k));
    this.battle = prepareBattle({ kind:'zoneEvent', eventKey:key, zone, replayColosseum,
      ...(key === 'westHypnotized' ? { team:['taan'] } : key === 'cyberFinal' ? { team:this.finalPartyCrew().filter(c => !this.finalTeamWhy(c)).map(c => c.id).slice(0, this.teamLimits.finalTeamMax) }
        : frontierTeam.length ? { team:[...frontierTeam] } : {}),
      wave:1, pendingWave:null, foes, selectedFoeId:foes[0].id,
      who:foes[0].who, sub:foes[0].sub, sp:foes[0].sp,
      youHp:Math.max(28, Math.round(this.hp)), youMax:this.hpMax,
      turn:1, over:null, log:[], dmg:null, talk:evLines(ev).start || (this.zone==='th' && getLang()==='en' && (ev.banner?.en || ev.alert?.en)) || ev.banner?.th || ev.alert.th, ...(evLines(ev).half ? { halfLine:evLines(ev).half } : {}), ...(evLines(ev).first ? { firstLine:evLines(ev).first } : {}) });
    if (ev.team === 'frontier' || ev.returnGuard) this.battle.borderCourt = true;   // FB13-EV3: fought at this zone's border gate - its backdrop, not the judgment dais
    if (key === Z4L.eventKey) Object.assign(this.battle, { expeditionParty:true, home67Guest:true, guardGuest:false });   // T8b/6 (Rae D 9.1): Yama + Nira + HOME-67 (the Guard is not in this one)
    if (key === Z4S.eventKey) Object.assign(this.battle, { expeditionParty:true, home67Guest:false, guardGuest:!!this.guard });   // T8b/5 (Rae D 6.1): Yama + Nira + WATSON-03 - HOME-67 stands behind Yama and does not fight
    if (key === Z4T.eventKey) Object.assign(this.battle, { expeditionParty:true, home67Guest:true, guardGuest:!!this.guard });   // T8b/2 (Rae D 4.1): Yama + Nira + HOME-67 (from the pier, for this fight only) + WATSON-03
    if (ev.returnCave) {
      Object.assign(this.battle, { expeditionParty:true, home67Guest:false, guardGuest:false, sceneBiome:'water-cave', heroOutfit:'asia' });
    }
    if (ev.returnGuard || (ev.signal && RETURN_GUARD_EVENTS[this.zone])) {
      // FB3-L2 / FB3-L3 (owner 26 Nov): at the gate of a seized zone the team is Yama + Nira only (the reapers are controlled); once Nira has freed the Guard (the returnGuard duel is won - startZoneEvent refuses
      // the lord's fight before that) he stands with them against the lord and the controlled reapers
      Object.assign(this.battle, { expeditionParty:true, home67Guest:false, guardGuest:!ev.returnGuard && actorStanding(this.guard), sceneBiome:'border' });
    }
    if (key === 'westVampireBreach') this.battle.talk = langPick(Z3_FRONTIER_TEXT.between.start);   // T7/2: Van Helsing, who stands beside Yama from the first wave (he is the guest Guard of this fight)
    if (key === 'cyberRescue') (this.devaVisits.cyberhell ||= {}).phase = 'fighting';
    if (key === 'westDevaTest') (this.devaVisits.west ||= {}).phase = 'fighting';
    if(ev.signal)this.battle.signalChoice=this.signalChoices[key];
    if (ev.gate) this.battle.expeditionParty = bossGuideFollowing(this);   // T5'/4: Yama + Nira + Yomathat fight together (D7)
    this.prepareEncounter(); this.save(); this.onChange(); return this.battle;
  },
  // ---------- G3b · ประลองปีศาจชายแดน 10 wave + อาวุธประจำโซน ----------
  // หลังชนะบอสชายแดนในเนื้อเรื่อง บอสโซนนั้นไปยืนในฉากชายแดน (CHALLENGE_STAND) คุยได้ · ชนะครบ 10 wave ได้อาวุธประจำโซน
  // ใช้ศึกแบบ zoneEvent เดิม (ZONE_EVENTS[zone] ตัวที่ challenge:true) แต่ไม่ผ่านสถานะ pending/active ของอีเวนต์เนื้อเรื่อง
  // ความคืบหน้าอยู่ที่ this.challenge[zone] เท่านั้น: checkpoint = wave ที่ผ่านจุดพักแล้ว · paidWave = wave ที่จ่ายรางวัลแล้ว · wins = ชนะครบกี่ครั้ง
  challengeOf(zone = this.zone) {
    return (this.challenge[zone] ||= { checkpoint:0, paidWave:0, wins:0 });
  },
  challengeEvent(zone = this.zone) {
    return (ZONE_EVENTS[zone] || []).find(e => e.challenge) || null;
  },
  /** บอสชายแดนของโซนนี้ปลดล็อกในฉากชายแดนแล้วไหม = ชนะบอสชายแดนในเนื้อเรื่องของโซนนั้นแล้ว */
  challengeUnlocked(zone = this.zone) {
    // FB6-EV14b: beaten, he has left the arena. Owner 23 Dec: walked past without a fight, he is gone too once the cave has shown him in the cage.
    // Freed at the end of the walk back (signalTh), he stands there again for the player who never beat him: his blade has no other source.
    if (CHALLENGE_BOSS_LEAVES[zone] && (this.challengeDone(zone) ||
      this.storySeen[YOMATHAT.fatherStory] && this.zoneEvents[zone]?.[SIGNAL_KEYS[zone]] !== 'cleared')) return false;
    return this.zoneEvents[zone]?.[CHALLENGE_STORY_KEY[zone]] === 'cleared';
  },
  /** Owner 23 Dec: at the end of the story Nira says once that Tanthasura waits in the arena again (never beaten = his blade is still to be won). */
  arenaReturnNotice() {
    if (this.zoneEvents.th?.[SIGNAL_KEYS.th] === 'cleared' && this.challengeUnlocked('th')) this.queueNotice(Z4G_KEYS.arenaBack);
  },
  challengeDone(zone = this.zone) { return (this.challenge[zone]?.wins || 0) > 0; },
  challengeCanTalk(frontierPlayer) {
    const routeId=dungeonStatus(this)?.route.id;
    const refuge=routeChallengeCamp(routeId)||routeCaptainCave(routeId);
    if(challengeCampForZone(this.zone)||captainCaveForZone(this.zone)){
      const p=this.zoneTravel?.active?.position;
      return !!(!frontierPlayer&&!this.battle&&!this.over&&!this.pendingRecovery&&!bossJusticeActive(this)&&
        this.challengeUnlocked()&&refuge&&(!refuge.zone||refuge.zone===this.zone)&&p&&
        Math.hypot(p.x-refuge.position[0],p.y-refuge.position[1])<=refuge.interactReach);
    }
    return !this.battle && !this.over && !this.pendingRecovery && this.challengeUnlocked() &&
      !!frontierPlayer && Math.hypot(frontierPlayer.x - CHALLENGE_STAND[this.zone].x, frontierPlayer.y - CHALLENGE_STAND[this.zone].y) <= .09;
  },
  /** wave ที่จะเริ่มเมื่อกดประลอง — ผ่านจุดพักแล้วแพ้ทีหลัง = เริ่มที่ wave ถัดจากจุดพัก */
  challengeStartWave(zone = this.zone) {
    return Math.min(this.challengeEvent(zone)?.waves.length || 1, (this.challenge[zone]?.checkpoint || 0) + 1);
  },
  startChallenge() {
    if (bossJusticeActive(this)) return null;
    const zone = this.zone, ev = this.challengeEvent(zone);
    if (!ev || this.battle || this.over || !this.challengeUnlocked(zone)) return null;
    const st = this.challengeOf(zone), wave = this.challengeStartWave(zone);
    const foes = this.zoneEventFoes(ev, wave);
    if (!foes.length) return null;
    this.fights++;
    // ทีมที่จัดไว้ที่ชายแดน (ถ้ามี) ไม่งั้นใช้ทีมปกติของเกม — เหมือนศึกระลอกชายแดนเดิม
    const team = this.frontierOf().team.filter(k => this.crewHelpers().some(c => c.k === k));
    const camp = routeChallengeCamp(dungeonStatus(this)?.route.id);
    this.battle = prepareBattle({ ...(zone==='th'?{sceneBiome:'border'}:{}), kind:'zoneEvent', eventKey:ev.k, zone, challenge:true, rematch:st.wins > 0,
      worldBackground:camp?.battleBackground,
      expeditionParty:!!this.zoneTravel?.active&&bossGuideFollowing(this),
      ...(team.length ? { team:[...team] } : {}), bg:artUrl('BG-Frontier', 'webp', zone),
      wave, startWave:wave, pendingWave:null, foes, selectedFoeId:foes[0].id, who:foes[0].who, sub:foes[0].sub, sp:foes[0].sp,
      youHp:Math.max(28, Math.round(this.hp)), youMax:this.hpMax,
      turn:1, over:null, log:[], dmg:null, talk:t(`challenge.${zone}.invite`), waveGain:{ coin:0, items:{} } });
    this.prepareEncounter(); this.save(); this.onChange();
    return this.battle;
  },
  /** จบหนึ่ง wave ของการประลอง (เรียกตอนตั้ง pendingWave) — จ่ายรางวัลรายระลอกครั้งแรกเท่านั้น · จุดพักบันทึกถาวร */
  challengeWaveCleared(B) {
    const ev = this.challengeEvent(B.zone), st = this.challengeOf(B.zone);
    if (!ev || B.rematch || B.wave <= st.paidWave) { if (B.wave >= CHALLENGE_REST_WAVE) st.checkpoint = Math.max(st.checkpoint || 0, CHALLENGE_REST_WAVE); this.save(); return; }
    const coin = ev.waveCoin?.[B.wave - 1] || 0;
    if (coin) { this.coin += coin; B.waveGain.coin += coin; }
    if (B.wave === CHALLENGE_REST_WAVE) {                      // ของกลางทางที่จุดพัก (น้ำมนต์ เหมือน waveRewards ของศึกสุดท้าย)
      this.inventory.holyWater = (this.inventory.holyWater || 0) + 1;
      B.waveGain.items.holyWater = (B.waveGain.items.holyWater || 0) + 1;
    }
    st.paidWave = Math.max(st.paidWave || 0, B.wave);
    if (B.wave >= CHALLENGE_REST_WAVE) st.checkpoint = Math.max(st.checkpoint || 0, CHALLENGE_REST_WAVE);
    this.save();
  },
  /** ชนะครบ 10 wave — ครั้งแรกได้อาวุธ · ครั้งต่อไปได้เบี้ยกรรมครึ่งหนึ่ง + วัตถุดิบชายแดน */
  winChallenge(B, say = () => {}) {
    const ev = this.challengeEvent(B.zone), st = this.challengeOf(B.zone), w = ev.reward.weapon;
    st.checkpoint = 0; st.wins++;
    if (!B.rematch) {
      this.weapons.owned[w] = true;
      this.coin += ev.reward.coin;
      B.reward = { coin:ev.reward.coin + (B.waveGain?.coin || 0), weapon:w };
      this.queueStory(`weapon-${w}`);
    } else {
      const firstClearCoin = ev.reward.coin + (ev.waveCoin || []).reduce((a, c) => a + c, 0);
      const coin = Math.round(firstClearCoin * CHALLENGE_REPLAY.coinShare);
      this.coin += coin;
      const drops = [];
      for (let i = 0; i < CHALLENGE_REPLAY.drops; i++) {
        const item = pick(FRONTIER.drops);
        this.inventory[item] = (this.inventory[item] || 0) + 1; drops.push(item);
      }
      B.reward = { coin, drops };
    }
    say(t(`challenge.${B.zone}.${B.rematch ? 'invite' : 'win'}`));
    this.log(`⚔️ ${t('challenge.title')} — ${B.rematch ? t('challenge.log.rematchWin') : t('challenge.log.firstWin')}`, 'good');
  },
  /** แพ้การประลอง — บารมี -8 (แบบ lose.hp) · ความคืบหน้าจุดพักไม่หาย · ไม่มีสถานะ pending ให้ตกค้าง */
  loseChallenge(B, say = () => {}) {
    const ev = this.challengeEvent(B.zone);
    this.hp = Math.max(1, this.hp - (ev?.lose?.hp || 8));
    say(t(`challenge.${B.zone}.lose`));         // บทพูดแพ้แสดงที่หน้าจบศึก (ui.js challengeLine) ไม่ซ้ำในกล่องพูดกลางจอ
  },
  grantFaFuen() { return this.grantEventWeapon('fafuen'); },
  // The caller saves the reward, notice and completed scene in one snapshot.
  grantEventReward(collection, id, value, notice) {
    if (collection[id]) return false;
    collection[id] = value;
    if (notice) this.queueNotice(notice);
    return true;
  },
  grantEventWeapon(id) {
    return WEAPONS[id]?.source === 'event' &&
      this.grantEventReward(this.weapons.owned, id, true, `weapon-${id}-received`);
  },
  grantKeepsake(id, retroactive = false) {
    if (!keepsakeIds.includes(id) || !this.grantEventReward(this.keepsakes, id, 'bag',
      retroactive ? null : `keepsake-${id}-received`)) return false;
    const note = `keepsake.${id}.journal`;
    if (!(this.journalNotes ||= []).includes(note)) this.journalNotes.push(note);
    return true;
  },
  equipWeapon(id) {
    if (id !== null && !this.weapons.owned[id]) return false;
    this.weapons.equipped = id;
    this.save(); this.onChange();
    return true;
  },
  /** ไฟที่ติดบนศัตรู (อาวุธ fang ของโซน 1): ลวกต่อเทิร์นตามที่ติดไว้ · ignite = ติดไฟใหม่จากฟาดนี้ (ยังไม่ลวกในตานี้) */
  tickFoeBurn(B, target, ignite) {
    const out = [];
    for (const f of B.foes) {
      if (f.hp > 0 && f.burn?.turns > 0) {
        const damage = Math.min(f.hp, burnTickDamage(f.burn));
        f.hp -= damage; f.burn.turns--; out.push({ id:f.id, damage });
        if (f.burn.turns <= 0) delete f.burn;
      }
    }
    if (ignite && target.hp > 0) target.burn = makeFoeBurn(ignite, this.foeActsPerRound(target.id));   // T1c: lasts its rounds (x the foe's turns per round) but the TOTAL stays what it was before F3
    if (!B.foes.some(f => f.id === B.selectedFoeId && f.hp > 0)) {
      const next = B.foes.find(f => f.hp > 0);
      if (next) B.selectedFoeId = next.id;
    }
    return out;
  },
  finalEventState() {
    this.finalEvent ||= migrateFinalEvent(this);
    if(!signalReady(this) && ['locked','ready'].includes(this.finalEvent.phase) && !this.gameCompleted && !this.battle && !this.finalEvent.minionsCleared &&
        !this.finalEvent.rulersCleared?.length) {
      this.finalEvent.phase='locked';this.finalEvent.presentation=null;
    }
    if (signalReady(this) && this.finalEvent.phase === 'locked' && ['pending','active'].includes(this.zoneEventStatus('cyberFinal')))
      this.finalEvent.phase = 'ready';
    return this.finalEvent;
  },
  finalEventOnMap() {
    return this.zone === 'cyberhell' && !['locked','completed','justice'].includes(this.finalEventState().phase);
  },
  persistFinalEvent() {
    const ok = this.save();
    this.finalSaveFailed = typeof localStorage !== 'undefined' && !ok;
    if (this.finalSaveFailed) this.log('บันทึกศึกสุดท้ายไม่สำเร็จ กรุณาลองบันทึกอีกครั้งก่อนดำเนินต่อ', 'bad');
    return !this.finalSaveFailed;
  },
  startFinalEncounter(id = null) {
    if (bossJusticeActive(this)) return null;
    if (!signalReady(this) || this.gameCompleted || this.zone !== 'cyberhell' || this.battle || this.over || this.pendingReward || this.pendingRecovery) return null;
    const s = this.finalEventState(), next = nextFinalEncounter(s);
    if (s.presentation || !next || (id && id !== next) || !this.persistFinalEvent()) return null;
    id = next;
    const ev = ZONE_EVENTS.cyberhell.find(e => e.k === 'cyberFinal');
    const wave = id === 'boss' ? MINION_WAVES + 5 : id.startsWith('minion:') ? Number(id.split(':')[1]) : MINION_WAVES + 1 + RULER_ORDER.indexOf(id.split(':')[1]);   // T8d: 3 minion waves, then the 4 rulers, then the boss
    const adds = id === 'boss' ? FINAL_EVENT.bossAdds : id.startsWith('ruler:') ? FINAL_EVENT.rulerAdds[wave - MINION_WAVES - 1] : 0;
    const groups = [...ev.waves[wave - 1], ...(adds ? [{ ...FINAL_EVENT.add, count:adds }] : [])];
    const foes = this.zoneEventFoes({ ...ev, mode:'encounter', foes:groups }, wave);
    s.activeEncounter = id;
    s.phase = id === 'boss' ? 'finalBoss' : id.startsWith('ruler:') ? 'rulerBattle' : 'minions';
    this.zoneEvents.cyberhell.cyberFinal = 'active'; this.fights++;
    const clockGroup = id.startsWith('minion:') ? 'minions' : id.startsWith('ruler:') ? 'rulers' : 'boss';
    this.battle = prepareBattle({ kind:'zoneEvent', eventKey:'cyberFinal', encounter:id, zone:this.zone,
      clockUsed:!!s.clockUsedByGroup?.[clockGroup],
      teamReadyTurn:s.teamCooldownTurns || 0,
      team:this.finalPartyCrew().filter(c => !this.finalTeamWhy(c)).map(c => c.id).slice(0,this.teamLimits.finalTeamMax),
      wave, pendingWave:null, foes, selectedFoeId:foes[0].id, who:foes[0].who, sp:foes[0].sp,
      sub:id.startsWith('minion:') ? `ระลอก ${wave}/${MINION_WAVES}` : '', youHp:Math.max(1,Math.round(this.hp)), youMax:this.hpMax,
      turn:1, over:null, log:[], dmg:null,
      // T8d (Rae 8.4 / 8.5 / NF-3): a possessed lord speaks in his own broken voice, Archon-Zero his lines (+ the half-way ones); a minion wave carries the banner
      talk:id.startsWith('ruler:') ? langPick(Z4H_RULER_START[id.split(':')[1]]) : id === 'boss' ? langPick(Z4H_DUEL.start) : finalBannerLabel(id, wave, getLang()),
      ...(id === 'boss' ? { halfLine:langPick(Z4H_DUEL.half) } : {}),
      // API callers and old battles retain their interlude; map choreography marks it seen first.
      // T8d: the opening scene (z4-final-open) replaces the old 'cyber-approach' before wave 1 (that one now plays AFTER wave 3)
      storyInterlude:wave === 1 && !s.openSeen ? 'z4-final-open' : id === 'boss' && !s.duelSeen ? 'cyber-duel' : null });
    if (wave === 1) s.openSeen = s.warpDone = true;
    this.prepareEncounter(); this.persistFinalEvent(); this.onChange(); return this.battle;
  },
  acknowledgeFinalReward() {
    if (this.battle) return false;
    const s = this.finalEventState(), paidFor = s.pendingReward?.encounter;
    if (!this.persistFinalEvent() || !acknowledgeFinalReward(s)) return false;
    this.pendingReward = null;
    if (paidFor?.startsWith('ruler:')) this.queueStory(Z4H.rulerFree[paidFor.split(':')[1]]);   // T8d (Rae 8.4): the lord's thanks once the green lines are cut
    if (s.phase === 'reinforcementCutscene') {
      if (!s.approachSeen) this.queueStory('cyber-approach');   // T8d (Rae 8.1): "three waves down, and still so many servants" - after the THIRD wave, then the reinforcements
      if (s.choreography) s.presentation = s.approachSeen ? 'reinforcementIntro' : 'approach';
      this.queueStory('cyber-reinforcements');
    } else if (s.phase === 'bossReady' && s.choreography && !s.duelSeen) {
      s.presentation = 'duel'; this.queueStory('cyber-duel');
    }
    this.persistFinalEvent(); return true;
  },
  completeFinalReinforcements() {
    const s = this.finalEventState();
    if (s.phase !== 'reinforcementCutscene' || s.pendingReward) return false;
    s.reinforcementsSeen = true;
    s.phase = s.rulersCleared.length === 4 ? 'bossReady' : 'staging';
    if (s.choreography) s.presentation = 'reinforcementMap';
    s.stagingPosition = { x:this.player.x, y:this.player.y };
    this.persistFinalEvent(); return true;
  },
  beginFinalArrival() {
    if (this.zone !== 'cyberhell' || this.battle || this.over || this.pendingReward) return false;
    const s = this.finalEventState();
    if (['locked','completed','ending','reward'].includes(s.phase) || s.presentation) return false;
    s.choreography = true;
    if (s.minionsCleared === 0 && !s.openSeen && !s.warpDone) {
      s.presentation = 'warp'; s.warpElapsed = 0;
      // A fixed walkable staging spot puts the appearing army in front of Yama.
      Object.assign(this.player, { x:1700, y:980, tx:null, ty:null, path:null });
    } else if (s.minionsCleared === MINION_WAVES && !s.reinforcementsSeen) {
      s.phase = 'reinforcementCutscene'; s.presentation = s.approachSeen ? 'reinforcementIntro' : 'approach';
      if (!s.approachSeen) this.queueStory('cyber-approach');   // T8d: "three waves down" first (after the third wave, not before the first)
      this.queueStory('cyber-reinforcements');
    } else if (s.reinforcementsSeen && !s.controlSeen && s.rulersCleared.length < 4) {
      s.presentation = 'control'; this.queueStory('cyber-control');
    } else if (s.rulersCleared.length === 4 && !s.duelSeen) {
      s.presentation = 'duel'; this.queueStory('cyber-duel');
    } else return false;
    this.save(); return true;
  },
  advanceFinalArrival(dt) {
    const s = this.finalEventState();
    if (this.zone !== 'cyberhell' || s.presentation !== 'warp' || this.battle || this.storyQueue.length || !Number.isFinite(dt) || dt <= 0) return;
    s.warpElapsed = Math.min(1200, (s.warpElapsed || 0) + dt);
    if (s.warpElapsed === 1200) {   // T8d: the army stands in front of him - NF-2 ("The Final Chapter": Begin / Not yet) asks; Begin plays z4-final-open
      s.presentation = 'gate'; s.warpDone = true; this.save(); this.onChange();
    }
  },
  /** T8d (Rae NF-2, "Begin"): z4-final-open (2 pages), then the first wave is up to the player (the preparation window with a fight button) */
  beginFinalChapter() {
    const s = this.finalEventState();
    if (this.zone !== 'cyberhell' || this.battle || this.over || this.pendingReward || s.openSeen || s.minionsCleared > 0) return false;
    if (s.presentation !== 'gate' && (s.presentation || nextFinalEncounter(s) !== 'minion:1')) return false;
    s.presentation = 'opening'; s.warpDone = true; this.queueStory('z4-final-open'); this.save(); this.onChange(); return true;
  },
  /** T8d (NF-2, "Not yet"): the player goes to rest / shop first; the window comes back when they walk up to the army again */
  declineFinalChapter() {
    const s = this.finalEventState();
    if (s.presentation !== 'gate') return false;
    s.presentation = null; s.warpDone = true; this.save(); this.onChange(); return true;
  },
  continueFinalMapScene() {
    const s = this.finalEventState();
    if (s.presentation !== 'reinforcementMap' || this.battle) return false;
    s.presentation = 'reinforcementAdvance';
    this.queueStory('cyber-reinforcements-advance'); this.save(); this.onChange(); return true;
  },
  dismissFinalPreparation() {
    const s = this.finalEventState();
    if (s.presentation !== 'prepare') return false;
    s.presentation = null; this.save(); return true;
  },
  zoneEventRestReady() {
    const b = this.battle;
    const ev = b?.kind === 'zoneEvent' && ZONE_EVENTS[b.zone]?.find(e => e.k === b.eventKey);
    return !!(ev && !b.over && b.foes.every(f => f.hp <= 0) && ev.restBeforeWaves?.includes(b.pendingWave));
  },
  advanceZoneEventWave(resume = false) {
    const b = this.battle;
    if (this.isFinalBattle(b)) return false;
    if (b?.kind !== 'zoneEvent' || b.over || !b.pendingWave || b.pendingWave !== b.wave + 1) return false;
    const ev = ZONE_EVENTS[b.zone]?.find(e => e.k === b.eventKey);
    if (!ev?.waves?.[b.pendingWave - 1]) return false;
    // Animation callbacks cannot skip the two rest stops. Only the player's
    // explicit continue button resumes a completed combat stage.
    if (this.zoneEventRestReady() && !resume) return false;
    b.wave = b.pendingWave; b.pendingWave = null;
    if (ev.k === Z3_FRONTIER.eventKey) {
      if (b.wave === Z3_FRONTIER.hypnosisWave) {   // T7/2: the hypnosis scene, then our helpers stand aside (their place is the fixed wave-4 foes); the Guard (Van Helsing) is not touched
        b.hypnosisAbsentBefore = [...(b.absentActors || [])];
        b.absentActors = [...new Set([...b.hypnosisAbsentBefore, ...this.battleCrew().map(c => c.id).filter(Boolean)])];
        b.storyInterlude = 'west-hypnosis';
      } else if (b.wave === Z3_FRONTIER.hypnosisWave + 1 && b.hypnosisAbsentBefore) b.absentActors = b.hypnosisAbsentBefore;
    }
    b.foes = this.zoneEventFoes(ev, b.wave);
    b.selectedFoeId = b.foes[0].id; b.counterIndex = 0;
    b.who = b.foes[0].who; b.sub = b.foes[0].sub; b.sp = b.foes[0].sp;
    b.youHp = Math.min(b.youMax, b.youHp + (ev.betweenWaveHeal || 0));
    b.dmg = null; b.mid = null; b.helper = null;
    b.talk = `${ev.title.th} — ระลอก ${b.wave}/${ev.bossApart ? ev.waves.length - 1 : ev.waves.length}`;
    // Z2-EVENTS (Rae 3.3 / 3.5): Nira reads the field between the waves; Akura speaks when his row comes
    if (ev.k === 'asiaRageBreach') b.talk = b.wave === 2 ? Z2_TEXT.breach.afterWave1 : b.wave === 3 ? Z2_TEXT.breach.afterWave2 : b.foes.some(f => f.boss) ? Z2_TEXT.breach.lines.start : b.talk;
    if (ev.k === Z4T.eventKey) b.talk = langPick(Z4T_TEXT.between[`afterWave${b.wave - 1}`]) || b.talk;   // T8b/2 (Rae D 4.3): Nira after waves 1, 3 and 4, WATSON-03 after wave 2
    if (ev.k === 'westVampireBreach') {   // T7/2 (Rae 2.4 / 2.6): Nira and Van Helsing between the waves, the wake-up lines after the team, Valdric's first line; his half-way line (+ Van Helsing's) is set for the boss row
      const lines = Z3_FRONTIER_TEXT.between;
      b.talk = b.wave === 2 ? langPick(lines[1]) : b.wave === 3 ? langPick(lines[2]) : b.wave === 4 ? langPick(Z3_FRONTIER_TEXT.banners).split('\n')[3] : `${langPick(lines[4])}\n${langPick(Z3_FRONTIER_TEXT.valdricStart)}`;
      if (b.wave === 5) { b.halfLine = `${langPick(Z3_FRONTIER_TEXT.valdricHalf)}\n${langPick(Z3_FRONTIER_TEXT.vhHalf)}`; b.halfSaid = false; }
    }
    this.onChange(); return true;
  },
  // EV15: the on-screen hit is nonlethal. Only the existing finale strike settles rewards.
  hitYomathatWithFlame() {
    const b = this.battle;
    if (b?.storyInterlude !== 'th' || b.finaleMove !== 'flameCharge' || b.breachFinale !== 'ready' || b.flameHit || b.over) return false;
    const boss = b.foes.find(f => f.boss && f.hp > 0);
    if (!boss) return false;
    const remaining = Math.max(1, Math.floor(Math.min(boss.maxHp * .08, boss.hp / 2)));
    const damage = boss.hp - remaining;
    boss.hp = remaining;
    b.flameHit = true;
    b.dmg = { foe:damage, foeId:boss.id, foeHits:[{ id:boss.id, damage }], you:0 };
    return true;
  },
  completeBattleInterlude() {
    const b=this.battle;
    if (!['west-hypnosis','th-team-judgment-unlock','th','asia-big-fire-unlock',RYUJIN.strikeStory].includes(b?.storyInterlude)) return false;
    if (b.storyInterlude === 'th') this.storySeen.th = true;   // story-th-01..05 were played inside the fight: the win does not queue them again
    b.storyInterlude=null; this.save(); return true;
  },
  startDevaTest() {
    if (bossJusticeActive(this)) return null;
    if (this.zone !== 'th' || this.battle || this.over || this.devaTestStatus() !== 'pending' ||
        this.prisonBreakStatus() !== 'cleared' && this.devaVisits.th?.phase !== 'fighting') return null;
    const event = ZONE_EVENTS.th[2];
    const devaHp = scaleFoeHp('th', event.foe.hp, 'boss');   // ชุด 28B
    const foe = { id:'deva-test', who:BOSS_NAMES.th.tester, sub:t('event.devaTest.sub'),
      sp:event.foe.sp, boss:true, hp:devaHp, maxHp:devaHp,
      atk:event.foe.atk, stun:0, confuse:0, ...(event.foe.skills ? { skills:structuredClone(event.foe.skills) } : {}) };   // BOSS-SKILLS: Arunadet's mirror flash
    this.eventMapClosed['th:devaTest'] = true;
    this.zoneEvents.th.devaTest = 'active';
    this.fights++;
    this.battle = prepareBattle({ kind:'devaTest', zone:'th', foes:[foe],
      who:foe.who, sub:foe.sub, sp:foe.sp,
      youHp:Math.max(28, Math.round(this.hp)), youMax:this.hpMax,
      turn:1, over:null, log:[], dmg:null, talk:t('event.devaTest.alert') });
    this.prepareEncounter(); this.save(); this.onChange();
    return this.battle;
  },
  frontierBreachFoes(wave) {
    const waves = ZONE_EVENTS.th[1].waves, demonWaves = waves.length - 1;   // the last row is the border boss, after the 3 waves
    return waves[wave - 1].flatMap((entry, group) =>
      Array.from({ length:entry.count }, (_, i) => {
        const kind = MOB.kinds[entry.kind ?? 0];
        const boss = !!entry.boss;
        return { id:`breach-${wave}-${group}-${i}`, who:boss ? BOSS_NAMES.th.frontier : kind.name,
          sub:boss ? t('event.frontierBreach.bossSub') : `ระลอก ${wave}/${demonWaves}`,
          sp:boss ? entry.sp : kind.img, boss,
          ...(entry.skills ? { skills:structuredClone(entry.skills) } : {}),   // BOSS-SKILLS: Tanthasura's moves
          hp:scaleFoeHp('th', entry.hp, boss ? 'boss' : 'event'), maxHp:scaleFoeHp('th', entry.hp, boss ? 'boss' : 'event'), atk:entry.atk, stun:0, confuse:0 };
      }));
  },
  startFrontierBreach() {
    if (bossJusticeActive(this)) return null;
    if (this.zone !== 'th' || this.battle || this.over || this.frontierBreachStatus() !== 'pending' ||
        this.devaTestStatus() !== 'cleared') return null;
    const team = this.frontierOf().team.filter(k => this.crewHelpers().some(c => c.k === k));
    if (!team.length) return null;
    const foes = this.frontierBreachFoes(1);
    // The gate keeper steps out to help in this fight (cutscene cut-guard-joins-th). He stays with the team only if it is won.
    if (!this.guard) {
      this.guard = actorFromLegacy({ x:GUARD_POST[0], y:GUARD_POST[1], ...(this.guardReserve || {}) }, 'th', 'guard');
      this.guard.breachGuest = true; syncRoster(this);
    }
    this.eventMapClosed['th:frontierBreach'] = true;
    this.zoneEvents.th.frontierBreach = 'active';
    this.fights++;
    this.battle = prepareBattle({ kind:'frontierBreach', zone:'th', wave:1, pendingWave:null,
      team:[...team], bg:artUrl('BG-Frontier', 'webp', this.zone), foes, selectedFoeId:foes[0].id,
      who:foes[0].who, sp:foes[0].sp, sub:foes[0].sub,
      youHp:Math.max(28, Math.round(this.hp)), youMax:this.hpMax,
      turn:1, over:null, log:[], dmg:null, talk:t('event.frontierBreach.alert') });
    this.prepareEncounter(); this.save(); this.onChange();
    return this.battle;
  },
  advanceFrontierBreachWave() {
    const b = this.battle;
    if (b?.kind !== 'frontierBreach' || b.over || !b.pendingWave || b.pendingWave !== b.wave + 1) return false;
    b.wave = b.pendingWave;
    b.pendingWave = null;
    b.foes = this.frontierBreachFoes(b.wave);
    b.selectedFoeId = b.foes[0].id;
    b.counterIndex = 0;
    b.who = b.foes[0].who; b.sp = b.foes[0].sp; b.sub = b.foes[0].sub;
    b.youHp = Math.min(b.youMax, b.youHp + ZONE_EVENTS.th[1].betweenWaveHeal);
    b.dmg = null; b.mid = null; b.helper = null;
    b.talk = b.foes.some(f => f.boss) ? t('event.frontierBreach.bossLine') : t('event.frontierBreach.next');
    this.onChange();
    return true;
  },
  startPrisonBreak() {
    if (bossJusticeActive(this)) return null;
    if (this.zone !== 'th' || this.battle || this.over || this.prisonBreakStatus() !== 'pending') return null;
    const { sp, count, hp, atk } = ZONE_EVENTS.th[0].foes[0];
    const foes = Array.from({ length:count }, (_, i) => ({
      id:`prison-${i + 1}`, who:t('event.prisonBreak.foe'), sub:`${i + 1}/${count}`,
      sp, hp, maxHp:hp, atk, stun:0, confuse:0
    }));
    this.eventMapClosed['th:prisonBreak'] = true;
    this.zoneEvents.th.prisonBreak = 'active';
    this.fights++;
    this.battle = prepareBattle({ kind:'prisonBreak', foes, selectedFoeId:foes[0].id,
      who:t('event.prisonBreak.foe'), youHp:Math.max(24, Math.round(this.hp)), youMax:this.hpMax,
      turn:1, over:null, log:[], talk:t('event.prisonBreak.alert'), dmg:null });
    this.prepareEncounter(); this.save(); this.onChange();
    return this.battle;
  },
  selectFoe(id) {
    const b = this.battle, foe = b?.foes.find(f => f.id === id && f.hp > 0);
    if (!foe || b.over || b.commandBusy) return false;
    b.selectedFoeId = id;
    this.onChange();
    return true;
  },

  /** เรียกยมทูตในสังกัดมาช่วยหนึ่งที — เสียกำลังใจของเขา แล้วต้องรอรอบ */
  /** ยมทูตที่เรียกมาช่วยในฉากต่อสู้ได้ — คืนทุกคนเสมอ (ยังไม่ปลดล็อกก็โชว์ปุ่มไว้ให้เห็น
   *  ว่ามีของแบบนี้อยู่ · เจ้าของ 10 ก.ย. 2569 นึกว่าไม่มีปุ่มนี้ในฉากสู้กับวิญญาณ) */
  crewHelpers() {
    return this.crew.filter(c => !c.self && actorStanding(c));
  },
  battleCrew() {
    if (isFrontierDuoBattle(this.battle)) {
      const nira = this.crewOf('nira');
      return [nira,bossGuideCombatant(this,!!this.battle.home67Guest)].filter(c=>actorStanding(c)&&!(this.battle.absentActors||[]).includes(c.id));
    }
    const keys = this.battle?.team || this.party?.members || [];
    if (this.isFinalBattle()) return teamIds(keys, this.roster, this.zone)
      .map(id => this.roster[id]).filter(c => actorStanding(c) && !(this.battle?.absentActors || []).includes(c.id)).slice(0, this.partyMax());
    return this.crewHelpers().filter(c => keys.includes(c.k) && !(this.battle?.absentActors || []).includes(c.id)).slice(0, this.partyMax());
  },
  crewCooldown(c, now = Date.now()) {
    return Math.ceil((c?.helpRemainingMs || 0) / 1000);
  },
  crewHelpWhy(c) {
    if (!c || !this.battleCrew().includes(c)) return 'ต้องจัดเข้าทีมก่อนต่อสู้';
    if (this.isFinalBattle() && this.finalTeamWhy(c)) return this.finalTeamWhy(c);
    const remaining = this.crewCooldown(c);
    if (remaining) return `รออีก ${remaining} วินาที`;
    if (c.morale < BATTLE.crewMin) return 'กำลังใจไม่พอ';
    return this.sealWhy(c);   // last: พระคุณปลดปล่อย may still be cast when this is the only thing in the way
  },

  /** ยักษ์ทวารบาล (ข้อ C คุณเป้ 25 ก.ย. 2569) — เข้าช่วยฉากต่อสู้เองอัตโนมัติถ้าจ้างไว้แล้ว
   *  ไม่ต้องจัดเข้าทีม 2 คนเหมือนยมทูต · คูลดาวน์ของตัวเอง (GUARD.battleCd) ดูแบบเดียวกับ crewCooldown */
  guardCooldown(now = Date.now()) {
    return Math.ceil((this.guard?.helpRemainingMs || 0) / 1000);
  },
  /** QUEST-REWARDS: a foe's rope / gauze stops an ally's special for one of its own turns (cleared early by พระคุณปลดปล่อย) */
  sealWhy(actor) {
    const seal = actor && this.battle?.sealed?.[actor.id];
    return seal ? (seal.by === 'rope' ? 'ถูกเชือกรัด ใช้ท่าพิเศษไม่ได้' : 'ถูกผ้าปิดปาก ใช้ท่าพิเศษไม่ได้') : '';
  },
  guardHelpWhy() {
    if (!this.guardActive() || (this.battle?.absentActors || []).includes(this.guard.id)) return 'พักฟื้น / Recovering';
    if (this.guard.morale < GUARD.helpMorale) return 'กำลังใจไม่พอ / Low morale';
    const remaining = this.guardCooldown();
    if (remaining) return `รออีก ${remaining} วินาที`;
    return this.sealWhy(this.guard);
  },

  battleActors() {
    const helper = this.summonedActor();   // FB3-EV5: a helper called from the lamp stands in the team (own turns); it is never a target of the foes (enemyTarget reads battleCrew) and never counts in team-size maths
    return [{ id:'you', k:'yama', name:'ยามา / Yama' }, ...this.battleCrew(),
      ...(this.guardActive() && !(this.battle?.absentActors || []).includes(this.guard.id) ? [this.guard] : []),
      ...(helper ? [helper] : [])];
  },
  /** FB3-EV5: the helper standing in the team now (null when none). `withLeaving` also returns it during its farewell effect (UI only - it has no turn then). */
  summonedActor(withLeaving = false) {
    const s = this.battle?.summoned;
    if (!s || this.battle.over) return null;
    if (s.leaving && !(withLeaving && Date.now() - s.leaving < SUMMON_LEAVE_MS)) return null;
    return helperActor(this, s.key, s);
  },
  /** FB3-EV5: its last act is done - it leaves (the farewell effect plays from `leaving`; it has no turn from now on). */
  dismissSummoned() {
    const B = this.battle, s = B?.summoned;
    if (!s || s.leaving) return false;
    s.leaving = Date.now(); B.summonFarewell = { key:s.key, at:s.leaving };
    this.save(); return true;
  },
  battleTimeline() { return combatTimeline(this); },
  /** F3: how many turns this foe gets in one round (1 = the old rule) - boss moves count their timing in rounds */
  foeActsPerRound(id) { return foeTurnsOf(this, id); },
  currentBattleTurn() { return activeCombatUnit(this); },
  beginBattleTurns() {
    this.prepareEncounter();
    const turn=activeCombatUnit(this);
    if(this.battle.breachFinale==='ready'){this.battle.actorId='you';return turn;}
    if(turn?.side==='ally'&&!this.battle.commandBusy&&!this.battle.turnAction) {
      this.battle.actorId=turn.id;
      // L2: the defend stance lasts until this actor's next turn begins
      if(this.battle.defending?.[turn.id]) delete this.battle.defending[turn.id];
    }
    return turn;
  },
  runEnemyTurn() {
    const b=this.battle,turn=activeCombatUnit(this);
    if(!b||b.over||b.commandBusy||turn?.side!=='foe'||b.breachFinale==='ready')return false;
    b.enemyActorId=turn.id;b.initiativeAction=true;
    let ok;try {ok=this.battleAct('__enemy',{enemyOnly:true});} finally {delete b.initiativeAction;delete b.enemyActorId;}
    if(ok){b.turnAction={...turn};b.commandBusy=true;}return ok;
  },
  /** BOSS-SKILLS: the boss announces a move it will use on its next turn (warning tag on the foe + banner; the player has a whole round to answer). */
  announceFoeSkill(B, foe, plan, say) {
    const sk = skillState(foe), sp = plan.skill, lang = getLang();
    sk.pending = sp.id; sk.pendingLabel = sp.name; sk.pendingAt = plan.turn;
    const text = pickText(sp.warnText, lang) || pickText(sp.name, lang);
    B.skillNotice = { phase:'warn', foeId:foe.id, skillId:sp.id, name:pickText(sp.name, lang), text };
    B.talk = text; say(`⚠ ${foe.who}: ${text}`);
  },
  /** BOSS-SKILLS: a boss turn with no attack in it - the charge turn of a warned move, a summon, or a heal. */
  runFoeSkillTurn(B, foe, plan, say) {
    const sk = skillState(foe), sp = plan.skill, lang = getLang();
    sk.turns = plan.act;
    B.dmg.enemyHits = []; B.dmg.hitActors = []; B.dmg.skillOnly = true;
    if (plan.mode === 'warn') { this.announceFoeSkill(B, foe, plan, say); return; }
    sk.pending = null; sk.pendingLabel = null; sk.pendingAt = null; sk.used[sp.id] = (sk.used[sp.id] || 0) + 1; sk.lastUse[sp.id] = plan.turn;
    const text = pickText(sp.useText, lang);
    B.skillNotice = { phase:'use', foeId:foe.id, skillId:sp.id, name:pickText(sp.name, lang), text };
    if (text) B.talk = text;
    if (sp.kind === 'summon') {
      const zone = B.zone || this.zone;
      const made = summonFoes(B, foe, sp, { scaleHp:hp => scaleFoeHp(zone, hp, 'event'), scaleAtk:atk => scaleFoeAtk(zone, atk, 'event'), lang:getLang() });
      B.dmg.summoned = made.map(f => f.id);
      say(`${foe.who}ใช้${pickText(sp.name, lang)} — เรียก ${made.length} ตนลงสนาม`);
    } else if (sp.kind === 'heal') {
      const gain = Math.min(foe.maxHp - foe.hp, Math.max(1, Math.round(foe.maxHp * (sp.heal?.pct ?? .2))));
      foe.hp += gain; B.dmg.foeHealed = { id:foe.id, amount:gain };
      say(`${foe.who}ใช้${pickText(sp.name, lang)} — ฟื้น ${gain}`);
    }
  },
  selectBattleActor(id) {
    const b = this.battle;
    if (!b || b.over || b.commandBusy || (b.turnQueue && activeCombatUnit(this)?.id !== id) || !this.battleActors().some(c => c.id === id)) return false;
    b.actorId = id; b.command = null; this.onChange(); return true;
  },
  cancelBattleCommand() {
    if (!this.battle || this.battle.commandBusy) return false;
    this.battle.command = null; this.onChange(); return true;
  },
  battleRecipientWhy(k, id) {
    const b = this.battle, c = this.battleActors().find(c => c.id === id);
    if (!b || !c) return 'พักฟื้น / Recovering';
    if (!(this.inventory[k] > 0)) return 'ไม่มีของ / No stock';
    if (id !== 'you' && ITEMS[k]?.mp) return 'เฉพาะยมบาท / Yama only';
    if (k !== 'food' && !ITEMS[k]?.consumable) return 'ใช้ไม่ได้ / Unavailable';
    const hp = id === 'you' ? b.youHp : allyHp(this,c), max = id === 'you' ? b.youMax : allyHpMax(this,c);
    if (k === 'food') return hp >= max && (id === 'you' || (c.hunger ?? 100) >= 100) ? 'เต็มแล้ว / Full' : '';
    return medicineResult(k, hp, max, id === 'you' ? this.mp : 0, id === 'you' ? this.mpMax : 0, 'battle') ? '' : 'เต็มแล้ว / Full';
  },
  /** QUEST-DAM-B: why the Phoenix Feather cannot go to this teammate right now ('' = it can). Battle only · a fallen teammate only · never Yama (he has the Spare Heart) · once per person per fight. */
  phoenixWhy(id) {
    const b = this.battle;
    if (!b || b.over) return t('item.phoenixFeather.battleOnly');
    if (!(this.inventory.phoenixFeather > 0)) return 'ไม่มีของ / No stock';
    if (id === 'you') return t('item.phoenixFeather.noYama');
    const down = this.revivableFallen().find(c => c.id === id);
    if (!down) return this.revivableFallen().length ? t('item.phoenixFeather.notDown') : t('item.phoenixFeather.noneDown');   // a teammate still on his feet is not a receiver
    if (b.phoenixUsed?.[id]) return t('item.phoenixFeather.once');
    return '';
  },
  /** the fallen teammates a feather could still wake right now (the battle menu greys the item out when this is empty) */
  phoenixTargets() {
    const b = this.battle;
    return b && !b.over ? this.revivableFallen().filter(c => !b.phoenixUsed?.[c.id]) : [];
  },
  confirmBattleCommand(what, recipientId = 'you') {
    const b = this.battle;
    if (!b || b.commandBusy) return false;
    if (b.breachFinale === 'ready') return this.breachFinaleStrike();
    const turn=b.turnQueue?this.beginBattleTurns():null;
    if(turn&&turn.side!=='ally')return false;
    const actorId = b.actorId || 'you';
    if (!this.battleActors().some(c => c.id === actorId)) return false;
    b.initiativeAction=!!b.turnQueue;
    let ok;try {ok=this.battleAct(what, { actorId, recipientId });} finally {delete b.initiativeAction;}
    if(!ok)return false;
    if(turn)b.turnAction={...turn};
    b.commandBusy = true; b.command = null; if (this.isFinalBattle(b)) this.save(); return true;
  },
  /** Z1-EVENTS (case 9): the border boss fight closes with Yama's new team move, whoever's turn it was. Free and always ready (see skillWhy). */
  breachFinaleStrike() {
    const b = this.battle, boss = b?.foes.find(f => f.boss && f.hp > 0);
    if (!b || b.over || b.commandBusy || b.breachFinale !== 'ready' || !boss) return false;
    b.actorId = 'you'; b.selectedFoeId = boss.id;
    b.initiativeAction = !!b.turnQueue;
    let ok; try { ok = this.battleAct(b.finaleMove || 'teamJudgment', { actorId:'you', recipientId:'you' }); } finally { delete b.initiativeAction; }
    if (!ok) return false;
    b.commandBusy = true; b.command = null; return true;
  },
  finishBattleCommand() {
    if (this.battle) {
      const b=this.battle;b.commandBusy=false;
      if(b.turnAction){completeCombatTurn(this,b.turnAction);delete b.turnAction; if (this.isFinalBattle(b)) this.save();}
      if (b.summonActed) { delete b.summonActed; if (b.summoned && !b.summoned.leaving && b.summoned.left <= 0) this.dismissSummoned(); }   // FB3-EV5: the third act is played out - the helper goes (after its turn is closed, so it never has a turn left in the queue)
      if(b.turnQueue)this.beginBattleTurns();
    }
  },

  /** หนึ่งตาในฉากต่อสู้ — what = 'atk' | 'fire' | 'crew:<k>' | ชื่อของใน BATTLE.items
   *  คืน false ถ้ากดไม่ได้ (ของไม่พอ / จบไปแล้ว) */
  /** Z2-EVENTS: after every action the foe may say his half-way line (once) - set here, after the whole action, so the foe's own counter-line cannot cover it. */
  battleAct(what, command = null) {
    const ok = this.battleActCore(what, command), B = this.battle;
    this.cerberusAssist(B);   // T7/2 (owner 19 Nov, item 7)
    // T7/1: a line said once after the FIRST foe falls (data.js lines.first) while others still stand
    if (B?.firstLine && !B.firstSaid && !B.over && B.foes.some(f => f.hp <= 0) && B.foes.some(f => f.hp > 0)) { B.firstSaid = true; B.talk = B.firstLine; this.onChange(); }
    if (B?.halfLine && !B.halfSaid && !B.over) {
      const boss = B.foes.find(f => f.boss && f.hp > 0);
      if (boss && boss.hp <= boss.maxHp / 2) { B.halfSaid = true; B.talk = B.halfLine; this.onChange(); }
    }
    return ok;
  },
  battleActCore(what, command = null) {
    const B = this.battle;
    if (typeof what !== 'string') return false;
    // Z1-EVENTS: while the border boss is held for the story's closing move, whatever is pressed IS that move (the fight can never dead-end).
    if (B?.breachFinale === 'ready' && !B.over && !B.commandBusy && command?.enemyOnly !== true) {
      // The UI keeps the comic on screen until it is read (ui.js ignores commands while b.storyInterlude is set); a plain API press (tests / simulations) goes straight to the closing move.
      if (B.storyInterlude === 'th') { B.storyInterlude = null; this.storySeen.th = true; }
      if (B.storyInterlude === 'th-team-judgment-unlock') B.storyInterlude = null;
      what = B.finaleMove || 'teamJudgment'; if (command) command = { ...command, actorId:'you', recipientId:'you' };
    }
    if (!B || B.over || B.pendingWave || B.storyInterlude === 'west-hypnosis' || B.commandBusy || B.devaStrike) return false;
    if (B.breachFinale === 'ready' && what !== (B.finaleMove || 'teamJudgment')) return false;   // foes wait
    const enemyOnly=command?.enemyOnly===true&&B.initiativeAction===true;
    const actor = command && this.battleActors().find(c => c.id === command.actorId);
    const featherCommand = !!command && what === 'phoenixFeather';   // QUEST-DAM-B: the only item whose receiver is a fallen teammate (not in battleActors)
    const recipient = command && (this.battleActors().find(c => c.id === command.recipientId) || (featherCommand ? this.revivableFallen().find(c => c.id === command.recipientId) : undefined));
    if (command && !actor && !enemyOnly) return false;
    const newSkill = COMBAT_SKILLS[what];
    const skillActor = actor || (what === 'teamJudgment' ? this.battleActors()[0] : this.battleActors().find(a => a.k === newSkill?.actor));
    if (newSkill && this.skillWhy(what, skillActor)) return false;
    const itemCommand = command && (what === 'food' || ITEMS[what]?.consumable);
    if (itemCommand && this.battleRecipientWhy(what, command.recipientId)) return false;
    if (featherCommand && (this.phoenixWhy(command.recipientId) || !recipient || command.recipientId === 'you')) return false;
    if (command && !enemyOnly && actor.id === 'you' && (what === 'guard' || what.startsWith('crew:'))) return false;
    const isSummon = what.startsWith('summon:'), summonKey = isSummon ? what.slice(7) : null;   // T4: the lamp - any actor's turn can be spent calling a helper
    if (isSummon && (enemyOnly || summonWhy(this, summonKey, B))) return false;
    // FB3-EV5: a helper standing in the team has two commands of its own - 'helper:move' (its special move) and 'helper:attack' (a plain blow) - and nothing else; nobody else may use them
    const isHelperAct = what === 'helper:move' || what === 'helper:attack';
    if (isHelperAct && (enemyOnly || !command || actor?.k !== 'summon' || !(actor.left > 0))) return false;
    if (command && !enemyOnly && actor?.k === 'summon' && !isHelperAct) return false;
    if (command && !enemyOnly && actor.id !== 'you' && !itemCommand && !featherCommand && !isSummon && !isHelperAct && what !== 'cooldownClock' && what !== 'defend' && what !== 'strike' && what !== 'atk' && !newSkill && what !== (actor.k === 'guard' ? 'guard' : 'crew:' + (this.isFinalBattle() ? actor.id : actor.k))) return false;
    if (command && what === 'atk' && actor.id !== 'you') return false;
    if (command && !enemyOnly && ['boon','nira'].includes(actor.k) && what.startsWith('crew:') && (!recipient || (recipient.id === 'you' ? B.youHp >= B.youMax : recipient.morale >= 100))) return false;
    if (yamaSkillRemaining(B, what)) return false;
    if (what === 'rage' && command && command.recipientId !== 'you') return false;
    if (what === 'flee') return false;   // FB3-BT1: no flee command exists any more
    const livingBefore = B.foes.filter(f => f.hp > 0).map(f => ({ id:f.id, hp:f.hp }));
    const target = B.foes.find(f => f.id === B.selectedFoeId && f.hp > 0);
    if (!target) return false;
    const roll = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
    // log เก็บไว้ในเครื่องเฉย ๆ ไม่ได้เอาไปโชว์แล้ว — ช่องข้อความโชว์ B.talk อย่างเดียว
    // (เจ้าของสั่ง 8 ก.ย. 2569: "เหลือแค่คำพูดของวิญญาณก็พอ log ตัดออก")
    const say = t => { B.log.push(t); if (B.log.length > 12) B.log.shift(); };
    const TALK = B.kind === 'mob' ? MOB_TALK : FOE_TALK;
    const talk = k => { const p = TALK[k]; if (p && p.length) B.talk = voice(pick(p), B.sex || 'm'); };
    B.dmg = { foe: 0, you: 0 };
    B.ultimate = null;
    B.skillNotice = null;      // BOSS-SKILLS: what the foe announced / did this turn (banner)
    B.helper = null;
    B.summon = null;           // T4: the helper called from the lamp this turn (ui.js reads it for the banner / cutscene)

    // ---- ฝั่งพญายม: ทำอะไรก็จบเหมือนกัน ----
    // ทั้งสองฉากพ่อเป็นบทลงโทษระดับสุดท้าย: แพ้แล้วจบโซนนี้
    if (B.kind === 'yama' || B.kind === 'dad') {
      const dad = B.kind === 'dad';
      say(pick(YAMA_FIGHT.taunt));
      // ข้อ G คุณเป้เจอ 25 ก.ย. 2569 — ฉาก "พ่อลงมาเอง" (kind:'dad' เท่านั้น — kind:'yama' คือฉากจบเกม
      // จริงตอนบารมีหมด ไม่แตะตามใบงานเดิม) ใช้บทของผู้ตรวจการโซนนั้นแทน "พญายม" ของโซน 1
      B.talk = `${pick(YAMA_FIGHT.taunt)}\n${dad ? fmtAuthority(DAD.line2, this.zone) : YAMA_FIGHT.line2}`;
      B.youHp = 0;
      B.over = 'lose';
      B.dmg = { foe: 0, you: 999 };
      if (dad) B.ultimate = { name:'คำพิพากษาของหัวหน้าสาขา', by:B.who,
        image:authorityPunishmentCutscene(this.zone), damage:999 };
      say(dad ? fmtAuthority(DAD.line3, this.zone) : YAMA_FIGHT.line3);
      this.onChange();
      return true;
    }

    let kanHypnosis = false;
    let dmg = 0, stunFoe = 0, confuseFoe = 0, swing = null, rageMult = 1;
    let skillPlan = null;      // BOSS-SKILLS: the move the boss plays this turn (boss-skills.js planSkill)
    B.weaponNote = null;
    // G4 — คูลดาวน์ผลพิเศษของอาวุธ: ค่าตอนต้นคำสั่งนี้ (0 = พร้อมเกิด) · เกิดแล้วตั้ง WEAPON_EFFECT_COOLDOWN · ลดทีละ 1 ทุกคำสั่ง
    const weaponCdStart = B.weaponCd || 0, weaponReady = weaponCdStart === 0;
    let weaponProc = false;
    let affected=[];
    if(!enemyOnly) {
    if (what === 'teamJudgment') {
      const finale = B.breachFinale === 'ready';
      if (!finale) this.mp -= newSkill.mp;
      B.teamReadyTurn = (B.actorTurns?.you || 0) + newSkill.turns;
      B.comboHits = applyCombo(B, teamCombo(this));
      if (finale) { B.foes.forEach(f => { f.hp = 0; }); B.breachFinale = 'done'; }
      B.dmg.comboHits = B.comboHits;
      B.talk = newSkill.name;
    } else if (isSummon) {
      // FB3-EV5 (owner 26 Nov): CALLING a helper costs one of its 3 lamp uses (T4 rule, unchanged) and this turn, and hits nobody - the helper steps out of the lamp and STANDS IN THE TEAM
      // (`B.summoned`, a team member with HELPER_ACTS turns of its own; ui.js plays Yama's lamp cutscene). Its first turn comes right after this one.
      const d = summonerOf(summonKey), r = spendSummon(this, summonKey);
      B.summoned = { key:summonKey, left:HELPER_ACTS, at:Date.now(), leaving:0 }; delete B.summonFarewell;
      const q = B.turnQueue;
      if (q) { const id = `summon:${summonKey}`; q.remaining = q.remaining.filter(t => t.id !== id); q.remaining.splice(Math.min(1, q.remaining.length), 0, { id, side:'ally' }); }
      B.summon = { phase:'call', key:summonKey, name:langPick(d.name), move:langPick(d.move.name), used:r.used, left:r.left, out:r.out, at:Date.now(), call:d.say.call, use:d.say.use, end:d.say.end };   // the lines ride on B.summon: the foe's own reply (B.talk) comes after and overwrites the speech bubble
      B.helper = null;
      say(lt('battle.logCall', B.summon));
      if (r.out) say(lt('battle.logOut', B.summon));
      this.save();
    } else if (isHelperAct) {
      // FB3-EV5: one act of the standing helper, picked by the player: its own move (group moves hit every foe, strikes the chosen foe, a 'guard' move helps the team) or a plain attack on the chosen foe.
      // The damage is the old one-hit number split over the acts (lamp.js helperActDamage); the status effects of its move (weaken / stun / team guard) land on every use of the move.
      const sk = actor.summonKey, d = summonerOf(sk), act = what.slice(7), st = B.summoned;
      st.left = Math.max(0, st.left - 1); B.summonActed = true;
      dmg = helperActDamage(this, sk, act);
      B.helper = { ...actor, at:Date.now(), lunge:act === 'attack' || d.move.kind !== 'guard' };
      if (act === 'move') {
        if (d.move.weaken?.target) { const tf = B.foes.find(f => f.id === B.selectedFoeId && f.hp > 0); if (tf) tf.weak = d.move.weaken.rounds * this.foeActsPerRound(tf.id); }   // T8a/2: the Founder's Decree - only the foe it points at hits lighter
        else if (d.move.weaken) for (const f of B.foes) if (f.hp > 0) f.weak = d.move.weaken.rounds * this.foeActsPerRound(f.id);   // T6/4: Chain Line - every foe's next blow(s) of the round are lighter
        if (d.move.stun) for (const f of d.move.stun.target ? B.foes.filter(x => x.id === B.selectedFoeId) : B.foes) if (f.hp > 0 && Math.random() < (d.move.stun.chance ?? 1)) f.stun = Math.max(f.stun || 0, d.move.stun.rounds);   // T8b/6 `target` = only the foe it points at (Lupin) · T8a/2 Thor: a 60 % chance on every foe
        if (d.move.guardTeam) { (B.defending ||= {}).you = true; for (const a of this.battleActors()) if (!a.summoned) B.defending[a.id] = true; }   // T5'/5: Yomathat stands before the team - less damage until each one's next turn
        const guardMove = helperGuardAct(this, sk);
        if (guardMove) {
          // T5'/1 'guard' move (Golden Aegis): a shield for every teammate standing + a small heal, and the fallen are helped back to their feet. No damage.
          let healed = 0;
          B.dmg.shieldIds = [];   // EV12b: capture recipients before raising the fallen
          for (const a of this.battleActors()) {
            if (a.summoned) continue;
            const room = a.id === 'you' ? B.youMax - B.youHp : allyHpMax(this,a) - allyHp(this,a), gain = Math.max(0, Math.min(guardMove.heal, room));
            if (a.id === 'you') B.youHp += gain; else a.morale += moralePoints(this,gain,a);
            healed += gain; grantProtection(B, a.id, { shield:guardMove.shield, buff:0, goldenBell:true });
            B.dmg.shieldIds.push(a.id);
          }
          for (const f of this.revivableFallen()) {
            f.morale = Math.max(f.morale, guardMove.raise);
            B.fallen = (B.fallen || []).filter(id => id !== f.id); B.absentActors = (B.absentActors || []).filter(id => id !== f.id);
          }
          B.dmg.healActorId = 'you'; B.dmg.healAmount = healed;
        }
      }
      B.summon = { phase:act, key:sk, name:langPick(d.name), move:langPick(d.move.name), left:st.left, acts:HELPER_ACTS, at:Date.now(), call:d.say.call, use:d.say.use, end:d.say.end };
      say(`${B.summon.name} ${act === 'move' ? B.summon.move : lt('helper.attack')} — ${HELPER_ACTS - st.left}/${HELPER_ACTS}`);
      this.save();
    } else if (newSkill) {
      const c = skillActor, effect = skillEffect(this, c, what);
      const receiver = recipient || { id:'you' };
      if (newSkill.heal && !newSkill.team && !this.battleActors().some(a => a.id === receiver.id)) return false;
      c.helpReadyAt = 0; c.helpRemainingMs = 120000; c.helpCooldownSeconds = 120;
      c.morale = Math.max(0, c.morale - newSkill.morale);
      B.helper = { ...c, at:Date.now(), lunge:!!newSkill.damage && c.k !== 'plerng', pose:newSkill.heal ? 'heal' : undefined };
      if (newSkill.quest) {
        // QUEST-REWARDS ultimates (combat-skills.js, `quest:`): team-wide support / reflect / taunt built from the existing shield, confuse, defend and area-damage rules
        const team = this.battleActors();
        if (newSkill.heal) {
          let total = 0;
          for (const a of team) {
            const room = a.id === 'you' ? B.youMax - B.youHp : allyHpMax(this,a) - allyHp(this,a), gain = Math.max(0, Math.min(effect.heal, room));
            if (a.id === 'you') B.youHp += gain; else a.morale += moralePoints(this,gain,a);
            total += gain;
          }
          B.dmg.healActorId = 'you'; B.dmg.healAmount = total;
        }
        if (newSkill.shield || newSkill.buff) for (const a of team) grantProtection(B, a.id, effect);
        if (newSkill.cleanse) B.sealed = {};
        if (newSkill.reflect) confuseFoe = 1;
        if (newSkill.taunt) {
          B.taunt = { id:c.id, until:(B.actorTurns?.[c.id] || 0) + 2 };
          (B.defending ||= {})[c.id] = true;
        }
        if (newSkill.damage) dmg = effect.damage;
        say(`${c.name || 'ยมทูต'}ใช้ ${newSkill.name}`);
      } else if (newSkill.heal) {
        const heal = Math.max(0, Math.min(effect.heal, receiver.id === 'you' ? B.youMax - B.youHp : allyHpMax(this,receiver) - allyHp(this,receiver)));
        if (receiver.id === 'you') B.youHp += heal; else receiver.morale += moralePoints(this,heal,receiver);
        grantProtection(B, receiver.id, effect);
        if (receiver.id === c.id) B.protection[receiver.id].expires++;
        B.dmg.healActorId = receiver.id; B.dmg.healAmount = heal;
      } else dmg = c.k === 'plerng' ? this.controlledFireDamage(effect.damage, c) : effect.damage;
      B.talk = newSkill.name;
      if (!c.morale) this.downActor(c);
      this.save();
    } else if (what === 'defend' && actor) {
      (B.defending ||= {})[actor.id]=true;
      B.talk=`${actor.name || 'ยมบาทน้อย'}ตั้งรับ — ลดความเสียหายจนถึงเทิร์นถัดไป`;
    } else if (what === 'strike' && actor && actor.id!=='you') {
      dmg=Math.max(8,Math.round((this.allyStats(actor).dmg || 18)*.6));
      B.helper={...actor,at:Date.now(),lunge:true};
      say(`${actor.name}โจมตี — ${dmg} หน่วย`);
    } else if (featherCommand) {
      // QUEST-DAM-B (owner 15 Nov): wakes a fallen teammate at 40 % HP (HP of a teammate = morale, 0-100), costs the user's turn like any item; once per person per fight
      const hp = Math.round(100 * PHOENIX_FEATHER.heal);
      recipient.morale = hp;
      B.fallen = (B.fallen || []).filter(id => id !== recipient.id);
      B.absentActors = (B.absentActors || []).filter(id => id !== recipient.id);
      (B.phoenixUsed ||= {})[recipient.id] = true;
      if (--this.inventory.phoenixFeather <= 0) delete this.inventory.phoenixFeather;
      B.dmg.healActorId = recipient.id; B.dmg.healAmount = hp;
      B.helper = actor.id === 'you' ? null : { ...actor, lunge:false };
      B.talk = t('item.phoenixFeather.say', { name:recipient.name });
      say(B.talk);
      this.save();
    } else if (itemCommand) {
      const hp = recipient.id === 'you' ? B.youHp : recipient.morale;
      const max = recipient.id === 'you' ? B.youMax : 100;
      const result = medicineResult(what, hp, max, recipient.id === 'you' ? this.mp : 0, recipient.id === 'you' ? this.mpMax : 0, 'battle') || { hp, mp:this.mp };
      if (what === 'food' && recipient.id !== 'you') recipient.hunger = Math.min(100, (recipient.hunger ?? 100) + BAL.feedHunger);
      if (recipient.id === 'you') { B.youHp = result.hp; this.mp = result.mp; }
      else recipient.morale = result.hp;
      this.inventory[what]--; B.dmg.healActorId = recipient.id;
      B.helper = actor.id === 'you' ? null : { ...actor, lunge:false };
      this.save();
    } else if (what === 'atk') {
      // G3b — ถืออาวุธประจำโซนอยู่: ผลเฉพาะ "ฟาดปกติ" ของยมบาท (ลำดับสุ่มเท่าเดิมทุกประการเมื่อไม่ถืออาวุธ)
      const base = this.normalAttack(roll(BATTLE.atk));
      const r = Math.random();
      swing = meleeSwing(base, this.normalAttack(BATTLE.atk[1]), r, this.weapons?.equipped, weaponReady);
      weaponProc = !!swing.proc;
      dmg = swing.dmg;
      const crit = swing.crit;
      say(`⚔️ ท่านฟาดเข้าเต็มแรง — ${dmg} หน่วย${crit ? ' (เข้าเต็ม ๆ)' : ''}`);

    } else if (typeof what === 'string' && what.startsWith('crew:')) {
      const c = this.battleCrew().find(x => (this.isFinalBattle() ? x.id : x.k) === what.slice(5));
      if (!c || this.crewHelpWhy(c)) return false;
      c.helpReadyAt = 0; c.helpRemainingMs = specialCooldown(c) * 1000;
      c.morale = Math.max(0, c.morale - BATTLE.crewMorale);
      const pw = this.allyStats(c);
      // ข้อ A ชุด 13 — กานต์/บุญ ร่ายจากที่เดิม ไม่พุ่งเข้าใส่ (lunge:false) ui เอาไปกันไม่ให้วาดท่าพุ่ง
      B.helper = { id:c.id, homeZone:c.homeZone, k: c.k, name: c.name, at: Date.now(), lunge: !['boon','kan','nira'].includes(c.k), pose:c.k === 'nira' ? 'heal' : undefined };
      if (c.k === 'boon' || c.k === 'nira') {
        const receiver = recipient || { id:'you' };
        const heal = Math.min(pw.heal, receiver.id === 'you' ? B.youMax - B.youHp : allyHpMax(this,receiver) - allyHp(this,receiver));
        if (receiver.id === 'you') B.youHp += heal; else receiver.morale += moralePoints(this,heal,receiver);
        B.dmg.healActorId = receiver.id; B.dmg.healAmount = heal;
        say(`${c.name}ฟื้นบารมีให้ ${heal} หน่วย`);
        B.talk = c.k === 'nira' ? `${c.name}: "ตั้งสตินะคะท่าน ดิฉันจะช่วยฟื้นบารมีให้ค่ะ"`
          : `${c.name}: "ตั้งสติก่อนนะครับท่าน ผมช่วยฟื้นบารมีให้แล้ว"`;
      } else if (c.k === 'kan') {
        kanHypnosis = true;
        confuseFoe = pw.confuse || 1;
        target.confuseMultiplier = pw.confuseMultiplier;
        say(`${c.name}สะกดจิตศัตรู — ตาถัดไปเขาจะฟาดใส่ตัวเอง`);
        B.talk = `${c.name}: "ผมสะกดให้เขาหลงตัวเองแล้ว ท่านลงมือได้เลย"`;
      } else {
        dmg = c.k === 'plerng' ? this.controlledFireDamage(pw.dmg, c) : pw.dmg;
        say(`${c.name}${c.k === 'plerng' ? 'ปล่อยไฟ' : 'เข้าช่วยโจมตี'} — ${dmg} หน่วย`);
        B.talk = `${c.name}: "ท่านถอยไปก่อน เดี๋ยวผมจัดการเอง"`;
      }
      if (!c.morale) this.downActor(c);
      this.save(); // เก็บเวลาพร้อมใช้ไว้ ปิด/เปิดหน้าใหม่ก็ไม่ล้างคูลดาวน์

    } else if (what === 'guard') {
      // ข้อ C คุณเป้ 25 ก.ย. 2569 — ยักษ์ทวารบาลเข้าช่วยตีได้เองถ้าจ้างไว้แล้ว ไม่กินโควตาทีมยมทูต
      if (this.guardHelpWhy()) return false;
      this.guard.helpReadyAt = 0; this.guard.helpRemainingMs = GUARD.helpCdMs; this.guard.helpCooldownSeconds = GUARD.helpCdMs / 1000;
      this.guard.morale = Math.max(0, this.guard.morale - GUARD.helpMorale);
      if (!this.guard.morale) this.downActor(this.guard);
      B.helper = { k: 'guard', name: guardName(this.zone, getLang()), at: Date.now(), lunge: true };
      dmg = this.allyStats(this.guard).dmg;
      say(`${guardName(this.zone)}ใช้${guardMoveName(this.guard.homeZone || this.zone)} — ${dmg} หน่วย`);
      B.talk = `${guardName(this.zone)}: "ถอยไปเถอะท่าน ข้าจัดการเอง"`;
      this.save();

    } else if (what === 'fire') {
      // ข้อ A คุณเป้ 24 ก.ย. 2569 — ลูกไฟกินกระสุนของตัวเอง (g.fireAmmo) ไม่ใช่ ammo ของตวาดข่มขู่แล้ว
      // ข้อ B ชุด 13 — 40 คงที่ ไม่สุ่มอีกต่อไป
      const fireFinale = B.breachFinale === 'ready' && B.finaleMove === 'fire';   // Z2-EVENTS (case 11): the story's closing fireball - free, the power is paid out with the win
      if (!fireFinale && this.mp < BATTLE.mpCost.fire) return false;
      if (!fireFinale) this.mp -= BATTLE.mpCost.fire;
      dmg = this.controlledFireDamage(BATTLE.fireDmg + (this.abilities.bigFire ? 20 : 0) + (this.level - 1) * 2);
      if (fireFinale) { dmg = Math.max(dmg, target.hp); B.foes.forEach(f => { if (f !== target) f.hp = 0; }); B.breachFinale = 'done'; }
      say(`🔥 ลูกไฟพุ่งเข้ากลางตัว — ${dmg} หน่วย (${sourceText('battle.mp')} ${this.mp}/${this.mpMax})`);

    } else if (what === 'musashiStrike') {
      // T6/5: only ever Musashi's closing strike (a light across the dragon, no wound) - free, ends the fight as a win
      if (!(B.breachFinale === 'ready' && B.finaleMove === 'musashiStrike')) return false;
      dmg = Math.max(1, target.hp); B.foes.forEach(f => { if (f !== target) f.hp = 0; }); B.breachFinale = 'done';
      say(RYUJIN_STRIKE_LOG);

    } else if (what === 'flameCharge') {
      const finale = B.breachFinale === 'ready' && B.finaleMove === 'flameCharge';   // Z1-EVENTS (case 15): the story's closing move - free, the power is paid out with the win
      if (!finale && (!this.abilities.flameCharge || this.mp < BATTLE.mpCost.charge)) return false;
      if (finale) { dmg = Math.max(1, target.hp); B.foes.forEach(f => { if (f !== target) f.hp = 0; }); B.breachFinale = 'done'; }
      else {
      this.mp -= BATTLE.mpCost.charge;
      dmg = 65 + (this.level - 1) * 3;
      }
      say(`🔥 ยมบาทน้อยพุ่งชนด้วยเพลิงทั่วตัว — ${dmg} หน่วย (${sourceText('battle.mp')} ${this.mp}/${this.mpMax})`);

    } else if (what === 'windFan') {
      if (!this.abilities.windFan || this.mp < BATTLE.mpCost.wind) return false;
      this.mp -= BATTLE.mpCost.wind;
      dmg = 36 + (this.level - 1) * 2;
      say(`🌪️ พัดสายลมซัดศัตรูทุกคน — คนละ ${dmg} หน่วย`);

    } else if (what === 'rage') {
      if (!this.abilities.rage || B.rageTurns > 0 || this.mp < BATTLE.mpCost.rage) return false;
      this.mp -= BATTLE.mpCost.rage;
      B.rageTurns = 3;
      B.dmg.buffActorId = 'you';
      say('🔥 พลังบ้าคลั่งปกคลุมยมบาทน้อย — การโจมตี 3 ครั้งถัดไปแรงขึ้น');

    } else if (what === 'valkyrieSpear') {
      if (!this.abilities.valkyrieSpear || this.mp < BATTLE.mpCost.spear) return false;
      this.mp -= BATTLE.mpCost.spear;
      dmg = 88 + (this.level - 1) * 3;
      say(`🔱 หอกวาลคีรีกวาดแทงศัตรูทุกคน — คนละ ${dmg} หน่วย`);

    } else if (what === 'cooldownClock') {
      if (!(this.abilities.cooldownClock || this.inventory.cooldownClock) || B.clockUsed) return false;
      B.clockUsed = true;
      B.rageCooldown = 0;
      B.skillRemainingMs = {};
      if (this.isFinalBattle()) {
        const group = B.encounter.startsWith('minion:') ? 'minions' : B.encounter.startsWith('ruler:') ? 'rulers' : 'boss';
        (this.finalEventState().clockUsedByGroup ||= {})[group] = true;
      }
      for (const c of (this.isFinalBattle() || isFrontierDuoBattle(B) ? this.battleCrew() : this.crew)) { c.helpReadyAt = 0; c.helpRemainingMs = 0; }
      if (this.guard) { this.guard.helpReadyAt = 0; this.guard.helpRemainingMs = 0; }
      for (const p of this.powers) if (p.readyAt) p.readyAt = 0;
      say(`⏱️ นาฬิกาย้อนคูลดาวน์ — ยมทูต${this.guard ? `และ${guardName(this.zone)}` : ''}พร้อมช่วยอีกครั้ง`);
      this.save();

    } else if (what === 'hypno' && this.abilities.hypno) {
      if (this.mp < BATTLE.mpCost.hypno) return false;
      this.mp -= BATTLE.mpCost.hypno;
      confuseFoe = 1;
      this.karma = clamp(this.karma + 1, 0, 100);
      say('🌀 สะกดจิตศัตรูทุกคน — ในเทิร์นถัดไปของแต่ละตัวจะหันไปโจมตีฝ่ายตัวเอง');

    } else {
      const it = BATTLE.items.find(x => x.k === what);
      if (!it) return false;
      if (ITEMS[it.k]?.consumable && !this.useMedicine(it.k, 'battle')) return false;
      if (it.coin != null) {
        if (this.coin < it.coin) return false;
        this.coin -= it.coin;
      }
      if (it.power) {
        const p = this.powerOf(it.power);
        if (!this.abilities[it.power] && (!p || this.powerLocked(p)) || this.mp < BATTLE.mpCost[it.power]) return false;
        this.mp -= BATTLE.mpCost[it.power];
      }
      if (it.karma) this.karma = clamp(this.karma + it.karma, 0, 100);
      if (it.k !== 'holyWater') say(`${it.glyph} ${it.say}`);
      if (it.heal && !ITEMS[it.k]?.consumable) { B.youHp = Math.min(B.youMax, B.youHp + it.heal); say(`   ↳ บารมีฟื้น ${it.heal}`); }
      // ข้อ B ชุด 13 — it.dmg อาจเป็นเลขคงที่ (ผนึกน้ำแข็ง = 30) หรือช่วง [a,b] แบบเดิมถ้ามีของใหม่ในอนาคต
      if (it.dmg)  { dmg = Array.isArray(it.dmg) ? roll(it.dmg) : it.dmg; say(`   ↳ ${dmg} หน่วย`); }
      if (it.confuse) confuseFoe = it.confuse;
      if (it.stun) stunFoe = it.stun;
    }

    if (YAMA_SKILL_SECONDS[what])
      (B.skillRemainingMs ||= {})[what] = YAMA_SKILL_SECONDS[what] * 1000;
    if (what !== 'defend' && actor && B.defending && !newSkill?.taunt) delete B.defending[actor.id];

    // Rage lasts for three damaging player actions. Healing, the clock and
    // activating Rage leave the remaining charges intact.
    if (dmg > 0 && B.rageTurns > 0 && !isSummon && (!actor || actor.id === 'you')) {
      dmg = Math.round(dmg * 1.5); rageMult = 1.5;
      B.rageTurns--;

      say(`🔥 พลังบ้าคลั่งเพิ่มความเสียหายเป็น ${dmg} หน่วย (เหลือ ${B.rageTurns} ครั้ง)`);
    }
    if (dmg > 0 && !isSummon && !isHelperAct) dmg = attackBuff(B, (actor || skillActor)?.id || 'you', dmg);
    // G3b — เพดานรวมเมื่อซ้อนคริ/rage แล้วค่อยคิดผลพิเศษจากดาเมจจริงที่เข้าเป้า
    let hit = null;
    if (swing && what === 'atk' && this.weapons?.equipped) {
      dmg = Math.min(dmg, capWithRage(swing.cap, rageMult));
      hit = weaponOnHit(this.weapons.equipped, { dealt:Math.min(dmg, target.hp), targetMax:target.maxHp, youHp:B.youHp, youMax:B.youMax }, Math.random, weaponReady);
      if (hit.burn || hit.heal > 0 || hit.replay) weaponProc = true;
      if (hit.replay) {
        dmg += hit.replay;
        B.weaponNote = { k:'replay', n:hit.replay };
        say(this.weapons.equipped === 'lokishade' ? t('battle.weapon.lokishade', { n:hit.replay }) : `🔁 ย้อนแพ็กเก็ต — ฟันซ้ำอีก ${hit.replay} หน่วย`);
      }
    }
    const areaAttack = ['ice', 'windFan', 'hypno', 'valkyrieSpear'].includes(what) || !!newSkill?.area || (isHelperAct && what === 'helper:move' && summonerOf(actor.summonKey)?.move?.kind === 'group');
    const singleTurnHypnosis = what === 'hypno' || kanHypnosis;
    affected = areaAttack ? B.foes.filter(f => f.hp > 0) : [target];
    for (const foe of affected) {
      foe.hp = Math.max(0, foe.hp - dmg);
      // Other statuses can last a full round. Kan and Yama redirect only the next enemy action.
      if (stunFoe) foe.stun = (foe.stun || 0) + stunFoe * this.foeActsPerRound(foe.id);
      if (confuseFoe) {
        foe.confuse = singleTurnHypnosis ? 1 : (foe.confuse || 0) + confuseFoe * this.foeActsPerRound(foe.id);
        if (newSkill?.reflect) foe.confuseMultiplier = newSkill.reflect;
        else if (!kanHypnosis) foe.confuseMultiplier = 1;
        if (what === 'hypno' && B.initiativeAction) foe.confuseKind = 'group';
        else if (singleTurnHypnosis) delete foe.confuseKind;
      }
    }
    // ไฟที่ติดมาจากตาก่อนหน้าลวกต่อ (ตาที่เพิ่งติดไฟยังไม่ลวกในตานี้) · ติดไฟใหม่จากฟาดนี้
    const burns = B.initiativeAction || what === 'teamJudgment' ? [] : this.tickFoeBurn(B, target, hit?.burn || null);
    if(B.initiativeAction&&hit?.burn&&target.hp>0)target.burn=makeFoeBurn(hit.burn,this.foeActsPerRound(target.id));   // T1c (see tickFoeBurn)
    if (burns.length) B.weaponNote = { k:'burn', n:burns.reduce((a, x) => a + x.damage, 0), hits:burns };
    if (hit?.burn && target.hp > 0) B.weaponNote = { k:'ignite', n:hit.burn.dmg, turns:hit.burn.turns };
    if (hit?.heal) {
      B.youHp += hit.heal; B.weaponNote = { k:'drain', n:hit.heal };
      say(this.weapons.equipped === 'lumen' ? t('battle.weapon.lumen', { n:hit.heal }) : `❤️ ดาบดูดเลือด — ฟื้นบารมี ${hit.heal}`);
    }
    B.weaponCd = what === 'teamJudgment' ? weaponCdStart : weaponProc ? WEAPON_EFFECT_COOLDOWN : Math.max(0, weaponCdStart - 1);
    B.dmg.area=areaAttack;
    B.dmg.foe = what === 'teamJudgment' ? B.comboHits.reduce((n,h) => n + h.dealt,0) : dmg;
    B.dmg.crit = !!(swing && what === 'atk' && swing.crit);   // M2: display only — picks the cross-slash + CRITICAL label
    B.dmg.foeId = target.id;
    B.dmg.foeHits = what === 'teamJudgment' ? B.comboHits.filter(h => h.foeId).map(h => ({ id:h.foeId, damage:h.dealt })) : affected.map(f => ({ id:f.id, damage:dmg }));
    if (dmg > 0) talk(dmg >= 26 ? 'crit' : target.hp <= target.maxHp * 0.3 ? 'low' : 'hurt');
    // ภาพนิ่งของ "ตอนจบตาเรา แต่เขายังไม่สวน" — ui เอาไปเล่นเป็นจังหวะแรก
    // เดิมเลือดสองฝั่งลดพร้อมกันในเฟรมเดียว เจ้าของบอกว่าดูแปลก (8 ก.ย. 2569)
    B.mid = { foes:B.foes.map(f => ({ ...f })), selectedFoeId:B.selectedFoeId,
      youHp: B.youHp, talk: B.talk };
    if (target.hp <= 0) {
      const start = B.foes.indexOf(target);
      const next = [...B.foes.slice(start + 1), ...B.foes.slice(0, start)].find(f => f.hp > 0);
      if (next) B.selectedFoeId = next.id;
    }
    B.mid.selectedFoeId = B.selectedFoeId;
    }

    // แก้รอบ 1 ชุด 13 คุณเป้ 26 ก.ย. 2569 — แยกเป็นฟังก์ชันย่อย เพราะตอนนี้เช็คแพ้ชนะได้ 2 จังหวะ:
    // ตอนยมบาทน้อยฟาด (เดิม) และตอนศัตรูถูกสะกดจิตแล้วฟาดใส่ตัวเองตาย (จุดใหม่ด้านล่าง) เดิมเช็คแค่จังหวะแรก
    // ถ้าสะกดจิตฆ่าศัตรูตายพอดี ผู้เล่นต้องกดอีกทีถึงจะเห็นว่าชนะแล้ว — Dale เจอตอนรีวิวชุด 13
    // Z1-EVENTS (case 9): when the border boss is nearly down (or would fall) the fight pauses, Yama learns the team move mid-fight
    // (window: B.storyInterlude) and that move is the one that ends it. The boss cannot fall to anything else.
    const breachFinaleGate = force => {
      // Z2-EVENTS: Zone 2's border boss closes the same way - Yama learns "ลูกไฟใหญ่" in the middle of the fight and that fireball ends it
      const asiaBreach = B.kind === 'zoneEvent' && B.eventKey === 'asiaRageBreach';
      const ryujin = B.kind === 'zoneEvent' && B.eventKey === RYUJIN.eventKey;   // T6/5 (Rae R2 B 5.6): the dragon is stopped by Musashi's strike at ~25 % HP
      if ((B.kind !== 'frontierBreach' && !asiaBreach && !ryujin) || B.breachFinale) return false;
      const boss = B.foes.find(f => f.boss);
      if (!boss || !force && boss.hp > boss.maxHp * (ryujin ? RYUJIN.strikeAt : BREACH_FINALE_AT)) return false;
      boss.hp = Math.max(1, boss.hp);
      B.breachFinale = 'ready'; B.actorId = 'you'; B.selectedFoeId = boss.id; B.teamReadyTurn = 0;
      if (ryujin) { B.finaleMove = 'musashiStrike'; B.storyInterlude = RYUJIN.strikeStory; }
      // FB13-CS1b: B.newPower = the reward page of this fight is where the new power is told (ui.js openBattleReward)
      else if (asiaBreach) {
        B.finaleMove = 'fire';
        if (!this.abilities.bigFire) {
          this.abilities.bigFire = true;
          B.newPower = 'bigFire';
          B.storyInterlude = 'asia-big-fire-unlock';
        }
      }
      else { this.abilities.teamJudgment = true; B.storyInterlude = 'th-team-judgment-unlock'; }
      this.onChange();
      return true;
    };
    const declareWin = () => {
      if (breachFinaleGate(true)) return true;
      B.over = 'win';
      if (B.kind === 'practice') { this.onChange(); return true; }
      // The win saves its loot before endBattle. Save the defeated foe with it, even on the victory screen.
      if (B.dungeonToken) resolveDungeonEncounter(this, B.dungeonToken, true);
      // ชุด 28B — จำของก่อนรับรางวัล เพื่อสรุปให้หน้าต่างรางวัลจากส่วนต่างจริง (ไม่เดาแยกตามชนิดศึก)
      const before = { coin:this.coin, inv:{ ...this.inventory }, ab:{ ...this.abilities } };
      const previouslyLocked = this.lockedZoneOneBuilds();
      if (this.isFinalBattle(B)) {
        const s = this.finalEventState(), id = B.encounter;
        const r = id === 'boss' ? FINAL_EVENT.bossReward : id.startsWith('minion:') ? FINAL_EVENT.waveRewards[B.wave - 1] : FINAL_EVENT.rulerReward;
        if (winFinalEncounter(s, id, r)) {
          this.coin += r.coin;
          if (r.item) this.inventory[r.item] = (this.inventory[r.item] || 0) + 1;
          B.reward = { ...r };
        }
      } else if (B.challenge) {
        this.winChallenge(B, say);
      } else if (B.kind === 'prisonBreak') {
        const event = ZONE_EVENTS.th[0];
        this.zoneEvents.th.prisonBreak = 'cleared';
        this.coin += event.reward.coin;
        this.order = clamp(this.order + event.reward.order, 0, 100);
        B.talk = t('event.prisonBreak.win');
        say(B.talk);
        if (this.zoneCases.th >= ZONE_EVENTS.th[2].atCases && !this.zoneEvents.th.devaTest && this.devaVisits.th)
          this.zoneEvents.th.devaTest = 'pending';
      } else if (B.kind === 'frontierBreach') {
        const event = ZONE_EVENTS.th[1];
        this.zoneEvents.th.frontierBreach = 'cleared';
        if (!this.guard) {
          this.guard = actorFromLegacy({ x:GUARD_POST[0], y:GUARD_POST[1], ...(this.guardReserve || {}) }, 'th', 'guard');
          syncRoster(this);
        }
        delete this.guard.breachGuest; this.guardReserve = null;
        this.queueStory('c1-guard-arrival');
        this.queueStory('z1-guard-name');      // R2 A 1.2: he says his name (Zone 1 only: this is the case 9 event)
        const item = pick(FRONTIER.drops);
        this.coin += event.reward.coin;
        this.inventory[item] = (this.inventory[item] || 0) + event.reward.drop;
        B.reward = { coin:event.reward.coin, item, ability:'teamJudgment' };
        B.loot = this.winLoot();             // ชนะทั้งศึกครั้งเดียว (declareWin ถูกเรียกตอนจบระลอกสุดท้ายเท่านั้น)
        B.talk = t('event.frontierBreach.win') + B.loot;
        say(B.talk);
        this.bossPending = this.bossReady();
      } else if (B.kind === 'devaTest') {
        this.zoneEvents.th.devaTest = 'cleared';
        this.coin += ZONE_EVENTS.th[2].reward.coin;
        B.reward = { coin:ZONE_EVENTS.th[2].reward.coin };
        B.talk = t('event.devaTest.win');
        say(B.talk);
        this.inventory.mirror = (this.inventory.mirror || 0) + 1;
        if (this.zoneCases.th >= ZONE_EVENTS.th[1].atCases && !this.zoneEvents.th.frontierBreach)
          this.zoneEvents.th.frontierBreach = 'pending';
        this.bossPending = this.bossReady();
      } else if (B.replayColosseum) {
        say(t('colosseum.replayWon'));
      } else if (B.kind === 'zoneEvent') {
        const ev = ZONE_EVENTS[B.zone]?.find(e => e.k === B.eventKey);
        if (B.eventKey === SITA.eventKey) this.finishHanuman(false);
        else this.zoneEvents[B.zone][B.eventKey] = 'cleared';
        if (B.eventKey === 'westVampireBreach') this.thawWestSpirits();
        if (ev?.reward?.coin) this.coin += Math.round(ev.reward.coin * (ev.signal && B.signalChoice==='rush' ? 1.25 : 1));
        if(ev?.signal) {
          for(const [k,n]of Object.entries(ev.reward.items||{}))this.inventory[k]=(this.inventory[k]||0)+n;
          this.order=clamp(this.order+(ev.reward.order||0),0,100);
          this.queueStory(signalStory(ev.k,'win'));
        }
        if (ev?.reward?.item) {
          const k = ev.reward.item;
          this.inventory[k] = ITEMS[k]?.keyItem ? 1 : (this.inventory[k] || 0) + 1;
        }
        if (ev?.reward?.unlockZone) {
          this.bossCleared[B.zone] = true;
          this.bossGuarding[B.zone] = false;
          this.bossRetryAt[B.zone] = 0;
        }
        if (ev?.reward?.releaseCaptives && !this.crew.some(c => c.k === 'taan')) {
          this.crew.push(mkCrew(CREW.find(c => c.k === 'taan'), B.zone));
          syncRoster(this);
        }
        if (this.abilities.cooldownClock) this.inventory.cooldownClock = 1;
        if (B.eventKey !== SITA.eventKey && !(B.eventKey === 'asiaOrochi' && this.orochi.route === 'archive')) this.refreshZoneEvents(B.zone);
        B.reward = { ...(ev?.reward || {}) };
        if (B.eventKey === 'thBorderBoss') this.queueStory('th', 'flameCharge');
        if (B.eventKey === Z3_FRONTIER.eventKey && this.guard) delete this.guard.breachGuest;
        if (B.eventKey === Z4T.eventKey && this.guard) delete this.guard.breachGuest;   // T8b/2: WATSON-03 stays as the Gate Guard of the Network Hell   // T7/2: Van Helsing stays as the Gate Guard of the West
        if (B.eventKey === GATE.eventKey) this.guanyuEarned = true;   // T5'/4: Zone 2 will have its Guard
        if (B.eventKey === WANTHONG.eventKey) this.queueStory(`z1-khunphaen-win-${this.wanthongPath || 'punish'}`);   // T5'/1: the end of that scene hands over Kuman Thong (completeStory)
        // Z2-EVENTS: the cutscenes / notices a Zone 2 event ends with (data.js winStories / winNotices) and the Guard's proof: winning it hires him
        for (const key of ev?.winStories || []) this.queueStory(key);
        for (const id of ev?.winNotices || []) this.queueNotice(id);
        if (B.zone === 'th' && B.eventKey === SIGNAL_KEYS.th) this.arenaReturnNotice();   // after the harbour's own notice
        if (ev?.colBout) {
          const gift = keepsakeIds.find(id => KEEPSAKES[id].event === B.eventKey && KEEPSAKES[id].zone === B.zone);
          if (gift) this.grantKeepsake(gift);
        }
        if (ev?.guardTest && !this.guard && this.coin >= GUARD.hire) this.hireGuard();
        if (B.eventKey === 'asiaWukong' && this.zone === 'asia') this.ensureStoryCase();
        if (B.zone === this.zone && (B.zone === 'asia' || B.zone === 'west')) this.ensureKinCases();   // the relatives wait for the end of the zone opening (the deva's test) · T7c/6: Zone 3's wait for Eirlin's
        // ศึกชายแดนของโซน 2–4 (team:'frontier') ได้ของสุ่มเพิ่มต่อชัยชนะทั้งศึกครั้งเดียว · บอส/เทวดา/แหกคุก ไม่ได้
        B.loot = ev?.team === 'frontier' ? this.winLoot() : '';
        const winText = getLang() === 'en' && ev?.win?.en?.text || ev?.win?.text;
        B.talk = B.zone==='th' && getLang()==='en' ? `${winText || (langPick(ev?.title) || 'Event')+' complete'}${ev?.reward?.ability ? ' — New power unlocked' : ''}${B.loot}` : winText ? `${winText}${ev.reward?.ability ? ' — ได้พลังใหม่' : ''}${B.loot}` : `${ev?.title.th || 'อีเวนต์'}สำเร็จ${ev?.reward?.ability ? ' — ได้พลังใหม่' : ''}${B.loot}`;
        say(B.talk);
        this.bossPending = this.bossReady();
      } else if (B.kind === 'questFight') {
        // QUEST-REWARDS: no coin / EXP / loot here — the quest pays when it is closed; endBattle() -> finishQuestFight() moves the quest on and teaches the move
        B.talk = `ชนะ${B.title}`;
        say(B.talk);
      } else if (B.kind === 'frontier') {
        const coin = Math.round((32 + B.wave * 10) * (FRONTIER_REWARD_SCALE[B.frontierCount] ?? 1));   // BATTLE-FX: more demons, more reward
        const item = pick(FRONTIER.drops);
        this.coin += coin;
        this.inventory[item] = (this.inventory[item] || 0) + 1;
        const state = this.frontierOf(B.zone || this.zone);
        state.clears = Math.max(state.clears || 0, B.wave);
        B.reward = { coin, item };
        this.order = clamp(this.order + 1, 0, 100);
        B.loot = this.winLoot();
        say(`ป้องกันชายแดนสำเร็จ — +${coin} เบี้ยกรรม · ได้ ${ITEMS[item].name} ×1${B.loot}`);
      } else if (B.kind === 'mob') {
        const gain = Math.round(MOB.bounty * MOB.fightWin);
        this.coin += gain;
        this.order = clamp(this.order + 2, 0, 100);
        B.loot = this.winLoot();
        say(`${B.who}สลายเป็นควันไป — +${gain} เบี้ยกรรม · ระเบียบ +2${B.loot}`);
      } else if (B.kind === 'zoneBoss') {
        const firstWin = !this.bossCleared[B.zone];
        this.bossCleared[B.zone] = true;
        if (firstWin && B.zone === 'west') this.queueStory(SEV.winStory);   // T7b-2/5: Severin's yielding (3 pages, the PHANTOM-404 clue on the last) comes before the old ice panels
        if (firstWin && ['th','asia','west'].includes(B.zone)) this.queueStory(B.zone, STORY[B.zone].reward);
        if (firstWin && B.zone === 'west') this.queueStory(SEV.collateralStory);   // T7b-2/5: then the collateral scene (helper no. 9, HOME-67 on the pier)
        if (firstWin && B.zone === 'asia') this.queueStory('z2-lian-win');   // Z2-EVENTS: the general accepts him (Rae 5.5) - then the boss-guide system takes over
        this.bossRetryAt[B.zone] = 0;
        this.bossGuarding[B.zone] = false;
        this.log(`👑 ปราบ${B.who}ได้ — เปิดทางไปโซนถัดไป`, 'good');
        say(`${B.who}ยอมถอย เปิดทางไปสาขาถัดไป`);
      } else {
        this.coin += BATTLE.winCoin;
        const soul = this.queue.find(x => x.id === B.soulId);
        if (soul) soul.beaten = true;
        B.loot = this.winLoot();
        say(`เขาทรุดลงกับพื้นแล้วไม่ลุกอีก — +${BATTLE.winCoin} เบี้ยกรรม · ออกหมายได้แล้ว${B.loot}`);
      }
      if (!B.replayColosseum) grantStoryBattleAbilities(this,B);
      if (B.kind !== 'prisonBreak' && B.kind !== 'frontierBreach' && B.kind !== 'devaTest' && B.kind !== 'zoneEvent') talk('lose');
      this.hp = clamp(B.youHp, 1, this.hpMax);
      const expGain = B.kind === 'questFight' || B.replayColosseum ? 0 : this.isFinalBattle(B) ? (B.reward?.exp || 0) : B.challenge ? (B.rematch ? CHALLENGE_REPLAY.exp : CHALLENGE_EXP) : B.kind === 'zoneBoss' ? 100 : B.kind === 'frontierBreach' ? 65 : B.kind === 'devaTest' ? 60 : B.kind === 'zoneEvent' ? ((ZONE_EVENTS[B.zone]||[]).find(e=>e.k===B.eventKey)?.reward?.exp ?? 60) : B.kind === 'prisonBreak' ? 40 : B.kind === 'frontier' ? Math.round(20 * (FRONTIER_REWARD_SCALE[B.frontierCount] ?? 1)) : 20;
      // หน้าต่างรางวัลหลังชนะปีศาจ/บอส (ชุด 28B) — วิญญาณขัดขืนในห้องไต่สวน (kind:'soul') ไม่เด้ง เพราะต้องไปต่อที่คำตัดสินทันที
      // คิดก่อน gainExp เพราะการเลื่อนขั้นเติมเบี้ยกรรมโบนัสเอง (เป็นหน้าต่างเลื่อนขั้นของมันต่างหาก)
      if (B.kind !== 'soul' && B.kind !== 'questFight' && !B.replayColosseum) {
        // G3b — ของที่ได้ระหว่างระลอก (เบี้ยกรรม/น้ำมนต์ที่จุดพัก) จ่ายไปก่อนแล้ว บวกกลับให้สรุปครั้งเดียวตอนจบ · อาวุธใหม่แยกแถว
        const gain = B.waveGain || { coin:0, items:{} };
        const items = Object.keys(this.inventory).filter(k => (this.inventory[k] || 0) > (before.inv[k] || 0))
          .map(k => ({ k, n:this.inventory[k] - (before.inv[k] || 0) }));
        for (const [k, n] of Object.entries(gain.items)) { const row = items.find(x => x.k === k); if (row) row.n += n; else items.push({ k, n }); }
        const gateVictory = B.kind === 'zoneEvent' && B.eventKey === GATE.eventKey;
        const borderReward=['frontier','frontierBreach'].includes(B.kind)||
          B.kind==='zoneEvent'&&(ZONE_EVENTS[B.zone||this.zone]||[]).some(ev=>ev.k===B.eventKey&&ev.team==='frontier');
        const road = routeBattleBackground(B,this.zoneTravel?.active?.route);
        B.summary = { kind:B.kind, who:B.who, zone:B.zone || this.zone,
          background:road||B.worldBackground||((B.dungeonToken||gateVictory)?dungeonBackground(this.zone,this.zoneTravel?.active?.route,this.zoneTravel?.active?.checkpoint):borderReward?themeBackground(B.zone||this.zone,'frontier'):null),
          ...(gateVictory ? { victoryProfile:GATE_VICTORY } : {}),
          ...(B.newPower ? { newPower:B.newPower } : {}),
          coin:this.coin - before.coin + gain.coin, exp:expGain, items,
          weapons:B.challenge && B.reward?.weapon ? [B.reward.weapon] : [],
          abilities:Object.keys(this.abilities).filter(k => this.abilities[k] && !before.ab[k]) };
      }
      this.queueBuildOpenNotices(previouslyLocked);
      this.gainExp(expGain, 'ต่อสู้');
      if (this.isFinalBattle(B)) { this.finalEvent.pendingReward = { ...B.summary, encounter:B.encounter }; this.persistFinalEvent(); }
      // Z2-EVENTS step 0: the win is written down the moment it is won. Before this, the result lived in memory until the "back to the zone" button
      // (endBattle) saved it, and a reload in between loaded the save taken at the start of the fight (event 'active' -> 'pending') - the reward and the event came twice.
      this.save();
      this.onChange();
      return true;
    };

    if (breachFinaleGate(false)) return true;
    const storyZone = B.kind === 'zoneEvent' && B.eventKey === 'thBorderBoss' ? 'th'
      : B.kind === 'zoneBoss' && ['th','asia'].includes(B.zone) ? B.zone : null;
    const storyBoss = storyZone && (B.foes.find(f => f.boss) || (B.kind === 'zoneBoss' ? B.foes[0] : null));
    if (storyZone && !this.bossCleared[storyZone] && !B.storyFinale && !B.breachFinale && storyBoss && storyBoss.hp <= storyBoss.maxHp * 0.25) {
      if (storyZone === 'th' && B.kind === 'zoneEvent') {
        // EV15: hold the fight through pages 1–3, the nonlethal dash and pages 4–5.
        const hurt = Math.min(Math.max(0, B.youHp - 1), 34);
        B.youHp -= hurt; B.dmg.you = hurt;
        storyBoss.hp = Math.max(2, storyBoss.hp);   // reserve one point for the dash even on a lethal trigger
        B.breachFinale = 'ready'; B.finaleMove = 'flameCharge'; B.actorId = 'you'; B.selectedFoeId = storyBoss.id;
        B.thUltimate = { name:BOSS_ULTIMATE.th?.name || 'ดาบเพลิง', image:BOSS_ULTIMATE.th?.image || 'img/zone-boss-cutscene.webp', by:storyBoss.who, damage:hurt };
        B.storyInterlude = 'th';
        say('พี่ใหญ่ใช้ดาบเพลิงจนยมบาทน้อยบาดเจ็บ — ยมบาทน้อยรวบพลังไฟแล้วพุ่งชน');
        this.onChange();
        return true;
      }
      B.storyFinale = storyZone;
      if (storyZone === 'th') {
        const hurt = Math.min(Math.max(0, B.youHp - 1), 34);
        B.youHp -= hurt; B.dmg.you = hurt;
        say('พี่ใหญ่ใช้ดาบเพลิงจนยมบาทน้อยบาดเจ็บ ก่อนใช้จรวดเพลิงพลิกกลับมาชนะ');
      } else {
        this.niraRest = { waiting:true };
        this.settleNiraAtTea();
        say('นิรารับท่าไม้ตายแทน ยมบาทน้อยปลุกพลัง Rage และพุ่งโจมตีจนชนะ');
      }
      B.foes.forEach(f => { f.hp = 0; });
      return declareWin();
    }

    if (B.devaResolution) {
      B.foes.forEach(f => { f.hp = 0; });
      return declareWin();
    }
    settleSummons(B);      // BOSS-SKILLS: summoned foes vanish with their summoner (before any 'all foes down?' check)
    const awaitDeva = () => {
      if (B.kind !== 'zoneEvent' || B.eventKey !== 'asiaPrisonFire' || B.devaArrived || B.foes.filter(f => f.hp <= 0).length < (ZONE_EVENTS.asia.find(e => e.k === 'asiaPrisonFire')?.afterKills || 2)) return false;
      // Area attacks also leave the last spirit for the deva; no combat stats change.
      if (B.foes.every(f => f.hp <= 0)) {
        const last = livingBefore.at(-1);
        B.foes.find(f => f.id === last.id).hp = last.hp;
      }
      // FB8-T3 (EV1, owner 23 Dec): she comes down INTO the fight. The battle stays on screen; `devaStrike` locks every command and enemy turn while
      // ui.js plays the arrival (src/deva-strike.js), then finishDevaDescent() closes it and the old story -> win chain runs unchanged.
      B.devaArrived = true; B.devaStrike = true;
      this.devaVisits.asia = { phase:'descending', battle:B };
      this.save(); this.onChange();
      return true;
    };
    if (awaitDeva()) return true;
    if (B.foes.every(f => f.hp <= 0)) {
      if (B.kind === 'frontierBreach' && B.wave < ZONE_EVENTS.th[1].waves.length) {
        B.pendingWave = B.wave + 1;
        this.onChange();
        return true;
      }
      const zoneEv = B.kind === 'zoneEvent' ? ZONE_EVENTS[B.zone]?.find(e => e.k === B.eventKey) : null;
      if (!this.isFinalBattle(B) && zoneEv?.waves && B.wave < zoneEv.waves.length) {
        B.pendingWave = B.wave + 1;
        if (B.challenge) this.challengeWaveCleared(B);
        this.onChange(); return true;
      }
      return declareWin();
    }

    if(B.initiativeAction&&!enemyOnly){this.onChange();return true;}
    if(enemyOnly){
      const acting=B.foes.find(f=>f.id===B.enemyActorId&&f.hp>0);
      if(acting?.burn?.turns>0){
        const damage=Math.min(acting.hp,burnTickDamage(acting.burn));acting.hp-=damage;acting.burn.turns--;
        if(!acting.burn.turns)delete acting.burn;
        B.dmg.burnSelf=damage;B.dmg.counterFoeId=acting.id;say(`${acting.who}ถูกไฟลวก — ${damage} หน่วย`);
        if(acting.hp<=0){
          settleSummons(B);
          if(awaitDeva())return true;
          if(B.foes.every(f=>f.hp<=0)){
            const ev=B.kind==='zoneEvent'?ZONE_EVENTS[B.zone]?.find(e=>e.k===B.eventKey):null;
            if(B.kind==='frontierBreach'&&B.wave<ZONE_EVENTS.th[1].waves.length||!this.isFinalBattle(B)&&ev?.waves&&B.wave<ev.waves.length){B.pendingWave=B.wave+1;if(B.challenge)this.challengeWaveCleared(B);this.onChange();return true;}
            return declareWin();
          }
          if(!B.foes.some(f=>f.id===B.selectedFoeId&&f.hp>0))B.selectedFoeId=B.foes.find(f=>f.hp>0).id;
          B.turn++;this.onChange();return true;
        }
      }
    }
    // ---- ตาของเขา ----
    const counter = B.foes.find(f=>f.id===B.enemyActorId&&f.hp>0) || [...B.foes.slice(B.counterIndex), ...B.foes.slice(0, B.counterIndex)]
      .find(f => f.hp > 0);
    B.counterIndex = (B.foes.indexOf(counter) + 1) % B.foes.length;
    B.dmg.counterFoeId = counter.id;
    const foeAtkRoll = (foe = counter) => roll(foe.atk || (B.kind === 'frontier' ? B.foeAtk
      : B.kind === 'mob' ? MOB.fightAtk
      : B.kind === 'zoneBoss' ? [14, 22 + ZONES.findIndex(z => z.k === B.zone) * 3]
      : BATTLE.foeAtk));
    // ข้อ B ชุด 13 คุณเป้ 26 ก.ย. 2569 — สะกดจิต (กานต์): เทิร์นถัดไปของศัตรู "มึน โจมตีตัวเอง"
    // ต่างจาก B.stun (แค่ข้ามตา ไม่มีความเสียหาย) เช็คก่อน stun เพราะถือเป็นผลที่แรงกว่า
    if (what === 'ice') {
      for (const foe of affected) foe.stun = Math.max(0, foe.stun - 1);
      say('น้ำแข็งผนึกศัตรูทุกคน หยุดสวนกลับ 1 รอบ');
    } else if (counter.confuse > 0 || what === 'hypno') {
      const confused = what === 'hypno' ? B.foes.filter(f => f.hp > 0) : [counter];
      // เลือกเป้าหมายจากภาพก่อนโจมตี ทุกคนออกท่าพร้อมกัน แม้โดนเพื่อนตีล้มในตานี้
      const attacks = confused.map((foe, i) => {
        foe.confuse = Math.max(0, (foe.confuse || 0) - 1);
        const groupVictims=B.foes.filter(f=>f.hp>0&&f.id!==foe.id);
        const victim = what === 'hypno' && confused.length > 1 ? confused[(i+1)%confused.length]
          : enemyOnly&&foe.confuseKind==='group'&&groupVictims.length?groupVictims[0]:foe;
        // Scale redirected damage like one normal attack from this foe.
        const damage = Math.round(foeAtkRoll(foe) * (what === 'hypno' ? 1 : foe.confuseMultiplier || 1) * foeHitScale(this.foeActsPerRound(foe.id), 1));
        if (!foe.confuse) {delete foe.confuseMultiplier;delete foe.confuseKind;}
        return { attackerId:foe.id, id:victim.id, damage };
      });
      for (const attack of attacks) {
        const victim = B.foes.find(f => f.id === attack.id);
        victim.hp = Math.max(0, victim.hp - attack.damage);
      }
      B.dmg.confuseHits = attacks;
      B.dmg.confuseSelf = attacks.reduce((sum, a) => sum + a.damage, 0);
      say(confused.length > 1 ? 'ศัตรูถูกสะกดจิตและหันไปโจมตีกันเอง' : 'ศัตรูถูกสะกดจิต ฟาดเข้ากับตัวเอง');
      // แก้รอบ 1 — สะกดจิตฆ่าศัตรูตายพอดี ต้องประกาศชนะทันที ไม่ใช่รอผู้เล่นกดโจมตีอีกครั้ง
      settleSummons(B);
      if (B.foes.some(f => f.hp <= 0)) {
        if (awaitDeva()) return true;
        if (B.foes.every(f => f.hp <= 0)) {
          if (B.kind === 'frontierBreach' && B.wave < ZONE_EVENTS.th[1].waves.length) {
            B.pendingWave = B.wave + 1;
            this.onChange();
            return true;
          }
          const zoneEv = B.kind === 'zoneEvent' ? ZONE_EVENTS[B.zone]?.find(e => e.k === B.eventKey) : null;
          if (!this.isFinalBattle(B) && zoneEv?.waves && B.wave < zoneEv.waves.length) {
            B.pendingWave = B.wave + 1;
            if (B.challenge) this.challengeWaveCleared(B);
            this.onChange(); return true;
          }
          return declareWin();
        }
        if (!B.foes.some(f => f.id === B.selectedFoeId && f.hp > 0)) B.selectedFoeId = B.foes.find(f => f.hp > 0).id;
      }
    } else if (counter.stun > 0) {
      counter.stun--;
      say('ศัตรูถูกผนึกน้ำแข็ง ขยับไม่ได้ทั้งตา');
    }
    else if ((skillPlan = planSkill(B, counter, this.foeActsPerRound(counter.id))) && skillPlan.noAttack) {
      this.runFoeSkillTurn(B, counter, skillPlan, say);      // BOSS-SKILLS: a turn spent on a warning (charge) / a summon / a heal - no attack
    }
    else {
      let blow = Math.round(foeAtkRoll() * this.teamPressure(B) * foeFit(B, this.battleActors().filter(a => !a.summoned).length));
      if (counter.weak > 0) { blow = Math.round(blow * (summonerOf('liangang').move.weaken.mult)); counter.weak--; }   // T6/4: Chain Line (lamp.js) - a weakened foe strikes lighter   // F3: foe-turn-fit.js corrects the blow per fight and team size                     // the foe's full blow: boss moves (group / heavy) are built on it
      const normal = Math.round(blow * foeHitScale(this.foeActsPerRound(counter.id)));   // F3: an ordinary attack of a foe with several turns a round is lighter per turn
      const bossAct = counter.attacks = (counter.attacks || 0) + 1;   // BATTLE-FX: ครั้งที่เท่าไรที่ตัวนี้โจมตีจริง (ข้ามตาที่ถูกผนึก/สะกด)
      // A group strike must not apply the single-target team-pressure bonus to every ally.
      const groupBase = Math.round(blow / this.teamPressure(B));
      let ultimate = B.kind === 'zoneBoss' && counter.boss && !hasSkills(counter)   // BOSS-SKILLS: a boss with its own moves does not also use the old unwarned rhythm
        ? bossUltimate({...B,foeHp:counter.hp,foeMax:counter.maxHp,bossAct}, groupBase) : null;
      // Story foes use their own cutscene when their stronger counterattack
      // starts. Keep the same { name, image, damage } shape as zone bosses.
      // BATTLE-FX: the new rhythm (2nd, 4th, 6th ... attack) is for the zone-ending bosses only: Thai border boss and the final boss; Asia/West bosses use it through
      // bossUltimate() above.  Border lords, deva tests, possessed rulers ... keep the old rule (HP under half, 4 turns apart) so their balance does not move.
      const zoneBossRhythm = B.eventKey === 'thBorderBoss' || (B.eventKey === 'cyberFinal' && B.encounter === 'boss');
      if (!ultimate && !hasSkills(counter) && B.eventKey !== 'sitaHanuman' && ['zoneEvent','devaTest','frontierBreach'].includes(B.kind) && counter.boss &&
          (zoneBossRhythm ? bossUltimateDue(bossAct)
            : counter.hp <= counter.maxHp / 2 && (!B.ultimateUsed || B.turn - B.ultimateLastTurn >= 4))) {
        const z = B.zone || this.zone;
        const folder = { th:'', asia:'Asia/', west:'West/', cyberhell:'CyberHell/' }[z] || '';
        const tester = B.kind === 'devaTest' || /deva|rescue/i.test(B.eventKey || '') || /boss-tester/.test(counter.sp || '');
        const bossScenes = {
          'hero-boss':'img/hero-boss-cutscene.webp',
          'zone-boss':'img/zone-boss-cutscene.webp',
          'zone-boss-th':'img/zone-boss-cutscene.webp',
          'leader-th-possessed':'img/leader-th-attack-cutscene.webp',
          'leader-asia-possessed':'img/leader-asia-attack-cutscene.webp',
          'leader-west-possessed':'img/leader-west-attack-cutscene.webp',
          'leader-cyberhell-possessed':'img/leader-cyberhell-attack-cutscene.webp',
          'zone-boss-asia':'img/Asia/Boss Zone2-asia-cutscene.webp',
          'zone-boss-west':'img/West/Boss Zone3-cutscene.webp',
          'zone-boss-cyberhell':'img/CyberHell/Boss Zone4-cutscene.webp',
        };
        // ภาพท่าไม้ตายบอส/เทวดาในอีเวนต์: โซน 1 = img/boss-<tester|frontier>-th-cutscene.jpeg
        // โซนอื่น = img/<Zone>/boss-<tester|frontier>-<z>-cutscene-<z>.png (เดิมชี้โฟลเดอร์ raw ซึ่ง gitignore → 404 บน live)
        const who = tester ? 'boss-tester' : 'boss-frontier';
        const special = bossScenes[counter.sp]
          || (z === 'th' ? `img/${who}-th-cutscene.webp` : `img/${folder}${who}-${z}-cutscene-${z}.webp`);
        ultimate = { name: /^zone-boss/.test(counter.sp || '') ? (BOSS_ULTIMATE[z]?.name || 'พลังของบอส') : /^leader-/.test(counter.sp || '') ? 'คำพิพากษาที่ถูกควบคุม' : tester ? 'คำพิพากษาเทวดา' : 'พลังฝ่าชายแดน',
          image:special, damage:Math.round(groupBase * (zoneBossRhythm ? BOSS_ULTIMATE_RHYTHM.damage : 1.7)) };
      }
      // BOSS-SKILLS: the boss's own data-driven moves.  A warning is announced after the usual attack; groupHit reuses the full-screen "ultimate" path (every ally is hit);
      // heavyHit is a single big blow.  (Foes with no `skills` never get here.)
      let heavy = null;
      if (skillPlan && !ultimate) {
        const sk = skillState(counter), sp = skillPlan.skill;
        if (skillPlan.mode === 'run' && sp.kind === 'groupHit') {
          ultimate = { name:pickText(sp.name, getLang()), image:sp.noCard ? null : (sp.image || BOSS_ULTIMATE[B.zone || this.zone]?.image), damage:Math.round(groupBase * (sp.power ?? .8)), skill:sp.id, ...(sp.noCard ? { noCard:true } : {}) };   // T1b: noCard = the small foes' group move has no full-screen card
          B.skillNotice = { phase:'use', foeId:counter.id, skillId:sp.id, name:pickText(sp.name, getLang()), text:pickText(sp.useText, getLang()) };
        } else if (skillPlan.mode === 'run' && sp.kind === 'heavyHit') {
          heavy = { skill:sp, damage:Math.round(blow * (sp.power ?? 1.6)) };
          B.skillNotice = { phase:'use', foeId:counter.id, skillId:sp.id, name:pickText(sp.name, getLang()), text:pickText(sp.useText, getLang()) };
        }
        if (skillPlan.mode === 'run') { sk.pending = null; sk.pendingLabel = null; sk.pendingAt = null; sk.used[sp.id] = (sk.used[sp.id] || 0) + 1; sk.lastUse[sp.id] = skillPlan.turn; }
        else this.announceFoeSkill(B, counter, skillPlan, say);
        sk.turns = skillPlan.act;
      } else if (hasSkills(counter)) skillState(counter).turns++;
      const d = ultimate ? ultimate.damage : heavy ? heavy.damage : normal;
      if (ultimate) {
        ultimate.by = counter.who;   // the cutscene shows who is attacking
        B.ultimate = ultimate;
        B.ultimateUsed = true;
        B.ultimateLastTurn = B.turn;
        (B.ultimateActs ||= []).push(bossAct);
      }
      const victims = ultimate
        ? [{id:'you'}, ...this.battleActors().filter(c => c.id !== 'you' && !c.summoned).map(actor => ({id:actor.id,actor}))]   // FB3-EV5: a called helper is a spirit of the lamp - the foes' blows never reach it
        : [B.kind === 'questFight' ? this.foeTarget(counter) : this.enemyTarget()];
      B.dmg.enemyHits = [];
      B.dmg.hitActors = [];
      for (const victim of victims) {
        const guarded=!!B.defending?.[victim.id];
        const afterDefend=guarded?Math.max(1,Math.round(d*DEFEND_DAMAGE_RATIO)):d;
        const { damage, absorbed } = absorbShield(B, victim.id, afterDefend);
        B.dmg.enemyHits.push({id:victim.id,damage,absorbed,...(guarded?{reduced:true,before:d}:{})});
        if(guarded){B.dmg.guarded=true;say(`🛡️ ${victim.actor?.name||'ยมบาทน้อย'}ตั้งรับไว้ — ความเสียหายลดจาก ${d} เหลือ ${damage}`);}
        if (victim.actor) B.dmg.hitActors.push({...victim.actor});
        if (victim.id === 'you') { B.youHp = Math.max(0, B.youHp - damage); B.dmg.you = damage; }
        else { victim.actor.morale = Math.max(0, victim.actor.morale - moralePoints(this,damage,victim.actor)); B.dmg.crew = damage;
          if (!victim.actor.morale) this.downActor(victim.actor); }
      }
      B.dmg.targetActorId = victims[0].id;
      B.dmg.hitActor = B.dmg.hitActors[0];
      // QUEST-REWARDS: rope / gauze — the victim's special is blocked for one of its own turns (sealWhy · cleared by completeCombatTurn or by พระคุณปลดปล่อย)
      if (counter.seal && !ultimate && victims[0].actor && !B.sealed?.[victims[0].id]) {
        (B.sealed ||= {})[victims[0].id] = { by:counter.seal, until:(B.actorTurns?.[victims[0].id] || 0) + 1 };
        B.dmg.sealedId = victims[0].id;
        say(`${victims[0].actor.name || 'ยมทูต'}${counter.seal === 'rope' ? 'ถูกเชือกรัด' : 'ถูกผ้าปิดปาก'} — ใช้ท่าพิเศษไม่ได้หนึ่งตา`);
      }
      if (victims.some(v => v.actor)) this.save();
      const dealt = B.dmg.enemyHits[0]?.damage ?? d;     // L2: the number after the defend stance, not before
      say(ultimate ? `${B.who}ใช้${ultimate.name} — บารมีท่านหาย ${dealt}` : heavy ? `${counter.who}ใช้${pickText(heavy.skill.name, getLang())} — บารมีท่านหาย ${dealt}` : `บารมีท่านหาย ${dealt}`);
      if (!B.over) talk('hit');
      if (ultimate) B.talk = `${B.who}ใช้${ultimate.name}!`;
    }
    B.turn++;

    if (B.youHp <= 0 && (this.inventory.spareHeart || 0) > 0) {
      if (--this.inventory.spareHeart <= 0) delete this.inventory.spareHeart;
      B.youHp = Math.max(1, Math.round(B.youMax * 0.4));
      say(`❤️ หัวใจสำรองแตกสลาย — ยมบาทน้อยลุกขึ้นด้วยบารมี ${B.youHp}`);
    }
    if (B.youHp <= 0) {
      B.over = 'lose';
      if (B.kind === 'practice') { this.onChange(); return true; }
      talk('win');
      if (B.kind === 'prisonBreak') {
        const event = ZONE_EVENTS.th[0];
        this.zoneEvents.th.prisonBreak = 'pending';
        this.hp = 1;
        this.order = clamp(this.order - event.lose.order, 0, 100);
        B.talk = t('event.prisonBreak.lose');
        say(B.talk);
      } else if (B.kind === 'frontierBreach') {
        this.zoneEvents.th.frontierBreach = 'pending';
        this.hp = 1;
        this.benchLockedGuard();
        B.talk = t('event.frontierBreach.lose');
        say(B.talk);
      } else if (B.kind === 'devaTest') {
        this.zoneEvents.th.devaTest = 'pending';
        this.hp = 1;
        B.talk = t('event.devaTest.lose');
        say(B.talk);
      } else if (B.challenge) {
        this.loseChallenge(B, say);
      } else if (B.replayColosseum) {
        this.hp = 1;
        say(t('colosseum.replayLost'));
      } else if (B.kind === 'zoneEvent' && B.eventKey === SITA.eventKey) {
        this.hp = 1;
        this.finishHanuman(true);
        B.talk = getLang()==='en' ? 'Hanuman stays his hand at Sita’s request.' : 'หนุมานหยุดมือเมื่อนางสีดาเอ่ยห้าม';
        say(B.talk);
      } else if (B.kind === 'zoneEvent') {
        const loseEv = ZONE_EVENTS[B.zone]?.find(e => e.k === B.eventKey);
        if (loseEv?.loseStory) this.queueStory(loseEv.loseStory);   // Z2-EVENTS: the foe lets Yama rise (once per scene)
        this.zoneEvents[B.zone][B.eventKey] = 'pending';
        if (B.eventKey === Z3_FRONTIER.eventKey || B.eventKey === Z4T.eventKey) this.benchLockedGuard();   // T7/2: the guest Guard goes back until the fight is won
        this.hp = 1;
        B.talk = B.zone==='th' && getLang()==='en' ? (loseEv?.loseText?.en?.text || 'Rest at the Tea Pavilion, then try again.') : loseEv?.loseText?.text || `${loseEv?.title.th || 'ศัตรู'}ยังรออยู่ที่ชายแดน — ไปพักศาลาน้ำชาแล้วกลับมาท้าสู้ใหม่`;
        say(B.talk);
      } else if (B.kind === 'questFight') {
        say('ทีมถอยมาตั้งหลัก — ไม่เสียความคืบหน้าของภารกิจ กลับไปคุยเพื่อสู้ใหม่ได้');
      } else if (B.kind === 'frontier') {
        this.hp = Math.max(1, this.hp - 8);
        say('ทีมถอยกลับเข้าประตู — ชายแดนยังไม่แตก แต่บารมีท่านหาย 8');
      } else if (B.kind === 'mob') {
        this.hp = Math.max(1, this.hp - MOB.fightLose);
        say(`ท่านถอยออกมา — ${B.who}ยังอยู่ในโซน · บารมีหาย ${MOB.fightLose}`);
      } else if (B.kind === 'zoneBoss') {
        this.hp = 1;
        if (B.zone === 'asia') this.queueStory('z2-lian-lose');
        if (B.zone === 'west') this.queueStory(SEV.sevLoseStory);   // T7b-2/5: Severin closes his ledger for now (Rae z3-sev-lose); the serpent is not fought again
        this.bossRetryAt[B.zone] = 0;
        this.bossGuarding[B.zone] = true;
        say(`${B.who}ยืนรอที่สะพาน — ท่านพร้อมเมื่อไหร่เดินเข้าไปท้าสู้`);
      } else {
        this.hp = Math.max(1, this.hp - BATTLE.loseHp);
        this.order = clamp(this.order - 6, 0, 100);
        say(`ท่านคุกเข่าลง — เขาหลุดกลับเข้าคิว · บารมีหาย ${BATTLE.loseHp} · ระเบียบตก 6`);
      }
    }
    if (this.isFinalBattle(B)) this.persistFinalEvent();
    this.onChange();
    return true;
  },

  /** ปิดฉากต่อสู้ — คืนค่าบารมีตามที่เหลือจริง แล้วปล่อยเกมเดินต่อ */
  endBattle() {
    const B = this.battle;
    if (!B || (this.isFinalBattle(B) && !B.over)) return null;
    this.battle = null;
    if (B.kind === 'practice') {
      Object.assign(this,B.practice);
      this.onChange();
      return B;
    }
    if (lampOwned(this) && lampAllSpent(this)) this.queueNotice('lamp-low');   // T4 NA-3: the first time every flame is spent, said once after the fight
    this.updateActorRecovery();      // KO-CREW: teammates who fell in this battle walk to the tea house now (win, lose or flee), not at the moment they fell
    if(B.dungeonToken){
      if (this.zoneTravel.active?.pending) resolveDungeonEncounter(this,B.dungeonToken,B.over==='win');
      this.mobs=this.mobs.filter(m=>m.dungeonToken!==B.dungeonToken);
      // L5: the single hook for "fled / lost a route fight": step back from the enemy and give it a short rest from chasing.
      if(B.over!=='win')this.retreatFromDungeonFoe(B.dungeonRetreatProgress);
    }
    if (B.over === 'lose' && this.zoneTravel.active) delete this.zoneTravel.active.onRoad;
    // QUEST-REWARDS: a quest fight is a story duel — win moves the quest on, lose / flee costs nothing (no penalty, the quest keeps its step).
    // T5'/0 (owner 19 Nov, "every kind of fight"): a LOST quest fight also ends with the tea-house wake-up scene (Nira wakes everybody) - the scene is not a penalty, it only moves Yama there.
    if (B.kind === 'questFight') {
      if (B.over === 'win') this.hp = clamp(B.youHp, 1, this.hpMax);
      if (B.over === 'lose' && QUEST_FIGHT_LOSE_TO_TEA) {
        this.pendingRecovery = { zone:this.zone, outfit:this.outfit || this.zone, stage:'return', foe:B.who, bg:B.bg };
        this.player.tx = null; this.player.ty = null; this.player.path = null;
      }
      finishQuestFight(this, B);
      this.pendingReward = null;
      this.save(); this.onChange(); return B;
    }
    const hanumanLoss = B.over === 'lose' && B.kind === 'zoneEvent' && B.eventKey === SITA.eventKey;
    if (B.over === 'lose') {
      if (!hanumanLoss) this.pendingRecovery = { zone:this.zone, outfit:this.outfit || this.zone, stage:'return', foe:B.who, bg:B.bg };
      this.hp = Math.max(1, this.hp);
      this.yamaDone = false;
      this.over = null;
      this.huntMob = false;
      this.player.tx = null; this.player.ty = null; this.player.path = null;
    }
    if (B.over === 'win' && !this.isFinalBattle(B)) {
      recordBossGuideWin(this,B);
      if (queueBossJustice(this,B)) {
        // The reward opens after the hearing. Leave the current town visible behind it.
        if (B.summary) B.summary.background = null;
        this.save();
      }
    }
    // ชุด 28B — ตั้งก่อน onChange ทุกทางออกของฟังก์ชันนี้ ui.js จะเด้งหน้าต่างรางวัลจากค่านี้ (หลังเรื่องราว/พลังใหม่)
    this.pendingReward = B.over === 'win' && B.summary ? B.summary : null;
    if (B.dungeonToken) this.save();
    // คุณเป้ 4 ต.ค. 2569: หมดแรงจากศึกนี้ก็กลับไปนอนพักฟื้นเหมือนศึกอื่น
    if (B.kind === 'yama') {
      this.hp = 1;
      this.log('หมดแรงในการต่อสู้ — กลับไปพักที่ศาลาน้ำชา', 'bad');
      this.save(); this.onChange(); return B;
    }
    // ตัดสินพลาดติดกันครบ 3 ครั้ง — แพ้พ่อแล้วโดนลงทัณฑ์กระทะทองแดง ไม่ใช่ Game Over อีกต่อไป
    // (คุณเป้สั่ง 17 ก.ย. 2569: "ไม่รีเซ็ตโซน ไม่ Game Over" — เล่นต่อได้เลยหลังไปพักที่ศาลาน้ำชา)
    if (B.kind === 'dad') {
      this.dadFight = false;
      this.hp = DAD.punishHp;
      this.reds = 0;
      if (B.reason === 'karma') this.karma = 70;
      if (B.reason === 'order') {
        this.order = ORDER_WARN.restore;
        this.orderWarns = 0;
        this.orderWarnAt = this.tick + ORDER_WARN.gap;
      }
      // ข้อ G คุณเป้เจอ 25 ก.ย. 2569 — "พญายม" แทนด้วยผู้ตรวจการของโซนนั้น · "พ่อลงมาตบจริง" (คำว่า
      // "พ่อ" เดี่ยว ๆ ไม่ผ่าน fmtAuthority เพราะชนกับคำอื่นได้ เช่น "พ่อค้า") แทนด้วยชื่อผู้ตรวจการตรง ๆ
      const auth = authorityOf(this.zone);
      const reasonText = fmtAuthority(B.reason === 'karma'
        ? 'กรรมในบัญชีของท่านเต็ม พญายมจึงส่งท่านลงกระทะทองแดงให้รับผลด้วยตัวเอง — บารมีเหลือ 1 และกรรมลดลงเหลือ 70 หลังชดใช้บางส่วน'
        : B.reason === 'order'
          ? `ปล่อยให้คิวล้นจนระเบียบพัง พญายมส่งท่านลงกระทะทองแดง — บารมีเหลือ 1 และยกระเบียบกลับมา ${ORDER_WARN.restore} ให้ตั้งหลักใหม่`
          : B.reason === 'hp'
            ? 'บารมีหมดจนพญายมต้องลงมาหยุดเหตุด้วยตัวเอง — ท่านถูกส่งลงกระทะทองแดง แล้วกลับมาด้วยบารมี 1'
            : fmtAuthority(DAD.punishText, this.zone), this.zone);
      this.pendingDadPunish = { title: DAD.punishTitle, text: reasonText };
      if (this.pendingRecovery) this.pendingRecovery.stage = 'sleep';
      const pot = STATIONS.find(s => s.k === 'krata');
      if (pot) { const p = nearestWalk(pot.x,pot.y); this.player.x=p[0]; this.player.y=p[1]; }
      this.log(fmtAuthority(B.reason === 'karma'
        ? '🍳 กรรมเต็มบัญชี — แพ้พญายมและถูกลงกระทะทองแดง · บารมีเหลือ 1 · กรรมลดเหลือ 70'
        : B.reason === 'order'
          ? `🍳 ระเบียบพัง — ถูกลงกระทะทองแดง · บารมีเหลือ 1 · ระเบียบกลับมา ${ORDER_WARN.restore}`
          : B.reason === 'hp'
            ? '🍳 บารมีหมด — ถูกลงกระทะทองแดงและกลับมาด้วยบารมี 1'
            : `🍳 ${this.zone === 'th' ? 'พ่อ' : auth.title}ลงมาตบจริง — ลงทัณฑ์ในกระทะทองแดงแล้วปล่อยกลับไปคุมโซนต่อ`, this.zone), 'boss');
      this.onChange(); return B;
    }
    if (B.over === 'win') this.hp = clamp(B.youHp, 1, this.hpMax);
    if (B.kind === 'frontierBreach') {
      this.log(B.over === 'win' ? t('event.frontierBreach.win') : t('event.frontierBreach.lose'),
        B.over === 'win' ? 'good' : 'bad');
      this.save(); this.onChange(); return B;
    }
    if (B.kind === 'devaTest') {
      this.log(B.over === 'win' ? t('event.devaTest.win') : t('event.devaTest.lose'),
        B.over === 'win' ? 'good' : 'bad');
      this.save(); this.onChange(); return B;
    }
    if (B.kind === 'prisonBreak') {
      this.log(B.over === 'win' ? t('event.prisonBreak.win') : t('event.prisonBreak.lose'),
        B.over === 'win' ? 'good' : 'bad');
      this.save(); this.onChange(); return B;
    }
    if (this.isFinalBattle(B)) {
      const s = this.finalEventState();
      if (B.over !== 'win') {
        s.activeEncounter = null;
        s.phase = finalPhaseAfterBattle(s);
      } else if (B.encounter === 'boss') {
        s.phase = 'justice'; this.gameCompleted = false;
        this.bossGuarding.cyberhell = false;
        queueBossJustice(this,B,{final:true}); this.queueStory(Z4H.archonDownStory); this.queueStory('ending-capture');   // T8d (Rae 8.5): the three lines after the win come first
        this.over = null;
      }
      this.pendingReward = s.pendingReward;
      this.persistFinalEvent(); this.onChange(); return B;
    }
    if (B.replayColosseum) {
      this.save(); this.onChange(); return B;
    }
    if (B.kind === 'zoneEvent') {
      if (B.eventKey === 'cyberRescue' && B.over !== 'win') this.devaVisits.cyberhell = { phase:'waiting' };
      if (B.eventKey === 'westDevaTest' && B.over !== 'win')
        this.devaVisits.west = { phase:'waiting', arrived:true, elapsed:WEST_DEVA_EXIT_MS };
      const ev = ZONE_EVENTS[B.zone]?.find(e => e.k === B.eventKey);
      if (B.challenge) {
        if (B.over !== 'win') this.log(`⚔️ ${t('challenge.log.lose')}`, 'bad');
        this.save(); this.onChange(); return B;
      }
      this.log(hanumanLoss ? B.talk : B.over === 'win'
        ? `⚔️ ชนะ${ev?.title.th || 'อีเวนต์'}${ev?.reward?.ability ? ' — ได้พลังใหม่' : ''}`
        : `⚔️ แพ้${ev?.title.th || 'อีเวนต์'} — ศัตรูรอให้กลับมาท้าอีกครั้ง`,
        hanumanLoss ? 'event' : B.over === 'win' ? 'good' : 'bad');
      if (B.over === 'win' && ev?.reward?.ending) {
        this.gameCompleted = true;
        this.queueStory('ending');
        this.over = { k:'finalWin', title:'ยมบาทน้อยพิชิตนรกทั้งสี่สาขา',
          text:'ยมบาทน้อยช่วยหัวหน้าทั้งสี่สาขาให้หลุดจากการควบคุม แล้วชนะบอสสุดท้าย นิราปิดแฟ้มคดีเล่มสุดท้ายลง ยมบาทน้อยปกครองทั้ง 4 โซนด้วยความสงบสุข' };
      }
      this.save(); this.onChange(); return B;
    }
    if (B.kind === 'zoneBoss') {
      // บทตอนบอสแพ้/ยมบาทน้อยแพ้ ใช้บท "ผู้ตรวจการ" ของ Rae แทน log ทั่วไป (17 ก.ย. 2569)
      // ผ่าน Reese fact-check แล้ว — ดู ZONES[].bossWin/bossLose ใน data.js ห้ามแก้ถ้อยคำ
      const zb = ZONES.find(z => z.k === B.zone);
      const winLine = zb?.bossWin ? zb.bossWin.join(' ') : '';
      this.log(B.over === 'win'
        ? `👑 ชนะ${B.who} — ${winLine || 'ปลดทางไปโซนถัดไป'}`
        : `👑 แพ้${B.who} — ${zb?.bossLose || 'เขาเฝ้าสะพานอยู่ เดินเข้าไปท้าสู้เมื่อพร้อม'}`,
        B.over === 'win' ? 'good' : 'event');
      this.checkEnd(); this.onChange(); return B;
    }
    if (B.kind === 'mob') {
      if (B.over === 'win') {
        const i = this.mobs.findIndex(m => (m.id ?? -1) === B.mobId);
        if (i >= 0) this.mobs.splice(i, 1);
        else if (!B.dungeonToken && this.mobs[B.mobIndex]) this.mobs.splice(B.mobIndex, 1);
        this.log(`⚔️ ปราบ${B.who}ลงได้`, 'good');
      } else {
        this.log(`⚔️ ${B.who}ยังอยู่ — ปล่อยไว้ระเบียบจะตกไปเรื่อย ๆ`, 'bad');
      }
      this.checkEnd(); this.onChange(); return B;
    }
    if (B.kind === 'frontier') {
      this.log(B.over === 'win'
        ? `🏯 ป้องกันชายแดนระลอกที่ ${B.wave} สำเร็จ — ได้ ${B.reward?.coin || 0} เบี้ยกรรมและของจากสนามรบ`
        : `🏯 ทีมถอยจากชายแดนระลอกที่ ${B.wave} — จัดทีมแล้วกลับไปลองใหม่ได้`,
        B.over === 'win' ? 'good' : 'bad');
      this.checkEnd(); this.onChange(); return B;
    }
    this.log(B.over === 'win'
      ? `⚔️ ปราบ${B.who}ลงได้ — ลากเข้าสถานีได้แล้ว`
      : `⚔️ ${B.who}สลัดหลุดไปได้ — กลับเข้าคิวไปยืนรออีกครั้ง`, B.over === 'win' ? 'good' : 'bad');
    this.checkEnd();
    this.onChange();
    return B;
  },

  // ---------- Phase 3 · ย้ายโซน ----------
  thawWestSpirits() {
    const delay = Math.max(0, Date.now() - (this.westFreezeAt || Date.now()));
    for (const v of this.transits) for (const key of ['started','pickupAt','departAt','arriveAt'])
      if (v[key] != null) v[key] += delay;
    for (const st of this.stations) for (const slot of st.slots)
      if (slot.pendingUntil) slot.pendingUntil += delay;
    this.westFreezeAt = null;
  },
  advanceWestDeva(dt) {
    const visit = this.devaVisits.west;
    if (this.paused || this.over || !Number.isFinite(dt) || dt <= 0 || this.zone !== 'west' || visit?.phase !== 'descending' || this.battle || this.storyQueue.length) return;
    visit.elapsed = (visit.elapsed || 0) + dt;
    if (visit.elapsed < (visit.arrived ? WEST_DEVA_EXIT_MS : WEST_DEVA_RUN_MS)) return;
    if (visit.arrived) { visit.phase = 'waiting'; visit.elapsed = WEST_DEVA_EXIT_MS; }
    else { visit.phase = 'intro'; visit.elapsed = WEST_DEVA_RUN_MS; this.queueStory('deva-west'); }
    this.save(); this.onChange();
  },
  /** FB8-T3: a save / a closed game in the middle of Kuroha's arrival (the battle itself is not saved, the visit keeps it): put the fight back so it is played inside it. */
  resumeDevaStrike() {
    const visit = this.devaVisits.asia;
    if (this.battle || this.over || this.zone !== 'asia' || visit?.phase !== 'descending' || !visit.battle) return false;
    this.battle = visit.battle; this.battle.devaStrike = true; this.battle.devaArrived = true; this.battle.commandBusy = false;
    delete this.battle.turnAction;
    this.onChange(); return true;
  },
  finishDevaDescent() {
    const visit = this.devaVisits.asia;
    if (visit?.phase !== 'descending') return false;
    visit.phase = 'intro';
    if (this.battle && this.battle === visit.battle) this.battle = null;
    this.queueStory('deva-asia'); this.save(); this.onChange(); return true;
  },
  completeDevaArrival() {
    const visit = this.devaVisits.asia;
    if (visit?.phase !== 'intro') return false;
    visit.phase = 'waiting';
    const b = visit.battle; delete visit.battle;
    if (b && this.zoneEventStatus('asiaPrisonFire') !== 'cleared') {
      b.devaResolution = true; b.commandBusy = false; delete b.devaStrike;
      const foe = b.foes.find(f => f.hp > 0);
      if (foe) {
        foe.hp = 1; b.selectedFoeId = foe.id; this.battle = b;
        const change = this.onChange; this.onChange = () => {};
        try { this.battleAct('atk'); this.endBattle(); } finally { this.onChange = change; }
      }
    }
    this.save(); return true;
  },
  /** T5'/3 (Rae 6.1): the first time the walk to Border 1-2 reaches the middle of the cave with Yomathat beside Yama - the cage scene plays before that checkpoint's fight. */
  caveSceneDue(idx = null) {
    const st = dungeonStatus(this);
    if (!st || this.zone !== 'th' || st.route.id !== 'th:asia' || !bossGuideFollowing(this) || this.storySeen[YOMATHAT.fatherStory] || this.battle) return false;
    const cave = routeBossCave(st.route.id), i = Number.isInteger(idx) ? idx : st.checkpoint;
    return !!cave && i === cave.checkpoint;
  },
  /** T6/5 (Rae R2 B 5.1): the first time the walk to Border 2-3 reaches its middle checkpoint with Musashi beside Yama, the water cave comes first (NR-1 -> z2-ryujin-open -> the fight). */
  ryujinFightDue(idx = null) {
    const st = dungeonStatus(this);
    if (!st || this.zone !== 'asia' || st.route.id !== 'asia:west' || !bossGuideFollowing(this) || this.battle || this.ryujinDone()) return false;
    return (Number.isInteger(idx) ? idx : st.checkpoint) === RYUJIN.checkpoint;
  },
  ryujinDone() { return this.zoneEventStatus(RYUJIN.eventKey) === 'cleared' || !!this.storySeen[RYUJIN.winStory]; },
  startRyujinFight() {
    if (this.battle || this.zone !== 'asia' || !bossGuideFollowing(this) || this.ryujinDone()) return null;
    const states = this.zoneEvents.asia ||= {};
    if (states[RYUJIN.eventKey] !== 'pending' && states[RYUJIN.eventKey] !== 'active') states[RYUJIN.eventKey] = 'pending';
    return this.startZoneEvent(RYUJIN.eventKey);
  },
  /** T6/6 (Rae R2 B 6.1): the end of the walk to Border 2-3 reached with Musashi beside Yama and the western gate not yet opened - NC-1, the scene, the fight, his bow come first, then Musashi's farewell. */
  cerberusFightDue() {
    const st = dungeonStatus(this);
    return !!st && this.zone === 'asia' && st.route.id === 'asia:west' && !this.battle && bossGuideFollowing(this) && !this.cerberusGuarding();
  },
  /** he has bowed and keeps the gate (a save without the Musashi walk - an old one that reached Zone 3 - never gets him standing there) */
  cerberusGuarding() { return this.zoneEventStatus(CERBERUS.eventKey) === 'cleared' || !!this.storySeen[CERBERUS.winStory]; },
  startCerberusFight() {
    if (!this.cerberusFightDue()) return null;
    const states = this.zoneEvents.asia ||= {};
    if (states[CERBERUS.eventKey] !== 'pending' && states[CERBERUS.eventKey] !== 'active') states[CERBERUS.eventKey] = 'pending';
    return this.startZoneEvent(CERBERUS.eventKey);
  },
  /** T6/6 (Rae 6.6, owner 15 Nov item 4): while he stands at the western gate a foe that comes near the gate is driven off (one of Rae's three lines, once per foe). Called from the map tick. */
  cerberusGuardTick() {
    if (this.zone !== 'west' || !this.cerberusGuarding() || this.battle) return false;
    const gate = ZONE_ENTRY.gate, m = this.mobs.find(x => !x.eventKey && !x.cerbSaid && Math.hypot(x.x - gate[0], x.y - gate[1]) < CERBERUS.reach);
    if (!m) return false;
    m.cerbSaid = true; this.log(`🐕 ${GUARD_LINES[Math.floor(Math.random() * GUARD_LINES.length)].th}`, 'act');
    m.hp = Math.min(m.hp, 1); this.strike(this.mobs.indexOf(m), 'เซอร์เบอรัส'); return true;
  },
  /** T7/2 (owner 19 Nov, item 7): once he stands at the western gate, Cerberus also steps into the FRONTIER fights of Zone 3 and helps like a Guard - one lunge at the chosen foe after Yama's action, then the Guard's 1-minute wait
   *  (GUARD.helpCdMs, real time). Simplified: he is not a commandable actor, and his lunge never kills (it leaves the foe on 1 hp at least) so the fight's own win / wave bookkeeping stays untouched. He is NOT the Guard and NOT a helper of the lamp.
   *  Not in the case-5 waves 1-4 (he is a foe in wave 4 and wakes only for Valdric's wave 5). */
  cerberusAssistReady(B = this.battle, now = Date.now()) {
    if (this.zone !== 'west' || !B || B.over || B.pendingWave || B.storyInterlude || !this.cerberusGuarding() || now < (this.cerberusReadyAt || 0)) return false;
    if (B.kind === 'frontier') return true;
    if (B.kind !== 'zoneEvent') return false;
    const ev = ZONE_EVENTS.west.find(e => e.k === B.eventKey);
    return !!ev && ev.team === 'frontier' && (B.eventKey !== Z3_FRONTIER.eventKey || B.wave === 5);
  },
  cerberusAssist(B = this.battle, now = Date.now()) {
    if (!this.cerberusAssistReady(B, now)) return false;
    const foe = B.foes.find(f => f.id === B.selectedFoeId && f.hp > 1) || B.foes.find(f => f.hp > 1);
    if (!foe) return false;
    const dmg = Math.min(foe.hp - 1, GUARD.battleAtk);
    foe.hp -= dmg; this.cerberusReadyAt = now + GUARD.helpCdMs;
    B.cerberusStrike = { foeId:foe.id, dmg, at:now }; B.talk = `${langPick(GUARD_LINES[Math.floor(Math.random() * GUARD_LINES.length)])}`;
    this.onChange(); return true;
  },
  /** T5'/4 (Rae 7.1): the end of the border walk reached with Yomathat beside Yama and Guan Yu not yet convinced - the gate scene + fight come first. */
  gateFightDue() {
    const st = dungeonStatus(this);
    return !!st && this.zone === 'th' && st.route.id === 'th:asia' && !this.guanyuEarned && !this.battle && bossGuideFollowing(this);
  },
  /** Opens the fight of the gate (the event row `z2Gate` lives in Zone 1's table); `null` when it cannot start. */
  startGateFight() {
    if (!this.gateFightDue()) return null;
    const states = this.zoneEvents.th ||= {};
    if (states[GATE.eventKey] !== 'pending' && states[GATE.eventKey] !== 'active') states[GATE.eventKey] = 'pending';
    return this.startZoneEvent(GATE.eventKey);
  },
  // ---------- T5'/7 · the boatman and his quest (src/boatman.js) ----------
  /** called when a boat journey STARTS (ui.js sailTo): the first ever ride plays his one-page greeting first. Returns true when that scene was queued. */
  boatFirstRide() {
    const b = ensureBoatman(this); if (b.firstSeen) return false;
    b.firstSeen = true; this.queueStory('boatman-first'); this.save(); return true;
  },
  /** Called after a crossing. New verses begin when Yama rings a harbour bell and speaks to Lung Chaew. */
  boatArrived() {
    const b = ensureBoatman(this); b.rides++;
    this.log(`🚣 ${boatLine(this, 'mid')}`, 'event');
    this.log(`🚣 ${boatLine(this, 'arrive')}`, 'event');
  },
  boatCompose(choices) {
    const b = ensureBoatman(this), zone = this.zone;
    if (!this.atHarbour() || !this.harbourBellAvailable() || this.battle || this.mapTravel || !boatPoem(zone, choices)) return false;
    const first = !b.poems[zone];
    b.poems[zone] = [...choices];
    const complete = Object.keys(BOAT_POEMS).every(k => boatPoem(k, b.poems[k]));
    if (complete && b.quest !== 'done') {
      b.quest = 'done';
      this.coin += BOATMAN.reward.coin;
      const notes = (this.journalNotes ||= []);
      if (!notes.includes(OAR_NOTE.th) && !notes.includes(OAR_NOTE.before)) notes.push(OAR_NOTE.th);
      this.queueNotice(BOATMAN.doneNotice);   // BS1: shown after the song scene (a notice waits for the window to close; it is saved, so closing the game mid-song keeps it)
      this.log(`🎶 แต่งกลอนครบสี่ท่า · ได้ ${BOATMAN.reward.coin} เบี้ยกรรมและไม้แจวเพลงเรือ`, 'good');
    } else if (first) {
      this.log('🎶 ลุงแจวจำกลอนบทนี้ไว้ร้องระหว่างพายเรือ', 'good');
    }
    this.save(); this.onChange(); return true;
  },
  /** step 2: Yama stands at the end of the landing and listens - this zone's verse (Zone 1 = verse 2, Zone 2 = verse 3). */
  boatListen() {
    if (!canListen(this)) return false;
    const b = ensureBoatman(this); b.heard[this.zone] = true;
    this.queueStory(`boatman-verse-${this.zone}`);
    this.notices.push(BOATMAN.heardNotice);   // not deduplicated: it is said once per verse (NB-2)
    this.save(); this.onChange(); return true;
  },
  /** step 3 + 4: he is sung to; 60 coins and the keepsake (a journal line). */
  boatSing() {
    if (!canSing(this)) return false;
    const b = ensureBoatman(this); b.quest = 'done'; this.coin += BOATMAN.reward.coin;
    const note = BOATMAN_TEXT.keepsake.th; if (!(this.journalNotes ||= []).includes(note)) this.journalNotes.push(note);
    this.queueStory('boatman-sing'); this.queueNotice(BOATMAN.doneNotice);
    this.log(`🎶 ลุงแจวฟังเพลงจนจบ — ได้ ${BOATMAN.reward.coin} เบี้ยกรรม และ ไม้แจวเพลงเรือ`, 'good');
    this.save(); this.onChange(); return true;
  },
  bossGuideWaiting() {return bossGuideWaiting(this);},
  bossGuideFollowing() {return bossGuideFollowing(this);},
  inviteBossGuide() {if(!queueBossGuideStory(this,'welcome'))return false;this.save();this.onChange();return true;},
  farewellBossGuide() {if(!queueBossGuideStory(this,'farewell'))return false;this.save();this.onChange();return true;},
  queueStory(key, reward = null) {
    if (this.storySeen[key] || this.storyQueue.some(p => p.key === key)) return;
    this.storyQueue.push({ key, reward, stage:storyOf(key) ? 'comic' : 'reward' });
  },
  completeStory() {
    const next = this.storyQueue.shift();
    if (next) this.storySeen[next.key] = true;
    finishSignalStory(this,next?.key);
    completeBossGuideStory(this,next?.key);
    completeBossJusticeStory(this,next?.key);
    if (next?.key === 'deva-west' && this.devaVisits.west?.phase === 'intro')
      Object.assign(this.devaVisits.west, { phase:'descending', arrived:true, elapsed:0 });
    if (next?.key === 'deva-west') this.queueNotice(EIRLIN.waitNotice);   // T7b/4 (N10-1): she waits for the test
    if (next?.key === SEV.winStory && !(this.journalNotes ||= []).includes(SEV_JOURNAL.th)) this.journalNotes.push(SEV_JOURNAL.th);   // T7b-2/5: the clue on his last page
    if (next?.key === SEV.collateralStory) { this.unlockHelper(SEV.helper, true); this.home67 ||= { phase:'waiting' }; this.queueNotice(SEV.home67Notice); }   // T7b-2/5 (D4: NS-1 = lamp-helper-jormungandr; NS-2 is CUT) - Severin's ship has left, HOME-67 stands on the pier (NH-1)
    if (next?.key === Z4L.winStory && this.lupin?.phase === 'taken') { this.lupin = { phase:'done' }; this.unlockHelper(Z4L.helper, true); }   // T8b/6: the quest ends (NQ-2 came with the win) and helper no. 12 is in the lamp (NU-1 = lamp-helper-lupin)
    if (next?.key === Z4T.joinStory && !(this.journalNotes ||= []).includes(Z4T_JOURNAL.th)) this.journalNotes.push(Z4T_JOURNAL.th);   // T8b/2: WATSON-03 in the journal
    if (next?.key === EIRLIN.winStory) { this.queueNotice(EIRLIN.crateNotice); this.unlockHelper(EIRLIN.helper); }   // T7b/4 (N10-4' the crate = the valkyrieSpear reward; D4: her own event is passed -> helper no. 8, NE-1)
    if (next?.key === 'deva-cyberhell') {
      this.devaVisits.cyberhell = { phase:'waiting' };
      // Arrival walk ends on the same throne spot as Lumen and hides him; step Yama down to the stairs.
      const lumen = DEVA_MAP.cyberhell;
      if (Math.hypot(this.player.x - lumen.x, this.player.y - lumen.y) < 90) {
        const spot = nearestWalk(lumen.x, lumen.y + 110) || [lumen.x, lumen.y + 110];
        Object.assign(this.player, { x:spot[0], y:spot[1], tx:null, ty:null, path:null });
      }
    }
    if (next?.key === 'deva-asia') this.completeDevaArrival();
    if (next?.key === 'sita-phantom') recordSitaClue(this);
    if (next?.key === 'boss-guide-th-praise') this.queueNotice(YOMATHAT.waitNotice);   // T5'/2 (NY-1): he waits at the harbor
    if (next?.key === 'boss-guide-th-welcome') this.queueNotice(YOMATHAT.joinNotice);
    if (next?.key === GATE.giftStory) { this.queueNotice(GATE.flameNotice); unlockSummoner(this, 'yomathat'); this.save(); }   // NY-4 says it, so no second "new helper" window   // T5'/5 (NY-4, D4; NY-3 is the grant receipt of boss-guides.js): he leaves the team and leaves a flame (the grant + outfit come from boss-guides.js)   // T5'/2 (NY-2): he is in the team
    if (next?.key === CERBERUS.winStory) this.queueNotice(CERBERUS.winNotice);   // T6/6 (NC-3)
    if (next?.key === CERBERUS.farewellStory) this.unlockHelper(CERBERUS.helper);   // T6/7 (D4): Musashi leaves the team and a flame in the lamp (NM-1 = lamp-helper-musashi)
    if (next?.key === RYUJIN.winStory) this.unlockHelper(RYUJIN.helper, true);   // T6/5 (D4): NR-3 = lamp-helper-ryujin
    if (next?.key === HARBOR.giftStory) { this.queueNotice(HARBOR.joinNotice); this.unlockHelper('liangang'); }   // T6/4: NL-2 is the grant receipt, NL-3 Musashi joins, NL-4 (lamp-helper-liangang) the flame (D4)
    if (next?.key === WUKONG_FLAME.story) this.unlockHelper('wukong');   // T6/3 (D4): his own event is passed - NA-2 (the generic helper window) follows
    if (next?.key === 'sita-lamp') this.giveLamp();
    if (KHUN_PHAEN_WINS.includes(next?.key)) {
      // completeStory saves both grants and their notices together.
      if (unlockSummoner(this, 'kumanthong')) this.queueNotice('lamp-helper-kumanthong');
    }
    for (const [id, scenes] of Object.entries(EVENT_WEAPON_STORIES)) {
      if (scenes.includes(next?.key)) this.grantEventWeapon(id);
    }
    if (next?.key) {
      const gift = keepsakeIds.find(id => KEEPSAKES[id].scene === next.key);
      if (gift) this.grantKeepsake(gift);
    }
    if (next?.key?.startsWith(GUANYIN.thanksStory)) { this.queueNotice(GUANYIN.petalNotice); if (!(this.journalNotes ||= []).includes(PETAL_NOTE)) this.journalNotes.push(PETAL_NOTE); }   // T6/2 (NGY-3): a keepsake, no stat
    if (next?.key === Z3_ARRIVE.clearStory && !(this.journalNotes ||= []).includes(Z3_PHANTOM_NOTE.th)) this.journalNotes.push(Z3_PHANTOM_NOTE.th);   // T7/1: PHANTOM-404 on Poena's roster
    if (next?.key === 'z2-ape-phantom') this.queueNotice('z2-ape-phantom');
    // T7/2 (Rae R2 C 2): Valdric falls -> NV-1 (Hypnosis) after the 3rd page; Van Helsing's scene -> NV-2 (he is the Gate Guard of the West), then N5-5 "to the dais" (moved here from the fall scene, Reese 4.3) + the journal line; after his release -> N5-6
    if (next?.key === Z4A.lumenWin) this.home67Leaves();   // T8a/3 (NH-6): the page where he asks to step out of the team has been read
    if (next?.key === Z4A.harborStory) this.home67Gift();   // T8a/3 (NH-5): the gift of the harbour scene
    if (next?.key === COL.thorWin) this.unlockHelper(COL.helperThor);   // T8a/2 (D4: his own bout is won -> helper no. 10, NT-1 = lamp-helper-thor)
    if (next?.key === COL.luciferWin) this.unlockHelper(COL.helperLucifer);   // T8a/2: helper no. 11, NL-1
    if (next?.key === Z3_FRONTIER.downStory) this.queueNotice(Z3_FRONTIER.powerNotice);
    if (next?.key === Z3_FRONTIER.guardStory) { this.queueNotice(Z3_FRONTIER.guardNotice); this.queueNotice(Z3_FRONTIER.daisNotice); if (!(this.journalNotes ||= []).includes(VH_JOURNAL.th)) this.journalNotes.push(VH_JOURNAL.th); }
    if (next?.key === 'frontier-west-boss-released') this.queueNotice(Z3_FRONTIER.manorNotice);
    if (next?.key === 'z2-akura-down') this.queueNotice('z2-akura-to-dais');             // Rae N11-5
    if (next?.key?.startsWith('deva-th-')) {
      this.devaVisits.th.phase = 'fighting';
      this.startDevaTest();
    }
    if (next?.key === 'cyber-reinforcements') this.completeFinalReinforcements();
    if (next?.key === 'ending') this.queueStory(Z4H.codaStory);   // T8d (Rae 8.6, not compulsory): every harbour open - after the ending, before the end window
    const final = this.finalEventState();
    if (next?.key === 'cyber-approach') { final.approachSeen = true; if (final.presentation === 'approach') final.presentation = 'reinforcementIntro'; }   // T8d: now the first half of the cutscene after wave 3 (no 'prepare' - the reinforcements follow)
    if (next?.key === 'z4-final-open') { final.openSeen = true; final.warpDone = true; final.presentation = 'prepare'; }   // T8d (Rae 8.1): then the preparation window with the fight button
    if (next?.key === 'cyber-reinforcements-advance') {
      final.presentation = 'control'; this.queueStory('cyber-control');
    }
    if (next?.key === 'cyber-control') { final.controlSeen = true; final.presentation = 'prepare'; }
    if (next?.key === 'cyber-duel') { final.duelSeen = true; final.presentation = 'prepare'; }
    this.save();
  },
  niraTeaSite() {
    return this.stations.find(s => s.def.k==='tea' && !s.build)?.def || STATIONS.find(d => d.k==='sala');
  },
  settleNiraAtTea() {
    const c=this.crewOf('nira'), site=this.niraTeaSite();
    if (!c || !site || !this.niraRest) return;
    if (this.niraRest.site===site.k && !c.path && Number.isFinite(c.x) && Math.hypot(c.x-site.x,c.y-site.y)<150) return;
    const [x,y]=nearestWalk(site.sx ?? site.x,site.sy ?? site.y) || [site.x,site.y];
    Object.assign(c,{x,y,path:null,wait:0});
    this.niraRest.site=site.k;
  },
  visitNira() {
    if (!this.niraRest || this.battle) return false;
    const site=this.niraTeaSite(), nira=this.crewOf('nira');
    if (!site || !nira || Math.hypot(this.player.x-site.x,this.player.y-site.y)>150) return false;
    this.settleNiraAtTea();
    this.niraRest=null;
    nira.morale=Math.min(100,nira.morale+8);
    nira.wait=0;
    nira.path=findPath(nira.x,nira.y,nira.hx,nira.hy);
    this.log('🍵 ยามาปลุกนิราที่ศาลาน้ำชา นิราลุกขึ้นเดินกลับไปทำงาน','good');
    this.save(); this.onChange(); return true;
  },

  zoneDef() { return ZONES.find(z => z.k === this.zone) || ZONES[0]; },

  zoneCaptivesFree() { return this.zone !== 'cyberhell' || this.zoneEventStatus('cyberRescue') === 'cleared'; },

  canMoveZone(k) {
    const i = ZONES.findIndex(z => z.k === k), z = ZONES[i];
    return !!z && (i === 0 || !!this.bossCleared[ZONES[i - 1].k]);
  },
  zonesOpen() { const keys=[...harbourDestinations(this),...openDungeonRoutes(this).map(r=>r.to)];return ZONES.filter(z=>keys.includes(z.k)); },
  harbourPoint() { return {x:SPOTS.ferry.from[0],y:SPOTS.ferry.from[1]}; },
  harbourBellAvailable() { return !!HARBOUR_BELLS[this.zone] && !!this.zoneTravel.ports[this.zone] && harbourOpen(this,this.zone); },
  atHarbour() {
    const p = this.harbourPoint(), bell = this.harbourBellAvailable() ? HARBOUR_BELLS[this.zone] : null;
    return Math.hypot(this.player.x-p.x,this.player.y-p.y)<=105 ||
      (!!bell && Math.hypot(this.player.x-bell.x,this.player.y-bell.y)<=105);
  },
  activatePort() {if(!this.atHarbour()||!activateHarbour(this))return false;this.save();this.onChange();return true;},
  /** T8a: HOME-67 walks with the team through Frontier 3-4 (and Zone 4's entry). Not before he has answered "I am ready" (NH-4 says so). */
  /** T8a/3 (Rae 2.1 step 6): after Lumen-01 HOME-67 steps out of the team and waits on the pier of Zone 4 (he is no longer the guest of the walk) */
  home67Leaves() {
    if (!this.home67Joined || this.home67?.phase !== 'joined') return false;
    this.home67 = { phase:'harbor' }; Object.assign(bossGuideState(this, 'west'), { following:false, farewell:true });
    this.queueNotice(Z4A_ZONE4.leftNotice); this.save(); this.onChange(); return true;
  },
  /** he can be talked to on a pier: Zone 3 until Yama has answered, Zone 4 from the moment he leaves the team */
  home67Talk() { return this.home67Waiting?.() || (this.zone === 'cyberhell' && this.home67?.phase === 'harbor' && !this.finalUnderway()); },   // T8d: while the finale is on he is bound beside Archon-Zero, not on the pier
  /** T8d: the finale is under way (NF-1 up to the end of the dais) - HOME-67 is bound at the arena, the side quest of Lupin waits (it is NOT closed: it goes on after the ending, Claudy 19 Nov) */
  finalUnderway() { const p = this.finalEventState?.().phase; return !this.gameCompleted && !!p && !['locked', 'completed'].includes(p); },
  /** T8d (NF-2 warning): HOME-67's side job (the thief who stands still) was offered and is not finished */
  lupinPending() { return !!this.home67?.gift && this.lupin?.phase !== 'done'; },
  /** NH-5: 1,200 coins + the Zone 4 robes (the robes are put on when the window is acknowledged); once */
  home67Gift() {
    if (this.home67?.phase !== 'harbor' || this.home67.gift) return false;
    this.home67.gift = true; this.coin += Z4A_ZONE4.gift; this.outfitsOwned = [...new Set(['th', ...(this.outfitsOwned || []), Z4A_ZONE4.outfit])];
    this.log(`💰 HOME-67 มอบเงิน ${Z4A_ZONE4.gift} เบี้ยกรรม และชุดประจำโซน 4`, 'good'); this.queueNotice(Z4A_ZONE4.giftNotice); this.save(); this.onChange(); return true;
  },
  /** T8b/6 (Rae D 9.1): HOME-67's side quest. He offers it on the pier of Zone 4 (after the gift scene); NQ-1 = taking the job; the stranger stands near the canteen until he is caught. The state is saved and never closed by the ending. */
  lupinOffer() { return this.zone === 'cyberhell' && this.home67?.phase === 'harbor' && !!this.home67.gift && !this.lupin?.phase && !this.finalUnderway(); },
  takeLupinQuest() { if (!this.lupinOffer()) return false; this.lupin = { phase:'taken' }; this.queueNotice(Z4L.takeNotice); this.save(); this.onChange(); return true; },
  /** where the strange worker stands: beside the canteen of this zone (the site is the station's own coordinates) */
  lupinWorkerPoint() {
    const pad=townFor(this.zone)?.lupin;
    if(pad)return {...pad};
    const st = STATIONS.find(s => s.k === 'canteen');
    return { x:Math.round((st?.x ?? 720) + 95), y:Math.round((st?.y ?? 438) + 36) };
  },
  lupinWorkerOn() { return this.zone === 'cyberhell' && this.lupin?.phase === 'taken' && !this.finalUnderway(); },
  /** the fight with Lupin (he is caught): the event is opened by hand, like the colosseum bouts */
  startLupinFight() {
    if (!this.lupinWorkerOn() || this.battle || this.over) return null;
    const states = this.zoneEvents.cyberhell ||= {}; if (states[Z4L.eventKey] !== 'pending' && states[Z4L.eventKey] !== 'active') states[Z4L.eventKey] = 'pending';
    return this.startZoneEvent(Z4L.eventKey);
  },
  home67Guest() { return !!this.home67Joined && this.home67?.phase === 'joined' && bossGuideFollowing(this); },
  /** T8a (Rae part D 1.1): the first step of the walk (checkpoint 0) - `z34-arrive`, once */
  z34ArriveDue(idx = null) {
    const st = dungeonStatus(this);
    return !!st && this.zone === 'west' && st.route.id === 'west:cyberhell' && this.home67Guest() && !this.battle && !this.storySeen[Z4A.arriveStory] && (Number.isInteger(idx) ? idx : st.checkpoint) === 0;
  },
  /** T8a/2 (Rae 1.1): the colosseum - ten bouts in a row at the middle checkpoint; the next one not yet won (null = all ten won) */
  colosseumNext() { for (let n = 1; n <= COL.bouts; n++) if (this.zoneEventStatus(COL.key(n)) !== 'cleared') return n; return null; },
  colosseumDue(idx = null) {
    const st = dungeonStatus(this);
    return !!st && this.zone === 'west' && st.route.id === 'west:cyberhell' && this.home67Guest() && !this.battle && this.colosseumNext() !== null && (Number.isInteger(idx) ? idx : st.checkpoint) === COL.checkpoint;
  },
  colosseumReplayDue() {
    return !this.battle && !this.over && !this.pendingRecovery && !this.pendingReward &&
      dungeonStatus(this)?.route.id === 'west:cyberhell' && this.colosseumNext() === null;
  },
  startColosseumReplay(n) {
    if (!Number.isInteger(n) || n < 1 || n > COL.bouts || !this.colosseumReplayDue()) return null;
    return this.startZoneEvent(COL.key(n),null,true);
  },
  startColosseumBout() {
    const n = this.colosseumNext();
    if (n === null || this.battle || this.zone !== 'west' || !this.home67Guest()) return null;
    const states = this.zoneEvents.west ||= {}, key = COL.key(n);
    if (states[key] !== 'pending' && states[key] !== 'active') states[key] = 'pending';
    return this.startZoneEvent(key);
  },
  /** T8a (1.8): the end of the walk - the gate nobody keeps (`z4-gate-silent`, once) before Zone 4 */
  silentGateDue() {
    const st = dungeonStatus(this);
    return !!st && this.zone === 'west' && st.route.id === 'west:cyberhell' && this.home67Guest() && !this.battle && !this.storySeen[Z4A.silentStory];
  },
  /** T8c: may Yama walk back through the frontier into `to` right now? (the seized world: his own lord freed, the zone below, standing at the frontier gate) */
  walkBackReady(to = walkBackTarget(this)) {
    return !!to && walkBackTarget(this) === to && !dungeonStatus(this) && !this.zoneTravel?.active && Math.hypot(this.player.x - FRONTIER.x, this.player.y - FRONTIER.y) <= FRONTIER.reach;
  },
  /** Queue the scene for this crossing and open any battle on the way. */
  walkBackPrelude(to = walkBackTarget(this)) {
    if (!this.walkBackReady(to) || this.battle || this.over || this.pendingRecovery) return false;
    if (this.zone === 'cyberhell') this.queueStory(Z4G_KEYS.passStory);
    if (to === 'asia' && walkBackCavePending(this)) {
      this.zoneEvents.west[Z4G_KEYS.caveEvent] ||= 'pending';
      this.queueStory(Z4G_KEYS.caveOpen);
    }
    if (to === 'th' && fatherCavePending(this)) this.queueStory(Z4G_KEYS.fatherCaveStory);
    this.save(); this.onChange(); return true;
  },
  returnGuardAtGate() {
    return returnGuardPending(this) && this.nearFrontierGate() && !this.pendingRecovery;
  },
  /** A return crossing reaches the destination's gate first; the fire scene follows the Guard's victory resolution. */
  walkBackArrived(zone) {
    if (!RETURN_GUARD_EVENTS[zone]) return;
    const [x,y]=nearestWalk(FRONTIER.x,FRONTIER.y)||[FRONTIER.x,FRONTIER.y];
    Object.assign(this.player,{x,y,tx:null,ty:null,path:null});
    const nira=this.crewOf('nira');
    if(nira)Object.assign(nira,{x:x-24,y,path:null});
    const states=this.zoneEvents[zone];
    if (states[Z4G_KEYS.guardEvent] === 'cleared' || this.storySeen[Z4G_KEYS.fire[zone]]) {
      this.queueStory(Z4G_KEYS.fire[zone]);
      return;
    }
    states[Z4G_KEYS.guardEvent]='pending';
    this.queueStory(Z4G_KEYS.guardStory[zone]);
  },
  beginBorderDungeon(to) {
    if (this.zone === 'west' && this.home67Waiting?.()) { this.queueNotice(SEV.home67WarnNotice); this.onChange(); return false; }   // T8a (NH-4): the man in the light-banded cap is still waiting on the pier
    if(Math.hypot(this.player.x-FRONTIER.x,this.player.y-FRONTIER.y)>FRONTIER.reach||!beginDungeon(this,to))return false;
    this.player.path=null;this.save();this.onChange();return true;
  },
  restartBorderDungeon() {if(!restartDungeonAtMouth(this))return false;this.save();return true;},
  startDungeonEncounter(checkpoint=null) {
    if (bossJusticeActive(this)) return null;
    const opts=checkpoint && typeof checkpoint==='object'?checkpoint:{};
    checkpoint=typeof opts.patrol==='string'?opts.patrol:Number.isInteger(checkpoint)?checkpoint:null;
    if(!(typeof checkpoint==='string'?dungeonAtPatrol(this,checkpoint):opts.chased?dungeonChaseReach(this):dungeonAtCheckpoint(this,checkpoint)))return null;
    const encounter=nextDungeonEncounter(this,checkpoint);if(!encounter)return null;
    if(encounter.boss && routeBossCave(dungeonStatus(this)?.route.id)?.eventKey==='thBorderBoss'){resolveDungeonEncounter(this,encounter.token,false);return null;}   // Z1-EVENTS: Yommathat waits on the judgement dais (case 15)
    if(encounter.boss) {
      const battle=this.startZoneEvent(routeBossCave(dungeonStatus(this)?.route.id)?.eventKey||'thBorderBoss');
      if(battle){battle.dungeonToken=encounter.token;battle.sceneBiome='cave';battle.expeditionParty=false;this.save();}
      else resolveDungeonEncounter(this,encounter.token,false);
      return battle;
    }
    const mob={id:`dungeon-${encounter.token}`,dungeonToken:encounter.token,kind:encounter.kindIdx,x:this.player.x,y:this.player.y};
    this.mobs.push(mob);const battle=this.startMobBattle(this.mobs.length-1);
    if(battle){if(this.zone==='th')battle.sceneBiome='border';if(encounter.patrol)battle.dungeonRetreatProgress=dungeonPatrols(dungeonStatus(this)?.route.id).find(p=>p.id===encounter.patrol)?.progress;}
    if(!battle){this.mobs=this.mobs.filter(m=>m!==mob);resolveDungeonEncounter(this,encounter.token,false);}
    return battle;
  },
  /** L5: put Yama back on the corridor outside the current enemy's sight; dungeon-view reads dungeonChaseCooldown once on mount. */
  retreatFromDungeonFoe(patrolProgress=null) {
    const st=dungeonStatus(this),a=this.zoneTravel?.active;
    if(!st||st.ready&&patrolProgress===null||!a)return false;
    const routeId=st.route.id,total=dungeonRouteTotal(routeId);
    const p=dungeonPoint(retreatS((patrolProgress??dungeonCheckpointProgress(routeId)[st.checkpoint])*total)/total,routeId);
    a.position={x:p[0],y:p[1]};this.dungeonChaseCooldown=true;return true;
  },
  leaveBorderDungeon() {if(!leaveDungeon(this))return false;this.save();this.onChange();return true;},


  outfitsOpen() { return ZONES.filter(z => this.outfitsOwned?.includes(z.k)); },

  // Legacy save/test API. The merchant UI no longer exposes this purchase;
  // outfits are awarded by the guide farewell flow.
  buyZoneOutfit() {
    const k = this.zone;
    if (k === 'th' || this.outfitsOwned?.includes(k) || this.coin < 180) return false;
    this.coin -= 180;
    this.outfitsOwned = [...(this.outfitsOwned || ['th']), k];
    this.log(`👘 ซื้อชุด${this.zoneDef().name.replace(/^โซน/, '')}จากพ่อค้านรกแล้ว`, 'good');
    this.save(); this.onChange(); return true;
  },

  setOutfit(k) {
    const z = ZONES.find(x => x.k === k);
    if (!z || !this.outfitsOwned?.includes(k)) return false;
    this.outfit = k;
    this.log(`👘 เปลี่ยนชุด Yama เป็นชุด${z.name.replace(/^โซน/, '')}แล้ว`, 'good');
    this.onChange();
    return true;
  },

  /** ย้ายโซน — กติกาตาม CONCEPT §12.6 (แก้ตามข้อ 7 ของเจ้าของ 11 ก.ย. 2569)
   *    ติดตัวไป : ยมบาท · นิรา · เบี้ยกรรม · พลัง · บารมี · กรรม · ขั้น · แฟ้มทะเบียนกรรม
   *    ไม่ตามไป : สถานี · ยมทูตที่จ้างไว้ · ยักษ์ทวารบาล · คิว · ดวงที่ขัง · ของบนพื้น
   *  ของที่ไม่ตามไป ถูกเก็บไว้ทั้งกล่องใน zoneSave — ย้ายกลับมาเมื่อไหร่ยังอยู่ครบเหมือนวันที่จากไป
   *  ยมทูตเป็นคนของสาขา ไม่ใช่คนของท่าน จึงต้องจ้างใหม่ทุกสาขา (นิราคนเดียวที่ตามไป — ดู CREW.follow)
   *  ถ้ายกสถานีกับคนไปด้วย สาขาที่สองจะไม่มีอะไรให้ทำเลยนอกจากกดเดินวาระ */
  moveZone(k) {
    const z = ZONES.find(x => x.k === k);
    const journey = this.mapTravel;
    const returnMode = journey?.committing && journey.from === this.zone && journey.to === k && journey.mode === 'frontier-return';
    if (!z || !canTravelZone(this,k,returnMode ? journey.mode : undefined)) return false;
    const from=this.zone,travelMode=returnMode?'frontier-return':dungeonStatus(this)?.ready?'dungeon':this.walkBackReady(k)?'walk':'boat';   // T8c: 'walk' = back through the frontier below while the world is seized (D6)
    if(travelMode==='dungeon'&&((bossGuideFollowing(this)&&!(this.zone==='west'&&this.home67Guest()))||bossGuideWaiting(this)))return false;   // T8a: HOME-67 does not say farewell at the gate of Zone 4 - he goes in with the team
    if(travelMode==='boat'&&(!this.atHarbour()||!harbourDestinations(this).includes(k))||travelMode==='dungeon'&&!dungeonAtExit(this))return false;   // T8c: a boat needs an open harbour (canTravelZone also says yes to the walk back)

    // A branch cannot keep drawing its walkers once another map is active.
    for (const walk of this.afterlifeWalks) {
      this.releaseEscort(walk);
      if(walk.destination==='arrival'){
        const arrival=this.courtArrivals.find(a=>a.soulId===walk.soul.id);
        if(arrival){arrival.phase='dock';arrival.elapsed=arrival.duration;}
      }else if (walk.destination !== 'exit') this.finishAfterlifeWalk(walk);
    }
    this.afterlifeWalks = [];

    // เก็บสาขาเดิมไว้ทั้งกล่อง แล้วหยิบกลับมาตอนย้ายกลับ (เจ้าของสั่ง 10 ก.ย. 2569)
    // เดิมย้ายกลับมาแล้วสถานีทุกหลังหายหมด เหมือนเริ่มสาขาใหม่ทุกครั้ง
    syncRoster(this);
    this.zoneSave = this.zoneSave || {};
    this.zoneSave[this.zone] = {
      stations: this.stations.map(st => ({
        k: st.def.k, bossCourtTemporary:!!st.bossCourtTemporary, bossCourtConstruction:st.bossCourtConstruction, crewK: st.crewK, intensity: st.intensity, fire: st.fire,
        visitCd: st.visitCd || 0, kanCd: st.kanCd || 0, build: 0, slots: st.slots,
        repair: st.repairWait ? REPAIR_TIME : st.repair ? Math.max(1, st.repair - Date.now()) : 0,
        repairWait:!!st.repairWait, workerWork:st.workerWork?{...st.workerWork}:null, arrivalElapsed:st.arrivalElapsed || 0,
        speedLv:st.speedLv || 0, capLv:st.capLv || 0, fuelLv:st.fuelLv || 0, mgCd:st.mgCd || 0, documentCd:st.documentCd || 0,
      })),
      queue: this.queue, held: this.held, items: this.items, courtArrivals:this.courtArrivals,
      // ยมทูตที่จ้างไว้กับยักษ์ทวารบาลเป็นคนของสาขานี้ ฝากไว้กับสาขา ไม่ตามท่านไป
      // เก็บแค่สิ่งที่เปลี่ยนได้ ค่านิยามประกอบใหม่จาก CREW ตอนย้ายกลับ (แนวเดียวกับ restore)
      crew: this.crew.filter(c => !c.follow)
                     .map(c => ({ id:c.id, kind:c.kind, homeZone:c.homeZone, recoverUntil:c.recoverUntil || 0, k: c.k, morale: c.morale, hunger: c.hunger ?? 100, at: c.at, tired: c.tired, helpReadyAt: c.helpReadyAt || 0,
                                  buildK:this.stations.some(st => st.def.k === c.buildK && st.repair) ? c.buildK : null,
                                  upLv:c.upLv || 0, statTraining:{ ...c.statTraining }, raeng:c.raeng, rabiab:c.rabiab, panya:c.panya, metta:c.metta })),
      guard: this.guard,
    };

    const back = this.zoneSave[k];
    const keep = this.crew.filter(c => c.follow);      // นิราตามท่านไปทุกสาขา
    this.zone = k;
    // T6/4 (NL-2: "the robes change over by themselves when you walk into Zone 3"): the first time Yama enters Zone 3 owning its robes he puts them on (later he changes by hand as always)
    if (k === 'west' && this.outfitsOwned?.includes('west') && !this.storySeen['outfit-west-auto']) { this.storySeen['outfit-west-auto'] = true; this.outfit = 'west'; }
    this.bossWalk = null; // bridge animation belongs to the previous map
    this.huntMob = false;
    this.player.path = null;
    this.player.tx = this.player.x; this.player.ty = this.player.y;
    syncFrontierPos(k,this);
    this.transits = [];
    this.zoneCases[k] = this.zoneCases[k] || 0;
    this.mobs = [];
    if (back) {                              // เคยคุมสาขานี้มาก่อน — ของยังอยู่ครบ
      this.stations = back.stations.map(sv => {
        const st = mkStation(sv.k);
        if (!st.def) return null;
        Object.assign(st, { crewK: sv.crewK, intensity: sv.intensity ?? 3, fire: sv.fire || 0,
                            visitCd: sv.visitCd || 0, kanCd: sv.kanCd || 0, build: 0, slots: sv.slots || [],
                            repair: sv.repair ? Date.now() + sv.repair : 0, repairWait:!!sv.repairWait, workerWork:sv.workerWork?{...sv.workerWork}:null, arrivalElapsed:sv.arrivalElapsed || 0,
                            speedLv:sv.speedLv || 0, capLv:sv.capLv || 0, fuelLv:sv.fuelLv || 0, mgCd:sv.mgCd || 0, documentCd:sv.documentCd || 0 });
        return st;
      }).filter(Boolean);
      this.queue = back.queue || []; this.held = back.held || []; this.items = back.items || [];
      this.courtArrivals=(back.courtArrivals||[]).filter(a=>this.queue.some(s=>s.id===a.soulId));
      // เซฟบูรพารุ่นเก่าเคยรับสำนวนกองไทยร่วมกัน — ไม่ยกคดีผิดสาขากลับมาอีก
      this.queue = this.queue.filter(s => soulFitsZone(s, k));
      this.held = this.held.filter(s => soulFitsZone(s, k));
      this.stations.forEach(st => { st.slots = st.slots.filter(x => soulFitsZone(x.soul, k)); });
      this.crew = [...keep, ...(back.crew || []).map(sv => {
        const def = CREW.find(c => c.k === sv.k);
        if (!def) return null;
        const actor = this.roster[rosterId(k, sv.k)] || actorFromLegacy(sv, k);
        const state = snapshotRoster({ [actor.id]:actor })[actor.id];
        const buildK = sv.buildK || null;
        // Returning crew historically starts with fresh map motion, while its
        // morale/training now comes from the canonical actor, not a stale copy.
        delete state.x; delete state.y;
        for (const field of Object.keys(actor)) delete actor[field];
        Object.assign(actor, mkCrew(def, k), state, { buildK });
        return actor;
      }).filter(Boolean)];
      this.guard = back.guard || null;
      this.ensureTarang();
      this.sweepMapItems();
    } else {
      this.queue = []; this.items = []; this.held = []; this.courtArrivals=[];
      this.stations = [mkStation('sala'), mkStation('tarang')];
      this.crew = k === 'cyberhell' ? keep : [...keep, mkCrew(CREW.find(c => c.k === 'taan'), k)];
      this.guard = null;
      this.coin += z.coin;                   // งบตั้งต้นให้ครั้งแรกที่มาสาขานี้เท่านั้น
    }
    this.crew.forEach(c => {
      const home=CREW.find(d=>d.k===c.k);if(home) {c.hx=home.hx;c.hy=home.hy;}
      c.name = crewName(CREW.find(d => d.k === c.k) || c, k);
      c.at = null; c.path = null;
    });
    // T5'/4: Zone 2's Guard is Guan Yu once he has accepted Yama at the gate (no hire, no proving fight) - first arrival only; he stands at his post
    if (k === 'asia' && !back && this.guanyuEarned && !this.guard) {
      this.guard = actorFromLegacy({ x:GUARD_POST[0], y:GUARD_POST[1] }, 'asia', 'guard');
      this.queueNotice(GATE.guardNotice);
    }
    syncRoster(this);
    this.refreshZoneEvents(k);
    this.restoreBuilders();
    this.party = { members:[], finalMembers:this.party?.finalMembers || [], guard:false };
    this.syncBlocks(true);
    if (!back) {
      // ชุด 29C ข้อ 4 — ทั้งคู่เดินออกจากประตูชายแดนไปแท่นตัดสิน (เดิมเกิดที่ขอบบน (820,190) แล้วนิราติดอยู่ตรงนั้น)
      // ยมบาทเดินไปยืนข้างบัลลังก์ · นิราไม่ต้องสั่ง: ระบบเดินของยมทูตพากลับจุดประจำ (hx,hy) เองเพราะอยู่ไกลบ้าน
      const gate = nearestWalk(ZONE_ENTRY.gate[0], ZONE_ENTRY.gate[1]) || ZONE_ENTRY.gate;
      this.player.x = gate[0]; this.player.y = gate[1];
      this.player.tx = ZONE_ENTRY.goal[0]; this.player.ty = ZONE_ENTRY.goal[1];
      this.player.path = findPath(this.player.x, this.player.y, this.player.tx, this.player.ty);
      const nira = this.crew.find(c => c.k === 'nira');
      if (nira) {
        const at = nearestWalk(ZONE_ENTRY.nira[0], ZONE_ENTRY.nira[1]) || gate;
        nira.x = at[0]; nira.y = at[1]; nira.path = null; nira.wait = 0; nira.escort = null;
      }
    }
    this.log(`🗺️ ${back ? 'กลับมาที่' : 'ย้ายมา'}${z.name}${z.sub ? ` — ${z.sub}` : ''}`
             + (back ? ' · สถานีและยมทูตที่ทิ้งไว้ยังอยู่ครบ'
                     : ` · งบตั้งต้น +${z.coin} เบี้ยกรรม · ยังไม่มียมทูตประจำสาขา ต้องจ้างใหม่`), 'event');
    reconcileSoulPortraits(this);
    reconcileSoulTraits(this);
    refreshPendingSentences(this);
    this.pendingZone = { ...z, back: !!back, returnWalk: travelMode === 'walk' };
    if (!this.queue.length) this.spawnSoul();
    finishZoneArrival(this,from,k,travelMode);
    if (k === 'cyberhell' && !back && this.home67Joined && !this.storySeen[Z4A.zone4Story]) this.queueStory(Z4A.zone4Story);   // T8a (2.3): the city with nobody in it
    if (k === 'west' && !back && this.zoneEventStatus(Z3_ARRIVE.eventKey) === 'pending') this.queueStory(Z3_ARRIVE.arriveStory);   // T7/1: the first arrival in Zone 3 (Rae R2 C 1.4)
    if (travelMode === 'walk') this.walkBackArrived(k);   // T8c: the fire scene of the zone, once
    if (travelMode === 'frontier-return' || travelMode === 'dungeon' && back) {   // FB7 GU5: out of the gate court he is beside the gate, as after any visit to it
      const [x,y] = nearestWalk(FRONTIER.x,FRONTIER.y) || [FRONTIER.x,FRONTIER.y];
      Object.assign(this.player,{x,y,tx:null,ty:null,path:null});
      const nira = this.crewOf('nira');
      if (nira) Object.assign(nira,{x:x-24,y,path:null});
    }
    if (travelMode === 'boat') this.boatArrived();   // T5'/7
    if(travelMode==='boat'){
      const p=this.harbourPoint(),at=nearestWalk(p.x,p.y)||[p.x,p.y];
      Object.assign(this.player,{x:at[0],y:at[1],tx:null,ty:null,path:null});
      const nira=this.crewOf('nira');if(nira)Object.assign(nira,{x:at[0]-24,y:at[1],path:null});
    }
    // จุดเริ่มสาขาเก็บความคืบหน้าสาขาก่อนหน้าไว้ แต่ยังไม่รวมผลงานใหม่ในสาขานี้
    this.zoneEntry = JSON.parse(JSON.stringify(this.snapshot(false)));
    this.onChange();
    return true;
  },

  spawnMob() {
    // สุ่มตามชายฝั่งขอบล่าง เหนือแม่น้ำเล็กน้อย เพื่อให้ทุกโซนเดินไปถึงได้
    // เลือกเฉพาะจุดที่ findPath เชื่อมถึงจุดเฝ้าได้ ไม่งั้นยักษ์/ผู้เล่นไปไล่ปีศาจไม่ถึง
    const y = isTownZone(this.zone) ? TOWN_RIVER_Y-50 : 675;
    const reach = p => {
      if (!p) return false;
      const path = findPath(p[0], p[1], GUARD_POST[0], GUARD_POST[1]);
      const end = path?.[path.length - 1];
      return !!end && end[0] === GUARD_POST[0] && end[1] === GUARD_POST[1];
    };
    // K1d: the painted city only has a few open stretches on its north bank; draw x from those.
    const pickX = () => {
      if (!isTownZone(this.zone)) return 110 + Math.random() * (SCENE.w - 220);
      const [a, b] = TOWN_SHORE_SPANS[Math.floor(Math.random() * TOWN_SHORE_SPANS.length)];
      return a + Math.random() * (b - a);
    };
    const shore=townFor(this.zone)?.shoreY;
    const landing=x=>nearestWalk(x,shore?shore(x,y):y);
    const x0 = pickX();
    let p = landing(x0);
    for (let i = 0; i < 6 && !reach(p); i++) p = landing(pickX());
    if (!reach(p)) {                 // สุ่มไม่โดน → กวาดหาจุดที่เชื่อมได้ใกล้ x0 ที่สุด
      p = null;
      for (let d = 0; d <= SCENE.w && !p; d += 40)
        for (const x of [x0 - d, x0 + d]) {
          if (x < 110 || x > SCENE.w - 110) continue;
          const q = landing(x);
          if (reach(q)) { p = q; break; }
        }
    }
    if (!p) return;
    // แต่ละโซนมีผีคนละชุด — ไทยครบทุกพันธุ์ · โซนอื่นเหลือพันธุ์กลางที่ใช้รูปเดิมได้
    const pool = (this.zoneDef().mobs || []).filter(i => MOB.kinds[i]);
    const kind = pool.length ? pick(pool) : Math.floor(Math.random() * MOB.kinds.length);
    const mob = { id: SEQ++, x: p[0], y: p[1], hp: MOB.hp, kind };
    this.mobs.push(mob);
    // ไม่เด้งเข้าฉากต่อสู้เองแล้ว (9 ก.ย. 2569) — มันจะเดินไปเผาอาคารแทน
    // ยังไม่จ้างยักษ์ ผู้เล่นเลือกเดินไปสู้เองได้; จ้างแล้วให้ยักษ์จัดการบนแผนที่
    this.log(`👹 ${MOB.kinds[kind].nameKey ? t(MOB.kinds[kind].nameKey) : MOB.kinds[kind].name}${t(this.guard ? 'mob.spawnRiverGuard' : 'mob.spawnRiver', { guard:guardName(this.zone, getLang()) })}`, 'event');
    this.onChange();          // ให้ ui เปิดหน้าต่อสู้ได้ทันที ไม่ต้องรอวาระถัดไป
  },

  guardUnlocked(zone = this.zone) { return guardUnlocked(this, zone); },
  /** Zone 1: a Guard who is with the team before the frontier breach is won goes back to his gate (lost breach / reload mid-fight). */
  benchLockedGuard() {
    if (this.zone === 'west' && this.guard?.breachGuest && this.zoneEventStatus(Z3_FRONTIER.eventKey) !== 'cleared') {   // T7/2: Van Helsing steps in for the case-5 fight only; a lost fight / reload sends him back
      delete this.roster[this.guard.id]; this.guard = null; return true;
    }
    if (this.zone === 'cyberhell' && this.guard?.breachGuest && this.zoneEventStatus(Z4T.eventKey) !== 'cleared') {   // T8b/2: WATSON-03 steps in for the case-7 fight only
      delete this.roster[this.guard.id]; this.guard = null; return true;
    }
    if (this.zone !== 'th' || !this.guard || guardUnlocked(this, 'th')) return false;
    if (!this.guard.breachGuest) this.guardReserve = snapshotRoster({ [this.guard.id]:this.guard })[this.guard.id];
    delete this.roster[this.guard.id]; this.guard = null; return true;
  },
  hireGuard() {
    if (this.guard || this.coin < GUARD.hire || !guardUnlocked(this)) return false;   // Z1-EVENTS: Zone 1's Guard joins through the frontier breach, not the hire desk
    if (this.guardTestNeeded()) { this.requestGuardTest(); return false; }           // Z2-EVENTS: Zone 2's Guard has to be beaten first (z2-events.js Z2_TEXT.guard)
    this.coin -= GUARD.hire;
    this.guard = actorFromLegacy({ x: GUARD_POST[0], y: GUARD_POST[1] }, this.zone, 'guard');
    syncRoster(this);
    if (this.huntMob) { this.huntMob = false; this.player.path = null; this.player.tx = null; }
    this.log(`🛡️ จ้าง${guardName(this.zone)}แล้ว ${GUARD.line}`, 'good');
    this.ensureKinCases();   // Z2-EVENTS: his relative's case is unlocked by hiring him
    return true;
  },

  buy(kind, n = 1) {
    if (kind === 'food') {
      const cost = BAL.foodPrice * n * 10;
      if (this.coin < cost) return false;
      this.coin -= cost; this.food += n * 10;
      this.log(`ซื้อเสบียง ${n * 10} ห่อ — ${cost} เบี้ยกรรม`);
      return true;
    }
    // บูชาดอกบัวที่ศาลาน้ำชา — ทางลดกรรมที่ซื้อได้ แต่ต้องมีศาลาก่อน และไม่ถูก
    if (kind === 'lotus') {
      if (!this.stations.some(st => st.def.k === 'tea')) return false;
      if (this.karma <= 0 || this.coin < KARMA_RELIEF.lotusCost) return false;
      this.coin -= KARMA_RELIEF.lotusCost;
      const cut = Math.min(this.karma, KARMA_RELIEF.lotusCut);
      this.karma = Math.round((this.karma - cut) * 10) / 10;
      this.log(`${LOTUS_CHAR} บูชาดอกบัวที่ศาลาน้ำชา — กรรมท่าน −${cut} (เหลือ ${this.karma.toFixed(1)})`, 'good');
      return true;
    }
    return false;
  },

  /** ซื้อขายกับพ่อค้า — ของทุกชิ้นเข้ากระเป๋า ไม่ใช้ทันที */
  sellMaterial(k, all = false) {
    const def = ITEMS[k], have = this.inventory[k] || 0;
    if (!this.zoneCaptivesFree() || !merchantAvailable(this) || !def?.material || have < 1) return false;
    const n = all ? have : 1;
    this.inventory[k] -= n; this.coin += def.sell * n;
    this.log(`🧳 ขาย${def.name} ×${n} — +${def.sell * n} เบี้ยกรรม`, 'good');
    this.save(); this.onChange(); return true;
  },

  buyMerchant(k) {
    if(!merchantAvailable(this))return false;
    const stock = merchantStock(this.zone).find(x => x.k === k), def = ITEMS[k];
    if (stock?.needs && !this.sideQuests?.[stock.needs]?.done) return false;                    // QUEST-DAM-B: the feather is sold only after the merchant's feather quest
    if (stock?.cap && (this.inventory[k] || 0) + (stock.qty || 1) > stock.cap) return false;     // ... and only up to 3 in the bag
    if (!this.zoneCaptivesFree() || !stock || !def || k === 'mirror' && this.devaTestStatus('th') !== 'cleared' || this.level < (stock.lv || 1) || this.coin < stock.cost) return false;
    this.discover('item', k);
    this.coin -= stock.cost;
    // แก้รอบ 1 ข้อ C ชุด 13 คุณเป้ 26 ก.ย. 2569 — ลูกไฟ/น้ำแข็งพร้อมใช้ทันทีเหมือนเก็บจากแผนที่
    // (ดู collectItem) เดิมซื้อแล้วเข้ากระเป๋าทั่วไปเฉย ๆ กด "ใช้" ไม่ได้ (ปุ่มปิดถาวรสำหรับสองไอเทมนี้
    // ดู useBag/bagUseWhy) ต้องรอเซฟ/โหลดหรือเลื่อนขั้นถึงจะถูกไมเกรตเป็นกระสุนจริง (migrateBagCombatItems)
    // — ตอนนี้ซื้อแล้วได้ใช้เลย ไม่ต้องรอ
    if (k === 'fire') {
      this.fireAmmo = Math.min(this.fireAmmoMax, this.fireAmmo + (def.fireAmmo || 1) * (stock.qty || 1));
    } else if (k === 'ice') {
      const p = this.powerOf('ice');
      if (p && !this.powerLocked(p)) p.ammo = Math.min(p.max, p.ammo + (stock.qty || 1));
      else this.inventory[k] = (this.inventory[k] || 0) + (stock.qty || 1); // ยังไม่ปลดล็อก — เก็บไว้ก่อนเหมือนเดิม
    } else {
      this.inventory[k] = (this.inventory[k] || 0) + (stock.qty || 1);
    }
    this.log(`🛍️ ซื้อ${def.name} — ${stock.cost} เบี้ยกรรม`, 'act');
    this.save(); this.onChange(); return true;
  },

  giveOnigiriNira() {
    const nira = this.crew.find(c => c.k === 'nira');
    if (!actorStanding(nira) || !(this.inventory.food > 0)) return false;
    if (--this.inventory.food <= 0) delete this.inventory.food;
    nira.morale = Math.min(100, nira.morale + 25);
    [...this.crew.filter(c => !c.reader), this.guard].filter(actorStanding).forEach(c => { c.morale = Math.min(100, c.morale + 10); });
    this.food += ITEMS.food.food;
    this.log('🍙 นิรารับข้าวปั้นไปแจกทีม — กำลังใจและเสบียงเพิ่มขึ้น', 'good');
    this.save(); this.onChange(); return true;
  },

  /** I1-A: ดอกบัวที่มอบให้บุญลด "กรรมของยมบาทน้อย" (this.karma) เท่านั้น — ไม่แตะกรรมวิญญาณที่ประตู */
  offerLotusBoon() {
    if (!(this.inventory.lotus > 0) || !(this.karma > 0) || !this.has('sawan')) return false;
    if (--this.inventory.lotus <= 0) delete this.inventory.lotus;
    const cut = Math.min(this.karma, LOTUS_BOON_CUT);
    this.karma = Math.round((this.karma - cut) * 10) / 10;
    this.log(`${LOTUS_CHAR} บุญรับดอกบัวไว้ — กรรมของท่าน −${cut} (เหลือ ${this.karma.toFixed(1)})`, 'good');
    this.save(); this.onChange(); return true;
  },

  /** ข้อ A-2 คุณเป้ 24 ก.ย. 2569 — คุยกับกานต์ในหอส่องกรรม รับกระจกวิเศษฟรีเป็นระยะ (แทนของวางพื้นเดิม)
   *  ต้องยืนใกล้กานต์ในห้องก่อน (ui.js เช็ค inside ก่อนโชว์ปุ่ม) · คูลดาวน์นับเป็น "วาระ" เหมือน visit เดิมทุกที่ */
  chargeMirror(angle, aspect = 16/9) {
    const st = this.stations.find(s => s.def.k === 'krajok' && !s.build);
    const p = this.powerOf('mirror');
    if (!st || this.powerLocked(p) || p.ammo >= p.max || this.tick < (st.kanCd || 0) || !Number.isFinite(angle) || !Number.isFinite(aspect) || aspect <= 0 || !mirrorBeam(angle, aspect).hit) return false;
    p.ammo = Math.min(p.max, p.ammo + 1);
    st.kanCd = this.tick + KRAJOK.kanCool;
    this.discover('item','mirror');
    this.log('🔮 แสงสะท้อนถึงกระจกวิเศษ — เติมพลัง +1','good');
    this.save(); this.onChange(); return true;
  },
  /** ข้อ A-3 คุณเป้ 24 ก.ย. 2569 — ซื้อของจากบุญในห้องประตูสวรรค์ (ตอนนี้มีแต่วงสะกดจิต)
   *  ต้องยืนใกล้บุญในห้องก่อน (ui.js เช็ค inside ก่อนโชว์ปุ่ม) · กลไกซื้อเหมือน buyMerchant ทุกอย่าง
   *  ต่างแค่คนละสต็อก/คนละที่ยืน — ของเข้ากระเป๋าเหมือนกัน ใช้ทีหลังผ่าน useBag() */
  buyBoon(k) {
    const stock = BOON_SHOP.stock.find(x => x.k === k), def = ITEMS[k];
    if (!stock || !def || k === 'mirror' && this.devaTestStatus('th') !== 'cleared' || this.level < (stock.lv || 1) || this.coin < stock.cost) return false;
    this.coin -= stock.cost;
    this.inventory[k] = (this.inventory[k] || 0) + (stock.qty || 1);
    this.log(`🛍️ ซื้อ${def.name}จากบุญ — ${stock.cost} เบี้ยกรรม`, 'act');
    this.save(); this.onChange(); return true;
  },

  upgradePower(k) {
    const p = this.powerOf(k); if (!p || this.powerLocked(p)) return false;
    this.upgrades ||= { powers:{} }; this.upgrades.powers ||= {};
    const lv = this.upgrades.powers[k] || 0;
    if (lv >= UPGRADES.max || this.level < Math.min(5, (p.lv || 1) + Math.floor(lv / 2))) return false;
    const cost = UPGRADES.powerBase * (lv + 1);
    if (this.coin < cost) return false;
    this.coin -= cost; this.upgrades.powers[k] = lv + 1; p.max++; p.ammo = p.max;
    this.log(`✨ อัปเกรด${p.name}เป็นขั้น ${lv + 2} — เก็บได้ ${p.max} ครั้ง`, 'good');
    this.save(); this.onChange(); return true;
  },

  upgradeCrew(k, stat = 'raeng') {
    const c = this.crew.find(x => x.k === k || x.id === k); if (!c || c.reader || c.self || !['raeng','rabiab','panya','metta'].includes(stat)) return false;
    migrateStatTraining(c);
    c.upLv ||= 0; if (c.upLv >= UPGRADES.max) return false;
    const cost = UPGRADES.crewBase * (c.upLv + 1);
    if (this.coin < cost || this.level < Math.min(5, 1 + Math.floor(c.upLv / 2))) return false;
    this.coin -= cost; c.upLv++; c.statTraining[stat]++; c[stat] = (c[stat] || 0) + 1;
    this.log(`🛡️ ฝึก${c.name} — ${stat === 'raeng' ? 'แรง' : 'ระเบียบ'}เพิ่มเป็น ${c[stat]}`, 'good');
    this.save(); this.onChange(); return true;
  },

  /** ป้อนข้าวปั้นให้ยมทูตคนหนึ่ง (ข้อ D ชุด 13 คุณเป้ 26 ก.ย. 2569)
   *  หัก 1 ห่อจากกองเสบียงกลางเดียวกับที่ระบบอัตโนมัติกินอยู่แล้ว (ดูคอมเมนต์ที่ step())
   *  ไม่มีเสบียงเหลือ → คืน false (ปุ่มฝั่ง UI ปิดเองพร้อมบอกจุดซื้อ) */
  feedCrew(k) {
    const c = k === 'guard' ? this.guard : this.crew.find(x => x.k === k && !x.self);   // F22: Nira (reader) is fed by hand like the others
    if (!actorStanding(c) || this.battle || foodAvailable(this) < BAL.feedFoodCost || !takeFood(this, BAL.feedFoodCost)) return false;
    c.hunger = Math.min(100, (c.hunger ?? 100) + BAL.feedHunger);
    c.morale = Math.min(100, c.morale + Math.round(100 * ITEMS.food.hpRatio));
    this.log(`🍙 ป้อนข้าวปั้นให้${c.name}แล้ว`, 'act');
    this.save(); this.onChange(); return true;
  },

  // ข้อ A คุณเป้ 24 ก.ย. 2569 (ชุดที่ 8) — เอาเคส type:'fuel' ออก (ปุ่ม "ประหยัดฟืน" ถอดจาก UI ไปแล้วตั้งแต่ชุดที่ 7
  // และตอนนี้ไม่มีสถานีกินฟืน/เสบียงต่อวาระอีกต่อไป ไม่มีอะไรให้ "ประหยัด") เหลือแค่ speed/capacity
  upgradeStation(k, type = 'speed') {
    const st = this.stations.find(x => x.def.k === k);
    if (!st || st.build || st.def.pow <= 0) return false;
    const prop = type === 'capacity' ? 'capLv' : 'speedLv';
    const lv = st[prop] || 0; if (lv >= UPGRADES.max) return false;
    const cost = UPGRADES.stationBase * (lv + 1);
    if (this.coin < cost || this.level < Math.min(5, 1 + Math.floor(lv / 2))) return false;
    this.coin -= cost; st[prop] = lv + 1;
    this.log(`🏗️ อัปเกรด${st.def.name} · ${type === 'capacity' ? 'ช่องรับวิญญาณ' : 'ความเร็ว'} ขั้น ${lv + 1}`, 'good');
    this.save(); this.onChange(); return true;
  },

  trainingTargets(station) { syncRoster(this); return trainingTargets(this, station); },
  trainingWhy(station, actorId) { syncRoster(this); return trainingWhy(this, station, actorId); },
  startTraining(station, actorId) {
    syncRoster(this);
    const before = structuredClone(this.training);
    const session = beginTraining(this, station, actorId);
    if (!session) return null;
    // No playable session unless quota/session have been durably saved.
    if (!this.save()) { this.training = before; return null; }
    return session;
  },
  finishTraining(result) {
    const zones=structuredClone(this.zoneRewards), inventory={...this.inventory};
    const before = structuredClone(this.training);
    const receipt = finishTraining(this, result);
    if (!receipt) return null;
    if (!this.save()) { this.training = before; this.zoneRewards=zones; this.inventory=inventory; return null; }
    this.onChange();
    return receipt;
  },
  cancelTraining(sessionId) { return this.finishTraining({ sessionId, score:0, completed:false }); },

  // ---------- มินิเกม "เร่งการทำงาน" (ชุดที่ 9 คุณเป้ 24 ก.ย. 2569) ----------
  // upgradeStation('speed') ด้านบนไม่มีปุ่มเรียกใช้แล้ว (UI เปลี่ยนไปเปิดมินิเกมแทนจ่ายเบี้ย)
  // เหลือโค้ดไว้เฉย ๆ เผื่อวันหลังอยากเอากลับมา — ผลลัพธ์เดิมทุกอย่าง (เร็วขึ้น 12%/ขั้น สูงสุด 5)
  // คงเงื่อนไข "ขั้นยมบาทต้องถึง" ของเดิมไว้ด้วย กันขั้น 5 ตั้งแต่ต้นเกมเพราะตอนนี้ไม่มีค่าเบี้ยกั้นแล้ว
  mgLevelNeed(lv) { return Math.min(5, 1 + Math.floor(lv / 2)); },
  documentPuzzleReady(st) { return !!st && st.def.k === 'sala' && !st.build && this.tick >= (st.documentCd || 0); },
  /** T3/9 (F23, owner m3.png): the part of the +8 order the city has no room for (order already near 100) is paid back as coins, and a whole wasted win (order full) adds a medicine chest.
   *  gain = what the order bar really takes (0-8) · coin = DOC_BONUS.coinPerLost x (8 - gain) · item only when gain is 0.  Numbers are a proposal for the owner. */
  documentPuzzleBonus() {
    const gain = Math.max(0, Math.min(8, 100 - this.order)), lost = 8 - gain;
    return { gain, coin: lost * DOC_BONUS.coinPerLost, item: gain === 0 ? DOC_BONUS.item : null };
  },
  finishDocumentPuzzle(won) {
    const st=this.stations.find(s=>s.def.k==='sala');
    if (!this.documentPuzzleReady(st) || !won) return false;
    const before=this.order, cooldown=st.documentCd, logs=[...this.logs], coinBefore=this.coin, itemBefore=this.inventory[DOC_BONUS.item];
    const bonus=this.documentPuzzleBonus();
    this.order=clamp(this.order+8,0,100);
    st.documentCd=this.tick+UPGRADES.mgCooldown;
    this.log(`📚 จัดเอกสารครบหมวด — ระเบียบ +${Math.round(this.order-before)} (${Math.round(this.order)}/100)`,'good');
    if (bonus.coin>0) { this.coin+=bonus.coin; this.log(`💰 ระเบียบเต็มแล้ว — ได้เบี้ยกรรมแทน +${bonus.coin}`,'good'); }
    if (bonus.item) { this.inventory[bonus.item]=(this.inventory[bonus.item]||0)+1; this.log(`🎁 ได้${ITEMS[bonus.item].name} +1`,'good'); }
    if (!this.save()) {
      this.order=before; this.logs=logs; this.coin=coinBefore;
      if (bonus.item) { if (itemBefore===undefined) delete this.inventory[bonus.item]; else this.inventory[bonus.item]=itemBefore; }
      if (cooldown === undefined) delete st.documentCd; else st.documentCd=cooldown;
      return false;
    }
    this.onChange();return true;
  },
  mgCooldownFor(st) { return UPGRADES.mgCooldown + UPGRADES.mgCooldownStep * (st.speedLv || 0); },
  mgReady(st) {
    if (st?.def.k === 'lokan' && !this.activePunishmentSlots(st).length) return false;
    if (!st || st.build || st.def.pow <= 0) return false;
    const lv = st.speedLv || 0;
    if (lv >= UPGRADES.max) return false;
    if (this.level < this.mgLevelNeed(lv)) return false;
    return !st.mgCd || this.tick >= st.mgCd;
  },
  /** ผลมินิเกม — ชนะ = speedLv +1 (เพดานเดิม) · แพ้ = ไม่ได้อะไร (แค่เสียเวลา)
   *  ทั้งชนะและแพ้ต้องรอ cooldown ก่อนเล่นซ้ำที่สถานีเดียวกัน (กันเล่นรัว ข้อ 2 ของใบงาน) */
  finishMinigame(k, won, trainee=null) {
    const st = this.stations.find(x => x.def.k === k);
    if (!st || st.build || st.def.pow <= 0) return false;
    const lv = st.speedLv || 0;
    if(won && k==='lan') this.log(awardDrill(this,k,trainee),'good');
    st.mgCd = this.tick + this.mgCooldownFor(st);
    if (won && lv < UPGRADES.max) {
      st.speedLv = lv + 1;
      this.log(`🎮 ${st.def.name} — ชนะมินิเกม เร่งการทำงานขึ้นขั้น ${st.speedLv}`, 'good');
    } else if (won) {
      this.log(`🎮 ${st.def.name} — ชนะมินิเกม แต่เร่งเต็มขั้นแล้ว`, 'act');
    } else {
      this.log(`🎮 ${st.def.name} — แพ้มินิเกม ลองใหม่ได้อีกครั้งหลังพักสักครู่`, 'bad');
    }
    this.save(); this.onChange(); return true;
  },

  build(k) {
    if (this.zone === 'west' && this.zoneEventStatus('westHypnotized') !== 'cleared') return false;
    if (!this.zoneCaptivesFree()) return false;
    const def = STATIONS.find(s => s.k === k);
    if (!def || this.coin < def.cost) return false;
    if (this.stations.some(s => s.def.k === k)) return false;
    if (this.buildLocked(k)) return false;            // สถานียังไม่ปลดล็อก
    const before = this.activeTags();
    this.coin -= def.cost;
    const st = mkStation(k, Date.now() + BUILD_TIME);
    st.buildWait = true;
    this.stations.push(st);
    const worker = this.assignConstruction(st);
    const opened = def.tags.filter(t => !before.includes(t)).map(t => SINS[t].name);
    const extra = k === 'tarang' ? ` — คิวรับได้ถึง ${this.queueCap()} ดวงแล้วระเบียบถึงจะเริ่มตก`
                : k === 'krajok' ? ` — จะเติมพลังให้เองทุก ${KRAJOK.every} วาระ`
                : opened.length  ? ` — ต่อจากนี้จะมีสำนวน "${opened.join(' · ')}" ส่งเข้าคิวด้วย` : '';
    st.buildExtra = extra;                    // แต่ละไซต์เก็บข้อความของตัวเองเมื่อสร้างพร้อมกัน
    // ใช้ชื่อช่างที่รับงานจริง ซึ่งเปลี่ยนตามโซน
    this.log(`🏗️ สั่งสร้าง${def.name} — ${worker ? worker.name + 'กำลังเดินไปเริ่มงาน' : 'เข้าคิวรอช่างว่าง'}`, 'act');
    return true;
  },

  feedActor(id) {const ok=feedActor(this,id);if(ok){this.save();this.onChange();}return ok;},
  useMedkit(id) {const ok=useMedkit(this,id);if(ok){this.save();this.onChange();}return ok;},   // B1 round 2: the team page's medicine-box button (src/medkit.js)
  eatAtCanteen(id) {const ok=orderCanteenMeal(this,id);if(ok){this.save();this.onChange();}return ok;},
  setWorkerServeTarget(id,target) {const ok=setWorkerServeTarget(this,id,target);if(ok){this.save();this.onChange();}return ok;},
  orderRice(key,n) {return orderRice(this,key,n);},
  cancelRice(key) {return cancelRice(this,key);},
  workers() { return zoneWorkers(this); },
  workerHireWhy() { return workerHireWhy(this); },
  hireWorker(mode) { const result=hireWorker(this,mode);if(result){this.save();this.onChange();}return result; },
  setWorkerMode(id,mode) { const ok=setWorkerMode(this,id,mode);if(ok){this.save();this.onChange();}return ok; },
  feedWorker(id) {const ok=feedWorker(this,id);if(ok){this.save();this.onChange();}return ok;},
  restWorkerAtTea(id) {const ok=restWorkerAtTea(this,id);if(ok){this.save();this.onChange();}return ok;},
  dismissWorker(id) { const ok=dismissWorker(this,id);if(ok){this.save();this.onChange();}return ok; },

  builders(forConstruction = false) {
    // Dam can leave the kitchen desk for construction. Repair keeps its own rules.
    const atDesk = !forConstruction && foremanPhase(this) === 'canteen';
    return this.crew.filter(c => actorStanding(c) && (c.k === 'taan' || c.k === 'dam' && !atDesk && !foremanStarving(this)) &&
      !c.eatOrder && !canteenState(this).orders.some(o=>o.cook===c.k));
  },

  availableBuilder(def) {
    const free = this.builders(!!def).filter(c => !c.buildK && !c.at && !c.escort && !c.cook && !c.mealSeq && (!def || !c.fm));
    if (def) {
      const distance = c => Math.hypot((c.x ?? c.hx) - def.x, (c.y ?? c.hy) - def.y);
      free.sort((a,b) => distance(a) - distance(b));
    }
    return free[0] || null;
  },

  constructionBuilder(def) {
    return freeConstructionWorker(this) || this.availableBuilder(def);
  },

  assignConstruction(st) {
    const worker = this.constructionBuilder(st.def);
    if (!worker) return null; // buildWait keeps the paid order in station order, including across reloads
    st.arrivalElapsed = 0;
    worker.path = null;
    if (worker.k) {
      worker.buildK = st.def.k;
      worker.workTarget = null;
    } else {
      st.workerWork ??= {kind:'build',remaining:BUILD_TIME,ready:false};
      worker.job = {kind:'build',station:st.def.k};
      worker.arrived = false;
      worker.pathRetry = 0;
    }
    return worker;
  },

  restoreBuilders() {
    // A removed/cancelled site or an old inspection save must not keep a crew member busy.
    for (const c of this.crew) {
      if (!c.buildK) continue;
      const st = this.stations.find(s => s.def.k === c.buildK);
      if (st?.repair && !st.workerWork?.ready || st?.build && !st.workerWork?.ready) continue;
      c.buildK = c.path = c.workTarget = null;
      c.wait = 0;
    }
    clearFinishedBuildJobs(this);
    for (const st of this.stations) {
      if (!st.build && !st.repair || this.crew.some(c => c.buildK === st.def.k)) continue;
      if (st.build) {
        if (st.workerWork?.ready || zoneWorkers(this).some(w => w.job?.kind === 'build' && w.job.station === st.def.k)) continue;
        if (st.buildWait) this.assignConstruction(st);
        else {
          // Legacy saves could lose the owner after arrival. Preserve the running deadline.
          const c = this.availableBuilder(st.def);
          if (c) c.buildK = st.def.k;
        }
        continue;
      }
      if(st.workerWork?.ready||st.workerWork&&zoneWorkers(this).length)continue;
      const worker = st.workerWork?this.builders().find(c=>c.k==='taan'&&!c.buildK&&!c.at&&!c.escort):this.availableBuilder();
      if (worker) worker.buildK = st.def.k;
    }
  },

  canRepair(k) {
    const st = this.stations.find(s => s.def.k === k);
    return !!(st && !st.build && st.fire > 0 && !st.repair && !this.mobs.length &&
              (zoneWorkers(this).length||this.availableBuilder()));
  },

  repairStation(k) {
    if (!this.canRepair(k)) return false;
    const st = this.stations.find(s => s.def.k === k);
    const helpers=zoneWorkers(this).length>0;
    const worker = helpers?null:this.availableBuilder();
    st.repair = Date.now() + REPAIR_TIME;
    st.repairWait = true; st.arrivalElapsed = 0;
    if(helpers)st.workerWork={kind:'repair',remaining:REPAIR_TIME,ready:false,inspected:false};
    else {worker.buildK = k; worker.path = null; worker.workTarget = null;}
    this.log(`🔧 เรียก${helpers?'คนงานเริ่มซ่อม':worker.name+'มาซ่อม'}${st.def.name} — ฟรี ใช้เวลา ${REPAIR_TIME / 1000} วินาทีหลังถึงไซต์`, 'act');
    this.onChange();
    return true;
  },

  hire(k) {
    const def = CREW.find(c => c.k === k);
    if (!def || this.crew.some(c => c.k === k) || this.coin < def.hire) return false;
    this.coin -= def.hire;
    const member = mkCrew(def, this.zone);
    this.crew.push(member);
    syncRoster(this);
    this.log(`🤝 ${member.name} เข้าประจำการ ${def.line}`, 'good');
    this.ensureKinCases();   // Z2-EVENTS: his / her relative's case is unlocked by hiring
    return true;
  },
};

/** ---------- เซฟลงเครื่อง ----------
 *  เก็บเฉพาะ "สิ่งที่เปลี่ยนได้" ไม่เก็บค่านิยามจาก data.js
 *  ตอนโหลดจึงเอาค่านิยามล่าสุดมาประกอบใหม่ — แก้สมดุลใน data.js แล้วเซฟเก่ายังใช้ได้ */
// v2 ตั้งแต่ 7 ก.ย. 2569 — กติกาเปลี่ยนเยอะ (เงินตั้งต้น ผู้คุมตั้งต้น สำนวนตามสถานี)
// เซฟเก่าเอามาต่อแล้วจะได้เกมที่ครึ่ง ๆ กลาง ๆ ปล่อยให้เริ่มใหม่ดีกว่า
//
// 9 ก.ย. 2569: โครงสถานีเปลี่ยนเป็น slots (รับได้ 3 ดวง) เนื้อในเลยเป็น v3 แล้ว
// แต่ **ใช้ชื่อช่องเดิม** ตั้งใจ — restore() ยกเซฟ v2 ขึ้นเป็น v3 ให้เอง
// เจ้าของกำลังเล่นค้างอยู่ ไม่ควรล้างความคืบหน้าเพราะเราเปลี่ยนโครงข้างใน
const SAVE_KEY = LEGACY_SAVE_KEY;

// A fight is saved as won the moment it is won, but a boss goes to the court / waits for Yama only when the result screen is left
// (endBattle). If the game is closed on that screen, this is all the next start needs to finish those two steps.
const closedWin = b => b?.over === 'win' && ['zoneBoss','zoneEvent','frontierBreach'].includes(b.kind) ? {
  kind:b.kind, zone:b.zone, eventKey:b.eventKey, challenge:b.challenge, who:b.who, sp:b.sp, over:'win',
  foes:(b.foes || []).map(({ who, name, sp, boss }) => ({ who, name, sp, boss })) } : null;

API.snapshot = function (withEntry = true) {
  this.syncDiscoveries();
  syncRoster(this);
  syncHistory(this);
  this.training = normalizeTraining(this.training);
  const frontier = JSON.parse(JSON.stringify(this.frontier));
  for (const [zone, state] of Object.entries(frontier.zones || {})) state.team = teamIds(state.team, this.roster, zone);
  const zoneTravel = structuredClone(this.zoneTravel);
  // A page can close on the result screen, before endBattle starts recovery or displays the receipt.
  const lostOnRoad = zoneTravel.active?.onRoad && this.battle?.over === 'lose';
  const pendingRecovery = lostOnRoad
    ? { zone:this.zone, outfit:this.outfit || this.zone, stage:'return', foe:this.battle.who, bg:this.battle.bg }
    : this.pendingRecovery;
  if (zoneTravel.active && (pendingRecovery || this.over)) delete zoneTravel.active.onRoad;
  const receipt = this.battle?.over === 'win' ? this.battle.summary : this.pendingReward;
  return {
    v: 4, bossJustice:structuredClone(this.bossJustice || {version:1,active:null,ledger:{}}), fireControl:normalizeFireControl(this.fireControl), training: structuredClone(this.training), finalEvent:structuredClone(this.finalEventState()),
    finalBattle:this.isFinalBattle() ? structuredClone(this.battle) : null, rosterVersion: ROSTER_VERSION, roster: snapshotRoster(this.roster),
    teamLimits: { ...TEAM_LIMITS }, at: Date.now(),
    playTimeMs:Math.max(0,Number(this.playTimeMs)||0),playTimePartial:!!this.playTimePartial,
    canteenVersion:1,foodSystemVersion:1,workerState:normalizeWorkers(this.workerState),canteenState:structuredClone(this.canteenState||{}),
    interrogationSupport:structuredClone(this.interrogationSupport),
    teamReports:structuredClone(this.teamReports), nextTeamReportId:this.nextTeamReportId,
    tick: this.tick, courtClosed: this.courtClosed, coin: this.coin, food: this.food, order: this.order,
    karma: this.karma, hp: this.hp, hpMax: this.hpMax, hits: this.hits,
    star5: this.star5, level: this.level, exp: this.exp, mp: this.mp, mpMax: this.mpMax,
    casesDone: this.casesDone, scoreSum: this.scoreSum,
    greens: this.greens, reds: this.reds,
    pendingWarn:this.pendingWarn || null, pendingVerdictScene:this.pendingVerdictScene || null, heldVerdictScenes:this.heldVerdictScenes || [], dadFight:this.dadFight || (this.battle?.kind === 'dad' && !this.pendingRecovery ? this.battle.reason || true : false), pendingDadPunish:this.pendingDadPunish || null,
    kpiPassed: this.kpiPassed, nextArrive: this.nextArrive, nextEvent: this.nextEvent,
    nextPay: this.nextPay, nextKpi: this.nextKpi,
    seq: SEQ,
    // ข้อ A คุณเป้ 24 ก.ย. 2569 — readyAt (คูลดาวน์เวลาจริงของตวาดข่มขู่) กับ fireAmmo ต้องเซฟด้วย
    // ไม่งั้นรีโหลดแล้ว cooldown/กระสุนลูกไฟรีเซ็ตทุกครั้ง
    powers: this.powers.map(p => ({ k: p.k, cd: p.cd, ammo: p.ammo, max: p.max, readyAt: p.readyAt || 0 })),
    fireAmmo: this.fireAmmo, fireAmmoMax: this.fireAmmoMax,
    abilities: this.abilities,
    discoverySeen: { ...this.discoverySeen }, discoveryQueue: [...this.discoveryQueue],
    westFreezeAt:this.westFreezeAt, devaVisits:this.devaVisits, bossGuides:structuredClone(this.bossGuides), storyQueue:this.storyQueue, storySeen:this.storySeen, niraRest:this.niraRest,
    outfitsOwned: this.outfitsOwned,
    challenge: this.challenge, keepsakes: { ...this.keepsakes }, weapons: this.weapons,
    crew: this.crew.map(c => ({ id:c.id, kind:c.kind, homeZone:c.homeZone, recoverUntil:c.recoverUntil || 0, k: c.k, morale: c.morale, hunger: c.hunger ?? 100, at: c.at, x: c.x, y: c.y, helpReadyAt: c.helpReadyAt || 0,
      buildK:c.buildK || null, upLv:c.upLv || 0, statTraining:{ ...c.statTraining }, raeng:c.raeng, rabiab:c.rabiab, panya:c.panya, metta:c.metta })),
    stations: this.stations.map(st => ({
      k: st.def.k, crewK: st.crewK, intensity: st.intensity, fire: st.fire, visitCd: st.visitCd || 0,
      build: st.buildWait ? BUILD_TIME : st.build ? Math.max(1, st.build - Date.now()) : 0, buildWait:!!st.buildWait, buildExtra:st.buildExtra || '',
      repair: st.repairWait ? REPAIR_TIME : st.repair ? Math.max(1, st.repair - Date.now()) : 0,
      repairWait:!!st.repairWait, workerWork:st.workerWork?{...st.workerWork}:null, arrivalElapsed:st.arrivalElapsed || 0,
      speedLv:st.speedLv || 0, capLv:st.capLv || 0, fuelLv:st.fuelLv || 0, mgCd:st.mgCd || 0, documentCd:st.documentCd || 0,
      slots: st.slots,
    })),
    talk: { seen: this.talk?.seen || {} },
    historyV: HISTORY_VERSION, historySeen: { ...this.historySeen },
    queue: this.queue, held: this.held, sentences:this.sentences,
    afterlifeWalks:this.afterlifeWalks, courtArrivals:this.courtArrivals, reborn:this.reborn, ascended:this.ascended,
    items: this.items, inventory: this.inventory, mobs: this.mobs,
    mobRosterV18: true,
    guard: this.guard, player: this.player, closed: this.closed, taught: this.taught,
    ledger: this.ledger, returning: this.returning, returned: this.returned,
    orderWarns: this.orderWarns || 0, orderWarnAt: this.orderWarnAt || 0,
    zone: this.zone, outfit: this.outfit || this.zone, zoneSave: this.zoneSave || {},
    zoneCases: this.zoneCases, zoneEvents: this.zoneEvents, eventMapClosed:this.eventMapClosed, legacyBossGate:this.legacyBossGate,
    orochi:structuredClone(this.orochi), storyCaseDone:{...this.storyCaseDone}, notices:[...this.notices], kinSeen:{...this.kinSeen}, kinDone:structuredClone(this.kinDone), kinRest:{...this.kinRest}, apeVerdict:this.apeVerdict||null, z1EventsVersion:1, journalNotes:[...(this.journalNotes||[])],
    sitaChoice:this.sitaChoice||null, wanthongPath:this.wanthongPath||null, guanyuEarned:!!this.guanyuEarned, lupin:this.lupin ? { ...this.lupin } : null, home67:this.home67 ? { ...this.home67 } : null, home67Joined:!!this.home67Joined, boatman:structuredClone(ensureBoatman(this)), guardReserve:this.guardReserve||null, zoneRewards:structuredClone(this.zoneRewards),stationDrills:{...this.stationDrills}, magic:structuredClone(ensureMagic(this)),
    gameCompleted: !!this.gameCompleted,
    e1Version:1, sideQuests:structuredClone(this.sideQuests),
    merchantJourney:structuredClone(this.merchantJourney),questPortsOpened:!!this.questPortsOpened,signalChoices:{...this.signalChoices},
    teaBeds:this.teaBeds, pendingRecovery,
    wonBattle:this.isFinalBattle() ? null : closedWin(this.battle),
    roadReward:zoneTravel.active?.onRoad && receipt && !receipt.guideZone ? structuredClone(receipt) : null,
    bossCleared: this.bossCleared, bossRetryAt: this.bossRetryAt,
    miniGoals: this.miniGoals, frontier, party:{ ...this.party, members:teamIds(this.party?.members, this.roster, this.zone) }, upgrades:this.upgrades,
    bossGuarding: this.bossGuarding, bossArriveSeen: this.bossArriveSeen || {},
    zoneIntroSeen: this.zoneIntroSeen || {},
    bossArriveFixV10: true,  // Dale ตรวจชุดที่ 10 — marker กันไมเกรต bossArriveSeen ซ้ำ (ดู restore())
    townMapVersion:2, z4TownVersion:3, zoneTravel,
    mapV2FixTh: true,        // ชุดที่ 15b — marker กันรีเซ็ตตำแหน่งบนแผนที่โซน 1 ใหม่ซ้ำ (ดู restore())
    mapV3FixBranches: true,  // ชุดที่ 18D — พิกัดโซน 2–4 ใช้ผังเดียวกับโซน 1
    townSkinMigrated: { ...this.townSkinMigrated },   // M2 T3 — zones whose painted-town skin already moved the save's positions
    zoneEntry: withEntry ? this.zoneEntry : undefined,
    usedCases: this.usedCases, fights: this.fights, yamaDone: !!this.yamaDone,
    spawns: this.spawns,
    logs: this.logs.slice(0, 40),
  };
};

/** Q2: เรียกจากจุดที่ผู้เล่นเห็นตัวละครจริง — เปิดการ์ดคู่มือ (ซ้ำได้ ไม่ย้อนกลับ) */
API.markHistory = function (id) {
  if (!id) return false;
  const seen = this.historySeen ||= {};
  if (seen[id]) return false;
  seen[id] = true; return true;
};
/** Q2: เห็นหัวหน้าสาขาของโซนนั้น (โซน 1 = พ่อ) */
API.markHistoryHead = function (zone) { return this.markHistory(headId(zone)); };

API.recordPlayTime = function (elapsed, active = true) { recordPlayTime(this,elapsed,active); };
API.save = function () {
  // The save made on entry is the real state; a mid-drill save must never include practice spending.
  if (this.battle?.kind === 'practice') return true;
  // UI-created games are locked until a slot is selected. Existing API consumers retain the legacy key.
  if (this.saveSlot === null) return false;
  if (validSlot(this.saveSlot)) return writeSaveSlot(this.saveSlot,this.snapshot());
  if (this.saveSlot !== undefined) return false;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.snapshot())); return true; }
  catch { return false; }
};

/** M2 T3 — one-off position move for a zone whose painted-town skin is now on (see restore()). Exported for tests. */
export function migrateTownSkinZone(g, k) {
  const layout=k==='cyberhell'?CYBERHELL_LAYOUT:null;
  const spots=layout?.spots||TOWN_SPOTS,crew=layout?.crew||TOWN_CREW;
  const guard=layout?.guard||TOWN_GUARD_POST;
  const spawn = [spots.bench.x + 60, spots.bench.y];
  const settle = state => {
    if (!state) return;
    if (state.player) Object.assign(state.player, { x:spawn[0], y:spawn[1], tx:null, ty:null, path:null });
    for (const it of state.items || []) [it.x, it.y] = spawn;
    if (state.guard) Object.assign(state.guard, { x:guard[0], y:guard[1], path:null, target:null });
    for (const m of state.mobs || []) { m.x = layout?spawn[0]:1920; m.y = layout?spawn[1]:TOWN_RIVER_Y-50; m.path = null; }
    for (const c of state.crew || []) {
      const home = crew[c.k]; if (home) { c.hx = home[0]; c.hy = home[1]; }
      c.x = null; c.y = null; c.path = null;
    }
  };
  if (g.zone === k) settle(g);
  settle(g.zoneSave?.[k]);
  if (g.zoneEntry?.zone === k) settle(g.zoneEntry);
  for (const actor of Object.values(g.roster || {})) if (actor.homeZone === k) {
    const home = crew[actor.k || actor.kind]; if (home) { actor.hx = home[0]; actor.hy = home[1]; }
    actor.x = null; actor.y = null; actor.path = null;
    if (actor.kind === 'guard') { actor.x = guard[0]; actor.y = guard[1]; }
  }
  g.blockSig = null;
}
API.restore = function (d) {
  if (!d || (d.v !== 2 && d.v !== 3 && d.v !== 4)) return false;
  if (d.rosterVersion !== ROSTER_VERSION) {
    // Back up before any legacy restore code mutates the payload. If storage is
    // available but the backup fails, stop rather than overwrite the only save.
    const original = JSON.stringify(d);
    if (typeof localStorage !== 'undefined') {
      try {
        if (localStorage.getItem(ROSTER_BACKUP_KEY) == null) localStorage.setItem(ROSTER_BACKUP_KEY, original);
      } catch { return false; }
    }
    this.saveBeforeRosterMigration = original;
  }
  d = migrateRosterSave(structuredClone(d));
  this.playTimeMs=Number.isFinite(d.playTimeMs)?Math.max(0,d.playTimeMs):0;
  this.playTimePartial=!Number.isFinite(d.playTimeMs)||!!d.playTimePartial;
  // G4 — ไอเท็มฟื้นฟูรุ่นโซน (healthZ2, teaZ4 ฯลฯ) รวมเป็นชื่อเดียวทุกโซน: ยกจำนวนไปรวมกับไอเท็มชื่อใหม่ ไม่ให้หาย
  if (d.inventory) for (const [old, to] of Object.entries(LEGACY_ITEM_IDS)) if (d.inventory[old] != null) {
    d.inventory[to] = (d.inventory[to] || 0) + d.inventory[old];
    delete d.inventory[old];
  }
  if (Array.isArray(d.items)) d.items = d.items.map(it => LEGACY_ITEM_IDS[it?.k] ? { ...it, k:LEGACY_ITEM_IDS[it.k] } : it);
  const legacyDiscovery = id => { const m = /^item:(.+)$/.exec(id); return m && LEGACY_ITEM_IDS[m[1]] ? `item:${LEGACY_ITEM_IDS[m[1]]}` : id; };
  if (d.discoverySeen) for (const id of Object.keys(d.discoverySeen)) if (legacyDiscovery(id) !== id) { d.discoverySeen[legacyDiscovery(id)] = true; delete d.discoverySeen[id]; }
  if (d.discoveryQueue) d.discoveryQueue = [...new Set(d.discoveryQueue.map(legacyDiscovery))];
  this.roster = Object.fromEntries(Object.entries(d.roster).map(([id, sv]) => [id, actorFromLegacy(sv, sv.homeZone, sv.kind)]));
  this.training = normalizeTraining(d.training);
  this.workerState = normalizeWorkers(d.workerState);this.canteenState=structuredClone(d.canteenState||{});
  let foodRefund=0;
  for(const v of Object.values(this.canteenState)){
    v.meals=Math.max(0,Number(v.meals)||0);v.served=Math.max(0,Number(v.served)||0);
    if(!d.foodSystemVersion)for(const o of v.orders||[])if(['dam','plerng'].includes(o.cook)&&Number.isInteger(o.remaining)&&o.remaining>0&&o.remaining<=6)foodRefund+=o.remaining*2;
    v.orders=[];
  }
  for(const c of Object.values(this.roster)){c.cook=false;delete c.cookX;delete c.cookY;}
  // Only saved stations represent construction. Unlocking workers never builds a kitchen.
  const support=d.interrogationSupport||{};
  this.interrogationSupport={version:1,
    insights:Number.isFinite(support.insights)?Math.max(0,Math.min(3,Math.floor(support.insights))):0,
    kanReadyAt:Object.fromEntries(Object.entries(support.kanReadyAt||{}).filter(([,v])=>Number.isFinite(v)&&v>0))};
  this.teamReports=(Array.isArray(d.teamReports)?d.teamReports:[])
    .filter(r=>r&&Number.isSafeInteger(r.id)&&r.id>0).slice(0,20).map(r=>({...r,
      benefits:Array.isArray(r.benefits)?r.benefits.filter(v=>typeof v==='string'):[],seen:!!r.seen}));
  this.nextTeamReportId=Math.max(1,Number.isSafeInteger(d.nextTeamReportId)?d.nextTeamReportId:1,
    ...this.teamReports.map(r=>r.id+1));
  this.fireControl = normalizeFireControl(d.fireControl);
  this._krataSession = null;
  this.training.activeSession = null;   // B4: รอบฝึกที่ค้างตอนโหลดไม่ให้ผล (ครั้ง/คูลดาวน์ที่หักไปแล้วยังอยู่)
  this.teamLimits = { ...TEAM_LIMITS };
  const legacyBossGate = !!d.legacyBossGate || (d.legacyBossGate == null &&
    ((d.zoneCases?.th || 0) >= 10 || !!d.bossCleared?.th || !!d.bossGuarding?.th));
  this.discoverySeen = { ...(d.discoverySeen || {}) };
  this.discoveryQueue = [...new Set((d.discoveryQueue || []).map(id => id === 'ability:cooldownClock' ? 'item:cooldownClock' : id))];
  this.speed = 1; // เซฟเก่าที่เคยเร่งเวลาและออบเจ็กต์เกมเดิมกลับสู่ความเร็วปกติ
  // ข้อ C คุณเป้ 24 ก.ย. 2569 (ชุดที่ 8) — เซฟเก่ามีค่า fuel (ฟืน) ไม่ใช่ food (เสบียง)
  // ยกมา 1:1 ให้ผู้เล่นไม่เสียเปรียบ (จำนวนคงเดิม แค่เปลี่ยนความหมาย) · เซฟใหม่มี d.food อยู่แล้วไม่ต้องแปลง
  if (d.food == null && d.fuel != null) d.food = d.fuel;
  // ของในกระเป๋าที่เคยเป็น 'มัดฟืน' (คีย์ fuel) ต้องยกไปเป็น 'ห่อเสบียง' (คีย์ food ใหม่) ไม่งั้นค้างเป็นของที่หาไม่เจอ
  if (d.inventory && d.inventory.fuel) {
    d.inventory.food = (d.inventory.food || 0) + d.inventory.fuel;
    delete d.inventory.fuel;
  }
  const keep = ['tick','coin','food','order','karma','hp','hpMax','mp','mpMax','exp','hits','star5','level',
                'greens','reds',
                'casesDone','scoreSum','kpiPassed','nextArrive','nextEvent','nextPay','nextKpi',
                'orderWarns','orderWarnAt'];
  keep.forEach(k => { if (d[k] != null) this[k] = d[k]; });
  if (d.exp == null) this.exp = Math.max(0, (LEVELS[this.level - 1]?.exp || 0) + (this.greens || 0) * 10);
  if (!Number.isFinite(this.exp)) this.exp = LEVELS[this.level - 1]?.exp || 0;
  if (d.mpMax == null) this.mpMax = (LEVELS[this.level - 1]?.mpMax || LEVELS[0].mpMax) + 3*drillRank({stationDrills:d.stationDrills},'sawan');
  if (d.mp == null) this.mp = this.mpMax;
  this.mp = clamp(Math.round(this.mp), 0, this.mpMax);   // ชุด 30B ข้อ 5 — เซฟเก่าที่ MP เป็นทศนิยมโหลดแล้วปัดเป็นจำนวนเต็ม
  // JSON แปลง NaN เป็น null; เซฟที่ถูกแก้มืออาจมี NaN ตรง ๆ
  for (const k of ['coin', 'order', 'karma', 'scoreSum']) {
    this[k] = Number.isFinite(d[k]) ? d[k] : k === 'coin' ? BAL.startCoin : k === 'order' ? 72 : 0;
  }
  this.coin+=foodRefund;
  this.courtClosed = !!d.courtClosed;
  this.courtArrivals=(d.courtArrivals||[]).filter(a=>a&&Number.isFinite(a.soulId))
    .map(a=>({...a,zone:a.zone||d.zone||'th',phase:['queued','ferry','dock','escort'].includes(a.phase)?a.phase:'dock',elapsed:Math.max(0,a.elapsed||0),duration:Math.max(1,a.duration||3600)}));
  SEQ = d.seq || SEQ;

  // ข้อ L คุณเป้เจอ 25 ก.ย. 2569 — บารมีสูงสุดตอนนี้ผูกกับขั้นตรง ๆ ผ่าน LEVELS.hpMax (เดิมกระโดด
  // 100→120 ครั้งเดียวตอนขั้น 4) เซฟเก่าอาจมี this.hpMax ไม่ตรงตารางใหม่ตามขั้นปัจจุบัน — ปรับให้ตรงเสมอ
  // ตอนโหลด โดยไม่ลดทอนบารมีที่ผู้เล่นมีอยู่ตอนนี้ (เพดานสูงขึ้นเท่าไหร่ บารมีปัจจุบันได้เพิ่มเท่านั้นด้วย)
  this.zoneRewards=loadZoneRewards(d);
  this.stationDrills={};
  for(const k of ['lan','sawan','lokan']) this.stationDrills[k]=drillRank({stationDrills:d.stationDrills},k);
  const lvHpMax = (LEVELS[this.level - 1]?.hpMax || 0) + 5*strengthRank(this);
  if (lvHpMax && this.hpMax !== lvHpMax) {
    const diff = lvHpMax - this.hpMax;
    this.hpMax = lvHpMax;
    this.hp = diff > 0 ? Math.min(this.hpMax, this.hp + diff) : Math.min(this.hp, this.hpMax);
  }

  this.powers = POWERS.map(p => {
    const sv = (d.powers || []).find(x => x.k === p.k) || {};
    // ข้อ A คุณเป้ 24 ก.ย. 2569 — readyAt ของตวาดข่มขู่ต้องยกมาจากเซฟตรง ๆ (เป็น epoch ms สัมบูรณ์
    // เทียบกับนาฬิกาเครื่องอยู่แล้ว จึงนับต่อถูกเองไม่ว่าจะปิดเกมไปนานแค่ไหน) เซฟเก่าไม่มีค่านี้ = ใช้ได้ทันที (0)
    return { ...p, cd: sv.cd || 0, ammo: sv.ammo ?? 0, max: sv.max ?? 2, readyAt: sv.readyAt || 0 };
  });
  // ข้อ A คุณเป้ 24 ก.ย. 2569 — ลูกไฟแยกสระของตัวเองแล้ว เซฟเก่าไม่มีค่านี้ = เริ่มที่ค่าเริ่มต้นเกมใหม่ (3/3)
  this.fireAmmo = d.fireAmmo ?? 3; this.fireAmmoMax = d.fireAmmoMax ?? 3;
  // เซฟ v2 ไม่มีตัวนับเขียว/แดง — ประมาณจากคะแนนเฉลี่ยที่บันทึกไว้ ดีกว่าเริ่มนับศูนย์
  if (d.v === 2) { this.greens = Math.floor((d.star5 || 0) * 1.5); this.reds = 0; }
  this.crew = (d.crew || []).map(sv => {
    const def = CREW.find(c => c.k === sv.k);
    return def ? this.roster[rosterId(d.zone || 'th', sv.k)] : null;
  }).filter(Boolean);
  this.stations = (d.stations || []).map(sv => {
    const st = mkStation(sv.k);
    if (!st.def) return null;
    st.bossCourtTemporary=!!sv.bossCourtTemporary;st.bossCourtConstruction=sv.bossCourtConstruction;
    st.crewK = sv.crewK; st.intensity = sv.intensity ?? 3; st.fire = sv.fire || 0;
    st.visitCd = sv.visitCd || 0; st.kanCd = sv.kanCd || 0;
    st.build = sv.build ? Date.now() + sv.build : 0;
    st.buildWait = !!sv.buildWait;
    st.buildExtra = sv.buildExtra;
    st.repair = sv.repair ? Date.now() + sv.repair : 0;
    st.repairWait = !!sv.repairWait;
    st.workerWork=sv.workerWork&&['build','repair'].includes(sv.workerWork.kind)?{kind:sv.workerWork.kind,remaining:Math.max(0,Math.min(sv.workerWork.kind==='build'?BUILD_TIME:REPAIR_TIME,Number(sv.workerWork.remaining)||0)),ready:!!sv.workerWork.ready,inspected:false}:null;
    st.arrivalElapsed = sv.arrivalElapsed || 0;
    st.speedLv = sv.speedLv || 0; st.capLv = sv.capLv || 0; st.fuelLv = sv.fuelLv || 0;
    st.documentCd = sv.documentCd || 0;
    st.mgCd = sv.mgCd || 0;   // คูลดาวน์มินิเกม "เร่งการทำงาน" (ชุดที่ 9)
    // เซฟ v2 เก็บดวงเดียวต่อสถานี — ยกขึ้นเป็นช่องแรกของหลังนั้น
    st.slots = sv.slots || (sv.soul ? [{ soul: sv.soul, intensity: sv.intensity ?? 3,
                                         progress: sv.progress || 0, need: sv.need || 60,
                                         verdict: sv.verdict || null }] : []);
    if(!st.def.heaven)st.slots.forEach(normalizePunishment);
    return st;
  }).filter(Boolean);
  this.ensureTarang();                 // ชุด 27D — ตะรางมีให้ฟรีทุกเซฟ (เซฟเก่าที่ยังไม่เคยสร้างได้รับตอนโหลด)
  // เซฟเดิมล้าง buildK ทันทีที่ถึงไซต์: ผูกงานที่ยังสร้างอยู่กลับให้ผู้สร้างจนเสร็จ
  this.restoreBuilders();
  // 'deva' (ชายชราขอทาน) ถูกถอดจากกองคดีแล้ว (E3-fix) — เซฟเก่าที่ยังมีเขาในคิว/คุกต้องไม่ค้าง
  const dropRetired = s => s?.case !== 'deva';
  this.queue = (d.queue || []).filter(dropRetired);
  this.held = (d.held || []).filter(dropRetired);
  // Pending cases store a copy of the wording. Keep the evidence and interrogation progress.
  for (const soul of [...this.queue, ...this.held]) {
    if (!['satorifather','guanyinfather'].includes(soul?.case)) continue;
    const def = ALL_CASES.find(c => c.k === soul.case);
    if (!def) continue;
    soul.face = def.face;
    for (const line of soul.lines || []) {
      const claim = def.claims?.[line.i];
      if (claim && !line.used && claim.kind === line.kind) line.t = voice(claim.t, def.sex);
    }
  }
  this.sentences = d.sentences || [];
  this.talk = { seen: { ...(d.talk?.seen || {}) } };
  this.reborn = d.reborn || 0;
  this.ascended = d.ascended || 0;
  this.items = d.items || [];
  this.inventory = { ...(d.inventory || {}) };
  this.abilities = { ...(d.abilities || {}) };
  if (this.abilities.cooldownClock) this.inventory.cooldownClock = 1;
  this.devaVisits = d.devaVisits || {};
  this.westFreezeAt = d.westFreezeAt || null;
  if (this.devaVisits.cyberhell?.phase === 'fighting') this.devaVisits.cyberhell.phase = 'waiting';
  // Ordinary event battles are not serialized; a saved fight must remain challengeable.
  if (this.devaVisits.west?.phase === 'fighting')
    this.devaVisits.west = { phase:'waiting', arrived:true, elapsed:WEST_DEVA_EXIT_MS };
  this.storyQueue = d.storyQueue || []; this.storySeen = d.storySeen || {}; this.niraRest = d.niraRest && !d.niraRest.visited ? { waiting:true } : null;
  if (this.niraRest) this.settleNiraAtTea();
  // T4 (R1 A): Sita's verdicts are now punish / free / hold and her two scenes exist once per verdict - a save from before keeps its place
  const SITA_OLD_CHOICE = { suspend:'hold', pavilion:'free' };
  for (const [from, to] of [['sita-hanuman-open', 'sita-hanuman-open-hold'], ['sita-return', 'sita-return-hold']]) {
    for (const p of this.storyQueue) if (p?.key === from) p.key = to;
    if (this.storySeen[from]) { this.storySeen[to] = true; delete this.storySeen[from]; }
  }
  // ข้อ H คุณเป้เจอ 25 ก.ย. 2569 — เซฟเก่าอาจมีลูกไฟ/คัมภีร์น้ำแข็งค้างอยู่ในกระเป๋าจากก่อนแพตช์นี้
  // (ตอนนั้นยังต้องเปิดกระเป๋ากด "ใช้" เอง) ปุ่มนั้นปิดถาวรแล้ว เลยไมเกรตของที่ค้างให้กลายเป็นกระสุน/
  // พลังพร้อมใช้ทันทีแทน ไม่ให้ผู้เล่นเสียของที่เก็บมาแล้วเพราะปุ่มหายไป (ตัวเลข/เพดานเดิมทุกอย่าง)
  this.migrateBagCombatItems();
  // รายชื่อปีศาจเดิมมีชนิดที่ถอดออกอยู่ index 3; ทิ้งตัวนั้นและเลื่อนชนิดที่ตามมา
  // เซฟใหม่มี marker กันการเลื่อน index ซ้ำตอนโหลดครั้งถัดไป
  // Temporary road foes belong to the discarded battle token, never to the town.
  this.mobs = (d.mobs || []).filter(m => !m.dungeonToken && (d.mobRosterV18 || m.kind !== 3))
    .map(m => d.mobRosterV18 || m.kind == null || m.kind < 4 ? m : { ...m, kind:m.kind - 1 });
  this.transits = [];
  this.guard = d.guard ? this.roster[rosterId(d.zone || 'th', 'guard')] : null;
  if (d.player) this.player = d.player;
  this.logs = d.logs || [];
  this.closed = d.closed || [];
  this.taught = d.taught || [];
  this.ledger = d.ledger || [];
  refreshGranaryText(this);   // BN1: saves that hold the granary keeper's old words
  this.returning = d.returning || [];
  this.returned = d.returned || 0;
  this.zone = d.zone || 'th';
  syncFrontierPos(this.zone,this);
  for(const actor of this.crew) {const home=CREW.find(d=>d.k===actor.k);if(home) {actor.hx=home.hx;actor.hy=home.hy;}}
  this.zoneCases = d.zoneCases || { [this.zone]: d.casesDone || 0 };
  this.zoneEvents = d.zoneEvents || {};
  // Pre-R2 winners can be recognized by either their cleared bout or the victory scene.
  if (this.zoneEvents.west?.[COL.key(COL.bouts)] === 'cleared' || this.storySeen[COL.luciferWin]) this.inventory.luciferEye = 1;
  const savedAtReturnGate = returnGuardPending(this) && this.nearFrontierGate();
  this.eventMapClosed = d.eventMapClosed || {};
  this.teaBeds = d.teaBeds || {};
  this.pendingRecovery = d.pendingRecovery || null;
  this.pendingWarn = d.pendingWarn || null;
  this.pendingVerdictScene = d.pendingVerdictScene || null;
  this.heldVerdictScenes = d.heldVerdictScenes || [];
  this.pendingVerdict = null; // Saved scenes own feedback; discard a stale in-memory map badge.
  this.dadFight = d.dadFight || false;
  this.pendingDadPunish = d.pendingDadPunish || null;
  this.gameCompleted = !!d.gameCompleted || this.zoneEvents.cyberhell?.cyberFinal === 'cleared';
  if (legacyBossGate) {
    Object.assign((this.zoneEvents.th ||= {}),
      { prisonBreak:'cleared', frontierBreach:'cleared', devaTest:'cleared', sitaHanuman:'cleared', thBorderBoss:'cleared' });
  }
  for (const [zone, events] of Object.entries(this.zoneEvents)) {
    for (const [key, status] of Object.entries(events)) if (status === 'active') events[key] = 'pending';
  }
  if (this.zone === 'cyberhell' && this.zoneEventStatus('cyberRescue') === 'pending') {
    const visit = this.devaVisits.cyberhell ||= { phase:this.storySeen['deva-cyberhell'] ? 'waiting' : 'intro' };
    if (visit.phase === 'fighting' || visit.phase === 'descending') visit.phase = 'waiting';
    if (visit.phase === 'intro') this.queueStory('deva-cyberhell');
  }
  if (d.bossCleared?.th) (this.zoneEvents.th ||= {}).thBorderBoss ||= 'cleared';
  for (const zone of Object.keys(ZONE_EVENTS)) this.refreshZoneEvents(zone);
  // L3: สะกดจิตได้เฉพาะเซฟที่ชนะแวมไพร์โซน 3 แล้ว (abilities.hypno จากเซฟ / ZONE_EVENTS cleared ด้านบน) — เซฟเก่าที่ปลดด้วยเลเวลถูกริบ
  // ล้างสถานะ 'เคยเห็น popup สะกดจิต' ที่ได้จากเลเวล เพื่อให้ได้ popup ตอนชนะบอสจริง
  // เซฟก่อนชุด event ที่ไปถึงบอสแล้วคงสิทธิ์เดิม ไม่บังคับให้ย้อนกลับมาทำสามเหตุการณ์
  this.legacyBossGate = legacyBossGate;
  this.miniGoals = d.miniGoals || {};
  this.frontier = d.frontier || { zones:{} };
  if (!this.frontier.zones) this.frontier = { zones:{ th:{ clears:this.frontier.clears || 0, team:this.frontier.team || [] } } };
  this.party = d.party || { members:[], guard:false };
  this.party.members = teamKeys(this.party.members, this.roster, this.zone);
  this.party.finalMembers = teamIds(this.party.finalMembers, this.roster, this.zone);
  for (const [zone, state] of Object.entries(this.frontier.zones)) state.team = teamKeys(state.team, this.roster, zone);
  // ชุดที่ 10 (ข้อ C1) — party.guard (โหมด "ยักษ์เดินตาม") ถูกตัดออกแล้ว เหลือ field ไว้เฉย ๆ
  // กันเซฟเก่าพัง (ไม่มีใครอ่านค่านี้อีกต่อไป) บังคับเป็น false เสมอไม่ให้มีทางเหลือค้างจากเซฟเก่า
  this.party.guard = false;
  this.upgrades = d.upgrades || { powers:{} };
  this.bossCleared = d.bossCleared || (this.zone === 'west' ? { th: true, asia: true }
    : this.zone === 'asia' ? { th: true } : {});
  this.bossRetryAt = d.bossRetryAt || {};
  this.bossGuarding = d.bossGuarding || {};
  // เซฟเก่าก่อนมีฉากมาถึง — ถ้าเคยเจอบอสโซนนั้นแล้ว (ผ่านหรือแพ้แล้วเฝ้าสะพานอยู่) ถือว่าเห็นฉากมาถึงแล้ว
  // ไม่งั้นผู้เล่นที่เล่นมาก่อนจะโดนฉากมาถึงย้อนหลังทั้งที่สู้บอสไปแล้ว
  this.bossArriveSeen = d.bossArriveSeen || { ...this.bossCleared, ...this.bossGuarding };
  this.zoneIntroSeen = d.zoneIntroSeen || {};
  // Dale ตรวจชุดที่ 10 (25 ก.ย. 2569, ทดสอบจริงด้วย Playwright พบว่าเซฟที่บั๊กเดิมเคยติดธงไว้
  // ก่อนเปิดฉาก — เช่นเซฟของคุณเป้ที่เจอบอสโซน 1 "เดินเข้ามาหาเลย ไม่มีฉากเปิด" — flag ค้างเป็น true
  // ถาวร ต่อให้แพตช์ข้อ E1 (ย้ายการติดธงไปไว้ใน onDone) แก้จุดตั้งธงแล้ว เซฟเก่าที่ติดธงผิดจังหวะไปแล้ว
  // ก็จะไม่มีทางได้เห็นฉากอีกเลยตลอดไป เพราะเซฟไม่เคยรู้ว่าตัวเอง "ผิด" — ไมเกรตครั้งเดียวตรงนี้:
  // เซฟที่ไม่มี marker นี้ (เขียนไว้ก่อนแพตช์นี้) รีเซ็ต bossArriveSeen ของทุกโซนที่ยังไม่ชนะบอส
  // (bossCleared ยังเป็น false) ให้กลับเป็น false ครั้งเดียว — โซนที่ชนะไปแล้วไม่ถูกแตะ (ไม่งั้นฉากขึ้น
  // ย้อนหลังทั้งที่สู้ไปแล้วจริง) แลกกับผู้เล่นส่วนน้อยที่เคยเห็นฉากถูกต้องอยู่แล้วจะเห็นซ้ำอีกครั้งเดียว
  // (ไม่เสียหาย) เทียบกับผู้เล่นที่ติดบั๊กจะได้เห็นฉากที่ Rae เขียน/Reese fact-check แล้วจริง ๆ สักที
  if (!d.bossArriveFixV10) {
    Object.keys(this.bossArriveSeen).forEach(k => { if (!this.bossCleared[k]) delete this.bossArriveSeen[k]; });
  }
  this.bossArriveFixV10 = true;
  // ชุดที่ 15b (28 ก.ย. 2569 ข้อ D.1/D.5) — โซน 1 เปลี่ยนแผนที่ทั้งผัง (scene.webp 1527×704 →
  // scene-v2.png 1678×937) เซฟเก่าที่มีตำแหน่งยมบาทน้อย/ยมทูต/ยักษ์ทวารบาลอิงพิกัดฉากเดิมอาจไปติดอยู่
  // ในลาวา/นอกแผนที่ใหม่ — รีเซ็ตตำแหน่งเป็นค่าเริ่มต้นใหม่ครั้งเดียวตอนโหลด (เฉพาะตอนอยู่โซน 1 ที่
  // ตอนชุดที่ 15b เปลี่ยนเฉพาะโซน 1; โซนอื่นมี migration แยกด้านล่าง ไม่กระทบความคืบหน้า/ของที่ถืออยู่เลย
  // แค่ตำแหน่งยืน · ยมทูตแค่ล้าง x/y ให้ null พอ — stepWorld ในไฟล์นี้จะตั้งจาก hx/hy ใหม่ให้เองเฟรมแรก
  if (!d.mapV2FixTh && this.zone === 'th') {
    this.player.x = SPOTS.bench.x + 60; this.player.y = SPOTS.bench.y;
    this.player.tx = null; this.player.ty = null; this.player.path = null;
    this.crew.forEach(c => {
      c.x = null; c.y = null;                         // stepWorld ตั้งจาก hx/hy ใหม่ให้เองเฟรมแรก
      const home = CREW.find(def => def.k === c.k);    // sv (เซฟเก่า) อาจมี hx/hy พิกัดเดิมติดมาด้วย
      if (home) { c.hx = home.hx; c.hy = home.hy; }
    });
    if (this.guard) { this.guard.x = GUARD_POST[0]; this.guard.y = GUARD_POST[1]; }
  }
  this.mapV2FixTh = true;
  this.bossWalk = null;
  this.zoneEntry = d.zoneEntry || null;
  this.bossPending = this.bossReady();
  this.outfitsOwned = Array.isArray(d.outfitsOwned)
    ? [...new Set(['th', ...d.outfitsOwned.filter(k => ZONES.some(z => z.k === k))])]
    : [...new Set(['th', d.outfit || this.zone])];
  this.outfit = this.outfitsOwned.includes(d.outfit) ? d.outfit : 'th';
  // G3b — เซฟเก่าไม่มีสองช่องนี้ = ยังไม่เคยประลอง/ไม่มีอาวุธ · ค่าแปลกปลอมถูกกรองทิ้ง ไม่ทำให้โหลดพัง
  this.challenge = {};
  for (const zone of Object.keys(CHALLENGE_STORY_KEY)) {
    const c = d.challenge?.[zone];
    if (c && typeof c === 'object') this.challenge[zone] = { checkpoint:Math.max(0, Math.min(CHALLENGE_REST_WAVE, c.checkpoint | 0)),
      paidWave:Math.max(0, c.paidWave | 0), wins:Math.max(0, c.wins | 0) };
  }
  this.weapons = { owned:{}, equipped:null };
  for (const id of Object.keys(WEAPONS)) if (d.weapons?.owned?.[id]) this.weapons.owned[id] = true;
  if (this.weapons.owned[d.weapons?.equipped]) this.weapons.equipped = d.weapons.equipped;
  this.crew.forEach(c => { c.name = crewName(CREW.find(x => x.k === c.k) || c, this.zone); });
  // เซฟเก่าโซนบูรพาอาจยังมีเปรตไทยจาก pool รุ่นก่อน — เก็บไว้เฉพาะชนิดของโซนปัจจุบัน
  const allowedMobs = new Set(this.zoneDef().mobs || []);
  this.mobs = this.mobs.filter(m => allowedMobs.has(m.kind ?? 0));
  this.zoneSave = d.zoneSave || {};
  syncRoster(this);
  this.sweepMapItems();                // ชุด 27D — ของที่ค้างบนแผนที่ในเซฟเก่า เก็บเข้ากระเป๋าให้ (ระบบของตกถูกยกเลิก)
  // เซฟที่ยักษ์ยืนตรงจุดเฝ้าเก่าจะยังบังประตูอยู่ทันทีหลังโหลด;
  // ย้ายเฉพาะตัวที่ยืน ณ จุดเก่า ตัวที่กำลังวิ่งไล่ปีศาจให้เดินต่อเอง
  const guardPost = zone => isTownZone(zone) ? TOWN_GUARD_POST : [720,890];
  const moveOldGuardPost = (guard,zone) => {
    if (guard?.y === 795 && (guard.x === 895 || guard.x === 700)) [guard.x, guard.y] = guardPost(zone);
  };
  moveOldGuardPost(this.guard,this.zone);
  Object.entries(this.zoneSave).forEach(([zone,saved]) => moveOldGuardPost(saved?.guard,zone));
  moveOldGuardPost(this.zoneEntry?.guard,this.zoneEntry?.zone);
  if (!d.mapV3FixBranches) {
    // เซฟผัง 1527×704 ยังไม่มี mask ภาพตอน restore: ย้ายตำแหน่งที่ผูกกับผังเก่า
    // ไปจุดเกิดที่เดินได้ แล้วให้ syncBlocks ตรวจซ้ำเมื่อภาพฉากโหลดเสร็จ
    const spawn = zone => zone==='th' ? [TOWN_SPOTS.bench.x+60,TOWN_SPOTS.bench.y] : [880,455];
    const moveItems = (items,zone) => (items || []).forEach(it => { [it.x, it.y] = spawn(zone); });
    for (const [zone, saved] of Object.entries(this.zoneSave)) {
      if (zone === 'th') continue;
      moveItems(saved.items,zone);
      if (saved.guard) [saved.guard.x, saved.guard.y] = guardPost(zone);
    }
    if (this.zoneEntry?.zone && this.zoneEntry.zone !== 'th') {
      const entry = this.zoneEntry;
      if (entry.player) [entry.player.x, entry.player.y] = spawn(entry.zone);
      moveItems(entry.items,entry.zone);
      if (entry.guard) [entry.guard.x, entry.guard.y] = guardPost(entry.zone);
    }
    if (this.zone !== 'th') {
      [this.player.x, this.player.y] = spawn(this.zone);
      this.player.tx = null; this.player.ty = null; this.player.path = null;
      moveItems(this.items,this.zone);
      this.crew.forEach(c => {
        const home = CREW.find(def => def.k === c.k);
        if (home) { c.hx = home.hx; c.hy = home.hy; }
        c.x = null; c.y = null; c.path = null;
      });
      this.mobs.forEach((m, i) => { m.x = 1100 + (i % 5) * 20; m.y = 455 + Math.floor(i / 5) * 20; });
      if (this.guard) [this.guard.x, this.guard.y] = GUARD_POST;
    }
  }
  this.mapV3FixBranches = true;
  // Saves settle travelers exactly once. Older saves simply have no walkers.
  this.afterlifeWalks = [];
  for (const walk of d.afterlifeWalks || []) {
    if (walk?.soul && westSpiritsFrozen(this) && walk.zone === 'west') this.afterlifeWalks.push(structuredClone(walk));
    else if(walk?.soul&&walk.destination==='arrival'){
      releaseWorkerEscort(this,{...walk,elapsed:Math.min(walk.elapsed||0,Math.max(0,walk.duration-1))});
      let arrival=this.courtArrivals.find(a=>a.soulId===walk.soul.id);
      if(!arrival){arrival={soulId:walk.soul.id,zone:walk.zone||this.zone,duration:3600};this.courtArrivals.push(arrival);}
      Object.assign(arrival,{phase:'dock',elapsed:arrival.duration});
    } else if (walk?.soul && ['prison', 'gate', 'queue','station'].includes(walk.destination)) {
      releaseWorkerEscort(this,{...walk,elapsed:walk.duration});
      this.finishAfterlifeWalk(walk);
    }
  }
  this.usedCases = d.usedCases || [];
  this.fights = d.fights || 0;
  this.spawns = d.spawns || 0;
  this.yamaDone = !!d.yamaDone;
  // ผลตอบแทนออฟไลน์เล็กน้อยจากสถานีที่มีผู้คุมประจำอยู่ ไม่บังคับเปิดเกมทิ้งไว้
  // จำกัด 8 ชั่วโมงและไม่จ่ายถ้าเกมจบหรือเซฟเก่าไม่มีเวลาอ้างอิง
  const away = Math.min(8 * 3600e3, Math.max(0, Date.now() - (d.at || Date.now())));
  const working = this.stations.filter(st => st.crewK && st.slots.length && !st.build).length;
  this.offlineGrant = Math.min(40, Math.floor(away / 1800e3) * working * 3);
  if (this.offlineGrant > 0 && !d.over) {
    this.coin += this.offlineGrant;
    this.log(`⏳ ระหว่างที่ท่านไม่อยู่ ยมทูตคุมงานต่อ · +${this.offlineGrant} เบี้ยกรรม`, 'good');
  }
  initializeBossJustice(this,d.bossJustice);
  this.finalEvent = migrateFinalEvent(d);
  this.pendingReward = this.finalEvent.pendingReward;
  restoreStoryAbilities(this);
  if (!this.abilities.hypno) { delete this.discoverySeen['power:hypno']; this.discoveryQueue = this.discoveryQueue.filter(id => id !== 'power:hypno'); }
  this.battle = d.finalBattle?.eventKey === 'cyberFinal' && d.finalBattle.encounter !== 'minion:4' ? prepareBattle(structuredClone(d.finalBattle)) : null;
  if (this.battle && !this.battle.balance) this.battle.balance = { wave:this.battle.wave || 0, partySize:this.battleActors().length, migrated:true };
  if (this.battle?.turnAction) this.finishBattleCommand();
  else if (this.battle) this.battle.commandBusy = false;
  if (this.battle?.clockUsed && this.battle.encounter) {
    const id = this.battle.encounter;
    const group = id.startsWith('minion:') ? 'minions' : id.startsWith('ruler:') ? 'rulers' : 'boss';
    (this.finalEvent.clockUsedByGroup ||= {})[group] = true;
  }
  if (!this.battle && this.finalEvent.activeEncounter) {
    this.finalEvent.activeEncounter = null;
    this.finalEvent.phase = finalPhaseAfterBattle(this.finalEvent);
  }
  if (this.finalEvent.phase === 'reinforcementCutscene' && !this.storyQueue.some(p => p.key === 'cyber-reinforcements')) {
    if (!this.finalEvent.approachSeen && !this.storyQueue.some(p => p.key === 'cyber-approach')) { delete this.storySeen['cyber-approach']; this.queueStory('cyber-approach'); }   // T8d
    delete this.storySeen['cyber-reinforcements']; this.queueStory('cyber-reinforcements');
  }
  if (['ending','completed'].includes(this.finalEvent.phase) && !this.battle) {
    this.finalEvent.phase = 'completed'; this.gameCompleted = true;
    this.zoneEvents.cyberhell ||= {}; this.zoneEvents.cyberhell.cyberFinal = 'cleared';
    this.bossCleared.cyberhell = true; this.bossGuarding.cyberhell = false;
  }
  const finalStory = { opening:'z4-final-open', reinforcementIntro:'cyber-reinforcements',
    reinforcementAdvance:'cyber-reinforcements-advance', control:'cyber-control', duel:'cyber-duel' }[this.finalEvent.presentation];
  if (finalStory && !this.storyQueue.some(p => p.key === finalStory)) {
    delete this.storySeen[finalStory]; this.queueStory(finalStory);
  }
  if (this.finalEvent.phase === 'justice' && bossJusticeCase(this)?.phase === 'capture' && !this.storyQueue.some(p=>p.key==='ending-capture')) {
    if (!this.storySeen[Z4H.archonDownStory]) this.queueStory(Z4H.archonDownStory);   // T8d
    delete this.storySeen['ending-capture']; this.queueStory('ending-capture');
  }
  if (this.finalEvent.phase === 'completed' && !this.storySeen.ending) this.queueStory('ending');
  // ฉากต่อสู้ไม่เซฟ — เปิดเกมมาแล้วเขายืนรออยู่ในคิวเหมือนเดิม
  if (this.battle) this.zoneEvents.cyberhell.cyberFinal = 'active';
  this.over = this.finalEvent.phase === 'ending' && !this.battle ? { k:'finalWin', title:'ยมบาทน้อยพิชิตนรกทั้งสี่สาขา', text:'หัวหน้าทั้งสี่เป็นอิสระแล้ว' } : null;
  if (this.zone === 'asia') {
    this.queue = this.queue.filter(s => soulFitsZone(s, this.zone));
    this.held = this.held.filter(s => soulFitsZone(s, this.zone));
    this.stations.forEach(st => { st.slots = st.slots.filter(x => soulFitsZone(x.soul, this.zone)); });
    if (!this.queue.length) this.spawnSoul();
  }
  this.syncDiscoveries();
  if (!d.discoverySeen) {
    // Legacy saves treat already owned unlocks as explained; future acquisitions still queue.
    for (const id of this.discoveryQueue) this.discoverySeen[id] = true;
    this.discoveryQueue = [];
  }
  if (this.devaVisits.asia?.battle && this.zoneEvents.asia?.asiaPrisonFire !== 'cleared') this.zoneEvents.asia.asiaPrisonFire = 'active';
  this.storyCaseDone = { ...(d.storyCaseDone || {}) }; this.notices = [...(d.notices || [])];
  this.kinSeen = { ...(d.kinSeen || {}) }; this.kinDone = structuredClone(d.kinDone || {}); this.kinRest = { ...(d.kinRest || {}) }; this.apeVerdict = d.apeVerdict || null;
  this.journalNotes = (d.journalNotes || []).map(n => n === PETAL_NOTE_BEFORE ? PETAL_NOTE : n); this.sitaChoice = SITA_OLD_CHOICE[d.sitaChoice] || d.sitaChoice || null; this.wanthongPath = d.wanthongPath || null; this.guanyuEarned = !!d.guanyuEarned; this.home67 = d.home67 || null; this.lupin = d.lupin ? { ...d.lupin } : null; this.home67Joined = !!d.home67Joined; this.boatman = d.boatman || null; ensureBoatman(this); this.guardReserve = d.guardReserve || null;
  this.notices = this.notices.filter(id => id !== 'z2-akura-cave');   // FB13-TX5: the "Akura is back in his cave" window was cut - a save that still has it queued drops it
  if (this.notices.includes('sita-phantom')) recordSitaClue(this);
  migrateZ1Events(this, d);
  // T4: Magic Lamp state. A save from before it has none; one that already passed Sita's case gets the lamp it would have been given (and the window that says so)
  this.magic = d.magic ? structuredClone(d.magic) : freshMagic(); ensureMagic(this);
  // A pending test alone may be an untouched challenge. Only migrate a recorded defeat.
  const hanumanRest = this.pendingRecovery?.zone === 'th' && this.pendingRecovery.foe === 'หนุมาน';
  if (this.zoneEvents.th?.sitaHanuman === 'pending' && !this.magic.lamp.owned &&
      (hanumanRest || this.storySeen['sita-hanuman-lose'] || this.storyQueue.some(p => p.key === 'sita-hanuman-lose'))) {
    if (hanumanRest) this.pendingRecovery = null;
    delete this.storySeen['sita-hanuman-lose'];
    this.finishHanuman(true);
  }
  if (this.zoneEvents.th?.sitaHanuman === 'cleared' && !this.magic.lamp.owned && !this.storyQueue.some(p => p.key === 'sita-lamp')) {
    receiveLamp(this); this.storySeen['sita-lamp'] = true; this.queueNotice('lamp-received'); this.storySeen['notice:lamp-tower-open'] = true;   // FB3-T8: one window (the lamp window carries the tower sentence)
  } else if (this.magic.lamp.owned && (this.level || 1) < 5 && !this.stations.some(s => s.def.k === 'krajok')) {
    this.queueNotice('lamp-tower-open');   // FB3-T5: a save that holds the lamp but is below rank 5 - the tower is open for it now (once: queueNotice skips a window already seen)
  }
  // Pre-RW2 saves already past the ninth slot can hear the file independently of the live queue.
  const pastNinth = this.zoneCases.asia >= 9 || this.bossCleared.asia || this.zoneEvents.asia?.asiaRageBreach === 'cleared' ||
    ['west','cyberhell'].includes(this.zone) || this.gameCompleted;
  this.orochi = d.orochi ? structuredClone(d.orochi) :
    {version:1, route:pastNinth && !this.storyCaseDone.orochiman && !this.queue.some(s => s.case === 'orochiman') ? 'archive' : 'main'};
  restoreKeepsakes(this, d.keepsakes);
  // Older saves require direct proof of victory. A queued scene still owns its rewards.
  for (const [id, scenes] of Object.entries(EVENT_WEAPON_STORIES)) {
    const { zone, eventKey } = WEAPONS[id];
    const won = this.zoneEvents[zone]?.[eventKey] === 'cleared' || scenes.some(key => this.storySeen[key]);
    if (won && !this.storyQueue.some(p => scenes.includes(p.key))) this.grantEventWeapon(id);
  }
  // T6/3: a save that already heard Wukong's return scene (before the flame existed) gets the flame scene once
  if (this.storySeen['z2-wukong-return'] && !this.storySeen[WUKONG_FLAME.story] && !this.magic.unlocked.wukong) this.queueStory(WUKONG_FLAME.story);
  // Z2-EVENTS: a save from before the new order may hold the border breach as "pending" from case 6 - it now waits for Wukong (case 7) and case 11
  const az = this.zoneEvents.asia;
  if (az?.asiaRageBreach && az.asiaRageBreach !== 'cleared' && az.asiaWukong !== 'cleared') { delete az.asiaRageBreach; delete this.eventMapClosed['asia:asiaRageBreach']; this.refreshZoneEvents('asia'); }
  this.benchLockedGuard(); reconcileArenaDocket(this);
  this.ensureDevaCase();
  reconcileSoulPortraits(this);
  reconcileSoulTraits(this);
  refreshPendingSentences(this);
  Object.values(this.zoneSave).forEach(refreshPendingSentences);
  // Remove prematurely granted mirrors in old saves, before the tester reward.
  if (this.devaTestStatus('th') !== 'cleared') {
    this.powerOf('mirror').ammo = 0; delete this.inventory.mirror;
    this.items = this.items.filter(it => it.k !== 'mirror');
  }
  // เซฟที่สร้างก่อนระบบจุดเริ่มโซน: กู้ฐานของโซนปัจจุบันจากสถานะที่มี
  // โดยเก็บ zoneSave ของสาขาก่อนหน้าไว้ทั้งชุด ไม่ล้างความคืบหน้าที่ผ่านมา
  if (!this.zoneEntry && this.zone !== 'th') {
    const entry = this.snapshot(false), n = entry.zoneCases[this.zone] || 0;
    entry.casesDone = Math.max(0, entry.casesDone - n);
    entry.zoneCases = { ...entry.zoneCases, [this.zone]: 0 };
    entry.stations = [{ k: 'sala', crewK: null, intensity: 3, fire: 0, build: 0, slots: [] },
                      { k: 'tarang', crewK: null, intensity: 3, fire: 0, build: 0, slots: [] }];
    entry.queue = []; entry.held = []; entry.items = []; entry.mobs = []; entry.guard = null;
    entry.crew = entry.crew.filter(c => CREW.find(def => def.k === c.k)?.follow);
    entry.roster = Object.fromEntries(Object.entries(entry.roster).filter(([, a]) => a.homeZone !== this.zone));
    entry.party.members = [];
    if (entry.frontier.zones?.[this.zone]) entry.frontier.zones[this.zone].team = [];
    entry.bossGuarding = { ...entry.bossGuarding, [this.zone]: false };
    entry.bossRetryAt = { ...entry.bossRetryAt, [this.zone]: 0 };
    entry.hp = entry.hpMax; entry.order = Math.max(72, entry.order); entry.reds = 0;
    this.zoneEntry = JSON.parse(JSON.stringify(entry));
  }
  if ((d.townMapVersion || 0) < 2) {
    const activeFollowers=this.zone==='th' ? [] : this.crew.filter(c=>CREW.find(d=>d.k===c.k)?.follow).map(c=>[c,Object.fromEntries(['x','y','hx','hy','path','tx','ty'].map(k=>[k,structuredClone(c[k])]))]);
    const migrate = state => {
      if (!state) return;
      if(state.player) Object.assign(state.player,{x:TOWN_SPOTS.bench.x+60,y:TOWN_SPOTS.bench.y,tx:null,ty:null,path:null});
      for(const c of state.crew || []) {
        const home=TOWN_CREW[c.k];if(home) {c.hx=home[0];c.hy=home[1];c.x=null;c.y=null;c.path=null;}
      }
      if(state.guard) Object.assign(state.guard,{x:TOWN_GUARD_POST[0],y:TOWN_GUARD_POST[1],path:null,target:null});
      for(const m of state.mobs || []) {m.x=1920;m.y=TOWN_RIVER_Y-50;m.path=null;}
    };
    if(this.zone==='th') migrate(this);
    migrate(this.zoneSave.th);
    for(const actor of Object.values(this.roster)) if(actor.homeZone==='th' && !(this.zone!=='th' && CREW.find(c=>c.k===(actor.k||actor.kind))?.follow)) {
      const home=TOWN_CREW[actor.k || actor.kind];if(home) {actor.hx=home[0];actor.hy=home[1];actor.x=null;actor.y=null;actor.path=null;}
      if(actor.kind==='guard') {actor.x=TOWN_GUARD_POST[0];actor.y=TOWN_GUARD_POST[1];}
    }
    for(const [actor,position] of activeFollowers) Object.assign(actor,position);
    this.blockSig=null;
  }
  // M2 T3 — a zone whose painted-town skin was switched on after the save was made keeps coordinates of its old
  // 1678x937 map. Move them to the town spawn ONCE per zone (same idea as mapV2FixTh / townMapVersion<2). Progress,
  // items carried, stations and crew levels are untouched — only where things stand. Nothing runs while a zone is off.
  this.townSkinMigrated = { ...(d.townSkinMigrated || {}) };
  for (const k of TOWN_SKIN_ZONES) {
    if (k === 'th' || k === 'cyberhell' || !isTownZone(k) || this.townSkinMigrated[k]) continue;
    migrateTownSkinZone(this, k);
    this.townSkinMigrated[k] = true;
  }
  // Z4-TOWN-A: repair active and parked saves even if an earlier skin migration
  // marker exists. The geometry is selected by zone, not the currently open town.
  if(isTownZone('cyberhell')) {
    if(d.z4TownVersion!==3) migrateTownSkinZone(this,'cyberhell');
    this.townSkinMigrated.cyberhell = true;
  }
  // Old coordinates can now be in the cliff or in a foundation. The
  // central plans are synchronous, even on a restore before images load.
  if(townFor(this.zone)?.covers(this.player.x,this.player.y))this.syncBlocks(true);
  // When the preview is still loading, syncFrontierPos will recover from
  // the original save coordinate. A legacy snap here would lose that origin.
  if(this.zone==='cyberhell'&&isTownZone(this.zone)&&!prepareTown(this.zone)) {
    // Pure save restores also run without a browser. Sprite collisions become
    // available in the renderer; the owner floor still repairs positions here.
    if(typeof Image!=='undefined')this.syncBlocks(true);
    if(!canWalk(this.player.x,this.player.y)) {
      const p=nearestWalk(this.player.x,this.player.y)||[CYBERHELL_LAYOUT.spots.bench.x+60,CYBERHELL_LAYOUT.spots.bench.y];
      Object.assign(this.player,{x:p[0],y:p[1],tx:null,ty:null,path:null});
    }
  }
  initializeZoneTravel(this,d.zoneTravel);
  if (this.zoneTravel.active?.onRoad && d.roadReward && !this.pendingReward) this.pendingReward = d.roadReward;
  migrateSignal(this,d);
  this.arenaReturnNotice();   // a save already past that point hears it once
  if (savedAtReturnGate && !this.pendingRecovery && !this.nearFrontierGate()) this.walkBackArrived(this.zone);
  initializeQuests(this,d);
  for(const zone of Object.keys(ZONE_EVENTS))this.refreshZoneEvents(zone);
  const won = d.wonBattle?.over === 'win' ? { ...structuredClone(d.wonBattle), zone:d.wonBattle.zone || this.zone } : null;   // closed on the result screen
  initializeBossGuides(this,d.bossGuides,won);
  if (won) { recordBossGuideWin(this,won); queueBossJustice(this,won); }   // the same two steps, in the same order, as endBattle
  // Q2: คู่มือประวัติ — เซฟที่ยังไม่มี historyV ถูก migrate ครั้งเดียวให้เปิดการ์ดตามความคืบหน้าที่มี
  this.historySeen = { ...(d.historySeen || {}) };
  syncHistory(this, { legacy: d.historyV !== HISTORY_VERSION });
  this.log(`💾 โหลดเกมที่บันทึกไว้ — วาระที่ ${this.tick} · ปิดคดีแล้ว ${this.casesDone}`, 'event');
  return true;
};

export function loadSave(slot) {
  if (validSlot(slot)) return readSaveSlot(slot).data;
  if (slot !== undefined) return null;
  try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch { return null; }
}
export function clearSave(slot) {
  if (validSlot(slot)) return clearSaveSlot(slot);
  if (slot !== undefined) return false;
  try { localStorage.removeItem(SAVE_KEY); return true; } catch { return false; }
}

export { SINS, clamp };
