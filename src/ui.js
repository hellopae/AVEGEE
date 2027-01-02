import {nextMotion, cancelMotion} from './battle-frame.js';
import {warmForge} from './yama-forge.js';
import {redWarning, englishEvent, merchantGreeting, punishmentText, battleLine} from './gameplay-messages.js';
import { OROCHI_TEXT } from './z2b-orochi.js';
import { keepsakeNotice, keepsakeTab, keepsakeDetail } from './keepsake-ui.js';
import { ultimateStyles } from './battle-ultimate.js';
import { mountBattleLight } from './battle-light.js';
import { mountCourtLight } from './court-light.js';
import { mountCardBackdrop } from './card-backdrop.js';
import { lotusIcon, iconize } from './emoji-safe.js';
import { arenaMoves, contactMs } from './battle-special.js';
import { hasSummonMotion, summonAttack, summonContacts, warmSummon, SUMMON_LOAD_MS } from './summon-motion.js';
import { MAGIC_MIRROR_URL, revisedImageUrl } from './asset-preload.js?v=yama-live-20261015';
import {prepareDrillCast} from './minigames/training-actors.js';
import {drills,playDrill} from './minigames/station-drills.js';
import {mountDrillLight} from './minigames/drill-light.js';
import { mountMgPause } from './minigames/mg-pause.js';
import {showDrillGate} from './drill-gate.js';
import {strengthClaimed,zoneClaimed,itemRewardText,saveDrillWin,drillRank,drillStatus,allyHp,allyHpMax} from './station-mastery.js';
import {foodAvailable,canFeedActor} from './canteen.js';
import {storyPowerHint} from './story-progression.js';
import {handoffText} from './quest-journal.js';
import {questLine,localizedTalkLines,questItemName,questOwnerButtonHtml,questTrackerHtml,questJournalHtml,createQuestAction} from './quest-panels.js';
import {mountSceneAtmosphere} from './scene-atmosphere.js';
import {breatheOnBeat} from './battle-beat.js';
import {migrateLegacySave,listSaveSlots,readSaveSlot,readActiveSlot,selectSaveSlot,validSlot,clearSaveSlot} from './save-slots.js';
import {saveSlotMenuHtml,slotMenuError,saveSlotConfirmHtml,slotDeletedNote} from './save-slot-menu.js';
import {punishmentLevel,punishmentTimeLabel,punishmentRemaining} from './punishment.js';
import {firstCourtJob,needsFirstDestination,COURT_FIRST_STEPS,beginCourtOnboarding} from './onboarding.js';
import {bindMapZoom} from './map-zoom-controls.js?v=20261030-b12-fx';
import {watchGraphicsLoss} from './gpu-recovery.js';
import {createFrameHold} from './gpu-hold.js';
import {townTerrainViewStats,townTerrainImage} from './town-terrain.js?v=k1d';
import {gpuBudgetTick,resetAfterGpuLoss} from './gpu-budget.js';
import { openHistoryCards, showFamilyNote } from './history-unlock.js';
import { QUESTS, questState, questUnlocked, questTarget, questNear, questMarkers, questDialogue, questsPaused, crossZoneTalk, questsForActor, questHandoffNeed, pendingRetroQuestRewards, ackRetroQuestRewards, questFightStep } from './side-quests.js';
import { featherText, featherHas, FEATHER_NEED } from './feather-quest.js';   // QUEST-DAM-B: the merchant's feather quest
import { questNeedsFight } from './quest-rewards.js';
import { QUEST_FIGHTS, QUEST_FIGHT_SYSTEM_TEXT, fightScene } from './quest-fights.js';
import { SIGNAL_KEYS, RETURN_GUARD_EVENTS, signalStory } from './signal-arc.js';
import { lib } from './liberation-text.js';   // FB3-L2
import { Z4G_KEYS } from './seized-keys.js';
import { COMBAT_SKILLS, skillForActor, questSkillsForActor } from './combat-skills.js';
import { SKILL_ICONS, skillScenes, SKILL_CAST_MS, TEAM_JUDGMENT_FINISH } from './combat-skill-assets.js';
import {weatherEnabled,setWeatherEnabled} from './map-ambient.js?v=mapfx-k1d';
import { soulPoseForPress, soulPoseForScare, soulPoseAssets, soulCardForScare, powerScares } from './soul-poses.js';
import {teaStaff,STAFF_TEA_REST_MS} from './tea-staff-rest.js';
import {traitForKeeper,soulTestimonyLine,soulTestimonyLog} from './interrogation.js';
import {teamHudHtml,teamManageHtml,travelHeroHtml,travelCompanions,pavilionVitalHtml,personnelDialogHtml,bindPersonnelTabs,hireWorkerCardsHtml,displayName as staffName} from './team-hud.js';
import {WORKER_RULES} from './workers.js';
import {beginMapTravel,advanceMapTravel,finishMapTravel,skipMapTravel,cancelMapTravel} from './map-travel.js';
import { rewardView, startRewardCount, selectedVisibleFoeId, battleStatuses, specialMoveKey } from './battle-result.js';
import { warmCellEdges, cellEdges, pictureEdges, canvasEdges, placed, fitted, posed, union, contactShift, contactFrames } from './dash-contact.js';
import { HOLD_CLASS, paintKeepingArena, releaseWhenReady } from './battle-hold.js';
import { warmChargeFx, attachChargeFx, createChargeFlame, createChargeBurst, chargeBurstSpot, FLAME_OUT_MS, BURST_STILL_MS } from './charge-fx.js';
import { isMeleeAction, isFlameCharge, chargeTiming, planDash, limitBeastDash, comboEdge, planCastX, dashTiming, createDashSequence, ALLY_BODY_HEIGHT, recoverBrokenMove} from './battle-dash.js';
import { arenaPending, STAGE_CEILING_MS, preparePainting, placePainting, parkPainting } from './battle-reveal.js';
import { releaseHeldPictures, heldPicture, prepareFighter, fighterPicture } from './battle-bitmaps.js';
import {pendingBossGuideGrant,acknowledgeBossGuideGrant,bossPierRetired,bossGuideCombatant,bossGuidePoseKey} from './boss-guides.js';
import {boundFrontierKey,bossJusticeCase,bossJusticeActors,bossJusticeActive,bossJusticeStations,bossJusticeCrew,bossJusticeAnswer,interrogateBoss,mirrorBoss,sentenceBoss,releaseBoss,ARENA_STORIES} from './boss-justice.js';
import {workerSupplyBlocked,bindWorkersPanel,canteenPanelHtml} from './worker-ui.js';
import {BUILD_PLAN,hireRank,recommendedHire,buildLockLabel} from './unlocks.js';
import {formatAdmission,mountInterrogationStyles,spiritNameHtml,keeperCurrentJob,keeperBlockLabel,keeperSuitText,keeperCaseGuideHtml,pressReaction,kanOrbHtml,refreshClueButton,bindKanClue,teamReportsHtml,bindTeamReports,onceFeedbackDismiss} from './interrogation-ui.js';
mountInterrogationStyles();
import { KO, koTrackOf, koPhase, koClass, koSince, hasKoPose, koRestMs, koResultWaitMs, koPauseMsOf } from './battle-ko.js';
import { soulRises, risePlan, buildGhost, RISE } from './soul-rise.js';
import { guardedHits } from './guard-spark.js';
import { mountCombatSprites, warmAnimatedSprite, whenPoseCatalogReady, loadPoseCatalog, poseRecord, poseSheet } from './combat-sprites.js?v=night-v1';
import { foeCombatKeys, foeIsControlled, FOE_SIDE_CREW_BODY_HEIGHT, foeModeChain, foeSkillOf, resolveFoePose, foePoseFace, foeContactMs, foeStaysPut, foeCardPoseStart, foeCardTurnMs } from './foe-combat.js';
import { mountYamaTrialIdle, afterThumbUp } from './yama-trial-idle.js?v=n2-fb12';
import { bindCommandPress } from './command-press.js?v=20261015-k2';
import { drawTownTerrain } from './town-terrain.js?v=k1d';
import {openDungeonRoutes,dungeonStatus,harbourDestinations} from './zone-travel.js';
import {seizedActive,walkBackCavePending,returnGuardPending} from './seized.js';   // T8c
import {routeBossCave,routeChallengeCamp} from './route-geometry.js';
import {mountDungeonView,dungeonAtExit,dungeonSceneLoad, prepareDungeonRoute, pavilionPoses, travelPortrait, travelTeamHud} from './dungeon-view.js';
import { isTownZone, townZoomLevels, townDefaultZoom, townTitle, townSites, townNearbyAction } from './town-map.js?v=l1';
import { runKrataQte } from './minigames/krata-qte.js?v=minigame-review-20261011-fire-theme-v2';
import { gateKarma, archiveRecord, archiveCard, GATE_EFFECT_MS, GATE_EFFECT_REDUCED_MS } from './h4-location-ui.js';
import { mountDiagnosis } from './diagnosis-ui.js';
import { powerBadgeHtml, powerSheetHtml, powerName } from './crew-power-ui.js';
import { diagnosisSubjects, subjectKey } from './diagnosis.js';
import { mountMirrorCharge, MIRROR_ROOM_LAYOUT, nearMirror } from './mirror-charge.js?v=minigame-review-20261011-j4';
import { westRescuePending, WEST_RESCUE } from './west-events.js';
import { roomBackground } from './zone-rooms.js';
import { wideStationRoom } from './room-art-assets.js?v=minigame-review-20261011-j4-n1';
import { prepareFluidSheets } from './scene-fluid-fx.js';
import { onActiveTownZone } from './zone-skin.js';
import { releaseRig } from './entry-rigs.js';
import { warmCombatRig } from './yama-animation.js?v=20261015-live-v1';
import { isYamaSwordAttack, mountBattleSword, mountBattleSwordIdle, swordImage, swordSheet, SWORD_FRAME_MS, SWORD_DURATION_MS } from './yama-sword.js?v=20261009-f2-merge-f3-f4-sala-books-mirror-art-book-art-oriverse-25d-g1-g3b';
import { themeBackground } from './theme-assets.js';
import { battleBackground, COLOSSEUM_BACKGROUND } from './battle-background.js';
import { roadBattlePosition } from './battle-floor.js';
import { sentenceColor, sentenceColorGuide } from './sentence-colors.js';   // FB3-T9: the guide card is the same as MN1 box 5, so the handbook leaves it out (the trial's own help list still has it)
import { authorityPunishmentCutscene } from './narrative-cutscenes.js';
import { guideHtml, sentencingChapters, clockGuide as clockGuideSource, firstTrialLesson, firstInterrogationLesson } from './sentencing-guide.js';
import { actorStanding, specialCooldown } from './actor-recovery.js';
import { trainingProgress, HERO_TRAINING_ID } from './training.js?v=minigame-review-20261011';
import { TRAINING_GAMES } from './minigames/training/index.js?v=minigame-review-20261011-fire-theme-v2';
import { runTraining } from './minigames/training/host.js?v=minigame-review-20261011-fire-theme-v2';
import { devaMapActors, DEVA_MAP } from './deva-map.js';
import { mapMobVisual } from './enemy-art.js';
import { enemyPointerTargets, layoutPointers, roughDistance, POINTER } from './enemy-pointers.js';   // POINTERS: arrows to every enemy the player has to walk to
import { residentPresent, keeperPresent } from './crew-presence.js';
import { foremanDesk, foremanStarving } from './foreman.js';   // FOREMAN: Dam leads the workers - talk to him at the canteen for the kitchen orders
import { nextFinalEncounter, finalEventActors, finalPreparationTargets, archonArrivalPending, needsFinalTeamHint } from './final-event.js';
import { Z4H, Z4H_NF2, finalBannerLabel } from './z4h-final.js';   // T8d (NF-2 window, NF-3 banner)
import { punishmentScene } from './punishment-scene.js';
import { merchantStock, medicineResult, medicineHp } from './progression.js';
import { mountInteriorFx } from './border-interior-fx.js';   // E4: lamps, leaves, snow, spray and embers over the border pavilions and caves
import { DEFEAT_SCENE_MS, NIRA_WAKE_LINE, teaBackground, teaRoom, yamaDownImage, TEA_SLEEP_MS, teaRecoveredHp } from './tea-recovery.js';
import { INTERACTION_REACH, ROOM_EXIT_REACH, nearestInteraction, mapInteractions, roomExit, nearRoomExit, talkInteractions, stationOnFire } from './proximity.js';
import { daisFoeSpot } from './npc-stand.js';
import { talkTargets, findTalkTarget, talkDistance, pickTalk, setMapChat, TALK_REACH, TALK_DISMISS, TALK_MAX_LINES } from './talk.js';
import { createTalkBox, newTalkSession, advanceSession, talkShouldClose, TALK_BOX_MS, isTalkBoxOpen } from './talk-box.js';   // TK1
import { boonEventDue, resolveBoonEvent } from './boon-events.js';   // BN1: the three scenes of the Boon trio
import { openStage, talkStage, sceneRule, partnerOf, figureFor } from './talk-stage.js';   // FB9-T4: who stands behind a talk scene
import { mountDomStage, stageAim, shownRect } from './talk-stage-view.js';
import { talkPortrait, talkPortraitKey, soulTalkPortrait } from './talk-portraits.js';
import { exitStep } from './exit-marker.js';
import { selectBattleCommand, commandWheel, bindCommandWheel, crewAbility as describeCrewAbility, crewCooldown, cooldownText } from './command-wheel.js';
import { vitalsOf, vitalGains, healFxHtml } from './heal-fx.js?v=20261015-l2';
import { camera, strikeTime } from './battle-camera.js?v=20261110-battlefx-fb3';
import { CAST_FIRE_TAIL_MS, isYamaCastFire, prepareCastFire, castFireReady, castFireLive, castFireReset, castFireStart, castFirePalmOf, mountBattleCastFire } from './yama-cast-fire.js';
import { fitBattleSprites, fitCutsceneImage, battleSpriteRect, spriteRectSync, setBattleRectMapper, warmSpriteBox } from './battle-scale.js?v=battle-anchor-20261012-k2-l2';
setBattleRectMapper((el, mode) => camera.rectOf(el, mode));
import { attachBattleFx, warmHitArt, prepareFlipbooks, prepareSwordRing, playBattleFx, playSoulRise, fxBlowRest, playGuardSpark, stopBattleFx, fxIdle, ultimateActive, hasBattleCamera, cameraRectOf, poseDurations, setBattleCamera } from './battle-fx.js?v=m2';
import { recipeFor, foeTier, cueKindFor, cueImpactAt, poseContactMs, swordContactMs, leadInMs, powerVisual, foeRank, FOE_RANK_FX, RECIPE_META, fireLeadExtra, FIRE_CHARGE_MS, foeLungeContactMs, foeLungeDelayMs, FOE_LUNGE_ARRIVE_MS, selfHitRecipe } from './battle-fx-map.js?v=m2';
import { escortMoveName, BOSS_ULTIMATE_VOICE, ESCORT_MOVE_VOICE, BOSS_SKILLS } from './boss-skills-data.js';
import { createDevaStrike, STRIKE as DEVA_STRIKE, knockBack } from './deva-strike.js';
import { actionCutsceneLabel } from './action-cutscene-fx.js?v=m5';
setBattleCamera(camera);   // M2: effects draw in the camera's fx layer and let its cues own shake/dim/flash
import { planPlacement } from './battle-menu-layout.js?v=20261015-k5';
import { meritNotCountedShown, meritsOnDossier } from './merit-count.js';
import { placeWheel, placeFinButton, WHEEL_ART } from './wheel-place.js?v=battle-anchor-20261012';
import { yamaSkillRemaining, immediateSelfSkill } from './yama-cooldown.js?v=j1';
import { spriteKey, teamFaceClass, foeFaceClass, trialSoulFaceClass, foeAtlasFace, teamAtlasFace, teamPoseKey, foeCutsceneNeedsMirror, ragePoseSrc, rageArtSrc, figYouAtkClass } from './battle-facing.js?v=i1b-westhit-skillatk-j1';
// ui.js — แผงควบคุม · โมดัล · ลูปวาด
import {coachLesson, handbookBasics} from './coach-english.js';
import { SINS, STATIONS, CREW, BAL, POWERS, SCENE, SPOTS, QUEUE_LINE,
         GUARD, guardName, guardTitle, LEVELS, MOB, TUTOR, ORDER_TIERS, KARMA_TIERS, ITEMS,
         KARMA_RELIEF, BATTLE, ZONES, ZONE_EVENTS, TARANG, FX_OF, ROOMS, ROOM_DEFAULT,
         ORDER_WARN, crewName, FRONTIER, returnsToFrontier, MERCHANT, BOON_SHOP, UPGRADES, INTENSITY_NAME,
         CREW_HELP_LV, authorityOf, WEAPONS, BOSS_ULTIMATE, BOSS_NAMES, BOSS_NAMES_EN, BOSS_TALK_FACE, CHALLENGE_TALK_NEEDS_GUIDE, CHALLENGE_STAND, CHALLENGE_REST_WAVE, CREW_POWER, REMORSE_PASS, FINAL_EVENT } from './data.js';
import { weaponEffectLines, battleWeaponHudHtml, weaponIconSrc, weaponCooldownState, baseSwordIconSrc, baseSwordAttack, weaponSpriteSrc } from './weapons.js?v=i1b';
import { showBagUseAnimation } from './bag-use-animation.js?v=large-items';
import { BAG_SECTIONS, PROFILE_SECTIONS, carriedItems, weaponBonusComparison, bindMenuTabs, focusQuietly } from './menu-ui.js';
import { AUDIO, saveAudio, unlock, sfx, powerSfx, isUltimatePower, playUltimate, ULTIMATE_BOOM_S, bgm, syncBgm, primeAudio, warmBgmFile, currentBgm, playYamaVoice, warmYamaVoice, playSkillVoice, warmSkillVoice, playCrewVoice, warmCrewVoice, dropWaitingVoice, crewVoiceGroup, foeVoiceGroup, crewMoveVoiceId, YAMA_CARD_VOICE, playFoeSfx, warmFoeSfx, foeSoundGroup } from './sfx.js';
import { songAudio, dropSong, holdBgm } from './sfx.js';   // BS1
import { warmBattleFx, playBattleSound, battleSoundLead } from './sfx.js';
import { bgmFor, isZoneBgm, isStoryBgm, nextBattleBgm } from './bgm-pick.js';   // MUS1
import { impactSound, weaponSound } from './battle-sound.js';
import { preloadZone, prewarmZone, coverScene } from './preload.js?v=h1-g5-h4-h5b-cane-trojan-zoom-intro-v3-sword-schools-skillatk-minigame-review-20261011-m2-layered-battle9-20261015-r1-k3m';
import { createGame, loadSave, clearSave, sameLabel } from './game.js?v=minigame-review-20261011-j-k1d-l3-l1-l2-l5';
import { GRAPHICS_MODES, getGraphicsMode, setGraphicsMode, frameDue } from './graphics-setting.js';   // GFX-1110
import { setMapViewport, mapViewport, render as renderMap, toScene, hitStation, hitActor, afterlifeWalkPosition, nearBuild, hitFrontier, hitBuildPrompt, CHAR_SCALE_MAP, mapCharK, bossWalkPosition, soulMapPosition } from './scene.js?v=mapfx-m1-l1';
import { startWatsonScan, stopWatsonScan } from './watson-scan.js?v=scan-v1';
import { playWatsonBattleScan, playWatsonTrialScan } from './watson-scan-dom.js';   // E7-4
import { makeRoom, TH_CANTEEN_ROOM } from './room.js?v=minigame-review-20261011';
import { walkSlices } from './walk-motion.js';
import { stepTo, nearestWalk, findPath } from './walk.js?v=k1d';
import { releaseRoadWalks, soulKey, artUrl, img, zoneImg, bindZone, bindHeroStyle, warmZone, drawCrewWalk, drawStandee, drawHeroWalk, drawBoat } from './art.js';
import { DEDICATED_SPIRIT_ART } from './regional-spirits.js';
import { MINIGAMES } from './minigames/index.js?v=20261009-book-art-g5-h4';   // มินิเกม "เร่งการทำงาน" — ชุดที่ 9 คุณเป้ 24 ก.ย. 2569
import { makeFrontierWalk, removeSessionEnemy, frontierSceneLoad, standAtRoadMouth, keeperTalkReady } from './frontier.js';   // แผนที่ชายแดน — ข้อ A ชุด 14
import { t, getLang, setLang, onLangChange, applyI18n, preloadLanguage } from './i18n.js';
import { pickText } from './boss-skills.js';   // BOSS-SKILLS   // ข้อ C ชุด 15 — ชั้นแปล TH/ENG
import { STORY, ABILITY_REWARDS, storyOf, storyKeyOf } from './story.js';
import { storySteps, scriptLines, noticeLines, parseScript, hasSpeech, testimonyScene } from './talk-script.js';
import { standingOf, actorOf } from './talk-cast.js';
import { ALL_CASES } from './cases.js';
import { applySoulPortrait } from './soul-portraits.js';
import { SITA, NOTICES, BREACH_ART } from './z1-events.js';
import { YOMATHAT, PIER_TALK } from './z1-yomathat.js';
import { HARBOR, PIER_TALK as LIAN_TALK } from './z2b-harbor.js';   // T6/4
import { RYUJIN } from './z2b-ryujin.js';   // T6/5
import { CERBERUS } from './z2b-cerberus.js';   // T6/6
import { HARBOR_ZONES } from './boss-guides.js';
import { regenMp } from './mp-regen.js';
import { GATE, ART as GUAN_YU_ART, KEEPER_TALK } from './z2-gate.js';
import { BOAT_SONG, mountBoatSong, playVerse, recordVerse } from './boat-song.js';   // BS1
import { BOATMAN, BOATMAN_TEXT, BOAT_SONG_TALK, ART as BOAT_ART, canListen, canSing, heardCount, ensureBoatman, boatLine, VERSE_OF_ZONE, HARBOUR_BELLS, bellApproach, BELL_CONTACT_MS, BOAT_POEMS, boatPoem } from './boatman.js';
import { lt } from './lamp-text.js';
import * as LAMP from './lamp.js';   // T4: Magic Lamp
import { mountGuidePages } from './guide-pages.js';   // FB3-MN1: the five handbook pages (boxes + pictures)
import { Z2_TEXT, Z2_ART_KEY } from './z2-events.js';
import { KIN_BY_KEY as Z2_KIN_BY_KEY } from './z3g-kin.js';   // T7c/6: the relatives of Zone 2 and Zone 3
import { Z3_ART_KEY, LOKI } from './z3d-cases.js';   // T7b/3
import { SEV, HOME67_TALK } from './z3f-severin.js';   // T7b-2/5
import { Z4A, HOME67_HARBOR_LINES } from './z4a-border.js';   // T8a
import { COL, COL_EVENTS, Z4_ART_KEY } from './z4b-colosseum.js';   // T8a/2
import { Z4C_ART_KEY } from './z4c-cases.js';   // T8b
import { Z4T } from './z4d-trojan.js';   // T8b/2
import { Z4S } from './z4e-sala.js';   // E7-4: the case-10 fight (WATSON-03's scan)
import { Z4L, Z4L_TALK, LUPIN_LET_GO } from './z4f-lupin.js';   // T8b/6
import { zoneIntroduction, regionalCrewCutscene, travelPath } from './zone-introductions.js';
import { walkDirection } from './walk-direction.js';
import { powerCutsceneImage } from './power-cutscene-assets.js';
import { warmNiraCombat, mountNiraCombatSprite, playNiraHealingCutscene, niraHealingCutscene } from './nira-combat.js';
import { mountFinalBossCourt } from './boss-court-view.js';
import { prepareComicImages, bossArrivalScene, ACTION_CUTSCENE_PRESENTATION, createCutsceneReadiness } from './cutscene-presentation.js';
import { frontierIntroduction } from './narrative-cutscenes.js';
import { prepareVerdictArt, runVerdictCut } from './verdict-cutscene.js';
import { verdictSceneImage } from './verdict-scene.js';
import { tx, txf, txName, verdictText } from './story-en.js';

const $ = s => document.querySelector(s);
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** ชื่อตัวผู้เล่น — "Yama" คือชื่อฝรั่งของพญายมซึ่งเป็น "พ่อ" ของเรา ไม่ใช่ตัวเรา
 *  ตัวเราคือยมบาทมือใหม่ ลูกของท่าน จึงใช้ "ยมบาทน้อย" ให้ต่างจากพ่อชัด ๆ
 *  (เจ้าของถามว่าเขียนไทยว่าอะไรดี 8 ก.ย. 2569 — เปลี่ยนที่นี่ที่เดียวได้ทั้งเกม) */
const HERO_NAME = 'ยามา';
const HERO_TITLE = 'ยมบาทน้อย';
let storyPlaying = false, storyScheduled = false;

/** รูปยมบาทบนเวที */
const heroFace = () => artUrl('hero-yama');
/** T2b: reduced motion read from the media query itself (RM1 later made camera.motion follow the setting too; this one stays - it is the cast pose's own check, same answer) */
const castReduced = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** ท่าลงทัณฑ์บนเวทีต่อสู้ (ข้อ 5 ของเจ้าของ 11 ก.ย. 2569)
 *  จังหวะที่ท่านลงมือใส่คู่กรณี ให้เปลี่ยนเป็น hero-yama-atk · จังหวะอื่นกลับไปท่ายืนเดิม
 *  artUrl คืน null = "โซนนี้มียมบาทแล้วแต่ยังไม่มีท่าฟาด" → ใช้ท่ายืนของโซน ไม่หยิบท่าโซน 1 มาปน
 *  (โซนปัจฉิมยังไม่มี hero-yama-west-atk — ตอนนี้จึงยืนนิ่งตอนฟาด ไม่ใช่หน้าเปลี่ยนเป็นคนละคน)
 *  โหลดไฟล์ไว้ล่วงหน้า ไม่งั้นเฟรมแรกที่สลับท่าจะว่างวูบหนึ่งระหว่างรอไฟล์ */
const heroAtk = () => artUrl('hero-yama-atk') || heroFace();

/** ชุด 30B ข้อ 7 — โปรไฟล์ครึ่งตัวของหัวหน้าโซน 3 ("ศึกพ่อ" โซน 3) แทนภาพตัวเต็มนั่งบัลลังก์ในกล่อง HUD ล่างขวา
 *  ไฟล์ต้องผ่าน prep() ใน scripts/prep-art.py ก่อน (img/West/hero-boss-west-profile.webp) — ยังไม่มีไฟล์ = ใช้ภาพเดิม ไม่พัง
 *  ตรวจว่ามีไฟล์จริงด้วยการโหลดลองครั้งเดียว (ไม่ยิง 404 ซ้ำทุกครั้งที่วาดฉาก) */
const BOSS_PROFILE_ART = { west:'img/West/hero-boss-west-profile.webp' };
const bossProfileOk = {};
for (const [z, src] of Object.entries(BOSS_PROFILE_ART)) { const im = new Image(); im.onload = () => { bossProfileOk[z] = true; }; im.src = src; }
const bossProfileOverride = (sp, zone) => sp === 'hero-boss' && bossProfileOk[zone] ? BOSS_PROFILE_ART[zone] : null;
const heroCry = () => artUrl('hero-yama-cry') || heroFace();
{ const u = artUrl('hero-yama-atk'); if (u) new Image().src = u; }
{ const u = artUrl('hero-yama-cry'); if (u) { const im = new Image(); im.src = u; warmSpriteBox(im); } }   // FB3-BT4a: the hurt pose must be in memory before the first hit, or the repaint shows an unsized picture for a moment

/** ข้อ A คุณเป้ 24 ก.ย. 2569 — ตวาดข่มขู่คูลดาวน์เป็นเวลาจริง ไม่ใช่นับเป็นคดี
 *  readyAt = epoch ms สัมบูรณ์ (ไม่ใช่นับถอยหลังสัมพัทธ์) เซฟ/รีโหลดแล้วยังนับถูกเองเพราะเทียบกับนาฬิกาเครื่องตรง ๆ */
const fmtCountdown = readyAt => {
  const s = Math.max(0, Math.ceil((readyAt - Date.now()) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const WEIGHT = ['', 'เล็กน้อย', 'ปานกลาง', 'หนัก', 'หนักมาก', 'มหันต์'];
// ระดับ 5 เปลี่ยนจาก "สาสม" เป็น "มหันต์" (ข้อ B.2 คุณเป้ 24 ก.ย. 2569) — ให้ตรงกับคำที่ WEIGHT ใช้อยู่แล้ว
// (WEIGHT[5] = "มหันต์" มาก่อนแล้ว แต่ INTENSITY[5] สะกดคนละคำ ผู้เล่นอ่านแล้วงงว่าเป็นคำเดียวกันไหม)
// ข้อ A คุณเป้ 24 ก.ย. 2569 — ย้ายไปเป็น INTENSITY_NAME ใน data.js ที่เดียว (game.js ต้องใช้ชื่อชุดนี้
// ในข้อความเฉลยของกระจกวิเศษด้วย) เก็บชื่อ local เดิมไว้กันไม่ต้องแก้ทุกจุดที่เรียก INTENSITY ในไฟล์นี้
const INTENSITY = INTENSITY_NAME;

// ข้อ C คุณเป้ 24 ก.ย. 2569 (ชุดที่ 6) — หน่วงก่อนศัตรูตีสวนในฉากต่อสู้ (openBattle) ผู้เล่นต้องเห็นผล
// การโจมตีของตัวเองก่อน (เดิมตีสวนทันทีที่อนิเมชันเราเล่นจบ รู้สึกโดนตีสวนทันที)
// ข้อ C ชุดที่ 7 (24 ก.ย. 2569 เย็น) — 2000ms (รวมกับอนิเมชัน 780ms ของเรา ≈2.8 วิ) ทำให้ดูค้างเกินไป
// ลดเหลือ 800ms (รวม ≈1.58 วิ) — ยังพอเห็นดาเมจ/แถบเลือดของเรานิ่งอยู่ก่อนโดนตีสวน แต่ไม่รู้สึกหยุดเกม
const COUNTER_WAIT_MS = 800;
const HEAL_GLOW_MS = 1000;   // L2: เอฟเฟกต์ได้เติมเลือด/พลังเวท ~1 วินาที (ทุกตัวที่ได้รับ — ดู src/heal-fx.js; ค่าเดียวกับ HEAL_FX_MS)
const PHASE_GUARD_MS = 3000; // ต้องมากกว่า 780(อนิเมชันเรา) + COUNTER_WAIT_MS(800) + 780(อนิเมชันเขา) ≈2360 พอมีระยะปลอดภัย

const g = createGame();
g.saveSlot = null; // Home/settings must never save a fresh game over an unselected slot.
const slotMigration = migrateLegacySave();
bindZone(() => g.zone);          // รูปประจำโซน — art.js ต้องรู้ก่อนวาดเฟรมแรก
const battleHeroStyle = () => g.battle?.heroOutfit || g.outfit || g.zone;
bindHeroStyle(battleHeroStyle); // ชุด Yama เป็นรางวัลสะสม เลือกข้ามโซนได้
const cv = $('#cv'), ctx = cv.getContext('2d');
let tab = 'queue', hover = null, acc = 0, last = performance.now();
// F4: the GPU was lost and came back - every baked canvas is blank now (ground, sprites ...): save, then reload straight into the saved slot (see gpu-recovery.js)
// T3/13 (owner 19 Nov): no black screen while the ground is baked again - the last picture stays over the canvas (gpu-hold.js) and fades out when the ground is back
const groundPainted = () => { const m = townTerrainViewStats().mode; return m === 'detail' || (m === 'overview' && !!townTerrainImage()); };
const gpuHold = createFrameHold(cv, { canSnap: () => started && groundPainted() });   // P2: only a painted map is worth a copy
watchGraphicsLoss(cv, {recover: () => {
  if (started) { g.save(); saveAt = Infinity; sessionStorage.setItem('avegee.fresh', '1'); }
  location.reload();
},
// T1c: first try - drop every baked picture and let the next frames bake it again (no reload); a failure / a screen that still has holes falls back to the save + reload above
rebuild: () => resetAfterGpuLoss(),
onLost: () => gpuHold.show(), onRebuilt: () => {
  gpuHold.hideWhen(groundPainted);
  if (!started || g.assetsLoading || g.mapTravel || !isTownZone(g.zone)) return;
  g.assetsLoading=true;
  preloadZone(g.zone,g.outfit||g.zone).finally(()=>{g.assetsLoading=false;});
},   // T3/13
// ... and 2.5 s later the map must have painted itself again: a map canvas that is still (mostly) transparent while nothing covers it means a hole the rebuild did not reach -> reload (measured in
// Chromium: without any recovery the canvas stays 100 % transparent after a GPU crash, with the rebuild it is painted again within ~1 s)
verifyMs: 2500,
verify: () => {
  if (!started || g.battle || document.querySelector('dialog[open]')) return true;   // the map is not on show: nothing to judge
  const t = document.createElement('canvas'); t.width = t.height = 24;
  const x = t.getContext('2d', {willReadFrequently: true}); x.drawImage(cv, 0, 0, 24, 24);
  const d = x.getImageData(0, 0, 24, 24).data; let hole = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 250) hole++;
  return hole / 576 < .25;
}});

/** ข้อ D ชุด 15 — .stage เต็มจอไม่มีกรอบแบบเดิม · .scene-box ต้องล็อกอัตราส่วน 1527:704 อยู่ข้างใน
 *  (letterbox บน/ล่างหรือซ้าย/ขวาแล้วแต่จอ แทนการครอป — ยังไม่ทำ D.1 พิกัดใหม่รอบนี้)
 *  ใช้ ResizeObserver วัดจริงเป็น px แทน CSS aspect-ratio ล้วนๆ เพราะ mix กับ flex-centering
 *  มีเคส max-width clamp แล้ว height ไม่ถูกรีเคลียร์ตามในบางเบราว์เซอร์ — พลาดแล้ว #ov/canvas
 *  จะเพี้ยนตำแหน่งกระทบการคลิกทั้งเกม (toScene() อิง cv.getBoundingClientRect() ตรงๆ) */
function fitSceneBox() {
  const stage = document.querySelector('.stage'), box = document.querySelector('.scene-box');
  if (!stage || !box) return;
  const cw = stage.clientWidth, ch = stage.clientHeight;
  if (!cw || !ch) return;
  const ratio = SCENE.w / SCENE.h;
  let w = cw, h = w / ratio;
  if (h > ch) { h = ch; w = h * ratio; }
  box.style.width = `${Math.round(w)}px`;
  box.style.height = `${Math.round(h)}px`;
}
addEventListener('resize', fitSceneBox);
addEventListener('resize', () => requestAnimationFrame(() => ov.querySelectorAll('.repairfab').forEach(place)));
addEventListener('orientationchange', () => setTimeout(fitSceneBox, 60));
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(fitSceneBox).observe(document.querySelector('.stage'));
} else {
  fitSceneBox();
}
fitSceneBox();

/** H2 (คุณเป้ 10 ต.ค.): "กล้องตามตัวละครอย่างนุ่มนวลในหน้าแผนที่เวลา zoom ด้วย"
 *  ซูมแผนที่โซน = ขยายกล่อง .scene-box ด้วย CSS transform (พิกัดคลิกอ่านจาก getBoundingClientRect อยู่แล้ว จึงไม่เพี้ยน)
 *  กล้องตามยมบาทด้วยสูตรเดียวกับกล้องชายแดน (scene-style.followCamera: exponential 130ms, ไม่เกินขอบภาพ)
 *  ซูมออก (1×) = มุมมองภาพรวมเหมือนเดิมทุกประการ · ปรับระยะ/กลับภาพรวมจาก minimap (− / ทั้งแผนที่ / +) เท่านั้น (K4: ตัดปุ่ม #hud-zoom มุมขวาล่างที่ไอคอนหายแล้ว) */
let cameraZone = g.zone;
let MAP_ZOOM_LEVELS = townZoomLevels(g.zone);
const mapCam = { level: townDefaultZoom(g.zone), z: 1, x: SCENE.w / 2, y: SCENE.h / 2, at: performance.now(), init: false };
// F2 (owner 15 Nov): two zoom steps only (medium / near). The whole map is a temporary view (mapCam.full) opened by clicking the
// minimap (or the overview button) and closed by clicking it again, the close button or Esc. Any zoom step / wheel turn also closes it.
const townZoomLess=document.getElementById('town-zoom-less'),townZoomMore=document.getElementById('town-zoom-more'),townOverviewButton=document.getElementById('town-overview');
const townZoomControl=bindMapZoom({less:townZoomLess,more:townZoomMore,overview:townOverviewButton,onOverview:()=>setFullMap(!mapCam.full),
  levels:()=>MAP_ZOOM_LEVELS,level:mapCam.level,onChange:level=>{mapCam.level=level;if(mapCam.full)setFullMap(false);}});
function setMapZoom(level){townZoomControl.set(level);}
const fullMapClose=document.createElement('button');
fullMapClose.type='button';fullMapClose.id='town-full-close';fullMapClose.hidden=true;fullMapClose.textContent=t('room.close');fullMapClose.setAttribute('aria-label',getLang()==='en'?'Close full map':'ปิดแผนที่เต็ม');
function setFullMap(on){
  on=!!on&&started&&!g.mapTravel;
  if(mapCam.full===on)return;
  mapCam.full=on;
  document.querySelector('.stage')?.classList.toggle('full-map',on);
  townMapPanelEl?.classList.toggle('full-map-on',on);
  fullMapClose.hidden=!on;
  // In the whole-map view both buttons stay live: pressing either returns to a zoom step (bindMapZoom disables the one at the end of the range).
  if(on){townZoomLess.disabled=false;townZoomMore.disabled=false;}
  else{const last=MAP_ZOOM_LEVELS.length-1;townZoomLess.disabled=mapCam.level===0;townZoomMore.disabled=mapCam.level===last;}
}
const townMapPanelEl=document.getElementById('town-map-panel');
fullMapClose.onclick=()=>setFullMap(false);
document.querySelector('.stage')?.append(fullMapClose);
document.getElementById('town-minimap')?.addEventListener('click',()=>setFullMap(!mapCam.full));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mapCam.full&&!dlg.open){e.preventDefault();setFullMap(false);}},true);
// Mouse wheel over the map flips between the two steps (one step per ~220 ms so a trackpad swipe does not skip).
{ let wheelAt=0;
  cv.addEventListener('wheel',e=>{
    if(!started||dlg.open||g.mapTravel||!e.deltaY)return;
    e.preventDefault();
    const now=performance.now();if(now-wheelAt<220)return;wheelAt=now;
    setMapZoom(mapCam.level+(e.deltaY<0?1:-1));
  },{passive:false});
}
function talkAim(stage, box) {
  const scene = talkStage('map');
  if (!scene?.frame || scene.town?.zone !== g.zone) return null;
  const view = stage.getBoundingClientRect(), bw = box.offsetWidth, bh = box.offsetHeight;
  if (!view.width || !view.height || !bw || !bh) return null;
  const local = r => r && { left:r.left - view.left, right:r.right - view.left, top:r.top - view.top, bottom:r.bottom - view.top };
  const talkBox = local(document.querySelector('.tk-box')?.getBoundingClientRect());
  const figures = [...document.querySelectorAll('.tk-fig.ready:not(.profile) img')].map(img => local(shownRect(img)));
  if (!talkBox) return null;
  // portraits change from line to line; the room only ever narrows during one scene, so the picture does not pump
  const room = scene.room?.key === `${view.width}x${view.height}` ? scene.room : (scene.room = { key:`${view.width}x${view.height}`, box:talkBox, left:null, right:null });
  room.box = talkBox.top < room.box.top ? talkBox : room.box;
  for (const f of figures.filter(Boolean)) {
    const side = (f.left + f.right) / 2 < view.width / 2 ? 'left' : 'right', old = room[side];
    room[side] = old ? { left:Math.min(old.left, f.left), right:Math.max(old.right, f.right), top:Math.min(old.top, f.top), bottom:Math.max(old.bottom, f.bottom) } : f;
  }
  const aim = stageAim({ group:scene.frame, scale:{ x:bw / SCENE.w, y:bh / SCENE.h }, view:{ width:view.width, height:view.height }, box:room.box,
    figures:[room.left, room.right], maxZoom:MAP_ZOOM_LEVELS.at(-1) * 1.45 });
  if (aim) scene.screenScale = bw / SCENE.w * aim.z;
  return aim;
}
function updateMapCamera(now, movementMs) {
  if (cameraZone !== g.zone) {
    cameraZone = g.zone; MAP_ZOOM_LEVELS = townZoomLevels(g.zone);
    mapCam.init = false; setFullMap(false); setMapZoom(townDefaultZoom(g.zone));
  }
  const stage = document.querySelector('.stage'), box = document.querySelector('.scene-box');
  if (!stage || !box) return;
  stage.classList.toggle('town-view',isTownZone(g.zone));
  const sailing = g.mapTravel?.mode === 'boat';
  stage.classList.toggle('ferry-travel',sailing);
  const dt = Math.max(0, Math.min(250, now - mapCam.at)); mapCam.at = now;
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const target = sailing ? MAP_ZOOM_LEVELS.at(-1) * 1.35 : mapCam.full ? 1 : MAP_ZOOM_LEVELS[mapCam.level];
  // FB9-T4: while a talk scene stands on the map, the camera frames everybody in it above the talk box and clear of the two portraits
  const aim = sailing || typeof talkAim !== 'function' ? null : talkAim(stage, box), zoom = aim ? aim.z : target;
  const blend = !mapCam.init || reduced ? 1 : 1 - Math.exp(-dt / 130);
  mapCam.init = true;
  mapCam.z += (zoom - mapCam.z) * blend;
  // ซูมออกเต็มที่แล้ว (1×) กล้องกลับกลางภาพ · ซูมเข้า = ตามยมบาท
  const court=bossJusticeCase(g),escortView=court&&['escort','punishment','return','sentenceScene'].includes(court.phase)?bossJusticeActors(g).find(a=>a.id==='justice-boss'):null;
  // Z1-EVENTS fixup (case 15): while the elder brother walks in from the lower border gate the camera follows HIM, not Yama
  const brotherView = g.bossWalk?.arrival ? (([x, y]) => ({ x, y }))(bossWalkPosition(g.bossWalk, Date.now())) : null;
  // POINTERS: pressing an arrow glances at that enemy for POINTER.peekMs, then the camera glides back to Yama (same exponential follow as every other focus)
  const peek = mapCam.peek && now < mapCam.peek.until ? mapCam.peek : (mapCam.peek = null);
  const focus=g.mapTravel?.focus||peek||escortView||brotherView||g.player;
  const follow = zoom > 1;
  const wantX = aim ? aim.x : follow ? focus.x : SCENE.w / 2, wantY = aim ? aim.y : follow ? focus.y : SCENE.h / 2;
  // PF4: on a stalled frame follow the player on the movement clock. Keep zoom,
  // scripted travel and camera peeks on their own clock.
  const pan = follow && focus === g.player && !g.paused && dt > movementMs && blend < 1
    ? 1 - Math.exp(-movementMs / 130) : blend;
  mapCam.x += (wantX - mapCam.x) * pan; mapCam.y += (wantY - mapCam.y) * pan;
  // Finish subpixel easing so the terrain and HUD placement caches settle.
  if (Math.abs(wantX-mapCam.x)<.01) mapCam.x=wantX;
  if (Math.abs(wantY-mapCam.y)<.01) mapCam.y=wantY;
  if (Math.abs(zoom-mapCam.z)<.000001) mapCam.z=zoom;
  if (Math.abs(mapCam.z - 1) < 0.002 && zoom === 1) mapCam.z = 1;
  const cw = stage.clientWidth, ch = stage.clientHeight, bw = box.offsetWidth, bh = box.offsetHeight;
  if (!cw || !ch || !bw || !bh) return;
  // fractional offsets (not offsetLeft/Top, which round) so canvas pixels line up with the DOM overlay
  const sRect = stage.getBoundingClientRect(), bRect = box.getBoundingClientRect();
  const L = bRect.left - sRect.left, T = bRect.top - sRect.top;
  const fabs = box.querySelector('.fabs');
  // Read geometry together, before changing widths, positions or transforms.
  const fabX = fabs?.offsetLeft ?? 0, fabY = fabs?.offsetTop ?? 0;
  const view = mapViewport(cw, ch, bw, bh, mapCam);
  setMapViewport(cv, view);
  mapCam.viewport = view;
  mapCam.overlayBox={left:sRect.left+view.tx,top:sRect.top+view.ty,width:bw*mapCam.z,height:bh*mapCam.z};
  mapCam.overlayBox.right=mapCam.overlayBox.left+mapCam.overlayBox.width;
  mapCam.view = {cx:(cw/2-view.tx)/view.sx,cy:(ch/2-view.ty)/view.sy,zoom:mapCam.z};
  // The canvas and vignette have the same rectangle. It changes on resize,
  // while camera movement affects only the world transform and projection.
  const geo = `${-L}|${-T}|${cw}|${ch}`;
  if (mapCam.geometry !== geo) {
    mapCam.geometry = geo;
    const vig = document.getElementById('map-vignette');
    const frame = { left:`${-L}px`, top:`${-T}px`, width:`${cw}px`, height:`${ch}px` };
    Object.assign(cv.style,frame);
    if (vig?.style?.setProperty) {
      Object.assign(vig.style,frame);
      vig.style.setProperty('--vig-h', frame.height);
    }
  }
  const overlay = document.getElementById('ov');
  // Lay out labels at their screen size to keep text crisp during pinch/zoom on WebKit.
  const overlayWidth = bw * mapCam.z, overlayHeight = bh * mapCam.z;
  const mapTransform = `translate(${view.tx - L}px,${view.ty - T}px)`;
  const overlayGeometry = `${overlayWidth}|${overlayHeight}|${mapTransform}`;
  if (mapCam.overlayTransform !== overlayGeometry) {
    mapCam.overlayTransform = overlayGeometry;
    Object.assign(overlay.style, { width:`${overlayWidth}px`, height:`${overlayHeight}px`, transform:mapTransform });
  }
  if (fabs) {
    const transform = `translate(${view.tx - L + (mapCam.z - 1) * fabX}px,${view.ty - T + (mapCam.z - 1) * fabY}px) scale(${mapCam.z})`;
    if (mapCam.fabTransform !== transform) {
      mapCam.fabTransform = transform;
      fabs.style.transformOrigin = '0 0';
      fabs.style.transform = transform;
    }
  }
}

/** ตัววาดฉากต่อสู้ซ้ำ — openBattle ตั้งค่าไว้ ปิดฉากแล้วเคลียร์เป็น null
 *  ลูปเฟรมใช้ตัวนี้เปิดกล่องกลับให้ ถ้าฉากยังไม่จบแต่กล่องหายไป
 *  (มี close หลุดเข้ามาได้หลายทาง — โมดัลอื่นมาแทรก, Esc, เบราว์เซอร์เอง)
 *  ผู้เล่นต้องไม่มีทาง "ค้างอยู่กับฉากต่อสู้ที่มองไม่เห็น" เด็ดขาด */
let battleUI = null;
let lastBattleEnd = 0;      // เวลาที่ฉากต่อสู้ล่าสุดปิดลง — ใช้เว้นจังหวะก่อนเปิดฉากใหม่
let prisonAlertSeen = !!g.eventMapClosed['th:prisonBreak'];
let prisonTried = false;   // เคยกด "ออกไปปราบ" แล้วในรอบนี้ — ป้ายมุมจอถึงเปลี่ยนเป็น "ท้าอีกครั้ง"
let breachAlertSeen = !!g.eventMapClosed['th:frontierBreach'];
let breachTried = false;
let breachPrepOffered = false;   // เปิดหน้าต่างเตรียมทีมที่ชายแดนให้รอบนี้แล้ว (ดู setInterval ด้านบน)
let courtDue = false;            // FB7 GU7: walking back, the gate court has not opened yet - a zone alert waits for it (it shows in the town, as before)
let devaAlertSeen = !!g.eventMapClosed['th:devaTest'];
let devaTried = false;
const zoneEventAlertSeen = new Set(Object.keys(g.eventMapClosed).filter(k => g.eventMapClosed[k]));
const zoneEventTried = new Set();

// เฝ้าด้วย timer ไม่ใช่ลูปเฟรม — requestAnimationFrame หยุดสนิทเมื่อแท็บอยู่หลังจอ
// (เจอตอนทดสอบ 8 ก.ย. 2569: สลับแท็บกลางฉากต่อสู้แล้วกล่องหาย ไม่มีอะไรเปิดกลับให้)
setInterval(() => {
  // FB8-T3: Kuroha's arrival is part of the fight. After a reload (battles are not saved) the fight is put back and the arrival plays inside it.
  if (started && g.zone === 'asia' && g.devaVisits?.asia?.phase === 'descending' && !dlg.open && !g.battle && !g.over && !g.assetsLoading && !g.sceneLoading && !storyPlaying) {
    if (g.resumeDevaStrike()) openBattle();
    else if (!g.devaVisits.asia.battle) g.finishDevaDescent();
  }
  releaseDlgPause();       // กล่องปิดไปแล้วแต่ยังไม่ได้คืนค่าพัก — ดูหมายเหตุที่ pauseForDlg()
  showAutoPause();
  if (battleUI && g.battle && !g.battle.over && !dlg.open) battleUI();
  updateTrialBtn();        // ปุ่มสอบสวนต้องตามการเดินให้ทันแม้ลูปเฟรมจะหยุด (แท็บอยู่หลังจอ)
  updateMobFab();          // ปุ่มสู้เหนือหัวผีก็ต้องเก็บกวาดตัวเองได้แม้ลูปเฟรมจะหยุด
  updateBossFab(); updateLupinFab();
  updateFrontierFab();
  updateRepairFabs();
  updateTalk();
  // พ่อลงมาตบเพราะตัดสินพลาดติดกันสามสำนวน — รอจนกว่าโมดัลอื่นจะปิดก่อน
  // startDadFight() เรียก this.onChange() เองอยู่แล้ว ซึ่งเปิดฉากต่อสู้ให้เองในตัว (ดู g.onChange ท้ายไฟล์)
  // ห้ามเรียก openBattle() ซ้ำตรงนี้ — เจอ 17 ก.ย. 2569 ว่าเรียกซ้ำทำให้มี onClose สองชุดค้างอยู่บน dlg
  // ชุดเก่าจะมาปิดกล่องกระทะทองแดงทิ้งทันทีที่ฉากต่อสู้จบ (ดู CONCEPT §22.6)
  if (started && (g.pendingVerdictScene || (!g.storyQueue.length && g.heldVerdictDue())) && !g.battle && !g.over && !dlg.open && !storyPlaying && !g.assetsLoading) g.onChange();
  if (g.dadFight && !g.pendingWarn && !g.pendingVerdictScene && !g.battle && !g.over && !dlg.open && !fx && Date.now() - lastBattleEnd > 1600) {
    g.startDadFight();
  }
  if (started && g.prisonBreakStatus() === 'pending' && !prisonAlertSeen && !g.battle && !g.over &&
      !dlg.open && !fx && !g.pendingVerdict && !g.pendingRecovery && !g.pendingLevel && !g.pendingZone &&
      !g.dadFight && Date.now() - lastBattleEnd > 1600) {
    prisonAlertSeen = true;
    openPrisonAlert();
  }
  if (started && g.frontierBreachStatus() === 'pending' && g.devaTestStatus() === 'cleared' &&
      !breachAlertSeen && !g.battle && !g.over && !dlg.open && !fx && !g.pendingVerdict && !g.pendingRecovery &&
      !g.pendingLevel && !g.pendingZone && !g.dadFight && Date.now() - lastBattleEnd > 1600) {
    breachAlertSeen = true;
    openBreachAlert();
  }
  if (started && g.devaTestStatus() === 'pending' && g.prisonBreakStatus() === 'cleared' &&
      !g.storyQueue.some(s => s.key.startsWith('deva-th-')) && !devaAlertSeen && !g.battle && !g.over && !dlg.open && !fx && !g.pendingVerdict && !g.pendingRecovery &&
      !g.pendingLevel && !g.pendingZone && !g.dadFight && Date.now() - lastBattleEnd > 1600) {
    devaAlertSeen = true;
    openDevaAlert();
  }
  // ชุด 29C ข้อ 9 — ยมบาทเดินถึงประตูชายแดนขณะ event ปีศาจบุกรออยู่ → เปิดหน้าต่างเตรียมทีมครั้งเดียวต่อรอบที่เดินเข้าไป
  // (ปิดหน้าต่างแล้วยืนต่อไม่เด้งซ้ำ · ออกห่างแล้วกลับมาถึงจะเด้งอีก · กดปุ่ม "เข้าด่านชายแดน" เปิดเองได้ตลอด)
  const march = started && g.breachMarch();
  if (march && g.nearFrontierGate()) {
    if (!breachPrepOffered && !dlg.open && !fx && !g.pendingVerdict && !g.pendingRecovery && !g.pendingLevel && !g.pendingZone &&
        !g.dadFight && !storyPlaying && !g.storyQueue.length && Date.now() - lastBattleEnd > 1600) {
      breachPrepOffered = true;
      openFrontier(false, march.key);
    }
  } else if (!g.nearFrontierGate(70)) breachPrepOffered = false;
  if (started && westRescuePending(g) && !g.battle && !dlg.open && !fx && !g.storyQueue.length &&
      Math.hypot(g.player.x-WEST_RESCUE.x,g.player.y-WEST_RESCUE.y) <= INTERACTION_REACH) {
    if (g.startZoneEvent('westHypnotized')) openBattle(afterBreachBattle);
  }
  drawTeamHud();
  updatePrisonFab();
  updateBreachFab();
  updateDevaFab();
  if (started && !g.battle && !dlg.open && g.storyQueue.length) { g.onChange(); return; }
  if (started && !g.battle && !g.over && !dlg.open && g.finalEventOnMap()) { g.onChange(); return; }
  const nextEvent = pendingZoneEvents().find(ev => !zoneEventAlertSeen.has(`${g.zone}:${ev.k}`));
  if (started && nextEvent && !courtDue && !g.battle && !g.over && !dlg.open && !fx &&
      !g.pendingVerdict && !g.pendingRecovery && !g.pendingLevel && !g.pendingZone && !g.dadFight &&
      Date.now() - lastBattleEnd > 1600) {
    zoneEventAlertSeen.add(`${g.zone}:${nextEvent.k}`);
    if (nextEvent.k === 'thBorderBoss' && !g.bossArriveSeen.th) beginBrotherArrival(nextEvent);
    else openZoneEventAlert(nextEvent);
  }
  updateZoneEventFabs();
  // QUEST-REWARDS: a quest fight is open in g.battle but its window is gone (should not happen — the scene blocks Esc): open it again instead of leaving the world stuck
  if (started && g.battle?.kind === 'questFight' && !g.battle.over && !battleUI && !dlg.open) { openBattle(afterQuestFight(g.battle.questId, null)); return; }
  if (started && !g.battle && !g.over && !dlg.open && !fx && !storyPlaying && !g.storyQueue.length && !g.pendingVerdict && !g.pendingRecovery && !g.pendingLevel && !g.pendingZone &&
      !g.assetsLoading && pendingRetroQuestRewards(g).length) openRetroQuestNotice();
  openBoonEventIfDue();   // BN1: last, after every other window of this tick has had its turn
}, 400);

// ---------- ลูป ----------
let saveAt = 0;

/** LOAD-01b: แผนที่ที่อยู่ใต้กล่องเต็มจอ (ต่อสู้ · สอบสวน · ชายแดน) ยังถูกวาดทุกเฟรมทั้งที่มองไม่เห็น —
 *  บนมือถือกินราว 20 ms ต่อเฟรมแบบไม่มีใครได้เห็น · กล่องที่ทึบและคลุมแคนวาสเกือบทั้งใบ (>= 85% ของพื้นที่ — เดิม 95% แต่กล่องต่อสู้ที่หน้าต่าง 1792x958 คลุมแค่ 90%)
 *  จึงวาดแผนที่แค่ ~6 ครั้งต่อวินาที (แถบขอบที่โผล่ใต้ฉากมืดยังขยับอยู่) · กล่องอื่นทุกแบบวาดทุกเฟรมเหมือนเดิม
 *  เช็คความคลุมทุก 250 ms เท่านั้น ไม่อ่าน layout ทุกเฟรม */
// PERF-1110: the cover threshold was 0.95, but a battle box at a 1792x958 window covers 0.90 (a 36 px / 29 px frame of map is left), so the map was redrawn at
// full cost every frame behind it (battle = 5 fps at DPR 2, 60 fps once the map is skipped).  0.85 keeps the same ~6 fps refresh for the frame strips.
const OCCLUDED_DRAW_MS = 160, OCCLUDE_CHECK_MS = 250, OCCLUDE_MIN_COVER = 0.85;
let mapOccluded = false, mapOccludeCheckAt = 0, mapDrawnAt = 0;
function dlgHidesMap() {
  if (!dlg.open) return false;
  const d = dlg.getBoundingClientRect(), c = cv.getBoundingClientRect();
  if (!d.width || !c.width || !c.height) return false;
  const w = Math.min(d.right, c.right) - Math.max(d.left, c.left), h = Math.min(d.bottom, c.bottom) - Math.max(d.top, c.top);
  if (w <= 0 || h <= 0 || w * h < c.width * c.height * OCCLUDE_MIN_COVER) return false;
  const bg = getComputedStyle(dlg).backgroundColor, m = /^rgba?\(([^)]*)\)$/.exec(bg);
  if (!m) return false;
  const parts = m[1].split(/[ ,/]+/).filter(Boolean);
  return parts.length < 4 || Number(parts[3]) >= 1;     // ทึบเท่านั้น — กล่องโปร่งแสงยังต้องเห็นแผนที่ขยับ
}
function mapDrawDue(now) {
  perfMonitor?.stage('cameraMs');
  if (!dlg.open) { mapOccluded = false; mapOccludeCheckAt = 0; mapDrawnAt = now; return true; }
  if (now >= mapOccludeCheckAt) { mapOccludeCheckAt = now + OCCLUDE_CHECK_MS; mapOccluded = dlgHidesMap(); }
  if (mapOccluded && now - mapDrawnAt < OCCLUDED_DRAW_MS) return false;
  mapDrawnAt = now;
  return true;
}

/** scene.js render(), but skipped while a full-bleed opaque dialog hides the map (see mapDrawDue) */
function render(c, game, now, ...rest) { if (mapDrawDue(now)) renderMap(c, game, now, ...rest); }

let perfMonitor;
if (new URLSearchParams(globalThis.location?.search).get('perf') === '1') {
  import('./perf-monitor.js').then(({installMonitor}) => { perfMonitor = installMonitor(g, cv, mapCam, dlg); });
}
function frame(now) {
  perfMonitor?.frame(now);
  if (!frameDue(now)) { requestAnimationFrame(frame); return; }   // GFX-1110: Performance graphics draws at most 60 times a second
  const elapsed = Math.max(0, now - last);
  const dt = Math.min(120, elapsed); last = now;
  g.recordPlayTime(elapsed, started && !document.hidden && !userPaused && !g.over);
  if (!g.paused && !g.over) { keyWalk(dt); g.stepWorld(dt); }   // ตัวละครเดินตามเวลาจริง ไม่ผูกกับวาระ
  if (g.bellCall) updateBellCall(dt);
  if (!g.paused && !g.over) g.advanceAfterlife(dt);
  perfMonitor?.stage('world');
  if (now > saveAt) { saveAt = now + 4000; g.save(); }
  perfMonitor?.stage('save');
  if (!g.paused && !g.over) {
    acc += dt;
    const step = BAL.tickMs;
    while (acc >= step) { acc -= step; g.step(); if (g.over || g.paused) break; }
  }
  gpuBudgetTick(now, g.zone);   // T1b: after a stay in a zone, the graphics memory of the other zones is given back
  // Keep the last town frame around full-screen interiors. Simulation and saving run above.
  const coveredTown = dlg.open && (!!g.battle || dlg.matches('.town-interior,.dungeon-dialog,.frontier-map-dialog'));
  if (!g.assetsLoading && (!g.pendingZone || g.mapTravel?.committed) && !coveredTown) {
    perfMonitor?.stage('simulation');
    syncStageChrome();
    updateMapCamera(now, dt);
    render(ctx, g, now, hover, sel, mapCam.view);
    if (perfMonitor && mapDrawnAt === now) perfMonitor.drawn();
    perfMonitor?.stage('render');
    updateTownHud(now);
    followMarks(); drawAtk(); updateTrialBtn(); updateMobFab(); updateBossFab(); updateLupinFab(); updateFrontierFab(); updateRepairFabs(); updateEnemyPointers(now); updateTalk(); drawPauseTag();
    perfMonitor?.stage('hud');
  }
  requestAnimationFrame(frame);
}

/** ป้าย "พักอยู่" ทับฉาก — เกมที่พักอยู่กับเกมที่กำลังเล่นเคยหน้าตาเหมือนกันเป๊ะ
 *  ต่างกันแค่ตัวหนังสือบนปุ่มเล็ก ๆ ใต้ฉาก ผู้เล่นจึงนั่งรอทัณฑ์ที่ไม่มีวันเดิน
 *  ไม่ขึ้นตอนเปิดกล่องข้อความ เพราะกล่องพักเกมให้อยู่แล้วโดยตั้งใจ */
let pauseTagOn = null;
function drawPauseTag() {
  const on = g.paused && !g.over && !dlg.open && !g.bossWalk;
  if (on === pauseTagOn) return;
  pauseTagOn = on;
  document.querySelector('.stage').classList.toggle('resting', on);
}

// ---------- แถบทรัพยากร ----------
function bar(v, cls = '') { return `<span class="bar ${cls}"><i style="width:${Math.round(v)}%"></i></span>`; }

/** ข้อ D.2 ชุด 15 — ชิปมุมซ้ายบน 4 อัน map ตรงค่าเดิมในเกม (ตรวจจากโค้ดจริง ไม่ได้เดา):
 *    เหรียญ  = g.coin   (เบี้ยกรรม — สกุลเงินซื้อของ/สร้างสถานี)
 *    ข้าวปั้น = g.food   (เสบียงกองกลาง ป้อนให้ยมทูตหาย/หิว)
 *    ตาชั่ง  = g.order  (ระเบียบ — ตัวคูณรายได้ + ค่าที่พญายมใช้ตรวจการ)
 *    กะโหลก = g.karma  (กรรมท่าน — ยิ่งสูงยิ่งเสี่ยงพ่อลงมาเอง)
 *  บารมี (g.hp) ไม่ได้อยู่แถวนี้แล้วในม็อกอัป — ย้ายไปเป็นแถบเขียวใต้รูปยมบาทน้อย (drawHudAvatar) */
function drawRes() {
  $('#res').innerHTML = `
    <span class="chip tap" data-ex="coin"><img src="img/ui/icon-coin.webp?v=dr1b1-icons" alt=""><b>${Math.round(g.coin)}</b></span>
    <span class="chip tap" data-ex="order"><img src="img/ui/icon-justice.webp?v=dr1b1-icons" alt=""><b>${Math.round(g.order)}</b></span>
    <span class="chip tap" data-ex="karma"><img src="img/ui/icon-skull.webp?v=dr1b1-icons" alt=""><b>${g.karma.toFixed(1)}</b></span>
    ${g.mobs.length ? `<span class="chip mob-warn">👹 <b>${g.mobs.length}</b></span>` : ''}`;
  $('#res').querySelectorAll('[data-ex]').forEach(el => el.onclick = () => explainBar(el.dataset.ex));
  drawTeamHud();
  $('#tickinfo').textContent = getLang()==='en' ? `Turn ${g.tick} · Turns until inspection: ${g.nextKpi} · Passed ${g.kpiPassed}/${BAL.kpiWin}` : `วาระที่ ${g.tick} · ตรวจการรอบหน้าอีก ${g.nextKpi} วาระ · ผ่านแล้ว ${g.kpiPassed}/${BAL.kpiWin}`;
}

/** ข้อ D.4 — การ์ดยมบาทน้อยมุมซ้ายล่าง: รูป + ยศ(ดาว) + แถบบารมี + ชื่อ
 *  ข้อ 2 ชุดที่ 15b (28 ก.ย. 2569) — คุณเป้ยืนยันแล้ว: ดาวคือระดับ (g.level) ไม่ใช่ star5
 *  "เวลาพ่อเลื่อนขั้นให้ ก็จะ 1 ดาว" — ดวงเต็ม = ถึงขั้นนั้นแล้ว (ฝึกหัด 1 · ประจำโซน 2 · ผู้ตัดสิน 3)
 *  ขั้นสูงกว่า 3 (เจ้าโซนขึ้นไป) ยังโชว์เต็มสามดวงเท่าเดิม (ม็อกอัปมีแค่สามช่อง) · star5 (จำนวนคำตัดสิน
 *  5 ดาวสะสม) ยังนับอยู่เหมือนเดิม ไปโผล่ที่แท็บข้อมูลยมทูต/แฟ้มแทน (ดู stat cards ที่อื่นในไฟล์นี้) */
function drawTeamHud(){
  const root=$('#team-hud');if(!root)return;
  const html=teamHudHtml(g,c=>crewArt(c,'-profile'));
  if(root._teamHtml===html||root.matches(':active'))return;
  const focused=root.contains(document.activeElement)?document.activeElement?.dataset.teamActor:null;
  root._teamHtml=html;root.innerHTML=html;
  if(focused)root.querySelector(`[data-team-actor="${CSS.escape(focused)}"]`)?.focus({preventScroll:true});
  root.querySelector('[data-team-food]')?.addEventListener('click',()=>explainBar('food'));
  root.querySelectorAll('[data-team-manage]').forEach(b=>b.onclick=()=>openTeamManage());
  root.querySelectorAll('[data-team-actor]').forEach(b=>b.onclick=()=>openTeamManage(b.dataset.teamActor));
}
function openTeamManage(selected='',frontier=null){
  pauseForDlg();
  const worker=id=>g.workers().some(w=>w.id===id);
  let active=worker(selected)?'workers':'combat';
  const paint=()=>{
    const scroll=dlg.scrollTop;
    dlg.innerHTML=teamManageHtml(g,c=>crewArt(c,'-profile'),selected,active,{stand:crewArt,frontier,ability:a=>a.k==='kan' ? (getLang()==='en'?'Hypnotize enemy':'สะกดจิตศัตรู') : crewAbility(a)});
    dlg.scrollTop=scroll; dlg.firstElementChild.repaintLanguage=paint;
    bindPersonnelTabs(dlg,tab=>{active=tab;});
    const done=ok=>{if(ok){sfx('coin');paint();refresh();}};
    dlg.querySelectorAll('[data-team-feed]').forEach(b=>b.onclick=()=>done(g.feedActor(b.dataset.teamFeed)));
    dlg.querySelectorAll('[data-team-medkit]').forEach(b=>b.onclick=()=>done(g.useMedkit(b.dataset.teamMedkit)));   // B1 round 2: กล่องยา
    dlg.querySelectorAll('[data-team-eat]').forEach(b=>b.onclick=()=>{if(g.eatAtCanteen(b.dataset.teamEat)){dlg.close();refresh();}});
    dlg.querySelectorAll('[data-team-rest]').forEach(b=>b.onclick=()=>done(worker(b.dataset.teamRest)?g.restWorkerAtTea(b.dataset.teamRest):g.restActor(b.dataset.teamRest)));
    dlg.querySelectorAll('[data-team-dismiss]').forEach(b=>b.onclick=()=>done(g.dismissWorker(b.dataset.teamDismiss)));
    dlg.querySelectorAll('[data-team-party]').forEach(b=>b.onclick=()=>done(frontier ? g.setFrontierTeam(b.dataset.teamParty) : g.toggleParty(b.dataset.teamParty)));
    if(frontier) dlg.querySelector('[data-frontier-start]').onclick=frontier.start;
    dlg.querySelectorAll('[data-team-mode]').forEach(b=>b.onchange=()=>done(g.setWorkerMode(b.dataset.teamMode,b.value)));
  };
  paint();openDlg('team-manage');
  dlg.scrollTop=0;
  if(selected)dlg.querySelector(`[data-team-card="${CSS.escape(selected)}"]`)?.scrollIntoView({block:'nearest'});
}

function drawHudAvatar() {
  const stars = $('#hud-rank-stars');
  if (stars) {
    const lv = Math.min(3, Math.max(0, g.level || 1));
    stars.querySelectorAll('.rk-star').forEach(el => el.classList.toggle('on', Number(el.dataset.lv) <= lv));
  }
  // T1: HP = วงแหวนเขียวรอบรูป (--hp) · MP = แถบใต้รูป · ตัวเลขดูได้ที่ title ของการ์ด (ชี้เมาส์)
  const hpPct = Math.max(0, Math.min(100, 100 * g.hp / g.hpMax));
  const ring = $('#hud-hp-ring'); if (ring) ring.style.setProperty('--hp', hpPct);
  const card = $('#hud-avatar'); if (card) card.title = `HP ${Math.round(g.hp)} / ${g.hpMax} · MP ${Math.round(g.mp)} / ${g.mpMax}`;
  const mpFill = $('#hud-mp-fill'); if (mpFill) mpFill.style.width = `${Math.max(0, Math.min(100, 100 * g.mp / g.mpMax))}%`;
  const name = $('#hud-ava-name'); if (name) name.textContent = txName(HERO_NAME);
  const img = $('#hud-ava-img');
  if (img) {
    const want = artUrl('hero-yama-profile') || artUrl('hero-yama');
    if (img.dataset.want !== want) {
      img.dataset.want = want;
      img.onerror = function () { this.onerror = () => this.remove(); this.src = artUrl('hero-yama'); };
      img.src = want;
    }
  }
}

/** กดที่แถบไหนก็บอกได้ว่ามันมีไว้ทำอะไร ตอนนี้อยู่ขั้นไหน และหมด/เต็มแล้วเกิดอะไร
 *  (เจ้าของอ่านแล้วไม่รู้ว่าระเบียบกับกรรมท่านมีไว้ทำไม — 7 ก.ย. 2569) */
function explainBar(k) {
  const en = getLang() === 'en';
  const tiers = (list, now, fmt) => list.map(t =>
    `<div class="tline${t === now ? ' on' : ''}"><b>${esc(fmt(t))}</b> · ${esc(tx(t.name))}<div>${esc(tx(t.eff))}</div></div>`).join('');
  if (k === 'hp') return modal(`<h2>❤️ ${en ? t('profile.hp') : 'บารมี'} — ${Math.round(g.hp)}/${g.hpMax}</h2>
    <p style="font-size:var(--text-sm);line-height:var(--leading-body)">
      ${en ? `Authority represents Lord Yama’s trust in you. It also serves as your <b>health (HP)</b>.` : `ความน่าเชื่อถือที่พญายมมีให้ท่าน <b>คือชีวิตของท่านในเกมนี้</b>`}</p>
    <div class="tline"><b>${tx('หายเมื่อไหร่')}</b><div>${en ? `You lose HP in battle. If a sentence is at least two levels too harsh but scores 50 or more, a fireball costs you one fifth of your HP. Two consecutive verdicts below 50 trigger a warning fireball that takes a quarter of your HP, leaving at least 15% of your maximum. On the third, Lord Yama intervenes.` : `ลงทัณฑ์เกินกรรมตั้งแต่ 2 ระดับ ทั้งที่คะแนนยังไม่ต่ำกว่า 50 = โดนลูกไฟ บารมีหาย 1 ใน 5 ·
      คำตัดสินแดง (ต่ำกว่า 50) ติดกัน ครั้งที่ 2 ลูกไฟเตือน บารมีหาย 1 ใน 4 (ไม่ต่ำกว่า 15% ของสูงสุด) ครั้งที่ 3 พญายมลงมาเอง ·
      และบารมีที่เสียไปในฉากต่อสู้`}</div></div>
    <div class="tline"><b>${tx('ได้คืนเมื่อไหร่')}</b><div>${en ? `A five-star verdict restores some HP. Higher karma reduces the amount. HP gradually recovers to about 60% on its own. Sleep at the Tea Pavilion to recover fully. The underworld merchant also sells medicine (${esc(itemText('health', 'desc'))}).` : `ตัดสินได้ห้าดาว (พ่อคืนให้นิดหน่อย — และคืนน้อยลงถ้ากรรมท่านสูง) ·
      ฟื้นเองช้า ๆ จนถึงราว 60% ของสูงสุด · นอนพักที่ศาลาน้ำชาเพื่อฟื้นเต็ม ·
      ${esc(itemText('health', 'desc'))} ซื้อได้จากพ่อค้านรก`}</div></div>
    <div class="tline bad"><b>${tx('ถ้าหมด')}</b><div>${en ? `Lord Yama sends you to the Copper Cauldron. You return with 1 HP and must rest before resuming work.` : `พญายมลงมาเอง ท่านถูกส่งลงกระทะทองแดง แล้วกลับมาด้วยบารมี 1 — ไม่จบเกม แต่ต้องพักฟื้นก่อนทำงานต่อ`}</div></div>
    <div class="row"><button class="gold" data-close>${tx('เข้าใจแล้ว')}</button></div>`);

  if (k === 'order') return modal(`<h2>⚖️ ${en ? t('profile.order') : 'ระเบียบ'} — ${Math.round(g.order)} (${esc(tx(g.orderTier().name))})</h2>
    <p style="font-size:var(--text-sm);line-height:var(--leading-body)">
      ${en ? `Order measures how smoothly your zone runs. It <b>affects earnings from every case</b> and determines whether you pass Lord Yama’s inspection.` : `โซนนี้เดินเป็นระบบแค่ไหน <b>เป็นตัวคูณรายได้ของท่านทุกคดี</b> และเป็นตัวเลขที่พญายมใช้ตรวจการ`}</p>
    <div class="tline"><b>${tx('ขึ้นเมื่อ')}</b><div>${en ? `Score well on cases or defeat hungry ghosts (+2 yourself, +3 if ${esc(guardName(g.zone, getLang()))} does it). An intact Karma Registry adds ${BAL.orderGainSala} per turn while the queue is within capacity.` : `ปิดคดีได้คะแนนดี · ปราบเปรต (+2 ถ้าท่านสู้เอง · +3 ถ้า${guardName(g.zone, getLang())}ปราบให้) · มีหอทะเบียนกรรมที่ไม่พังและคิวไม่ล้น (+${BAL.orderGainSala}/วาระ)`}</div></div>
    <div class="tline"><b>${tx('ลงเมื่อ')}</b><div>${en ? `Order falls faster as the queue grows past ${g.queueCap()} souls. Move unresolved cases to the Holding Cells to make room. Unchecked hungry ghosts, low verdict scores, failed inspections (−10) and karma above 75 also reduce order.` : `คิวเกิน ${g.queueCap()} ดวง (ยิ่งล้นยิ่งตกเร็ว — ขังดวงที่ยังตัดสินไม่ได้ไว้ในตะรางเพื่อลดคิว) · ปล่อยเปรตไว้ · คำตัดสินคะแนนต่ำ ·
      ตรวจการไม่ผ่าน (−10) · กรรมท่านสูงเกิน 75`}</div></div>
    ${tiers(ORDER_TIERS, g.orderTier(), t => t.min + '+')}
    <div class="tline bad"><b>${tx('ถ้าหมด (0)')}</b><div>${en ? `Lord Yama gives you three warnings. After that, he comes to subdue you and sends you to the Copper Cauldron.` : `พญายมเตือนให้ตั้งหลักได้สามครั้ง หลังจากนั้นท่านจะลงมาปราบและส่งยมบาทไปรับโทษในกระทะทองแดง`}</div></div>
    <div class="row"><button class="gold" data-close>${tx('เข้าใจแล้ว')}</button></div>`);

  if (k === 'karma') return modal(`<h2>☠️ ${en ? t('profile.karma') : 'กรรมท่าน'} — ${g.karma.toFixed(1)} (${esc(tx(g.karmaTier().name))})</h2>
    <p style="font-size:var(--text-sm);line-height:var(--leading-body)">
      ${en ? `This is <b>your own karma</b>. “When punishment exceeds the wrong, the excess falls on the judge.”` : `บาปที่ <b>ตกใส่ตัวท่านเอง</b> ไม่ใช่ของวิญญาณ — แกนของเกมทั้งเกมคือ
      "ทัณฑ์ที่เกินกรรม มันไม่ได้หายไปไหน มันมาอยู่ที่ผู้ตัดสิน"`}</p>
    <div class="tline"><b>${tx('ขึ้นเมื่อ')}</b><div>${en ? `The harsher the excess punishment, the more karma you incur. Choosing the wrong type of punishment adds 4, hypnosis adds 4 and intimidation adds 0.5.` : `ลงทัณฑ์เกินกรรมที่เขาก่อ (ยิ่งเกินยิ่งหนัก) · ส่งผิดชนิดกรรม (+4) ·
      ใช้สะกดจิต (+4) · ตวาดข่มขู่ (+0.5)`}</div></div>
    <div class="tline good"><b>${tx('ลดได้ยังไง')}</b><div>${en ? `Earn five stars (−${KARMA_RELIEF.star5}) or give a <b>Lotus Offering</b> to ${esc(lotusKeeperName())} at Heaven’s Gate. Buy a lotus from the merchant or win one in battle. You can also offer a lotus at the <b>Tea Pavilion</b> from the Build tab for ${KARMA_RELIEF.lotusCost} coins (−${KARMA_RELIEF.lotusCut} karma).` : `ตัดสินได้ห้าดาว −${KARMA_RELIEF.star5} ·
      มอบ<b>${tx('ดอกบัวบูชา')}</b>ให้บุญที่ประตูสวรรค์ (ได้เป็นของรางวัลเมื่อปราบเปรตหรือศัตรู หรือซื้อจากพ่อค้านรก) ·
      บูชาดอกบัวที่<b>ศาลาน้ำชา</b> ${KARMA_RELIEF.lotusCost} เบี้ย −${KARMA_RELIEF.lotusCut} (แท็บก่อสร้าง)`}</div></div>
    ${tiers(KARMA_TIERS, g.karmaTier(), t => '≤' + t.max)}
    <div class="tline bad"><b>${tx('ถ้าเต็ม (100)')}</b><div>${en ? `Lord Yama challenges you. If you lose, you serve time in the Copper Cauldron and return with 1 HP and less karma.` : `พญายมลงมาปราบด้วยตัวเอง แพ้แล้วถูกส่งลงกระทะทองแดง บารมีเหลือ 1 และกรรมลดลงหลังชดใช้บางส่วน`}</div></div>
    <div class="row"><button class="gold" data-close>${tx('เข้าใจแล้ว')}</button></div>`);

  if (k === 'food') {
    modal(`<h2>🍙 ${esc(txf('เสบียง — {n} ห่อ',{n:Math.round(g.food)}))}${g.workingCrew?.size
      ? (g.fed ? ` · <span style="color:var(--success)">${tx('อิ่ม ทำงานไว')}</span>` : ` · <span style="color:var(--destructive)">${tx('หิว ทำงานช้า')}</span>`) : ''}</h2>
    <p style="font-size:var(--text-sm);line-height:var(--leading-body)">
      ${getLang()==='en' ? 'Every reaper <b>supervising a station or escorting a soul</b> uses rations each turn. The cost is per reaper, not per station.' : 'ค่าจ้างยมทูต — ไม่ใช่ของสถานีอีกต่อไป <b>ยมทูตที่กำลังคุมสถานี/ออกรับดวง</b>กินเสบียงทุกวาระเหมือนกันหมด'}</p>
    <div class="tline bad"><b>${tx('ถ้าหมด')}</b><div>${getLang()==='en' ? 'Reapers <b>work more slowly</b>. Helpers <b>stop working</b>, including picking up souls at the pier. Buy supplies from the merchant or let the cook restock automatically when you have enough coins.' : 'ยมทูตที่กำลังทำงานอยู่<b>ทำงานช้าลง</b> ส่วน<b>คนงานหยุดรอเสบียง</b> รวมถึงการไปรับวิญญาณที่ท่าเรือ · เติมเสบียงได้ที่พ่อค้า หรือให้พ่อครัวซื้อเพิ่มอัตโนมัติเมื่อมีเบี้ยกรรม'}</div></div>
    <div class="tline good"><b>${tx('ถ้ามีพอ')}</b><div>${getLang()==='en' ? 'Reapers <b>work faster</b> while on duty.' : 'ยมทูตที่กำลังทำงานอยู่ทำงาน<b>ไวขึ้น</b>'}</div></div>
    <div class="tline"><b>${tx('เติมยังไง')}</b><div>${getLang() === 'en' ? `Buy 10 food packs from the merchant for ${BAL.foodPrice * 10} coins, or win food packs as random loot from defeated ghosts and foes` : `ซื้อจากพ่อค้า (${BAL.foodPrice * 10} เบี้ย/10 ห่อ) หรือรับ<b>ห่อเสบียง</b>ที่สุ่มได้เป็นของรางวัลเมื่อปราบเปรตหรือศัตรู`}</div></div>
    <p>${tx('จัดหน้าที่พ่อครัว/คนเสิร์ฟที่โรงอาหาร และให้ข้าวหรือสั่งไปกินได้ที่จัดทีม')}</p>
    <div class="row"><button class="gold" data-close>${tx('กลับไปทำงาน')}</button></div>`);
    bindWorkersPanel(dlg,g,()=>explainBar('food'));
    return;
  }

  return modal(`<h2>💰 ${tx('เบี้ยกรรม')} — ${Math.round(g.coin)}</h2>
    <p style="font-size:var(--text-sm);line-height:var(--leading-body)">
      ${en ? `Use karma coins to build stations, hire reapers, buy rations and make lotus offerings.` : `เงินของโซน ใช้สร้างสถานี จ้างยมทูต ซื้อเสบียง และบูชาดอกบัว`}</p>
    <div class="tline"><b>${tx('ได้จาก')}</b><div>${en ? `Close cases to earn coins. Your zone’s order multiplies the payout. Four stars earn an extra 25 coins and five stars earn an extra 60.` : `ปิดคดี (คูณด้วยระเบียบของโซน) · สี่ดาว +25 · ห้าดาว +60`} ·
      ${getLang() === 'en' ? `Defeat a hungry ghost +${MOB.bounty} coins · Pass inspection +150` : `ปราบเปรต +${MOB.bounty} · ตรวจการผ่าน +150`}</div></div>
    <div class="tline"><b>${tx('เสียไปกับ')}</b><div>${en ? `Pay ${esc(guardName(g.zone, getLang()))} every ${BAL.payEvery} turns. Construction, hiring and supplies also cost coins.` : `ค่าแรง${guardName(g.zone, getLang())}ทุก ${BAL.payEvery} วาระ · ค่าสร้าง · ค่าจ้างแรกเข้า · ค่าเสบียง`}</div></div>
    <div class="tline bad"><b>${tx('ถ้าติดลบถึง −300')}</b><div>${en ? `The reapers put down their tools and walk out together. The game ends.` : `จบเกม — ยมทูตวางเครื่องมือแล้วเดินออกไปพร้อมกัน`}</div></div>
    <div class="row"><button class="gold" data-close>${tx('เข้าใจแล้ว')}</button></div>`);
}

// ---------- แผงข้าง ----------
/** น้ำหนักติดลบ = ข้อเท็จจริงที่ "ลดกรรม" ของคดีนั้น (เช่น เหตุที่ทำให้เห็นใจ)
 *  เดิมเอาไปเปิดตาราง WEIGHT ตรง ๆ แล้วได้คำว่า undefined ห้อยท้ายสำนวน
 *  (เจ้าของเจอ 10 ก.ย. 2569 ในคดีของน้องแพรวา) */
const weightLabel = w => w < 0 ? 'บรรเทาโทษ' : (WEIGHT[w] || '');
function deedLine(d) {
  return `<span class="tag" style="background:${SINS[d.s].color}22;color:${SINS[d.s].color}">${esc(tx(SINS[d.s].name))}</span><span style="color:${sentenceColor(d.w).color}">${esc(tx(d.t) + (d.w < 0 ? ' · '+tx('บรรเทาโทษ') : ''))}</span>`;
}

/** สิ่งที่นิราอ่านได้ก่อนสอบสวน: ภาพลักษณ์ + บุญที่อ้างเท่านั้น
 *  ไม่ติดป้ายว่าบุญไหนจริง/ปลอม เพราะนั่นคือคำตอบของคดี */
function publicMeritLine(m, cls = 'deed') {
  const notCounted = meritNotCountedShown(m);   // FB3-EV9/MN2: a merit found to be made up keeps its line and gets "(ไม่นับ)" - never before it is found out
  return `<div class="${cls}${notCounted ? ' merit-not-counted' : ''}" style="color:${notCounted ? 'var(--muted-foreground)' : 'var(--success)'}">${lotusIcon()} ${esc(tx(m.t))}`
    + (m.note ? ` <i style="color:var(--warning)">— ${esc(tx(m.note))}</i>` : '')
    + (notCounted ? ` <b class="merit-count-mark">${esc(t('merit.notCounted'))}</b>` : '') + '</div>';
}
function publicDossier(s, cls = 'deed') {
  const faceLine = s.face ? `<div class="${cls}" style="color:var(--accent-foreground)">${esc(tx(s.face))}</div>` : '';
  const merits = meritsOnDossier(s).map(m => publicMeritLine(m, cls)).join('');
  const found = s.deeds.filter(d => d.known && d.visible !== false)
    .map(d => `<div class="${cls}">${deedLine(d)}</div>`).join('');
  return faceLine + (s.faceNote ? `<div class="${cls} face-note">${esc(tx(s.faceNote))}</div>` : '') + merits + found;
}

/** รูปหน้าเล็กในรายชื่อ — ไม่มีไฟล์โปรไฟล์ก็ถอยไปเป็นอีโมจิตัวเดิม */
function face(key, glyph) {
  return `<span class="g"><img src="${artUrl(key + '-profile') || artUrl(key)}" alt=""
    onerror="this.parentNode.textContent='${glyph}'"></span>`;
}

function drawTab() {
  const b = $('#tabbody');
  if (tab === 'queue') {
    const sentenced = g.sentences.filter(x => x.zone === g.zone);
    if (!g.queue.length && !g.held.length && !sentenced.length) { b.innerHTML = `<div class="empty">${esc(tx('คิวว่าง — โซนนี้สงบผิดปกติ'))}</div>`; return; }
    const cap = g.queueCap(), over = g.queue.length - cap;
    b.innerHTML = `<div style="font-size:var(--text-xs);margin-bottom:8px;color:${over > 0 ? 'var(--destructive)' : 'var(--muted-foreground)'}">
        ${esc(txf('คิว {count}/{cap} ดวง', {count:g.queue.length,cap}))}${over > 0 ? ` · <b>${esc(txf('ล้น {count} ดวง ระเบียบกำลังตก', {count:over}))}</b>`
          : esc(tx(' · เกินความจุแล้วระเบียบจะเริ่มตก'))}${g.has('tarang')
            ? esc(txf(' · 🔒 ตะราง {count}/{cap}', {count:g.held.length,cap:TARANG.hold})) : ''}</div>`;
    b.innerHTML += g.queue.map(s => `
      <div class="soul" data-soul="${s.id}">
        <div class="top"><b>${s.name ? esc(txName(s.name)) + ' · ' : ''}${esc(txName(s.who))}${s.back ? ` <span style="color:var(--destructive);font-size:var(--text-xs)">${esc(tx('↩️ ยังไม่สำนึก · กลับเข้าคิวก่อนเกิดใหม่'))}</span>` : ''}</b><span class="id ${s.waited > 40 ? 'wait' : ''}">#${String(s.id).padStart(3, '0')} · ${esc(txf('รอ {terms} วาระ', {terms:s.waited}))}</span></div>
        ${s.case ? publicDossier(s) : s.deeds.filter(d => d.known).map(d => `<div class="deed">${deedLine(d)}</div>`).join('')}
        ${s.case ? '' : meritsOnDossier(s).map(m => publicMeritLine(m)).join('')}
      </div>`).join('');
    // คนที่ถูกขังอยู่ — ไม่นับในคิว ไม่กัดระเบียบ แต่กินค่าข้าวทุกวาระ เบิกตัวขึ้นแท่นได้ตลอด
    if (g.held.length) {
      b.innerHTML += `<div class="sec">${esc(txf('🔒 อยู่ในตะราง — ค่าข้าว {cost} เบี้ยต่อวาระ', {cost:(TARANG.feed * g.held.length).toFixed(1)}))}</div>`
        + g.held.map(s => `
        <div class="soul" style="border-color:var(--input)">
          <div class="top"><b>${s.name ? esc(txName(s.name)) + ' · ' : ''}${esc(txName(s.who))}</b>
            <span class="id">#${String(s.id).padStart(3, '0')} · ${esc(txf('ขังมา {terms} วาระ', {terms:s.waited}))}</span></div>
          ${s.case ? publicDossier(s) : s.deeds.filter(d => d.known).map(d => `<div class="deed">${deedLine(d)}</div>`).join('')}
          <button class="sm" data-free="${s.id}" style="margin-top:6px">${esc(tx('🔓 เบิกตัวขึ้นแท่น'))}</button>
        </div>`).join('');
      b.querySelectorAll('[data-free]').forEach(x =>
        x.onclick = e => { e.stopPropagation(); g.release(+x.dataset.free); refresh(); });
    }
    if (sentenced.length) b.innerHTML += `<div class="sec">${esc(txf('🔒 หลังรับทัณฑ์ — {count} ดวง', {count:sentenced.length}))}</div>`
      + sentenced.map(x => `<div class="soul"><div class="top"><b>${esc(txName(x.soul.name || x.soul.who))}</b>
        <span class="id">#${String(x.soul.id).padStart(3, '0')}</span></div>
        <div class="deed">${esc(x.stage === 'prison'
          ? x.inspected ? (x.repentant ? tx('นิราตรวจแล้ว: เข็ดแล้ว · รอส่งไปประตูสวรรค์') : tx('นิราตรวจแล้ว: ยังไม่เข็ด · รอส่งกลับคิว'))
            : g.tick < (x.readyAt ?? x.until ?? 0) ? txf('อยู่ในตะราง · ตรวจได้อีก {terms} วาระ', {terms:Math.max(0, (x.readyAt ?? x.until) - g.tick)}) : tx('อยู่ในตะราง · รอนิราตรวจ')
          : x.checked ? txf('บุญตรวจแล้ว: กรรมคงเหลือ {karma} · รอส่ง{dest}', {karma:x.karmaLeft,dest:tx(x.karmaLeft > 0 ? 'ไปเกิดใหม่' : 'ขึ้นสวรรค์')}) : tx('อยู่ที่ประตูสวรรค์ · รอบุญตรวจ'))}</div></div>`).join('');
    b.querySelectorAll('[data-soul]').forEach(x =>
      x.onclick = () => {                       // เรียกคดีนี้ขึ้นมาที่แท่นก่อน
        const i = g.queue.findIndex(s => s.id === +x.dataset.soul);
        if (i > 0) g.queue.unshift(g.queue.splice(i, 1)[0]);
        pick = { st: null, cr: null, inten: null };
        refresh();
      });

  } else if (tab === 'crew') {
    const nextHireTab = recommendedHire(g);
    const canHire = CREW.filter(c => !g.crew.some(x => x.k === c.k)).sort((a, b) => hireRank(a.k) - hireRank(b.k));   // P1: ตามลำดับแนะนำจ้าง
    b.innerHTML = g.crew.map(c => `
      <div class="crew">
        <span class="pw-av">${face('crew-' + c.k, c.glyph)}${powerBadgeHtml(c.k, { zone: g.zone, actor: c })}</span>
        <span class="n"><b>${esc(txName(c.name))}</b>
          <div class="st">${tx('แรง')} ${c.raeng} · ${tx('ระเบียบ')} ${c.rabiab} · ${tx('ปัญญา')} ${c.panya} · ${tx('เมตตา')} ${c.metta}</div>
          <div class="st">${tx('กำลังใจ')} ${Math.round(c.morale)} · ${c.reader ? `<b style="color:var(--gold)">${tx('อ่านสำนวนให้ท่าน — ไม่รับเวรลงทัณฑ์')}</b>` : c.at ? esc(txf('ประจำ{station}',{station:tx(STATIONS.find(s => s.k === c.at)?.name ?? '')})) : tx('ว่าง — รอรับเวร')}${g.workingCrew?.has(c.k)
            ? (g.fed ? ` · <b style="color:var(--success)">${tx('🍙 อิ่ม ทำงานไว')}</b>` : ` · <b style="color:var(--destructive)">${tx('🍙 หิว ทำงานช้า')}</b>`) : ''}</div>
        </span>
      </div>`).join('')
      + `<div style="font-size:var(--text-xs);color:var(--muted-foreground);margin:12px 0 6px">
           ${tx('ยังจ้างได้ · เบี้ยกรรมของท่านตอนนี้')} ${Math.round(g.coin)}</div>`
      + (canHire.length ? canHire.map(c => `
      <div class="crew">
        <span class="pw-av">${face('crew-' + c.k, c.glyph)}${powerBadgeHtml(c.k, { zone: g.zone })}</span>
        <span class="n"><b>${esc(txName(crewName(c,g.zone)))}</b> <span class="st" style="display:inline">— ${esc(tx(c.duty))}</span>${hireRank(c.k) ? ` <span class="tag hire-rank">${esc(t('hire.rank', { n: hireRank(c.k) }))}${nextHireTab === c.k ? ` · ★ ${esc(t('hire.recommend'))}` : ''}</span>` : ''}
          <div class="st">${tx('แรง')} ${c.raeng} · ${tx('ระเบียบ')} ${c.rabiab} · ${tx('ปัญญา')} ${c.panya} · ${tx('เมตตา')} ${c.metta}</div>
          <div class="st">${esc(tx(c.line))}</div></span>
        <button class="sm" data-hire="${c.k}" ${g.coin < c.hire ? 'disabled' : ''}>${tx('จ้าง')} ${c.hire}</button>
      </div>`).join('') : `<div class="empty">${tx('จ้างครบทุกคนแล้ว')}</div>`)
      // ยักษ์ทวารบาลอยู่ในแท็บนี้ด้วย — เป็นคน ไม่ใช่สิ่งก่อสร้าง
      // (เดิมตัวจัดการปุ่มไปรออยู่แท็บก่อสร้าง แต่ไม่เคยมีใครวาดปุ่มให้ เลยจ้างไม่ได้เลย)
      + (!(g.guard || g.guardUnlocked()) ? '' : `<div style="font-size:var(--text-xs);color:var(--muted-foreground);margin:12px 0 6px">${tx('ยามประจำโซน')}</div>
      <div class="crew">
        <span class="pw-av">${face(GUARD.img, '🛡️')}${powerBadgeHtml('guard', { zone: g.zone })}</span>
        <span class="n"><b>${guardName(g.zone, getLang())}</b>${!g.guard ? ` <span class="tag hire-rank">${esc(t('hire.rank', { n: hireRank('guard') }))}${nextHireTab === 'guard' ? ` · ★ ${esc(t('hire.recommend'))}` : ''}</span>` : ''}
          <div class="st">${esc(tx(GUARD.desc))} · ${tx('ค่าแรง')} ${GUARD.pay}</div>
          <div class="st">${esc(tx(GUARD.line))}</div></span>
        ${g.guard ? `<button class="sm" disabled>${tx('จ้างแล้ว')}</button>`
                  : `<button class="sm" id="hireg" ${g.coin < GUARD.hire ? 'disabled' : ''}>${tx('จ้าง')} ${GUARD.hire}</button>`}
      </div>`);
    b.querySelectorAll('[data-hire]').forEach(el =>
      el.onclick = () => { g.hire(el.dataset.hire); refresh(); });
    const hg2 = b.querySelector('#hireg');
    if (hg2) hg2.onclick = () => { g.hireGuard(); refresh(); };

  } else {
    b.innerHTML = `
      <p>${tx('ซื้อเสบียงได้ที่พ่อค้า · หลังสร้างโรงอาหาร พ่อครัวและคนเสิร์ฟดูแลอาหารอัตโนมัติ')}</p>`
      + (g.stations.some(x => x.def.k === 'tea') ? `
      <div class="shop"><span class="g">${lotusIcon()}</span>
        <span class="n"><b>${tx('ดอกบัวบูชา')}</b><div>${tx('วางที่ศาลาน้ำชา — ลดกรรมของท่านเอง')} ${KARMA_RELIEF.lotusCut}
          (${tx('ตอนนี้กรรมท่าน')} ${g.karma.toFixed(1)})</div></span>
        <button class="sm" id="buylotus" ${g.karma <= 0 || g.coin < KARMA_RELIEF.lotusCost ? 'disabled' : ''}>${tx('บูชา')} ${KARMA_RELIEF.lotusCost}</button>
      </div>` : '')
      + `<div style="font-size:var(--text-xs);color:var(--muted-foreground);margin:12px 0 6px">
           ${tx('สถานีทัณฑ์')} — <b>${tx('สร้างแนวไหน สำนวนแนวนั้นถึงจะถูกส่งเข้าคิว')}</b><br>
           ${tx('ตอนนี้โซนนี้รับได้')}: ${g.activeTags().map(t => `<span class="tag" style="background:${SINS[t].color}22;color:${SINS[t].color}">${esc(tx(SINS[t].name))}</span>`).join(' ') || tx('ยังไม่มีเลย')}</div>`
      + [...STATIONS.filter(s => s.cost > 0)].sort((a, b) => BUILD_PLAN.findIndex(p => p.k === a.k) - BUILD_PLAN.findIndex(p => p.k === b.k)).map(s => {
        const built = g.stations.some(x => x.def.k === s.k);
        const builderBusy = !g.constructionBuilder(s);
        const lockedS = !built && g.buildLocked(s.k), recS = !built && g.recommendedBuild() === s.k;
        const open = s.tags.filter(t => !g.activeTags().includes(t)).map(t => tx(SINS[t].name));
        return `<div class="shop${lockedS ? ' build-locked' : ''}${recS ? ' build-recommended' : ''}" ${lockedS ? 'style="opacity:.62"' : ''}><span class="g">${s.glyph}</span>
          <span class="n"><b>${esc(tx(s.name))}</b>${recS ? ` <span class="tag" style="background:#d4a35533;color:var(--gold)">★ ${esc(t('unlock.recommend'))}</span>` : ''}${lockedS ? ` <span class="tag">🔒 ${esc(buildLockHint(s.k))}</span>` : ''}<div>${esc(stationCopy(s.desc))}</div>
            ${s.use ? `<div style="color:var(--gold)">${esc(stationCopy(s.use))}</div>` : ''}
            <div>${s.tags.length ? tx('ตรงกรรม') + ': ' + s.tags.map(t => tx(SINS[t].name)).join(' · ') : tx('ไม่ใช้ลงทัณฑ์')}</div>
            ${!built && open.length ? `<div style="color:var(--gold)">${esc(txf('สร้างแล้วจะเริ่มมีสำนวน "{sins}" ส่งเข้าคิว',{sins:open.join(' · ')}))}</div>` : ''}</span>
          <button class="sm" data-build="${s.k}" ${built || lockedS || g.coin < s.cost ? 'disabled' : ''}
            >${built ? tx('สร้างแล้ว') : lockedS ? '🔒 ' + esc(buildLockHint(s.k)) : tx(builderBusy ? 'เข้าคิวสร้าง' : 'สร้าง') + ' ' + s.cost}</button>
        </div>`;
      }).join('');
    const bl = $('#buylotus'); if (bl) bl.onclick = () => { g.buy('lotus'); refresh(); };
    b.querySelectorAll('[data-build]').forEach(el =>
      el.onclick = () => { g.build(el.dataset.build); refresh(); });
  }
}

// ---------- แผงข้อมูล (dashboard) ----------
// แทนที่แถบบันทึกเดิม — กดตัวละคร/วิญญาณบนฉากแล้วดูรายละเอียดตรงนี้
// บันทึกยังอยู่ ย้ายไปเป็นแท็บที่สองของแผงเดียวกัน
let side = 'info';                  // 'info' | 'log'
let sel = { kind: 'me', key: 0 };   // ตัวที่กำลังดูอยู่

/** ตั้งตัวที่กำลังดู แล้ววาดใหม่ทันที (สลับมาแท็บข้อมูลให้ด้วย) */
function select(s) { sel = s; side = 'info'; refresh(); }

const nameOfSt = k => STATIONS.find(d => d.k === k)?.name ?? '—';

/** หัวโปรไฟล์: รูป + ชื่อ + หน้าที่ + กำลังทำอะไรอยู่
 *  ลองรูปโปรไฟล์เต็มใบก่อน (img/<key>-profile.png) ไม่มีค่อยถอยไปใช้รูป standee เดิม
 *  → gen รูปโปรไฟล์ตัวไหนมาใหม่ ก็แค่วางไว้ img/raw/<key>-profile.jpeg แล้วรัน scripts/prep-art.py
 *    ไม่ต้องแตะโค้ดสักบรรทัด (7 ก.ย. 2569) */
function profile(imgKey, name, duty, now, badge = '') {
  // ไม่มีทั้งรูปโปรไฟล์และรูป standee ก็ซ่อนกรอบไปเลย อย่าปล่อยไอคอนรูปแตกไว้
  const std = artUrl(imgKey);
  const fallback = `this.onerror=function(){this.style.visibility='hidden'};`
                 + `this.src='${std}';this.classList.remove('full')`;
  const picture = `<img class="full" src="${artUrl(imgKey + '-profile') || std}" alt=""
         onerror="${fallback}" onload="if(!this.src.includes('-profile'))this.classList.remove('full')">`;
  return `<div class="prof">
    ${badge ? `<span class="pw-av">${picture}${badge}</span>` : picture}
    <div class="hd"><b>${esc(name)}</b>
      <div class="duty">${esc(duty)}</div>
      <div class="now">${now}</div></div></div>`;
}
const think = t => `<div class="think">${esc(t)}</div>`;
const kv = arr => `<div class="kv">${arr.map(x => `<span>${x}</span>`).join('')}</div>`;

/** ความคิดของยมบาท — เปลี่ยนตามสถานะจริง ไม่ใช่ประโยคตายตัว */
function meThought() {
  if (g.hp <= g.hpMax * 0.35) return '"บารมีเหลือเท่านี้ ถ้าหมดพ่อคงลงมาจัดการข้าเอง"';
  if (g.karma >= 45) return '"บัญชีของข้าหนาขึ้นทุกคดี... ทัณฑ์ที่เกินกรรมมันมาอยู่ที่ข้าจริง ๆ"';
  if (g.queue.length > g.queueCap()) return '"คิวล้นขนาดนี้ ระเบียบไม่มีทางขึ้น ต้องรีบปิดคดี"';
  if (g.mobs.length) return '"เปรตขึ้นมาอีกแล้ว ปล่อยไว้ระเบียบตกไปเรื่อย ๆ"';
  if (g.food < 12) return '"เสบียงใกล้หมด ยมทูตที่กำลังทำงานอยู่จะเริ่มช้าลง"';
  if (g.star5 >= 3) return '"ห้าดาวมาสามครั้งแล้ว ตัดสินให้ตรงกรรมต่อไป EXP ถึงเกณฑ์ก็เลื่อนขั้นเอง"';
  return '"พิพากษาให้ตรงกรรม ไม่ใช่ให้แรงที่สุด — พ่อพูดไว้แบบนั้น"';
}

/** เฉลยคดี: ความจริงทั้งหมด vs สิ่งที่เราสั่งไป
 *  17 ก.ย. 2569 — คุณเป้สั่ง: hidden/reveal เปิดได้แค่หลังสอบสวนหรือใช้พลังเท่านั้น
 *  ก่อนหน้านี้ฟังก์ชันนี้โชว์ soul.deeds/merits "ทั้งชุด" ไม่กรองเลย ไม่ว่า closed จะเป็นอะไร
 *  พอถูกเรียกตอนวิญญาณ "กำลังรับทัณฑ์" (stx ใน infoOf, closed=false) — คือแค่ลากไปส่งสถานี
 *  ยังไม่ทันสอบสวน/ใช้พลังสักครั้ง — เรื่องที่ซ่อนไว้กับบุญปลอมก็โชว์เต็มอยู่ดี ทั้งที่ข้อความ
 *  hint ก่อนหน้านั้นบอกผู้เล่นไว้เองว่า "เฉลยจะขึ้นตรงนี้หลังปิดคดีแล้ว" (ui.js บรรทัด ~489)
 *  ตอนนี้: ระหว่างรับทัณฑ์ (!closed) กรองเหลือเฉพาะที่ known/exposed จริงแล้วเท่านั้น
 *  ปิดคดีแล้ว (closed) ถึงโชว์เต็มชุด — ตรงกับ hint เดิมทุกตัวอักษร ไม่ได้แก้ข้อความอะไร */
function verdictCard(soul, r, stK, crewK, intensity, closed) {
  const st = STATIONS.find(d => d.k === stK);
  const shownDeeds = closed ? soul.deeds : soul.deeds.filter(d => d.known);
  // "ตรงชนิดกรรม" ต้องเทียบกับเรื่องที่เห็นแล้วเท่านั้นด้วย — ไม่งั้นสถานีจะขึ้น "ตรงชนิดกรรม"
  // เพราะเรื่องที่ซ่อนไว้ (ยังไม่สอบสวน) บังเอิญตรง ทั้งที่ผู้เล่นไม่เคยเห็นเรื่องนั้นเลย
  const hit = st && shownDeeds.some(d => st.tags.includes(d.s));
  const truth = shownDeeds.map(d =>
    `<div class="row-truth ${d.known ? '' : 'hid'}" style="color:${sentenceColor(d.w).color}">${esc(tx(SINS[d.s].name))} · ${esc(tx(d.t))} (${esc(txf('น้ำหนัก {weight}',{weight:d.w}))})${d.known ? '' : esc(tx(' ← เรื่องที่สำนวนไม่ได้เขียนไว้'))}</div>`).join('')
    || `<div class="row-truth">${esc(tx('สำนวนว่างเปล่า'))}</div>`;
  const shownMerits = closed ? soul.merits : soul.merits.filter(m => !m.fake || m.exposed);
  const merit = shownMerits.map(m =>
    `<div class="row-truth ${m.fake ? 'fake' : ''}" style="color:var(--success)">${lotusIcon()} ${esc(tx(m.t))}${esc(m.fake ? tx(' ← บุญปลอม เขากุขึ้นเอง') : txf(' (ลด {terms} วาระ)',{terms:m.v}))}${meritNotCountedShown(m, closed) ? ` <b class="merit-count-mark">${esc(t('merit.notCounted'))}</b>` : ''}</div>`).join('')
    || `<div class="row-truth">${esc(tx('ไม่มีบุญถ่วงเลย'))}</div>`;


  return `<div class="sec">${esc(!closed && getLang()==='en' ? 'Findings so far' : tx('ความจริงทั้งหมด (ตอนนี้เห็นได้แล้ว)'))}</div>${truth}
    <div class="sec">${esc(tx('บุญที่อ้าง'))}</div>${merit}
    <div class="sec">${esc(tx(closed ? 'ท่านตัดสินไปว่า' : 'ท่านสั่งไปว่า'))}</div>
    <div class="row-truth">${esc(tx('ส่ง'))}${getLang()==='en' ? ' ' : ''}<b>${esc(tx(st?.name ?? '—'))}</b> ${hit ? `<span style="color:var(--success)">${esc(tx('ตรงชนิดกรรม'))}</span>` : `<span style="color:var(--destructive)">${esc(tx('ไม่ตรงชนิดกรรม'))}</span>`}
${crewK ? `
      · ${esc(tx('ผู้คุม'))} ${esc(txName(g.crewOf(crewK)?.name ?? crewName(CREW.find(c => c.k === crewK), g.zone)))}` : ''}</div>
    <div class="row-truth">${esc(tx('ระดับวาระ'))} <b>${intensity} ${esc(tx(INTENSITY[intensity]))}</b> · ${esc(tx('ระยะเวลา'))} <b>${esc(tx(punishmentTimeLabel(intensity)))}</b></div>
    ${kv([esc(txf('ธรรม {score}',{score:r.tham})), esc(txf('รวม {score}',{score:r.score})),
          '★'.repeat(r.stars ?? 0) + '☆'.repeat(5 - (r.stars ?? 0))])}`;
}

function drawSide() {
  const en = getLang()==='en';
  $('#side-info').textContent = en ? 'Details' : 'ข้อมูล';
  $('#side-log').textContent = en ? 'Log' : 'บันทึก';
  const box = $('#side');
  $('#side-info').setAttribute('aria-selected', side === 'info' ? 'true' : 'false');
  $('#side-log').setAttribute('aria-selected', side === 'log' ? 'true' : 'false');

  if (side === 'log') {
    box.className = 'log';
    box.innerHTML = teamReportsHtml(g)+g.logs.map(l =>
      `<div class="${l.kind}"><span style="opacity:.45">[${String(l.t).padStart(3, '0')}]</span> ${iconize(esc(eventLogText(l.text)))}</div>`).join('');
    bindTeamReports(box,g,refresh);
    return;
  }
  box.className = 'sidebody';

  // แถวปุ่มเลือกตัว — กดบนฉากก็ได้ กดตรงนี้ก็ได้
  const chips = [`<button data-sel="me:0" ${sel.kind === 'me' ? 'aria-pressed="true"' : ''}>👑 ${en?'You':'ตัวท่าน'}</button>`]
    .concat(g.crew.map(c => `<button data-sel="crew:${c.k}" ${sel.kind === 'crew' && sel.key === c.k ? 'aria-pressed="true"' : ''}>${c.glyph} ${esc(txName(c.name))}</button>`))
    .concat(g.guard ? [`<button data-sel="guard:0" ${sel.kind === 'guard' ? 'aria-pressed="true"' : ''}>🛡️ ${esc(guardName(g.zone, getLang()))}</button>`] : [])
    .concat(g.mobs.map((m, i) => `<button data-sel="mob:${i}" ${sel.kind === 'mob' && sel.key === i ? 'aria-pressed="true"' : ''}>👹 ${tx('เปรต')}</button>`))
    .concat(g.closed.length ? [`<button data-sel="closed:0" ${sel.kind === 'closed' ? 'aria-pressed="true"' : ''}>${esc(tx('📁 คดีที่ปิดแล้ว'))}</button>`] : []);
  let html = `<div class="picker">${chips.join('')}</div>`;

  html += sideBody();
  html += teamReportsHtml(g);
  box.innerHTML = html;
  bindTeamReports(box,g,refresh);
  box.querySelectorAll('[data-sel]').forEach(el => el.onclick = () => {
    const [kind, key] = el.dataset.sel.split(':');
    select({ kind, key: /^\d+$/.test(key) ? +key : key });
  });
  const office = box.querySelector('#open-nira-office');
  if (office) office.onclick = openNiraOffice;
  bindHungerWidgets(box, () => refresh());
}

/** เนื้อของแผงข้อมูลตามตัวที่เลือก */
function sideBody() {
  const en = getLang()==='en';
  // ---- ตัวเรา ----
  if (sel.kind === 'me') {
    const powerGlyph = p => p.k === 'mirror' ? MAGIC_MIRROR_URL : p.glyph;
    const pw = POWERS.map(p => {
      const glyph = powerGlyph(p);
      const q = g.powerOf(p.k), ready = g.powerReady(p.k);
      const ammo = q.ammo + (p.k === 'mirror' ? g.inventory.mirror || 0 : 0);
      const hint = storyPowerHint(p);
      const state = g.powerLocked(p) ? (hint ? txf('ล็อก ({hint})',{hint:tx(hint)}) : txf('ล็อก (ขั้น {rank})',{rank:p.lv}))
                  : p.realtime ? (ready ? tx('พร้อม — ไม่ต้องใช้ item') : txf('รออีก {time}',{time:fmtCountdown(q.readyAt)}))
                  : ammo <= 0 ? (en?'Empty':'หมด') : q.cd > 0 ? txf('รอ {n} คดี',{n:q.cd}) : txf('พร้อม ×{n}',{n:ammo});
      return `<div class="row-truth">${glyph.startsWith('img/') ? `<img class="power-glyph" src="${glyph}" alt="">` : esc(glyph)} <b>${esc(tx(p.name))}</b> — ${esc(tx(p.desc))} <span style="color:var(--gold)">[${esc(state)}]</span></div>`;
    }).join('');
    // ข้อ L คุณเป้เจอ 25 ก.ย. 2569 (รูป 17) — แผงข้อมูลเดิมไม่บอกเลขขั้นตรง ๆ (มีแต่ชื่อขั้น) และไม่บอก
    // พลังโจมตีเลย ต่อให้เดาไม่ได้ว่าตัวเองแรงแค่ไหน — ดึงจาก BATTLE.atk ตรง ๆ (ค่าจริงที่ใช้ตอนฟาด
    // ไม่ใช่เลขคิดเอง) ไม่แตะระบบต่อสู้ตามข้อห้ามใบงาน แค่โชว์ค่าที่มีอยู่แล้ว
    // ตารางปลดล็อก: รวมพลัง (POWERS.lv) + เรียกยมทูตช่วยรบ (CREW_HELP_LV) + โซนที่เปิดตามขั้น
    // (ZONES.level) — ดึงจากข้อมูลจริงทั้งหมด ไม่พิมพ์เลขซ้ำด้วยมือ ที่ยังไม่ถึงขั้นแสดงล็อกพร้อมบอก
    // ขั้นที่ต้องใช้ตามที่คุณเป้ขอ
    const unlockRows = [
      ...POWERS.map(p => ({ lv: p.lv, glyph: powerGlyph(p), name: p.name, place: 'พลังไต่สวน/ต่อสู้' })),
      { lv: CREW_HELP_LV, glyph: '🤝', name: 'เรียกยมทูตช่วยในฉากต่อสู้', place: 'ฉากต่อสู้ทุกโซน' },
      ...ZONES.filter(z => z.k !== 'th').map(z => ({ lv: z.level, glyph: '🗺️', name: txf('ย้ายไป{name}',{name:tx(z.name)}), place: zoneSubtitle(z) })),
    ].sort((a, b) => a.lv - b.lv);
    const unlockTable = unlockRows.map(r => {
      const locked = g.level < r.lv;
      return `<div class="row-truth">${r.glyph.startsWith('img/') ? `<img class="power-glyph" src="${r.glyph}" alt="">` : esc(r.glyph)} <b>${esc(tx(r.name))}</b>${r.place ? ` — ${esc(tx(r.place))}` : ''}
        <span style="color:${locked ? 'var(--muted-foreground)' : 'var(--gold)'}">[${en ? (locked ? `Locked · Requires rank ${r.lv}` : `Unlocked · Rank ${r.lv}`) : locked ? `ล็อก · ต้องขั้น ${r.lv}` : `ปลดล็อกแล้ว · ขั้น ${r.lv}`}]</span></div>`;
    }).join('');
    return profile('hero-yama', tx('ยมบาท (ตัวท่าน)'), `${en?'Rank':'ขั้น'} ${g.level}/${LEVELS.length} · ${tx(LEVELS[g.level - 1].name)}`,
        en ? `Lord Yama’s son, sent to oversee Suvarnabhumi · Cases closed ${g.casesDone}` : `ลูกของพญายม ถูกส่งมาคุมโซนสุวรรณภูมิ · ปิดคดีแล้ว ${g.casesDone} เรื่อง`)
      + think(tx(meThought()))
      + kv([`❤️ ${en?'HP':'บารมี'} ${Math.round(g.hp)}/${g.hpMax}`, `☠️ ${en?'Karma':'กรรม'} ${g.karma.toFixed(1)}`,
            `⚔️ ${en?'Attack':'พลังโจมตี'} ${BATTLE.atk[0]}-${BATTLE.atk[1]}`,
            `⭐ ${en?'Five stars':'ห้าดาว'} ${g.star5}`, `📁 ${en?'Average':'เฉลี่ย'} ${g.casesDone ? Math.round(g.scoreSum / g.casesDone) : 0}`,
            `💰 ${Math.round(g.coin)}`, `🍙 ${en?'Rations':'เสบียง'} ${Math.round(g.food)}`, `🔹 ${t('battle.mp')} ${Math.round(g.mp)}/${g.mpMax}`, `✨ EXP ${g.exp}/${LEVELS[g.level]?.exp || 'MAX'}`])
      + `<div class="sec">${en?'Duty':'หน้าที่'}</div>
         <div class="row-truth">${en?'Make the sentence <b>fit the deed</b>. Choose the right punishment and intensity.':'พิพากษาให้ <b>ตรงกรรม</b> — ตรงชนิดบาป และหนักพอดี ไม่ใช่หนักที่สุด'}</div>
         <div class="sec">${en?'Abilities':'ความสามารถ'}</div>${pw}
         <div class="sec">${en?'Unlock ranks':'ปลดล็อกที่ขั้นไหน'}</div>${unlockTable}
         <div class="hintline">${en?'Select a character or soul on the map for details.':'กดตัวละครหรือวิญญาณบนฉากเพื่อดูข้อมูลของเขา'}</div>`;
  }

  // ---- ยมทูต ----
  if (sel.kind === 'crew') {
    const c = g.crewOf(sel.key);
    if (!c) return `<div class="empty">${tx('ยมทูตคนนี้ไม่ได้อยู่ในสังกัดแล้ว')}</div>`;
    const st = c.at ? g.stations.find(s => s.def.k === c.at) : null;
    const now = st && st.slots.length
      ? getLang()==='en'
        ? `Supervising <b>${st.slots.map(sl=>esc(txName(sl.soul.who))).join(' · ')}</b> at ${esc(tx(st.def.name))} · ${st.slots.length}/${g.stCap(st)} souls · First soul’s progress ${Math.round(100 * st.slots[0].progress / st.slots[0].need)}%`
        : `กำลังคุม <b>${st.slots.map(sl => esc(sl.soul.who)).join(' · ')}</b> ที่${esc(st.def.name)}
         · ${st.slots.length}/${g.stCap(st)} ดวง
         · คืบหน้าดวงแรก ${Math.round(100 * st.slots[0].progress / st.slots[0].need)}%`
      : c.reader ? (getLang()==='en'?`Reading files at the bench · Souls in queue: ${g.queue.length}`:`ยืนอ่านสำนวนอยู่ข้างแท่นพิพากษา — คิวตอนนี้ ${g.queue.length} ดวง`)
      : c.at ? (getLang()==='en'?`At ${esc(tx(nameOfSt(c.at)))} awaiting the next case`:`ประจำ${esc(nameOfSt(c.at))} รอสำนวนถัดไป`) : (getLang()==='en'?'Idle · Awaiting assignment':'ว่าง — รอรับเวร');
    const strong = [['แรง', c.raeng], ['ระเบียบ', c.reader ? g.allyStats(c).order : c.rabiab], ['ปัญญา', c.panya], ['เมตตา', c.metta]]
      .sort((a, b) => b[1] - a[1]);
    // ข้อ B ชุด 13 คุณเป้ 26 ก.ย. 2569 — โชว์ท่าสู้/ตัวเลขจริงตรงกับโต๊ะนิรา (ดึงจาก CREW_POWER ที่เดียวกัน)
    const battleLine = !c.reader
      ? `<div class="row-truth">⚔️ ${tx('ท่าสู้')}: <b>${crewAbility(c)}</b> · ${esc(t('power.cooldownLine',{n:BATTLE.crewCd}))}</div>` : `<div class="row-truth">${crewAbility(c)}</div>`;
    return profile('crew-' + c.k, txName(c.name), tx(c.duty), now, powerBadgeHtml(c.k, { zone: g.zone, actor: c }))
      + think(tx(c.say && Date.now() < c.sayUntil ? c.say : pickStable(c.says, c.k)))
      + kv([`${tx('แรง')} ${c.raeng}`, `${tx('ระเบียบ')} ${c.reader ? g.allyStats(c).order : c.rabiab}`, `${tx('ปัญญา')} ${c.panya}`, `${tx('เมตตา')} ${c.metta}`,
            `${tx('กำลังใจ')} ${Math.round(c.morale)}`,
            ...(g.workingCrew?.has(c.k) ? [g.fed ? tx('🍙 อิ่ม ทำงานไว') : tx('🍙 หิว ทำงานช้า')] : [])])
      + `<div class="sec">${tx('ถนัดอะไร')}</div>
         <div class="row-truth">${tx('เด่นที่')} <b>${tx(strong[0][0])} ${strong[0][1]}</b> · ${tx('อ่อนที่')} ${tx(strong[3][0])} ${strong[3][1]}</div>
         <div class="row-truth">${esc(tx(crewNote(c)))}</div>
         ${battleLine}
         ${!c.reader ? `<div class="sec">${esc(txf('คุยกับ{name}',{name:txName(c.name)}))}</div>${hungerWidget(c)}` : ''}
         ${c.morale < 40 ? `<div class="row-truth hid">${tx('กำลังใจต่ำ — ทำงานช้าลง ควรให้พักที่ศาลาน้ำชา')}</div>` : ''}
         ${c.k === 'nira' ? `<button class="gold" id="open-nira-office">${tx('📋 จ้างยมทูต · จัดทีม')}</button>` : ''}`;
  }

  // ---- ยักษ์ทวารบาล ----
  if (sel.kind === 'guard') {
    if (!g.guard) return `<div class="empty">${esc(txf('ยังไม่ได้จ้าง{name}',{name:guardName(g.zone,getLang())}))}</div>`;
    return profile(GUARD.img, guardName(g.zone, getLang()), guardTitle(g.zone, getLang()) || tx('ยามประจำโซน'),
        g.mobs.length ? esc(txf('กำลังไล่เปรต {n} ตน',{n:g.mobs.length})) : tx('ไม่มีเปรต — เฝ้าท่าเรือฝั่งขวาอยู่'), powerBadgeHtml('guard', {zone:g.zone,actor:g.guard}))
      + think(tx(GUARD.line))
      + kv([`${tx('ค่าแรง')} ${GUARD.pay}/${tx('งวด')}`])
      + `<div class="sec">${tx('หน้าที่')}</div><div class="row-truth">${esc(tx(GUARD.desc))}</div>`;
  }

  // ---- เปรต ----
  if (sel.kind === 'mob') {
    const m = g.mobs[sel.key];
    if (!m) return `<div class="empty">${tx('เปรตตนนั้นถูกปราบไปแล้ว')}</div>`;
    const kd = MOB.kinds[m.kind ?? 0] || { name: MOB.name, img: MOB.img, line: '"หิว... หิว..."' };
    return profile(kd.img, kd.nameKey ? t(kd.nameKey) : txName(kd.name), tx('วิญญาณที่หลุดออกมาก่อกวน'),
        getLang() === 'en' ? `Drains ${(MOB.drain).toFixed(2)} order per term while present`
          : `กัดระเบียบไป ${(MOB.drain).toFixed(2)} ต่อวาระ ตราบใดที่ยังอยู่`)
      + (kd.line ? think(tx(kd.line)) : '')
      + kv([`${en?'HP':'เลือด'} ${m.hp}/${MOB.hp}`, getLang() === 'en' ? `Defeat for +${MOB.bounty} coins` : `ปราบได้ +${MOB.bounty} เบี้ยกรรม`, en?'Order +3':'ระเบียบ +3'])
      + (en ? '<div class="sec">How to fight</div><div class="row-truth">Approach the spirit and press ⚔️ or Space, or click the spirit to fight.</div>' : `<div class="sec">ปราบยังไง</div>
         <div class="row-truth">เดินเข้าใกล้แล้วกดปุ่ม ⚔️ เหนือหัว กดเว้นวรรค หรือคลิกตัวมันเพื่อเข้าสู้</div>`);
  }

  // ---- วิญญาณ ----
  if (sel.kind === 'soul') {
    const walking = g.afterlifeWalks.find(w => w.soul.id === sel.key && w.zone === g.zone);
    if (walking) {
      const label = { prison:'กำลังไปตะราง', gate:'กำลังไปประตูสวรรค์',
        queue:'กำลังกลับคิว', exit:'กำลังออกจากประตูสวรรค์' }[walking.destination];
      const cl = g.closed.find(x => x.soul.id === walking.soul.id);
      if (cl) return `<div class="hintline">${esc(tx(label))}</div>` + closedCard(cl);
      return profile(soulKey(walking.soul.sp || 7), txName(walking.soul.who),
        txf('สำนวน #{id} · {state}', {id:String(walking.soul.id).padStart(3, '0'),state:tx(label)}),
        walking.soul.back ? esc(tx('กลับมาตัดสินใหม่หลังรับทัณฑ์')) : esc(tx('กำลังเดินบนฉาก')))
        + `<div class="sec">${esc(tx('สำนวนที่นิราอ่านได้'))}</div>${publicDossier(walking.soul, 'row-truth')}`;
    }
    const q = g.queue.find(s => s.id === sel.key);
    if (q) {                                        // ยังไม่ลงทัณฑ์ — เห็นแค่ที่เขาพูด
      const rec = q.case ? publicDossier(q, 'row-truth') : q.deeds.filter(d => d.known)
        .map(d => `<div class="row-truth">${esc(tx(SINS[d.s].name))} · ${esc(tx(d.t))} · ${esc(tx(weightLabel(d.w)))}</div>`).join('')
        || `<div class="row-truth">${esc(tx('สำนวนว่างเปล่า'))}</div>`;
      const said = soulTestimonyLog(q,formatAdmission).map(x => `<div class="row-truth ${SAID_STYLE[x.kind] || ''}">${esc(tx(x.text))}</div>`).join('')
        || `<div class="row-truth">${esc(tx('...เขาก้มหน้าไม่พูดอะไร'))}</div>`;
      return profile(soulKey(q.sp || 7), txName(q.who), txf('สำนวน #{id} · รอคิว {terms} วาระ', {id:String(q.id).padStart(3, '0'),terms:q.waited}),
          q.hard ? esc(tx('สำนวนหนาผิดปกติ — คดีนี้ถูกกับผิดปนกัน')) : esc(tx('รอขึ้นแท่นพิพากษา')))
        + `<div class="sec">${esc(tx('สำนวนที่นิราอ่านได้'))}</div>${rec}
           <div class="sec">${esc(tx('เขาพูดว่า'))}</div>${said}
           <div class="hintline">${esc(tx('ยังไม่ลงทัณฑ์ — ความจริงที่เหลือต้องใช้พลังขุดเอา'))}
             ${esc(tx('เฉลยจะขึ้นตรงนี้หลังปิดคดีแล้ว'))}</div>`;
    }
    let stx = null, slotx = null;
    for (const st0 of g.stations) {
      const sl = st0.slots.find(x => x.soul.id === sel.key);
      if (sl) { stx = st0; slotx = sl; break; }
    }
    if (stx) return profile(soulKey(slotx.soul.sp || 7), txName(slotx.soul.who),
        txf('สำนวน #{id} · กำลังรับทัณฑ์', {id:String(slotx.soul.id).padStart(3, '0')}),
        `${esc(tx(stx.def.name))} · ${esc(txf('คืบหน้า {percent}%',{percent:Math.round(100 * slotx.progress / slotx.need)}))}`)
      + verdictCard(slotx.soul, slotx.verdict || g.judge(stx, slotx), stx.def.k, stx.crewK, slotx.intensity, false);
    const cl = g.closed.find(x => x.soul.id === sel.key);
    if (cl) return closedCard(cl);
    return `<div class="empty">${esc(tx('ไม่พบวิญญาณดวงนี้แล้ว'))}</div>`;
  }

  // ---- รายการคดีที่ปิดแล้ว ----
  if (sel.kind === 'closed') {
    if (!g.closed.length) return `<div class="empty">${esc(tx('ยังไม่มีคดีที่ปิดครบวาระ'))}</div>`;
    return `<div class="sec" style="border:0;margin-top:0">${esc(tx('คดีที่ปิดแล้ว — กดเพื่อดูเฉลย'))}</div>`
      + g.closed.map(x => `<div class="soul" data-sel="soul:${x.soul.id}">
          <div class="top"><b>${esc(txName(x.soul.who))}</b>
            <span class="id">#${String(x.soul.id).padStart(3, '0')} · ${'★'.repeat(x.verdict.stars ?? 0)}${'☆'.repeat(5 - (x.verdict.stars ?? 0))}</span></div>
          <div class="deed">${esc(tx(nameOfSt(x.stK)))} · ${esc(txf('วาระ {level} · รวม {score} คะแนน',{level:x.intensity,score:x.verdict.score}))}</div>
        </div>`).join('');
  }
  return `<div class="empty">${tx('เลือกตัวละครหรือวิญญาณเพื่อดูข้อมูล')}</div>`;
}

function closedCard(cl) {
  const r = cl.verdict;
  return profile(soulKey(cl.soul.sp || 7), txName(cl.soul.who), txf('สำนวน #{id} · ปิดคดีแล้ว', {id:String(cl.soul.id).padStart(3, '0')}),
      esc(txf('ปิดที่วาระ {tick} · พญายมให้ {stars}', {tick:cl.tick,stars:'★'.repeat(r.stars ?? 0)+'☆'.repeat(5 - (r.stars ?? 0))})))
    + verdictCard(cl.soul, r, cl.stK, cl.crewK, cl.intensity, true);
}

/** ประโยคประจำตัว — เลือกแบบคงที่ต่อคน จะได้ไม่กระพริบเปลี่ยนทุกครั้งที่ refresh */
function pickStable(arr, key) {
  let h = 0; for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return arr[Math.abs(h) % arr.length];
}

/** ข้อสังเกตว่าคนนี้เหมาะกับงานแบบไหน — อ่านจากสเตตัสจริง */
function crewNote(c) {
  if (c.panya >= 8) return 'ปัญญาสูง — ไม่เปลี่ยนคะแนนคำตัดสิน กระจกวิเศษใช้ค่านี้จัดอันดับผู้คุมที่แนะนำ';
  if (c.metta >= 8) return 'เมตตาสูง — ไม่เปลี่ยนคะแนน และไม่ลดกรรมที่ตกจากการลงทัณฑ์เกิน';
  if (c.raeng >= 8) return 'แรงสูง — ทัณฑ์เสร็จเร็ว ไม่เปลี่ยนคะแนนคำตัดสิน';
  if (c.rabiab >= 8) return 'ระเบียบสูง — ไม่เปลี่ยนคะแนนคำตัดสิน กระจกวิเศษใช้ค่านี้จัดอันดับผู้คุมที่แนะนำ';
  return 'สเตตัสกลาง ๆ ใช้ได้ทั่วไป';
}

/** แถบหิว + ปุ่มป้อนข้าวปั้น (ข้อ D ชุด 13 คุณเป้ 26 ก.ย. 2569) — ใช้ร่วมกัน 3 จุดตามที่ขอ:
 *  โต๊ะนิรา (openNiraOffice) · หน้าต่างสถานีที่มียมทูตคุม (openStation) · คุยกับยมทูตบนแผนที่ (talkCrew)
 *  c = ออบเจ็กต์ยมทูตจริงใน g.crew (มี .hunger) ไม่ใช่ CREW def เฉย ๆ
 *  ปุ่มมี data-feed="<k>" ให้ผู้เรียกไป bind onclick เอง (แต่ละที่ paint()/refresh() ไม่เหมือนกัน) */
function guardRestWidget(c, showName = false) {
  if (!c) return '';
  const rest = c.teaRest, ready = g.stations.some(st => st.def.k === 'tea' && !st.build);
  const progress = rest?.phase === 'rest' ? Math.max(0, Math.min(100, 100*(Date.now()-rest.startedAt)/(rest.until-rest.startedAt))) : 0;
  return `<div class="hunger-line" data-guard-status="${esc(c.id)}">
    ${showName ? `<b class="rest-name">${esc(c.k === 'guard' ? guardName(g.zone, getLang()) : staffName(c.name || c.k))}</b>` : ''}<span class="bar hp"><i style="width:${Math.max(0,c.morale)}%"></i></span><small>HP ${Math.round(allyHp(g,c))}/${allyHpMax(g,c)}</small>
    ${rest ? `<small>${esc(t(rest.phase !== 'rest' ? 'g1.travel' : 'g1.resting'))}</small><span class="bar"><i style="width:${progress}%"></i></span><small>${rest.phase === 'rest' ? esc(t('g1.seconds', {n:Math.max(0,Math.ceil((rest.until-Date.now())/1000))})) : ''}</small>`
      : (() => {
        // L3: ปุ่มพักมีทุกคนที่ไม่ใช่ผู้อ่าน — จางพร้อมบอกเหตุผลเมื่อ HP เต็ม / ยังไม่มีศาลาน้ำชา / ล้มอยู่ / อยู่ในศึก
        const full = c.morale >= 100, why = full ? t('g1.full') : !ready ? t('g1.needTea') : g.battle ? t('g1.inBattle') : !actorStanding(c) ? t('g1.down') : '';
        const inTeam = c.k !== 'guard' && (g.party?.members || []).includes(c.k);
        return `<button class="sm" data-guard-rest="${esc(c.id)}" ${why ? 'disabled' : ''}>${esc(t('g1.rest'))}</button>${why ? `<small data-rest-why>${esc(why)}</small>` : inTeam ? `<small data-rest-team>${esc(t('g1.inTeam'))}</small>` : ''}`;
      })()}
    </div>`;
}
function hungerWidget(c) {
  const h = Math.round(c.hunger ?? 100);
  const empty = h <= 0;
  // โทนสี: หิวหมด (0) = แดง · ต่ำกว่า 40 = สีทองเตือน · เหลือมาก = เขียว
  const tone = empty ? 'karma' : h < 40 ? '' : 'hp';
  const canFeed = canFeedActor(g,c.id);
  return `<div class="hunger-line">
    <span class="bar ${tone}" title="${tx('หิว')} ${h}/100"><i style="width:${h}%"></i></span>
    <small>🍙 ${tx('หิว')} ${h}/100${empty ? (c.k === 'dam' && foremanStarving(g) ? ` — ${esc(t('foreman.hungry.note'))}` : ` — ${esc(txf('ทำงานช้าลงอีก {n}%',{n:Math.round((1 - BAL.hungerPenalty) * 100)}))}`) : ''}</small>
    <button data-feed="${esc(c.k)}" class="sm" ${canFeed ? '' : 'disabled'}
      title="${canFeed ? esc(txf('อาหารพร้อมให้ {n} ห่อ',{n:Math.floor(foodAvailable(g))})) : tx('ไม่มีอาหารพร้อมให้ — ดูปุ่มจัดทีมหรือโรงอาหาร')}">🍙 ${tx('ให้ข้าวปั้น')}</button>
  </div>`;
}
/** bind ปุ่ม data-feed ทั้งหมดในกล่อง — เรียกซ้ำได้ (ปุ่มถูกวาดใหม่ทุก paint()) */
function bindHungerWidgets(root, after) {
  root.querySelectorAll('[data-guard-rest]').forEach(b => b.onclick = () => { if (g.restGuard(b.dataset.guardRest)) after(); });
  root.querySelectorAll('[data-feed]').forEach(b => b.onclick = () => {
    if (g.feedCrew(b.dataset.feed)) { sfx('coin'); after(); }
  });
}

/** ป้ายบนหัวแท็บ — บอกว่ามีอะไรให้กดบ้าง ไม่ต้องเปิดดูเอง */
function drawTabHeads() {
  const en = getLang()==='en';
  const hire = CREW.filter(c => !g.crew.some(x => x.k === c.k)).length + (g.guard ? 0 : 1);
  const build = STATIONS.filter(s => s.cost > 0 && !g.stations.some(x => x.def.k === s.k) && !g.buildLocked(s.k)).length;   // P1: ที่ล็อกอยู่ไม่นับว่า 'สร้างได้'
  $('#tab-queue').textContent = (en ? `Soul queue${g.queue.length ? ` (${g.queue.length})` : ''}` : `คิววิญญาณ${g.queue.length ? ` (${g.queue.length})` : ''}`)
    + (g.held.length ? ` · 🔒${g.held.length}` : '');
  $('#tab-crew').textContent  = en ? 'Reapers'+(hire?` · For hire ${hire}`:'') : `ยมทูต${hire ? ` · จ้างได้ ${hire}` : ''}`;
  $('#tab-build').textContent = en ? 'Build'+(build?` · Available ${build}`:'') : `ก่อสร้าง${build ? ` · สร้างได้ ${build}` : ''}`;
  for (const el of document.querySelectorAll('.tabs [data-tab]'))
    el.setAttribute('aria-selected', el.dataset.tab === tab ? 'true' : 'false');
}

/** ตัวบุกของ event (eventKey) ไม่เข้าฉากสู้ธรรมดา — เปิดหน้าต่าง event ของมันแทน (เหมือนกดที่ตัวมันบนแผนที่) */
function openRaiderAlert(key) {
  const ev = (ZONE_EVENTS[g.zone] || []).find(e => e.k === key);
  if (key === 'prisonBreak') openPrisonAlert();
  else if (key === 'frontierBreach') openBreachAlert();
  else if (ev) openZoneEventAlert(ev);
}
function fightMob(n) {
  if (n.m.eventKey) { openRaiderAlert(n.m.eventKey); return; }
  g.startMobBattle(n.i); openBattle();
}

/** กดสู้เมื่ออยู่ในระยะปุ่ม หรือเดินเข้าไปให้ถึงระยะนั้น */
function tryFight() {
  if (g.over || g.battle || dlg.open || g.guardActive()) return;
  const n = g.nearestMob();
  if (n && n.d <= MOB.fabReach) { fightMob(n); return; }
  g.attack(); refresh();
}

/** ปุ่มปีศาจบนแผนที่มีทางเดียวคือเข้าฉากต่อสู้ */
let atkSig = '';
function drawAtk() {
  const btn = $('#atk'), fab = $('#fab-atk');
  const n = g.over || g.guardActive() ? null : g.nearestMob();
  const near = n && n.d <= MOB.fabReach;
  const sig = `${getLang()}/${g.mobs.length}/${g.over ? 1 : 0}/${g.guard ? 1 : 0}/${near ? 1 : 0}`;
  if (sig === atkSig) return;
  atkSig = sig;
  btn.hidden = !!g.over || g.guardActive() || !g.mobs.length;
  fab.hidden = btn.hidden;
  if (btn.hidden) return;
  const [label, color] = near
    ? [`${tx('⚔️ กดเพื่อเข้าสู้')} (${g.mobs.length})`, 'var(--destructive)']
    : [`${getLang()==='en'?'🏃 Approach the spirit':'🏃 เดินไปหาเปรต'} (${g.mobs.length})`, 'var(--muted-foreground)'];
  btn.textContent = label;
  btn.style.color = color;
  fab.textContent = tx(near ? '⚔️ กดเพื่อเข้าสู้' : '🏃 ไปหาเปรต');
  fab.classList.toggle('hot', !!near);
  fab.classList.remove('gold');
}

function refresh() { updateQuestTracker(performance.now(),true);drawRes(); drawHudAvatar(); drawTabHeads(); drawTab(); drawSide(); drawOverlay(); drawDeck(); drawAtk(); drawCoach(); if (!$('#hero-profile').hidden) drawHeroProfile(); syncAva(); syncTitle(); updatePlay(); if (typeof followZoneMusic === 'function') followZoneMusic(); }

function miniGoalText() {
  const goal = g.miniGoals[g.zone] || { truth:0, earned:false };
  return goal.earned
    ? t('coach.goalDone').replace('{boss}', txName(g.zoneDef().bossName))
    : t('coach.goalOpen').replace('{n}', goal.truth);
}

/** บรรทัดใต้ชื่อเกม — เดิมเขียน "นรกโซนสุวรรณภูมิ · ยมบาทฝึกหัด" ไว้ตายตัวใน index.html
 *  ย้ายโซนหรือเลื่อนขั้นแล้วมันยังบอกโซนแรกกับขั้นแรกอยู่ทั้งเกม (เจอตอนทดสอบข้อ 7) */
function syncTitle() {
  const el = $('#hdr-sub');
  if (!el) return;
  const want = getLang() === 'en' ? `${tx(g.zoneDef().name)} · ${tx(LEVELS[g.level - 1].name)}` : `นรก${g.zoneDef().name} · ${LEVELS[g.level - 1].name}`;
  if (el.textContent !== want) el.textContent = want;
}

/** รูปหน้าตัวเรามุมซ้ายบน — เปลี่ยนตามโซน (ใน index.html เขียนของโซน 1 ไว้ตายตัว)
 *  จำค่าที่ตั้งไว้เอง ไม่เทียบกับ src จริง ไม่งั้นพอ onerror สลับไปรูปสำรอง จะตั้งกลับวนไม่จบ */
function syncAva() {
  warmZone();
  const a = $('#ava');
  if (!a) return;
  const want = artUrl('hero-yama-profile') || artUrl('hero-yama');
  if ((a.dataset.want || 'img/hero-yama-profile.webp') === want) return;
  a.dataset.want = want;
  a.onerror = function () { this.onerror = () => this.remove(); this.src = artUrl('hero-yama'); };
  a.src = want;
}

document.querySelectorAll('.tabs [data-side]').forEach(el =>
  el.onclick = () => { side = el.dataset.side; drawSide(); });

document.querySelectorAll('.tabs [data-tab]').forEach(el =>
  el.onclick = () => { tab = el.dataset.tab; refresh(); });   // เดิมไม่มีตัวจัดการเลย กดแท็บไม่ติดทั้งเกม

$('#atk').onclick = tryFight;
$('#fab-atk').onclick = tryFight;
function goTrial() {
  if (!g.queue[0] || !g.caseReady(g.queue[0]) || g.over || g.battle) return;
  openTrial();
}

// ---------- โมดัล ----------
// FB2-14: if the close picture cannot load (a deploy in progress, a lost file) the button still shows a visible X
const CLOSE_IMG = `<img src="img/ui/icon-close.webp?v=dr1b1-icons" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'close-glyph',textContent:'\u2715'}))">`;
const dlg = $('#dlg');
// Keep the active scene and its listeners intact while the player is away.
const pauseDlg = document.createElement('dialog');
pauseDlg.id = 'pause-dlg';
pauseDlg.className = 'pause-modal';
document.body.append(pauseDlg);
pauseDlg.addEventListener('cancel', e => { e.preventDefault(); finishPause(); });
dlg.addEventListener('close', () => { setTimeout(() => { if (!dlg.open) g.onChange(); }, 0); });
// กล่องทั่วไปถูกสร้างจากหลายจุด; วางปุ่มปิดทองไว้ขวาบนทุกครั้งที่วาดใหม่
new MutationObserver(() => {
  if (!dlg.open || dlg.classList.contains('battle-staging') || dlg.classList.contains('yama-verdict') || dlg.classList.contains('defeat-recovery') || dlg.classList.contains('pause-modal') ||
      dlg.classList.contains('final-team-hint') || dlg.classList.contains('story-talk') || dlg.classList.contains('boat-song-stage') ||
      dlg.querySelector('.st-hud') || dlg.classList.contains('event-alert') || dlg.classList.contains('frontier-map-dialog') || dlg.querySelector(':scope > .modal-corner-close') ||
      dlg.querySelector('.settings-close,.trial-close,.bag-close,.personnel-close') ||
      (dlg.classList.contains('rpg') && dlg.querySelector('.combat-wheel'))) return;
  const close = document.createElement('button');
  close.className = 'modal-corner-close';
  close.setAttribute('aria-label', t('common.close'));
  close.innerHTML = CLOSE_IMG;
  close.onclick = () => dlg.close();
  dlg.append(close);
}).observe(dlg, {childList:true, subtree:false, attributes:true, attributeFilter:['open']});

// ตัวจับกลางสำหรับปุ่มปิดทุกปุ่มในทุกโมดัล — ผูกครั้งเดียวตอนโหลดหน้า
// เดิมแต่ละโมดัลผูก onclick ให้ปุ่มของตัวเองตอน render ซึ่งพลาดได้หลายทาง
// (render ใหม่แล้วผูกไม่ทัน · onclick ถูกทับ · ตัวล็อกภายในค้าง)
// เจ้าของเจอ 8 ก.ย. 2569: กด "ปิดห้องสอบสวน" แล้วป๊อปอัปไม่ยอมปิด
// event delegation แบบนี้ไม่มีทางหลุด เพราะไม่ได้ผูกกับปุ่มตัวไหนเลย
//   ⚠️ ฉากต่อสู้ไม่ได้รับผลกระทบ — ปุ่มในนั้นใช้ data-fin ไม่ใช่ data-close
//      และถึงปิดไป ตัวเฝ้าก็เปิดกลับให้อยู่ดีถ้าฉากยังไม่จบ
dlg.addEventListener('click', e => {
  if (e.target.closest('[data-close]') && dlg.open) dlg.close();
});
// ข้อ E.1/F.1 ชุด 15 — ไอคอนตั้งค่าจิ๋วในห้องสอบสวน/ฉากต่อสู้ เรียก openSettings() ตัวเดียวกับ HUD หลัก
// (ปิดกล่องตั้งค่าแล้วไม่ได้เด้งกลับเข้าห้องสอบสวนอัตโนมัติ — เหมือนกดปิดห้องสอบสวนตรงๆ เดิมทุกประการ
//  ส่วนฉากต่อสู้มีตัวเฝ้า battleUI ที่เปิดฉากกลับให้เองอยู่แล้วถ้าสู้ยังไม่จบ ดูคอมเมนต์บนสุดของไฟล์)
dlg.addEventListener('click', e => {
  if (e.target.closest('[data-arena-settings]')) openSettings();
});

function modal(html, onOpen, cls = '') {
  pauseForDlg();
  dlg.innerHTML = html;
  openDlg(cls);
  dlg.querySelectorAll('[data-close]').forEach(b => b.onclick = () => dlg.close());
  if (onOpen) onOpen(dlg);
}

const SAID_STYLE = { deny:'', claim:'', truth:'truth', confess:'confess', false:'false', hint:'' };
const SAID_ICON  = { deny:'🗣️', claim:lotusIcon(), truth:'', confess:'', false:'', hint:'↳' };

// ---------- ชั้นซ้อนบนฉาก + แถบบัญชาการ ----------
const ov = $('#ov'), deckBar = $('#deck');
let pick = { st: null, cr: null, inten: null }; // ต้องเลือกสถานที่ ผู้คุม และความแรงก่อนออกหมาย
let fx = null;                                  // คะแนน + เสียงพญายม (โชว์ชั่วคราว)

const CH_BASE = 82;                             // ความสูงตัวละครบนฉาก ต้องตรงกับ CREW_H ใน scene.js
const charH = () => CH_BASE * mapCharK();      // L1: ตัวละครในเมืองโซน 1 ย่อลง หมุดตามลงด้วย
const pctX = x => (x / SCENE.w * 100) + '%';
const pctY = y => (y / SCENE.h * 100) + '%';

/** หมุดเหนือหัวตัวละคร — ชี้เมาส์ถึงจะกางบับเบิล */
function mark(cls, x, y, pin, html, show = false) {
  const side = x < SCENE.w * 0.26 ? 'aL' : x > SCENE.w * 0.74 ? 'aR' : '';
  const d = document.createElement('div');
  d.className = `mark ${cls} ${side} ${show ? 'show' : ''}`;
  d.dataset.sx = x; d.dataset.sy = y;
  d.innerHTML = `<div class="pin">${pin}</div><div class="bub">${html}</div>`;
  // มือถือไม่มี hover — แตะหมุดเพื่อเปิด/ปิด และปิดอันอื่นที่ค้างอยู่
  d.querySelector('.pin').onclick = ev => {
    ev.stopPropagation();
    const on = d.classList.contains('show');
    ov.querySelectorAll('.mark.show').forEach(m => m.classList.remove('show'));
    if (!on) d.classList.add('show');
  };
  ov.appendChild(d);
  place(d);
  return d;
}

/** วางตำแหน่ง element ที่ผูกพิกัดฉากไว้ */
function place(d) {
  const sx = +d.dataset.sx, sy = +d.dataset.sy;
  d.style.left = pctX(sx); d.style.top = pctY(sy);
  d.style.visibility = '';
  if (d.classList.contains('repairfab')) clampInView(d);
}

/** 28A: ปุ่มลอยที่กึ่งกลางตัวเองผูกกับพิกัดฉาก (translate -50%) ต้องไม่ล้นขอบจอ — ปุ่มซ่อมสถานีริมซ้าย/ขวา
 *  เคยโดนตัดครึ่ง · เลื่อนจุดกึ่งกลางเข้ามาให้ทั้งปุ่มอยู่ในส่วนของ #ov ที่เห็นบนจอ (เว้น 8px) */
function clampInView(d) {
  // The camera already measured the overlay. Avoid forcing a full layout
  // per marker while panning. Re-measure the button when its label changes.
  const o = mapCam.overlayBox || ov.getBoundingClientRect();
  const sizeKey = d.__labelKey+'|'+innerWidth+'|'+innerHeight;
  if(d.__sizeKey!==sizeKey || !d.__width){
    d.__sizeKey=sizeKey;d.__width=d.offsetWidth;d.__height=d.offsetHeight;
  }
  const w = d.__width;
  if (!o.width || !w) return;
  const m = 8, lo = Math.max(o.left, 0) + m + w / 2, hi = Math.min(o.right, innerWidth) - m - w / 2;
  if (hi < lo) { d.style.left = ((lo + hi) / 2 - o.left) / o.width * 100 + '%'; return; }
  const cx = o.left + parseFloat(d.style.left) / 100 * o.width;
  const nx = Math.min(hi, Math.max(lo, cx));
  if (nx !== cx) d.style.left = (nx - o.left) / o.width * 100 + '%';
  // 29M: สถานีแถวบนสุด (โลกันตนรก) ทำให้ปุ่มลอยไปทับแถบทรัพยากรบน HUD — ดันลงมาให้พ้นแถบนั้น (บนจอ ~84px)
  // (คำนวณจากค่า top ที่ตั้งไว้ ไม่อ่านตำแหน่งจริง เพราะปุ่มมี transition ตำแหน่งอยู่)
  const topMin = 84;
  if (o.height) {
    // ปุ่มที่ยึดขอบล่าง (anchor-top) ขอบบนอยู่สูงกว่าจุดยึดเต็มความสูงปุ่ม + ช่องไฟ 6px
    const lift = d.classList.contains('anchor-top') ? d.__height + 6 : d.__height / 2;
    const edge = o.top + parseFloat(d.style.top) / 100 * o.height - lift;
    if (edge < topMin) d.style.top = parseFloat(d.style.top) + (topMin - edge) / o.height * 100 + '%';
  }
}

// ---------- P4 §4 · กดคุยตัวละครบนแผนที่ (บรรยากาศล้วน — ไม่ให้ทรัพยากร/เบาะแส ไม่หยุดเกม) ----------
const talkHelpers = { walkPosition: afterlifeWalkPosition, soulPosition: soulMapPosition };
let talkSess = null;        // { id, n, until } คุยค้างอยู่
let talkBox = null;         // TK1: กล่องคุยแบบรูปครึ่งตัว (src/talk-box.js) — แทนบับเบิลเหนือหัวเดิม
let pendingTalk = null;     // { id, at } แตะตัวละครไกล → เดินเข้าหา แล้วเปิดเองเมื่อถึง (D9) · ผู้เล่นเดินเอง/แตะที่อื่น = ยกเลิก
function closeTalk() {
  if (talkSess?.id === 'guard:0') stopWatsonScan(g.guard);
  talkBox?.destroy(); talkBox = null; talkSess = null; setMapChat(g);
}
function bindOwnerQuestButtons(root){root.querySelectorAll('[data-quest-owner]').forEach(button=>button.onclick=event=>{event.stopPropagation();closeTalk();openOwnerQuests(button.dataset.questOwner);});}
/** TK1: ไม่มีรูปครึ่งตัว → ถอยไปรูปโปรไฟล์เดิม (ยามา = hero-yama-profile ตามชุด · ทีม/ยักษ์ = crew-<k>-profile) */
const talkProfile = key => key === 'yama' ? artUrl('hero-yama-profile') : artUrl(`crew-${key}-profile`);
const trialSoulImage = soul => artUrl(soulKey(soul.sp || 7)) || DEDICATED_SPIRIT_ART.spirit7;
// FB8-T2: the spirit a side quest is about, as it looks at the desk - so its own words in the quest talk have a face.
const questSoul = id => { const c = ALL_CASES.find(x => x.quest === id); return c ? trialSoulImage(applySoulPortrait({ case:c.k, sex:c.sex }, c.zone || 'th')) : ''; };
function showTalkLine() {
  const tg = talkSess && findTalkTarget(g, talkSess.id, talkHelpers);
  const line = tg && pickTalk(g, tg, { heroName: HERO_NAME, heroTitle: HERO_TITLE });
  if (!line) return closeTalk();
  const { n, more } = advanceSession(talkSess, TALK_MAX_LINES);
  if (n === 1 && tg.kind === 'guard' && g.zone === 'cyberhell') startWatsonScan(g.guard);
  const owner=tg.kind==='crew'?tg.key:tg.kind==='guard'?'guard':null;
  const questAction=owner?questOwnerButtonHtml(g,owner):'';
  const opts = { profile: talkProfile }, npcKey = talkPortraitKey(tg);
  const soul = tg.kind === 'soul' && (tg.walk?.soul || g.queue.find(s => s.id === tg.key));
  if (!talkBox) talkBox = createTalkBox({ onTap: advanceTalk });
  talkBox.show({
    who: line.who || (tg.kind === 'guard' ? guardName(g.zone, getLang()) : ''), text: line.text, speaker: line.speaker === 'hero' ? 'hero' : 'npc',
    hero: talkPortrait('yama', battleHeroStyle(), line.heroMood || 'normal', opts),
    npc: soul ? soulTalkPortrait(trialSoulImage(soul)) : talkPortrait(npcKey, g.zone, line.mood || 'normal', opts),
    nextLabel: t(more ? 'talk.next' : 'talk.close'), actionsHtml: questAction,
  });
  bindOwnerQuestButtons(talkBox.actionsEl);
}
/** แตะ / E / Enter / Space: กำลังพิมพ์ → แสดงครบก่อน · แตะอีกที → บทถัดไป (บทสุดท้าย → ปิด) */
function advanceTalk() {
  if (!talkSess) return;
  if (talkBox?.typing) { talkBox.finish(); talkSess.until = Date.now() + TALK_BOX_MS; return; }
  if (talkSess.n < TALK_MAX_LINES) showTalkLine(); else closeTalk();
}
function openTalk(id) { pendingTalk = null; closeTalk(); talkSess = newTalkSession(id); setMapChat(g, id); showTalkLine(); }
/** แตะ/กดคุย: ใกล้ (≤ INTERACTION_REACH) เปิดทันที · ไกล เดินเข้าหาแล้วเปิดเองเมื่อถึง
 *  @param {boolean} fromButton ปุ่ม 💬/E อยู่ในระยะคุยแล้วเสมอ */
function talkTo(id, fromButton = false) {
  const tg = findTalkTarget(g, id, talkHelpers);
  if (!tg) return false;
  if (fromButton || talkDistance(g, tg) <= INTERACTION_REACH) { openTalk(id); return true; }
  if (g.walkTo(tg.x, tg.y)) pendingTalk = { id, at: Date.now() };
  return true;
}
function updateTalk() {
  const now = Date.now();
  if (pendingTalk) {
    const tg = findTalkTarget(g, pendingTalk.id, talkHelpers);
    if (!tg || now - pendingTalk.at > 15000 || dlg.open || g.over || g.battle) pendingTalk = null;
    else {
      const d = talkDistance(g, tg), moving = g.player.tx != null || !!g.player.path?.length;
      if (d <= 80 || (!moving && d <= 140)) openTalk(pendingTalk.id);
      else if (!moving && now - pendingTalk.at > 800) pendingTalk = null;
    }
  }
  if (!talkSess) return;
  const tg = findTalkTarget(g, talkSess.id, talkHelpers);
  if (talkShouldClose({ found: !!tg, now, until: talkSess.until, distance: tg ? talkDistance(g, tg) : Infinity, dismiss: TALK_DISMISS, dlgOpen: dlg.open, over: g.over, battle: g.battle })) closeTalk();
}
/** บรรทัดทักบนหัวโต๊ะนิรา / ร้านพ่อค้า (ชุดบทของ Rae) — เลือกครั้งเดียวตอนเปิดกล่อง ไม่เปลี่ยนตามการวาดซ้ำ */
function greetLine(target, extra) {
  const line = pickTalk(g, target, { heroName: HERO_NAME, heroTitle: HERO_TITLE, ...extra });
  return line ? `<p class="talk-greet"><b>${esc(txName(line.who))}</b> “${esc(getLang()==='en'?merchantGreeting(line.text):line.text)}”</p>` : '';
}

/** หมุดที่ผูกกับตัวละครที่เดินได้ — อัปเดตพิกัดทุกเฟรม ไม่ต้องรอ refresh */
function followMarks() {
  for (const d of ov.children) {
    if (d.dataset.followSoul) {                   // FB3-MP2: the speech pin of the soul in front follows that soul (pier -> stairs -> queue place)
      const sp = soulMapPosition(g, g.queue.find(q => String(q.id) === d.dataset.followSoul));
      if (sp) { d.dataset.sx = sp[0]; d.dataset.sy = sp[1] - charH() * .63; place(d); }
      else d.style.visibility = 'hidden';
      continue;
    }
    if (!d.dataset.follow) continue;
    const c = g.crewOf(d.dataset.follow);
    if (!c || c.x == null) continue;
    d.dataset.sx = c.x + Number(d.dataset.followDx || 0);
    d.dataset.sy = d.dataset.followDy != null ? c.y + Number(d.dataset.followDy) : c.y - charH() - 8;
    place(d);
  }
}

function drawOverlay() {
  // ปุ่มสู้เหนือหัวผีต้องรอดจากการล้างชั้นซ้อน — ทดสอบ 12 ก.ย. 2569 เจอว่าถ้าปล่อยให้
  // ถูกล้างแล้วสร้างใหม่ทุกรอบ refresh (ราว 0.7 วินาทีครั้ง) ผู้เล่นที่กดคาบเกี่ยวจังหวะนั้น
  // จะ "กดแล้วไม่ติด" เพราะปุ่มที่รับ mousedown ถูกถอดออกไปก่อน mouseup
  const keepFab = ov.querySelector('.mobfab');
  const keepBossFab = ov.querySelector('.bossfab:not(.lupinfab)');
  const keepFrontierFab = ov.querySelector('.frontierfab');
  const keepRepairFabs = [...ov.querySelectorAll('.repairfab')];
  const keepPrisonFab = ov.querySelector('.prisonfab');
  const keepBreachFab = ov.querySelector('.breachfab');
  const keepDevaFab = ov.querySelector('.devafab');
  const keepZoneEventFabs = [...ov.querySelectorAll('.zone-eventfab')];
  ov.innerHTML = '';
  if (keepFab) ov.appendChild(keepFab);
  if (keepBossFab) ov.appendChild(keepBossFab);
  if (keepFrontierFab) ov.appendChild(keepFrontierFab);
  for (const f of keepRepairFabs) ov.appendChild(f);
  if (keepPrisonFab) ov.appendChild(keepPrisonFab);
  if (keepBreachFab) ov.appendChild(keepBreachFab);
  if (keepDevaFab) ov.appendChild(keepDevaFab);
  for (const f of keepZoneEventFabs) ov.appendChild(f);
  if (g.over) return;
  const questPins=new Map();
  for(const p of questMarkers(g)){const group=questPins.get(p.npc)||[];group.push(p);questPins.set(p.npc,group);}
  for(const group of questPins.values()){
    const p=group[0],pin=mark('quest',p.x,p.y-85,'📜',`<b>${esc(txName(p.name))}</b><p>${group.map(q=>esc(tx(q.title))).join(' · ')}</p><button data-quest-open>${tx('คุย · ภารกิจ')}</button>`);
    if(p.npc&&g.crewOf(p.npc))Object.assign(pin.dataset,{follow:p.npc,followDy:String((p.y-85)-g.crewOf(p.npc).y)});   // FB3-MP2: the quest pin over a walking reaper follows him
    pin.querySelector('button').onclick=()=>{const q=QUESTS.find(q=>q.id===p.id);if(!questNear(g,q)){g.walkTo(p.x,p.y);return;}if(group.length===1)openQuests(p.id,{owner:p.npc});else openOwnerQuests(p.npc);};
  }
  const s = g.caseReady(g.queue[0]) ? g.queue[0] : null;

  if (fx && !fx.quiet) {     // P3: praise/rebuke verdicts show their stars and score inside the head's scene instead
    const col = fx.score >= 78 ? 'var(--success)' : fx.score >= 50 ? 'var(--gold)' : 'var(--destructive)';
    const d = document.createElement('div');
    d.className = 'score';
    d.dataset.sx = SPOTS.bench.x; d.dataset.sy = SPOTS.bench.y - 104;
    const st = '★'.repeat(fx.stars) + '☆'.repeat(5 - fx.stars);
    d.innerHTML = `<span style="color:${col};font-size:2rem;letter-spacing:2px">${st}</span>` +
      `<small style="color:${col}">${getLang()==='en' ? `${fx.score} points · Justice ${fx.tham}` : `${fx.score} คะแนน · ธรรม ${fx.tham}`}</small>`;
    ov.appendChild(d); place(d);
    const feedback=mark('boss speech-side', SPOTS.throne.x, SPOTS.throne.y - charH() - 8, '👑',
      `<span class="who">${esc(getLang()==='en' ? HEAD_NAME_EN[g.zone] : authorityOf(g.zone).title)}</span>${esc(verdictText(fx.line))}<button type="button" class="verdict-dismiss" data-dismiss-verdict>${getLang()==='en' ? 'Dismiss' : 'รับทราบ · ข้ามข้อความ'}</button>`, true);
    feedback.querySelector('[data-dismiss-verdict]').onclick=()=>showVerdict.dismiss?.();
  }
  const nira = g.crewOf('nira');
  const post = nira?.at ? STATIONS.find(d => d.k === nira.at) : null;
  const nx = nira?.x ?? (post ? post.x : (nira ? nira.hx : 660));
  const ny = nira?.y ?? (post ? post.y : (nira ? nira.hy : 400));
  if (!s) return;

  const rec = s.case ? publicDossier(s, 'line') : s.deeds.filter(d => d.known)
    .map(d => `<div class="line">${deedLine(d)}</div>`).join('')
    || `<div class="line">${esc(tx('สำนวนว่างเปล่า ดิฉันเองก็ยังไม่รู้ว่าเขาทำอะไรมา'))}</div>`;
  // หมุดของนิราต้องตามตัวจริงไปด้วย — เธอเดินเตร็ดเตร่ และย้ายที่ถ้าไปรับเวรที่สถานี
  if (!g.niraRest) {
  const nm = mark('case speech-side', nx, ny - charH() - 8, '📜',
    `<span class="who">${esc(txf('{name} · สำนวน #{id}',{name:txName('นิรา'),id:String(s.id).padStart(3, '0')}))}</span>${esc(tx('ผู้ตายเป็น'))}<b>${esc(txName(s.name || s.who))}</b>${rec}`);
  if (nira) nm.dataset.follow = 'nira';        // เธอเดินเตร็ดเตร่ หมุดต้องตามหัวไปทุกเฟรม

  }
  const said = soulTestimonyLog(s,formatAdmission).slice(-6).map(x =>
    `<div class="line ${SAID_STYLE[x.kind] || ''}">${SAID_ICON[x.kind] || ''} ${esc(tx(x.text))}</div>`).join('')
    || `<div class="line">${esc(tx('...เขาก้มหน้าไม่พูดอะไร'))}</div>`;
  const hasNew = s.said.some(x => x.kind === 'truth' || x.kind === 'confess' || x.kind === 'false');
  const soulAt = soulMapPosition(g, s);   // FB3-MP2: over the soul's real place, not always the first place of the queue
  if (!soulAt) return;
  const soulPin = mark('soul speech-side', soulAt[0], soulAt[1] - charH() * .63, hasNew ? '❗' : '💬',
    `<span class="who">${esc(txName(s.who))}</span>${said}`);
  soulPin.dataset.followSoul = String(s.id);
}

/** อัปเดตทางเข้าศาลตามคิววิญญาณทุกเฟรม */
function updateTrialBtn() {
  const awaiting=!!g.queue[0]&&!g.caseReady(g.queue[0]);
  const s = g.caseReady(g.queue[0]) ? g.queue[0] : null;
  const b = deckBar.querySelector('#d-trial');
  if (b) {
    b.disabled = !s || !!g.over || !!g.battle;
    b.className = !b.disabled ? 'gold' : '';
    b.textContent = !b.disabled ? t('hud.trialBegins') : t('hud.trialRecess');
  }
  // ทางเข้าหลักอยู่ล่างกลาง; เก็บปุ่มลอยเก่าที่อาจค้างจากการวาดก่อนหน้า
  const f = ov.querySelector('.trialfab');
  if (f) f.remove();
  const trial = $('#hud-trial');
  if (trial) {
    trial.disabled = !s || !!g.over || !!g.battle;
    trial.textContent = t(trial.disabled ? 'hud.trialRecess' : 'hud.trialBegins');
    trial.title = trial.disabled ? t(awaiting?'trial.soulArriving':'hud.noCourt') : t('hud.trialBegins');
    trial.setAttribute('aria-label', trial.disabled ? `${trial.textContent} — ${trial.title}` : trial.title);
  }
}

/** ปุ่มสู้ลอยเหนือหัวผี (ข้อ 3 ของเจ้าของ 11 ก.ย. 2569)
 *  เดินเข้าไปในระยะ MOB.fabReach ของผีตนไหน ปุ่มโผล่เหนือหัวตนนั้น
 *  กดแล้วเข้าฉากต่อสู้กับ "ตนนั้น" ทันที ไม่ต้องขยับเข้าไปให้ประชิดอีก
 *  สร้างใหม่ทุกครั้งที่หาย เพราะ drawOverlay() ล้าง #ov ทิ้งทุกรอบ refresh
 *  ตำแหน่งอัปเดตทุกเฟรม — ผีเดินตลอดเวลา ปุ่มต้องติดหัวมันไปด้วย */
function updateMobFab() {
  const gone = () => { const e = ov.querySelector('.mobfab'); if (e) e.remove(); };
  if (g.over || g.battle || dlg.open || g.guardActive() || !g.mobs.length) return gone();
  const n = g.nearestMob();
  if (!n || n.d > MOB.fabReach) return gone();
  // Scripted raiders still need their story / preparation dialog.
  if (started && !n.m.eventKey && !n.m.dungeonToken && !g.paused && !g.pendingRecovery &&
      !g.pendingReward && !g.mapTravel && !storyPlaying && !bossJusticeActive(g) && !westRescuePending(g)) {
    gone();
    fightMob(n);
    return;
  }
  let f = ov.querySelector('.mobfab');
  if (!f) {
    f = document.createElement('button');
    f.className = 'mobfab';
    f.textContent = tx('⚔️ กดเพื่อเข้าสู้');
    f.onclick = ev => {
      ev.stopPropagation();
      if (g.over || g.battle || dlg.open || g.guardActive()) return;
      const m = g.nearestMob();
      if (!m || m.d > MOB.fabReach) return;
      fightMob(m);
    };
    ov.appendChild(f);
  }
  f.dataset.sx = n.m.x; f.dataset.sy = n.m.y - mapMobVisual(n.m).h * CHAR_SCALE_MAP - 8;
  place(f);
}

/** T8b/6 (Rae D 9.1): the strange worker beside the canteen - a yellow talk button over his head while Yama stands near him (the quest of HOME-67; saved in g.lupin) */
function updateLupinFab() {
  const gone = () => { const e = ov.querySelector('.lupinfab'); if (e) e.remove(); };
  const w = g.lupinWorkerOn?.() ? g.lupinWorkerPoint() : null;
  if (!w || g.over || g.battle || dlg.open || Math.hypot(g.player.x - w.x, g.player.y - w.y) > 170) return gone();
  let f = ov.querySelector('.lupinfab');
  if (!f) { f = document.createElement('button'); f.className = 'bossfab lupinfab'; f.onclick = ev => { ev.stopPropagation(); if (!dlg.open) openLupinWorker(); }; ov.appendChild(f); }
  f.textContent = getLang() === 'en' ? '💬 Talk to the strange worker' : '💬 คุยกับคนงานแปลกหน้า';
  f.dataset.sx = w.x; f.dataset.sy = w.y - 92 * 1.12 * CHAR_SCALE_MAP - 12;
  place(f);
}
/** the worker's talk + the two choices; "You are not a worker here" -> z4-lupin-catch (once) -> the fight (HOME-67 helps); the other choice: he laughs and stays (the quest is not closed) */
function openLupinWorker() {
  const en = getLang() === 'en', worker = 'img/z4-events/char-worker-lupin.webp', title = en ? 'The Strange Worker' : 'คนงานแปลกหน้า';
  const acts = [
    () => { dlg.close(); lupinCatch(); },
    () => { dlg.close(); setTimeout(() => talkWindow(en ? LUPIN_LET_GO.en : LUPIN_LET_GO.th, { title, soul:worker,
      actions:[{ label:t('common.close'), gold:true, attr:'data-close', act:() => dlg.close() }] }), 0); },
  ];
  talkWindow(Z4L_TALK.lines.map(l => (en ? l.en : l.th)), { title, soul:worker,
    actions:Z4L_TALK.choices.map((c, i) => ({ label:en ? c.en : c.th, gold:true, attr:`data-lupin-choice="${i}"`, act:acts[i] })) });
}
function lupinCatch() {
  const go = () => { if (g.startLupinFight()) { zoneEventTried.add(`cyberhell:${Z4L.eventKey}`); openBattle(afterBreachBattle); } };
  if (!g.storySeen[Z4L.catchStory] && storyOf(Z4L.catchStory)) { openDlg('intro-comic-dialog'); renderStoryComic(dlg, storyOf(Z4L.catchStory), () => { g.storySeen[Z4L.catchStory] = true; g.save(); go(); }); } else go();
}
/** บอสที่แพ้แล้วเฝ้าสะพาน ไม่กลับมาเองตามวาระ — เดินเข้าไปใกล้จึงเลือกท้าสู้ได้ */
function updateBossFab() {
  const gone = () => { const e = ov.querySelector('.bossfab:not(.lupinfab)'); if (e) e.remove(); };
  const pier = g.bossPierCanTalk() && !bossPierRetired(g);
  if (g.zone==='th'&&g.bossCleared.th || g.over || g.battle || dlg.open || (!g.bossCanChallenge() && !pier)) return gone();
  let f = ov.querySelector('.bossfab:not(.lupinfab)');
  if (!f) {
    f = document.createElement('button');
    f.className = 'bossfab';
    f.onclick = ev => {
      ev.stopPropagation();
      if (dlg.open) return;
      if (g.bossPierCanTalk()) return openBossPier();
      if (g.bossCanChallenge()) openBossAlert();
    };
    ov.appendChild(f);
  }
  const bossName = txName(g.zoneDef().bossName);
  f.textContent = getLang()==='en'
    ? (pier ? `💬 Talk to ${g.home67Talk?.() ? 'HOME-67' : bossName}` : `⚔️ Challenge ${bossName}`)
    : pier ? `💬 คุยกับ${g.home67Talk?.() ? 'HOME-67' : g.zoneDef().bossName}` : `⚔️ ท้าสู้${g.zoneDef().bossName}`;   // T7b-2/5: HOME-67 stands where Severin stood
  // N1: ขอบล่างปุ่ม (translate -100%) ชิดเหนือหัวบอส — ตำแหน่งเดียวกับที่ป้ายดำเดิมเคยอยู่ (ความสูงบอส = 92*1.12 เท่าของยมบาท ดู scene.js)
  f.dataset.sx = SPOTS.bossPier.x;
  f.dataset.sy = SPOTS.bossPier.y - 92 * 1.12 * CHAR_SCALE_MAP - 12;
  place(f);
}

/** ประตูชายแดนเปิดได้เมื่อเดินมาถึงเท่านั้น เหมือนสถานที่อื่นในฉาก */
let borderGateLatched=false;
let walkOpens=0;   // how many times the gate court walk has been opened - a pending "go back to the court" stands down once it has
/** FB13-EV4: the released border lord is seen off at his gate - after the windows that follow, the gate court opens with Yama in it (never the dais). */
function takeGateReturn() {
  const zone = g.bossJustice.gateReturn;
  if (zone === g.zone && (!started || g.over || g.battle || g.mapTravel || g.assetsLoading || g.sceneLoading)) return false;
  delete g.bossJustice.gateReturn; g.save();
  if (zone !== g.zone) return false;
  borderGateLatched = true; breachPrepOffered = true;
  if (!battlePlace) void showBattlePlace({ gate:true });
  const seen = walkOpens;
  const wait = () => {
    if (g.over || g.zone !== zone || g.battle || g.pendingRecovery || walkOpens !== seen) return;
    if (g.pendingZone || g.assetsLoading || g.pendingLevel || g.pendingReward || rewardOpen || dlg.open || storyPlaying || g.storyQueue.length || g.notices.length) { setTimeout(wait, 250); return; }
    openFrontierWalk();
  };
  setTimeout(wait, 300);
  return true;
}
function updateFrontierFab() {
  if (g.bossJustice?.gateReturn && takeGateReturn()) return;
  const gone = () => { const e = ov.querySelector('.frontierfab'); if (e) e.remove(); };
  const near = Math.hypot(g.player.x - FRONTIER.x, g.player.y - FRONTIER.y) <= FRONTIER.reach;
  gone();
  if(!near){borderGateLatched=false;return;}
  if(!started||g.over||g.battle||dlg.open||borderGateLatched)return;
  borderGateLatched=true;
  openBorder();
}

/** POINTERS (owner 14 Nov): "เมื่อมีปีศาจบุกเข้ามา เราไม่รู้ว่าอยู่ตำแหน่งไหนบนแผนที่ อยากให้เพิ่มลูกศรบอกตำแหน่ง"
 *  ศัตรูนอกจอ = ป้ายลูกศรชิดขอบจอ (ไอคอนศัตรู + ระยะคร่าว ๆ · ตัวที่อยู่ใกล้กันรวมเป็นป้ายเดียว ×N · หลบ HUD) ชี้ตรงไปที่ตัว · กดแล้วกล้องเลื่อนไปดูตัวนั้น
 *  ศัตรูในจอ = ตัวชี้เด้งอยู่เหนือหัว (ไม่รับคลิก — ไม่บังการคลิกพื้นเพื่อเดิน) · ปราบแล้ว/เหตุการณ์จบ = หายในเฟรมถัดไป (รายการสร้างใหม่จากสถานะเกมทุกเฟรม)
 *  คำนวณทั้งหมดอยู่ที่ src/enemy-pointers.js · ที่นี่มีแต่การวาด DOM บน #enemy-pointers (ชั้นเดียวกับจอ ไม่ซูมตามกล้อง) */
const epLayer = document.getElementById('enemy-pointers');
const epEls = new Map();            // id → { el, kind:'arrow'|'head', x, y, a, text, count }
let epGeoAt = -Infinity, epBlockers = [], epSafe = { t:0, r:0, b:0, l:0 };
const EP_AVOID = '.hud-res,.hud-top-right,.hud-bottom-left,.map-controls,#team-hud,#town-map-panel,#quest-tracker,#town-action,#bell,.notice-bell,.bell-btn';
function epGeometry(now) {
  if (now - epGeoAt < 500) return;
  epGeoAt = now;
  const L = epLayer.getBoundingClientRect(), cs = getComputedStyle(epLayer);
  epSafe = { t:parseFloat(cs.paddingTop) || 0, r:parseFloat(cs.paddingRight) || 0, b:parseFloat(cs.paddingBottom) || 0, l:parseFloat(cs.paddingLeft) || 0 };
  epBlockers = [];
  for (const el of document.querySelectorAll(EP_AVOID)) {
    if (el.hidden || epLayer.contains(el)) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    epBlockers.push([r.left - L.left - 4, r.top - L.top - 4, r.right - L.left + 4, r.bottom - L.top + 4]);
  }
}
function epIconUrl(icon) {
  if (icon?.event) return zoneEventMarkerArt(icon.event);
  return icon?.art ? artUrl(icon.art, 'png', icon.zone) : null;
}
function epMake(item, arrow) {
  const el = document.createElement(arrow ? 'button' : 'div');
  el.dataset.ep = item.id;
  if (arrow) {
    el.type = 'button'; el.className = 'ep-arrow';
    el.innerHTML = '<span class="ep-dir"><i></i></span><span class="ep-face"><img alt="" draggable="false"><em class="ep-glyph">👹</em></span><b class="ep-dist"></b><u class="ep-count" hidden></u>';
    const im = el.querySelector('img');
    im.onerror = () => { im.remove(); };
    el.onclick = ev => {
      ev.stopPropagation();
      const tg = epEls.get(el.dataset.ep)?.target;
      if (!tg) return;
      mapCam.peek = { x:tg.x, y:tg.y - (tg.h || POINTER.charH) * CHAR_SCALE_MAP / 2, until:performance.now() + POINTER.peekMs };
    };
  } else {
    el.className = 'ep-head'; el.innerHTML = '<i></i>';
  }
  epLayer.appendChild(el);
  return el;
}
function updateEnemyPointers(now) {
  if (!epLayer) return;
  const view = mapCam.viewport;
  const active = started && !g.over && !g.battle && !g.mapTravel && !dlg.open && !storyPlaying && heroProfile.hidden && view?.sx;
  const targets = active ? enemyPointerTargets(g) : [];
  if (!targets.length) {
    if (epEls.size) { for (const e of epEls.values()) e.el.remove(); epEls.clear(); }
    epLayer.hidden = true;
    return;
  }
  epLayer.hidden = false;
  epGeometry(now);
  const { heads, arrows } = layoutPointers(targets, view, { player:g.player, charScale:CHAR_SCALE_MAP, safe:epSafe, blockers:epBlockers });
  // the map canvas already bounces its own red arrow over the frontier gate while the breach march is on (scene.js) - one marker there, not two
  if (g.breachMarch?.()) for (let i = heads.length; i--;) if (heads[i].kind === 'frontier') heads.splice(i, 1);
  const seen = new Set();
  for (const it of [...arrows.map(a => ({ ...a, arrow:true })), ...heads.map(h => ({ ...h, arrow:false }))]) {
    const key = `${it.arrow ? 'a' : 'h'}:${it.id}`;
    seen.add(key);
    let e = epEls.get(key);
    if (!e) {
      e = { el:epMake(it, it.arrow), x:NaN, y:NaN, a:NaN, text:'', count:0, url:undefined };
      epEls.set(key, e);
      e.el.dataset.ep = key;
    }
    e.target = it.target;
    if (!(Math.abs(e.x - it.x) <= .4 && Math.abs(e.y - it.y) <= .4)) {
      e.x = it.x; e.y = it.y;
      e.el.style.transform = `translate3d(${it.x.toFixed(1)}px,${it.y.toFixed(1)}px,0)`;
    }
    if (!it.arrow) continue;
    if (!(Math.abs(e.a - it.angle) <= .01)) { e.a = it.angle; e.el.querySelector('.ep-dir').style.transform = `rotate(${it.angle.toFixed(3)}rad)`; }
    const text = t('pointer.dist', { n:roughDistance(it.dist) });
    if (text !== e.text) { e.text = text; e.el.querySelector('.ep-dist').textContent = text; e.el.setAttribute('aria-label', `${t('pointer.look')} · ${text}`); }
    if (e.count !== it.count) {
      e.count = it.count;
      const c = e.el.querySelector('.ep-count'); c.hidden = it.count < 2; c.textContent = `×${it.count}`;
    }
    const url = epIconUrl(it.target.icon);
    if (url !== e.url) {
      e.url = url;
      const im = e.el.querySelector('img');
      if (im) { im.hidden = !url; if (url) im.src = url; }
    }
    e.el.classList.toggle('boss', !!it.target.boss);
  }
  for (const [key, e] of epEls) if (!seen.has(key)) { e.el.remove(); epEls.delete(key); }
}

/** เรียกช่างที่ว่างจากแผนที่ได้เมื่ออาคารพัง
 *  P4: ปุ่มคุยตัวละคร (kind 'talk') มีสิทธิ์ต่ำสุด — โผล่เมื่อไม่มี interaction อื่นในระยะ และไม่ได้ยืนที่จุดสร้าง/ประตูชายแดน */
function baseMapInteraction() {
  if (g.over || g.battle || dlg.open) return null;
  const point=g.harbourPoint();
  const bell=g.harbourBellAvailable() ? HARBOUR_BELLS[g.zone] : null;
  return nearestInteraction(g.player,[...mapInteractions(g, MERCHANT),
    // N1 (คุณเป้ 16 ต.ค. ภาพ 7 ลูกศรชี้ไปที่เท้ายมบาทปลายท่า): ปุ่มกึ่งกลางอยู่ที่ปลายท่าใต้เท้า (หน้าหินหัวท่า) ไม่ลอยกลางน้ำ
    // และไม่ทับป้ายบอสที่อยู่เหนือท่า (ท่าอยู่ห่างบอสแค่ ~100 หน่วย — วางเหนือหัวแล้วปุ่มสองอันซ้อนกันบนจอแคบ)
    {id:'harbour',kind:'harbour',x:point.x,y:point.y,bx:point.x,by:point.y+26,label:bell ? t('harbour.ring') : t('harbour.title')},
    ...(bell ? [{id:'harbour-bell',kind:'harbour',x:bell.x,y:bell.y,bx:bell.x,by:bell.y+26,label:t('harbour.ring')}] : [])]);
}
function talkInteraction() {
  if (g.over || g.battle || dlg.open || !started || talkSess) return null;   // กล่องคุยเปิดอยู่ → ซ่อนปุ่ม 💬 (E/Enter/Space = บทถัดไป · Esc = ปิด)
  if (nearBuild(g, g.player.x, g.player.y) || Math.hypot(g.player.x-FRONTIER.x,g.player.y-FRONTIER.y) <= 105) return null;
  return nearestInteraction(g.player, talkInteractions(talkTargets(g, talkHelpers), charH()), TALK_REACH);
}
function currentMapInteraction() { return baseMapInteraction() || talkInteraction(); }


function activateMapInteraction(now) {
      if (now.kind === 'repair') {
        if (g.repairStation(now.key)) { sfx('crack'); refresh(); }
      } else if (now.kind === 'harbour') openHarbour();
      else if (now.kind === 'talk') talkTo(now.key, true);
      else if (now.kind === 'nira') openNiraOffice();
      else if (now.kind === 'foreman') openForeman();
      else if (now.kind === 'merchant') openMerchant();
      else if (now.kind === 'challenge') openChallenge();
      else if (now.kind === 'zoneEvent') openZoneEventAlert(ZONE_EVENTS[g.zone].find(ev => ev.k === now.key));
      else if (now.kind === 'devaEncounter') openDevaEncounter(now.key);
      else if (now.kind === 'finalEncounter') openFinalEncounter(now.key);
      else if (now.kind === 'finalRest') openStation('tea', true);
      else openStation(now.key);
}

/** FB13-BD1: the short message shown instead of going into a burning building */
function showFireNotice() {
  const stage = document.querySelector('.stage');
  if (!stage) return;
  stage.querySelector('.fire-notice')?.remove();
  const note = document.createElement('div');
  note.className = 'fire-notice';
  note.setAttribute('role', 'status');
  note.textContent = t('station.onFire');
  stage.appendChild(note);
  g.log(t('station.onFire'), 'bad');
  setTimeout(() => note.remove(), 2600);
}

const townPanel = document.getElementById('town-map-panel');
const townMapCanvas = document.getElementById('town-minimap');
const townActionButton = document.getElementById('town-action');
let townHudAt = 0;
function currentTownAction() {
  if (g.bellCall) return null;
  if (!started || dlg.open || !heroProfile.hidden) return null;
  const act = townNearbyAction(g, baseMapInteraction(), nearBuild(g,g.player.x,g.player.y));
  if (act) return act;
  const talk = isTownZone(g.zone) ? talkInteraction() : null;
  return talk ? { kind:'interaction', target:talk } : null;
}
function activateTownAction() {
  if (talkSess) return advanceTalk();
  const action=currentTownAction();
  if (!action) return;
  if (action.kind === 'build') openBuild(action.target);
  else if (action.kind === 'frontier') openBorder();
  else activateMapInteraction(action.target);
}
townActionButton.onclick = activateTownAction;
let trackedQuestId='',questTrackerSignature='',questTrackerAt=-Infinity;
function updateQuestTracker(now=performance.now(),force=false){
 if(!force&&now-questTrackerAt<150)return;questTrackerAt=now;
 const tracker=$('#quest-tracker');if(!tracker)return;
 const html=questTrackerHtml(g,trackedQuestId),show=started&&!g.over&&!g.battle&&!g.mapTravel&&!!html;
 tracker.hidden=!show;if(!show)return;
 if(html!==questTrackerSignature){questTrackerSignature=html;tracker.innerHTML=html;tracker.querySelector('[data-tracker-entry]').onclick=event=>openQuests(event.currentTarget.dataset.trackerEntry);tracker.querySelector('[data-tracker-journal]').onclick=()=>openHelp('quests');}
 const panel=$('#town-map-panel'),top=panel.offsetTop+panel.offsetHeight+8;
 const stage=document.querySelector('.stage'),compact=top+165>stage.clientHeight;
 tracker.classList.toggle('is-compact',compact);tracker.style.top=(compact?88:top)+'px';tracker.style.right=compact?'auto':getComputedStyle(panel).right;tracker.style.left=compact?'10px':'auto';tracker.style.width=Math.min(panel.offsetWidth,stage.clientWidth-20)+'px';
}
let townActionLabel = null;
function updateTownHud(now) {
  const show=started && isTownZone(g.zone) && !g.over && !g.battle;
  if (townPanel.hidden === show) townPanel.hidden = !show;
  updateQuestTracker(now);
  const title=tx(townTitle(g.zone, g.zoneDef().name));
  const summary=townPanel.querySelector('summary');
  if (summary.textContent!==title) summary.textContent=title;
  const action=show ? currentTownAction() : null;
  const hideAction = !action || action.kind==='interaction' && action.target.kind==='harbour';
  if (townActionButton.hidden !== hideAction) townActionButton.hidden = hideAction;
  if (!hideAction) {
    const label=action.kind==='build' ? (g.buildLocked(action.target.k) ? `🔒 ${tx(action.target.name)}` : `${g.recommendedBuild()===action.target.k ? '★ ' : ''}${t('town.build')} · ${tx(action.target.name)}`)
      : action.kind==='frontier' ? t('town.frontier')
      : [action.target.label,STATIONS.find(s=>s.k===action.target.key)?.name].filter(Boolean).map(tx).join(' · ');
    if (label !== townActionLabel) {
      townActionLabel = label;
      townActionButton.innerHTML=`<kbd>E</kbd>${esc(label)}`;
    }
  }
  if (!show || !townPanel.open || now-townHudAt<100) return;
  townHudAt=now;
  const c=townMapCanvas.getContext('2d'), w=townMapCanvas.width,h=townMapCanvas.height;
  c.clearRect(0,0,w,h);
  c.fillStyle='#271923';c.fillRect(0,0,w,h);
  c.save();c.scale(w/SCENE.w,h/SCENE.h);c.globalAlpha=.65;drawTownTerrain(c,key=>img(key));c.restore();
  for(const site of townSites(g)) {
    c.fillStyle=site.state==='built'?'#e9c789':site.state==='building'?'#ee9260':'#9b8d80';
    c.fillRect(site.x/SCENE.w*w-2,site.y/SCENE.h*h-2,4,4);
  }
  // Canvas covers the stage; invert the shared viewport projection for the world frame.
  const view=mapCam.viewport;
  if(view?.sx&&view?.sy) {
    const clamp=n=>Math.max(0,Math.min(1,n));
    const x=clamp(-view.tx/view.sx/SCENE.w),y=clamp(-view.ty/view.sy/SCENE.h);
    const right=clamp((view.width-view.tx)/view.sx/SCENE.w),bottom=clamp((view.height-view.ty)/view.sy/SCENE.h);
    c.strokeStyle='#f3d4a788';c.lineWidth=1;c.strokeRect(x*w,y*h,(right-x)*w,(bottom-y)*h);
  }
  c.fillStyle='#fff4d2';c.beginPath();c.arc(g.player.x/SCENE.w*w,g.player.y/SCENE.h*h,3,0,Math.PI*2);c.fill();
}

/** NPC actions stay on the actual head; nearby building actions stay at the building centre. */
function updateRepairFabs() {
  const active=started&&!g.over&&!g.battle&&!dlg.open;
  const near=active && !g.bellCall ? currentMapInteraction() : null;
  const targets=active?mapInteractions(g,MERCHANT).filter(t=>t.kind==='nira'||t.kind==='merchant'||t.kind==='foreman'):[];
  if(near&&!targets.some(t=>t.id===near.id))targets.push(near);
  for(const f of ov.querySelectorAll('.repairfab'))if(!targets.some(t=>t.id===f.dataset.target))f.remove();
  for(const target of targets){
    let f=[...ov.querySelectorAll('.repairfab')].find(e=>e.dataset.target===target.id);
    if(!f){
      f=document.createElement('button');f.className='repairfab';f.dataset.target=target.id;
      f.onclick=ev=>{
        ev.stopPropagation();
        const now=mapInteractions(g,MERCHANT).find(t=>t.id===f.dataset.target)||currentMapInteraction();
        if(!now)return;
        if(Math.hypot(g.player.x-now.x,g.player.y-now.y)>(now.reach||INTERACTION_REACH)){g.walkTo(now.x,now.y);return;}
        activateMapInteraction(now);
      };
      ov.appendChild(f);
    }
    // LOAD-01b: this runs every frame — rewriting the label and re-clamping read layout each time (forced reflow).
    // Only touch the DOM when the label or the on-screen position inputs actually changed.
    const label=tx(target.label), labelKey=`${target.kind}|${label}`;
    if(f.__labelKey!==labelKey){
      f.__labelKey=labelKey;
      if(target.kind==='talk')f.innerHTML=`<img class="talk-ico" src="img/ui/icon-talk.webp?v=dr1b1-icons" alt="" width="20" height="20">${esc(label)}`;else f.textContent=label;
    }
    const disabled=target.kind==='repair'&&!g.canRepair(target.key);
    if(f.disabled!==disabled)f.disabled=disabled;
    const v=mapCam.viewport;
    const placeKey=`${labelKey}|${target.bx}|${target.by}|${target.anchor}|${v?.tx}|${v?.ty}|${v?.sx}|${v?.sy}|${v?.width}|${v?.height}|${innerWidth}|${innerHeight}`;
    if(f.__placeKey!==placeKey){
      f.__placeKey=placeKey;
      f.dataset.sx=target.bx;f.dataset.sy=target.by;f.classList.toggle('anchor-top', target.anchor === 'top');
      if(v?.sx&&v?.sy){const x=target.bx*v.sx+v.tx,y=target.by*v.sy+v.ty;f.hidden=x<0||x>v.width||y<0||y>v.height;}
      if(!f.hidden)place(f);
    }
  }
}

// ackOnly = ปุ่มหลักแค่ "รับทราบ" (ปิดหน้าต่าง) อยู่แล้ว → ไม่ต้องมีปุ่ม "ปิด" ซ้ำอีกอัน
function openEventAlert(key, title, description, art, action, start, raider = false, ackOnly = false) {
  const reopen = () => {
    if (key === 'prisonBreak') openPrisonAlert();
    else if (key === 'frontierBreach') openBreachAlert();
    else if (key === 'devaTest') openDevaAlert();
    else if (key === 'zoneBoss') openBossAlert();
    else {
      const ev = (ZONE_EVENTS[g.zone] || []).find(e => e.k === key);
      if (ev) openZoneEventAlert(ev);
    }
  };
  const prep = prepCardHtml;
  const merchantOpen = g.zoneCaptivesFree() && g.merchantAvailable();   // พ่อค้าโซน 4 ยังถูกขังจนกว่าจะช่วย (cyberRescue)
  modal(`${eventAlertMainHtml(title, description, art,
    `${ackOnly ? '' : `<button data-close>${esc(t('common.close'))}</button>`}
      <button class="gold event-alert-go" data-event-go${ackOnly ? ' data-close' : ''}>${esc(action)}</button>`)}
    <div class="event-alert-prep"><p>${esc(t('event.prep.title'))}</p><div class="event-alert-cards">
      ${prep('merchant', t('event.prep.merchant'), merchantOpen ? t('event.prep.merchantLine') : t('event.prep.merchantLocked'), 'img/merchant-profile.webp', !merchantOpen)}
      ${prep('nira', t('event.prep.nira'), t('event.prep.niraLine'), artUrl('crew-nira-profile'))}
      ${prepItemsHtml('bag')}
    </div></div>`, d => {
    d.querySelector('[data-event-go]').onclick = start;
    // เปิดกล่องร้าน/ห้องนิราแทนหน้าต่างนี้ แล้วกลับมาที่หน้าต่างนี้ตอนปิดกล่องนั้น
    // ระวัง: openDlg ปิดกล่องเก่าแล้ว showModal ทันที — 'close' ของกล่องเก่ายิงทีหลังแบบ async ขณะ dlg.open เป็น true
    // ถ้าถือว่านั่นคือ "ผู้เล่นปิดแล้ว" จะเด้งกลับหน้าต่างนี้ทับร้านทันที (เจอตอนรีวิวชุด 27) — จึงรอ close ที่ dlg.open เป็น false จริง
    const visit = open => {
      open();
      const gen = dlgGen;
      const h = () => {
        if (dlg.open) return;
        dlg.removeEventListener('close', h);
        if (gen === dlgGen) setTimeout(reopen, 0);
      };
      dlg.addEventListener('close', h);
    };
    d.querySelector('[data-event-prep="merchant"]')?.addEventListener('click', () => visit(openMerchant));
    d.querySelector('[data-event-prep="nira"]')?.addEventListener('click', () => visit(openTeamManage));
    bindPrepItems(d, 'bag', reopen);
  }, 'event-alert');
  onDlgClose(() => {
    if (key === 'zoneBoss') {
      g.bossGuarding[g.zone] = true; g.bossPending = false; g.save();
    } else if (g.zoneEventStatus(key) === 'pending') g.dismissEventAlert(key, raider);
  });
}

/** ชุด 30B ข้อ 1 — ชิ้นส่วนหน้าตา "หน้าต่างเตรียมตัวก่อนเข้าไปสู้" ใช้ร่วมกันสองที่:
 *  แจ้งเตือนอีเวนต์ (openEventAlert) และหน้าเตรียมศึกในฉากต่อสู้ (openBattle) — แก้หน้าตาที่นี่ที่เดียว */
const prepCardHtml = (which, label, line, image, disabled = false) => `<button class="event-prep-card" data-event-prep="${which}" ${disabled ? 'disabled' : ''}>
    <img src="${esc(image)}" alt=""><span class="event-prep-speech">${esc(line)}</span><b>${esc(label)}</b></button>`;
/** I2-C — แสดงไอเท็มกระเป๋าแบบเดียวกันทั้งแจ้งเตือนและเตรียมศึก */
function prepItemKeys() {
  return ['tea', 'health', 'holyWater', ...Object.keys(g.inventory).filter(k =>
    !['tea', 'health', 'holyWater'].includes(k) && g.inventory[k] > 0 && ITEMS[k]?.consumable)];
}
function prepItemReady(k, context) {
  return g.inventory[k] > 0 && !!medicineResult(k, g.battle ? g.battle.youHp : g.hp,
    g.battle ? g.battle.youMax : g.hpMax, g.mp, g.mpMax, context);
}
function prepItemsHtml(context) {
  const keys = prepItemKeys();
  const canFill = keys.some(k => ITEMS[k]?.hp && prepItemReady(k, context));
  return `<div class="prep-box"><div class="prep-items">${keys.map(k => {
    const n = g.inventory[k] || 0;
    return `<button class="prep-item" data-prep-use="${k}" ${prepItemReady(k, context) ? '' : 'disabled'}
      aria-label="${esc(itemName(k))} x ${n}" title="${esc(itemText(k, 'desc'))}">
      ${itemImg(k)}<span class="prep-item-count">x ${n}</span></button>`;
  }).join('')}</div><button class="prep-fill" data-prep-fill ${canFill ? '' : 'disabled'}>${esc(t('event.prep.medicineLine'))}</button></div>`;
}
function bindPrepItems(root, context, repaint) {
  root.querySelectorAll('[data-prep-use]').forEach(button => button.onclick = () => {
    if (g.useMedicine(button.dataset.prepUse, context)) { sfx('star'); repaint(); }
  });
  root.querySelector('[data-prep-fill]')?.addEventListener('click', () => {
    let used = false;
    // ใช้อัตราฟื้นฟู/จำนวนต่อชิ้นเดิม จนเต็มหรือของฟื้น HP หมด
    for (const k of ['health', ...prepItemKeys().filter(k => k !== 'health' && ITEMS[k]?.hp)]) {
      while (prepItemReady(k, context) && g.useMedicine(k, context)) used = true;
    }
    if (used) { sfx('star'); repaint(); }
  });
}
/** กล่องบน: หัวข้อทอง ⚠ · คำอธิบาย · (หมายเหตุ) · ภาพศัตรู · แถวปุ่ม (actionsHtml) · extraTop = ปุ่มมุมขวาบน */
const eventAlertMainHtml = (title, description, art, actionsHtml, { note = '', extraTop = '' } = {}) => `<div class="event-alert-main">
    ${extraTop}<h2>⚠ ${esc(title.replace(/^⚠️?\s*/, ''))}</h2><p>${esc(description)}</p>${note}
    <img class="event-alert-foe" src="${esc(revisedImageUrl(art))}" alt="${esc(title)}">
    <div class="event-alert-actions">${actionsHtml}</div></div>`;

function openPrisonAlert() {
  openEventAlert('prisonBreak', t('event.prisonBreak.title'), t('event.prisonBreak.alert'),
    storyFoeArt(ZONE_EVENTS.th[0].foes[0].sp), t('event.prisonBreak.go'), () => {
      if (g.startPrisonBreak()) { prisonTried = true; openBattle(); }
    }, true);
}

function updatePrisonFab() {
  let f = ov.querySelector('.prisonfab');
  if (!started || g.prisonBreakStatus() !== 'pending' || !prisonAlertSeen || g.zone !== 'th' || g.battle || g.over) {
    if (f) f.remove();
    return;
  }
  if (!f) {
    f = document.createElement('button');
    f.className = 'prisonfab';
    f.onclick = ev => {
      ev.stopPropagation();
      if (!dlg.open && !g.battle) openPrisonAlert();
    };
    ov.appendChild(f);
  }
  f.textContent = `⚠️ ${prisonTried ? t('event.prisonBreak.retry') : t('event.prisonBreak.title')}`;
}

// ชุด 29C ข้อ 9 — event ปีศาจชายแดนบุก: หน้าต่างนี้แค่แจ้งเตือน (รับทราบ) ไม่ตัดเข้าหน้าต่างเตรียมทีมทันทีอีกแล้ว
// ผู้เล่นเดินยมบาทไปชายแดนเอง ถึงแล้ว watcher ใน setInterval ด้านบนจึงเปิดหน้าต่างเตรียมทีม (openFrontier)
// ปิดหน้าต่างด้วยทางไหนก็ตามนับเป็นรับทราบ (onDlgClose → dismissEventAlert ตั้ง eventMapClosed ซึ่งเซฟอยู่แล้ว)
function openBreachAlert() {
  openEventAlert('frontierBreach', t('event.frontierBreach.title'), t('event.frontierBreach.th.march'),
    artUrl(MOB.kinds[0].img), t('event.frontierBreach.ack'), () => dlg.close(), false, true);
}

function updateBreachFab() {
  let f = ov.querySelector('.breachfab');
  if (!started || g.frontierBreachStatus() !== 'pending' || !breachAlertSeen ||
      g.zone !== 'th' || g.battle || g.over) { if (f) f.remove(); return; }
  if (!f) {
    f = document.createElement('button');
    f.className = 'breachfab';
    f.onclick = ev => { ev.stopPropagation(); if (!dlg.open && !g.battle) openBreachAlert(); };
    ov.appendChild(f);
  }
  f.textContent = `⚠️ ${breachTried ? t('event.frontierBreach.retry') : t('event.frontierBreach.title')}`;
}

function openDevaAlert() {
  openEventAlert('devaTest', t('event.devaTest.title'), t('event.devaTest.alert'),
    artUrl('boss-tester-th'), t('event.devaTest.go'), () => {
      if (g.startDevaTest()) { devaTried = true; openBattle(); }
    });
}

function updateDevaFab() {
  let f = ov.querySelector('.devafab');
  if (!started || g.devaTestStatus() !== 'pending' || !devaAlertSeen ||
      g.zone !== 'th' || g.battle || g.over) { if (f) f.remove(); return; }
  if (!f) {
    f = document.createElement('button');
    f.className = 'devafab';
    f.onclick = ev => { ev.stopPropagation(); if (!dlg.open && !g.battle) openDevaAlert(); };
    ov.appendChild(f);
  }
  f.textContent = `⚠️ ${devaTried ? t('event.devaTest.retry') : t('event.devaTest.title')}`;
}

const LEGACY_ZONE_EVENTS = new Set(['prisonBreak', 'frontierBreach', 'devaTest']);
/** FA2: the standing picture of an enemy figure - what its pose key and size come from. A beaten soul's <img> shows the "scared" drawing; this keeps the real one. */
const foeStandingOf = root => root?.dataset?.standingSrc || root?.querySelector?.('img:not(.fx)')?.getAttribute('src') || '';
/** FA2: does the pose catalog hold a drawn KO for this enemy? (then the figure stays on its standing picture and the drawing is laid over it) */
const foeHasDrawnKo = (standingSrc, zone, controlled = false) => !!resolveFoePose(loadPoseCatalog(), foeCombatKeys(standingSrc, zone, controlled), ['ko']);
/** FA2b: does enemy `f` stay where it stands for the blow it is making this turn? (the small foes' drawn howl / spite: the wave runs to the team, the foe does not.)
 *  Same key / mode rules as the arena's pose (foe-combat.js), so the picture, the dash and the effect agree. */
const foeHoldsGround = (b, f, standingSrc) => {
  if (b?.skillNotice?.phase === 'use' && arenaMoves[b.skillNotice.skillId] && b.skillNotice.foeId === f?.id) return true;
  if (!b?.ultimate?.noCard || !f || b.dmg?.counterFoeId !== f.id) return false;
  const pick = resolveFoePose(loadPoseCatalog(), foeCombatKeys(standingSrc, b.zone || g.zone, foeIsControlled(f)), foeModeChain({ attacking:true, skill:foeSkillOf(b, f.id), ultimate:b.ultimate }));
  return !!pick && foeStaysPut(b.ultimate, pick.mode);
};
function storyFoeArt(sp) {
  if (typeof sp !== 'string') return artUrl(soulKey(sp || 7));
  // Possessed rulers keep their home-zone identity in the CyberHell arena.
  if (/^leader-(th|asia|west|cyberhell)-possessed$/.test(sp)) return `img/${sp}.webp`;
  if (Z2_ART_KEY.test(sp) || Z3_ART_KEY.test(sp) || Z4_ART_KEY.test(sp) || Z4C_ART_KEY.test(sp)) return artUrl(sp);   // Z2-EVENTS: Wukong has his own folder (img/z2-events)
  const z = sp.match(/-(asia|west|cyberhell)$/)?.[1];
  if (z) return `img/${{asia:'Asia', west:'West', cyberhell:'CyberHell'}[z]}/${sp}.webp`;
  return artUrl(sp) || `img/${sp}.webp`;
}
function pendingZoneEvents() {
  return (ZONE_EVENTS[g.zone] || []).filter(ev => (ev.k !== 'asiaOrochi' || (g.orochiRevealed() && g.orochi.route === 'main')) && ev.mode !== 'story' && !ev.gate && !ev.noAlert && !LEGACY_ZONE_EVENTS.has(ev.k) &&
    !(ev.signal && returnGuardPending(g)) && g.zoneEventStatus?.(ev.k) === 'pending' && ev.k !== DEVA_MAP[g.zone]?.key).sort((a, b) => a.atCases - b.atCases);
}
function zoneEventText(value) { return value?.[getLang()] || tx(value?.th || ''); }
/** 30D ข้อ 5 — รูปบนป้ายแจ้งเตือนอีเวนต์: ตัวที่บุกมาจริง (ไม่ใช่วิญญาณขาวสำรอง)
 *  ระลอกชายแดน → หัวหน้าปีศาจท้ายระลอก (แวมไพร ฯลฯ) · อื่น ๆ → ตัวแรกของอีเวนต์ ถ้าเป็นปีศาจทั่วไป (kind) ใช้รูปของ kind นั้น */
function zoneEventMarkerArt(ev) {
  const boss = ev.team === 'frontier' && ev.waves ? ev.waves.flat().find(f => f.boss && f.sp) : null;
  const foe = boss || ev.foe || ev.foes?.[0] || ev.waves?.[0]?.[0];
  if (foe?.sp && foe.sp !== 'spirit') return storyFoeArt(foe.sp);
  if (foe?.kind != null && MOB.kinds[foe.kind]) return artUrl(MOB.kinds[foe.kind].img);
  return storyFoeArt(foe?.sp);
}
function openDevaEncounter(key) {
  const a = devaMapActors(g).find(a => a.key === key && a.enabled);
  if (!a) return;
  if (Math.hypot(g.player.x-a.x, g.player.y-a.y) > INTERACTION_REACH) { g.walkTo(a.x,a.y); return; }
  openZoneEventAlert(ZONE_EVENTS[g.zone].find(ev => ev.k === key));
}
function openFinalEncounter(id) {
  const a = finalEventActors(g).find(a => a.id === id);
  if (!a?.enabled || nextFinalEncounter(g.finalEventState()) !== id) return;
  if (Math.hypot(g.player.x-a.x,g.player.y-a.y) > INTERACTION_REACH) { g.walkTo(a.x,a.y); return; }
  if (id === 'minion:1' && !g.finalEventState().openSeen) { openFinalGate(); return; }   // T8d: first time at the army - NF-2 "The Final Chapter" (Begin / Not yet)
  openFinalPreparationWithHint(id);
}
/** T8d (Rae NF-2): "You are about to enter the final chapter ... ready your team" - Begin plays z4-final-open, Not yet lets the player rest and shop first; the warning shows only while HOME-67's side job is pending */
function openFinalGate() {
  const stage = g.finalEventState();
  if (!stage.openSeen && !g.storySeen[Z4H.revealStory]) {
    stage.presentation = 'gate';
    g.queueStory(Z4H.revealStory);
    g.save(); g.onChange();
    return;
  }
  const en = getLang() === 'en', pick = v => (en ? v.en : v.th);
  const warn = g.lupinPending?.() ? `<p class="final-gate-warn">${esc(pick(Z4H_NF2.warn))}</p>` : '';
  modal(`<h2>${esc(pick(Z4H_NF2.title))}</h2><p>${esc(pick(Z4H_NF2.text))}</p>${warn}<div class="row"><button data-final-notyet>${esc(pick(Z4H_NF2.notYet))}</button><button class="gold" data-final-begin>${esc(pick(Z4H_NF2.begin))}</button></div>`, d => {
    d.querySelector('[data-final-begin]').onclick = () => { g.beginFinalChapter(); dlg.close(); };
    d.querySelector('[data-final-notyet]').onclick = () => { g.declineFinalChapter(); dlg.close(); };
  });
  onDlgClose(() => g.declineFinalChapter());
}
function openFinalPreparationWithHint(id = null) {
  if (!needsFinalTeamHint(g)) { openFinalPreparation(id); return; }
  modal(`<h2>${esc(t('final.teamHint.title'))}</h2><p>${esc(t('final.teamHint.line'))}</p>
    <div class="row"><button class="gold" data-close>${esc(t('final.teamHint.ack'))}</button></div>`, null, 'final-team-hint');
  onDlgClose(() => openFinalPreparation(id));
}
function openFinalPreparation(id = null) {
  const targets = finalPreparationTargets(g);
  modal(`<h2>${esc(t('final.prep.title'))}</h2><p>${esc(t('final.map.prepare'))}</p>
    <div class="row">${Object.keys(targets).map(key => `<button data-final-prep="${key}" ${targets[key] ? '' : 'disabled'}>${esc(t('final.prep.' + key))}</button>`).join('')}</div>
    <div class="row"><button data-close>${esc(t('common.close'))}</button>${id ? `<button class="gold" data-final-go>${esc(t('event.prep.fight'))}</button>` : ''}</div>`, d => {
    d.querySelectorAll('[data-final-prep]').forEach(b => b.onclick = () => {
      const target = finalPreparationTargets(g)[b.dataset.finalPrep];
      if (target && g.walkTo(target.x, target.y)) { g.dismissFinalPreparation(); dlg.close(); }
    });
    d.querySelector('[data-final-go]')?.addEventListener('click', () => {
      g.dismissFinalPreparation(); if (g.startFinalEncounter(id)) openBattle(afterBreachBattle);
    });
  });
  onDlgClose(() => g.dismissFinalPreparation());
}

function openZoneEventAlert(ev) {
  if (ev.k === 'cyberFinal') {
    const id = nextFinalEncounter(g.finalEventState());
    const a = finalEventActors(g).find(a => a.id === id);
    modal(`<h2>${esc(zoneEventText(ev.title))}</h2><p>${esc(zoneEventText(ev.alert))}</p><button class="gold" data-final-map>${esc(zoneEventText(ev.go) || t('common.close'))}</button>`, d => {   // T8d: NF-1 (title / text / button "Go there" are Rae's)
      d.querySelector('[data-final-map]').onclick = () => {
        g.dismissEventAlert(ev.k);
        dlg.close();
        if (a && g.finalEventState().warpDone) g.walkTo(a.x,a.y);
      };
    });
    onDlgClose(() => {
      if (!g.eventMapClosed['cyberhell:cyberFinal']) g.dismissEventAlert(ev.k);
    });
    return;
  }
  if (ev.k === 'westHypnotized' && Math.hypot(g.player.x-WEST_RESCUE.x,g.player.y-WEST_RESCUE.y) > INTERACTION_REACH) {
    openEventAlert(ev.k, zoneEventText(ev.title), zoneEventText(ev.alert), zoneEventMarkerArt(ev), t('west.rescue.approach'), () => {
      dlg.close(); g.walkTo(WEST_RESCUE.x, WEST_RESCUE.y);
    }, false, true);
    return;
  }
  const title = zoneEventText(ev.title);
  const missing = g.zoneEventMissingItem(ev.k);
  if (missing) {
    openEventAlert(ev.k, title, zoneEventText(ev.blocked), artUrl(ITEMS[missing].img, 'webp'), t('common.close'), () => dlg.close(), false, true);
    return;
  }
  const foe = ev.foe || ev.foes?.[0] || ev.waves?.[0]?.[0];
  const foeArt = foe?.sp && foe.sp !== 'spirit' ? storyFoeArt(foe.sp)
    : foe?.kind != null ? artUrl(MOB.kinds[foe.kind].img) : DEDICATED_SPIRIT_ART.spirit7;
  // Z1-EVENTS (owner e8): the elder brother stands on the dais and can be talked to - this window IS that talk (prepare / fight), no cave walk
  if (ev.team === 'frontier') {              // ชุด 29C ข้อ 9 — ระลอกชายแดนของโซน 2–4: แจ้งเตือน → เดินไปชายแดนเอง → เตรียมทีม → สู้
    openEventAlert(ev.k, title, ev.k === 'westVampireBreach' || ev.k === 'asiaRageBreach' || ev.k === Z4T.eventKey ? zoneEventText(ev.alert) : t('event.frontierBreach.march'), foeArt, t('event.frontierBreach.ack'), () => dlg.close(), false, true);   // Z2-EVENTS: Rae N11-1 for Zone 2
    return;
  }
  openEventAlert(ev.k, title, zoneEventText(ev.alert), foeArt,
    zoneEventTried.has(`${g.zone}:${ev.k}`) ? (zoneEventText(ev.retry) || t('event.prep.retry')) : (zoneEventText(ev.go) || t('event.prep.fight')), () => {
      const startFight = () => {
        if (g.startZoneEvent(ev.k)) { zoneEventTried.add(`${g.zone}:${ev.k}`); openBattle(afterBreachBattle); }
      };
      // Z2-EVENTS: the scene that precedes the test (data.js openStory) plays once, right before the fight
      const begin = () => {
        if (ev.openStory && !g.storySeen[ev.openStory] && storyOf(ev.openStory)) {
          openDlg('intro-comic-dialog');
          renderStoryComic(dlg, storyOf(ev.openStory), () => { g.storySeen[ev.openStory] = true; g.save(); startFight(); });
        } else startFight();
      };
      if (ev.k === 'thBorderBoss' && !g.bossArriveSeen.th) {
        openBossArrive(g.zoneDef(), () => {
          g.bossArriveSeen.th = true; g.save(); begin();
        });
      } else begin();
    }, ev.mode === 'waves' || /prison/i.test(ev.k));
}
function updateZoneEventFabs() {
  const pending = started && !g.battle && !g.over ? pendingZoneEvents()
    .filter(ev => zoneEventAlertSeen.has(`${g.zone}:${ev.k}`)) : [];
  const keys = new Set(pending.map(ev => `${g.zone}:${ev.k}`));
  ov.querySelectorAll('.zone-eventfab').forEach(el => {
    if (!keys.has(el.dataset.event)) el.remove();
  });
  pending.forEach((ev, i) => {
    const key = `${g.zone}:${ev.k}`;
    let f = [...ov.querySelectorAll('.zone-eventfab')].find(el => el.dataset.event === key);
    if (!f) {
      f = document.createElement('button');
      f.className = 'zone-eventfab'; f.dataset.event = key;
      f.onclick = e => { e.stopPropagation(); if (!dlg.open && !g.battle) openZoneEventAlert(ev); };
      ov.appendChild(f);
    }
    const title = `${zoneEventTried.has(key) ? (getLang()==='en'?'Try again · ':'ท้าอีกครั้ง · ') : ''}${zoneEventText(ev.title)}`;
    f.innerHTML = `<img src="${esc(zoneEventMarkerArt(ev))}" alt="" onerror="this.remove()"><span>⚔️ ${esc(title)}</span>`;
    f.setAttribute('aria-label', title);
    f.dataset.sx = 690 + i * 155;
    f.dataset.sy = 560;
    place(f);
  });
}

/** แถบบัญชาการเหนือฉาก — เหลือ "ทางเข้าห้องสอบสวน" อย่างเดียว
 *  เดิมแถบนี้มีครบชุด: พลังของท่าน · ส่งไปที่ไหน · ใครคุม · หนักแค่ไหน ·
 *  พักคดีนี้ไว้ · ขังไว้ก่อน · ออกหมาย — ซ้ำกับหน้า "เริ่มการสอบสวน" ทุกตัว
 *  (เจ้าของสั่งตัด 12 ก.ย. 2569) ตัวไหนไปอยู่ที่ไหนในหน้านั้น:
 *    พลังของท่าน            → .hud-items แถบล่าง (ไอคอน + จำนวนกระสุน + เหตุผลที่กดไม่ได้)
 *    ส่งไปที่ไหน/ใครคุม/หนักแค่ไหน → ปุ่มคำสั่ง cmd('st'|'cr'|'inten') + แผงตัวเลือกฝั่งขวา
 *    พักคดีนี้ไว้            → #t-skip
 *    ขังไว้ก่อน             → #t-jail (โผล่เมื่อมีตะราง — ในแถบเดิมเป็นปุ่มกดไม่ได้เปล่า ๆ)
 *    ออกหมาย/ประทับตรา      → #t-go (เส้นทางตัดสินจริงคือ doVerdict ที่เดียวกันอยู่แล้ว)
 *  ทางเข้าหลักอยู่ที่ปุ่มเริ่มพิจารณาคดีล่างกลาง; ปุ่มนี้เป็นทางเข้าเดียวกันจากแผงเดิม */
function drawDeck() {
  const awaiting=!!g.queue[0]&&!g.caseReady(g.queue[0]);
  const s = g.caseReady(g.queue[0]) ? g.queue[0] : null;
  if (!s || g.over || g.battle) {
    deckBar.innerHTML = `<div class="idle">${esc(t(awaiting?'trial.soulArriving':'hud.noCourt'))}</div>`;
    return;
  }
  deckBar.innerHTML = `
    <div class="grp"><span class="lb">${tx('แท่นพิพากษา')}</span>
      <div class="row2"><button class="gold" id="d-trial">${esc(t('hud.trialBegins'))}</button></div></div>`;
  const tr = deckBar.querySelector('#d-trial');
  if (tr) tr.onclick = goTrial;
  updateTrialBtn();
}

/** คำตัดสินของพ่อต่อคำตัดสินของเรา — ป้ายสั้นสำหรับแฟ้มทะเบียนกรรม (ข้อ 2 ของเจ้าของ 11 ก.ย. 2569)
 *  ข้อความยาวเต็มอยู่ที่ BOSS_LINE ซึ่งเป็นบทเดียวกับที่พ่อพูดตอนปิดคดี — ในแฟ้มจึงไม่มีคำใหม่
 *  คีย์ตรงกับ r.boss ที่ judge() ตั้ง (game.js) เป๊ะ */
const DAD_TAG = {
  great:    { t:'พ่อว่าตรงกรรม',      c:'var(--success)' },
  ok:       { t:'พ่อว่าใช้ได้',        c:'var(--gold)' },
  cruel:    { t:'พ่อว่าลงเกินกรรม',    c:'var(--destructive)' },
  bad:      { t:'พ่อว่าเดา ไม่ได้อ่าน', c:'var(--destructive)' },
  terrible: { t:'พ่อตีกลับทั้งเรื่อง',  c:'var(--destructive)' },
};

/** เซฟเก่าไม่มี boss ในแฟ้ม — เดาย้อนจากคะแนนด้วยเกณฑ์เดียวกับ judge() ใน game.js
 *  (เรื่องที่ตัดสินไว้ก่อน 12 ก.ย. 2569 จึงยังอ่านคำตัดสินของพ่อได้ ไม่ต้องเริ่มเกมใหม่)
 *  แก้เกณฑ์ใน judge() เมื่อไหร่ ต้องแก้ตรงนี้ด้วย */
function dadGrade(x) {
  if (x.boss) return x.boss;
  if (x.over >= 2 && x.score >= 50) return 'cruel';
  if (x.score < 35) return 'terrible';
  if (x.score < 50) return 'bad';
  if (x.score >= 82) return 'great';
  return 'ok';
}

const BOSS_LINE = {
  great:    '"นี่แหละที่เรียกว่าตรงกรรม" — หัวหน้าชมคำตัดสินของท่าน',
  ok:       'ท่านอ่านคำตัดสินจนจบ วางลง แล้วมองไปทางอื่น — ใช้ได้ ไม่ถึงกับดี',
  cruel:    '"ถูกฝาถูกตัว แต่เจ้าใส่เกินไปสองวาระ ส่วนเกินนั้นไม่ได้หายไปไหน มันมาอยู่ที่เจ้า"',
  bad:      '"เจ้าอ่านสำนวน หรือเจ้าเดา" — บารมีถูกหักต่อหน้าทุกคน',
  terrible: '"คำตัดสินแบบนี้ ทำให้คนที่เขาเจ็บมาแล้ว เจ็บซ้ำอีกครั้ง" — บารมีถูกหักหนัก',
};

// The praise grade starts below five stars; only five stars can heal, and high karma may prevent that heal.
// Report the existing star bonus without promising a restoration the verdict did not grant.
function verdictComment(v) {
  const bonus = v.stars === 5 ? 60 : v.stars === 4 ? 25 : 0;
  return (v.reason || BOSS_LINE[v.boss] || BOSS_LINE.ok) + (bonus ? ` · เบี้ยพิเศษ +${bonus}` : '');
}

/** Z1-EVENTS (case 15): the elder brother walks in through the lower border gate and UP onto the judgement dais (owner EV20; it was the pier) -> cutscene Intro-Boss-Zone1 -> the notice window.
 *  After that he stands on the dais (npc-stand.js waitingEvents) and talking to him opens the same window. */
function beginBrotherArrival(ev) {
  const dais = daisFoeSpot();
  const path = findPath(FRONTIER.x, FRONTIER.y, dais.x, dais.y);
  const from = [FRONTIER.x, FRONTIER.y], to = [dais.x, dais.y];
  const duration = brotherWalkMs(path?.length ? [from, ...path] : [from, to]);
  g.bossWalk = { started:Date.now(), duration, from, to, path:path?.length ? [from, ...path] : null, arrival:true };
  pauseForDlg(); sfx('gong');
  const done = () => {
    if (dlg.open) { setTimeout(done, 300); return; }
    g.bossWalk = null;
    if (g.over || g.zone !== 'th' || g.zoneEventStatus('thBorderBoss') !== 'pending') { refresh(); return; }
    g.dismissEventAlert('thBorderBoss');   // he is standing on the dais now: keep him drawn there while the notice window is open
    openBossArrive(g.zoneDef(), () => {
      g.bossArriveSeen.th = true;
      openZoneEventAlert(ev);
    }, getLang() === 'en' ? 'Meet Yomathat' : 'ไปพบพี่ใหญ่');
  };
  setTimeout(done, duration);
}
/** Walk time of the elder brother: the old 4.2 s covered the short way to the pier; the way up to the dais is about twice as long, so the pace stays about the same (cap 8 s). */
const brotherWalkMs = pts => {
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return Math.round(Math.min(8000, Math.max(4200, len * 6)));
};

/** The pier bosses and Archon enter from their zone's frontier gate. */
function beginBossWalkIn(onArrived, { to = [SPOTS.bossPier.x, SPOTS.bossPier.y],
  kind = 'pier', eligible = () => g.bossPending } = {}) {
  if (g.bossWalk) return;
  const zone = g.zone;
  const from = [FRONTIER.x, FRONTIER.y];
  // The walk mask stops at the steps. The cutscene actors can stand on the dais itself.
  const waypoints = kind === 'dais' ? [to] : findPath(...from, ...to);
  const path = waypoints?.length ? [from, ...waypoints] : null;
  const duration = kind === 'final' ? brotherWalkMs(path || [from, to]) : 4200;
  const walk = { started:Date.now(), duration, from, to, path, arrival:true, kind };
  g.bossWalk = walk;
  pauseForDlg(); sfx('gong');
  const done = () => {
    if (g.bossWalk !== walk) return;
    if (dlg.open && g.zone === zone) { setTimeout(done, 300); return; }
    g.bossWalk = null;
    if (g.over || g.zone !== zone || !eligible()) { refresh(); return; }
    onArrived();
  };
  setTimeout(done, duration);
}

let bossBridgeTimer = 0;
function beginBossBridgeWalk() {
  if (g.bossWalk || bossBridgeTimer || !g.bossReady()) return;
  g.bossGuarding.th = false;
  g.bossWalk = {
    started: Date.now(), duration: 2600,
    from: [770, 620], to: [800, 430],
  };
  pauseForDlg();
  sfx('gong');
  const finishWalk = () => {
    if (g.over || !g.bossReady()) { g.bossWalk = null; bossBridgeTimer = 0; return; }
    if (dlg.open) { bossBridgeTimer = setTimeout(finishWalk, 300); return; }
    bossBridgeTimer = 0;
    if (g.startZoneBoss()) openBattle();
  };
  bossBridgeTimer = setTimeout(finishWalk, 2600);
}

/** ฉากมาถึงของบอสประจำโซน — 3-4 บรรทัดสลับผู้พูด ก่อนสู้ครั้งแรกเท่านั้น (17 ก.ย. 2569)
 *  รีแมตช์ (bossArriveSeen ติดไปแล้ว) ข้ามตรงไปสู้เลย · ใช้ภาพ Intro-Boss-Zone<N> เป็นพื้นหลังถ้ามี
 *  บทมาจาก Rae ผ่าน Reese fact-check แล้ว (ดู ZONES[].bossArrive ใน data.js) ห้ามแก้ถ้อยคำ */
function openBossArrive(z, onDone, lastLabel) {
  // T9: in English the lines are z.bossArriveEn when the zone has them (one English line per Thai line); otherwise the Thai ones as before
  const thLines = z.bossArrive || [];
  const english = getLang() === 'en';
  const lines = english && z.bossArriveEn?.length === thLines.length ? z.bossArriveEn : thLines;
  if (!lines.length) { onDone(); return; }
  const name = english ? z.bossNameEn || txName(z.bossName) : z.bossName;
  const heading = english ? `${name} has arrived` : `${name}มาถึงแล้ว`;
  const endLabel = lastLabel || (english ? '⚔️ Fight' : '⚔️ สู้เลย');
  const zn = ZONES.findIndex(x => x.k === z.k) + 1;
  // 30A: โซน 2–4 ใช้ฉากมาถึงตรง path ที่มีจริง ไม่รอ manifest/ภาพ closeup (closeup จตุรัสทำให้กรอบสูงจนข้อความตกขอบจอ)
  // โซน 1 คงการเลือกภาพเดิม (artUrl คืน path แม้ไฟล์ยังไม่โหลด)
  const bossProfile = z.k !== 'th' && zoneImg(`Boss Zone${zn}-profile`);
  const bg = bossArrivalScene(z.k) || (bossProfile && bossProfile.src) || artUrl(`Intro-Boss-Zone${zn}`) || artUrl('hero-boss');
  pauseForDlg();
  openDlg('intro-comic-dialog');
  // Replacing the preparation dialog queues an old close event. Wait for
  // this introduction to close, rather than starting combat on that event.
  const gen = dlgGen;
  const finish = () => {
    if (gen !== dlgGen) { dlg.removeEventListener('close', finish); return; }
    if (dlg.open) return;
    dlg.removeEventListener('close', finish); onDone();
  };
  dlg.addEventListener('close', finish);
  if (z.k==='asia') {
    playStoryTalk(dlg,storyOf('z2-lian-open'),()=>dlg.close());
    return;
  }
  const rows = lines.map(line => spoken(name, line)).join('\n');
  playStoryTalk(dlg, { title:heading, pages:[{ image:bg, title:`👑 ${heading}`, line:rows }] }, () => dlg.close(), null,
    { actions:[{ label:endLabel, gold:true, attr:'id="arrive-next"', act:() => dlg.close() }] });
}

/** การ์ตูนแนะนำสาขาใหม่ — ใช้ภาพ intro-zone<N> ที่เจ้าของวาดไว้หนึ่งภาพต่อโซน
 *  แสดงเฉพาะครั้งแรกที่ย้ายเข้า ส่วนการกลับสาขาเดิมใช้กล่องสรุปสั้น ๆ เพื่อไม่ขัดจังหวะซ้ำ */
function openBossAlert() {
  const z = g.zoneDef();
  // The battle already opens its own team preparation sheet.
  if (z.k==='asia') { if (g.startZoneBoss('alert')) openBattle(); return; }
  openEventAlert('zoneBoss', z.bossName, z.bossSub, artUrl('zone-boss'),
    t('event.prep.fight'), () => { if (g.startZoneBoss('alert')) openBattle(); });
}

function zoneSubtitle(z) {
  return getLang()==='en' && z.sub ? ({west:'Europe · America · Russia',cyberhell:'Data networks · Memories · Digital crime'}[z.k] || tx(z.sub)) : z.sub;
}
function openZoneArrival(z) {
  const zn = ZONES.findIndex(x => x.k === z.k) + 1;
  const en = getLang() === 'en';
  const intro = zoneIntroduction(z.k,getLang());
  const areaName = tx(z.name);
  const arrivalArt = z.k === 'asia' ? 'img/Asia/intro-zone2-border-approach-v1.webp' : artUrl(`intro-zone${zn}`, 'png', z.k);
  const pages = [{ image:arrivalArt, speaker:areaName,
    line:intro?.welcome || `${tx(z.intro)}${z.sub ? ` · ${tx(z.sub)}` : ''}`,
    hint:en?'Nira has come with you. Set up your stations and assign your reapers.':'นิราตามท่านมา · จัดสถานีและทีมยมทูตประจำสาขาให้พร้อม' }];
  if (intro) pages.push({ image:intro.image, speaker:intro.speaker, line:intro.guidance,
    hint:en?'The head of this court will help you judge local cases.':'หัวหน้าประจำศาลจะช่วยท่านพิจารณาคดีของสาขานี้' });
  let page = 0;
  pauseForDlg();
  if (intro) {   // the head of the court speaks: the arrival picture and its words, his painting, then the talk
    const seen = () => { g.zoneIntroSeen[z.k] = true; g.markHistoryHead(z.k); g.save(); dlg.close(); };
    paintedTalk({ title:areaName, pages:[
      { image:pages[0].image, title:areaName, line:`${pages[0].line}\n${pages[0].hint}` },
      { image:intro.image, title:intro.speaker, line:spoken(intro.speaker, intro.guidance) },
    ] }, { extraHtml:`<p class="hint">${esc(pages[1].hint)}</p>`, actions:[{ label:en?'Begin work':'เริ่มงาน', gold:true, attr:'data-arrival-next', act:seen }] });
    return;
  }
  const paint = () => {
    const current = pages[page];
    dlg.innerHTML = `<div class="intro-comic zone-arrival" role="region" aria-label="${en?`${esc(areaName)} · Page ${page+1} of ${pages.length}`:`แนะนำ ${esc(areaName)} หน้า ${page + 1} จาก ${pages.length}`}">
      <div class="intro-comic-frame">
        <img src="${esc(current.image)}" alt="${esc(page ? intro.speaker : areaName)}" onerror="this.onerror=null;this.src='${artUrl('scene')}'">
        <div class="intro-comic-head"><span>${en?(z.back?'Avegee · Returning to a branch':'Avegee · New branch'):`อเวจี · ${z.back ? 'กลับมาที่สาขา' : 'เปิดสาขาใหม่'}`}</span><span>${en?'Zone':'โซน'} ${zn} · ${page + 1} / ${pages.length}</span></div>
      </div>
      <div class="zone-arrival-band">
        <div class="intro-comic-caption"><h2>${esc(current.speaker)}</h2><p>${esc(current.line)}</p></div>
        <div class="intro-comic-controls"><span class="hint">${esc(current.hint)}</span>
          <button class="gold" data-arrival-next>${en?(page+1<pages.length?'Meet the court head →':'Begin work'):page + 1 < pages.length ? 'พบหัวหน้าสาขา →' : 'เริ่มงาน'}</button></div>
      </div>
    </div>`;
    prepareComicImages(dlg);
    dlg.querySelector('[data-arrival-next]').onclick = () => { if (++page < pages.length) paint(); else { g.zoneIntroSeen[z.k] = true; g.markHistoryHead(z.k); g.save(); dlg.close(); } };
  };
  openDlg('intro-comic-dialog');
  paint();
}

function showVerdict(v) {
  g.pendingVerdict = null;
  sfx(v.stars >= 5 ? 'star' : v.stars <= 1 ? 'hurt' : 'gong');
  fx = { ...v, line: verdictComment(v), quiet: !!g.pendingVerdictScene || !!v.scene };
  g.bossUntil = performance.now() + 7000;      // พ่อมานั่งบัลลังก์ให้เห็นชั่วครู่
  clearTimeout(showVerdict.t);
  const current=fx;
  showVerdict.dismiss=onceFeedbackDismiss(() => {
    if(fx!==current)return;
    clearTimeout(showVerdict.t);g.bossUntil=0;fx = null; drawOverlay();
    if (g.over && (g.over.k !== 'finalWin' || (!g.pendingReward?.encounter && !g.storyQueue.length))) { g.paused = true; updatePlay(); openEnding(g.over); }
  });
  showVerdict.t = setTimeout(showVerdict.dismiss, 7000);
}

function openEnding(o) {
  const en=getLang()==='en';
  if (o.k === 'finalWin') {
    modal(`<h2>👑 ${esc(tx(o.title))}</h2>
      <div class="boss"><div class="ending-thumbnail"><img src="img/story-ending-02-v3.webp" alt="${en?'Peace across all four zones':'สันติสุขทั้ง 4 โซน'}"
        onerror="this.remove()"></div><p style="line-height:var(--leading-body)">${esc(en?'The Zone 4 boss has accepted the verdict. Peace has returned to all four zones.':o.text)}</p></div>
      <div class="hint">${en?`Cases closed: ${g.casesDone} · All four bosses defeated. You can challenge them again in their home zones.`:`ปิดคดี ${g.casesDone} เรื่อง · ปราบบอสครบทั้งสี่สาขา · กลับไปท้าบอสเก่าที่รออยู่ในแต่ละโซนได้`}</div>
      <div class="row"><button id="final-continue" class="gold">${en?'Continue':'เล่นต่อ'}</button>
        <button id="final-new">${en?'New game':'เริ่มเกมใหม่'}</button></div>`, d => {
      prepareComicImages(d);
      d.querySelector('#final-continue').onclick = () => {
        g.continueAfterEnding();
        userPaused = false;
        d.close();
        setTimeout(() => { releaseDlgPause(); g.save(); refresh(); }, 0);
      };
      d.querySelector('#final-new').onclick = restart;
    }, 'final-ending');
    return;
  }
  if (o.k === 'dad') {
    pauseForDlg();
    const z = g.zoneDef();
    modal(`<h2>👑 Game Over</h2>
      <div class="boss"><img class="standee" src="${artUrl('hero-boss')}" alt="${esc(txName('พญายมบาท'))}"
        onerror="this.remove()">
        <p style="line-height:var(--leading-body);margin:0">${esc(tx(o.text))}</p></div>
      <div class="hint">${esc(tx(z.name))} · ${en ? (g.zone === 'th' ? 'Start over from the first zone.' : 'Restart this zone and keep your progress in earlier zones.') : g.zone === 'th'
        ? 'เริ่มเกมใหม่จากโซนแรก' : 'เริ่มโซนนี้ใหม่ โดยเก็บสาขาที่ผ่านมาก่อนหน้าไว้'}</div>
      <div class="row"><button class="gold" id="again">${en ? (g.zone === 'th' ? 'New game' : 'Restart zone') : g.zone === 'th' ? 'เริ่มเกมใหม่' : 'เริ่มโซนนี้ใหม่'}</button></div>`,
      d => d.querySelector('#again').onclick = restartCurrentZone);
    return;
  }
  modal(`<h2>${esc(tx(o.title))}</h2>
    <p style="line-height:var(--leading-body)">${esc(tx(o.text))}</p>
    <div class="hint">${en ? `Cases closed ${g.casesDone} · Average score ${g.casesDone ? Math.round(g.scoreSum / g.casesDone) : 0} · Your karma ${g.karma.toFixed(1)}` : `ปิดคดีทั้งหมด ${g.casesDone} เรื่อง · คะแนนเฉลี่ย ${g.casesDone ? Math.round(g.scoreSum / g.casesDone) : 0} ·
      กรรมที่ท่านสะสมเอง ${g.karma.toFixed(1)}`}</div>
    <p style="font-size:var(--text-sm);line-height:var(--leading-body);color:var(--muted-foreground)">
      ${en ? `That night, Nira quietly lays a file on your desk. Your name is on the cover.` : `คืนนั้นนิราวางแฟ้มเล่มหนึ่งไว้บนโต๊ะโดยไม่พูดอะไร ชื่อบนปกคือชื่อของท่าน`}</p>
    <div class="row"><button id="mine">📕 ${en ? "Open your case file" : "เปิดแฟ้มของท่าน"}</button>
      <button class="gold" id="again">${en ? "Start over" : "เริ่มใหม่"}</button></div>`,
    d => {
      d.querySelector('#again').onclick = restart;
      d.querySelector('#mine').onclick = () => openLedger(o);
    });
}

/** แฟ้มของท่านเอง — ทุกคดีที่ลงเกินกรรม กับทุกคดีที่ปล่อยเบาจนเขากลับมา
 *  นี่คือ "คำตัดสินของเกมที่มีต่อผู้เล่น" ตัวเลขทุกตัวมาจากที่ผู้เล่นทำเองจริง ๆ */
function openLedger(o) {
  const en = getLang() === "en";
  const L = g.ledger;
  const over  = L.filter(x => x.over > 0).sort((a, b) => b.over - a.over || b.karma - a.karma);
  const short = L.filter(x => x.short > 0);
  const wrong = L.filter(x => x.tham < 40);
  const five  = L.filter(x => x.stars === 5).length;
  const sumK  = Math.round(over.reduce((s, x) => s + x.karma, 0) * 10) / 10;

  const row = x => `<div class="row-truth">
    #${String(x.id).padStart(3, '0')} · ${esc(txName(x.who))}${x.back ? ` <span style="color:var(--destructive)">${en?'(returned)':'(กลับมารอบสอง)'}</span>` : ''}
    ${en ? `— Turns deserved ${x.deserved} · Turns given ${x.deserved + x.over} · <b style="color:var(--destructive)">Excess ${x.over}</b> · Karma +${x.karma}` : `— สมควร ${x.deserved} วาระ แต่ท่านให้ไป ${x.deserved + x.over}
    <b style="color:var(--destructive)">เกิน ${x.over}</b> · กรรมตกมา +${x.karma}`}</div>`;

  const verdict =
      !L.length            ? 'แฟ้มยังว่างเปล่า ท่านยังไม่ได้ตัดสินอะไรเลย'
    : !over.length         ? 'ทั้งเล่มไม่มีคดีไหนที่ท่านลงเกินกรรมเลยสักคดี — หน้าสุดท้ายว่างเปล่า และนั่นคือคำชมที่พ่อไม่เคยพูดออกมา'
    : sumK >= 40           ? 'แฟ้มของท่านหนากว่าสำนวนของคนส่วนใหญ่ที่ท่านตัดสินไปทั้งวัน'
                           : 'ไม่หนามาก แต่ก็ไม่ใช่แฟ้มเปล่า — ทุกบรรทัดในนี้ท่านเขียนเอง';

  modal(`<h2>📕 ${en ? `Your ledger · Judge of Suvarnabhumi` : `สำนวนของ ยมบาทประจำโซนสุวรรณภูมิ`}</h2>
    <div class="hint">${en ? `Cases closed ${g.casesDone} · Five stars ${five} · Too harsh ${over.length} · Too lenient ${short.length} · Wrong station ${wrong.length} · Returned after a lenient sentence ${g.returned}` : `ปิดคดี ${g.casesDone} เรื่อง · ห้าดาว ${five} ครั้ง ·
      ลงเกินกรรม ${over.length} คดี · เบาไป ${short.length} คดี · ส่งผิดที่ ${wrong.length} คดี ·
      คดีที่เขากลับมาเพราะท่านปล่อยเบา ${g.returned} คดี`}</div>

    <div class="sec">${en ? `Excessive sentences · Total karma incurred ${sumK}` : `คดีที่ท่านลงเกินกรรม — กรรมส่วนเกินรวม ${sumK}`}</div>
    ${over.length ? over.slice(0, 14).map(row).join('') +
      (over.length > 14 ? `<div class="row-truth" style="color:var(--muted-foreground)">${en ? `…and ${over.length - 14} more` : `…และอีก ${over.length - 14} คดี`}</div>` : '')
      : `<div class="row-truth" style="color:var(--success)">${en?'None':'ไม่มีเลยสักคดี'}</div>`}

    <div class="sec">${en ? `Lenient sentences` : `คดีที่ท่านปล่อยเบาไป`}</div>
    ${short.length ? `<div class="row-truth">${en ? `Cases ${short.length} · Souls who returned to court for deeds committed after release <b>${g.returned}</b>` : `${short.length} คดี — ในนั้น <b>${g.returned} คน</b>กลับมายืนหน้าแท่นอีกครั้ง
        พร้อมเรื่องที่เขาไปทำต่อหลังท่านปล่อยไป`}</div>`
      : `<div class="row-truth" style="color:var(--success)">${en?'None':'ไม่มีเลยสักคดี'}</div>`}

    <p style="font-size:var(--text-sm);line-height:var(--leading-body);border-top:1px solid var(--border);padding-top:10px;margin-top:14px">
      <b style="color:var(--gold)">${en?"Nira":"นิรา"}:</b> "${esc(tx(verdict))}${en?"":"ค่ะ"}"</p>
    <div class="row"><button id="backend">${en?"Back":"ย้อนกลับ"}</button>
      <button class="gold" id="again2">${en ? "Start over" : "เริ่มใหม่"}</button></div>`,
    d => {
      d.querySelector('#again2').onclick = restart;
      d.querySelector('#backend').onclick = () => openEnding(o);
    });
}

/** เริ่มใหม่จริง ๆ — หยุดบันทึกอัตโนมัติก่อน ไม่งั้นลูปเฟรมอาจเขียนเซฟทับตอนกำลังรีโหลด */
function restart() {
  if (!clearSave(g.saveSlot)) return showSaveSlotError();
  saveAt = Infinity; g.saveSlot = null;
  sessionStorage.setItem('avegee.fresh', '1');   // เริ่มใหม่แล้วเข้าเกมเลย ไม่ต้องผ่านหน้าปกอีกรอบ
  location.reload();
}

function restartCurrentZone() {
  if (g.zone === 'th' || !g.zoneEntry) return restart();
  const entry = JSON.parse(JSON.stringify(g.zoneEntry));
  const played = {playTimeMs:g.playTimeMs,playTimePartial:g.playTimePartial};
  saveAt = Infinity;
  if (!g.restore(entry)) { saveAt = 0; return; }
  g.zoneEntry = entry;
  Object.assign(g,played);
  g.hp = g.hpMax; g.order = Math.max(72, g.order);
  g.reds = 0; g.yamaDone = false; g.over = null;
  if (!g.save()) { saveAt = 0; return; }
  sessionStorage.setItem('avegee.fresh', '1');
  location.reload();
}

/** โมดัลที่มีพญายมนั่งบัลลังก์อยู่ข้าง ๆ (รูปหายก็ยังอ่านได้) */
function bossModal(title, text, btn = 'รับทราบ') {
  pauseForDlg();
  modal(`<h2>${esc(title)}</h2>
    <div class="boss">
      ${artUrl('hero-boss-profile') ? `<img src="${artUrl('hero-boss-profile')}" alt=""
           onerror="this.onerror=function(){this.remove()};this.src='${artUrl('hero-boss')}';this.classList.add('standee')">`
        : `<img class="standee" src="${artUrl('hero-boss')}" alt="" onerror="this.remove()">`}
      <p style="line-height:var(--leading-body);margin:0;white-space:pre-line">${esc(text)}</p>
    </div>
    <div class="row"><button class="gold" data-close>${esc(btn)}</button></div>`);
}

/** กระทะทองแดง — แพ้พ่อครบสามครั้งเตือนแล้ว ไม่ใช่ Game Over อีกต่อไป (17 ก.ย. 2569)
 *  แค่โชว์ภาพลงทัณฑ์ + บอกให้ไปพักที่ศาลาน้ำชา แล้วปล่อยเล่นต่อทันที ไม่รีเซ็ตโซน */
function openAuthorityWarning() {
  const w=g.pendingWarn; if(!w)return;
  g.pendingWarn=null; g.markHistoryHead(g.zone); g.save();
  const auth=authorityOf(g.zone);
  const en = getLang()==='en';
  if (en) {
    const message = redWarning(w,g.zone);
    bossModal(message.title, message.text, tx('รับทราบ'));
  } else bossModal(`คำตัดสินแดง ${w.n}/${w.of} · ${auth.full}`,
    `${w.text ? `${w.text}\n\n` : ''}${w.n===w.of ? 'หัวหน้าจะตรวจและลงโทษท่านด้วยตนเอง' : `อีก ${w.of-w.n} คำตัดสินแดงติดกัน หัวหน้าจะลงมาด้วยตนเอง`}\nตัดสินได้สีเขียวจะล้างคำตัดสินแดงที่สะสม`, 'รับทราบ');
  if(w.fireball) {
    const hit=document.createElement('div');hit.className='warning-yama';
    hit.innerHTML=`<img src="${heroCry()}" alt="${en?'Yama hit by a fireball':'Yama ถูกลูกไฟ'}" ><img class="warning-fireball" src="img/fx-fireball.webp" alt="${en?'Fireball':'ลูกไฟ'}"><p>HP ${Math.round(g.hp)}/${g.hpMax}</p>`;
    dlg.querySelector('.boss').after(hit);
    playActionCutscene('boss',{image:authorityPunishmentCutscene(g.zone),name:en?'Warning fireball':'ลูกไฟตักเตือน',by:en?HEAD_NAME_EN[g.zone]:auth.full});
    sfx('fire');
  }
  onDlgClose(()=>g.onChange());
}

/** P3/A5 — every verdict receives the zone head's comment; the scene only reports effects already applied.
 *  Queued ahead of the red-streak warning / Yama fight so the words come first; skippable; consumed on open (nothing is granted here). */
function openVerdictScene() {
  const sc = g.pendingVerdictScene; if (!sc) return;
  if (g.pendingVerdict?.id === sc.id) g.pendingVerdict = null;
  g.markHistoryHead(sc.zone); g.pendingVerdictScene = null; g.save();   // Q2: เห็นหัวหน้าสาขาในฉากคำตัดสิน = เปิดการ์ดคู่มือ
  pauseForDlg();
  const en = getLang() === 'en';
  const speaker = en ? HEAD_NAME_EN[sc.zone] || HEAD_NAME_EN.th : sc.speaker;
  const title = en && sc.title.endsWith('ให้ความเห็น') ? speaker + ' reviews the verdict' : tx(sc.title);
  const col = sc.kind === 'blame' ? 'var(--destructive)' : sc.score >= 78 ? 'var(--success)' : sc.score >= 50 ? 'var(--gold)' : 'var(--destructive)';
  const stars = '★'.repeat(sc.stars) + '☆'.repeat(Math.max(0, 5 - sc.stars));
  dlg.innerHTML = `<div class="intro-comic zone-arrival verdict-scene is-${sc.kind}" role="region" aria-label="${esc(title)}">
    <div class="intro-comic-frame">
      <img src="${esc(verdictSceneImage(sc.zone, sc.kind))}" alt="${esc(speaker)}">
      <div class="intro-comic-head"><span>${esc(title)}</span></div>
    </div>
    <div class="zone-arrival-band">
      <div class="intro-comic-caption"><h2>${esc(speaker)}</h2><p class="verdict-line">${esc(verdictText(sc.line))}</p>
        <div class="verdict-stats" style="color:${col}"><span class="verdict-stars">${stars}</span><small>${esc(sc.score)} ${en ? 'points · Justice' : 'คะแนน · ธรรม'} ${esc(sc.tham)}</small></div>
        ${sc.reason ? `<p class="verdict-reason">${esc(verdictText(sc.reason))}</p>` : ''}
        ${sc.reward ? `<div class="verdict-reward">${esc(verdictText(sc.reward))}</div>` : ''}</div>
      <div class="intro-comic-controls"><button class="gold" data-verdict-scene-done>${en ? 'Continue' : 'รับทราบ · ข้าม'}</button></div>
    </div>
  </div>`;
  openDlg('intro-comic-dialog verdict-dialog');
  prepareComicImages(dlg);
  // FB2-8: when the zone head's cutscene fails to load (seen on Pae's phone-side deploy) the old fallback dropped the 512x512 throne sprite into the
  // 16:9 frame at full size ("wrong picture, wrong ratio"). Retry once with a cache-buster, then show that same sprite at its own ratio, contained.
  { const img = dlg.querySelector('.verdict-scene .intro-comic-frame > img'); let tried = 0;
    if (typeof img?.addEventListener === 'function') img.addEventListener('error', () => {
      const base = img.getAttribute('src') || '';
      if (tried++ === 0) { img.src = `${base}${base.includes('?') ? '&' : '?'}retry=${Date.now()}`; return; }
      if (img.dataset.fallback) return;
      img.dataset.fallback = '1'; img.parentElement.classList.add('is-fallback'); img.src = artUrl('hero-boss');
    }); }
  dlg.querySelector('[data-verdict-scene-done]').onclick = () => dlg.close();
  onDlgClose(() => g.onChange());
}

function openDadPunish(p) {
  pauseForDlg();
  const scene = punishmentScene(g.zone, stBg('krata'));
  modal(`<div class="punish-stage" data-effect="${scene.effect}" style="--stage-ratio:${scene.ratio > 1 ? scene.ratio : '16/8.7'};--punish-bg:url('${esc(scene.background)}');--scene-ratio:${scene.ratio};--pot-x:${scene.x * 100}%;--pot-y:${scene.rim * 100}%;--hero-width:${scene.width * 100}%;--hero-height:${scene.height * 100}%">
      <div class="punish-room">
        <div class="punish-yama"><img src="${heroCry()}" alt="${esc(t('punish.heroAlt'))}"></div>
        <div class="punish-pot-front" aria-hidden="true"></div>
        <div class="punish-flames" aria-hidden="true"><i></i><i></i><i></i></div>
      </div>
      <div class="punish-vignette"></div>
      <div class="punish-title"><small>${esc(t('punish.heading'))}</small><b>${esc(getLang() === 'th' ? p.title : t('punish.title'))}</b></div>
      <div class="punish-dad"><img src="${artUrl('hero-boss')}" alt="${esc(getLang()==='en'?HEAD_NAME_EN[g.zone]:g.zone === 'th' ? 'พญายม' : authorityOf(g.zone).title)}"><span>${esc(t('punish.quote'))}</span></div>
    </div>
    <div class="punish-copy"><p>${esc(getLang() === 'th' ? p.text : punishmentText(p.text))}</p>
      <div class="hint">${esc(t('punish.recover').replace('{hp}', Math.max(0, Math.round(g.hp))))}</div>
      <div class="row"><button class="gold" data-close data-punish-done disabled>${esc(t('punish.serving'))}</button></div>
    </div>`, d => {
      d.classList.add('punish-scene');
      const b = d.querySelector('[data-punish-done]');
      const generation=dlgGen;
      // FB8-T3 T2c: the picture first, then what was said is the talk scene (it was a window that closed by itself)
      setTimeout(() => { if (dlgGen===generation && b?.isConnected) dadPunishTalk(p); }, 2400);
      onDlgClose(()=>g.onChange());
    });
}

const HEAD_NAME_EN = { th:'Lord Yama', asia:'Zhao Wen', west:'Halvar', cyberhell:'Nexar' };
/** FB8-T3 T2c: the head of the zone says the sentence, then what happened is told; the recovery note stays on the last page. Nothing here changes the punishment. */
function dadPunishTalk(p) {
  const en = getLang() === 'en', head = en ? HEAD_NAME_EN[g.zone] || HEAD_NAME_EN.th : authorityOf(g.zone).title;
  talkWindow([`${head}: ${t('punish.quote')}`, en ? t('punish.explanation') : p.text], { title:t('punish.heading'),
    extraHtml:`<div class="hint">${esc(t('punish.recover').replace('{hp}', Math.max(0, Math.round(g.hp))))}</div>` });
  onDlgClose(() => g.onChange());
}

function guideCards(html) {
  const template = document.createElement('template'); template.innerHTML = html;
  const title = template.content.querySelector('h3');
  const heading = title?.textContent || 'สิ่งที่ควรรู้'; title?.remove();
  for (const p of template.content.querySelectorAll('p')) {
    const tile=document.createElement('div');tile.className='guide-tile';tile.innerHTML=p.innerHTML;p.replaceWith(tile);
  }
  // Use the regional portrait, falling back to the keeper's standing art.
  for (const slot of template.content.querySelectorAll('[data-profile-slot]')) {
    const src = crewArt({ k:slot.dataset.profileSlot }, '-profile');
    if (src) slot.innerHTML = `<img class="guide-portrait" src="${esc(src)}" alt="" loading="lazy" onerror="this.remove()">`;
  }
  const content = template.innerHTML;
  return `<section class="guide-card"><h3>${esc(heading)}</h3>${content}</section>`;
}
function openHelp(initialTab = 'guide', fromTrial = false, caseGuide = '') {
  const clockGuide = guideHtml(clockGuideSource);
  const html = `<div class="help-source" hidden><h2>วิธีเล่น</h2>
    <p style="line-height:var(--leading-body);font-size:var(--text-sm)">
    ท่านคือยมบาทมือใหม่ที่พ่อส่งมาคุมนรกโซนไทย งานคือ <b>พิพากษาให้ตรงกรรม</b> ไม่ใช่ลงโทษให้แรงที่สุด<br>
    <span style="color:var(--muted-foreground);font-size:var(--text-xs)">
    ${esc(t('hud.bookTip'))}</span></p>

    <div class="tline"><b>สามแถบที่ต้องดูตลอด</b><div>
      ❤️ <b>บารมี</b> = ชีวิตของท่าน หมดแล้วพญายมลงมาเอง ·
      ⚖️ <b>ระเบียบ</b> = คูณรายได้ทุกคดี แตะ 0 หลังโดนเตือนครบสามครั้ง พญายมลงมาเอง ·
      ☠️ <b>กรรมท่าน</b> = บาปที่ตกใส่ตัวเอง เต็ม 100 พญายมลงมาเอง<br>
      <b>กดที่แถบไหนก็ได้บนหัวเรื่อง</b> เพื่อดูว่ามันขึ้นลงเพราะอะไร และหมดแล้วเกิดอะไร</div></div>

    <ol style="line-height:var(--leading-body);font-size:var(--text-sm);padding-left:1.2em">
      ${getLang()==='en' ? handbookBasics({guard:esc(guardName(g.zone,'en')),tower:esc(t('unlock.towerWhen')),relief:KARMA_RELIEF}) : `
      <li><b>ทีมของท่าน</b> — <b>นิรา</b> จะอ่านสำนวนให้ท่าน และแค่คอยช่วยอยู่ด้านหลัง (ไม่รับเวรลงทัณฑ์) ·
          <b>ทัณฑ์</b> คือผู้คุมคนเดียวที่มีตอนเริ่ม · ถ้าคนไม่พอให้จ้างยมทูตเพิ่ม</li>
      <li><b>เดิน</b> — คลิกที่พื้น หรือกด WASD / ลูกศร ·
          ลงธารลาวาหรือแม่น้ำวิญญาณไม่ได้</li>
      <li>อ่านสำนวนจากหมุด 📜 เหนือหัว<b>นิรา</b> และคำแก้ตัวจากหมุด 💬 เหนือหัววิญญาณ (ชี้เมาส์ หรือแตะ)</li>
      <li value="5"><b>กระจกวิเศษมีจำนวนจำกัด</b> — ใช้แล้วหมดไป ชนะเทวดาทดสอบได้เพิ่ม 1 บาน เลื่อนขั้นแล้วมีเติมให้ (ตั้งแต่ขั้น 5 เติมเต็ม)
          และเติมเพิ่มได้ที่<b>หอส่องกรรม</b> · ${esc(t('unlock.towerWhen'))} · ด้วยมินิเกมสะท้อนแสง: วางกระจกแล้วหมุนองศาให้แสงไปถึงกระจกวิเศษบนแท่น
          ค้างไว้จนได้ครั้งละ 1 บาน ต้องรอ 5 วาระก่อนเติมครั้งถัดไป ไม่ใช่เติมได้ไม่จำกัด</li>
      <li><b>คำตัดสินไม่จบที่คดีนั้น</b> — ส่งไปสถานที่ไม่ตรงกรรม เขาอาจยังไม่สำนึกและกลับไปก่อเรื่องต่อ
          แล้ว<b>กลับมายืนหน้าแท่นอีกครั้ง</b>พร้อมสำนวนที่หนากว่าเดิม (มีป้าย ↩️ ในคิว)</li>
      <li>จบเกมแล้วนิราจะวาง<b>แฟ้มชื่อของท่านเอง</b>ไว้ — เปิดอ่านได้จริง
          ข้างในคือทุกคำตัดสินที่ผิดพลาดและวิญญาณที่กลับมาอีกครั้ง</li>
      <li><b>สถานีที่มี = สำนวนที่จะได้รับ</b> — โซนนี้รับได้เฉพาะกรรมที่ท่านมีที่ลง
          มีแต่กระทะทองแดง ก็มีแต่คดีฉ้อโกงกับมัวเมา · สร้างป่าดาบเพิ่ม คดีฆ่า/ทำร้ายกับวจีทุจริตถึงจะเริ่มเข้าคิว
          · สถานีลงทัณฑ์<b>ปลดล็อกตามเหตุการณ์และจำนวนคดีในโซนแรก</b> แนะนำสร้างศาลาน้ำชา แล้วตามด้วยป่าดาบและประตูสวรรค์เมื่อปลดล็อก
          สถานีที่ยังล็อกจะแสดงเงาและป้ายบอกเงื่อนไข
          (แท็บ <b>ก่อสร้าง</b> บอกไว้ทุกหลังว่าสร้างแล้วเปิดแนวไหน)</li>
      <li><b>เลื่อนขั้นด้วย EXP</b> — พญายมให้ดาว 0–5 ดวงทุกคดี ทุกคำตัดสินได้ EXP ตามคะแนน
          ทุกศึกที่ชนะก็ได้ EXP สะสมถึงเกณฑ์แล้วเลื่อนขั้น · ห้าดาวยัง<b>ลดกรรมของท่าน</b>ให้ด้วยครั้งละ ${KARMA_RELIEF.star5}</li>
      <li><b>ตัดสินผิด = พญายมเตือน</b> — คะแนนต่ำกว่า 50 นับเป็นคำตัดสินแดง ความแรงมีผลต่อเวลาและสีของวิญญาณ · บารมีหมดแล้วพญายมลงมาเอง
          ส่งท่านลงกระทะทองแดง กลับมาด้วยบารมี 1 (ไม่จบเกม) ·
          เติมบารมีด้วย<b>กล่องยา</b>ที่ซื้อได้จากพ่อค้านรก หรือนอนพักที่ศาลาน้ำชา</li>
      <li><b>กรรมท่านลดได้</b> — ห้าดาว · มอบ<b>ดอกบัว</b>ให้บุญที่ประตูสวรรค์
          (ได้เป็นของรางวัลเมื่อปราบเปรตหรือศัตรู หรือซื้อจากพ่อค้านรก) ·
          หรือสร้าง<b>ศาลาน้ำชา</b>แล้วบูชาดอกบัวที่แท็บก่อสร้าง (${KARMA_RELIEF.lotusCost} เบี้ย ลด ${KARMA_RELIEF.lotusCut})</li>
      <li>ทุก ๆ ไม่กี่คดีจะมี <b>เปรต</b> ขึ้นมาก่อกวน (กรรมท่านยิ่งสูงยิ่งมาถี่) ปล่อยไว้ระเบียบตกเรื่อย ๆ —
          <b>ต้องกดเข้าไปสู้ในฉากต่อสู้ทุกครั้ง</b> — ใช้ปุ่ม <b>⚔️</b> ที่แถบล่าง · กด <b>เว้นวรรค</b> · หรือคลิกที่ตัวมัน<br>
          ไม่มีการฟาดฟรีหรือขว้างลูกไฟบนแผนที่ · อีกทางคือจ้าง<b>${guardName(g.zone)}</b>ให้ไล่ปราบแทน</li>
      <li><b>เร่งทัณฑ์ด้วยมินิเกม</b> — เปิดห้องสถานีแล้วกดปุ่มมินิเกมของสถานีนั้น ·
          กระทะ "เร่งไฟ" (ต้องมีวิญญาณกำลังรับทัณฑ์ในกระทะ) ชนะแล้วเวลาโทษที่เหลือลด 20% พักปุ่ม 20 วินาที ·
          โลกันตนรก "เพิ่มความเย็น" และลานตรากตรำ "วัดพละกำลัง" ชนะแล้วสถานีเร็วขึ้นขั้นละ 12% สูงสุด 5 ขั้น แล้วต้องรอก่อนเล่นซ้ำ</li>
      <li><b>กดตัวละครหรือวิญญาณบนฉาก</b> แล้วดูรายละเอียดที่แผง <b>ข้อมูล</b> ด้านขวา —
          <b>คดีที่ปิดแล้วจะเฉลยความจริงทั้งหมด</b>ว่าเราตัดสินถูกหรือพลาดตรงไหน</li>
      <li>บางคดี<b>ถูกกับผิดปนกัน</b> จนสำนวนด้านเดียวตัดสินไม่ได้ — พวกนี้ต้องใช้พลังก่อน</li>
      <li><b>ยมทูตแต่ละคนหิวได้</b> — ก่อนมีโรงอาหาร ซื้อเสบียงจากพ่อค้าแล้วให้ผ่านปุ่ม <b>จัดทีม</b>
          ชนะบอสชายแดนโซน 1 แล้วจึงสร้างโรงอาหารได้ · จ้างคนงานที่นิรา แล้วกำหนด <b>พ่อครัว</b> และ <b>คนเสิร์ฟ</b> ที่โรงอาหาร
          พ่อครัวใช้เสบียงปั้นข้าวและซื้อเสบียงเพิ่มอัตโนมัติเมื่อใกล้หมด (ต้องมีเบี้ยกรรม) คนเสิร์ฟเดินส่งให้คนที่หิวที่สุดก่อน หรือเลือกส่งเฉพาะคน · หลายคนส่งได้เร็วขึ้น
          หลังสร้างโรงอาหารแล้ว ปุ่มให้ข้าวใช้คลังพร้อมเสิร์ฟ หรือสั่งเดินไปกินได้จากจัดทีม พร้อมดู HP ความอิ่ม จัดทีมต่อสู้ กำหนดหน้าที่ และสั่งพักศาลาน้ำชา
          นิราใช้จ้างและจัดการภารกิจ พ่อค้าใช้ซื้อของ · เพลิงไม่ปรุงอาหารแล้ว</li>
      `}
      <li><b>${esc(t('guide.foreman.title'))}</b> — ${esc(t('guide.foreman.p1'))} · ${esc(t('guide.foreman.p2'))} · ${esc(t('guide.foreman.p3'))} · ${esc(t('guide.foreman.p4'))}</li>
      ${sentencingChapters.filter(ch => ch !== sentenceColorGuide).map(ch => `<li>${guideHtml(ch)}</li>`).join('')}${clockUnlocked() ? `<li>${clockGuide}</li>` : ''}
    </ol>
    <p style="font-size:var(--text-xs);color:var(--muted-foreground)">เกมบันทึกเองอัตโนมัติทุกไม่กี่วินาที ปิดแล้วเปิดใหม่เล่นต่อได้</p></div>
    <div class="help-reader"></div>`;
  const render = d => {
      const source = d.querySelector('.help-source');
      for (const duplicate of source.querySelectorAll('[data-handbook-duplicate]')) duplicate.remove();
      let number = 0;
      const items = [...source.querySelectorAll('ol > li')].map(li => {
        number = li.value || number + 1;
        return {html:li.innerHTML, number};
      });
      const intro = getLang()==='en' ? `<h2>How to play</h2>
        <p>Your father sent you to govern the Thai underworld. Match each verdict to the soul's deeds. The harshest sentence is rarely the fairest.</p>
        <div class="tline"><b>Watch three meters</b><div>❤️ <b>HP</b> keeps you alive. ⚖️ <b>Order</b> affects your earnings per case. ☠️ <b>Your karma</b> tracks your own misdeeds. Your father intervenes if HP runs out, Order falls to zero after three warnings, or your karma reaches 100. Tap a meter to learn more.</div></div>
        <p>The game saves automatically every few seconds.</p>` : `<h2>วิธีเล่น</h2>${source.querySelector('h2 + p').outerHTML}
        ${source.querySelector('.tline').outerHTML}${source.querySelector('ol + p').outerHTML}`;
      const reader = d.querySelector('.help-reader'); reader.repaintLanguage=()=>render(d);
      const guideHtml = `${intro}<div data-gp-root></div><div class="guide-card-grid">${items.map(({html, number}) =>
        guideCards(`<h3>${number}. ${html.includes('<h3>') ? html.match(/<h3>(.*?)<\/h3>/s)[1].replace(/^\d+\.\s*/, '') : (html.match(/<b>(.*?)<\/b>/s)?.[1] || 'วิธีเล่น')}</h3>${html.replace(/<h3>.*?<\/h3>/s, '')}`)).join('')}</div>${caseGuide}${historyHtml()}`;
      reader.innerHTML = `<div class="quest-help-tabs" role="tablist" aria-label="${tx('หนังสือคู่มือ')}"><button type="button" id="help-guide-tab" role="tab" aria-controls="help-guide-panel" data-help-tab="guide">${tx('วิธีเล่น')}</button><button type="button" id="help-quests-tab" role="tab" aria-controls="help-quests-panel" data-help-tab="quests">${tx('ภารกิจ')}</button></div><section id="help-guide-panel" class="quest-help-panel" role="tabpanel" aria-labelledby="help-guide-tab">${guideHtml}</section><section id="help-quests-panel" class="quest-help-panel" role="tabpanel" aria-labelledby="help-quests-tab">${questJournalHtml(g,trackedQuestId)}</section>`;
      // FB3-MN1: the five handbook pages; pages 4 (lamp) and 5 (a seized city) stay shut until the story has got there
      mountGuidePages(reader.querySelector('[data-gp-root]'), { lang:getLang(), t, art:k => artUrl(k) || '', stationImg:k => wideStationRoom(g.zone, k)?.image || wideStationRoom('th', k)?.image || artUrl(`BG-${k[0].toUpperCase()}${k.slice(1)}`, 'webp') || '',
        unlocked:{ lamp:LAMP.lampOwned(g), seized:seizedActive(g) || g.zoneEvents?.cyberhell?.signalClose === 'cleared' } });
      const select=tab=>{initialTab=tab;for(const button of reader.querySelectorAll('[data-help-tab]')){const on=button.dataset.helpTab===tab;button.setAttribute('aria-selected',String(on));button.tabIndex=on?0:-1;reader.querySelector('#help-'+button.dataset.helpTab+'-panel').hidden=!on;}};
      reader.querySelectorAll('[data-help-tab]').forEach(button=>{button.onclick=()=>select(button.dataset.helpTab);button.onkeydown=event=>{const tabs=[...reader.querySelectorAll('[data-help-tab]')],index=tabs.indexOf(button);let next=null;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;if(next!==null){event.preventDefault();select(tabs[next].dataset.helpTab);tabs[next].focus();}};});
      select(initialTab==='quests'?'quests':'guide');
      reader.querySelectorAll('[data-journal-quest]').forEach(button => button.onclick = () => {
        if (fromTrial) d.close();
        openQuests(button.dataset.journalQuest);
      });
      reader.querySelectorAll('[data-track-quest]').forEach(button => button.onclick = () => {
        trackedQuestId = button.dataset.trackQuest;
        updateQuestTracker();
        initialTab = 'quests';
        render(d);
      });
  };
  if (!fromTrial) {
    modal(html, render, 'help-modal');
    return;
  }
  const guide = document.createElement('dialog');
  guide.className = 'help-modal';
  guide.setAttribute('aria-label', t('trial.guideBook'));
  guide.innerHTML = html + `<button type="button" class="modal-corner-close" aria-label="${esc(t('common.close'))}">${CLOSE_IMG}</button>`;
  guide.querySelector('.modal-corner-close').onclick = () => guide.close();
  document.body.append(guide);
  const closeGuide = () => guide.close();
  dlg.addEventListener('close', closeGuide);
  guide.addEventListener('close', () => {
    dlg.removeEventListener('close', closeGuide);
    guide.remove();
    dlg.querySelector('#t-guide')?.focus();
  }, { once:true });
  render(guide);
  guide.showModal();
}

// ---------- Phase 3 · หน้าต่างมินิเกม ----------
// เจ้าของสั่งไว้ 7 ก.ย. 2569 ว่าทั้งไต่สวนและต่อสู้ต้องเป็น "หน้าต่างเด้งขึ้นมา
// เหมือนเกม Turn-based RPG มีโปรไฟล์ทั้งสองฝ่าย และมีตัว SD ยืนอยู่"
// สองหน้าต่างจึงใช้แถบ .duel ตัวเดียวกัน ต่างกันแค่ของที่อยู่ข้างล่าง

/** เปิดกล่องโมดัลแบบ "ชนกับของเดิมไม่ได้"
 *  <dialog>.showModal() บนกล่องที่เปิดอยู่แล้วจะโยน InvalidStateError แล้วเงียบไปเลย
 *  ผลคือหน้าต่างมินิเกมเปิดไม่ติดและปุ่มข้างในไม่ผูก handler — ตัวที่ชนบ่อยที่สุดคือ
 *  โมดัลบทเรียนของพญายม ซึ่งเด้งพอดีตอน g.fights ขยับจาก 0 เป็น 1 (เจอ 8 ก.ย. 2569) */
let dlgGen = 0, storyVerdictAudio = null;
function openDlg(cls = '') {
  storyVerdictAudio?.abort();
  // event 'close' ของ <dialog> ยิงแบบ async — ปิดกล่องเก่าแล้วเปิดกล่องใหม่ทันที
  // ตัว handler ของกล่องเก่าจะมาทำงาน "หลัง" กล่องใหม่เปิดไปแล้ว แล้วไปลบ class
  // และคืนค่า paused ของกล่องใหม่ทิ้ง (เจอ 8 ก.ย. 2569: ห้องสอบสวนเปิดมาแต่หน้าตาเป็นกล่องธรรมดา)
  // ตัวนับรุ่นแก้ตรงนี้ — handler เก่าเช็คแล้วรู้ว่าไม่ใช่รุ่นตัวเอง ก็ถอยออกไปเงียบ ๆ
  dlgGen++;
  if (dlg.open) dlg.close();
  dlg.className = cls;
  syncStageChrome();
  try { dlg.showModal(); return true; }
  catch (e) { console.error('[อเวจี] เปิดกล่องไม่ได้', e); return false; }
}

/** พักเกมไว้ระหว่างมีกล่องเปิดอยู่ — ตัวจัดการตัวเดียวของทั้งไฟล์
 *
 *  ของเดิมแต่ละกล่องจำ `was = g.paused` ของตัวเอง แล้วคืนค่านั้นตอนปิด ซึ่งพังเมื่อ
 *  กล่องถูก "แทนที่" ด้วยกล่องใหม่ (openDlg เขียนทับ innerHTML ไม่ได้ยิง close):
 *  กล่องใหม่จะจำค่าที่กล่องเก่าตั้งไว้ = พัก แล้วคืนค่า "พัก" ให้ตอนปิด
 *  เกมจึงค้างถาวรโดยหน้าตาเหมือนกำลังเล่นอยู่ — ทัณฑ์ 0% ยมทูตยืนนิ่ง
 *  (เจ้าของเจอ 8 ก.ย. 2569 · ก่อนหน้านั้นไม่มีใครสังเกตเพราะเกมเริ่มมาแบบพักอยู่แล้ว)
 *
 *  ตอนนี้จำค่าไว้ที่เดียวตอนกล่อง "ใบแรก" เปิด แล้วคืนตอน <dialog> ปิดจริง ๆ
 *  กล่องจะสลับกันกี่ใบระหว่างนั้นก็ไม่กระทบ */
let userPaused = false;      // ผู้เล่นกดปุ่มพักเอง — อย่างเดียวที่ทำให้เกมพักค้างได้
let autoPausePending = false;
function pauseForDlg() { if (!g.paused) { g.paused = true; updatePlay(); } }

/** ไม่มีกล่องเปิดค้างแล้ว = กลับไปเป็นไปตามที่ผู้เล่นสั่งไว้
 *
 *  **ห้ามกลับไปใช้วิธี "จำค่า paused ตอนเปิดแล้วคืนตอนปิด"** — พลาดครั้งเดียวเกมค้างถาวร
 *  เพราะกล่องใบถัดไปจะไปจำค่าที่ค้างนั้นต่อ แล้วคืนค่าค้างให้ตลอดไป
 *  (ไล่จับกันมาสามรอบวันที่ 8 ก.ย. 2569) ตอนนี้ความจริงมีแหล่งเดียวคือ userPaused
 *
 *  **และห้ามผูกกับ event 'close' ของ <dialog>** — เบราว์เซอร์ไม่ยิง close เลยตลอดเวลาที่
 *  แท็บไม่ได้อยู่หน้าจอ ผูกไว้เมื่อไหร่ = สลับแท็บกลางกล่องแล้วเกมค้างพัก
 *  เช็คจากตัวจับเวลาแทน · ได้ผลพลอยได้: ตอนกล่องแค่ "ถูกแทนที่" ด้วยใบใหม่
 *  (openDlg close แล้ว showModal ในจังหวะเดียวกัน) dlg.open ยังเป็น true อยู่ จึงไม่คืนผิดจังหวะ */
function releaseDlgPause() {
  if (g.assetsLoading || dlg.open || pauseDlg.open || g.bossWalk || g.over || g.paused === userPaused) return;
  g.paused = userPaused; updatePlay();
}
dlg.addEventListener('close', () => setTimeout(releaseDlgPause, 0));   // ทางลัดให้ไวขึ้นเฉย ๆ

/** ผูก handler ตอนปิด ที่จะทำงานเฉพาะกล่อง "รุ่นปัจจุบัน" เท่านั้น */
function onDlgClose(fn) {
  const gen = dlgGen;
  const h = () => {
    if (dlg.open && gen === dlgGen) return; // queued close from the dialog we just replaced
    dlg.removeEventListener('close', h);
    if (gen !== dlgGen) return;         // กล่องถูกแทนที่ไปแล้ว — ไม่ใช่เรื่องของ handler ตัวนี้
    fn();
  };
  dlg.addEventListener('close', h);
}

// ---------- MUS1: which song plays ----------
/** Every place that goes back to "the music of the moment" comes through here: the fight that is on, otherwise the zone (bgm-pick.js).
 *  Back in the zone, the next ordinary fight song is fetched while nothing else is going on. */
function sceneMusic(keep = null) {
  const key = bgmFor(g, keep);
  if (isZoneBgm(key)) warmBgmFile(nextBattleBgm());
  return bgm(key);
}
/** The ferry and the border gates change zone under a zone song: the song follows (any other song is left alone). */
function followZoneMusic() {
  const cur = currentBgm();
  if (isZoneBgm(cur) && !g.battle && cur !== bgmFor(g)) sceneMusic();
}
/** A tender cutscene (bgm-pick.js STORY_BGM) takes bgm-story while its window or overlay is up, then the music of the moment comes back. */
let storyWatch = 0;
function storyMusic(root, story) {
  if (!isStoryBgm(storyKeyOf(story))) return;
  const gen = dlgGen;
  let gone = 0;
  bgm('bgm-story');
  clearInterval(storyWatch);
  storyWatch = setInterval(() => {
    if (gen === dlgGen && dlg.open && (root === dlg || root.isConnected)) { gone = 0; return; }
    if (++gone < 3) return;   // the next page of the same story opens within a moment
    clearInterval(storyWatch); storyWatch = 0;
    if (currentBgm() === 'bgm-story') sceneMusic();
  }, 250);
}

/** เวที Turn-based RPG — ใช้ร่วมกันทั้งห้องสอบสวนและฉากต่อสู้
 *  ฉากหลังคือ img/BG-Turn-Base.webp (เจ้าของวาดมาให้ 8 ก.ย. 2569)
 *  ไม่มีไฟล์ก็ยังใช้ได้ พื้นหลังจะเป็นสีทึบตาม token แทน
 *  hp = null → โหมดสอบสวน (ไม่มีหลอดเลือด) · hp = ออบเจ็กต์ฉากต่อสู้ → โชว์หลอด */
const crewBattleKey = c => c.k === 'guard' ? 'guard' : c.k === 'summon' ? `summon-${c.summonKey}` : g.isFinalBattle() ? c.id : c.k;   // FB3-EV5: a helper called from the lamp is its own member (key per helper)
const allyPoseKey = (c, mode) => {
  if (c.id === 'you') return `yama:${battleHeroStyle()}`;
  if (c.guestGuide) return bossGuidePoseKey(c);
  if (c.summoned) return mode === 'attack' ? summonAttack(c.summonKey)?.sheet : null;
  return teamPoseKey(`crew:${c.k === 'nira' ? g.zone : c.homeZone || g.zone}:${c.k}`, mode);
};
/** FB2-15: the time-rewind clock is only described once the player owns it (same test the battle item menu uses) */
/** FB6 EV10: where the drawn figure of a pose canvas begins (screen rect), read from a small copy; null when there is no visible canvas or nothing on it yet. */
function poseTop(cv, rectOf) {
  if (!cv?.width || getComputedStyle(cv).display === 'none') return null;
  const r = rectOf(cv), N = 64, small = document.createElement('canvas'); small.width = small.height = N;
  const c = small.getContext('2d', { willReadFrequently:true }); c.drawImage(cv, 0, 0, N, N);
  const a = c.getImageData(0, 0, N, N).data;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (a[(y * N + x) * 4 + 3] > 60) return { t:r.top + y / N * r.height, l:r.left, r:r.right };
  return null;
}
const clockUnlocked = () => !!(g.abilities?.cooldownClock || g.inventory?.cooldownClock);
const summonIconUrl = helper => revisedImageUrl(helper?.art?.icon || '');
const crewArt = (c, pose = '') => c.k==='summon'
  ? ((pose === '-profile' && summonIconUrl(LAMP.summonerOf(c.summonKey))) || LAMP.summonerOf(c.summonKey)?.art?.battle)   // FB3-EV5: the helper's own drawing (img/summon/battle-<key>.webp · icon-<key>.webp) - saved under that name it replaces the placeholder
  : c.k==='guide'
  ? (c.artKey ? artUrl(c.artKey + (pose === '-profile' ? '-profile' : ''), 'png', c.homeZone)
    : c.homeZone === 'th' ? 'img/zone-boss-guide-v2.webp' : artUrl('zone-boss','png',c.homeZone))
  // FB8 MN2: Nira's actor belongs to every zone (homeZone 'global'), so she wears the outfit of the zone on screen
  : artUrl('crew-' + c.k + pose, 'png', c.homeZone === 'global' ? null : c.homeZone) || artUrl('crew-' + c.k, 'png', c.homeZone === 'global' ? null : c.homeZone);
const damageNumber = (side,v) => v>0 ? `<span class="dmg ${side}">−${v>900?'∞':v}</span>` : '';
function battleTurnOrderHtml(b) {
  if(!b.turnQueue||b.over)return '';
  const units=g.battleTimeline(),currentRound=b.turnQueue.round;
  const portrait = u => {
    const c=g.battleActors().find(a=>a.id===u.id);
    return u.side==='foe' ? (bossProfileOverride(u.k,g.zone)||storyFoeArt(u.k)) : u.id==='you'?artUrl('hero-yama-profile'):crewArt(c || {k:u.k},'-profile');
  };
  const render=(list,next)=>`<section class="${next?'timeline-next':'timeline-active'}"><small>${tx(next?'ลำดับถัดไป / Next':'รอบ '+currentRound+' / Turn')}</small><ol class="battle-turn-queue" aria-label="${tx(next?'ลำดับถัดไป':'ผู้ที่กำลังลงมือ')}">${list.map(u=>`<li class="${u.side} ${next?'':'current'}" title="${esc(txName(u.name))}"><img src="${esc(portrait(u))}"${fighterPicture(portrait(u))} alt="${esc(txName(u.name))}"><b>${esc(txName(u.name))}</b></li>`).join('')}</ol></section>`;
  return `<div class="battle-timeline">${render(units.slice(0,1),false)}${render(units.slice(1,6),true)}</div>`;
}

/** L2: shield over the head / on the portrait of whoever is in the defend stance.
 *  Real art goes in img/ui/icon-defend-shield.webp (see Output/Toby note); until it exists the CSS shield underneath shows. */
function defendShieldHtml() {
  // No <img> inside: fitBattleSprites() treats every <img> in the squad/fig as a sprite. Art swap is CSS-only (class set below).
  return `<span class="defend-shield" role="img" aria-label="${esc(t('battle.defend.on'))}" title="${esc(t('battle.defend.on'))}"></span>`;
}
{ const im = new Image(); im.onload = () => document.documentElement.classList.add('defend-shield-art'); im.src = 'img/ui/icon-defend-shield.webp?v=dr1b1-icons'; }

function frontierPhase(wave) {
  const total = ZONE_EVENTS.th.find(x => x.k === 'frontierBreach').waves.length;
  // The English objective and foe cards count the boss separately.
  if (getLang() === 'en' && wave === total) return t('event.frontierBreach.bossSub');
  return t('event.frontierBreach.wave', { wave, total:getLang() === 'en' ? total - 1 : total });
}

function battleStatusHtml(actor, options = {}) {
  const states = battleStatuses(actor, options);
  const label = s => s.key === 'warn' ? esc(tx(`⚠ ${pickText(s.label, getLang()) || tx('ท่าไม้ตาย')}`)) : esc(t('battle.status.' + s.key, {n:s.n}));      // BOSS-SKILLS: the warning tag shows the move's own name
  return states.length ? `<span class="battle-state-tags">${states.map(s => `<em data-battle-status="${s.key}">${label(s)}</em>`).join('')}</span>` : '';
}
/** FB3-EV5: extra classes of a helper standing in the team - arriving (first ~0.9 s), leaving (farewell effect) - and nothing for everybody else. */
const summonMemberClass = c => c.k !== 'summon' ? '' : ` summon-member${c.leaving ? ' is-leaving' : Date.now() < (c.at || 0) ? ' summon-wait' : Date.now() - (c.at || 0) < 900 ? ' summon-arrive' : ''}`;   // summon-wait: the lamp cutscene is still on (the member steps out of the light when it fades)
/** FB3-EV5: how many acts a standing helper has left, printed under its name (3/3 -> 0/3). */
const summonActsHtml = c => `<em class="summon-acts" data-summon-acts="${c.left}">${esc(lt('helper.acts', { n:c.left, max:LAMP.HELPER_ACTS }))}</em>`;
function arena(title, foe, hp, act, closable, fx, helper, controls = '', squad = []) {
  const selectedId = selectedVisibleFoeId(hp);
  // act = { lunge:'you'|'foe', struck:'you'|'foe' } — ใครพุ่ง ใครโดน ในจังหวะนี้
  const cls = side => (act && act.lunge === side ? ' lunge' : '') + (act && act.struck === side ? ' struck' : '');
  // fx = { key, side } เอฟเฟกต์ตอนลงมือ · hp.dmg = เลขความเสียหายรอบล่าสุด
  const fxAt = side => {
    if (fx?.key === 'summonCall') return '';   // FB3-EV5: calling a helper from the lamp has no slash / claw effect (the lamp cutscene carries it)
    if (!fx || fx.side !== side || fx.key === 'defend') return '';
    if(side==='you'&&fx.key==='health'&&fx.recipient&&fx.recipient!=='you')return '';    // L2: defending is a stance, not an attack — no slash/claw effect
    const d = FX_OF[fx.key] || FX_OF.atk;
    return `<img class="fx" src="${revisedImageUrl(`img/${d.img}.webp`)}" alt=""
      onerror="this.onerror=null;this.outerHTML='<span class=&quot;fx glyph&quot;>${d.glyph}</span>'">`;
  };
  const shieldAt = id => {
    const protection = hp?.protection?.[id];
    const bell = protection?.goldenBell && protection.shield > 0 && !hp.fallen?.includes(id);
    if (bell) {
      const label = esc(LAMP.summonerMoveName('kumanthong', getLang()));
      return `<span class="defend-shield" role="img" aria-label="${label}" title="${label}"></span>`;
    }
    return hp?.defending?.[id] ? defendShieldHtml() : '';
  };
  const dmgAt = damageNumber;
  const bar = (v, max, cls, label) => hp === null ? '' : `
    <span class="hpbar ${cls}"><i style="width:${Math.max(0, Math.min(100, 100 * v / max))}%"></i></span>
    <span class="hpn">${tx(label)} ${Math.round(v)} / ${max}</span>`;
  // ท่าลงทัณฑ์เฉพาะจังหวะที่เราลงมือใส่เขา — ใช้ของบำรุง (fx ลงที่ตัวเอง) ยังยืนท่าเดิม
  // ข้อ C คุณเป้ 24 ก.ย. 2569 — img/hero-yama-atk.webp วาดหันขวา (ยื่นมือ/ชกไปทางขวา) มาแต่ต้นอยู่แล้ว
  // ต่างจากท่ายืน hero-yama.webp ที่หันหน้าเข้ากล้องตรง ๆ (สมมาตร ไม่มีทิศ) ซึ่งเป็นภาพที่กฎ
  // .fig.you img{transform:scaleX(-1)} ถูกตั้งไว้รองรับแต่แรก (คอมเมนต์ heroFace ด้านบน) — กฎเดียวกันนั้น
  // ไปพลิกท่าโจมตีที่หันขวาอยู่แล้วให้กลับไปหันซ้ายโดยไม่ตั้งใจ ต้องแยกกันคนละเงื่อนไข ไม่ใช่ flip รวด
  // ข้อ A ชุด 13 คุณเป้ 26 ก.ย. 2569 — ยมทูตโจมตี ไม่ใช่ยมบาทน้อย: ตอนก่อนหน้านี้ท่านฟาดของยมทูต
  // ก็ยังสลับไปใช้ท่าโจมตีของยมบาทน้อยเองเหมือนยมบาทน้อยเป็นคนตี (fx.crew ไม่เคยถูกเช็ค) ดูเหมือนยมบาทน้อย
  // ทำท่าโจมตีแทนทุกครั้ง แก้โดยกันไว้ว่าถ้าเป็นตาของยมทูต/ยักษ์ (fx.crew มีค่า) ยมบาทน้อยไม่สลับท่า
  const usingAtk = act?.lunge === 'you' && fx?.side === 'foe' && !fx.crew;
  // ชุด 30B ข้อ 4 — พลังบ้าคลั่ง: ยมบาทน้อยเปลี่ยนเป็นท่าชาร์จที่ตัวเอง + ไฟรอบตัว (fx ลงฝั่งเรา ไม่ขึ้นที่ศัตรู)
  // ท่าชาร์จค้างไว้ตลอดช่วงที่บัฟยังอยู่ (hp.rageTurns > 0) ให้เห็นว่าพลังทำงาน · โดนตี/ฟาดอยู่ใช้ท่าของมันก่อน
  const hurtLate = hp?.hurtAt > Date.now();   // FB5-BV4: the enemy's blow has not landed yet (view.hurtAt) - nobody on our side shows a hit
  const hurtNow = !!(hp && act?.struck === 'you' && hp.dmg?.you > 0 && !hurtLate);
  const charged = (fx?.key === 'rage' && fx.side === 'you') || hp?.rageTurns > 0;
  const showRage = charged && !hurtNow && !usingAtk;
  const raging = charged && !hurtNow;
  // I1-B ข้อ 3 — ต้นเหตุ "ยมฯ หันซ้ายหลังโจมตีธรรมดา": class .atk ตัดการพลิก scaleX(-1) ของท่ายืน (index.html: .fig.you.atk img{transform:scaleX(1)})
  // ซึ่งตั้งไว้สำหรับรูปท่าฟาด hero-yama-atk ที่วาดหันขวา — แต่ตอนฟันดาบธรรมดา youImg คือ "ท่ายืน" (แอนิเมชันดาบวาดบน canvas ทับ 580ms)
  // พอ canvas หายท่ายืนโผล่กลับมาโดยไม่ถูกพลิกค้างจนจบเทิร์น (~2 วิ) = หันซ้าย · ฟันดาบธรรมดาจึงห้ามใส่ .atk (ดู tests/i1b-yama-facing.test.mjs)
  const castFireOn = usingAtk && isYamaCastFire(fx) && castFireReady(battleHeroStyle(), g.weapons?.equipped);   // T2b: Yama's own fireball uses the open-palm cast sheet (drawn on a canvas over the standing picture, like the sword idle); not loaded = the old pose
  const neutralCast = usingAtk && powerVisual(fx?.action || fx?.key)?.cast === 'neutral';
  const youImg = hurtNow ? heroCry() : usingAtk ? (isYamaSwordAttack(fx) || neutralCast || castFireOn ? heroFace() : heroAtk())
    : showRage ? (rageArtSrc(battleHeroStyle()) || ragePoseSrc(battleHeroStyle()) || heroAtk()) : heroFace();
  // a soul that has just lost its fight: the "scared" drawing when one exists for this original (else the standing picture)
  const foeBase = storyFoeArt(foe.sp), beatenSoul = g.battle?.kind === 'soul' && g.battle.over === 'win' && !(hp?.foes?.length > 1) ? g.queue.find(x => x.id === g.battle.soulId) : null;
  const foeSrc = beatenSoul && !foeHasDrawnKo(foeBase, hp?.zone || g.zone, foeIsControlled(hp?.foes?.[0])) && soulPoseForScare(beatenSoul, foeBase) || foeBase;   // FA2: a drawn KO is the surrender - the standing picture stays under it
  const bossFallback = artUrl(MOB.kinds[0].img);
  // ข้อ K คุณเป้เจอ 25 ก.ย. 2569 — ฉากต่อสู้สำรอง (ไม่มี bg เฉพาะทาง) ใช้ Turn-Base ตามโซนแล้ว
  const bg = hp ? battleBackground(g.zone, hp, g.player, g.zoneTravel?.active?.route) : artUrl('BG-Turn-Base', 'webp');
  // ข้อ E คุณเป้เจอ 25 ก.ย. 2569 — ยักษ์ทวารบาลเคย "อยู่ในทีม" จริง (อยู่ท้ายแถว squad มาตั้งแต่ข้อ C
  // ชุดที่ 10) แต่แถว .battle-squad เป็น column-reverse ซ้อนขึ้นจากล่าง ที่ขนาดภาพเดิม (clamp สูงสุด 165px)
  // พอมี 3 คน (ยมทูต 2 + ยักษ์) ตัวที่ 3 ถูกดันสูงจน y ติดลบ (ทดสอบจริงด้วย Playwright:
  // getBoundingClientRect().y = -32 ที่ 1440px) หลุดพ้นกรอบ .arena ที่ overflow ปิดไว้ ยักษ์เลยหายไป
  // ทั้งตัว ทั้งที่ค่า/รูปถูกต้องทุกอย่างในโค้ด — ลองแยกยักษ์ไปยืนเป็นฟิกเกอร์ต่างหาก "ด้านบนของยมบาทน้อย"
  // แล้วแต่พื้นที่แนวตั้งในกรอบ .arena (aspect-ratio 16/8 เตี้ยมาก) ไม่พอจริง ๆ ไม่ว่าจะวางตรงไหนก็ชน
  // อย่างใดอย่างหนึ่งเสมอ (คอลัมน์ยมทูต/ยมบาทน้อย/วงคำสั่ง/ผู้กระทำผิด กินพื้นที่เกือบเต็มทุกด้านอยู่แล้ว)
  // ทดสอบแล้วด้วย Playwright วัดพิกัดจริงหลายรอบ — ทางที่เหลือพื้นที่พอจริงคือ "อยู่ในคอลัมน์เดียวกับ
  // ยมทูต" (ซึ่งก็คือ "ยืนร่วมกับยมทูตในทีม" ตามที่คุณเป้ขอเป๊ะ ๆ อีกความหมายหนึ่ง) แค่ย่อขนาดทั้งคอลัมน์
  // ลงให้พอ 3 คนไม่ล้น แล้วให้ยักษ์ตัวใหญ่กว่ายมทูตสองคนนั้นนิดหน่อยตามที่ขอ (ดู .battle-squad .guard
  // ใน command-wheel.css)
  // The right half of the gate scene contains the arena, clear of Lucifer and his balcony.
  const roadPosition = roadBattlePosition(bg);
  const arenaCrop = bg === COLOSSEUM_BACKGROUND ? ';background-size:210% 210%;background-position:right 51%' :
    roadPosition ? `;background-position:${roadPosition}` : '';
  // M1: in a fight the background + sprites live in .cam-world (the only thing the camera zooms); HUD / menus stay outside it
  return `<div class="arena${hp ? ' combat-arena battle9-arena' : ''}${hp?.sceneBiome === 'water-cave' ? ' water-cave' : ''}${g.isFinalBattle(hp) || squad.length > 3 ? ' final-team' : ''}"${hp ? '' : ` style="background-image:url('${esc(bg)}')"`}>
    <span class="corner-tick tl"></span><span class="corner-tick tr"></span>
    <span class="corner-tick bl"></span><span class="corner-tick br"></span>
    ${closable ? `<button class="x" data-close title="${tx('ปิดห้องสอบสวน')}">✕</button>` : ''}
    ${hp?.kind === 'practice' && !hp.over ? `<button class="practice-exit" data-practice-exit aria-label="${esc(t('practice.leave'))}" title="${esc(t('practice.leave'))}">✕</button>` : ''}
    <button class="icon-settings-mini" data-arena-settings title="ตั้งค่า"
      style="right:${closable ? '50px' : '8px'}"><img src="img/ui/icon-setting2.webp?v=dr1b1-icons" alt=""></button>
    <div class="ttl">${esc(tx(title))}</div>
    ${hp ? `<div class="cam-world"${roadPosition ? ' data-road-battle' : ''} style="background-image:url('${esc(bg)}')${arenaCrop}">` : ''}
    ${helper && !squad.length ? `<div class="fig helper${act && act.lunge === 'you' && helper.lunge !== false ? ' lunge' : ''}">
      <img src="${revisedImageUrl(crewArt(helper))}" class="${teamFaceClass(crewArt(helper))}" alt=""
           onerror="this.onerror=null;this.src='${crewArt(helper, '-profile') || crewArt(helper)}'">
      <span class="plate"><b>${esc(txName(helper.name))}</b><span class="sub">${tx('เข้ามาช่วย')}</span></span>
    </div>` : ''}
    ${squad.length ? `<div class="battle-squad${squad.some(c => c.k === 'guard') ? ' trio' : ''}">${squad.map(c => { const memberCls = ((c.k === 'guard' ? ' guard' : '') + ((hp?.fallen || []).includes(c.id) ? ' is-fallen' : '') + summonMemberClass(c)).trim(); return `<span${memberCls ? ` class="${memberCls}"` : ''} role="button" tabindex="0" data-crew-pick="${esc(crewBattleKey(c))}" aria-label="${tx('เลือก / Select')} ${esc(txName(c.name))}" style="${!hurtLate && (hp?.dmg?.enemyHits?.some(h => h.id === c.id) || hp?.dmg?.targetActorId === c.id) ? 'filter:brightness(1.5);outline:3px solid #ff8050' : ''}">
      <img src="${revisedImageUrl(crewArt(c))}" class="${teamFaceClass(crewArt(c))}" alt="${esc(txName(c.name))}"><b>${esc(txName(c.name))}</b>${shieldAt(c.id)}${battleStatusHtml(c, {defending:hp?.defending?.[c.id],sealed:hp?.sealed?.[c.id]?.by,taunt:hp?.taunt?.id===c.id})}${!hurtLate && (hp?.dmg?.enemyHits?.some(h => h.id === c.id) || hp?.dmg?.targetActorId === c.id) ? `<span style="color:#ff8050">▼ −${hp.dmg.crew} HP${hp.dmg.enemyHits?.find(h => h.id === c.id)?.reduced ? ' 🛡️' : ''}</span>` : ''}${
        c.k === 'summon' ? summonActsHtml(c) : c.k === 'guard' ? crewCooldown(c, g.guardCooldown(), specialCooldown(c)) : crewCooldown({ ...c, k:crewBattleKey(c) }, g.crewCooldown(c), specialCooldown(c))
      }</span>`; }).join('')}</div>` : ''}
    <div ${hp ? 'data-crew-pick="you" role="button" tabindex="0"' : ''} class="fig you${cls('you')}${figYouAtkClass({ usingAtk, sword:isYamaSwordAttack(fx), showRage, standing:youImg === heroFace() }) ? ' atk' : ''}${raging ? ' raging' : ''}">
      ${fxAt('you')}${dmgAt('you', hp && hp.dmg && !hurtLate ? hp.dmg.you : 0)}${shieldAt('you')}${hp ? battleStatusHtml({hp:hp.youHp}, {defending:hp.defending?.you,rage:hp.rageTurns}) : ''}
      <img src="${youImg}" class="${teamFaceClass(youImg)}" alt="" onerror="this.onerror=null;this.src='${showRage ? (ragePoseSrc(battleHeroStyle()) || heroAtk()) : (artUrl('hero-yama-profile') || artUrl('hero-yama'))}'">
      <span class="plate"><b>${esc(txName(HERO_NAME))}</b><span class="sub">${esc(tx(HERO_TITLE))} · ${getLang()==='en'?'':'ประจำ'}${esc(tx(g.zoneDef().name))}</span>
        ${bar(hp ? hp.youHp : 0, hp ? hp.youMax : 1, '', 'บารมี')}</span>
    </div>
    ${hp?.foes?.length > 1 ? `<div class="foe-group">${hp.foes.map(f => {
      const src = storyFoeArt(f.sp);
      const hits = hp.dmg?.confuseSelf > 0 ? hp.dmg?.confuseHits : hp.dmg?.foeHits;
      const damage = hits?.filter(h => h.id === f.id).reduce((sum,h) => sum+h.damage,0);
      const hit = act?.struck === 'foe' && (hits ? damage > 0 :
        (hp.dmg?.confuseSelf > 0 ? hp.dmg?.counterFoeId === f.id : hp.dmg?.foeId === f.id));
      const counterHit = hp.dmg?.counterFoeId === f.id && act?.lunge === 'foe' && !foeHoldsGround(hp, f, src);   // FA2b: a howl is not a rush
      return `<button type="button" class="fig foe${f.hypno ? ' signal-controlled' : ''}${f.boss ? ' boss-foe' : ''}${f.summoned ? ' summoned' : ''}${f.hp <= 0 ? ' down' : ''}${f.hp <= 0 && foeHasDrawnKo(src, hp.zone || g.zone, foeIsControlled(f)) ? ' foe-ko-atlas' : ''}${selectedId === f.id ? ' selected is-target' : ''}${hit ? ' struck' : ''}${counterHit ? ' lunge' : ''}"
        data-foe-id="${esc(f.id)}" data-standing-src="${esc(src)}"${foeIsControlled(f) ? ' data-controlled="1"' : ''} ${f.hp <= 0 ? 'disabled' : ''} aria-current="${selectedId === f.id}" aria-label="${esc(f.who)} ${Math.round(f.hp)}/${f.maxHp}">
        ${hit ? fxAt('foe') + dmgAt('foe', damage ?? hp.dmg?.confuseSelf ?? hp.dmg?.foe ?? 0) : ''}
        ${selectedId === f.id && f.hp > 0 ? `<span class="target-arrow">▼ ${t('event.prisonBreak.target')}</span>` : ''}
        <img src="${esc(revisedImageUrl(src))}"${fighterPicture(revisedImageUrl(src))} class="${foeFaceClass(src)}" alt="" onerror="this.onerror=null;this.src='${f.boss ? bossFallback : DEDICATED_SPIRIT_ART.spirit7}'">
        ${battleStatusHtml(f)}<span class="plate"><b>${esc(txName(f.who))}</b><span class="sub">${f.hp <= 0 ? t('event.prisonBreak.down') : esc(tx(f.sub || ''))}</span>
          ${bar(f.hp, f.maxHp, 'foe', 'กำลังใจ')}</span>
      </button>`;
    }).join('')}</div>` : `<div ${hp ? `data-foe-id="${esc(hp.foes?.[0]?.id)}" data-standing-src="${esc(foeBase)}"${foeIsControlled(hp.foes?.[0]) ? ' data-controlled="1"' : ''} role="button" tabindex="0" aria-current="${!!selectedId}"` : ''} class="fig foe${hp?.foes?.[0]?.hypno ? ' signal-controlled' : ''}${hp?.foes?.[0]?.boss ? ' boss-foe' : ''}${hp?.foes?.[0]?.hp <= 0 ? ' down' : ''}${hp?.foes?.[0]?.hp <= 0 && foeHasDrawnKo(foeBase, hp.zone || g.zone, !!hp.foes[0].hypno) ? ' foe-ko-atlas' : ''}${act?.lunge === 'foe' && foeHoldsGround(hp, hp.foes?.[0], foeBase) ? cls('foe').replace(' lunge', '') : cls('foe')}${selectedId ? ' selected is-target' : ''}">
      ${selectedId ? `<span class="target-arrow">▼ ${esc(t('event.prisonBreak.target'))}</span>` : ''}
      ${fxAt('foe')}${dmgAt('foe', hp && hp.dmg ? hp.dmg.foe : 0)}
      <img src="${esc(revisedImageUrl(foeSrc))}"${fighterPicture(revisedImageUrl(foeSrc))} class="${foeFaceClass(foeSrc)}" alt="" onerror="this.onerror=null;this.src='${hp?.foes?.[0]?.boss ? bossFallback : DEDICATED_SPIRIT_ART.spirit7}'">
      ${hp ? battleStatusHtml(hp.foes?.[0]) : ''}<span class="plate"><b>${esc(txName(foe.name))}</b><span class="sub">${esc(tx(foe.sub || ''))}</span>
        ${bar(hp ? hp.foes?.[0]?.hp : 0, hp ? hp.foes?.[0]?.maxHp : 1, 'foe', 'กำลังใจ')}</span>
    </div>`}
    ${hp ? '</div>' : ''}
    ${controls}
  </div>`;
}

/** ภาพคั่นสั้น ๆ ตอนใช้ท่าพิเศษ ชุดไหนยังไม่มีภาพให้ข้ามอย่างเงียบ ๆ */
function actionCutsceneSrc(k) {
  const style = battleHeroStyle();
  const powerArt = powerCutsceneImage(k, style, g.abilities);
  if (powerArt) return powerArt;
  if (k === 'ice') return `img/hero-yama-${style}-ice-cutscene-v2.webp`;
  const folders = { asia:'Asia', west:'West', cyberhell:'CyberHell' };
  // ภาพท่าที่ปลดล็อกจากบอสชายแดน
  const unlockedPose = k === 'fire' && g.abilities?.bigFire ? 'fire'
             : k === 'flameCharge' && g.abilities?.flameCharge ? 'flame-charge'
             : k === 'windFan' && g.abilities?.windFan ? 'wind'
             : k === 'rage' && g.abilities?.rage ? 'rage'
             : k === 'valkyrieSpear' && g.abilities?.valkyrieSpear ? 'valkyrie-spear'
             : k === 'cooldownClock' && g.abilities?.cooldownClock ? 'clock-reset' : null;
  if (unlockedPose) {
    if (style === 'th') return `img/hero-yama-${unlockedPose}-cutscene.webp`;
    if (folders[style]) return `img/${folders[style]}/hero-yama-${style}-${unlockedPose}-cutscene.webp`;
  }
  const pose = k === 'hypno' ? 'hyp' : k === 'mirror' ? 'mi'
             : k === 'ice' ? 'ice'
             : k === 'fire' ? 'atk' : null;
  if (!pose) return null;
  if (style === 'th') return `img/hero-yama-${pose}-cutscene.webp`;
  return folders[style] ? `img/${folders[style]}/hero-yama-${style}-${pose}-cutscene.webp` : null;
}

/** Crew and Guard use their branch's action art, regardless of Yama's outfit. */
/** B1-BT1b (owner 3 Dec: "Yomathat uses his special and no cutscene appears"): the escort guide had no card at all (`crewCutsceneSrc('guide')` was null, so nothing played before his blow).
 *  Zone 1's guide is the elder brother: his own picture is the full-frame flame-blade card the zone boss uses (img/zone-boss-cutscene.webp - the whole blade is inside the picture). */
const GUIDE_CUTSCENE = Object.freeze({ th:'img/zone-boss-cutscene.webp' });
function crewCutsceneSrc(k) {
  if (k === 'guide') {
    const src = GUIDE_CUTSCENE[g.battleActors().find(a => a.guestGuide)?.homeZone];
    const lang = getLang() === 'en' ? 'en' : 'th';
    return src ? { src, fallback:null, actorName:LAMP.summonerName('yomathat',lang),
      moveName:escortMoveName(lang) } : null;
  }
  const actor = g.roster[k] || (k === 'guard' ? g.guard : g.battleActors().find(a => a.id === k || a.k === k));
  const kind = actor?.kind || actor?.k || k, zone = actor?.homeZone || g.zone;
  const scene = regionalCrewCutscene(kind, zone);
  return { src:scene.src, kind, zone, actorName:actor?.name, fallback:scene.regional ? artUrl(`crew-${kind}`, 'png', zone) : null };
}

// ข้อ E คุณเป้ 24 ก.ย. 2569: 580ms เร็วเกินจะทันเห็น (ภาพขึ้นจริงแต่กระพริบผ่านไป)
// ยืดเป็น 1.3 วิ (อยู่ในช่วง 1.2–1.5 ที่ขอ) ให้ตรงกับ CSS .action-cutscene ใน index.html
// (คีย์เฟรม actionCut/actionRush/speedLines ต้องยืดเวลาให้เท่ากันที่นั่นด้วย — ดูคอมเมนต์ที่นั่น)
const ACTION_CUT_MS = 1300;
const ACTION_CUT_FADE_MS = Math.round(ACTION_CUT_MS * .88);   // the card is fully opaque until here (index.html @keyframes actionCut: 88%), then fades out
const DEFEND_STANCE_MS = 700;     // L2: how long the shield pop-in plays before the turn passes
/** VO1: เสียงพากย์ยามา (ศึก + หน้าสอบสวน) — เล่นเสียงไทยเสมอจนกว่าจะมีชุด EN (sfx.js เลือกตามภาษา/ถอยไปไทยเอง) · ปิดเสียง = เงียบ */
const yamaVoice = event => playYamaVoice(event, getLang());
const battleEndVoiced = new WeakSet();
/** FB5-SF2: a monster's own sound - 'attack' as it starts to strike, 'hurt' as a blow lands on it. The family comes from its sprite (sfx.js foeSoundGroup); several at once = one sound */
const foeOf = id => { const f = g.battle?.foes; return f?.find(x => x.id === id) || f?.find(x => x.id === g.battle.selectedFoeId) || f?.[0]; };
const foeSfx = (kind, id) => {
  if (!g.battle) return;
  const foe = foeOf(id), voice = foeVoiceGroup(foe, g.zone);
  if (voice) playCrewVoice(kind, voice, getLang()); else playFoeSfx(kind, foeSoundGroup(foe));   // VO4: Eirlin and Medusa shout, they do not growl
};
/** the one who was really hit cries out: Yama first, else the first hurt team member with a recorded voice (VO4) */
const yamaHurtVoice = () => {
  const dmg = g.battle?.dmg;
  if (dmg?.you > 0) return yamaVoice('hurt');
  const group = (dmg?.hitActors?.length ? dmg.hitActors : [dmg?.hitActor]).map(crewVoiceGroup).find(Boolean);
  if (group) playCrewVoice('hurt', group, getLang());
};
/** VO4: a boss says the name of the move it is using now */
const bossMoveVoice = notice => { if (notice?.phase === 'use') playSkillVoice('boss-' + notice.skillId, getLang()); };
const verdictKind = stK => stK === 'sawan' ? 'sawan' : stK === 'tarang' ? 'hold' : stK === 'krajok' ? null : 'punish';

function speakVerdict(kind, scene) {
  const yamaVoice = event => playYamaVoice(event, getLang(), { scene });
  if (kind === 'skip') return yamaVoice('verdict-skip');
  if (kind === 'hold') return yamaVoice('verdict-hold');
  return yamaVoice(kind === 'sawan' ? 'verdict-sawan' : 'verdict-punish');
}

// Story pages keep their own navigation. The voice lives only on the page that introduced it.
function speakStoryVerdict(kind) {
  if (!kind) return;
  const controller = storyVerdictAudio = new AbortController();
  const stop = () => controller.abort();
  const { signal } = controller;
  dlg.addEventListener('click', e => {
    if (e.target.closest('[data-story-skip],[data-story-next],[data-sita-done],.modal-corner-close')) stop();
  }, { capture:true, signal });
  dlg.addEventListener('cancel', stop, { signal });
  onDlgClose(stop);
  if (!speakVerdict(kind, { signal, onEnd:stop })) stop();
}

function showVerdictCut(kind, images, after) {
  runVerdictCut({
    kind, images, lang:getLang(), speak:speakVerdict,
    mount(img, caption, skip, signal) {
      // Keep the same modal open so the close handler cannot advance to the head between frames.
      pauseForDlg();
      dlg.innerHTML = `<button type="button"><strong>${esc(caption)}</strong><small>${getLang() === 'en' ? 'Skip' : 'ข้าม'} ›</small></button>`;
      const button = dlg.querySelector('button');
      img.alt = '';
      button.prepend(img);
      if (dlg.open) dlg.className = 'yama-verdict';
      else openDlg('yama-verdict'); // the battle dialog has already closed
      button.addEventListener('click', skip, { signal });
      dlg.addEventListener('cancel', e => { e.preventDefault(); skip(); }, { signal });
      onDlgClose(skip);
      button.focus({ preventScroll:true });
    },
    done() {
      after?.();
      dlg.close();
    },
  });
}

/** เสียงตอนลงมือ — ท่าไม้ตายที่ขึ้นคัตซีนใช้เสียงชาร์จ→ระเบิดยาวเท่าคัตซีน (F2 ข้อ 6) · ท่าอื่นใช้เสียงสั้นเดิม */
function powerSound(k) {
  if (isUltimatePower(k) && actionCutsceneSrc(k)) playUltimate(k);
  else sfx(powerSfx(k, g.abilities));
}
/** FB6 BA2: the same sound, booked on the audio clock `ms` before the blow it belongs to (an ultimate starts its charge early enough for the boom to meet the
 *  blow). A frame that runs late can no longer make the sound late. */
const BLOW_BOOK_MS = 250;
const blowLeadMs = k => isUltimatePower(k) && actionCutsceneSrc(k) ? ULTIMATE_BOOM_S * 1000 : BLOW_BOOK_MS;
const BLOW_PAINT_MS = 35;   // SFX2: the number of a blow is on screen about this long after its hit tick (next tick + the repaint; measured in Chromium)
function bookBlowSound(k, ms, blow = null) {
  if (isUltimatePower(k) && actionCutsceneSrc(k)) {
    playUltimate(k, ms / 1000 - ULTIMATE_BOOM_S);
    if (blow) playBlow(blow, ms + BLOW_PAINT_MS);
  }
  else if (blow) playBlow(blow, ms + BLOW_PAINT_MS);
  else sfx(powerSfx(k, g.abilities), ms / 1000);
}
/** SFX2 (owner 25 Dec): a blow sounds like what is drawn for it (battle-sound.js blowSound). The synthesised sound stands in when the kind keeps it or the file is not there. */
const playBlow = (blow, ms = 0) => {
  const seconds = Math.max(0, ms) / 1000;
  if (blow.element) sfx(blow.element, seconds);
  if (!blow.fx || !playBattleSound(blow.fx, seconds)) sfx(blow.synth, seconds);
};
let battleCutscenes = createCutsceneReadiness();
function cutsceneSource(k, ultimate = null) {
  if (k === 'musashiStrike') return null;   // T6/5: the strike was shown by the scene itself (z2-ryujin-musashi-strike)
  if (k.startsWith('summon:')) return LAMP.summonerOf(k.slice(7))?.art?.cut || null;   // T4: the helper's special-move picture
  if (k === 'helper:move') return LAMP.summonerOf(g.battleActors().find(a => a.id === g.battle?.actorId)?.summonKey)?.art?.cut || null;   // FB3-EV5: the standing helper's move picture
  const crewKey = k.startsWith('crew:') ? k.slice(5) : k === 'guard' ? 'guard' : null;
  if (crewKey === 'nira') return niraHealingCutscene(g.zone);
  return ultimate?.image || (crewKey ? crewCutsceneSrc(crewKey)?.src : actionCutsceneSrc(k));
}
let castCueHoldUntil = 0;   // T2: a fireball's camera cue runs on after the card is gone - the card's own 'park the camera' must not cut it short (performance.now() until which it waits)
function playActionCutscene(k, ultimate = null, imageOverride = null, nameOverride = '', actorOverride = '', lineOverride = '') {   // M1: returns true when a full-screen cutscene was mounted (undefined/false otherwise)
  // ข้อ A ชุด 13 — 'crew:<k>' และ 'guard' ขึ้นคัตซีนของยมทูต/ยักษ์เอง ไม่ใช่ของยมบาทน้อย
  const crewKey = k.startsWith('crew:') ? k.slice(5) : k === 'guard' ? 'guard' : null;
  const cs = crewKey ? crewCutsceneSrc(crewKey) : null;
  const src = imageOverride || ultimate?.image || (cs ? cs.src : actionCutsceneSrc(k));   // imageOverride: Kittanate's picture for one story moment (case 15 closing move) - same card, same right-facing rule
  if (ultimate?.noCard) return false;   // T1b: the small foes' group move has no card - its name + the hit effects carry it
  if (!src || !dlg.open) return false;
  dlg.querySelector('.action-cutscene')?.remove();
  const cut = document.createElement('div');
  // คัตซีนพลังใหม่วาดให้หันขวาตามตำแหน่งศัตรูอยู่แล้ว
  cut.className = ultimate ? 'action-cutscene enemy-facing'
    : ['hypno', 'mirror', 'roar', 'ice', 'flameCharge', 'rage', 'windFan', 'valkyrieSpear', 'cooldownClock', 'helper:move'].includes(k) || k.startsWith('summon:')
      ? 'action-cutscene right-facing' : 'action-cutscene';
  if (ultimate && foeCutsceneNeedsMirror(src)) cut.classList.add('mirror-art');
  if (k.startsWith('summon:')) cut.classList.add('lamp-cut', ...(imageOverride === LAMP.LAMP_CUT_FALLBACK ? ['lamp-cut-fallback'] : []));   // FB3-EV5: Yama lights the lamp - a warm golden card (the fallback picture sits small in the middle of it)
  // ชุด 29C ข้อ 8 — คัตซีนยมทูต/ยักษ์: ภาพของโซน 2–4 เป็นผืนสี่เหลี่ยมจัตุรัส 512×512 พอ object-fit:cover บนฉากกว้าง
  // ถูกตัดเหลือแถบกลางภาพ (ตัวละครอยู่ล่างภาพจึงเห็นแต่ส่วนบนของหัวกับพื้นดำ) → ให้เห็นทั้งภาพ (contain) เฉพาะคัตซีนของยมทูต
  if (crewKey) cut.classList.add('crew-cut');
  if (!ultimate && ACTION_CUTSCENE_PRESENTATION[src]?.flip === false) cut.classList.add('right-facing');
  const actorName = actorOverride || cs?.actorName || (crewKey
    ? g.roster[crewKey]?.name || (crewKey === 'guard' ? guardName(cs.zone, getLang()) : crewName(CREW.find(c => c.k === cs.kind), cs.zone))
    : ultimate ? (ultimate.by || 'ศัตรู') : 'ยมบาทน้อย');
  const crewMove = cs?.kind ? powerName(cs.kind, cs.zone) : CREW_POWER[crewKey]?.name;
  const moveName = nameOverride || ultimate?.name || cs?.moveName || crewMove || actionCutsceneLabel(k, ultimate, cs?.zone || g.zone);
  if (!moveName) return false;
  cut.innerHTML = `<strong class="cutscene-title"><small>${esc(txName(actorName))}</small>${esc(tx(moveName))}</strong>${lineOverride ? `<span class="cutscene-line">${esc(battleLine(lineOverride))}</span>` : ''}`;
  if (ultimate && g.battle) {   // BATTLE-FX: dark vignette · speed lines · hit flash · shaking picture · big name · charge-and-boom sound
    cut.classList.add('boss-cut');
    if (!camera.motion) cut.classList.add('calm');
    cut.insertAdjacentHTML('beforeend', '<i class="cut-dim"></i><i class="cut-speed"></i><i class="cut-flash"></i>');
    playUltimate('boss');
  }
  // FB6: these two kinds of card say the move's name too (a boss with its own moves says it from its skill notice, so those are left alone)
  // VO8: a teammate's card says its move too, and three of Yama's own cards (imageOverride = a story picture or a lamp helper, which have their own lines)
  const cardVoice = ultimate ? !ultimate.skill && BOSS_ULTIMATE_VOICE[ultimate.name] : !imageOverride && cs && (crewKey === 'guide' ? ESCORT_MOVE_VOICE : crewMoveVoiceId(cs.kind, cs.zone));
  if (cardVoice) playSkillVoice(cardVoice, getLang());
  else if (!ultimate && !imageOverride && YAMA_CARD_VOICE.includes(k)) playYamaVoice(k, getLang());
  const img = battleCutscenes.image(src) || (!g.battle ? document.createElement('img') : null);
  if (img) { if (!img.src) img.src = revisedImageUrl(src); img.onerror = () => img.remove(); img.alt = tx('ภาพคั่นท่าพิเศษ — แตะเพื่อข้าม'); cut.prepend(img); }
  else { cut.dataset.imageState = 'unavailable'; void battleCutscenes.warm([src]); }
  let done = false;
  const finish = () => { if (done) return; done = true; const mounted = cut.isConnected; cut.remove(); if (mounted && performance.now() >= castCueHoldUntil) camera.cue('idle'); };
  cut.onclick = finish;              // กดข้ามได้ทันที (ข้อ E)
  dlg.appendChild(cut);
  if (img) {
    for (const animation of img.getAnimations?.() || []) { animation.currentTime = 0; animation.play(); }
    fitCutsceneImage(cut, img);
  } // ทุกภาพรักษาสัดส่วน และแสดงกรอบส่วนที่มีภาพครบ
  setTimeout(finish, ACTION_CUT_MS);
  return true;
}

// ---------- ห้องสอบสวน (HUD แบบเกม Turn-based RPG) ----------
// เจ้าของออกแบบเลย์เอาต์มาเอง 8 ก.ย. 2569 โดยอ้างอิงเกมแนว tactics:
//   ฉากเป็นพื้นหลังเต็มจอ · HUD ลอยทับเป็นชั้น ๆ ไม่ใช่แผงเรียงลงมา
//   บน = แถบสถานะ · ซ้าย = แถวคำสั่งแนวตั้ง · ขวาบน = สำนวน+คำให้การ
//   ล่างซ้าย = โปรไฟล์ยมบาทน้อย + ของ · ล่างขวา = โปรไฟล์วิญญาณ
// เปิดได้จากแท่นพิพากษาเท่านั้น (ดู drawDeck) — แท็บ "ไต่สวน" เดิมถูกถอดออกแล้ว
const POWER_POSE_AFTER_MS = 1500;   // mirror / hypnosis: how long the scared drawing stays after the cutscene
const FEAR_BEAT_MS = 1100, FEAR_AFTER_MS = 650;   // P2: close-in + fright before the confession lands · then the camera stays a beat and relaxes
let trialCmd = 'ask';        // แผงขวาเป็นการไต่สวนเสมอ; ตัวเลือกคำตัดสินอยู่ในวงคำสั่งบนเวที

/** FB3-T5 (owner): Sita's hearing keeps the Power command and "hold in jail" in view but greyed out. Placeholder tooltip - Rae writes the real line (round R2). */
const STORY_HEARING_LOCKED_NOTE = 'ใช้ไม่ได้ในคดีนี้';

function openTrial(initialError = '', archivedFile = null) {
  if(g.bossJustice?.active && bossJusticeActive(g)){openBossJustice();return;}
  if (g.over || g.battle) return;
  const s = archivedFile || g.queue[0];
  if (!s || !g.caseReady(s)) return;
  warmYamaVoice('verdict', getLang());   // VO1
  warmYamaVoice('trial', getLang());   // VO8: Magic Mirror / "Confess!"
  if(needsFirstDestination(g)){
    const cauldron=STATIONS.find(d=>d.k==='krata'),building=g.stations.find(st=>st.def.k==='krata');
    modal(`<h2>${esc(tx('เตรียมกระทะทองแดงก่อนสอบสวน'))}</h2><p>${esc(tx('เดินขึ้นไปที่จุดสร้างกระทะทองแดงด้านบน แล้วกดสร้าง เพื่อให้มีสถานที่ลงทัณฑ์รองรับคำตัดสินแรก'))}${building?.build?esc(tx(' · ช่างกำลังก่อสร้าง รอจนเสร็จก่อนพิจารณาคดี')):''}</p><button class="gold" data-walk-cauldron>${esc(tx('เดินไปจุดสร้างกระทะทองแดง'))}</button><button data-close>${esc(tx('กลับแผนที่'))}</button>`,d=>{
      d.querySelector('[data-walk-cauldron]').onclick=()=>{dlg.close();g.walkTo(cauldron.x,cauldron.y);refresh();};
    });return;
  }
  pauseForDlg();
  bgm('bgm-trial');
  const verdictArt = prepareVerdictArt(g.zone);
  trialCmd = 'ask';
  let trialError = initialError, courtPanel = null, kanClueResult = '', traitLessonPage = 0, fearUntil = 0, fearBusy = false, reaction = 'fear', trialClosed = false;
  const reactionTimers=[];
  let activeSoulPose = null, powerPose = null, powerPoseUntil = 0, powerPoseTimer = 0;   // powerPose: the "scared" drawing held while mirror / hypnosis plays
  const baseSoulSrc = trialSoulImage(s);
  soulPoseAssets(baseSoulSrc).forEach(src => { const im = new Image(); im.src = revisedImageUrl(src); });
  // P2: the three-page "read the name colour" lesson, once per save (after the first-warrant lesson)
  const traitLessonHtml = page => {
    const n = firstInterrogationLesson.length, step = firstInterrogationLesson[page];
    return `<div class="trial-first-lesson trait-lesson" role="dialog" aria-modal="true" aria-label="${esc(tx('สีของวิญญาณ'))}" data-trait-lesson="${page}">
      <h3>${esc(tx(step.title))}</h3><p>${esc(tx(step.body))}</p>
      <div class="trait-lesson-nav"><span class="trait-lesson-count" aria-label="${esc(txf('หน้า {page} จาก {total}',{page:page+1,total:n}))}">${page + 1}/${n}</span>
      <button class="gold" data-trait-lesson-next>${esc(tx(step.next))}</button></div></div>`;
  };
  const blockText = block => block ? tx(block.text) || t('trial.' + block.key) + (block.station ? tx(block.station) : '') : '';
  // FB8-T2 (EV4): what was just said at the desk plays as the big talk scene over the courtroom, then the same page is back. The record keeps the text.
  let testimony = null, testimonyDue = false;
  const testimonyEsc = e => { e.preventDefault(); testimonyEnd(); };     // Esc skips the talk, not the hearing
  const testimonyEnd = () => {
    if (!testimony) return;
    dlg.removeEventListener('cancel', testimonyEsc);
    testimony.view?.drop(); testimony.wrap.remove(); testimony = null;
    dlg.classList.remove('story-talk', 'trial-talking');
    dlg.querySelector('.trial-hud')?.removeAttribute('inert');
  };
  const testimonyPlay = (from, lead = '') => {
    testimonyDue = false;
    if (trialClosed || !dlg.open || typeof testimonyScene !== 'function') return;
    const lines = testimonyScene((s.said || []).slice(from), s, { lead, ...talkContext({ soul:trialSoulImage(s) }) });
    if (!lines) return;
    testimonyEnd();
    const wrap = document.createElement('div'); wrap.className = 'trial-talk';
    dlg.classList.add('story-talk', 'trial-talking'); dlg.append(wrap);
    dlg.querySelector('.trial-hud')?.setAttribute('inert', '');
    testimony = { wrap, view:null };
    dlg.addEventListener('cancel', testimonyEsc);
    testimony.view = renderStoryTalk(wrap, lines, { onEnd:testimonyEnd, onSkip:testimonyEnd, scene:{ sceneId:'testimony', soulArt:trialSoulImage(s) } });
  };
  const testimonyNext = (from, lead) => queueMicrotask(() => testimonyPlay(from, lead));   // once this press has finished repainting
  const testimonyLater = (ms, from) => {   // after the effect on the spirit has been seen
    testimonyDue = true;
    reactionTimers.push(setTimeout(() => testimonyPlay(from), ms));
  };

  const paint = () => {
    // เปลี่ยนแท็บแล้ววาดเนื้อหาห้องสอบสวนใหม่ แต่บนมือถืออย่ากระโดดกลับไปหัวกล่อง
    const scrollAt = dlg.querySelector('.hud')?.scrollTop || 0;
    const dossierScroll = dlg.querySelector('.hud-right')?.scrollTop || 0;
    const known   = s.deeds.filter(d => d.known && d.visible !== false);
    const claimed = meritsOnDossier(s);
    const dests   = g.trialChoices(s);           // 29C: ไม่รวมหอทะเบียนกรรม (ส่งไปแล้วไม่มีอะไรเกิด) · FB8 EV5: + the unbuilt gate for a story soul of heaven
    const openGate = dests.some(x => x.openGate);
    const idle    = g.freeCrew();
    const answer  = g.trialAnswer(s);
    const selectedSt = dests.find(x => x.def.k === pick.st);
    const keeper = selectedSt?.slots.length ? g.crewOf(selectedSt.crewK) : null;
    const available = keeper ? [keeper] : idle;
    if (pick.st && !dests.some(x => x.def.k === pick.st && (x.openGate || g.stFree(x) > 0))) pick.st = null;
    if (pick.cr && !available.some(c => c.k === pick.cr)) pick.cr = null;
    const warrant = g.trialWarrant(s, pick);
    const stDef  = warrant.station;
    const { heaven, blocked, ready, viaOpenGate } = warrant;
    // ปุ่มออกหมายกด disabled แล้วเงียบ ไม่มีทางรู้ว่าขาดอะไร (ข้อ B คุณเป้ 24 ก.ย. 2569)
    // — ต้องมีข้อความบนจอเสมอ ไม่ใช่แค่ title ที่ disabled button ไม่โชว์บนจอสัมผัส
    const missingParts = warrant.missing.map(k => t(`trial.${k}`));

    // ---- แถบสถานะบนสุด ----
    const ot = g.orderTier(), kt = g.karmaTier();
    const top = `
      <span class="chip">💰 <b>${Math.round(g.coin)}</b></span>
      <span class="chip">🍙 <b>${Math.round(g.food)}</b></span>
      <span class="chip">${esc(tx('❤️ บารมี'))} ${bar(100 * g.hp / g.hpMax, 'hp')} <b>${Math.round(g.hp)}</b></span>
      <span class="chip">🔹 ${t('battle.mp')} <b>${Math.round(g.mp)}/${g.mpMax}</b></span>
      <span class="chip">${esc(tx('⚖️ ระเบียบ'))} ${bar(g.order)} <b>${Math.round(g.order)}</b></span>
      <span class="chip">${esc(tx('☠️ กรรม'))} ${bar(g.karma, 'karma')} <b>${g.karma.toFixed(1)}</b></span>
      <span class="ttl">${esc(t('trial.caseNo'))} #${String(s.id).padStart(3, '0')}</span>`;

    // ---- ปุ่มด้านบน + วงคำสั่งข้างยมบาทน้อย ----
    // ไอคอนปุ่มสอบสวนใช้ไฟล์ที่เตรียมไว้ใน img/
    const topActions =
      `<button data-cmd="ask">${esc(t('trial.interrogateLeft'))}<br>${s.presses} ${esc(t('trial.times'))}</button>
       <button id="t-guide"><img class="tab-ico" src="img/ui/icon-book.webp?v=dr1b1-icons" alt="">${esc(t('trial.guideBook'))}</button>
       <button id="t-jail" ${!archivedFile && !s.storyHearing && g.has('tarang') && g.jailFree() > 0 ? '' : 'disabled'} title="${esc(tx(s.storyHearing ? STORY_HEARING_LOCKED_NOTE : g.has('tarang') ? 'ต้องมีที่ว่างในตะราง' : 'สร้างตะรางรอวาระก่อน'))}"><img class="tab-ico" src="img/icon-lock.webp" alt="">${esc(t('trial.lockCase'))}</button>
       <button id="t-skip" ${archivedFile || s.storyHearing || g.queue.length > 1 ? '' : 'disabled'}><img class="tab-ico" src="img/icon-skip.webp" alt="">${esc(s.storyHearing && getLang()==='en'?'Hold for review':t('trial.skipCase'))}${s.storyHearing && s.niraAdvised ? ` <span class="tag nira-tag">${esc(getLang() === 'en' ? SITA.hearing.nira.tagEn : SITA.hearing.nira.tag)}</span>` : ''}</button>`;
    const orbImg = (src, alt = '') => `<img src="${src}" alt="${esc(tx(alt))}">`;
    const powerDefs = POWERS.filter(p => ['roar', 'mirror', 'hypno'].includes(p.k));
    try { if (g.abilities?.hypno) prepareFlipbooks(['hypno']); } catch (e) { /* the old look plays */ }   // HY1: the interrogation hypnosis sheet, fetched once the power is owned
    const powerImg = { roar:'img/icon-fang.webp', mirror:MAGIC_MIRROR_URL, hypno:'img/fx-hypno.webp' };
    // ข้อ A คุณเป้ 24 ก.ย. 2569 — ตวาดข่มขู่เปลี่ยนเป็นคูลดาวน์เวลาจริง (p.realtime) ไม่ใช้ ammo/item อีกแล้ว
    // แยกป้ายกำกับปุ่มเป็นสองแบบ: roar โชว์เวลานับถอยหลัง mm:ss · มิเรอร์/สะกดจิตยังโชว์จำนวนที่เหลือแบบเดิม
    // FB2-10: a power that is still locked is not shown at all (it used to sit there greyed out with ×0) — it appears once it is unlocked
    const powerChoices = powerDefs.filter(p => !g.powerLocked(p)).map(p => {
      const pw = g.powerOf(p.k), noIssue = p.k === 'roar' && g.roarWhy(s), ok = g.powerReady(p.k) && !noIssue;
      const ammo = pw.ammo + (p.k === 'mirror' ? g.inventory.mirror || 0 : 0);
      const locked = g.powerLocked(p);
      // ข้อ A-2/A-3 คุณเป้ 24 ก.ย. 2569 — บอกแหล่งของให้ตรงจริงต่อพลัง (mirror ได้สองทาง · hypno L3: ปลดด้วยชนะบอสชายแดนโซน 3)
      const outOfAmmoHint = p.k === 'mirror' ? txf('หมดแล้ว — เลื่อนขั้นแล้วได้เติมให้ หรือเติมที่หอส่องกรรม ({event})', {event:t('unlock.towerEvent')})
                           : tx('หมดแล้ว');
      const mpPower = p.k === 'hypno' || p.k === 'ice';
      const why = tx(noIssue) || (locked ? (storyPowerHint(p) ? txf('ล็อก · {hint}ก่อน', {hint:tx(storyPowerHint(p))}) : txf('ล็อก · ต้องเป็น{level}ก่อน', {level:tx(LEVELS[p.lv - 1].name)}))
                : p.realtime ? (ok ? tx('พร้อมใช้ — ไม่ต้องใช้ item') : txf('รออีก {time}', {time:fmtCountdown(pw.readyAt)}))
                : mpPower && g.mp < BATTLE.mpCost[p.k] ? txf('{mp}ไม่พอ · ใช้ {cost}', {mp:t('battle.mp'),cost:BATTLE.mpCost[p.k]})
                : !mpPower && ammo <= 0 ? outOfAmmoHint
                : pw.cd > 0 ? txf('รออีก {cases} คดี', {cases:pw.cd})
                : p.k === 'mirror' || p.k === 'hypno' ? t(`power.${p.k}Desc`) : p.desc);
      const badge = locked ? '×0' : p.realtime ? (ok ? '✓' : fmtCountdown(pw.readyAt)) : mpPower ? `${BATTLE.mpCost[p.k]} ${t('battle.mp')}` : `×${ammo}`;
      return `<button class="orb-choice" data-pw="${p.k}" ${ok ? '' : 'disabled'} title="${esc(tx(p.name) + ' — ' + tx(why))}">
        ${orbImg(powerImg[p.k], p.name)}<b>${esc(tx(p.name))}</b><i>${noIssue ? esc(tx(noIssue)) : badge}</i></button>`;
    }).join('');
    const destinationChoices = (dests.length ? dests.map(x => {
      const block = x.openGate ? null : x.slots.length ? g.assignBlock(s.id, x.def.k, x.crewK, !!s.storyHearing)
        : g.stFree(x) <= 0 ? { key:'stationFull' } : null;
      const busy = !!block, bg = stBg(x.def.k), why = blockText(block);
      const revealed = x.def.k === answer?.station?.k;
      const karma=x.def.tags.length?x.def.tags.map(k=>tx(SINS[k]?.name||k)).join(' / '):tx('ไม่ใช้ลงทัณฑ์');
      return `<button class="orb-choice${revealed ? ' is-revealed' : ''}" data-k="${x.def.k}" data-pickkey="st" ${busy ? 'disabled' : ''}
        ${x.def.k === pick.st ? 'aria-pressed="true"' : ''} title="${esc(tx(x.def.name) + ' · ' + (x.openGate ? t('trial.openGate') : karma) + (revealed ? ' · ' + t('trial.revealedWhere') : '') + (why ? ' · ' + why : ''))}">
        ${orbImg(bg, x.def.name)}<b>${esc(tx(x.def.name))}</b><small class="station-karma">${esc(x.openGate ? t('trial.openGateShort') : karma)}</small>${revealed ? '<span class="reveal-mark" aria-hidden="true">✓</span>' : why ? `<small>${esc(why)}</small>` : ''}</button>`;
    }).join('') : `<span class="idle trial-empty-hint">${esc(t('trial.noDestinations'))}</span>`) + (answer?.station && !dests.some(x => x.def.k === answer.station.k && !x.build)
      ? `<span class="idle trial-empty-hint trial-revealed-destination">✓ ${esc(t('trial.revealedWhere'))}: ${esc(tx(answer.station.name))}</span>` : '');
    const candidates=g.crew.filter(c=>!c.reader);
    const shownCrew = answer?.crew&&!candidates.some(c=>c.k===answer.crew.k)?[...candidates,answer.crew]:candidates;
    const crewChoices = shownCrew.length ? shownCrew.map(c => {
      const revealed = !!answer?.crew && c.k === answer.crew.k;
      const role=g.keeperTrialInfo?.(s,c,pick.st);
      const unavailable = revealed && (answer.unavailable || !available.some(x => x.k === c.k) && { key:'chooseRevealedStation' })
        || role?.available===false&&{text:role.why||'ยังรับหมายนี้ไม่ได้'};
      const blockedCrew=unavailable||(!available.some(x=>x.k===c.k)&&{text:keeperCurrentJob(g,c)});
      const why = blockedCrew ? blockText(blockedCrew) : '';
      const suit=traitForKeeper(c.k);
      const keeperState=blockedCrew?keeperBlockLabel(g,c,{role,stationKeeper:keeper,why}):'ว่าง';   // FB2-v3: the real reason, not a bare "ไม่ว่าง"
      return `<button class="orb-choice${revealed ? ' is-revealed' : ''}${role?.matching?' is-trait-match':''}" data-k="${c.k}" data-pickkey="cr" ${suit?`style="--trait-color:${suit.color}"`:''} ${blockedCrew ? 'disabled' : ''} ${c.k === pick.cr ? 'aria-pressed="true"' : ''}
        title="${esc(txName(c.name)+' · '+tx(keeperSuitText(c))+' · '+tx(keeperState)+(why&&why!==keeperState?' · '+why:''))}">
        ${orbImg(artUrl(c.self ? 'hero-yama-profile' : `crew-${c.k}-profile`) || artUrl(c.self ? 'hero-yama' : `crew-${c.k}`), txName(c.name))}
        <b>${esc(txName(c.name))}</b><small>${esc(tx(keeperSuitText(c)))}<br>${esc(tx(keeperState))}</small>${revealed ? '<span class="reveal-mark" aria-hidden="true">✓</span>' : ''}</button>`;
    }).join('') : `<span class="idle">${esc(tx('ไม่มีใครว่าง'))}</span>`;
    // ไอคอนวงกลม 5 สีจาก img/raw/icon.jpeg (ข้อ B.4 คุณเป้ 24 ก.ย. 2569) — ตัดเฉพาะวงกลมด้วย
    // scripts อ่านที่ AGAPAE Agent/Output/Toby/ ไม่มีตัวหนังสือฝังในรูป ใช้ป้ายชื่อ HTML เดิม (<b>) ต่อท้าย
    const forceIcon = i => `img/icon-force-${i}.webp`;
    // FB8 EV5: the mirror's "no punishment" is a mark beside the levels, never the only (dead) choice
    const forceMark = answer?.intensity === 0 && !heaven
      ? `<span class="force-answer"><span aria-hidden="true">✓ 🕊️</span> ${esc(t('trial.mirrorNoPunishment'))}</span>` : '';
    const forceChoices = forceMark + (heaven ? [] : [1, 2, 3, 4, 5]).map(i => {
      const revealed = i === answer?.intensity;
      return `<button class="orb-choice${revealed ? ' is-revealed' : ''}" data-v="${i}" data-pickkey="inten" ${i === pick.inten ? 'aria-pressed="true"' : ''}
        title="${esc(txf('ระดับ {level} {name}',{level:i,name:tx(INTENSITY[i])}))}${revealed ? ' · ' + esc(t('trial.revealedForce')) : ''}">${orbImg(forceIcon(i), INTENSITY[i])}<b>${esc(tx(INTENSITY[i]))}</b><small style="color:${punishmentLevel(i).color}">${esc(tx(punishmentTimeLabel(i)))}</small>${revealed ? '<span class="reveal-mark" aria-hidden="true">✓</span>' : ''}</button>`;
    }).join('');
    const crewNow = pick.cr && g.crewOf(pick.cr);
    const selected = [
      stDef && `<span class="command-selected selected-place">${orbImg(stBg(stDef.k))}<b>${esc(tx(stDef.name))}</b></span>`,
      crewNow && `<span class="command-selected selected-crew">${orbImg(artUrl(crewNow.self ? 'hero-yama-profile' : `crew-${crewNow.k}-profile`))}<b>${esc(txName(crewNow.name))}</b></span>`,
      (pick.inten || heaven) && `<span class="command-selected selected-force">${heaven ? '<strong>🕊️</strong>' : orbImg(forceIcon(pick.inten), INTENSITY[pick.inten])}<b>${esc(heaven ? tx('อัตโนมัติ') : tx(INTENSITY[pick.inten]))}</b></span>`
    ].filter(Boolean).join('');
    // สถานีที่ผู้คุมประจำส่งไม่ได้ตอนนี้ — บอกเหตุผลในบรรทัดสถานะ (จอแคบไม่มีที่พอสำหรับป้ายเล็กใต้ไอคอน)
    const stationNotes = dests.filter(x => x.slots.length && g.stFree(x) > 0).map(x => [x, g.assignBlock(s.id, x.def.k, x.crewK, !!s.storyHearing)])
      .filter(([, bk]) => bk).map(([x, bk]) => `${tx(x.def.name)}: ${blockText(bk)}`).join(' · ');
    const missing = trialError || blockText(blocked) || [openGate && !viaOpenGate ? t('trial.openGate') : '', missingParts.length ? `${t('trial.missing')} ${missingParts.join(' · ')}` : '', stationNotes].filter(Boolean).join(' · ');
    const courtGroups = [
      {id:'power',label:'พลัง / Power',choices:powerChoices,disabled:!!s.storyHearing,note:s.storyHearing ? tx(STORY_HEARING_LOCKED_NOTE) : ''},   // FB3-EV1: no mirror / roar / hypnosis on Sita - FB3-T5 (owner): the command STAYS in the row, greyed out and not pressable
      {id:'where',label:'ที่ไหน / Where',choices:destinationChoices,selected:pick.st},
      {id:'keeper',label:'ใครคุม / Keeper',choices:crewChoices,selected:pick.cr,disabled:viaOpenGate},
      {id:'force',label:'ระดับทัณฑ์ / Intensity',choices:forceChoices,selected:pick.inten||heaven,disabled:heaven},
    ];
    // L2: what is chosen under Where / Keeper / Intensity shows as a thumbnail + name to the right of that command until it changes or the warrant goes out
    const forceNow = heaven ? null : pick.inten;
    const pickedChip = {
      where: stDef ? `<img src="${esc(stBg(stDef.k))}" alt=""><b>${esc(tx(stDef.name))}</b>` : '',
      keeper: viaOpenGate ? `<b>${esc(t('trial.noKeeper'))}</b>` : crewNow ? `<img src="${esc(artUrl(crewNow.self ? 'hero-yama-profile' : `crew-${crewNow.k}-profile`) || artUrl(crewNow.self ? 'hero-yama' : `crew-${crewNow.k}`))}" alt=""><b>${esc(txName(crewNow.name))}</b>` : '',
      force: forceNow ? `<img src="${esc(forceIcon(forceNow))}" alt=""><b>${esc(tx(INTENSITY[forceNow]))}</b>`
        : heaven ? `<strong aria-hidden="true">🕊️</strong><b>${esc(t('trial.noPunishment'))}</b>` : '',
    };
    const trialWheel = `<section class="comment8-menu" aria-label="${esc(tx('คำสั่งออกหมาย'))}">
      <div class="comment8-commands">${courtGroups.map((v,i)=>`<button type="button" class="court-command ${v.selected?'has-selection':''}" data-court-panel="${v.id}" style="--command-index:${i}" aria-expanded="${courtPanel===v.id}" ${v.disabled?'disabled':''}${v.note?` title="${esc(tx(v.note))}"`:''}><span>${esc(v.label.split(' / ')[getLang()==='en'?1:0])}</span>${pickedChip[v.id]?`<span class="court-picked" data-picked="${v.id}">${pickedChip[v.id]}</span>`:''}</button>`).join('')}
        <button type="button" id="t-go" class="court-command court-issue ${ready?'ready':''}" style="--command-index:4" ${ready?'':'disabled'}><span>${esc(t('trial.warrant'))}</span></button>
      </div>
      ${courtGroups.map(v=>`<div class="court-options ${courtPanel===v.id?'is-open':''}" data-court-options="${v.id}" ${courtPanel===v.id?'':'inert'} aria-label="${esc(getLang()==='en'?v.label.split(' / ')[1]:v.label)}">${v.choices}</div>`).join('')}
      ${missing?`<small class="court-missing" role="status">${esc(missing)}</small>`:''}
    </section>`;


    // ข้อความไต่สวนอยู่ขวาตลอดเวลา ส่วนตัวเลือกคำตัดสินย้ายไปเป็นวงไอคอนแล้ว
    const roarHint = s.roarHint != null ? g.roarTarget(s)?.i : null;
    const opt = `<h4>${s.case ? esc(t('trial.chooseIssue')) : esc(tx('ข้ออ้างของเขา — เลือกข้อที่ขัดกับสำนวน'))}</h4>` + s.lines.map(l => {
      const cls = !l.used ? '' : l.kind === 'solid' ? 'miss' : 'hit';
      return `<button class="say ${cls}${roarHint === l.i && !l.used ? ' roar-hint' : ''}" style="${roarHint === l.i && !l.used ? 'outline:3px solid #e9b448' : ''}" data-line="${l.i}" ${l.used || s.presses <= 0 ? 'disabled' : ''}
        >${roarHint === l.i && !l.used ? '💢 ' : ''}${l.used ? (l.kind === 'solid' ? '✗ ' : '✓ ') : ''}“${esc(tx(soulTestimonyLine(s, l, formatAdmission)))}”</button>`;
    }).join('');

    const foePose = Date.now() < fearUntil && activeSoulPose || Date.now() < powerPoseUntil && powerPose || null;
    const foeSrc = foePose || baseSoulSrc;
    // P2: a menu click repaints the whole room — carry Yama's live idle <img> across so the sprite never falls back to the painting
    const keepYama = dlg.querySelector('.trial-hud .hud-stage .fig.you img[data-yama-idle]');
    dlg.innerHTML = `
    <div class="hud trial-hud trial-comment8${Date.now() < fearUntil ? ' is-fear-zoom' : ''}" style="background-image:url('${artUrl('BG-Turn-Base', 'webp')}')">
      <div class="cam-world" style="background-image:url('${artUrl('BG-Turn-Base', 'webp')}')"><div class="hud-stage cam-stage-box">
        <div class="fig you" data-cam="you"><img src="${heroFace()}" alt=""
               onerror="this.onerror=null;this.src='${artUrl('hero-yama')}'">
          <span class="nm">${esc(txName(HERO_NAME))}</span></div>
        <div class="fig foe${foePose ? ' has-soul-pose' : ''}${Date.now() < fearUntil ? reaction==='relief'?' is-relieved':' is-frightened' : ''}" data-cam="suspect"><img src="${esc(revisedImageUrl(foeSrc))}" class="${trialSoulFaceClass(foeSrc)}" alt=""
               onerror="this.onerror=null;this.src='${DEDICATED_SPIRIT_ART.spirit7}'">
          ${spiritNameHtml(g.spiritTrait?.(s), txName(s.name || s.who))}
          <div class="soul-relief" aria-hidden="true"><i class="relief-tear left"></i><i class="relief-tear right"></i></div>
          <div class="soul-fear" aria-hidden="true"><i class="fear-gloom"></i><i class="fear-burst"></i><i class="fear-sweat s1"></i><i class="fear-sweat s2"></i><i class="fear-sweat s3"></i><i class="fear-tremble l"></i><i class="fear-tremble r"></i></div></div>
      </div></div>
      <div class="hud-scrim"></div>
      <span class="corner-tick tl"></span><span class="corner-tick tr"></span>
      <span class="corner-tick bl"></span><span class="corner-tick br"></span>
      <div class="top-left-icons">
        <button class="trial-pause" data-trial-pause aria-label="${esc(t('trial.pause'))}"><img src="img/ui/icon-pause.webp?v=dr1b1-icons" alt=""></button>
        <button class="icon-settings-mini" data-arena-settings title="${esc(t('trial.settings'))}"><img src="img/ui/icon-setting2.webp?v=dr1b1-icons" alt=""></button>
      </div>
      <button class="trial-close" data-close aria-label="${esc(t('trial.close'))}">${CLOSE_IMG}</button>

      <div class="hud-body">
        <div class="hud-stage">
          <span class="trial-case-no">${esc(t('trial.caseNo'))}${getLang()==='en' ? ' #' : ' : '}${String(s.id).padStart(3, '0')}</span>
          ${trialWheel}
        </div>

        <div class="hud-right">
          <div class="trial-top-actions" aria-label="${esc(tx('คำสั่งคดี'))}">${topActions}</div>
          <div class="hud-card hud-rec">
            <h4>${esc(t('trial.readAloud'))}</h4>
            ${s.face ? `<div class="deed allegation">${esc(tx(s.face))}</div>` : ''}
            ${s.faceNote ? `<div class="deed face-note">${esc(tx(s.faceNote))}</div>` : ''}
            ${claimed.map(m => publicMeritLine(m, 'deed merit')).join('')}
            ${known.map(d => `<div class="deed allegation">${deedLine(d)}</div>`).join('')}
            ${!s.face && !claimed.length && !known.length ? `<div class="deed">${esc(tx('สำนวนว่างเปล่า'))}</div>` : ''}
            ${s.back ? `<div class="deed" style="color:var(--destructive)">${esc(txf('↩️ ลงทัณฑ์ {terms} วาระแล้วยังไม่สำนึก · ถูกส่งกลับเข้าคิวก่อนเกิดใหม่',{terms:s.back.gave}))}</div>` : ''}
          </div>

          <div class="hud-card hud-opt">${opt}</div>

          <div class="hud-card">
            <h4>${esc(t('trial.saveRecord'))}</h4>
            <div class="hud-log">${soulTestimonyLog(s,formatAdmission).slice(-6).map(x =>
              `<div class="${x.kind === 'truth' || x.kind === 'confess' ? 'hi' : ''}">${esc(tx(x.text))}</div>`).join('')
              || `<div>${esc(tx('ยังไม่มีอะไร — เขายืนก้มหน้าอยู่เฉย ๆ'))}</div>`}</div>
          </div>
        </div>
      </div>

      <div class="hud-bottom">
        ${s.storyHearing ? niraAdviceOrbHtml(s) : kanOrbHtml(g, s, artUrl('crew-kan-profile'), kanClueResult, getLang())}${kinAssistHtml(s)}
        <div class="port you">
          <img src="${artUrl('hero-yama-profile') || artUrl('hero-yama')}" alt=""
               onerror="this.onerror=null;this.src='${artUrl('hero-yama')}'">
          <span class="who2"><b>${esc(txName(HERO_NAME))}</b><small>${esc(t('trial.hp'))} ${Math.round(g.hp)}/${g.hpMax}</small><small>${esc(t('battle.mp'))} ${Math.round(g.mp)}/${g.mpMax}</small><span class="trial-mpbar"><i style="width:${Math.max(0,Math.min(100,100*g.mp/g.mpMax))}%"></i></span><span class="trial-hpbar"><i style="width:${Math.max(0,Math.min(100,100*g.hp/g.hpMax))}%"></i></span></span>
        </div>
        <!-- การ์ดรูป+ชื่อวิญญาณ (.port.foe) เอาออก 18 ก.ย. 2569 (ข้อ A ของคุณเป้) — บนจอแคบมันทับ
             .hud-log ด้านบน และข้อมูลตัวตนซ้ำกับ .fig.foe ที่อยู่บนเวทีอยู่แล้ว (รูป+ชื่อเดียวกัน)
             เอาออกทุกจอ ไม่ใช่แค่จอแคบ — ดูสะอาดกว่าและไม่เสียข้อมูลอะไรไป การ์ดยมบาทน้อยฝั่งซ้ายคงไว้ -->
      </div>
    </div>
    ${!g.taught.includes('trial-calculation') ? `<div class="trial-first-lesson" role="dialog" aria-modal="true" aria-label="${esc(tx('วิธีออกหมายครั้งแรก'))}">${guideHtml(firstTrialLesson)}<button class="gold" data-lesson-done>${esc(tx('เข้าใจแล้ว เริ่มสอบสวน'))}</button></div>`
        : !g.taught.includes('interrogation-traits') ? traitLessonHtml(traitLessonPage) : ''}`;
    const lesson = dlg.querySelector('.trial-first-lesson');
    dlg.querySelector('.trial-hud').inert = !!lesson; dlg.firstElementChild.repaintLanguage=paint;
    if (lesson && dlg.open) lesson.querySelector('button').focus({preventScroll:true});

    // N2: Yama stands (map idle pose) instead of bobbing — the suspect keeps floating
    const yamaImg = dlg.querySelector('.trial-hud .hud-stage .fig.you img');
    if (keepYama && yamaImg) { yamaImg.replaceWith(keepYama); mountYamaTrialIdle(keepYama, g.outfit || g.zone); }
    else mountYamaTrialIdle(yamaImg, g.outfit || g.zone);
    if (scrollAt) dlg.querySelector('.hud').scrollTop = scrollAt;
    if(dossierScroll)dlg.querySelector('.hud-right').scrollTop=dossierScroll;

    // Keep flying lists inside the interrogation half, including narrow portrait screens.
    requestAnimationFrame(()=>{
      const stage=dlg.querySelector('.trial-comment8 .hud-body > .hud-stage'),menu=stage?.querySelector('.comment8-menu'),pane=menu?.querySelector('.court-options.is-open');
      if(!stage?.isConnected||!pane)return;
      const command=menu.querySelector(`[data-court-panel="${pane.dataset.courtOptions}"]`);
      const gap=-12+command.offsetLeft;
      const left=Math.max(-menu.offsetLeft,Math.min(menu.offsetWidth+gap,stage.clientWidth-menu.offsetLeft-pane.offsetWidth-8));
      pane.style.left=`${left}px`;
      pane.style.top=`${command.offsetTop}px`;
      const initialTop=pane.offsetTop;
      const remaining=Math.max(90,stage.clientHeight-menu.offsetTop-initialTop-18);
      pane.style.maxHeight=`${Math.max(90,Math.min(remaining,dlg.getBoundingClientRect().bottom-pane.getBoundingClientRect().top-18))}px`;
    });

    bindCommandPress(dlg.querySelector('.trial-comment8'));
    trialCameraAttach();
    mountCourtLight(dlg.querySelector('.trial-comment8'), s, { rectOf:camera.rectOf, spriteRect:spriteRectSync, warm:warmSpriteBox,
      talk:() => talkStage('court'), held:() => testimonyDue || fearBusy });   // BL2: ?courtlight=0 = off
    if (testimony) { dlg.append(testimony.wrap); dlg.querySelector('.trial-hud')?.setAttribute('inert', ''); testimony.view?.restage?.(); }   // a repaint under the talk scene keeps it
    // ---- ผูกปุ่ม ----
    dlg.querySelectorAll('[data-court-panel]').forEach(button=>button.onclick=()=>{courtPanel=courtPanel===button.dataset.courtPanel?null:button.dataset.courtPanel;camera.cue('idle');paint();});   // M1: picking a menu goes back to the wide shot
    dlg.querySelectorAll('.court-options').forEach(pane=>pane.querySelectorAll('.orb-choice').forEach((button,i)=>button.style.setProperty('--choice-index',i)));
    dlg.querySelector('.comment8-menu')?.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();courtPanel=null;paint();}});
    dlg.querySelector('[data-lesson-done]')?.addEventListener('click', () => { g.taught.push('trial-calculation'); g.save(); paint(); });
    dlg.querySelector('[data-trait-lesson-next]')?.addEventListener('click', () => {
      if (traitLessonPage < firstInterrogationLesson.length - 1) traitLessonPage++;
      else { g.taught.push('interrogation-traits'); g.save(); }
      paint();
    });
    dlg.querySelector('[data-trial-pause]').onclick = () => openPause(true);
    dlg.querySelector('[data-cmd="ask"]').onclick = () => dlg.querySelector('[data-line]:not(:disabled)')?.focus();
    bindKanClue(dlg,g,s,clue=>{kanClueResult=clue.text;sfx('crack');g.save();paint();refresh();testimonyLater(g.zone==='cyberhell'&&g.guardActive?.()?1600:0,(s.said||[]).length-1);if(g.zone==='cyberhell'&&g.guardActive?.())playWatsonTrialScan();});   // E7-4 (b): WATSON-03 scans while the evidence (Kan's clue) is checked
    dlg.querySelector('[data-nira-advice]')?.addEventListener('click', () => {   // FB3-EV1: Rae R1 A3 - Nira advises holding the case (the line joins the record, the hold button gets the "Nira advises" tag)
      if (s.niraAdvised) return; s.niraAdvised = true; s.said.push({ kind:'hint', text:getLang() === 'en' ? SITA.hearing.nira.sayEn : SITA.hearing.nira.say }); sfx('crack'); g.save(); paint(); testimonyPlay(s.said.length - 1);
    });
    dlg.querySelector('[data-kin-assist]')?.addEventListener('click',()=>{const from=s.said?.length||0;if(g.kinAssist(s)){sfx('crack');paint();refresh();testimonyPlay(from);}});   // Z2-EVENTS: the relative tells the truth himself
    dlg.querySelector('#t-guide').onclick = () => {
      const caseGuide = keeperCaseGuideHtml(g, s, pick.st, shownCrew, c =>
        c.self ? artUrl('hero-yama-profile') || artUrl('hero-yama') : crewArt(c, '-profile'));
      openHelp('guide', true, caseGuide);
    };
    dlg.querySelectorAll('[data-pickkey]').forEach(el => el.onclick = () => {
      pick[el.dataset.pickkey] = el.dataset.k ?? +el.dataset.v;
      if (el.dataset.pickkey === 'st') {
        const station = g.stations.find(x => x.def.k === pick.st);
        pick.cr = station?.slots.length ? station.crewK : null;
      }
      courtPanel = null;
      trialError = '';
      paint();
    });
    dlg.querySelectorAll('[data-line]').forEach(el => el.onclick = () => {
      if (fearBusy || testimonyDue) return;
      const from = s.said?.length || 0, lead = s.lines[+el.dataset.line] ? soulTestimonyLine(s, s.lines[+el.dataset.line], formatAdmission) : '';
      const hit = s.lines[+el.dataset.line]?.kind !== 'solid';   // the ✓ lines: deny / boast / plea — a "solid" line is the wrong one to press
      reaction=pressReaction(g,s,s.lines[+el.dataset.line])||'fear';
      const nextSoulPose = soulPoseForPress(g, s, s.lines[+el.dataset.line], baseSoulSrc);
      const r = g.press(s, +el.dataset.line);
      const revealed = !!r?.some(x => x.kind === 'truth' || x.kind === 'confess');
      if (r) sfx(revealed ? 'crack' : 'deny');
      if (!r) return;
      if (s.storyHearing) { testimonyNext(from, lead); paint(); refresh(); return; }   // FB3-EV1: nothing said to Sita moves the camera or frightens her (she is no liar)
      const weeps = !hit && !!nextSoulPose;   // TA4: only the calm elder has a drawing for a "solid" line - he gets the same beat as a correct press
      if (!hit && !weeps) testimonyNext(from, lead);
      if (!hit) { if (weeps) reaction = 'relief'; else { paint(); refresh(); return; } }   // a wrong press never moves the camera (the calm elder's grief lines are the one exception)
      // P2: a correct press = camera closes in on the SPIRIT (Yama steps out of frame), the spirit panics, then the confession appears and the camera relaxes
      fearBusy = true; fearUntil = Date.now() + FEAR_BEAT_MS + FEAR_AFTER_MS; powerPoseUntil = 0;
      activeSoulPose = revealed || weeps ? nextSoulPose : null;
      const soulFig = dlg.querySelector('.fig.foe');
      soulFig?.classList.toggle('has-soul-pose', !!activeSoulPose);
      if (activeSoulPose && soulFig) soulFig.querySelector('img').src = revisedImageUrl(activeSoulPose);
      // portrait: the ✓ lines sit below the fold, so bring the stage into view for the beat and put the reader back afterwards
      const backTo = dlg.scrollTop; if (backTo > 40) dlg.scrollTo({ top:0, behavior:'smooth' });
      const hud = dlg.querySelector('.trial-comment8');
      hud?.classList.add('is-fear-zoom'); dlg.querySelector('.fig.foe')?.classList.add(reaction==='relief'?'is-relieved':'is-frightened');
      camera.cue('interrogate-reveal', { targets:'suspect' });
      reactionTimers.push(setTimeout(() => { if (trialClosed || !dlg.open || !dlg.querySelector('.trial-hud')) return; paint(); refresh(); }, FEAR_BEAT_MS));
      reactionTimers.push(setTimeout(() => { if (trialClosed || !dlg.open || !dlg.querySelector('.trial-hud')) return; camera.cue('idle'); fearUntil = 0; fearBusy=false; activeSoulPose=null;
        const soulFig = dlg.querySelector('.fig.foe');
        soulFig?.classList.remove('has-soul-pose');
        if (soulFig) soulFig.querySelector('img').src = baseSoulSrc;
        dlg.querySelector('.trial-comment8')?.classList.remove('is-fear-zoom'); dlg.querySelector('.fig.foe')?.classList.remove('is-frightened','is-relieved');
        if (backTo > 40) dlg.scrollTo({ top:backTo, behavior:'smooth' });
        testimonyPlay(from, lead); }, FEAR_BEAT_MS + FEAR_AFTER_MS));
    });
    // M2: a repaint replaces the stage — keep an effect that is still playing (interrogation hypnosis / mirror) on the new one
    if (!fxIdle()) attachBattleFx(dlg.querySelector('.hud-stage'));
    const trialFx = async k => {
      try {
        if (k !== 'hypno' && k !== 'mirror') return;
        const stage = dlg.querySelector('.hud-stage'); if (!stage) return;
        attachBattleFx(stage);
        const sr = stage.getBoundingClientRect(), kk = sr.width / (stage.offsetWidth || sr.width) || 1;
        const cam = hasBattleCamera();   // M1 camera: battleSpriteRect / rectOf already return stage-local, un-zoomed px
        const rectOf = async sel => { const im = stage.querySelector(sel); if (!im) return null; let r = null; try { r = await battleSpriteRect(im); } catch (e) { r = null; }
          if (!r || !(r.r > r.l)) { if (cam) return cameraRectOf(im); const e = im.getBoundingClientRect(); r = { l:e.left, t:e.top, r:e.right, b:e.bottom }; }
          return cam ? { l:r.l, t:r.t, r:r.r, b:r.b } : { l:(r.l - sr.left) / kk, t:(r.t - sr.top) / kk, r:(r.r - sr.left) / kk, b:(r.b - sr.top) / kk }; };
        const you = await rectOf('.fig.you img'), foe = await rectOf('.fig.foe img');
        if (!you) return;
        const delay = dlg.querySelector('.action-cutscene') ? ACTION_CUT_MS - 120 : 0;
        playBattleFx(k === 'hypno' && foe ? { recipe:'hypno', src:you, targets:[{ rect:foe, dmg:0 }], side:'foe', delay } : { recipe:'mirror', src:you, targets:[{ rect:you, dmg:0 }], side:'foe', delay });
      } catch (e) { /* effect only */ }
    };
    dlg.querySelectorAll('[data-pw]').forEach(el => el.onclick = () => {
      const k = el.dataset.pw, from = s.said?.length || 0;
      if (testimonyDue) return;
      if (!g.usePower(k, s)) return;
      if (powerScares(s, k)) {   // the spirit is shown what it hid: "scared" drawing from the cutscene until a beat after the effect
        const pose = soulPoseForScare(s, baseSoulSrc);
        if (pose) {
          powerPose = pose; powerPoseUntil = Date.now() + ACTION_CUT_MS + POWER_POSE_AFTER_MS;
          clearTimeout(powerPoseTimer);
          powerPoseTimer = setTimeout(() => { powerPose = null; powerPoseUntil = 0;
            if (trialClosed || !dlg.open || Date.now() < fearUntil) return;
            const fig = dlg.querySelector('.fig.foe'); fig?.classList.remove('has-soul-pose'); const im = fig?.querySelector('img'); if (im) im.src = baseSoulSrc; }, ACTION_CUT_MS + POWER_POSE_AFTER_MS);
          reactionTimers.push(powerPoseTimer);
        }
      }
      powerSound(k); paint(); refresh(); playActionCutscene(k); trialFx(k);
      camera.cue('interrogate-reveal', { targets:'suspect', action:k });   // M1: hypnosis / mirror / roar = the big lean-in
      testimonyLater(ACTION_CUT_MS + 700, from);
    });

    const sk = dlg.querySelector('#t-skip');
    if (sk) sk.onclick = () => {
      if (s.storyHearing) { if (g.resolveSitaCase('hold')) { sfx('stamp'); showSitaVerdict('hold'); speakStoryVerdict('skip'); } return; }   // FB3-EV1: "พักคดีนี้" is her third verdict (hold the case for checking)
      if (archivedFile) { g.save(); dlg.close(); return; }
      if (g.defer()) { sfx('deny'); showVerdictCut('skip', verdictArt); }
    };
    const jl = dlg.querySelector('#t-jail');
    if (jl) jl.onclick = () => { if (g.jail(s.id)) { sfx('stamp'); showVerdictCut('hold', verdictArt); } };

    const go = dlg.querySelector('#t-go');
    if (go) go.onclick = () => {
      const st = pick.st, cr = pick.cr, inten = pick.inten;
      const reason = g.trialWarrant(s, pick).viaOpenGate ? g.hearingBlock(s.id, !!s.storyHearing) : g.assignBlock(s.id, st, cr, !!s.storyHearing);
      if (reason) { trialError = blockText(reason); paint(); return; }
      const gen = dlgGen;
      // C1226-FIX: let Yama's thumb up be seen before the verdict takes the screen; what was chosen at the press is what is issued
      afterThumbUp(dlg, dlg.querySelector('.trial-hud .hud-stage .fig.you img'), () => {
      if (gen !== dlgGen || !dlg.open) return;   // the desk was closed or replaced meanwhile: nothing is issued
      if (s.storyHearing) {   // FB3-EV1: the writ is "pressed" in the ordinary room but never carried out - Sita's case closes (sentence = any station, free = the gate of heaven) and Hanuman comes down
        const heavenGate = !!STATIONS.find(d => d.k === st)?.heaven, k = heavenGate ? 'free' : 'punish';
        if (!g.resolveSitaCase(k, { station:STATIONS.find(d => d.k === st)?.name || st, crew:cr, level:inten })) { trialError = t('trial.failed'); paint(); return; }
        sfx(heavenGate ? 'heaven' : 'stamp'); pick = { st:null, cr:null, inten:null }; showSitaVerdict(k); speakStoryVerdict(verdictKind(st)); return;
      }
      if (g.needBattle(s)) {                     // เปิดฉากใหม่ทับกล่องเดิมผ่าน openDlg รุ่นเดียว ลด race จาก close event
        if (!g.startBattle(s)) { trialError = t('trial.failed'); paint(); return; }
        openBattle(res => { if (res === 'win' && !doVerdict(s, st, cr, inten, verdictArt)) openTrial(blockText(g.assignBlock(s.id, st, cr)) || t('trial.failed')); else refresh(); });
        return;
      }
      if (!doVerdict(s, st, cr, inten, verdictArt)) { trialError = blockText(g.assignBlock(s.id, st, cr)) || t('trial.failed'); paint(); }
      });
    };
  };

  paint();
  openDlg('hudwrap town-interior');
  // FB8-T3 T2c: a known spirit's opening words are told in the talk scene too - once per spirit, before anything has been pressed or used on it
  if (s.case && !s.openingHeard && s.said?.length && s.said.every(r => r.kind === 'deny' || r.kind === 'kin')) { s.openingHeard = true; testimonyNext(0); }
  // ข้อ A คุณเป้ 24 ก.ย. 2569 — ตวาดข่มขู่โชว์เวลานับถอยหลังบนปุ่ม ต้องรีเฟรชเองเป็นระยะ
  // (paint() ปกติวาดใหม่แค่ตอนมีการกดปุ่ม ไม่ใช่ทุกวินาที) — อัปเดตแค่ปุ่มเดียวตรง ๆ ไม่เรียก paint() เต็ม
  // ทุกวินาที เพราะจะรื้อ DOM ทั้งกล่องทิ้งโดยไม่จำเป็น (เจอปัญหาอิลิเมนต์อื่นเด้งหาย/โฟกัสหลุดตอนทดสอบจริง)
  // เคลียร์ทิ้งตอนปิดกล่อง ไม่งั้น interval ค้างวิ่งทั้งเกม
  const roarTick = setInterval(() => {
    if (!dlg.open || !dlg.querySelector('.trial-hud')) { clearInterval(roarTick); return; }
    const kan=dlg.querySelector('[data-kan-clue]');
    if(kan)refreshClueButton(kan,g,s,getLang());
    const b = dlg.querySelector('[data-pw="roar"]');
    if (!b) return;
    const why = tx(g.roarWhy(s));
    if (why) { b.disabled = true; b.title = why; const badge = b.querySelector('i'); if (badge) badge.textContent = why; return; }
    const ok = g.powerReady('roar');
    if (ok && !b.disabled) return;               // พร้อมอยู่แล้ว ไม่ต้องอัปเดตซ้ำทุกวิ
    if (ok) { b.disabled = false; }               // เพิ่งครบเวลา — ปลดล็อกปุ่ม (ผู้เล่นกดได้ทันทีไม่ต้องรอ action อื่น)
    const badge = b.querySelector('i');
    if (badge) badge.textContent = ok ? '✓' : fmtCountdown(g.powerOf('roar').readyAt);
    b.title = ok ? tx('ตวาดข่มขู่ — พร้อมใช้ — ไม่ต้องใช้ item') : txf('ตวาดข่มขู่ — รออีก {time}', {time:fmtCountdown(g.powerOf('roar').readyAt)});
  }, 1000);
  onDlgClose(() => { trialClosed=true;if(testimony){dlg.removeEventListener('cancel',testimonyEsc);testimony.view?.drop();testimony.wrap.remove();testimony=null;}reactionTimers.forEach(clearTimeout);clearInterval(roarTick); camera.detach(); sceneMusic(); refresh(); });
}

/** M1: bind the camera to the interrogation scene. The world is the whole .trial-comment8 (behind the panels); the two figures live in a
 *  stage-sized box inside it that is placed over the real .hud-stage, so every % position in the CSS stays valid. Only the scene zooms —
 *  the right-hand panels, menu, cards and bottom bar are above the world. */
function trialCameraAttach() {
  const hud = dlg.querySelector('.trial-comment8');
  const box = hud?.querySelector('.cam-stage-box'), real = hud?.querySelector('.hud-body > .hud-stage');
  if (!hud || !box || !real) return;
  const place = () => {
    if (!hud.isConnected) return;
    const h = hud.getBoundingClientRect(), r = real.getBoundingClientRect();
    if (camera.stageEl() !== hud) return;
    const z = camera.applied().z, o = { x:h.left + hud.clientLeft, y:h.top + hud.clientTop };
    // the real stage is not transformed, so its rect is already "at rest"; the world is positioned at the hud origin with identity layout
    void z;
    for (const [k, v] of Object.entries({ left:r.left - o.x, top:r.top - o.y, width:r.width, height:r.height }))
      box.style.setProperty(k, `${v}px`, 'important');
    box.style.setProperty('min-height', '0', 'important');
  };
  camera.attach(hud);
  mountSceneAtmosphere(hud,{zone:g.zone,context:'trial',paused:()=>userPaused||document.hidden});
  place(); requestAnimationFrame(place);
  mountCardBackdrop(hud);
  if (typeof ResizeObserver === 'function') { const ro = new ResizeObserver(() => { if (hud.isConnected) place(); else ro.disconnect(); }); ro.observe(hud); ro.observe(real); }
}

/** ออกหมายจริง — ใช้ร่วมกันระหว่างแถบบัญชาการกับห้องสอบสวน */
function doVerdict(soul, stK, crK, inten, images) {
  const firstNewStory = g.storyQueue.length;
  const heaven = !!STATIONS.find(d => d.k === stK)?.heaven;
  const openGate = heaven && g.canSendToHeavenUnbuilt(soul);
  if (!(openGate ? g.sendToHeavenUnbuilt(soul.id) : g.assign(soul.id, stK, crK, heaven ? 1 : inten))) return false;
  sfx(heaven ? 'heaven' : 'stamp');
  pick = { st: null, cr: null, inten: null };
  const kind = verdictKind(heaven ? 'sawan' : stK);
  const review = () => {
    if (g.pendingVerdict) showVerdict(g.pendingVerdict);
    refresh();
  };
  // Play the existing reveal here. completeStory marks Loki seen, so his
  // later event prompt still starts the fight but won't repeat the comic.
  if (soul.case === LOKI.caseKey) g.queueStory(LOKI.revealStory);
  const story = g.storyQueue.slice(firstNewStory).find(p => p.stage === 'comic' &&
    (p.key === LOKI.revealStory || /^(z2-orochi-reveal|z1-khunphaen-open|z2-wukong-open|z2-satori-farewell|deva-th-)/.test(p.key)));
  if (!kind) {
    review();
    dlg.close();
  } else if (story) {
    story.verdictVoice = kind;
    g.storyQueue.splice(g.storyQueue.indexOf(story), 1);
    g.storyQueue.unshift(story);
    showPendingStory(true);
  } else showVerdictCut(kind, images, review);
  return true;
}

// ---------- ศูนย์จัดทีม / ร้านค้า / ผู้ตรวจการ ----------
/** P4 §3.3 — แผ่นรายละเอียดพลัง · เปิดทับกล่องที่เปิดอยู่ (โต๊ะนิรา/ทีมชายแดน) เป็นชั้นเล็ก ๆ ไม่แทนกล่อง จึงกลับมาที่เดิมเสมอ
 *  ไม่มีกล่องเปิดอยู่ (โปรไฟล์/แท็บ/แผงข้อมูล) → ใช้ modal() ปกติ */
let afterPowerSheet = null;
function openPowerSheet(k) {
  const html = powerSheetHtml(g, k);
  if (!html) return;
  const bind = (root, close) => {
    root.querySelectorAll('[data-power-close]').forEach(b => b.onclick = close);
    const done = ok => { close(); if (ok) { sfx('coin'); afterPowerSheet?.(); refresh(); } };
    root.querySelectorAll('[data-power-hire]').forEach(b => b.onclick = () => done(b.dataset.powerHire === 'guard' ? g.hireGuard() : g.hire(b.dataset.powerHire)));
    root.querySelectorAll('[data-power-party]').forEach(b => b.onclick = () => { const ok = g.toggleParty(b.dataset.powerParty); if (ok) sfx('crack'); done(ok); });
    root.querySelector('button:not(:disabled)')?.focus();
  };
  if (dlg.open) {
    dlg.querySelector('.power-sheet-layer')?.remove();
    const layer = document.createElement('div'); layer.className = 'power-sheet-layer'; layer.innerHTML = html;
    const close = () => { layer.remove(); };
    layer.addEventListener('click', e => { if (e.target === layer) close(); });
    layer.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } });
    dlg.append(layer); bind(layer, close);
  } else modal(`<div class="power-sheet-wrap">${html}</div>`, d => bind(d, () => d.close()), 'power-dialog');
}
// ป้ายไอคอนพลังอยู่ในปุ่ม/การ์ดหลายแบบ — ดักตอน capture เพื่อไม่ให้ปุ่มแม่ (เลือกเข้าทีมชายแดน ฯลฯ) ทำงานไปด้วย
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-power]');
  if (!b) return;
  e.preventDefault(); e.stopPropagation(); openPowerSheet(b.dataset.power);
}, true);
document.addEventListener('keydown', e => {
  if(g.mapTravel)return;
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const b = e.target.closest?.('[data-power]');
  if (!b) return;
  e.preventDefault(); e.stopPropagation(); openPowerSheet(b.dataset.power);
}, true);

const plainQuest = text => String(text || '').replace(/\*\*|`/g,'').replace(/\*\([^)]*\)\*/g,'').replace(/ · ผล:.*/g,'');
function historyHtml(){
  const cards=openHistoryCards(g);
  const note=showFamilyNote(g)?`<h3>${esc(tx('วงศ์เดียวกัน คนละยุค เวลาในนรกไม่เรียงตามปี'))}</h3><p>${esc(tx('ยมทูตแต่ละโซนเป็นคนละคน พ่อค้าควันทองเป็นคนเดียวกันทุกโซน'))}</p>`:'';
  return `<section class="character-history"><h2>${esc(tx('ประวัติตัวละคร'))}</h2><div class="guide-card-grid">${cards.map(p=>`<article class="guide-card" data-history="${esc(p.id)}"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></article>`).join('')}</div>${note}</section>`;
}
function openOwnerQuests(npc){
  const quests=questsForActor(g,npc);if(!quests.length)return;
  if(quests.length===1){openQuests(quests[0].id,{owner:npc});return;}
  const person=questTarget(g,quests[0]);
  modal(`<h2>${getLang()==='en'?'Quests from '+esc(txName(person.name)):'ภารกิจของ'+esc(person.name)}</h2>${quests.map(q=>`<article class="quest-journal-card"><h3>${esc(tx(q.title))}</h3><button type="button" data-owner-quest="${esc(q.id)}">${tx(questState(g,q.id).step===0?'คุยเพื่อรับเรื่อง':'คุยเรื่องที่รับไว้')}</button></article>`).join('')}<button data-close>${t('common.close')}</button>`,d=>d.querySelectorAll('[data-owner-quest]').forEach(button=>button.onclick=()=>openQuests(button.dataset.ownerQuest,{owner:npc})),'quest-journal');
}
function openQuests(id = null,{owner=null,notice='',celebrate=false}={}){
  const q=QUESTS.find(q=>q.id===id),s=q&&questState(g,id),p=q&&questTarget(g,q),blocked=(!q||!q.kin)&&questsPaused(g);
  const zoneName=z=>ZONES.find(x=>x.k===z)?.name||z;
  if(!q){openHelp('quests');return;}
  const waiting=!q.kin&&!q.feather&&s.step===2;   // (the feather quest has no judgement to wait for: its step 2 is the walk to the ash pit)
  const choiceAt=q.kin?(q.id==='kinGuard'?2:1):q.id==='sqBoon'?1:3;
  // QUEST-REWARDS: sqKan / sqBoon / sqGuard end in a fight at step 3. After a lost fight the choice is already saved (retry = no choice buttons)
  const fightQuest=!q.kin&&questNeedsFight(q.id)&&s.step===questFightStep(q)&&!s.fought;
  const retryFight=fightQuest&&(s.fightLost||q.id!=='sqBoon'&&[0,1].includes(s.choice));
  const choices=q.choices.length>0&&s.step===choiceAt&&!(q.id==='sqDam'&&s.verdict&&!s.verdict.right)&&!retryFight;
  const lines=questDialogue(g,q);
  const ownerConversation=owner===p.npc&&g.zone===p.zone;
  const handoffNeed=questHandoffNeed(g,q),retryNow=retryFight&&!!s.fightLost;   // retry after a lost fight goes straight back in, no pre-fight scene
  const acceptanceNeedsTalk=s.step===0&&!ownerConversation;
  const art=p.art||artUrl('crew-'+p.npc,'png',p.zone);
  // QUEST-DAM-B: the feather quest words its own buttons (Rae) and shows the ash it still needs
  const fb=q.feather?featherText().buttons:null,featherGive=!!q.feather&&s.step===1&&!s.done,
    featherNeed=featherGive?`<p class="quest-need" role="status">${Object.entries(FEATHER_NEED).map(([k,n])=>esc(featherText().have(k,Math.min(n,g.inventory?.[k]||0),n))).join(' · ')}</p>`:'';
  const nextLabel=q.feather?(s.step===0?fb.take:featherGive?fb.give:fightQuest?(retryFight?tx(QUEST_FIGHT_SYSTEM_TEXT.retry):fb.place):fb.talk):(s.step===0?'รับภารกิจ':fightQuest?(retryFight?tx(QUEST_FIGHT_SYSTEM_TEXT.retry):'เผชิญหน้า'):'คุย · ดำเนินภารกิจ');
  const renderedStep=s.step,questAct=d=>{
      const advanceOnce=createQuestAction(g,id,renderedStep);
      return c=>{if(renderedStep===0&&!ownerConversation||questState(g,id).step!==renderedStep)return;const accepting=renderedStep===0;
        const buttons=[...d.querySelectorAll('[data-quest-next],[data-quest-choice]')],disabled=buttons.map(b=>b.disabled);buttons.forEach(b=>b.disabled=true);
        if(!advanceOnce(c)){buttons.forEach((b,i)=>b.disabled=disabled[i]);return;}
        const line=crossZoneTalk(g,p.npc);if(line)g.log(`${p.name}: ${line}`);if(accepting)trackedQuestId=id;refresh();
        // a quest fight started: show Rae's scene, then the battle (the result scene brings the player back here)
        if(g.battle?.kind==='questFight'){if(retryNow)openBattle(afterQuestFight(id,owner));else openQuestFightScene(id,{owner});return;}
        const closed=questState(g,id).done;
        openQuests(id,{owner,notice:getLang()==='en'?(accepting?`Quest accepted: “${tx(q.title)}”`:closed?`Quest complete: “${tx(q.title)}”`:''):accepting?'รับภารกิจ “'+q.title+'” แล้ว':closed?'ปิดภารกิจ “'+q.title+'” แล้ว':'',celebrate:closed});
      };
  };
  // FB8-T2 (EV6): talking to the owner of the quest is the talk scene - the same rows, the same buttons. The journal (opened from a list) stays a journal.
  const rows=(lines||[]).map(plainQuest);
  if(ownerConversation&&!blocked&&!waiting&&typeof talkWindow==='function'&&hasSpeech(parseScript(rows.join('\n')))){
    const act=questAct(dlg),open=!s.done&&!handoffNeed&&g.zone===p.zone&&questNear(g,q);
    const walk=!s.done&&!handoffNeed&&!questNear(g,q)?[{label:tx('เดินไปจุดนัด'),gold:true,attr:'data-walk-quest',act:()=>{dlg.close();g.walkTo(p.x,p.y);}}]:[];   // the old window's "walk there" button
    const actions=[...walk,...(!open?[]:choices?q.choices.map((c,i)=>({label:tx(c),gold:true,attr:`data-quest-choice="${i}"`,disabled:q.id==='sqMerchant'&&i===1&&g.coin<60,act:()=>act(i)}))
        :[{label:tx(nextLabel),gold:true,attr:'data-quest-next',disabled:featherGive&&!featherHas(g),act:()=>act(null)}]),
      {label:tx('รายการภารกิจ'),attr:'data-quest-list',act:()=>openHelp('quests')},{label:t('common.close'),attr:'data-close',act:()=>dlg.close()}];
    talkWindow(rows,{title:q.title,actions,translatedRows:lines.map(l=>questLine(q,l)),cls:'quest-journal',soul:typeof questSoul==='function'?questSoul(q.id):'',extraHtml:`${notice?`<p class="quest-accepted" role="status">${esc(notice)}</p>`:''}${featherNeed}${
      s.done?`<p>✓ ${tx('ปิดภารกิจแล้ว · รางวัลรับไปแล้วครั้งเดียว')}</p>${questReceiptHtml(s.reward,celebrate)}`:handoffNeed?`<p class="quest-handoff-need" role="status">${esc(handoffText(handoffNeed))}</p>`:''}`});
    return;
  }
  modal(`<h2>${esc(tx(q.title))}</h2>${notice?`<p class="quest-accepted" role="status">${esc(notice)}</p>`:''}<p>${esc(txName(p.name))} · ${esc(tx(zoneName(p.zone)))}</p><img src="${esc(art)}" alt="${esc(txName(p.name))}" style="max-height:160px;max-width:160px;object-fit:contain"><div>${(lines||[]).map(l=>`<p>${esc(questLine(q,l))}</p>`).join('')}</div>${featherNeed}${blocked?`<p>${tx('ไว้หลังเรื่องนี้จบ')}</p>`:waiting?`<p>${tx('รอตัดสินสำนวนที่เรียกไว้แล้ว · กลับไปที่ห้องพิพากษา')}</p>`:s.done?`<p>✓ ${tx('ปิดภารกิจแล้ว · รางวัลรับไปแล้วครั้งเดียว')}</p>${questReceiptHtml(s.reward,celebrate)}`:handoffNeed?`<p class="quest-handoff-need" role="status">${esc(handoffText(handoffNeed))}</p>`:g.zone!==p.zone?`<p>${getLang()==='en'?`Sail to ${esc(tx(zoneName(p.zone)))} and reopen this quest.`:`ไปทางเรือสู่${esc(zoneName(p.zone))} แล้วกลับมาเปิดภารกิจนี้`}</p>`:!questNear(g,q)?`<button data-walk-quest>${tx('เดินไปจุดนัด')}</button>`:acceptanceNeedsTalk?`<button type="button" data-quest-talk>${getLang()==='en'?`Talk to ${esc(txName(p.name))} to accept this quest.`:`คุยกับ${esc(p.name)}เพื่อรับภารกิจ`}</button>`:choices?q.choices.map((c,i)=>`<button data-quest-choice="${i}" ${q.id==='sqMerchant'&&i===1&&g.coin<60?'disabled':''}>${esc(tx(c))}</button>`).join(''):`<button data-quest-next ${featherGive&&!featherHas(g)?'disabled':''}>${esc(tx(nextLabel))}</button>`}<div class="row"><button data-quest-list>${tx('รายการภารกิจ')}</button><button data-close>${t('common.close')}</button></div>`,d=>{
    d.querySelector('[data-quest-list]').onclick=()=>openHelp('quests');
    d.querySelector('[data-quest-talk]')?.addEventListener('click',()=>{if(questNear(g,q))openOwnerQuests(p.npc);});
    d.querySelector('[data-walk-quest]')?.addEventListener('click',()=>{d.close();g.walkTo(p.x,p.y);});
    const act=questAct(d);
    d.querySelector('[data-quest-next]')?.addEventListener('click',()=>act(null));
    d.querySelectorAll('[data-quest-choice]').forEach(b=>b.onclick=()=>act(Number(b.dataset.questChoice)));
  },'quest-journal');
}
// ---------- QUEST-REWARDS · ใบรับของ + ฉากต่อสู้ท้ายภารกิจ ----------
/** "ได้รับ:" rows for a closed quest (coin · EXP · items · the quest's ultimate). `celebrate` = just closed: pop-in animation + sound. */
function questReceiptHtml(r,celebrate=false){
  if(!r)return '';
  const rows=[];
  if(r.coin)rows.push(`<div class="reward-row"><img src="img/ui/icon-coin.webp?v=dr1b1-icons" alt=""><span><b>${esc(t('reward.coin'))}</b></span><span class="amt">${r.coin>0?'+':''}${r.coin}</span></div>`);
  if(r.exp)rows.push(`<div class="reward-row"><span class="badge">EXP</span><span><b>${esc(t('reward.exp'))}</b></span><span class="amt">+${r.exp}</span></div>`);
  for(const[k,n]of Object.entries(r.items||{}))if(n>0&&ITEMS[k])rows.push(`<div class="reward-row">${itemImg(k)}<span><b>${esc(questItemName(k))}</b></span><span class="amt">×${n}</span></div>`);
  if(r.skill&&COMBAT_SKILLS[r.skill])rows.push(`<div class="reward-row power"><img src="${esc(SKILL_ICONS[r.skill]||'')}" alt="" onerror="this.remove()"><span><b>${esc(COMBAT_SKILLS[r.skill].name)}</b><small>${tx('ท่าไม้ตายใหม่')}</small></span></div>`);
  if(!rows.length)return '';
  if(celebrate)sfx('star');
  return `<section class="quest-receipt${celebrate?' celebrate':''}" aria-label="${tx('ได้รับ')}"><h3>${tx('ได้รับ')}:</h3><div class="reward-list">${rows.map((row,i)=>row.replace('class="reward-row','style="--i:'+i+'" class="reward-row')).join('')}</div></section>`;
}
/** scene before the quest fight (Rae's "ก่อนสู้" lines) → the battle itself */
function openQuestFightScene(id,{owner=null}={}){
  const def=QUEST_FIGHTS[id],b=g.battle;
  if(!def||b?.kind!=='questFight')return;
  const s=questState(g,id),lines=fightScene(id,s,'pre');
  const block=e=>e.preventDefault();
  talkWindow(lines.map(plainQuest),{title:def.title,cls:'quest-journal quest-fight-scene',soul:typeof questSoul==='function'?questSoul(id):'',extraHtml:b.ownerJoined?'':`<p class="quest-fight-standby">${esc(getLang()==='en'?`${txName(def.ownerName)} is cheering from the sidelines.`:QUEST_FIGHT_SYSTEM_TEXT.standby(def.ownerName))}</p>`,
    actions:[{label:`⚔️ ${tx(QUEST_FIGHT_SYSTEM_TEXT.enter)}`,gold:true,attr:'data-quest-fight-go',act:()=>{dlg.removeEventListener('cancel',block);if(g.battle?.kind==='questFight')openBattle(afterQuestFight(id,owner));}}]});
  dlg.addEventListener('cancel',block);   // the fight is already open in g.battle: leave through the button only
}
/** openBattle() `after` for a quest fight: win/lose/flee text by Rae, then back to the quest dialogue */
const afterQuestFight=(id,owner)=>(over,done)=>openQuestFightResult(id,done?.over==='win'?'win':'lose',owner);
function openQuestFightResult(id,outcome,owner=null){
  const def=QUEST_FIGHTS[id];if(!def)return;
  const s=questState(g,id),lines=fightScene(id,s,outcome);
  // PART-A: lost / fled → "สู้อีกครั้ง" (same choice, straight back into the fight) or "พักไว้ก่อน" (back to the map; the quest stays at step 3 and can be fought later from the quest window)
  // T5'/0: a lost fight now ends at the tea house (g.pendingRecovery) - no instant retry from the scene; the quest keeps its step and is fought again from the quest window
  const toTea=outcome!=='win'&&!!g.pendingRecovery;
  const again=()=>{const retry=createQuestAction(g,id,questFightStep(QUESTS.find(x=>x.id===id)));
    if(retry(null)&&g.battle?.kind==='questFight'){refresh();openBattle(afterQuestFight(id,owner));}
    else openQuests(id,{owner});};
  const actions=outcome==='win'?[{label:tx(QUEST_FIGHT_SYSTEM_TEXT.back),gold:true,attr:'data-quest-fight-next',act:()=>openQuests(id,{owner})}]
    :[...(toTea?[]:[{label:`⚔️ ${tx(QUEST_FIGHT_SYSTEM_TEXT.retry)}`,gold:true,attr:'data-quest-fight-retry',act:again}]),
      {label:tx(QUEST_FIGHT_SYSTEM_TEXT.rest),gold:toTea,attr:'data-quest-fight-rest',act:()=>{dlg.close();refresh();if(g.pendingRecovery)g.onChange();}}];
  talkWindow(lines.map(plainQuest),{title:def.title,cls:'quest-journal quest-fight-scene',soul:typeof questSoul==='function'?questSoul(id):'',actions,
    extraHtml:outcome==='win'?(def.unlockLog?`<p class="quest-accepted" role="status">${esc(tx(def.unlockLog))}</p>`:''):`<p>${esc(toTea?(getLang()==='en'?QUEST_FIGHT_SYSTEM_TEXT.loseNoteTeaEn:QUEST_FIGHT_SYSTEM_TEXT.loseNoteTea):tx(QUEST_FIGHT_SYSTEM_TEXT.loseNote))}</p>`});
  if(outcome==='win')sfx('star');
  if(toTea)dlg.addEventListener('close',()=>setTimeout(()=>{if(g.pendingRecovery&&!dlg.open)g.onChange();},0),{once:true});   // closed with Esc: the tea-house wake-up still follows
}
/** old saves that closed quests before the reward table existed: told once, after the fact (the reward was already added when the save loaded) */
function openRetroQuestNotice(){
  const list=pendingRetroQuestRewards(g);if(!list.length)return;
  const en = getLang()==='en';
  modal(`<h2>${en?'Past quest rewards':'รางวัลย้อนหลัง'}</h2><p>${en?'You received a one-time bonus for quests you completed before tier rewards were introduced.':'ภารกิจที่ท่านปิดไปก่อนมีระบบรางวัลตามระดับ ได้รับของเพิ่มย้อนหลังครั้งเดียวแล้ว'}</p>${list.map(q=>`<article class="quest-journal-card"><h3>${esc(tx(q.title))}</h3>${questReceiptHtml({...g.sideQuests[q.id].reward,exp:0},false)}</article>`).join('')}<div class="row"><button type="button" class="gold" data-retro-ok>${tx('รับทราบ')}</button></div>`,d=>{
    d.querySelector('[data-retro-ok]').onclick=()=>{ackRetroQuestRewards(g);dlg.close();};
  },'quest-journal');
}
function openSignalChoice(ev){
  const key=signalStory(ev.k,'open');
  if(!g.storySeen[key]){
    g.queueStory(key);g.save();dlg.close();
    const wait=()=>{if(g.zoneEventStatus(ev.k)!=='pending')return;if(g.storySeen[key]&&!storyPlaying&&!dlg.open)show();else setTimeout(wait,200);};setTimeout(wait,200);return;
  }
  show();
  function show(){
    const en=getLang()==='en', west=ev.k==='signalWest';
    const pair = ev.k === 'signalAsia' || ev.k === 'signalTh';
    const call=en ? 'Deliver the message · '+(pair ? 'Both bosses skip their first turn' : (west ? 'Valdric' : 'Trojan-9')+' skips the first turn') : `เรียกคำฝาก · ${west?'วาลดริก':'บอส'}ข้ามเทิร์นแรก`;
    modal(`<h2>${esc(en?ev.title.en||tx(ev.title.th):ev.title.th)}</h2>
      <p>${en?(pair ? 'You can still hear their voices beneath the orders.' : 'You can still hear his voice beneath the orders.'):'เสียงเดิมของเขายังอยู่ข้างใน เป็นแต่คำสั่งทับอยู่ข้างบน'}</p>
      <div class="row"><button data-signal="call">${call}</button>
      <button data-signal="rush">${en?'Attack now · +25% coin reward':'บุกทันที · เบี้ยรางวัล +25%'}</button>
      <button data-close>${en?'Keep preparing':'เตรียมตัวต่อ'}</button></div>`,d=>d.querySelectorAll('[data-signal]').forEach(b=>b.onclick=()=>{if(g.startZoneEvent(ev.k,b.dataset.signal))openBattle(afterBreachBattle);}));}
}

function openReturnGuard() {
  const ev=RETURN_GUARD_EVENTS[g.zone];
  if(!ev || !g.returnGuardAtGate()) return;
  const intro=Z4G_KEYS.guardStory[g.zone];
  if(!g.storySeen[intro]){
    g.queueStory(intro);g.save();g.onChange();return;
  }
  pauseForDlg();
  const fight=getLang()==='en' ? 'Break the spell' : 'สู้เพื่อปลดสะกด';
  const L = getLang();
  // FB3-L2: the team of this fight is fixed - Yama + Nira; the reapers of the city are shown, locked, with the reason
  const lockedCrew = g.crewHelpers().filter(c => c.k !== 'nira');
  const team = `<div class="return-team" role="group" aria-label="${esc(lib('team.forcedHead', null, L))}"><h3>${esc(lib('team.forcedHead', null, L))}</h3><p class="hint">${esc(lib('team.duel', null, L))}</p>
    <div class="frontier-party" style="display:flex;gap:18px;justify-content:center"><div class="frontier-hero"><img style="height:104px;width:auto" src="${heroFace()}" alt=""><b>${esc(HERO_NAME)}</b></div>
      <div class="frontier-hero mate"><img style="height:104px;width:auto" src="${artUrl('crew-nira')}" alt=""><b>${esc(g.crewOf('nira')?.name || 'นิรา')}</b></div></div>
    ${lockedCrew.length ? `<p class="hint return-team-locked">🔒 ${lockedCrew.map(c => esc(c.name)).join(' · ')} — ${esc(lib('team.lockedReason', null, L))}</p>` : ''}</div>`;
  modal(`<h2>${esc(zoneEventText(ev.title))}</h2><p>${esc(zoneEventText(ev.alert))}</p>${team}<button class="gold" data-return-guard>${esc(fight)}</button>`,d=>{
    d.querySelector('[data-return-guard]').onclick=()=>{if(g.startZoneEvent(ev.k))openBattle();};
  });
}

/** FOREMAN (owner 14 Nov): talk to Dam at the canteen - the kitchen orders live here: hire a cook / a server, and choose who a server brings the rice to
 *  (default = the hungriest first). The same panel as the canteen window used to carry (canteenPanelHtml), so there is one set of controls and one state. */
function openForeman() {
  const c = g.crewOf('dam');
  if (!c || !foremanDesk(g)) return;
  let shown = '';
  const paint = () => {
    if (!foremanDesk(g)) { if (dlg.open) dlg.close(); return; }
    const html = `<h2>👷 ${esc(c.name)} · ${esc(t('foreman.title'))}</h2>
      <div class="foreman-head"><img src="${crewArt(c, '-profile')}" alt="" width="72" height="72" style="border-radius:12px;object-fit:cover"><p class="hint">${esc(t('foreman.line'))}</p></div>
      ${canteenPanelHtml(g, true)}
      <div class="row"><button class="gold" data-close>${esc(t('foreman.done'))}</button></div>`;
    if (html === shown) return;               // same numbers: leave the buttons under the player's finger alone (the meal count ticks every few seconds)
    shown = html; dlg.innerHTML = html;
    dlg.querySelectorAll('[data-close]').forEach(b => b.onclick = () => dlg.close());
    bindWorkersPanel(dlg, g, () => { paint(); refresh(); });
  };
  pauseForDlg(); paint(); openDlg('foreman-office');
  const generation = dlgGen;
  const timer = setInterval(() => { if (!dlg.open || dlgGen !== generation) { clearInterval(timer); return; } paint(); }, 900);
}

function openOrochiArchive() {
  const en = getLang() === 'en';
  const retry = g.zoneEventStatus('asiaOrochi','asia') === 'pending';
  const intro = NOTICES['z2-orochi-arrive'];
  const file = en ? intro.en : intro;
  const prompt = retry ? zoneEventText(OROCHI_TEXT.title) : zoneEventText(OROCHI_TEXT.text);
  const open = () => {
    if (retry) { if (g.startZoneEvent('asiaOrochi')) openBattle(afterBreachBattle); return; }
    const soul = g.openOrochiFile();
    if (soul) openTrial('', soul);
  };
  const rows = [...String(prompt).split('\n'), ...(retry ? [] : [...(g.zone === 'asia' ? [] : String(zoneEventText(OROCHI_TEXT.travel)).split('\n')), ...String(file.text).split('\n')])];
  talkWindow(rows, { title:zoneEventText(OROCHI_TEXT.name), actions:[
    { label:retry ? zoneEventText(OROCHI_TEXT.retry) : file.button, gold:true, attr:'data-file', act:open },
    { label:en ? 'Not yet' : 'ไว้ก่อน', attr:'data-close', act:() => dlg.close() },
  ] });
}

function openNiraOffice() {
  if (g.niraRest) {
    const site = STATIONS.find(d => d.k === (g.stations.some(st => st.def.k === 'tea' && !st.build) ? 'tea' : 'sala'));
    const near = Math.hypot(g.player.x - site.x, g.player.y - site.y) <= 150;
    modal(`<h2>🍵 ${tx('เยี่ยมนิราที่ศาลาน้ำชา')}</h2><img src="img/story-asia-05-v2.webp" alt="${tx('นิราพักฟื้น')}" style="width:100%;border-radius:12px">
      <p>${getLang()==='en'?'Nira is asleep. Take Yama to the Tea Pavilion to wake her.':'นิรากำลังหลับ ให้ยามาไปปลุกเธอที่ศาลาน้ำชา'}</p>
      <div class="row"><button id="visit-nira" class="gold">${getLang()==='en'?(near?'Wake Nira':'Walk to the Tea Pavilion'):(near?'ปลุกนิรา':'เดินไปศาลาน้ำชา')}</button><button data-close>${t('common.close')}</button></div>`,
      d => d.querySelector('#visit-nira').onclick = () => { if (!near) { d.close(); g.walkTo(site.x, site.y); } else if (g.visitNira()) { d.close(); refresh(); } });
    return;
  }
  pauseForDlg();
  let active = 'combat';
  const paint = () => {
    const scroll = dlg.scrollTop;
    const final = g.finalTeamSelection(), max = g.partyMax();
    const party = (final ? g.party?.finalMembers : g.party?.members) || [];
    const candidates = final ? g.finalTeamCandidates() : CREW;
    const nextHire = recommendedHire(g);
    const hireTag = (id, hired) => {
      const rank = hireRank(id);
      return rank && !hired ? `<small class="hire-rank">${esc(t('hire.rank', { n: rank }))}${nextHire === id ? ` · <b>★ ${esc(t('hire.recommend'))}</b>` : ''}</small>` : '';
    };
    const price = amount => `<span class="personnel-price"><img src="img/ui/icon-coin.webp?v=dr1b1-icons" alt="${tx('เบี้ยกรรม')}"> ${amount}</span>`;
    const detail = (icon, label) => `<p>${icon ? `<img src="${esc(revisedImageUrl(icon))}" alt="">` : ''}<span>${esc(label)}</span></p>`;
    const identity = (name, art, badge) => `<div class="personnel-recruit-identity">
      <div class="personnel-portrait pw-av"><img src="${esc(art)}" alt="">${badge}</div><h3>${esc(txName(name))}</h3></div>`;
    const cardList = candidates.map(def => {
      const c = final ? def : g.crew.find(x => x.k === def.k), key = c && (final ? c.id : c.k), on = c && party.includes(key);
      const why = final ? g.finalTeamWhy(c) : '', stats = c || def;
      const power = CREW_POWER[def.k];
      const badge = powerBadgeHtml(def.k, { zone: g.zone, actor: c });
      const action = c
        ? `<span class="personnel-pill">${tx('จ้างแล้ว')}</span><button class="personnel-secondary" data-nira-party="${esc(key)}" aria-pressed="${!!on}" ${!on && (party.length >= max || why) ? 'disabled' : ''}>${tx(on ? 'ออกจากทีมต่อสู้' : 'เข้าทีมต่อสู้')}</button>${why && !on ? `<small>${esc(tx(why))}</small>` : ''}`
        : `${price(def.hire)}<button data-hire="${esc(def.k)}" class="personnel-pill gold" ${g.coin < def.hire ? 'disabled' : ''}>${tx('จ้าง')}</button>`;
      return { rank: final ? 0 : hireRank(def.k), html: `<article class="personnel-recruit-card">
        ${identity(c?.name || crewName(def, g.zone), crewArt(stats, '-profile'), badge)}
        <div class="personnel-recruit-details">${final
          ? `<small>${esc(tx(ZONES.find(z => z.k === c.homeZone)?.name || c.homeZone))} · ${tx('กำลังใจ')} ${Math.round(c.morale)}</small>`
          : hireTag(def.k, !!c)}
          <p>${esc(txf('แรง {power} / ระเบียบ {order}', {power:stats.raeng,order:stats.rabiab}))}</p>
          ${detail(power?.jobIcon, tx(def.duty))}
          ${detail(power?.icon, crewAbility(c || def.k))}
          ${c ? `<small>${esc(t('power.cooldownLine',{n:BATTLE.crewCd}))}</small>` : ''}
        </div><div class="personnel-recruit-action">${action}</div>
      </article>` };
    });
    if (g.guard || g.guardUnlocked()) {
      const power = CREW_POWER.guard;
      const cooldown = GUARD.helpCdMs % 60000 === 0 ? `${GUARD.helpCdMs / 60000} นาที` : `${GUARD.helpCdMs / 1000} วินาที`;
      const action = g.guard
        ? `<span class="personnel-pill">${tx(g.guardActive() ? 'พร้อมช่วยรบ' : 'พักฟื้น — ไม่ร่วมต่อสู้')}</span><small>${esc(txf('นับรวมยามาและผู้เฝ้าประตู {n} คน',{n:g.partyCap()}))}</small>`
        : `${price(GUARD.hire)}<button data-hire-guard class="personnel-pill gold" ${g.coin < GUARD.hire ? 'disabled' : ''} title="${tx('จ้างแล้วช่วยรบอัตโนมัติ')}">${tx('จ้าง')}</button>`;
      cardList.push({ rank: hireRank('guard'), html: `<article class="personnel-recruit-card">
        ${identity(guardName(g.zone, getLang()), crewArt(g.guard || { k: 'guard', homeZone: g.zone }, '-profile'), powerBadgeHtml('guard', { zone: g.zone, actor: g.guard }))}
        <div class="personnel-recruit-details">
          ${hireTag('guard', !!g.guard)}
          ${detail(power?.jobIcon, guardTitle(g.zone,getLang()) || tx('ยามประจำโซน'))}
          ${detail(power?.icon, crewAbility('guard'))}
          <small>${getLang()==='en' ? esc(t('power.cooldownLine',{n:GUARD.helpCdMs/1000})) : 'คูลดาวน์ '+cooldown}</small>
        </div><div class="personnel-recruit-action">${action}</div>
      </article>` });
    }
    const cards = cardList.sort((a, b) => a.rank - b.rank).map(x => x.html).join('');
    const reaperCount = CREW.filter(def => g.crew.some(c => c.k === def.k)).length;
    const combat = `<div class="personnel-intro personnel-intro-action">
      <p>${tx('สมุดบันทึกของนิรา สำหรับจ้างงานยมทูตให้มาช่วยงาน')}${final ? ` · ${tx('ทีมต่อสู้')} ${party.length}/${max}` : ''}</p>
      ${g.orochiArchiveAvailable() ? `<button class="gold" data-orochi>${esc(zoneEventText(OROCHI_TEXT.name))}</button>` : ''}
      ${questOwnerButtonHtml(g,'nira')}</div>
      <div class="personnel-grid">${cards}</div>
      <footer class="personnel-footer"><button class="personnel-confirm gold" data-close>${tx('เสร็จแล้ว')}</button></footer>`;
    dlg.innerHTML = personnelDialogHtml(active, `${tx('จ้างยมทูต')} ${reaperCount}/${CREW.length}`,
      `${tx('จ้างคนงาน')} ${g.workers().length}/${WORKER_RULES.capacity}`, combat, hireWorkerCardsHtml(g), tx('โต๊ะนิรา'));
    dlg.scrollTop = scroll;
    bindPersonnelTabs(dlg, tab => { active = tab; });
    dlg.querySelector('[data-orochi]')?.addEventListener('click', openOrochiArchive);
    bindOwnerQuestButtons(dlg);
    bindWorkersPanel(dlg,g,() => { paint();refresh(); });
    dlg.querySelectorAll('[data-hire]').forEach(b => b.onclick = () => { if (g.hire(b.dataset.hire)) { sfx('coin'); paint(); refresh(); } });
    // FB3-EV21: the team can be arranged right here (the "จัดทีม" button of the town HUD sits behind the pre-fight window, so it used to be out of reach)
    dlg.querySelectorAll('[data-nira-party]').forEach(b => b.onclick = () => { if (g.toggleParty(b.dataset.niraParty)) { sfx('coin'); paint(); refresh(); } });
    bindHungerWidgets(dlg, () => { paint(); refresh(); });
    const hireGuardBtn = dlg.querySelector('[data-hire-guard]');
    if (hireGuardBtn) hireGuardBtn.onclick = () => {
      if (g.hireGuard()) { sfx('coin'); paint(); refresh(); }
      else if (g.guardTestNeeded() && g.zoneEventStatus('asiaGuardTest') === 'pending') {   // Z2-EVENTS: he has to be beaten first - the test window opens
        const ev = ZONE_EVENTS.asia.find(e => e.k === 'asiaGuardTest'); dlg.close(); setTimeout(() => openZoneEventAlert(ev), 0);
      }
    };
  };
  paint(); openDlg('nira-office');
  dlg.scrollTop = 0;
  const generation = dlgGen;
  afterPowerSheet = () => { if (dlg.open && dlgGen === generation) paint(); };
  const restState = () => Object.values(g.roster).map(c => `${c.id}:${c.teaRest?.phase || ''}`).join(',');
  let paintedRestState = restState();
  const restTimer = setInterval(() => {
    if (!dlg.open || dlgGen !== generation) { clearInterval(restTimer); return; }
    g.updateActorRecovery();
    const state = restState();
    if (state !== paintedRestState) { paintedRestState = state; paint(); return; }
    const statuses = [...dlg.querySelectorAll('[data-guard-status]')];
    if (statuses.length) {
      for (const status of statuses) { const a = g.roster[status.dataset.guardStatus]; if (a) status.outerHTML = guardRestWidget(a); }
      bindHungerWidgets(dlg, () => { paint(); refresh(); });
    }
  }, 250);
}

function merchantAmounts(price, owned, storage = 'ในกระเป๋า') {
  return `<span class="merchant-amounts"><span><img src="img/ui/icon-coin.webp?v=dr1b1-icons" alt="${getLang()==='en'?'Price in Karma coins':'ราคา เบี้ยกรรม'}" > ${price}</span><span><img src="img/ui/icon-bag.webp?v=dr1b1-icons" alt="${getLang()==='en'?(storage==='ในกระเป๋า'?'In bag':'In pantry'):storage}" > ${owned}</span></span>`;
}
function merchantOwned(k) {
  if (k === 'fire') return g.fireAmmo;
  const ice = k === 'ice' && g.powerOf('ice');
  return (g.inventory[k] || 0) + (ice && !g.powerLocked(ice) ? ice.ammo : 0);
}
function foodSupplyCard() {
  const en = getLang()==='en';
  const price = BAL.foodPrice * 10;
  return `<article class="shop-card merchant-offer">${itemImg('food','class="shop-item-img"')}<span><b>${en?'Rice balls for the pantry ×10':'ข้าวปั้นเข้าคลังเสบียง ×10'}</b><small>${en?'Feed your reapers':'ใช้ป้อนยมทูต'}</small>${merchantAmounts(price, Math.round(g.food), 'ในคลังเสบียง')}</span><button class="gold" data-buy-supply ${g.coin < price ? 'disabled' : ''}>${en?'Buy rice balls':'ซื้อข้าวปั้น'}</button></article>`;
}
function bindFoodSupply(root,after,allowed=()=>true){
  root.querySelector('[data-buy-supply]')?.addEventListener('click',()=>{if(allowed()&&g.buy('food',1)){g.save();sfx('coin');after();refresh();}});
}

function openMerchant() {
  if (!g.zoneCaptivesFree() || !g.merchantAvailable()) return;
  g.markHistory('merchant');   // Q2: เปิดร้านพ่อค้า = เปิดการ์ดคู่มือ
  pauseForDlg();
  const en = getLang()==='en';
  const offers = () => merchantStock(g.zone).filter(s => !s.needs || g.sideQuests?.[s.needs]?.done);   // QUEST-DAM-B: an offer with `needs` appears once that quest is done
  const stock0 = offers();
  const merchantGreet = greetLine({ kind: 'merchant', name: MERCHANT.name }, { merchant: { poor: g.coin < Math.min(...stock0.map(x => x.cost)), anyLocked: stock0.some(x => g.level < x.lv) } });
  const paint = () => {
    const mats = Object.entries(g.inventory || {}).filter(([k,n]) => n > 0 && ITEMS[k]?.material);
    dlg.innerHTML = `<div class="merchant-heading"><img src="img/merchant-profile.webp" alt="${esc(txName(MERCHANT.name))}"><div><h2>🧳 ${esc(txName(MERCHANT.name))}</h2><p class="hint">${en?'“Frontier goods always fetch a price, if you make it back.”':esc(MERCHANT.line)} · ${en?`${Math.round(g.coin)} Karma coins`:`มี ${Math.round(g.coin)} เบี้ยกรรม`}</p></div></div>
      ${merchantGreet}${questOwnerButtonHtml(g,'merchant')}
      <h3>${en?'Reaper provisions':'เสบียงสำหรับยมทูต'}</h3>${foodSupplyCard()}
      <h3>${en?'Sell frontier loot':'ขายของจากชายแดน'}</h3><div class="market-grid">${mats.length ? mats.map(([k,n]) => {
        const d = ITEMS[k]; return `<article class="shop-card">${itemImg(k, 'class="shop-item-img"')}<span><b>${esc(itemName(k))} ×${n}</b><small>${d.sell} ${en?'Karma coins each':'เบี้ยกรรมต่อชิ้น'}</small></span>
          <button data-sell="${k}">${en?'Sell 1':'ขาย 1'}</button><button data-sell-all="${k}" class="gold">${en?'Sell all':'ขายทั้งหมด'}</button></article>`;
      }).join('') : `<div class="hint">${en?'No battlefield loot in your bag.':'ยังไม่มีของสนามรบในกระเป๋า'}</div>`}</div>
      <h3>${en?'Goods':'สินค้า'}</h3><div class="market-grid">${offers().map(s => {
        const d = ITEMS[s.k], lock = g.level < s.lv, full = !!s.cap && (g.inventory[s.k] || 0) + (s.qty || 1) > s.cap;
        return `<article class="shop-card merchant-offer">${itemImg(s.k, 'class="shop-item-img"')}<span><b>${esc(itemName(s.k))}${s.qty ? ` ×${s.qty}` : ''}</b><small>${lock ? (en ? `Unlocks at rank ${esc(tx(LEVELS[s.lv - 1].name))}` : `ปลดล็อกที่ขั้น ${LEVELS[s.lv - 1].name}`) : ''}${d.consumable ? ` · ${esc(itemText(s.k, 'desc'))}` : ''}${s.k === 'phoenixFeather' ? ` · ${esc(itemText(s.k, 'desc'))} · “${esc(t('item.phoenixFeather.tag'))}” · ${full ? esc(t('item.phoenixFeather.full', { n:s.cap })) : `${g.inventory[s.k] || 0}/${s.cap}`}` : ''}</small>${merchantAmounts(s.cost, merchantOwned(s.k))}</span>
          <button data-buy="${s.k}" class="gold" ${lock || full || g.coin < s.cost ? 'disabled' : ''}>${en?'Buy':'ซื้อ'}</button></article>`;
      }).join('')}</div>
      <div class="row"><button class="gold" data-close>${en?'Back to map':'กลับแผนที่'}</button></div>`;
    dlg.querySelectorAll('[data-sell]').forEach(b => b.onclick = () => { if (g.sellMaterial(b.dataset.sell)) { sfx('coin'); paint(); refresh(); } });
    dlg.querySelectorAll('[data-sell-all]').forEach(b => b.onclick = () => { if (g.sellMaterial(b.dataset.sellAll, true)) { sfx('coin'); paint(); refresh(); } });
    dlg.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { if (g.buyMerchant(b.dataset.buy)) { sfx('coin'); paint(); refresh(); } });
    bindOwnerQuestButtons(dlg);
    bindFoodSupply(dlg,paint);
  };
  paint(); openDlg('merchant');
}

/** G3b — คุยกับบอสในฉากชายแดน: บทพูด (ตอนคุย + ชวน) · รางวัล · ปุ่มประลอง 10 ระลอก / ประลองต่อ / ประลองซ้ำ */
function runBossGuideStory(beat,onDone) {
  const queued=beat==='farewell'?g.farewellBossGuide():g.inviteBossGuide();
  if(!queued){onDone?.();return;}
  if(dlg.open)dlg.close();g.save();g.onChange();
  const resume=()=>{
    if(g.over||g.battle)return;
    if(dlg.open||storyPlaying||g.storyQueue.length||g.notices.length||g.pendingReward||rewardOpen){setTimeout(resume,200);return;}
    onDone?.();
  };
  setTimeout(resume,200);
}

/** FB6-EV8 (owner 23 Dec): meeting a border captain for the trial is a conversation - Yama left, the captain right, over the live map where Yama stands,
 *  his lines one at a time, then the two answers. No box telling the reward. */
function openChallenge(onReturn) {
  const back = () => {
    if (dlg.open) return;
    dlg.removeEventListener('close', back);
    if (!g.over && !g.battle) onReturn?.();
  };
  const zone = g.zone, ev = g.challengeEvent(zone);
  if (!ev || !g.challengeUnlocked(zone) || g.battle) return;
  const name = getLang() === 'en' ? BOSS_NAMES_EN[zone] : BOSS_NAMES[zone].frontier, done = g.challengeDone(zone);
  const followUp = g.kinFollowUpLines();      // Z2-EVENTS (Rae 7.3): Akura's two extra lines after the chain-commander case, said once
  const lines = (followUp || []).map(row => {
    const [prefix, ...rest] = tx(row).split(':');
    return rest.length ? { name:prefix.trim(), text:rest.join(':').trim().replace(/^"(.*)"$/, '$1') } : { name, text:tx(row) };
  });
  if (!CHALLENGE_TALK_NEEDS_GUIDE[zone] || g.bossGuideFollowing()) lines.push({ name, text:t(`challenge.${zone}.talk`) });
  lines.push({ name, text:t(`challenge.${zone}.invite`) });
  void showBattlePlace();
  const say = openTalkScene({ who:name, npc:{ kind:'half', whole:true, url:storyFoeArt(`boss-frontier-${zone}`), face:BOSS_TALK_FACE[zone] }, cls:'challenge-scene',
    actor:CHALLENGE_TALKER[zone], cast:(followUp ? lines.map(line => line.name).filter(other => other !== name) : []) });
  if (followUp) g.kinFollowUpSeen();
  const answers = [
    { label:t('challenge.later'), act:() => dlg.close() },
    { label:t(done ? 'challenge.rematch' : 'challenge.start'), gold:true, attr:'data-challenge-go',
      act:() => { if (g.startChallenge()) { dlg.removeEventListener('close', back); dlg.close(); openBattle(onReturn); } } },
  ];
  const paint = i => say(i < lines.length - 1
    ? { ...lines[i], next:{ label:t('talk.next'), act:() => paint(i + 1) } }
    : { ...lines[i], choices:answers });
  paint(0);
  dlg.addEventListener('close', back);
}
const CHALLENGE_TALKER = Object.freeze({ th:'tanthasura', asia:'akura', west:'valdric', cyberhell:'trojan' });
const NOTICE_TALKER = Object.freeze({ [GATE.arriveNotice]:'guard-asia', [CERBERUS.arriveNotice]:'cerberus' });   // their plates carry a title, not a name
/** FB6-EV21 (owner 23 Dec): meeting a gate keeper is the same talk scene over the live map (notices that carry `talk`). */
function openNoticeTalk(id, n) {
  void showBattlePlace();
  const say = openTalkScene({ who:n.title, npc:n.talk.portrait ? talkPortrait(n.talk.portrait, g.zone, 'normal', { profile:talkProfile }) : { kind:'half', whole:true, ...n.talk }, cls:'notice-scene', actor:NOTICE_TALKER[id] || '' });
  say({ text:n.text, choices:[{ label:n.button, gold:true, attr:'data-notice-ok', act:() => { g.ackNotice(id); dlg.close(); setTimeout(() => g.onChange(), 0); } }] });
  onDlgClose(() => { if (g.notices.includes(id)) g.ackNotice(id); });
}

/** Z1-EVENTS notice window (case 5 nurse ledger · case 12 Sita arrival / PHANTOM-404). Text: src/z1-events.js NOTICES. Shown once (g.ackNotice). */
/** Z2-EVENTS: after the verdict on a crew member's relative, the crew member asks one question and the player answers with one of two choices (Rae 7.2-7.6). */
function openKinAfter(k) {
  const row = Z2_KIN_BY_KEY[k], rec = g.kinDone?.[k], nid = `kin-after-${k}`;
  if (!row || !rec) { g.ackNotice(nid); return; }
  pauseForDlg();
  const en = getLang() === 'en', pickL = (th, e) => !en ? th : e || (Array.isArray(th) ? th.map(line => tx(line)) : tx(th));
  const soul = standingOf(NOTICES[`kin-${k}`]?.art);                       // the relative's own drawing: what the talk is about
  const paint = () => {
    const chosen = rec.choice != null;
    const rows = chosen ? [...pickL(row.choices[rec.choice].lines, row.choices[rec.choice].linesEn), ...(row.closing ? pickL(row.closing, row.closingEn) : [])]   // T5'/6 (Rae 9.5): the closing talk, then what he gives
      : pickL(row.after, row.afterEn);
    const actions = chosen
      ? [{ label:t('common.close'), gold:true, attr:'data-kin-done', act:() => { g.ackNotice(nid); dlg.close(); setTimeout(() => g.onChange(), 0); } }]
      : row.choices.map((c, i) => ({ label:pickL(c.label, c.labelEn), gold:true, attr:`data-kin-choice="${i}"`,
        act:() => { rec.choice = i; g.payKinReward(k); g.kinChoiceMade?.(k, rec.choice); g.save(); paint(); } }));
    dlg.replaceChildren(); openDlg('story-talk notice-scene kin-after');
    renderStoryTalk(dlg, scriptLines(rows.join('\n'), talkContext({ soul }), pickL(row.notice.title, row.notice.en?.title)),
      { scene:{ sceneId:`notice:kin-after-${k}`, soulArt:soul, partner:'soul' }, actions, extraHtml:chosen && row.reward ? `<p class="hint">${esc(g.kinRewardText(k, en, en ? itemName : null))}</p>` : '' });
  };
  paint();
  onDlgClose(() => { if (rec.choice != null && g.notices.includes(nid)) g.ackNotice(nid); });
}
/** BN1: one of the three scenes of the Boon trio (boon-events.js says when). The choice on the last line pays the reward once, then its answer plays.
 *  A window closed before the choice leaves nothing behind: the scene is still due and opens again (as the relatives' talk does). */
function openBoonEvent(ev) {
  const en = getLang() === 'en';
  const open = () => { pauseForDlg(); dlg.replaceChildren(); openDlg('intro-comic-dialog boon-event'); };
  const answer = i => {
    const paid = resolveBoonEvent(g, ev.key, i);
    if (!paid) { dlg.close(); return; }
    const rewards = [
      [en?'Karma coins':'เบี้ยกรรม',paid.coin,'<img src="img/ui/icon-coin.webp" alt="">'],[en?'Experience':'ค่าประสบการณ์',paid.exp,'<span class="badge">EXP</span>'],
      ...Object.entries(paid.items).map(([k,n])=>[itemName(k),n,itemImg(k)])
    ].filter(([,n])=>n>0);
    open(); refresh();
    playStoryTalk(dlg, storyOf(`${ev.key}-r${i}`), () => {
      modal(`<section data-boon-reward><h2>${en?'Rewards':'สรุปรางวัล'}</h2>
        ${rewards.map(([label,n,icon])=>`<div class="row-truth">${icon}<span>${esc(label)}</span><b style="color:var(--gold)">+${n}</b></div>`).join('')}
        <div class="row"><button class="gold" data-close>${en?'Continue':'รับทราบ'}</button></div></section>`);
    });
  };
  open();
  playStoryTalk(dlg, storyOf(ev.key), () => dlg.close(), null,
    { actions:ev.choices.map((c, i) => ({ label:en ? c.en : c.th, gold:true, attr:`data-boon-choice="${i}"`, act:() => answer(i) })) });
}
/** Asked by the 400 ms timer. The screen must have been free for a moment first: the steps of another event (a window closing, then the next one opening
 *  a frame later) never get a scene of ours put between them. */
let boonFreeSince = 0;
function openBoonEventIfDue() {
  const free = started && !g.assetsLoading && !g.sceneLoading && !dlg.open && !pauseDlg.open && !storyPlaying && !rewardOpen && !fx && !pendingTalk
    && !isTalkBoxOpen() && Date.now() - lastBattleEnd > 1600;
  const ev = free ? boonEventDue(g) : null;
  if (!ev) { boonFreeSince = 0; return; }
  if (!boonFreeSince) boonFreeSince = Date.now();
  if (Date.now() - boonFreeSince < 1000) return;
  boonFreeSince = 0;
  openBoonEvent(ev);
}
/** Z2-EVENTS fakecup: the crew member who knows the cup tells the truth himself (a second orb next to Satori's). */
function kinAssistHtml(s) {
  if (!s?.assist) return '';
  const why = tx(g.kinAssistWhy(s)), crew = Z2_KIN_BY_KEY[s.kin]?.crew, src = crew ? artUrl(`crew-${crew}-profile`) : '';
  return `<div class="kan-orb kin-orb${why ? ' is-off' : ''}" data-kin-orb>
    <button type="button" class="kan-orb-btn" data-kin-assist ${why ? 'disabled' : ''} aria-label="${esc(tx(s.assist.label) + (why ? ' · ' + why : ''))}" title="${esc(tx(s.assist.label) + (why ? '\n' + why : getLang()==='en' ? '\nNo magic or karma cost' : '\nไม่เสียพลังเวท ไม่เสียกรรม'))}">${src ? `<img src="${esc(src)}" alt="" onerror="this.remove()">` : '🔎'}</button>
    <b class="kan-orb-label">${esc(tx(s.assist.label))}</b>${why ? `<small class="keeper-role-why kan-orb-why">${esc(why)}</small>` : ''}</div>`;
}
function openStoryNotice(id) {
  if (id.startsWith('kin-after-')) { openKinAfter(id.slice('kin-after-'.length)); return; }
  let n = NOTICES[id] || keepsakeNotice(id);
  if (!n) { g.ackNotice(id); return; }
  if (id === BOATMAN.heardNotice) {      // T5'/7 NB-2: the verse number and the count are filled in
    const k = VERSE_OF_ZONE[g.zone] ?? '', m = heardCount(g);
    const f = s => s?.replace('{k}', k).replace('{m}', m);
    n = { ...n, text:f(n.text), ...(n.en ? { en:{ ...n.en, text:f(n.en.text) } } : {}) };
  }
  const repeat = id.startsWith('kin-') ? g.kinRepeatLine(id.slice(4)) : '';      // Z2: the same soul a second time (old bandit case)
  pauseForDlg();
  let detail = false;
  if (n.en && getLang() === 'en') n = { ...n, ...n.en };   // T4: notices that carry an English block (R1 A / R2 A) show it
  if (getLang() === 'en' && [n.title,n.text,n.button,n.detail].some(value=>/[ก-๛]/.test(value))) {
    n = { ...n, title:tx(n.title), text:tx(n.text), button:tx(n.button),
      detail:n.detail?.split('\n').map(line => tx(line)).join('\n') };
  }
  if (repeat) n = { ...n, detail:`${tx(repeat)}\n${n.detail}` };
  if (n.talk) { openNoticeTalk(id, n); return; }
  if (typeof keepRoadBehind === 'function') keepRoadBehind();
  if (id === 'weapon-kusanagi-received') {
    const w = WEAPONS.kusanagi;
    n = {...n, text:n.text.replace('{atk}', Math.round(w.atk * 100)).replace('{crit}', Math.round(w.effect.bonus * 100))};
  }
  if ((id === 'lamp-helper-kumanthong' && g.notices[1] === 'weapon-fafuen-received') ||
      (n.openLamp && g.notices[1]?.startsWith('keepsake-')))
    n = { ...n, openLamp:false, button:getLang() === 'en' ? 'Next' : 'ถัดไป' };
  // FB8-T2 (EV3/EV6): a notice in which somebody speaks, or that announces somebody, is the talk scene (both of its old pages, in order).
  const said = !n.openWeapons && !n.openKeepsakes && typeof noticeLines === 'function' && noticeLines(id, n, talkContext());
  if (said) {
    const done = () => {
      if (!dlg.open) return;
      if (id === 'z2-orochi-arrive' && g.queue[0]?.case === 'orochiman') onDlgClose(() => openTrial());
      g.ackNotice(id); dlg.close(); setTimeout(() => g.onChange(), 0);
    };
    dlg.replaceChildren(); openDlg('story-talk notice-scene');
    const person = /-profile(-f)?\.webp/.test(n.art || '') ? standingOf(n.art) : '';
    const partner = /-arrive$/.test(id) || id.startsWith('kin-') ? partnerOf(n.art) : '';
    renderStoryTalk(dlg, said, { scene:{ sceneId:`notice:${id}`, soulArt:person, partner }, actions:[{ label:n.detail ? t('common.close') : n.button, gold:true, attr:'data-notice-ok', act:done }] });
    onDlgClose(() => { if (g.notices.includes(id)) g.ackNotice(id); });
    return;
  }
  // A plain bout has no win cutscene. Show its closing lines with the first receipt.
  const bout = n.openKeepsakes && COL_EVENTS.find(row => row.k === n.event);
  const victory = bout && (getLang() === 'en' ? bout.win.en : bout.win);
  const buildingArt = n.building && artUrl(`st-${n.building}`, 'webp');
  const relative = g.zone === 'asia' && id.startsWith('kin-') ? Z2_KIN_BY_KEY[id.slice(4)] : null;
  const paint = () => {
    const speaker = detail && relative
      ? relative.crew === 'guard' ? GUAN_YU_ART.portrait : artUrl(`crew-${relative.crew}-profile`, 'webp', 'asia')
      : '';
    modal(`<div class="event-alert-main z1-notice${n.openKeepsakes ? ' keepsake-notice' : ''}">
      ${n.openWeapons ? `<button class="modal-corner-close" data-close aria-label="${esc(t('common.close'))}">${CLOSE_IMG}</button>` : ''}
      <h2${n.openWeapons ? ' style="padding-inline:40px"' : ''}>${esc(n.title)}</h2><div class="story-notice-text">
      ${victory ? `<p class="keepsake-victory">${esc(victory.text)}</p>` : ''}
      ${speaker ? `<img src="${esc(speaker)}" alt="" onerror="this.remove()">` : ''}<p>${esc(detail ? n.detail : n.text)}</p></div>
      ${n.art ? `<img class="event-alert-foe" src="${esc(revisedImageUrl(n.art))}" alt="" onerror="this.remove()">` : ''}
      ${buildingArt ? `<img class="event-alert-foe" data-notice-building="${esc(n.building)}" src="${esc(revisedImageUrl(buildingArt))}" alt="${esc(tx(STATIONS.find(st => st.k === n.building)?.name || ''))}" onerror="this.remove()">` : ''}
      <div class="event-alert-actions">${n.openKeepsakes ? `<button data-close>${esc(t('keepsake.ok'))}</button>` : ''}${n.openWeapons ? `<button data-close>${esc(t('common.close'))}</button>` : ''}<button class="gold" data-notice-ok>${esc(detail || !n.detail ? (detail ? 'ปิด' : n.button) : n.button)}</button></div></div>`, d => {
      const generation = dlgGen;
      d.querySelector('[data-notice-ok]').onclick = () => {
        if (!dlg.open || generation !== dlgGen) return;
        if (n.openWeapons || n.openKeepsakes) {
          g.ackNotice(id);
          onDlgClose(() => {
            bagSection = n.openKeepsakes ? 'keepsakes' : 'weapons';
            if (n.openKeepsakes) renderBag(n.selected);
            else openBag();
          });
          dlg.close();
          return;
        }
        if (n.detail && !detail) { detail = true; paint(); return; }
        if (id === 'z2-orochi-arrive' && g.queue[0]?.case === 'orochiman')
          onDlgClose(() => openTrial());
        g.ackNotice(id); dlg.close(); setTimeout(() => g.onChange(), 0);
        if (n.openLamp) setTimeout(() => { bagSection = 'lamp'; lampPickSlot = null; openBag(); }, 80);   // T4: "ดูตะเกียง" opens the bag's lamp tab
      };
    }, n.borderGate ? 'event-alert border-gate-backdrop' : 'event-alert');
  };
  paint();
  onDlgClose(() => { if (g.notices.includes(id)) g.ackNotice(id); });
}

function eventLogText(line) {
  if (getLang()!=='en') return line;
  if (line === 'เดินทางไม่ได้ กรุณาลองใหม่') return 'Travel failed. Please try again.';
  if (line === '🎁 ได้กล่องยา +1') return `🎁 Received ${t('g1.health.name')} +1`;
  const warning = line?.match(/^⚠️ (.+)ตักเตือนเรื่องคิวล้น ([(][0-9]+\/[0-9]+[)]) — ระเบียบถูกยกให้ตั้งหลักใหม่$/);
  if (warning) {
    const zone = Object.keys(HEAD_NAME_EN).find(z => authorityOf(z).title === warning[1]);
    if (zone) return `⚠️ ${HEAD_NAME_EN[zone]} warns of queue overflow ${warning[2]} — Order restored to help you recover`;
  }
  if (!line?.startsWith('⚖️ ')) return englishEvent(line);
  const [label,station] = line.slice('⚖️ '.length).split(' · ');
  const choice = SITA.hearing.choices.find(c=>c.label===label);
  return choice ? '⚖️ '+choice.labelEn+(station?' · '+tx(station):'') : englishEvent(line);
}
/** FB3-EV1 — Sita's hearing is the ordinary interrogation room (openTrial; the owner's picture Comment9). Her three verdicts are the room's own buttons:
 *  "ออกหมาย" at any station = sentence her · "ออกหมาย" at the gate of heaven = do not sentence her · "พักคดีนี้" = hold the case for checking (Nira advises it, Rae R1 A3).
 *  Whatever is chosen Hanuman comes down before anything is carried out - no path sentences, escorts or scores against her (game.js resolveSitaCase).
 *  This is only the page that follows: what is said when the verdict is pressed (Rae's lines), then the story queue plays. */
function niraAdviceOrbHtml(s) {
  const h = SITA.hearing.nira, en = getLang() === 'en', label = en ? h.buttonEn : h.button;
  return `<div class="kan-orb nira-advice-orb${s.niraAdvised ? ' is-off' : ''}" data-nira-orb>
    <button type="button" class="kan-orb-btn" data-nira-advice ${s.niraAdvised ? 'disabled' : ''} aria-label="${esc(label)}"><img src="${esc(artUrl('crew-nira-profile') || artUrl('crew-nira'))}" alt="" onerror="this.remove()"></button>
    <b class="kan-orb-label">${esc(label)}</b></div>`;
}
function showSitaVerdict(k) {
  const c = SITA.hearing.choices.find(x => x.k === k);
  const en = getLang()==='en';
  const title = en ? tx(SITA.hearing.name) : SITA.hearing.name;
  const done = () => { dlg.close(); setTimeout(() => g.onChange(), 0); };
  if (k === 'hold') {
    pauseForDlg();
    openDlg('intro-comic-dialog');
    renderStoryComic(dlg, { title:en ? tx(SITA.caseTitle) : SITA.caseTitle, pages:[
      { image:SITA.art.goldenLight, title, line:(en ? c.lines.map(row=>tx(row)) : c.lines).join('\n') }
    ] }, done);
  } else talkWindow(c.lines, { title, translatedRows:en ? c.lines.map(row=>tx(row)) : null, soul:SITA.art.sprite,
    actions:[{ label:getLang() === 'en' ? 'Continue' : 'ต่อ', gold:true, attr:'data-sita-done', act:done }] });
  onDlgClose(() => { sceneMusic(); refresh(); });
}

/** Z1-EVENTS (owner e9): after the frontier event the border boss stands INSIDE the cave. Drawn background per zone (img/z1-events/bg-cave-<zone>.webp),
 *  the boss's own standee on its open floor. Talking to him is the frontier trial, as before. */
function openCaveInterior(onLeave) {
  const zone = g.zone, bg = BREACH_ART.caveInterior[zone], name = txName(BOSS_NAMES[zone].frontier);
  const en = getLang()==='en';
  if (!bg) { openChallenge(onLeave); return; }
  pauseForDlg();
  const sprite = storyFoeArt(zone === 'th' ? 'boss-frontier-th' : `boss-frontier-${zone}`);
  modal(`<div class="cave-interior"><div class="cave-interior-scene"><img class="cave-interior-bg" src="${esc(bg)}" alt="${en?'Inside the cave':'ในถ้ำ'}">
      <img class="cave-interior-boss" src="${esc(sprite)}" alt="${esc(name)}"><img class="cave-interior-yama" src="${esc(artUrl('hero-yama'))}" alt="${esc(txName(HERO_NAME))}"></div>
    <div class="row"><button data-cave-leave>${en?'Leave the cave':'ออกจากถ้ำ'}</button><button class="gold" data-cave-talk>💬 ${en?'Talk to ':'คุยกับ'}${esc(name)}</button></div></div>`, d => {
    const fx = mountInteriorFx(d.querySelector('.cave-interior-scene'), d.querySelector('.cave-interior-bg'), bg), shown = dlgGen;
    // the dialog this one replaced still has its 'close' queued (same as the pavilion): only the cave's own close takes the lamps and mist down
    const endFx = () => { if (d.open && shown === dlgGen) return; d.removeEventListener('close', endFx); fx.destroy(); }; d.addEventListener('close', endFx);
    d.querySelector('[data-cave-leave]').onclick = () => { dlg.close(); };
    d.querySelector('[data-cave-talk]').onclick = () => { left = true; openChallenge(() => openCaveInterior(onLeave)); };
  }, 'cave-interior-dialog');
  let left = false;
  const back = () => { if (dlg.open) return; dlg.removeEventListener('close', back); if (!left && !g.over && !g.battle) onLeave?.(); };
  dlg.addEventListener('close', back);
}

/** T5'/2 (Rae 5.4): Zone 1 only - Yomathat waits at the harbor and asks to come with Yama. First talk: his short speech + two answers; "together" -> the scene, he joins the team (NY-2);
 *  "let me prepare" -> he says he will wait, and every later tap gives one of two lines. */
function openYomathatPier() {
  const asia = g.zone === 'asia', TALK = asia ? LIAN_TALK : PIER_TALK, SEEN = asia ? HARBOR.pierSeen : YOMATHAT.pierSeen;   // T6/4: Zone 2's Lian Gang uses the same talk (Rae R2 B 4.4)
  const en = getLang() === 'en', first = !g.storySeen[SEEN];
  pauseForDlg();
  const line = first ? (en ? TALK.firstEn : TALK.first) : [(TALK.again[Math.floor(Math.random() * TALK.again.length)])[en ? 'en' : 'th']];
  if (!asia) return showPierTalk(line, en);
  const title = `👑 ${g.zoneDef().bossName}`;
  talkWindow(line, { title, actions:[
    { label:TALK.go[en ? 'en' : 'th'], gold:true, attr:'data-yomathat-go', act:() => { g.storySeen[SEEN] = true; if (g.inviteBossGuide()) dlg.close(); } },
    { label:TALK.wait[en ? 'en' : 'th'], attr:'data-yomathat-wait', act:() => {
      g.storySeen[SEEN] = true; g.save();
      talkWindow(en ? TALK.notYetEn : TALK.notYet, { title, actions:[{ label:TALK.later[en ? 'en' : 'th'], gold:true, attr:'data-close', act:() => dlg.close() }] });
    } },
  ] });
}
/** FB6-T1 (EV0/EV1): a window that is really a conversation is the big talk scene over the map - Yama left, the other one right, a name plate, the choices inside the box.
 *  Returns `say({ text, choices:[{label, act, gold, disabled, attr}], extraHtml })`, which paints (or repaints) the same scene. */
function openTalkScene({ who, npc, cls = '', actor = '', sceneId = `talk:${cls}`, cast = [] }) {
  closeTalk(); pauseForDlg();
  dlg.replaceChildren(); openDlg(`story-talk ${cls}`.trim());
  // FB9-T4: `actor` / `cast` = who stands in the picture behind (the name on the plate is not always a person's name)
  const stage = stageScene(dlg, [{ who, actor:actor || actorOf(who)?.id || '', speaker:'npc' }, ...cast.map(name => ({ who:name, actor:actorOf(name)?.id || '', speaker:'npc' }))], { sceneId });
  let onNext = null;
  const box = createTalkBox({ host:dlg, onTap() { if (!box.finish()) onNext?.(); } });
  const gen = dlgGen, gone = () => {
    if (dlg.open && gen === dlgGen) return;   // queued close of the window this scene replaced
    dlg.removeEventListener('close', gone); box.destroy();
  };
  dlg.addEventListener('close', gone);
  return ({ text, choices = [], extraHtml = '', name = who, next = null, speaker = 'npc' }) => {
    onNext = next?.act || null;
    stage.speak(actorOf(name)?.id || actor || actorOf(who)?.id);
    box.show({
      who:name, text, nextLabel:next?.label, speaker, hero:talkPortrait('yama', battleHeroStyle(), 'normal', { profile:talkProfile }), npc, extraHtml,
      actionsHtml:choices.map((c, i) => `<button type="button" data-talk-choice="${i}"${c.gold ? ' class="gold"' : ''}${c.disabled ? ' disabled' : ''} ${c.attr || ''}>${esc(c.label)}</button>`).join(''),
    });
    box.el.querySelector('.tk-next').hidden = !next;
    box.el.querySelector('.tk-line').scrollTop = 0;
    box.actionsEl.querySelectorAll('[data-talk-choice]').forEach(b => b.onclick = () => choices[Number(b.dataset.talkChoice)].act());
    (next ? box.el.querySelector('.tk-next') : box.actionsEl.querySelector('button:not(:disabled)'))?.focus();
    return box;
  };
}
function showPierTalk(lines, en) {
  closeTalk();
  dlg.replaceChildren();
  openDlg('story-talk');
  const lang = en ? 'en' : 'th';
  let index = 0, waiting = false;
  const stage = typeof stageScene === 'function' ? stageScene(dlg, [{ who:'ยมทัต', actor:'yomathat', speaker:'npc' }], { sceneId:'boss-guide-th-praise' }) : { speak() {} };
  const box = createTalkBox({ host:dlg, onTap() {
    if (box.finish()) return;
    if (index + 1 < lines.length) { index++; paint(); }
    else if (waiting) dlg.close();
  } });
  const paint = () => {
    const [who, quote] = lines[index].split(': ');
    stage.speak(typeof actorOf === 'function' && actorOf(who)?.id || 'yomathat');
    const choose = !waiting && index === lines.length - 1;
    box.show({
      who, text:quote.slice(1,-1), speaker:who === (en ? 'Yama' : 'ยามา') ? 'hero' : 'npc',
      hero:talkPortrait('yama', battleHeroStyle()),
      npc:{ kind:'half', whole:true, url:'img/zone-boss-guide-v2.webp', face:'R' },
      nextLabel:waiting && index === lines.length - 1 ? PIER_TALK.later[lang] : t('talk.next'),
      actionsHtml:choose ? `<button type="button" data-yomathat-go>${esc(PIER_TALK.go[lang])}</button>
        <button type="button" data-yomathat-wait>${esc(PIER_TALK.wait[lang])}</button>` : '',
    });
    box.el.querySelector('.tk-line').scrollTop = 0;
    const next = box.el.querySelector('.tk-next');
    next.hidden = choose;
    if (!choose) return next.focus();
    const go = box.actionsEl.querySelector('[data-yomathat-go]');
    go.focus();
    go.onclick = () => {
      g.storySeen[YOMATHAT.pierSeen] = true;
      if (g.inviteBossGuide()) dlg.close();
    };
    box.actionsEl.querySelector('[data-yomathat-wait]').onclick = () => {
      g.storySeen[YOMATHAT.pierSeen] = true;
      g.save();
      waiting = true;
      lines = en ? PIER_TALK.notYetEn : PIER_TALK.notYet;
      index = 0;
      paint();
    };
  };
  onDlgClose(() => box.destroy());
  paint();
}

/** T7b-2/5 (Rae 5.5): HOME-67 on the pier of Zone 3 after Severin has left - the first talk is the 2-page scene, then the question: "I am ready" = the join scene + NH-3 (g.joinHome67), "let me prepare first" = his answer, and every later tap gives one of two lines. */
function openHome67Pier() {
  const en = getLang() === 'en', T = HOME67_TALK, L = o => (en ? o.en : o.th), first = !g.storySeen[SEV.pierSeen], waited = !!g.storySeen[`${SEV.pierSeen}:wait`];
  pauseForDlg();
  const ask = () => {
    talkWindow([...(waited ? [L(T.again[Math.floor(Math.random() * T.again.length)])] : []), L(T.ask)], { title:'HOME-67', actions:[
      { label:L(T.ready), gold:true, attr:'data-h67-go', act:() => { dlg.close(); g.joinHome67(); } },
      { label:L(T.wait), attr:'data-h67-wait', act:() => {
        g.storySeen[`${SEV.pierSeen}:wait`] = true; g.save();
        talkWindow(en ? T.notYet.en : T.notYet.th, { title:'HOME-67', actions:[{ label:L(T.later), gold:true, attr:'data-close', act:() => dlg.close() }] });
      } },
    ] });
  };
  if (first && storyOf(SEV.home67Intro)) { openDlg('intro-comic-dialog'); renderStoryComic(dlg, storyOf(SEV.home67Intro), () => { g.storySeen[SEV.pierSeen] = true; g.save(); ask(); }); } else ask();
}
/** T8a/3 (Rae 2.5): HOME-67 on the pier of Zone 4 - the first talk is the 2-page scene (the gift follows it), later taps give one of three lines */
function openHome67Harbor() {
  const en = getLang() === 'en';
  if (!g.storySeen[Z4A.harborStory] && storyOf(Z4A.harborStory)) { g.queueStory(Z4A.harborStory); g.onChange(); return; }
  if (g.lupinOffer?.()) { g.takeLupinQuest(); return; }   // T8b/6 (NQ-1): the first talk after the gift scene offers HOME-67's quest - the window is queued by takeLupinQuest
  pauseForDlg();
  const pool = [...HOME67_HARBOR_LINES, ...(g.home67HintLines?.() || [])];   // T8b: + one line per judged clue case
  const line = pool[Math.floor(Math.random() * pool.length)];
  talkWindow([en ? line.en : line.th], { title:'HOME-67', actions:[{ label:en ? 'Later' : 'ไว้คราวหน้า', gold:true, attr:'data-close', act:() => dlg.close() }] });
}
function openBossPier() {
  if (g.zone === 'cyberhell' && g.home67Talk?.()) return openHome67Harbor();   // T8a/3
  if (g.home67Waiting?.()) return openHome67Pier();   // T7b-2/5
  if (HARBOR_ZONES.includes(g.zone) && g.bossGuideWaiting?.()) return openYomathatPier();
  const z = g.zoneDef();
  pauseForDlg();
  const after = g.zone === 'asia' && g.bossGuides?.zones?.asia?.welcomed ? LIAN_TALK.after[0][getLang() === 'en' ? 'en' : 'th'] : null;   // T6/4: after the gift he stays at the harbor for good
  const who = getLang() === 'en' ? z.bossNameEn || txName(z.bossName) : z.bossName;
  const said = after || (z.bossWin?.[1] ? spoken(who, tx(z.bossWin[1])) : tx('เขายืนดูแลท่าเรืออยู่'));
  talkWindow([said], { title:`👑 ${who}`, actions:[
    { label:tx('⚔️ ประลองใหม่'), attr:'data-rematch', act:() => { if (g.startZoneBoss('rematch')) { dlg.close(); openBattle(); } } },
    { label:tx('ไว้คราวหน้า'), gold:true, attr:'data-close', act:() => dlg.close() },
  ] });
}

// ---------- ด่านชายแดนนรก ----------
// FB13-EV2: the arrival talk of an invasion is played once, the moment Yama comes out of the gate into the court - not again when he walks up to the boss.
const BREACH_TALK_KEYS = ['frontierBreach', 'asiaRageBreach', 'westVampireBreach', 'cyberBreach'];
const breachTalkFlag = key => `breach-talk:${g.zone}:${key}`;
const breachTalkSeen = key => !!(g.storySeen[breachTalkFlag(key)] || key === 'asiaRageBreach' && g.storySeen['z2-breach-intro'] || key === 'westVampireBreach' && g.storySeen['z3-vh-frontier']);
const breachTalkDue = key => BREACH_TALK_KEYS.includes(key) && g.zoneEventStatus(key) === 'pending' && !breachTalkSeen(key) && !!frontierIntroduction(g.zone, getLang());
function openFrontier(fromWalk = false, breachArg = null, introSeen = false, approachReached = false) {
  // ชุด 29C ข้อ 9 — มี event ปีศาจบุกรออยู่ (รับทราบแล้ว) → หน้าต่างนี้คือหน้าเตรียมทีมของ event นั้น · ไม่มี = หน้าเตรียมทีมชายแดนปกติ
  const breachKey = fromWalk ? null : (typeof breachArg === 'string' ? breachArg : g.breachMarch()?.key || null);
  const bev = breachKey ? (ZONE_EVENTS[g.zone] || []).find(e => e.k === breachKey) : null;
  const breach = !!bev, thBreach = breachKey === 'frontierBreach';
  // FB3-L2 / FB3-L3: the lord's fight of a seized zone (Zones 1-3 walking back) has a FIXED team - Yama + Nira + the Guard Nira has just freed; the controlled reapers cannot join
  const forcedTeam = !!(bev?.signal && RETURN_GUARD_EVENTS[g.zone]);
  // FB13-EV2: a team page of an invasion closes back onto the court, so he can walk to the boss and open it again
  const backToWalk = fromWalk || breach && approachReached;
  if (['frontierBreach','asiaRageBreach','westVampireBreach','cyberBreach',...Object.values(SIGNAL_KEYS)].includes(breachKey) && !approachReached) { openFrontierWalk(breachKey); return; }
  // An invasion requires walking to the boss in the frontier scene. He speaks on arrival,
  // before team preparation; acknowledging this scene never starts a fight.
  const intro = breach && !bev?.signal && !introSeen && !breachTalkSeen(breachKey) && frontierIntroduction(g.zone, getLang());
  if (intro) {
    const zone = g.zone;
    pauseForDlg();
    if (typeof showBattlePlace === 'function') void showBattlePlace({ gate:true });   // FB8-T2: these scenes are talked on the border, where he stands
    const toPrep = () => {
      g.storySeen[breachTalkFlag(breachKey)] = true; g.save();
      if (g.zone === zone && g.zoneEventStatus(breachKey) === 'pending') openFrontier(false, breachKey, true, true);
      else dlg.close();
    };
    // Z2-EVENTS (Rae 3.3): Zone 2's border scene is her two-page cutscene (the single line of the old introduction is not played here)
    if (g.zone === 'asia' && breachKey === 'asiaRageBreach' && storyOf('z2-breach-intro')) {
      openDlg('intro-comic-dialog');
      renderStoryComic(dlg, storyOf('z2-breach-intro'), () => { g.storySeen['z2-breach-intro'] = true; g.save(); toPrep(); });
      return;
    }
    // T7/2 (Rae R2 C 2.3): Zone 3's frontier scene is the three-page meeting of Van Helsing and Valdric (the single line of the old introduction is not played here)
    if (g.zone === 'west' && breachKey === 'westVampireBreach' && storyOf('z3-vh-frontier')) {
      openDlg('intro-comic-dialog');
      renderStoryComic(dlg, storyOf('z3-vh-frontier'), () => { g.storySeen['z3-vh-frontier'] = true; g.save(); toPrep(); });
      return;
    }
    // Z1-EVENTS (case 9): right after the intro, the green giant who keeps the border gate steps out to help (cutscene, once)
    const proceed = () => {
      // T8b/2 (Rae D 4.1 / 4.3): after Trojan-9's old scene, HOME-67 runs in (one line) and calls the Guard of Zone 4 (z4-troj-pre) - once, before the team is prepared for wave 1
      if (g.zone === 'cyberhell' && breachKey === Z4T.eventKey && !g.storySeen[Z4T.preStory]) {
        const chain = [Z4T.runStory, Z4T.preStory].filter(k => !g.storySeen[k] && storyOf(k));
        const next = () => { const k = chain.shift(); if (!k) { g.save(); toPrep(); return; } openDlg('intro-comic-dialog'); renderStoryComic(dlg, storyOf(k), () => { g.storySeen[k] = true; next(); }); };
        next(); return;
      }
      const key = 'frontier-th-guard-joins';
      if (!thBreach || g.storySeen[key]) { toPrep(); return; }
      openDlg('intro-comic-dialog');
      renderStoryComic(dlg, storyOf(key), () => { g.storySeen[key] = true; g.save(); toPrep(); });
    };
    const boss = getLang() === 'en' ? BOSS_NAMES_EN[g.zone] : BOSS_NAMES[g.zone].frontier;
    paintedTalk({ title:intro.speaker, pages:[{ image:intro.image, title:intro.speaker, line:spoken(boss, intro.line) }] }, { actions:[{ label:getLang() === 'en' ? 'Prepare the team' : 'เตรียมทีมรับศึก', gold:true, attr:'data-frontier-intro-next', act:proceed }] });
    return;
  }
  pauseForDlg();
  const helpers = g.crewHelpers();
  const state = g.frontierOf();
  state.team = (state.team || []).filter(k => helpers.some(c => c.k === k));
  if (!state.team.length && helpers[0]) state.team = [helpers[0].k];
  g.save();

  if (breach) {
    let choosingSignal = false;
    openTeamManage('', {
      event:bev, forcedTeam,
      fixedLabel:() => lib('team.forcedHead', null, getLang()),
      fixedInfo:() => `<div class="forced-team"><p>${esc(lib('team.lord', { guard:guardName(g.zone, getLang()) }, getLang()))}</p>
        <p class="return-team-locked">🔒 ${esc(lib('team.lockedAll', null, getLang()))} ${helpers.filter(c => c.k !== 'nira').map(c => esc(c.name)).join(' · ')}</p></div>`,
      start:() => {
        if (bev.signal) { choosingSignal = true; openSignalChoice(bev); return; }
        if (thBreach) {
          if (g.startFrontierBreach()) { breachTried = true; openBattle(afterBreachBattle); }
        } else if (g.startZoneEvent(breachKey)) {
          zoneEventTried.add(`${g.zone}:${breachKey}`);
          openBattle(afterBreachBattle);
        }
      }
    });
    if (backToWalk) onDlgClose(() => { if (!choosingSignal && !g.battle) openFrontierWalk(); });
    return;
  }

  // A normal visit enters the court. Editing at Nira returns to the same walk,
  // including when the player dismisses the dialog with Escape.
  openTeamManage('', {
    fromWalk,
    start:() => {
      dlg.close();
      if (!fromWalk) openFrontierWalk();
    }
  });
  if (fromWalk) onDlgClose(() => openFrontierWalk());
}

/** แผนที่ชายแดน — เดินสำรวจ + เลือกศัตรูเข้าสู้เอง (ข้อ A ชุด 14)
 *  ทีมที่จัดไว้จาก openFrontier() ใช้ต่อเนื่องทั้งเซสชัน ไม่ต้องกลับไปจัดใหม่ทุกครั้งที่ชนะ/แพ้หนึ่งตัว
 *  ชนะ/แพ้แต่ละครั้ง → กลับมาหน้านี้ต่อ (ไม่ใช่แผนที่โซน) จนกว่าจะกด "กลับแผนที่โซน" เอง */
// Returning from Nira, a menu or a lost fight must reopen the pending invasion session.
function openFrontierWalk(invasionKey = g.breachMarch()?.key || g.breachPending()?.key) {
  if (g.returnGuardAtGate()) { openReturnGuard(); return; }
  walkOpens++;
  if (typeof breachTalkDue === 'function' && breachTalkDue(invasionKey)) { openFrontier(false, invasionKey, false, true); return; }
  pauseForDlg();
  if (typeof hideBattlePlace === 'function') { hideBattlePlace(); offRoad(); }   // FB6 BA7: the walk itself is back
  let myGen = -1;
  const mine = () => myGen < 0 || (dlg.open && dlgGen === myGen);
  const state = g.frontierOf();
  const wave = (state.clears || 0) + 1;
  const kinds = g.zoneDef().mobs || [];
  const frontierBg = themeBackground(g.zone, 'frontier');
  const chosen = state.team || [];

  dlg.innerHTML = `
    <div class="frw-fullscreen">
      <div class="frw-map"><canvas id="frw-cv" width="1376" height="768"></canvas>
        <button class="frw-fab" id="frw-fab" type="button" hidden>${(getLang()==='en'?'⚔️ Fight':'⚔️ เริ่มต่อสู้')}</button>
        <button class="frw-fab" id="frw-guide" type="button" hidden>${(getLang()==='en'?'Talk to the inspector · Travel onward':'คุยกับผู้ตรวจการ · ไปดินแดนใหม่')}</button>
        <button class="frw-fab" id="frw-challenge" type="button" hidden></button>
        <button class="frw-fab" id="frw-nira" type="button" hidden>📋 ${esc(t('frontier.talkNira'))}</button>
        <button class="frw-fab" id="frw-keeper" type="button" hidden></button></div>
      <div class="frw-res" aria-label="${(getLang()==='en'?'Resources':'ทรัพยากร')}">
        ${[['img/ui/icon-coin.webp?v=dr1b1-icons',Math.round(g.coin),'เบี้ยกรรม'],['img/item-food.webp',Math.round(g.food),'เสบียง'],['img/ui/icon-justice.webp?v=dr1b1-icons',Math.round(g.order),'ระเบียบ'],['img/ui/icon-skull.webp?v=dr1b1-icons',g.karma.toFixed(1),'กรรม']].map(([src,value,name],i)=>`<span title="${getLang()==='en'?['Karma coins','Food','Order','Karma'][i]:name}"><img src="${src}" alt=""><b>${value}</b></span>`).join('')}
      </div>
      <div class="frw-controls">
        <button id="frw-pause" class="st-icon-btn" aria-label="${esc(t('hud.pause'))}"><img src="img/ui/icon-pause.webp?v=dr1b1-icons" alt=""></button>
        <button id="frw-settings" class="st-icon-btn" aria-label="${esc(t('pause.settings'))}"><img src="img/ui/icon-setting2.webp?v=dr1b1-icons" alt=""></button>
      </div>
      <div class="frw-bottom">
        <button type="button" class="hud-avatar" aria-label="${esc(t('hud.heroName'))}"></button>
        <button id="frw-book" class="st-hud-item" aria-label="${esc(t('room.hud.book'))}"><img src="img/ui/icon-book.webp?v=dr1b1-icons" alt=""><span>${esc(t('room.hud.book'))}</span></button>
        <button id="frw-bag" class="st-hud-item" aria-label="${esc(t('hud.bag'))}"><img src="img/ui/icon-bag.webp?v=dr1b1-icons" alt=""><span>${esc(t('hud.bag'))}</span></button>
      </div>
    </div>`;
  openDlg('frontier-map-dialog');
  myGen = dlgGen;
  const fab = dlg.querySelector('#frw-fab');
  const nira = dlg.querySelector('#frw-nira');
  const guardTalk = dlg.querySelector('#frw-keeper');
  const challenge = dlg.querySelector('#frw-challenge');
  const guide=dlg.querySelector('#frw-guide');
  const cv2 = dlg.querySelector('#frw-cv');

  const avatar=dlg.querySelector('.frw-bottom .hud-avatar');
  avatar.innerHTML=travelHeroHtml(g,travelPortrait());
  dlg.querySelector('.frw-fullscreen').insertAdjacentHTML('beforeend',travelTeamHud(g));
  let FW = null;
  const leaveToZone = () => { borderGateLatched = true; FW.destroy(); dlg.close(); };
  const leaveToRoute = to => {
    if(g.bossGuideWaiting?.()){if(HARBOR_ZONES.includes(g.zone)){FW.destroy();openStoryNotice(g.zone==='asia'?HARBOR.remindNotice:YOMATHAT.remindNotice);const back=()=>{if(dlg.open)return;dlg.removeEventListener('close',back);openFrontierWalk();};dlg.addEventListener('close',back);return;}askGuide();return;}   // T5'/2 (Rae 5.6): in Zone 1 he is at the harbor - speak to him first
    if(!to){
      FW.destroy();
      modal(getLang()==='en'?'<h2>The road beyond the border is closed</h2><p>Complete the zone quests and the celestial trial before seeking the boss in the cave.</p><button data-close>Return to the frontier</button>':'<h2>ทางนอกชายแดนยังไม่เปิด</h2><p>ผ่านภารกิจประจำโซนและการทดสอบเทวดาก่อน แล้วจึงออกไปตามหาบอสในถ้ำได้</p><button data-close>กลับด่านชายแดน</button>');
      const back=()=>{if(dlg.open)return;dlg.removeEventListener('close',back);openFrontierWalk();};dlg.addEventListener('close',back);
      return;
    }
    FW.destroy();startBorderExpedition(to);
  };
  const leaveBack = async (to,mode) => {
    FW.destroy();
    if (mode === 'walk') { startWalkBack(to); return; }
    const zone = g.zone;
    borderGateLatched = true;
    if (!await startMapJourney(to,mode) && mine() && g.zone === zone) openFrontierWalk();
  };
  const sceneLoad = frontierSceneLoad(g.zone, frontierBg, kinds);
  FW = makeFrontierWalk(cv2, g, { bg: frontierBg, kinds, wave, alive: mine, fab, nira, challenge, guide, guardTalk, invasionKey,
    isPaused:()=>pauseDlg.open||userPaused||autoPausePending,
    exits:{gate:leaveToZone, forward:leaveToRoute, back:leaveBack} });
  FW.start();
  holdScene(sceneLoad);
  // Compute the next trail's grid in the existing navigation worker while
  // walking to the exit. The actual entry joins the same pending promise.
  const from = g.zone, nextZone = {th:'asia',asia:'west',west:'cyberhell'}[from];
  if (nextZone && !invasionKey && getGraphicsMode()==='performance' &&
      typeof Worker==='function' && globalThis.requestIdleCallback && !globalThis.navigator?.connection?.saveData) {
    const generation = dlgGen;
    setTimeout(() => requestIdleCallback(() => {
      if (generation!==dlgGen || !dlg.open || g.zone!==from || g.battle || g.sceneLoading ||
          document.hidden || !dlg.classList.contains('frontier-map-dialog')) return;
      prepareDungeonRoute(from+':'+nextZone)?.catch(()=>{});
    }), 800);
  }
  const menu = fn => {
    const zone=g.zone;
    FW.destroy();
    fn();
    const back = () => {
      if(dlg.open) return; // Ignore the asynchronous close from replacing the map.
      dlg.removeEventListener('close',back);
      if(started && !g.over && !g.battle && g.zone===zone) openFrontierWalk(invasionKey);
    };
    dlg.addEventListener('close',back);
  };
  const guidedDeparture=()=>{
    const route=openDungeonRoutes(g)[0];
    if(!route){openFrontierWalk();return;}
    runBossGuideStory('welcome',()=>startBorderExpedition(route.to));
  };
  const askGuide=()=>{
    FW.destroy();
    void showBattlePlace({gate:true});   // the walk window is gone: the border stays behind the talk
    talkWindow([spoken(txName(g.zoneDef().bossName),getLang()==='en'?'Ready to cross the border? I’ll guide Yama and Nira and fight alongside you all the way to the next gate.':'จะออกนอกเขตชายแดนไหม? ข้าจะนำทางและร่วมต่อสู้กับยามาและนิรา จนถึงประตูดินแดนใหม่')],{title:txName(g.zoneDef().bossName),actions:[
      {label:getLang()==='en'?'Yes, let’s travel together':'ตกลง · ออกเดินทางด้วยกัน',gold:true,attr:'data-guide-depart',act:guidedDeparture},
      {label:t('travel.notYet'),attr:'data-guide-stay',act:()=>openFrontierWalk()},
    ]});
  };
  guide.onclick=()=>{if(FW.canTalkGuide())askGuide();};
  challenge.onclick = () => {
    if (!FW.canTalkChallenge()) return;
    FW.destroy();
    openChallenge(() => openFrontierWalk());
  };
  avatar.onclick=()=>{FW.destroy();dlg.close();openHeroProfile();onTravelProfileClose(()=>openFrontierWalk(invasionKey));};
  dlg.querySelectorAll('[data-hud="team"]').forEach(b=>b.onclick=()=>menu(()=>openBorderTeam(true)));
  dlg.querySelector('#frw-pause').onclick = () => {
    openPause(true);
    pauseDlg.querySelector('#pause-settings').onclick=()=>{finishPause();menu(openSettings);};
    pauseDlg.querySelector('#pause-more').onclick=()=>{finishPause();menu(openHelp);};
  };
  dlg.querySelector('#frw-settings').onclick = () => menu(openSettings);
  dlg.querySelector('#frw-book').onclick = () => menu(openHelp);
  dlg.querySelector('#frw-bag').onclick = () => menu(openBag);


  fab.onclick = () => {
    const id = FW.nearId();
    const en = id != null && FW.getEnemy(id);
    if (!en) return;
    if (invasionKey) { FW.destroy(); openFrontier(false, invasionKey, false, true); return; }
    if (!g.startFrontierBattle({ kindIdx: en.kindIdx, id: en.id, level: en.level })) return;
    FW.destroy();
    dlg.close();
    openBattle((_, done) => {
      if (done?.kind === 'frontier' && done.over === 'win' && done.frontierMobId != null) {
        removeSessionEnemy(g.zone, done.frontierMobId);
      }
      openFrontierWalk();
    });
  };

  // P5: เดินออกประตูบน = ปิดกล่องกลับแผนที่โซน แค่ปิดกล่อง ไม่ล้างสนามรบ — ออกไปทำธุระอื่นแล้วกลับมาสู้ต่อได้ ตัวที่ปราบไปแล้วไม่ฟื้น
  // (ข้อ 8 ในใบงานเดิมอนุญาตแค่ "ออกจากเกมกลางชายแดนแล้วกลับมา = เริ่มใหม่ได้" เป็นข้อยกเว้นตอนโหลดหน้าใหม่ ไม่ใช่ทุกครั้งที่ออก)
  nira.onclick = () => {
    FW.destroy();
    dlg.close();
    openFrontier(true);
  };
  guardTalk.onclick = () => {
    if (!keeperTalkReady(g)) return;
    FW.destroy();
    openKeeperTalk();
  };

}

/** FB12C-Y4 (owner 25 Dec): a word with Guan Yu in the Zone 2 gate court - the game's own two-portrait talk over the court, his approved sentence.
 *  Only a window: no reward, nothing written to the game or the save, as often as the player likes. However it closes (button, X, Esc, Skip),
 *  the walk opens again where Yama stood. */
function openKeeperTalk() {
  const lang = getLang() === 'en' ? 'en' : 'th', name = guardName(g.zone, lang);
  void showBattlePlace({ gate:true });   // the walk window is gone: the court, with both of them in it, stays behind the talk
  talkWindow([spoken(name, KEEPER_TALK[lang])], { title:name, cls:'keeper-talk',
    actions:[{ label:t('common.close'), gold:true, attr:'data-keeper-close', act:() => dlg.close() }] });
  const back = () => {
    if (dlg.open) return;
    dlg.removeEventListener('close', back);
    if (started && !g.over && !g.battle) openFrontierWalk();
  };
  dlg.addEventListener('close', back);
}

/** 28A — ชนะศึกปีศาจฝ่าชายแดน (frontierBreach / zoneEvent ทีมชายแดน): ยมบาทอยู่ที่ "แผนที่ชายแดน" ต่อ
 *  ไม่กลับลานศาล · รอให้กล่องเนื้อเรื่อง/รางวัล/เลื่อนขั้นที่เด้งหลังศึกปิดก่อน แล้วค่อยเปิดแผนที่ชายแดน
 *  (เปิดทับทันทีจะดันกล่องพวกนั้นไปค้างจนกว่าจะออกจากชายแดน) · แพ้ → ไม่ทำอะไร กลับแผนที่โซนตามเดิม */
function afterBreachBattle(_, done) {
  if (!returnsToFrontier(done)) return;
  const zone = g.zone, seen = walkOpens;
  const go = () => {
    if (g.over || g.battle || g.zone !== zone || walkOpens !== seen) return;
    if (dlg.open || storyPlaying || g.storyQueue.length || g.pendingLevel || g.pendingZone || g.bossJustice?.active) { setTimeout(go, 400); return; }
    openFrontierWalk();
  };
  setTimeout(go, 0);
}

// ---------- ฉากต่อสู้ ----------
// ใช้ทั้งกับวิญญาณที่ขัดขืน และกับพญายมตอนบารมีหมด (ฉากหลังไม่มีทางชนะ ตั้งใจให้แพ้)
const watsonBattleScans = new WeakMap();   // E7-4: which scans each battle has already played
function skillCut() {
  const cut = document.createElement('div');
  cut.className = 'action-cutscene right-facing crew-cut';
  return cut;
}
function showSkillFrame(cut, img) {
  cut.querySelector('img')?.remove();
  if (img) { cut.prepend(img); fitCutsceneImage(cut,img); }
}

// Keep the dash clock just short of onPose and hold it for the whole cut.
// T3 BT3 (owner 17 Dec: "Yama's final slash does not show"): the clock used to resume `timing.hit - stop` (~520 ms) before the cut ended, so Yama's wind-up (sword frames 0-3,
// ~430 ms) played under a card that was still 78-100 % opaque and only the follow-through showed. The clock now resumes JUDGMENT_CARD_TAIL_MS before the card is gone
// (card at ~12 % and falling): the wind-up and the cut are both in the open, the wave still shows through its flight.
const JUDGMENT_CARD_TAIL_MS = 120;
function judgmentFinish(dlg, timing, images) {
  const rush = 700, end = rush + 800;
  const stop = timing.arrive - 1;
  const hold = end - JUDGMENT_CARD_TAIL_MS;
  const cut = skillCut();
  cut.style.animation = 'none';
  let frame = -1, held = 0, done = false;
  const remove = () => { done = true; cut.remove(); };
  cut.onclick = remove;
  return {
    remove,
    tick(elapsed, advance) {
      const age = elapsed - stop, previous = held;
      if (!done && age >= 0) {
        held = Math.min(age, hold);
        if (age >= end) remove();
      }
      // paint() rebuilds the arena at pose. Mount the card after that paint.
      advance(elapsed - held);
      if (!done && age >= 0) {
        const next = age < rush ? 0 : 1;
        if (!cut.isConnected) dlg.append(cut);
        if (next !== frame) {
          frame = next;
          showSkillFrame(cut, images[frame]);
        }
        // Let the wave show through during its 300 ms flight.
        cut.style.opacity = Math.min(1, (end - age) / 430) ** 2;
      }
      return held - previous;
    }
  };
}

// Regional recruits share training skills, names and recordings (casting table: VO3 1.4). Grace is a woman: her own take of the shared move.
const battleVoiceId = (actor, skill = skillForActor(actor)) => actor.summonKey
  || (skill === 'lotusSanctuary' && actor.homeZone === 'west' ? 'lotusSanctuary-west' : skill);

function openBattle(after) {
  const B = g.battle;
  if (!B) return;
  if (typeof hideBattlePlace === 'function') hideBattlePlace();   // FB6 BA7: a new fight must not sit on the last one's field
  // Keep the first turn ahead of optional audio, KO and cutscene work.
  // Playback still requests any missing asset immediately.
  const prepare = [];
  const drain = () => {
    if (g.battle !== B || !dlg.open || !prepare.length) return;
    if (!staging && !phase && !dash && !document.hidden) prepare.shift()();
    if (prepare.length) setTimeout(drain, getGraphicsMode()==='performance' && !staging ? 150 : 65);
  };
  prepare.push(() => { if (typeof warmBattleFx === 'function') warmBattleFx(); });
  prepare.push(() => { warmFoeSfx(B.foes?.map(foeSoundGroup)); });
  prepare.push(() => {
    // Opening every voice take together creates dozens of media pipelines.
    // Playback still obtains its own element immediately on demand.
    const takes = [];
    warmYamaVoice('battle', getLang(), load => takes.push(load));
    while (takes.length) {
      const pair = takes.splice(0,2);
      prepare.push(() => pair.forEach(load => load()));
    }
  });
  prepare.push(() => { for (const actor of g.battleActors()) for (const skill of [skillForActor(actor), ...questSkillsForActor(actor)]) warmSkillVoice(battleVoiceId(actor, skill), getLang()); });
  prepare.push(() => { warmCrewVoice([...g.battleActors().map(crewVoiceGroup), ...(B.foes || []).map(f => foeVoiceGroup(f, g.zone))].filter(Boolean), getLang()); });
  prepare.push(() => { for (const foe of B.foes || []) for (const move of foe.skills || []) warmSkillVoice('boss-' + move.id, getLang()); });
  prepare.push(() => { for (const actor of g.battleActors()) warmSkillVoice(crewMoveVoiceId(actor.kind || actor.k, actor.homeZone || g.zone), getLang()); });
  prepare.push(() => { for (const id of [BOSS_ULTIMATE_VOICE[BOSS_ULTIMATE[g.zone]?.name], g.battleActors().some(a => a.guestGuide) && ESCORT_MOVE_VOICE]) if (id) warmSkillVoice(id, getLang()); });
  battleCutscenes = createCutsceneReadiness();
  const boxedCards = new Set();
  const warmCardBoxes = sources => {
    if (g.battle !== B) return;
    const next = sources.find(src => src && !boxedCards.has(src) && battleCutscenes.image(src));
    if (!next) return;
    boxedCards.add(next);
    const later = globalThis.requestIdleCallback || (fn => setTimeout(fn, 60));
    later(() => {
      if (g.battle === B) void warmSpriteBox(battleCutscenes.image(next))?.then(() => warmCardBoxes(sources));
    });
  };
  const finishScenes = TEAM_JUDGMENT_FINISH[battleHeroStyle()] || [];   // Yama's own cards follow the robe he wears (2 Jan), not the zone of the fight
  // R2 has dedicated combat art for three regional skills. For the rest use
  // that recruit's own portrait, never another branch's version of the role.
  const actorScenes = (action, actor) => {
    if (action === 'teamJudgment' || actor.id === 'you') return skillScenes(action, battleHeroStyle());
    const zone = actor.homeZone === 'global' ? g.zone : actor.homeZone || g.zone;
    const scenes = skillScenes(action, zone);
    if (zone === 'th' || !scenes.length || COMBAT_SKILLS[action]?.quest || !scenes[0].includes('/th/')) return scenes;
    return [actor.k === 'nira' ? niraHealingCutscene(zone) : regionalCrewCutscene(actor.k, zone).src];
  };
  const warmBattleCutscenes = () => {
    const sources = g.battleActors().flatMap(actor => actor.id === 'you'
      ? ['fire',...POWERS.filter(p => ['ice','hypno'].includes(p.k) && !g.powerLocked(p)).map(p => p.k),...['flameCharge','windFan','rage','valkyrieSpear','cooldownClock'].filter(k => g.abilities?.[k])].map(k => actionCutsceneSrc(k))
      : [actor.k === 'nira' ? niraHealingCutscene(g.zone)
        : actor.k === 'summon' ? LAMP.summonerOf(actor.summonKey)?.art?.cut
        : crewCutsceneSrc(crewBattleKey(actor))?.src]);
    if (g.abilities?.teamJudgment && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) sources.push(...finishScenes);
    if (g.battle?.eventKey === 'thBorderBoss') sources.push('img/zone-boss-cutscene.webp');
    sources.push(...(g.battle?.foes || []).flatMap(f => (f.skills || []).map(s => s.image).filter(Boolean)));   // BOSS-SKILLS: the full-screen cards of the foes' moves are decoded before the first one is used
    const all = [...sources, ...g.battleActors().flatMap(a => [skillForActor(a), ...questSkillsForActor(a).filter(k => g.skillUnlocked(a, k))].flatMap(k => actorScenes(k, a)))];
    // FB6 BA2: each card's visible box is read while the fight is idle, not at the moment the card is put up
    const cards = battleCutscenes;
    for (const src of all) {
      if (!src || scheduledCards.has(src)) continue;
      scheduledCards.add(src);
      const load = () => void cards.warm([src]).then(() => {
        if (battleCutscenes === cards && g.battle === B) warmCardBoxes([src]);
      });
      if (preparingEntry) prepare.push(load);
      else load();
    }
  };
  const scheduledCards = new Set();
  let preparingEntry = true;
  prepare.push(() => {
    // Load short falls before the first blow, while the actors are still standing.
    for (const actor of g.battleActors()) {
      const zone = actor.homeZone || g.zone;
      const guardFall = actor.k === 'guard' && ['th', 'asia'].includes(zone);
      const cyberFall = zone === 'cyberhell' && ['guard', 'taan', 'dam', 'plerng', 'kan', 'boon'].includes(actor.k);
      if (actor.guestGuide || actor.k === 'nira' || guardFall || cyberFall || actor.id === 'you') void warmAnimatedSprite(allyPoseKey(actor,'ko'),'ko');
      if (actor.guestGuide) {
        void warmAnimatedSprite(bossGuidePoseKey(actor),'attack');
        void warmAnimatedSprite(bossGuidePoseKey(actor),'hurt');
      }
    }
  });
  setTimeout(drain,50);
  // Prioritize standing art and formation before analyzing attack cells.
  // warmBlowRows also requests the sheet, so no second load is needed.
  prepare.unshift(() => {
    for (const actor of g.battleActors()) warmBlowRows(allyBlowAtlas(actor));
  }, () => {
    void whenPoseCatalogReady().then(catalog => {
      if (g.battle !== B) return;
      for (const foe of B.foes || []) {
        const pick = resolveFoePose(catalog, foeCombatKeys(storyFoeArt(foe.sp), B.zone || g.zone, foeIsControlled(foe)), ['attack']);
        if (pick) warmBlowRows(foeBlowAtlas(pick));
      }
    }).catch(() => {});
  });
  pauseForDlg();     // ฉากต่อสู้ก็คือกล่องใบหนึ่ง — คืนค่าพักตอนปิดเหมือนกล่องอื่นทุกใบ
  // MUS1: ordinary fights take bgm-battle1 / 2 in turn, bosses their own song (bgm-pick.js); one song for the whole fight
  sceneMusic();
  sfx('gong');
  // phase = null (นิ่ง) · 'you' (ตาเรา) · 'foe' (ตาเขา) — ระหว่างเล่นจังหวะ ปุ่มถูกล็อก
  // phaseAt = เวลาที่เริ่มจังหวะ ใช้กู้เมื่อจังหวะค้าง (ดู phaseGuard ท้ายฟังก์ชัน)
  let phase = null, fxNow = null, phaseTimer = 0, phaseAt = 0, storyActive = false;
  let holdNextPaint = false;   // FX2: set where a move ends (see onFinish), read by the next paint
  let dashFrame = 0;
  let koWaitTimer = 0, koFinishTimer = 0;   // FA2c / FA2d
  // FB6 BA2: the box stays unseen until its picture is decoded and its people are placed (src/battle-reveal.js). No enemy turn starts while it is unseen.
  let staging = false, stagingRun = 0;
  const showWhenReady = () => {
    const run = ++stagingRun, b = g.battle, until = performance.now() + STAGE_CEILING_MS;
    staging = true; dlg.classList.add('battle-staging');
    const reveal = () => {
      if (run !== stagingRun) return;
      staging = false; dlg.classList.remove('battle-staging');
      if (g.battle === b && dlg.open && !phase && !b.devaStrike && g.currentBattleTurn()?.side === 'foe') paint();
    };
    const poll = () => {
      if (run !== stagingRun) return;
      if (g.battle !== b || !dlg.open) { staging = false; return; }
      if (performance.now() < until && arenaPending(dlg.querySelector('.combat-arena'))) { setTimeout(poll, 30); return; }
      requestAnimationFrame(() => requestAnimationFrame(reveal));   // one painted frame behind the cover, then show it
    };
    poll();
  };
  let dash = null, skillView = null, arenaMotion = null;
  // FB8-T3 EV1: Kuroha comes down in the fight and throws the spirits that are left with her fan (src/deva-strike.js)
  let devaScene = null, devaThrown = [];
  const devaKnock = new Map();
  const startDevaStrike = (stage, b) => {
    if (!devaScene) {
      const lang = getLang() === 'en' ? 'en' : 'th';
      devaScene = createDevaStrike({
        reduced:!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
        label:lang === 'en' ? 'Kuroha' : 'คุโรฮะ', move:BOSS_SKILLS.kuroha[0].name[lang], skipLabel:lang === 'en' ? 'Skip scene' : 'ข้ามฉาก',
        paused:() => userPaused || pauseDlg.open || !dlg.open || staging,
        measure:s => ({ width:s.offsetWidth, height:s.offsetHeight, yama:fxRectSync(allyImg('you')),
          foes:[...s.querySelectorAll('.fig.foe img:not(.fx)')].map(fxRectSync).filter(Boolean) }),
        onStart:() => sfx('wind'),
        onCast:ms => playUltimate('windFan', Math.max(0, ms / 1000 - ULTIMATE_BOOM_S)),
        onBlow:({ spot, reduced }) => devaBlow(b, spot, reduced),
        onDone:() => {
          if (g.battle !== b) return;
          g.finishDevaDescent(); finish(); g.onChange();   // the arrival page -> the talk -> the win -> "she waits at the court", as before
        },
      });
    }
    devaScene.attach(stage);
  };
  const devaBlow = (b, spot, reduced) => {
    const stage = dlg.querySelector('.combat-arena'); if (!stage) return;
    devaThrown = b.foes.filter(f => f.hp > 0).map(f => f.id);
    const rects = devaThrown.map(id => ({ id, rect:fxRectSync(foeImg(id)) })).filter(t => t.rect);
    devaKnock.clear();
    if (devaThrown.length) playBlow({fx:'burst',synth:'hit'});
    if (!reduced) for (const { id, rect } of rects) devaKnock.set(id, knockBack({ width:stage.offsetWidth, height:stage.offsetHeight, spot, foe:rect }));
    paint();   // the arena now shows them down (drawn fall / lying pose, as any knocked-out foe)
    if (!reduced && rects.length) {
      playBattleFx({ action:'windFan', src:{ l:spot.x - spot.h / 2, t:spot.y - spot.h, r:spot.x + spot.h / 2, b:spot.y }, targets:rects.map(t => ({ rect:t.rect, dmg:0 })), side:'you', numbers:false });
      foeSfx('hurt', devaThrown[0]);
    }
  };
  /** every repaint builds new foe elements: each thrown one is put where it has got to by now */
  const devaThrowFoes = stage => {
    if (!devaScene?.blown) return;
    for (const [id, { dx, dy }] of devaKnock) {
      const root = stage.querySelector(`.fig.foe[data-foe-id="${CSS.escape(String(id))}"]`);
      root?.animate?.([{ translate:'0px 0px' }, { translate:`${dx * .7}px ${dy - 34}px`, offset:.45 }, { translate:`${dx}px ${dy}px` }],
        { duration:DEVA_STRIKE.knock, delay:-devaScene.sinceBlow(), easing:'ease-out', fill:'both' });
    }
  };
  const waitMs = ms => new Promise(resolve=>setTimeout(resolve,ms));
  let moveName = null, moveNameTimer = 0;
  const clearMoveName = () => { clearTimeout(moveNameTimer); moveName = null; dlg.querySelectorAll('.battle-move-name').forEach(el => el.remove()); };
  const renderMoveName = () => {
    dlg.querySelectorAll('.battle-move-name').forEach(el => el.remove());
    if (!moveName || !phase || Date.now() >= moveName.until) return;
    const stage = dlg.querySelector('.combat-arena');
    if (!stage) return;
    const el = document.createElement('div'); el.className = 'battle-move-name'; el.setAttribute('role','status'); el.textContent = moveName.label; stage.append(el);
  };
  // BOSS-SKILLS: banner for a boss move that has no full-screen card (the warning of any move, a heavy blow, a clone blast, a heal)
  const showSkillBanner = notice => {
    if (!notice) return;
    clearMoveName();
    moveName = { label:`${notice.phase === 'warn' ? '⚠ ' : ''}${tx(notice.name)}${notice.text ? ` · ${battleLine(notice.text)}` : ''}`, until:Date.now() + 3200 }; renderMoveName();
    moveNameTimer = setTimeout(clearMoveName, 3200);
  };
  const setMoveName = (action, ultimate = null, cutMs = 0) => {
    clearMoveName();
    const key = specialMoveKey(action, ultimate); if (!key) return;
    const crew = key.startsWith('crew:') ? key.slice(5) : key === 'guard' ? 'guard' : null;
    const label = crew ? powerName(crew, crew === 'guard' ? g.guard?.homeZone || g.zone : g.zone) : key === 'enemy' ? t('battle.move.enemy', {name:tx(ultimate.name) || ''}) : t('battle.move.' + key);
    moveName = {label, until:Date.now() + cutMs + 1200}; renderMoveName();
    moveNameTimer = setTimeout(clearMoveName, cutMs + 1200);
  };

  let commandPanel = null, commandPanelActor = null;
  let commandMenuOpen = true, authorityAttackScheduled = false, enemyScheduled = false, finaleScheduled = false, storyCharge = false;
  let farewellTimer = 0;   // FB3-EV5: repaint when a leaving helper's farewell effect is over
  let summonLayer = false, summonPick = null;   // T4: the "อัญเชิญ" window (shows once the lamp is owned) is showing / which helper is picked in it
  const formationMotion = {activeKey:null,previousKey:null,changedAt:0};
  // L2: เอฟเฟกต์ตอนได้เติมเลือด/พลังเวท (ไอเท็ม พลัง การดูดเลือด ฯลฯ) ทุกตัวที่ได้รับพร้อมกัน — เก็บเวลาไว้วาดซ้ำได้ถ้าฉากถูกวาดใหม่กลางทาง (innerHTML ถูกแทนที่ทุก paint)
  // ---- M2: battle effects (src/battle-fx.js). Rects are measured after the paint that follows, in stage-local px. ----
  let fxHandled = false;       // true while an effect owns damage numbers + the old static .fx image for the current phase
  const keyOfActor = id => {
    if (id === 'you') return id;
    // A lethal hit removes the recipient from battleActors before impact. The
    // arena still draws hitActors, including guests outside the roster.
    const c = g.battleActors().find(a => a.id === id) || g.battle?.dmg?.hitActors?.find(a => a.id === id);
    return c ? crewBattleKey(c) : id;
  };
  const allyImg = key => dlg.querySelector(`[data-crew-pick="${key}"]:not(.battle-portrait) img:not(.fx)`);
  const foeImg = id => (id && dlg.querySelector(`.fig.foe[data-foe-id="${id}"] img:not(.fx)`)) || dlg.querySelector('.fig.foe img:not(.fx)');
  /** LT1: the rect of a figure as it stands when the effect STARTS (battle-fx.js `live` / `srcLive`).  A rect taken when the button was pressed is old by then: the arena repaints and refits
   *  after the click (a foe moved ~5 px at 1280, ~60 px at 390).  Looked up by id every time, because every repaint builds new elements. */
  const liveFoe = id => () => fxRectSync(foeImg(id));
  const liveAlly = key => () => fxRectSync(allyImg(key));
  /** a picture handed in as an element (stageStrike): the same one if it is still on the page, else the one now standing in its place (by its figure's id) */
  const liveImg = img => () => {
    if (!img) return null;
    if (img.isConnected) return fxRectSync(img);
    const foeId = img.closest?.('.fig.foe')?.dataset?.foeId, key = img.closest?.('[data-crew-pick]')?.dataset?.crewPick;
    return fxRectSync(foeId ? foeImg(foeId) : key ? allyImg(key) : null);
  };
  /** FA2: the drawn pose foe `id` plays for its blow (attack / heavy / group / its own skill id), from the pose catalog - null = no drawing, the standing picture lunges as before.
   *  `plain` = before the foe has acted (the solo dash): the move and ultimate on the battle are still the last turn's. The pose is found with the same key / mode rules the arena
   *  uses (foe-combat.js), so the picture, the camera and the effect share one answer. */
  const foeActionPose = (id, { plain = false } = {}) => {
    const b = g.battle, root = (id && dlg.querySelector(`.fig.foe[data-foe-id="${id}"]`)) || dlg.querySelector('.fig.foe');
    if (!b || !root) return null;
    const fid = root.dataset.foeId, mine = !plain && b.dmg?.counterFoeId === fid;
    const pick = resolveFoePose(loadPoseCatalog(), foeCombatKeys(foeStandingOf(root), b.zone || g.zone, root.dataset.controlled === '1'),
      foeModeChain({ attacking:true, skill:mine ? foeSkillOf(b, fid) : null, ultimate:mine ? b.ultimate : null }));
    return pick && pick.mode !== 'idle' ? pick : null;
  };
  const foeDurationsOf = pick => pick?.rec?.modes?.[pick.mode]?.durations || [];
  /** ms to the contact frame for the effect: the record's own `contact` frame, else the old "first half" rule */
  const foeFxContact = pick => pick ? (foeContactMs(pick.rec, pick.mode) ?? poseContactMs(foeDurationsOf(pick))) : 0;
  /** ms to the contact frame for the camera / the picture: the same named frame, else the camera's old rule */
  const foeStrike = pick => pick ? (foeContactMs(pick.rec, pick.mode) ?? strikeTime(foeDurationsOf(pick))) : null;
  /** when a drawn foe move starts, so that its contact frame is the moment the blow lands (the camera's impact, which the effect and the numbers follow; a howl: its wave leaves at
   *  the contact frame and lands RECIPE_META.foe_wail.hit later). A plain attack keeps its old start = the start of the turn. Same value on every repaint of the turn. */
  const foeActionStart = (pick, wail) => {
    const legacy = dash?.poseAt || phaseAt;
    if (arenaMoves[arenaMotion] || pick.mode === 'attack' || cueImpactDate == null) return legacy;
    return Math.max(legacy, cueImpactDate - (wail ? RECIPE_META.foe_wail.hit : 0) - (foeStrike(pick) ?? 0));
  };
  /** FA2b: when OUR side flinches at a drawn foe move - the moment the blow lands (the camera's impact: the contact frame; a howl: when its wave arrives), not at the start of the turn.
   *  null = no drawn heavy / group move this turn (the old start of the flinch applies). */
  const foeFlinchAt = () => {
    if (phase === 'foe' && foeHurt.phaseAt === phaseAt && foeHurt.at) return foeHurt.at;   // FB5-BV4: every flinch (Yama, the team) starts at the blow's impact
    const id = phase === 'foe' ? g.battle?.dmg?.counterFoeId : null, fp = id ? foeActionPose(id) : null;
    return fp && fp.mode !== 'attack' && cueImpactDate != null ? Math.max(phaseAt, cueImpactDate) : null;
  };
  /** FA2b: how long a foe turn lasts. A card move with a drawn group sheet runs until the whole sheet has played (foeCardTurnMs: at most +600 ms on the old card turn);
   *  everything else keeps `fallback`. Read at the end of the turn: `b` is the battle, `id` the foe that acted. */
  const foeTurnMs = (b, id, fallback, card = b.ultimate) => {
    if (!card || card.noCard) return fallback;
    const fp = foeActionPose(id);
    return ['group','heavy'].includes(fp?.mode) ? foeCardTurnMs(fp.rec, fp.mode, ACTION_CUT_FADE_MS, fallback) : fallback;
  };
  /** FA2c: ms the result button of a won fight must still wait for the last enemy's DRAWN KO (its fall frames + a short pause). 0 = show now, 1 = the final blow is still being played (the
   *  arena still shows the enemy standing, `view`): keep the button hidden, the repaint after the blow computes the real wait. Enemies with no drawn KO never wait. */
  const foeKoResultWait = (b, view) => {
    if (b.over !== 'win') return 0;
    const catalog = loadPoseCatalog(); if (!catalog) return 0;
    const shown = new Map((view.foes || []).map(f => [f.id, f])), now = Date.now(), track = koTrackOf(b), entries = [];
    const reduced = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let blowPending = false;
    for (const f of b.foes || []) {
      if (!(f.hp <= 0)) continue;
      const pick = resolveFoePose(catalog, foeCombatKeys(storyFoeArt(f.sp), b.zone || g.zone, foeIsControlled(f)), ['ko']);
      if (!pick) continue;
      if ((shown.get(f.id)?.hp ?? 0) > 0) { blowPending = true; continue; }
      const seen = track.get('foe:' + f.id);   // read only: the arena's own koPhase() call (further down this paint) is the one that starts the fall
      entries.push({ since:seen?.ko ? seen.since : now, restMs:koRestMs(pick.rec, reduced), pauseMs:koPauseMsOf(f) });   // FA2d: a boss lies ~1.2 s, the rest 400 ms
    }
    return blowPending ? 1 : koResultWaitMs(entries, now);
  };
  /** FA2d: close the fight of a story finale (the boss falls, then the story takes over) only after the boss's drawn KO has played and lain ~1.2 s. A paint first, so the arena starts the fall
   *  (its koPhase() call is the one that stamps the start); then the same wait as the result button (foeKoResultWait: fall + the boss hold). No drawn KO = 0 = closes at once, as before.
   *  Only called from the three storyFinale closings: a lost fight, a hero-boss punishment scene ('dad') and the middle of a multi-wave fight never come here. */
  const finishAfterKo = b => {
    if (koFinishTimer) return;
    if (g.battle === b && dlg.open) paint();
    const wait = g.battle === b && dlg.open ? foeKoResultWait(b, { foes:b.foes }) : 0;
    if (wait <= 1) { finish(); return; }
    koFinishTimer = setTimeout(() => { koFinishTimer = 0; finish(); }, wait);
  };
  const fxRect = async img => {
    const stage = dlg.querySelector('.combat-arena');
    if (!stage || !img) return null;
    const cam = hasBattleCamera();   // M1 camera: battleSpriteRect / rectOf already return stage-local, un-zoomed px
    const sr = stage.getBoundingClientRect(), k = sr.width / (stage.offsetWidth || sr.width) || 1;
    let r = null;
    try { r = await battleSpriteRect(img); } catch (e) { r = null; }
    if (!r || !(r.r > r.l)) { if (cam) return cameraRectOf(img); const e = img.getBoundingClientRect(); r = { l:e.left, t:e.top, r:e.right, b:e.bottom }; }
    return cam ? { l:r.l, t:r.t, r:r.r, b:r.b } : { l:(r.l - sr.left) / k, t:(r.t - sr.top) / k, r:(r.r - sr.left) / k, b:(r.b - sr.top) / k };
  };
  /** F6 (owner 15 Nov, atk missed): an enemy's effect used to stay aimed at the rect read when the move was scheduled - the ally's hurt-pose picture before
   *  the team was fitted (Yama's was 100+ px to the right of him).  This is the synchronous twin of fxRect: battle-fx.js calls it when the effect starts, from the
   *  DOM as it is then (null = not measurable now, keep the earlier rect). */
  const fxRectSync = img => {
    const stage = dlg.querySelector('.combat-arena'); if (!stage || !img || !img.isConnected) return null;
    const r = spriteRectSync(img); if (!r) return null;
    if (hasBattleCamera()) return { l:r.l, t:r.t, r:r.r, b:r.b };
    const sr = stage.getBoundingClientRect(), k = sr.width / (stage.offsetWidth || sr.width) || 1;
    return { l:(r.l - sr.left) / k, t:(r.t - sr.top) / k, r:(r.r - sr.left) / k, b:(r.b - sr.top) / k };
  };
  /** T3 / BT2: the back edge of this picture's floor in the frame fxRect / fxRectSync use (battle-scale.js sets it on the stage from the picture's row in battle-floor.js); null = unknown.
   *  Every run of a character (turn step, dash, enemy rush) keeps its feet at or below this line, so nobody climbs onto the fence behind the floor. */
  const battleFloorY = () => {
    const stage = dlg.querySelector('.combat-arena'), y = Number(stage?.dataset.floorY);
    if (!stage || stage.dataset.floorY == null || !Number.isFinite(y)) return null;
    return hasBattleCamera() ? stage.getBoundingClientRect().top + y : y;
  };
  // ---- FB8 FT1 / FT2: a runner stops where the drawn weapon / hand of its blow meets the painted body of the target (src/dash-contact.js) ----
  const stageBoxOf = el => {
    if (hasBattleCamera()) return cameraRectOf(el);
    const stage = dlg.querySelector('.combat-arena'), sr = stage.getBoundingClientRect(), k = sr.width / (stage.offsetWidth || sr.width) || 1, r = el.getBoundingClientRect();
    return { l:(r.left - sr.left) / k, t:(r.top - sr.top) / k, r:(r.right - sr.left) / k, b:(r.bottom - sr.top) / k };
  };
  /** the rows of a figure as it is drawn now: its pose canvas when one covers the standing picture, else that picture */
  const drawnProfile = root => {
    const img = root?.querySelector('img:not(.fx)'), cv = root?.querySelector(':scope > canvas.combat-pose-atlas');
    if (cv && img?.style.opacity === '0' && cv.style.display !== 'none') {
      const edges = canvasEdges(cv, root.dataset.poseKey && `${root.dataset.poseKey}|${root.dataset.poseMode}|${root.dataset.poseFrame}`), box = edges && stageBoxOf(cv);
      if (box) return placed(edges, box.l, box.t, (box.r - box.l) / edges.width, (box.b - box.t) / edges.height);
    }
    return img ? fitted(pictureEdges(img, getComputedStyle(img).transform.startsWith('matrix(-')), fxRectSync(img)) : null;
  };
  /** the rows of the runner's blow (contact cells of its sheet), standing where its picture `box` stands now; null = no sheet ready, use the picture */
  const blowProfile = (atlas, box, contactMs) => {
    const rec = atlas && poseRecord(loadPoseCatalog(), atlas.key, atlas.mode), anim = rec?.modes?.[atlas.mode], sheet = anim && poseSheet(rec);
    if (!sheet || !box) return null;
    const foot = { x:(box.l + box.r) / 2, y:box.b };
    return union(contactFrames(anim, contactMs).map(frame => {
      const face = atlas.face(rec, frame);
      return posed(cellEdges(sheet, rec, frame, face), rec, foot, box.b - box.t, rec.frameHeights?.[frame] || atlas.bodyHeight || rec.bodyHeight);
    }));
  };
  const allyBlowAtlas = actor => {
    if (!actor || actor.id === 'you' || actor.k === 'nira') return null;
    const summon = actor.summoned ? summonAttack(actor.summonKey) : null;
    const key = summon ? summon.sheet : actor.summoned ? null : allyPoseKey(actor, 'attack'), mode = summon ? summon.mode : 'attack';
    return key ? { key, mode, bodyHeight:ALLY_BODY_HEIGHT[key]?.[mode], face:() => summon ? summon.face : teamAtlasFace(key, mode) } : null;
  };
  /** FB8 VD1: the rows of each fighter's blow are read while the fight is being built, not in the middle of the first swing */
  const warmBlowRows = (atlas, mode = 'attack') => atlas && void warmAnimatedSprite(atlas.key, atlas.mode || mode)
    .then(ok => {
      if (!ok || g.battle !== B) return;
      const rec = poseRecord(loadPoseCatalog(), atlas.key, atlas.mode);
      const anim = rec?.modes?.[atlas.mode], sheet = anim && poseSheet(rec);
      if (!sheet) return;
      const ms = poseContactMs(poseDurations(atlas.key, atlas.mode)) || 260;
      return warmCellEdges(sheet, rec, contactFrames(anim,ms), atlas.face);
    });
  const foeBlowAtlas = pose => pose ? { key:pose.key, mode:pose.mode, bodyHeight:FOE_SIDE_CREW_BODY_HEIGHT[pose.key]?.[pose.mode], face:(rec, frame) => rec.face === -1 || rec.face === 1 ? rec.face : foeAtlasFace(pose.key, pose.mode, frame) } : null;
  /** the move along x that puts the runner's blow on the target, or null (keep the box rule). `box` = the runner's painted standing picture now. */
  const blowReach = ({ runner, box, atlas, contactMs, targetRoot, targetBox, dy }) => {
    if (!runner || !box || !targetRoot || !targetBox) return null;
    try {
      const dir = (targetBox.l + targetBox.r) >= (box.l + box.r) ? 1 : -1;
      const mine = blowProfile(atlas, box, contactMs) || fitted(pictureEdges(runner, getComputedStyle(runner).transform.startsWith('matrix(-')), box);
      const x = contactShift(mine, drawnProfile(targetRoot), { dir, dy });
      // never past the middle of the one being hit
      const limit = (targetBox.l + targetBox.r) / 2 - (box.l + box.r) / 2;
      return x == null ? null : dir > 0 ? Math.min(x, limit) : Math.max(x, limit);
    } catch (e) { return null; }
  };
  /** FB3-BT8a: an enemy's attack must carry it all the way to whoever it hits. The old CSS lunge moved the attacker a fixed 62% of its own width (~260 px at 1792,
   *  far short of the team); now the distance is measured from the real sprites (the same planDash the allies use) and handed to the keyframes. The state of the
   *  turn is already settled when this runs, so the target is simply whoever the blow landed on (nearest one for a group hit). */
  const aimFoeLungeOnce = () => {
    const b = g.battle, d = b?.dmg, fig = dlg.querySelector('.fig.foe.lunge');
    if (!b || !d || !fig) return true;   // nothing (left) to aim
    const runner = fig.querySelector('img:not(.fx)'), now = fxRectSync(runner);
    const hits = d.enemyHits?.length ? d.enemyHits : [{ id:'you' }];
    const found = hits.map(h => { const img = allyImg(keyOfActor(h.id)); return { img, rect:fxRectSync(img), key:keyOfActor(h.id) }; }).filter(f => f.rect);
    if (!now || !found.length) return false;
    // a figure rebuilt in the middle of its rush is already part of the way: measure from where it stands at rest
    const moved = new DOMMatrixReadOnly(getComputedStyle(fig).transform === 'none' ? undefined : getComputedStyle(fig).transform);
    const src = { l:now.l - moved.m41, r:now.r - moved.m41, t:now.t - moved.m42, b:now.b - moved.m42 };
    const mid = r => (r.l + r.r) / 2, from = mid(src);
    const hit = found.reduce((best, f) => Math.abs(mid(f.rect) - from) < Math.abs(mid(best.rect) - from) ? f : best), target = hit.rect;
    const delta = planDash(src, target, 6, null, battleFloorY()), pose = foeActionPose(fig.dataset.foeId);
    delta.x = blowReach({ runner, box:src, atlas:foeBlowAtlas(pose), contactMs:foeFxContact(pose) || 260, targetRoot:hit.img.closest('[data-crew-pick]'), targetBox:target, dy:delta.y }) ?? delta.x;
    limitBeastDash(delta, fig._giantLimits);
    fig.dataset.lungeAt = hit.key;   // who the rush is aimed at (read by the checks)
    fig.style.setProperty('--foe-lunge-x', `${Math.round(delta.x)}px`);
    fig.style.setProperty('--foe-lunge-y', `${Math.round(delta.y)}px`);
    return true;
  };
  /** The new keyframes start at once (they fall back to the old 62% until the numbers arrive); the measurement is retried for a few frames when a picture (the hurt pose) is not decoded yet. */
  // T3 BT4: every repaint (a hit number, a decoded hurt picture, an HP change) builds a NEW element, and a new element restarts the CSS rush from its first frame = the enemy snaps back
  // to its place and starts again ("stutter"). The turn's start is remembered, and each fresh element gets a negative animation-delay of the time already played, so it carries on.
  const foeLungeEpoch = { key:null, at:0 };   // { key, at } see foeLungeDelayMs
  const aimFoeLunge = (tries = 0) => {
    const fig = dlg.querySelector('.fig.foe.lunge');
    if (!fig) { foeLungeEpoch.key = null; return; }
    fig.style.setProperty('--foe-lunge-delay', `${foeLungeDelayMs(foeLungeEpoch, `${phaseAt}:${fig.dataset.foeId}`, Date.now())}ms`);
    fig.classList.add('foe-aim');
    if (!aimFoeLungeOnce() && tries < 12) requestAnimationFrame(() => aimFoeLunge(tries + 1));
  };
  const stopFxHandled = () => { fxHandled = false; dlg.querySelector('.combat-arena')?.classList.remove('fx-handled'); };
  /** BATTLE-FX: the struck figure is pushed back a little (away from the attacker) and settles. Web Animations on the independent `translate` property,
   *  composited on top of the idle breathing; skipped when camera effects are off / reduced motion (same gate as the screen shake). */
  const recoilStruck = (imgs, rank, afterMs) => {
    if (!camera.motion) return;
    const px = FOE_RANK_FX[rank]?.recoil ?? 0, dir = -1;   // our side stands on the left, the enemy on the right: pushed back = to the left
    for (const img of imgs) {
      const root = img?.closest('[data-crew-pick]'); if (!root?.animate) continue;
      try { root.animate([{ translate:'0 0' }, { translate:`${dir * px}px ${px * -.15}px`, offset:.28 }, { translate:'0 0' }],
        { duration:240 + px * 10, delay:Math.max(0, afterMs), easing:'cubic-bezier(.2,.9,.3,1)', composite:'add' }); } catch (e) { /* cosmetic only */ }
    }
  };
  /** T2: how many ms longer a fireball turn is than the old one (battle-fx-map FIRE_*): the camera cue, the effect and the turn timer all use this one number. 0 for every other move and when no card plays. */
  const fireTurnExtra = (k, recipe, cardMs) => (!COMBAT_SKILLS[k] && cardMs > 0) ? fireLeadExtra(recipe) : 0;
  const fireTurnExtraFor = (k, b, cardMs) => fireTurnExtra(k, recipeFor(k, { dmg:b?.dmg?.foe }), cardMs);
  /** T2: the caster eases back while the hand charges, steps forward as the ball leaves, then settles (WAAPI 'add': composes with the formation's own translate; skipped with reduced motion) */
  const castLean = (img, startIn) => {
    if (!camera.motion) return;
    const root = img?.closest('[data-crew-pick]'); if (!root?.animate) return;
    const ch = FIRE_CHARGE_MS, total = ch + 150 + 260;
    try { root.animate([{ translate:'0 0' }, { translate:'-5px 2px', offset:ch * .85 / total }, { translate:'9px 0', offset:(ch + 70) / total }, { translate:'9px 0', offset:(ch + 150) / total }, { translate:'0 0' }],
      { duration:total, delay:Math.max(0, startIn), easing:'ease-in-out', composite:'add' }); } catch (e) { /* cosmetic only */ }
  };
  /** one move's effect. phase 'you' = our action (k = command key), 'foe' = their turn. Never throws: on any trouble the old numbers come back. */
  /** SFX2: the combat drawings of a foe / a team member - battle-sound.js reads from them what he holds */
  const foeSheets = id => {
    const b = g.battle, f = b?.foes.find(x => x.id === id) || b?.foes[0];
    return f ? foeCombatKeys(storyFoeArt(f.sp), b.zone || g.zone, foeIsControlled(f)) : [];
  };
  const allySheet = actor => actor ? actor.summoned ? summonAttack(actor.summonKey)?.sheet : allyPoseKey(actor, 'attack') : null;
  /** SFX2: our blow on the run-up path (melee, trained strikes, the combined strike) */
  const dashBlow = ({ side, key, action, visualSkill, closing }) => {
    if (side === 'foe') return impactSound({ recipe:'foe_claw_s', sheet:foeSheets(key), ours:false });
    const actor = g.battleActors().find(a => keyOfActor(a.id) === key);
    if (closing) return impactSound({ move:visualSkill, sheet:allySheet(actor) });
    return impactSound({ move:visualSkill === 'teamJudgment' ? null : visualSkill, sheet:allySheet(actor),
      recipe:recipeFor(visualSkill === 'teamJudgment' ? visualSkill : action, { zone:actor?.homeZone || g.zone, sheet:allySheet(actor) }) });   // HIT1: each runner's blow sounds as it is drawn
  };
  /** SFX2: a blow from where we stand (casts, lamp helpers' moves). non-damaging actions keep their own cue */
  const castBlow = (k, helper) => {
    const b = g.battle;
    if (!(b?.dmg?.foe > 0 || b?.dmg?.foeHits?.some(h => h.damage > 0))) return null;
    const actor = helper || g.battleActors().find(a => a.id === (b.actorId || 'you'));
    return helper && k === 'helper:move' ? impactSound({ move:helper.summonKey, sheet:allySheet(helper) })
      : impactSound({ action:k, recipe:recipeFor(k, { dmg:b.dmg.foe, crit:b.dmg.crit, zone:g.guard?.homeZone || g.zone, sheet:allySheet(actor) }), sheet:allySheet(actor) });
  };
  /** SFX2: the enemy's blow on us, by the move it is using (else its claw / weapon) */
  const foeBlow = () => {
    const b = g.battle;
    if (!b?.dmg) return null;
    return impactSound({ move:b.skillNotice?.phase === 'use' ? b.skillNotice.skillId : null, sheet:foeSheets(b.dmg.counterFoeId), ours:false,
      recipe:b.ultimate ? b.ultimate.noCard ? 'foe_wail' : 'foe_ult' : 'foe_claw_s' });
  };
  const startMoveFx = async (phaseKind, k, extraDelay = 0, cutMs = 0, blow = null, firstHitBooked = false) => {
    let sounded = firstHitBooked;   // SFX2: `blow` is booked by the effect for its own hit moment; not drawn = it still plays
    // TF1: did the attacker run up to the foe? No dash (a fight without turns) or reduced motion = he strikes from where he stands, far from the foe
    const standing = dash?.side !== 'you' || !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const camHit = cueImpactAtMs;   // read before any await: the cue just started by startActionCue (null = no cue / camera parked)
    const impactIn = (fallbackKind, extra = 0) => camHit != null ? Math.max(0, (camHit - performance.now()) * (camera.timeScale || 1)) : cueImpactAt(fallbackKind, cutMs > 0 ? cutMs + extra : cutMs);   // extra: T2 fireball (see fireTurnExtra)
    try {
      const b = g.battle; if (!b || !dlg.querySelector('.combat-arena')) { stopFxHandled(); return; }
      const d = b.dmg || {}, plays = [];
      if (phaseKind === 'you') {
        const replay = b.weaponNote?.k === 'replay' ? b.weaponNote.n : 0;
        // HIT1: a plain blow is drawn after what its striker holds - the one who ran up, the member of the combined strike being replayed, else whose turn it is
        const striker = dash?.side === 'you' ? g.battleActors().find(a => keyOfActor(a.id) === dash.key)
          : k === 'teamJudgment' && b.helper ? b.helper : g.battleActors().find(a => a.id === (b.actorId || 'you'));
        const sheet = typeof allySheet === 'function' ? allySheet(striker) : null;   // HIT2: also tells the claw rake whose it is (jade for Ryujin)
        const recipe = recipeFor(k, { dmg:d.foe, crit:d.crit, replay, zone:g.guard?.homeZone || g.zone, sheet });
        if (!recipe) { stopFxHandled(); return; }
        if (recipe === 'heal') {
          if (COMBAT_SKILLS[k]) {
            const healKey = keyOfActor(fxNow?.recipient || 'you'), rect = await fxRect(allyImg(healKey));
            if (rect) playBattleFx({ recipe:'heal', src:rect, targets:[{rect,dmg:0,live:liveAlly(healKey)}], opts:{skill:k, lotus:k === 'lotusSanctuary'}, numbers:false });   // FX1: Boon's lotus skill = the TsubuNova lotus
          }
          return;
        }      // heals are drawn from showHeals (knows who gained what); fxHandled stays on so the old static heal image stays hidden
        const srcKey = dash?.side === 'you' ? dash.key : keyOfActor(b.actorId || 'you'), src = await fxRect(allyImg(srcKey));
        const self = ['rage', 'clock', 'mirror'].includes(recipe);
        const hits = self ? [] : (d.foeHits?.length ? d.foeHits : [{ id:d.foeId, damage:d.foe }]);
        const targets = self ? [{ rect:src, dmg:0, live:liveAlly(srcKey) }] : (await Promise.all(hits.map(async h => ({ rect:await fxRect(foeImg(h.id)), dmg:h.damage || 0, label:d.crit && recipe.startsWith('slash') ? t('battle.fx.crit') : '', live:liveFoe(h.id) })))).filter(x => x.rect);   // FXO1 / LT1: every target is re-read where it stands when the effect starts (the foe had moved a few px / ~60 px at 390 wide since the click)
        if (!src || !targets.length) { stopFxHandled(); return; }
        // timing from the attacker's own animation: Yama's sword frames, or the Codex pose atlas of the crew member (contact frame)
        const actor = g.battleActors().find(a => a.id === (b.actorId || 'you'));
        const contact = !actor || actor.id === 'you' ? (isYamaSwordAttack({ action:k }) ? swordContactMs(SWORD_FRAME_MS) : 0)
          : poseContactMs(poseDurations(allyPoseKey(actor,'attack')));
        const hitDelay = leadInMs(recipe, contact), fireExtra = fireTurnExtra(k, recipe, cutMs);
        const impactAt = COMBAT_SKILLS[k] ? null : impactIn(cueKindFor('you', k), fireExtra);
        // T2b: Yama's own fireball - the open-palm cast sheet is on screen (castFireReady): the charge sits on the palm of frame 2, the ball leaves the palm of frame 3
        const yamaId = b.actorId || 'you', cast = isYamaCastFire(fxNow) && !dash && yamaId === 'you' && castFireReady(battleHeroStyle(), g.weapons?.equipped) ? castFirePalmOf(battleHeroStyle()) : null;
        plays.push({ recipe, src, targets, side:'foe', opts:{ move:k, weapon:k === 'atk' ? g.weapons?.equipped : null, crit:d.crit, skill:COMBAT_SKILLS[k] ? k : null, sheet, standing, ...(cast ? { palm:cast } : {}) }, srcLive:liveAlly(cast ? 'you' : srcKey), ...(dash ? {numberDelay:0} : {}), delay:dash || COMBAT_SKILLS[k] ? 0 : extraDelay + hitDelay, impactAt });
        const castIn = camera.stageEl() && impactAt != null ? Math.max(0, impactAt / (camera.timeScale || 1) - RECIPE_META[recipe].hit) : extraDelay + hitDelay;   // ms from now to the start of the charge
        if (cast) castFireStart(Date.now() + castIn);   // the sheet starts with the charge: frames 0-2 = FIRE_CHARGE_MS, frame 3 = the release
        // T2: Yama leans into the cast while the hand charges (the picture itself is never touched - only where the whole figure stands, for a moment) - not when the drawn cast pose is used: its own step forward is in the frames
        else if (fireExtra && !dash) castLean(allyImg(keyOfActor(b.actorId || 'you')), castIn);
      } else {
        const delay = extraDelay;
        if (d.confuseSelf > 0 || (d.burnSelf > 0 && !(d.you > 0 || d.crew > 0))) {
          const list = d.confuseHits?.length ? d.confuseHits : [{ attackerId:d.counterFoeId, id:d.counterFoeId, damage:d.confuseSelf || d.burnSelf }];
          for (const h of list) {
            const src = await fxRect(foeImg(h.attackerId || h.id)), tg = await fxRect(foeImg(h.id));
            if (src && tg) plays.push({ recipe:d.confuseSelf > 0 ? selfHitRecipe(weaponSound(foeSheets(h.attackerId || h.id))) : 'burn', src, targets:[{ rect:tg, dmg:h.damage || 0, live:liveFoe(h.id) }], srcLive:liveFoe(h.attackerId || h.id), side:'foe', delay:delay + 110 });
          }
        } else {
          const hits = d.enemyHits?.length ? d.enemyHits : [{ id:'you', damage:d.you || d.crew || 0 }];
          const src = await fxRect(foeImg(d.counterFoeId));
          const targets = (await Promise.all(hits.map(async h => ({ rect:await fxRect(allyImg(keyOfActor(h.id))), dmg:h.damage || 0, live:() => fxRectSync(allyImg(keyOfActor(h.id))) })))).filter(x => x.rect);
          const fp = foeActionPose(d.counterFoeId), fc = foeFxContact(fp);   // the foe's own drawn pose (attack / heavy / group): its contact frame, if it has one
          const wail = fp?.mode === 'group' && !!b.ultimate?.noCard && !cutMs;   // FA2: the small foes' howl - a wave leaves the foe at the contact frame
          const rank = foeRank(b, d.counterFoeId, !!b.ultimate);   // BATTLE-FX: normal / lord / boss decides how heavy the hit looks
          if (src && targets.length) plays.push({ recipe:b.ultimate ? (wail ? 'foe_wail' : 'foe_ult') : foeTier(Math.max(...hits.map(h => h.damage || 0))), src, targets, srcLive:() => fxRectSync(foeImg(d.counterFoeId)), side:'you', opts:{ rank, zone:b.zone || g.zone }, ...(dash ? {numberDelay:-120} : {}), ...(foeHurt.soundAt ? {numberAtTime:foeHurt.soundAt} : {}), delay:dash ? 0 : delay + (b.ultimate ? (wail ? fc : 0) : Math.max(0, foeLungeContactMs(fc) - 170)), impactAt:impactIn('foe-attack') });   // BT4: never before the rush has arrived (was 60 ms when the foe has no drawn contact)
          if (src && targets.length) recoilStruck(hits.filter(h => h.damage > 0).map(h => allyImg(keyOfActor(h.id))), rank, (b.ultimate ? 0 : delay + Math.max(0, foeLungeContactMs(fc) - 170)) + (impactIn('foe-attack') || 170));
        }
      }
      if (!plays.length) { stopFxHandled(); return; }
      for (const p of plays) {
        if (firstHitBooked) p.firstHitBooked = true;
        if (blow) p.onImpact = ms => playBlow(blow, ms);
        if (playBattleFx(p) && blow) sounded = true;
      }
    } catch (e) { stopFxHandled(); }
    finally { if (blow && !sounded) playBlow(blow); }
  };
  /** healing: one soft ring around the team + flowers/petals per healed actor (the L2 CSS glow stays) */
  const playHealBattleFx = async (gains, delayMs, lotus = false) => {
    try {
      const targets = (await Promise.all(gains.map(async gn => ({ rect:await fxRect(allyImg(keyOfActor(gn.id))), dmg:0, live:() => fxRectSync(allyImg(keyOfActor(gn.id))) })))).filter(x => x.rect);   // live: FX1 - re-read where they stand when the effect starts (a lotus must sit on the healed one)
      if (!targets.length) return;
      const mpOnly = gains.every(gn => !(gn.hp > 0));
      const src = targets[0].rect;
      playBattleFx({ recipe:'heal', src, targets, side:'you', numbers:false, opts:{ mp:mpOnly, lotus }, delay:delayMs });
    } catch (e) { /* the L2 glow already shows */ }
  };
  let healFx = [], healTimers = [];
  const healRoot = key => key === 'you' ? dlg.querySelector('.fig.you')
    : dlg.querySelector(`.battle-squad [data-crew-pick="${key}"], .formation-member[data-crew-pick="${key}"]`);
  const applyHealFx = () => {
    const now = Date.now();
    healFx = healFx.filter(h => now < h.start + h.ms);
    for (const h of healFx) {
      const root = healRoot(h.key);
      if (!root) continue;
      root.querySelector(':scope > .heal-fx')?.remove();
      if (now >= h.start) root.insertAdjacentHTML('beforeend', healFxHtml(h, now - h.start, t('battle.mp')));
    }
  };
  const scheduleHealFx = () => {
    healTimers.forEach(clearTimeout); healTimers = [];
    for (const h of healFx) {
      healTimers.push(setTimeout(applyHealFx, Math.max(0, h.start - Date.now())));
      healTimers.push(setTimeout(() => {      // ครบเวลา — เก็บออก (กรณีไม่มีการวาดใหม่มาเก็บให้)
        healRoot(h.key)?.querySelector(':scope > .heal-fx')?.remove();
        healFx = healFx.filter(x => x !== h);
      }, Math.max(0, h.start + h.ms - Date.now())));
    }
  };
  /** after a command / enemy turn changed our side's vitals: show the effect on everyone who gained HP or MP */
  const showHeals = (before, delayMs = 120, lotus = false) => {   // lotus (FX1): the heal is Boon's own power (crew:boon) - the lotus blooms on whoever gained HP
    const keyOf = keyOfActor;
    const gains = vitalGains(before, vitalsOf(g));
    const healed=g.battle?.dmg;
    if(healed?.healAmount>0&&!gains.some(a=>a.id===healed.healActorId))gains.push({id:healed.healActorId,hp:healed.healAmount,mp:0});
    if (!gains.length) return;
    const start = Date.now() + delayMs;
    for (const gn of gains) healFx.push({ ...gn, key: keyOf(gn.id), start, ms: HEAL_GLOW_MS });
    scheduleHealFx();
    playHealBattleFx(gains, delayMs, lotus);   // M2: ring of light + sparkles on top of the L2 glow
  };
  // ---- M1: camera hooks (see src/battle-camera.js · docs/battle-camera-api.md) ----
  // The camera never changes game rules or timers: it only reacts to the same phase changes the fight already has.
  // Use the pose manifest for attack contact timing and to choose drawn KO poses.
  void whenPoseCatalogReady();
  const strikeOf = key => strikeTime(key ? poseDurations(key) : []);
  const impactLead = key => { const t = strikeOf(key); return t == null ? undefined : Math.max(150, t - (Date.now() - phaseAt)); };
  const actorKeyOf = a => !a ? 'you' : a.id === 'you' ? 'you' : crewBattleKey(a);
  const actorKeyById = id => actorKeyOf(g.battleActors().find(a => a.id === id) || { id });
  const livingFoeIds = () => (g.battle?.foes || []).filter(f => f.hp > 0).map(f => f.id);
  /** weight of the hit that just landed: 1 light · 2 heavy · 3 crit-sized (share of the target's max morale) */
  const hitPower = (b, floor = 1) => {
    const id = b.dmg?.foeId ?? b.selectedFoeId, f = b.foes?.find(x => x.id === id) || b.foes?.[0];
    const share = f?.maxHp ? (b.dmg?.foe || 0) / f.maxHp : 0;
    return Math.max(floor, share >= .3 ? 3 : share >= .15 ? 2 : 1);
  };
  /** start the action choreography for the phase that was just entered (called right after paint(), once per phase) */
  // FB5-BV2: a crew member's drawn cast (attack atlas) under a cutscene card used to play behind the card and was over before it faded (the owner saw the caster stand still while the
  // ball flew). It now starts as the card fades = the moment the effect's charge starts. { phaseAt, at } of the turn it belongs to.
  const crewCast = { phaseAt:0, at:0 };
  // FB5-BV4: Yama's / the team's hurt (pose, struck shake, hit-point bar, hurt sound + voice) used to start with the enemy's turn; the blow lands ~0.3 s later (rush arrival / drawn contact frame / card fade).
  // holdFoeHurt() keeps all of it back at the first paint of an enemy turn, releaseFoeHurt() lets it go at the blow's own impact time (the camera's impact = the same moment the number lands).
  const foeHurt = { phaseAt:0, at:0, youBefore:null, before:null, timer:0 };
  const FOE_HURT_HOLD_MS = 60000;
  const foeHurtLate = () => foeHurt.phaseAt === phaseAt && foeHurt.at > Date.now();
  const holdFoeHurt = (youBefore, before = null) => { clearTimeout(foeHurt.timer); foeHurt.phaseAt = phaseAt; foeHurt.at = Date.now() + FOE_HURT_HOLD_MS; foeHurt.youBefore = Number.isFinite(youBefore) ? youBefore : null; foeHurt.before = before; foeHurt.soundAt = 0; };
  /** PX3: the clash spark for every guarded hit of this blow, at the blow's own moment (once per hit: guard-spark.js) */
  const guardSparks = async delayMs => {
    const b = g.battle, d = b?.dmg, hits = guardedHits(d);
    if (!hits.length) return;
    const due = Date.now() + delayMs, foeId = d.counterFoeId;
    try {
      await dlg.querySelector('.combat-arena')?._battleSpriteFit;
      for (const h of hits) {
        const key = keyOfActor(h.id), rect = await fxRect(allyImg(key));
        if (g.battle !== b || !dlg.open) return;
        if (rect) playGuardSpark({ rect, from:fxRectSync(foeImg(foeId)), live:() => fxRectSync(allyImg(key)), delay:Math.max(0, due - Date.now()) });
      }
    } catch (e) { /* the blow plays without the spark */ }
  };
  /** PX3: which fallen foes on screen give up their soul (soul-rise.js).  Returns the souls still to launch; a body whose soul has already left is marked to fade at once, so a repaint
   *  never shows it again.  Reduced motion: none, the body lies as before. */
  const soulsFlown = new WeakMap();   // battle -> Map(foe id -> when its soul left · null = not yet)
  const soulRoot = (b, id) => dlg.querySelector(`.combat-arena .fig.foe[data-foe-id="${CSS.escape(String(id))}"]`) || (b.foes.length === 1 ? dlg.querySelector('.combat-arena .fig.foe') : null);
  const fadeSoulBody = (root, left) => {
    if (!root) return;
    root.classList.add('soul-out');
    root.style.setProperty('--soul-delay', Math.round(left + RISE.bodyAt - Date.now()) + 'ms');
  };
  const fadeSoulBodies = (b, view) => {
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return [];
    const dead = (view.foes || []).filter(f => f.hp <= 0 && soulRises(b, f));
    if (!dead.length) return [];
    const catalog = loadPoseCatalog();
    const plan = risePlan(dead.map(f => {
      const pick = catalog && resolveFoePose(catalog, foeCombatKeys(storyFoeArt(f.sp), b.zone || g.zone), ['ko']);
      return { id:f.id, since:koSince(b, 'foe:' + f.id), restMs:pick ? koRestMs(pick.rec) : KO.fallMs };
    }), Date.now());
    let flown = soulsFlown.get(b);
    if (!flown) soulsFlown.set(b, flown = new Map());
    const launch = [];
    for (const p of plan) {
      if (!flown.has(p.id)) {
        flown.set(p.id, p.launch ? null : 0);   // 0 = the scene opened on an old body: no soul, the body is already gone
        if (p.launch) launch.push({ id:p.id, due:Date.now() + p.wait, gap:p.gap });
      }
      if (flown.get(p.id) != null) fadeSoulBody(soulRoot(b, p.id), flown.get(p.id));
    }
    return launch;
  };
  /** PX3: the ghosts are cut while the fight is still quiet (5-9 ms a picture, one per idle slot), so nothing is built on the frame the foes fall.  Cached per picture: a repaint costs a lookup. */
  const warmGhosts = (b, view) => {
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const alive = (view.foes || []).filter(f => f.hp > 0 && soulRises(b, f));
    if (!alive.length) return;
    const idle = globalThis.requestIdleCallback || (fn => setTimeout(fn, 60));
    const next = i => { if (i < alive.length && g.battle === b && dlg.open) idle(() => { buildGhost(foeImg(alive[i].id)); next(i + 1); }, { timeout:600 }); };
    dlg.querySelector('.combat-arena')?._battleSpriteFit?.then(() => next(0)).catch(() => {});
  };
  /** PX3: the result button of a fight with several foes stands mid-screen, above the effects - a soul whose way up lies behind it climbs on until it is clear above (the button never moves,
   *  and every soul stays in its own column, so several still read apart on a narrow screen).  0 = nothing in the way. */
  const soulClimb = (img, rect) => {
    const fin = dlg.querySelector('.combat-arena [data-fin]')?.getBoundingClientRect(), box = img.getBoundingClientRect();
    if (!fin?.width || !box.height || fin.top >= box.bottom) return 0;
    const centre = (box.left + box.right) / 2, half = (rect.r - rect.l) / 2;
    return centre + half <= fin.left || centre - half >= fin.right ? 0 : box.bottom - fin.top + Math.round(rect.b - rect.t) * .45;
  };
  const sendSoulUp = async (b, soul) => {
    const gone = () => g.battle !== b || !dlg.open;
    try {
      await dlg.querySelector('.combat-arena')?._battleSpriteFit;
      const ghost = await buildGhost(foeImg(soul.id));
      await waitMs(Math.max(0, soul.due - Date.now()));
      // a card or a team-wide blow still on screen: the soul waits for it (the body lies there meanwhile)
      let held = false;
      for (let n = 0; n < 40 && !gone() && fxBlowRest() > 0; n++) { held = true; await waitMs(Math.min(120, fxBlowRest())); }
      if (held) await waitMs(soul.gap);
      if (gone()) return;
      const img = foeImg(soul.id), rect = await fxRect(img);
      if (gone()) return;
      const left = Date.now();
      soulsFlown.get(b).set(soul.id, left);
      fadeSoulBody(soulRoot(b, soul.id), left);
      if (rect) playSoulRise({ rect, ghost, flip:getComputedStyle(img).transform.startsWith('matrix(-'), climb:soulClimb(img, rect), ms:RISE.ms });
    } catch (e) { /* the body simply stays */ }
  };
  const releaseFoeHurt = (fallbackMs = 0) => {
    const b = g.battle, turn = phaseAt;
    if (!b || foeHurt.phaseAt !== turn) return;
    const at = cueImpactDate != null ? cueImpactDate : Date.now() + fallbackMs;
    foeHurt.at = Math.max(Date.now(), at);
    const blow = typeof foeBlow === 'function' ? foeBlow() : null; foeHurt.soundAt = foeHurt.at + (blow?.fx && !arenaMotion ? BLOW_PAINT_MS : 0); if (!blow?.fx) sfx('hurt', (foeHurt.at - Date.now()) / 1000);   // FB6 BA2: booked on the audio clock for the blow's own moment. SFX2: a recorded kind replaces the thud (below, or stageStrike for a drawn arena move) · FPS57: soundAt = when it is heard; the effect's number is drawn then
    if (typeof guardSparks === 'function') guardSparks(foeHurt.at - Date.now());   // PX3
    if (blow?.fx && !arenaMotion) playBlow(blow, foeHurt.at - Date.now() + BLOW_PAINT_MS);   // SFX2: the hurt and its number are painted by the timer below
    clearTimeout(foeHurt.timer);
    foeHurt.timer = setTimeout(() => {
      if (g.battle !== b || !dlg.open || phaseAt !== turn) return;
      foeHurt.at = 0;
      yamaHurtVoice();   // VO1: the voice belongs to the blow, not to the enemy raising its arm
      if (!patchHurt(dlg.querySelector('.combat-arena'), b)) paint();
    }, Math.max(0, foeHurt.at - Date.now()));
  };
  let cueImpactAtMs = null, cueImpactDate = null, cueCardMs = 0;   // M-merge: wall-clock time (performance.now) the running action cue's impact lands — M2's canvas effect starts so its own hit moment meets it · cueImpactDate = the same moment as Date.now() (FA2: drawn foe moves start from it)
  const cue = (kind, ctx) => {
    const d = g.battle?.dmg;
    if (moveName && (d?.foe > 0 || d?.you > 0 || d?.crew > 0)) ctx = {...ctx, flash:{alpha:.3}};
    const c = camera.cue(kind, ctx); cueImpactAtMs = performance.now() + (c.impactAt || 0) / (camera.timeScale || 1); cueImpactDate = Date.now() + (c.impactAt || 0) / (camera.timeScale || 1); return c;
  };
  const startActionCue = (cutMs = 0) => {
    const b = g.battle;
    cueImpactAtMs = null; cueImpactDate = null; cueCardMs = 0;
    if (!b || !camera.stageEl()) return;
    setMoveName(phase === 'you' ? fxNow?.action : null, phase === 'foe' ? b.ultimate : null, cutMs);
    if (phase === 'you') {
      const a = fxNow?.action || '', userKey = actorKeyById(b.actorId || 'you');
      if (fxNow?.key === 'defend') return;
      const hitIds = (b.dmg?.foeHits || []).filter(h => h.damage > 0).map(h => h.id);
      const foeIds = hitIds.length ? hitIds : [b.dmg?.foeId ?? b.selectedFoeId ?? livingFoeIds()[0]].filter(Boolean);
      const targets = foeIds.map(id => `foe:${id}`);
      const scope = foeIds.length > 1 ? 'all' : 'single';
      if (fxNow?.key === 'rage') cue('skill', { user:userKey, targets:userKey, action:a, power:1, scope:'single', cutMs });
      else if (fxNow?.key === 'health') cue('heal', { user:userKey, targets:actorKeyById(fxNow.recipient || 'you'), action:a });
      else if (a === 'atk' || a === 'strike') {
        const who = g.battleActors().find(x => x.id === (b.actorId || 'you')), atlas = who && allyPoseKey(who,'attack');
        cue('attack', { user:userKey, targets, action:a, power:hitPower(b), scope, impactAt:impactLead(atlas) });
      }
      else {
        const fireExtra = fireTurnExtraFor(a, b, cutMs);   // T2: a fireball's cue lands later (see fireLeadExtra); the card must not park the camera before it is done
        cue('skill', { user:userKey, targets, action:a, power:hitPower(b, 2), scope, cutMs:cutMs + fireExtra });
        if (fireExtra) castCueHoldUntil = performance.now() + (cutMs + fireExtra + 700) / (camera.timeScale || 1);
      }
    } else if (phase === 'foe') {
      if (b.dmg?.confuseSelf > 0) return;
      const attacker = b.dmg?.counterFoeId || g.currentBattleTurn()?.id || livingFoeIds()[0];
      const hit = [...(b.dmg?.you > 0 ? ['you'] : []), ...(b.dmg?.hitActors || (b.dmg?.hitActor ? [b.dmg.hitActor] : [])).map(a => actorKeyOf(a))];
      const targets = hit.length ? [...new Set(hit)] : ['you'];
      // FA2: the camera's impact comes from the drawn pose of THIS foe (the same record the arena plays); a howl lands when its wave arrives, a card move as the card fades
      const fp = foeActionPose(attacker), strike = foeStrike(fp), wail = fp?.mode === 'group' && !!b.ultimate?.noCard && !cutMs;
      // FA2b: a card move - the drawn move starts early enough that its wind-up frame appears as the card starts to fade (foeCardPoseStart), so the camera, the effect and the damage land at the
      // contact frame AFTER the card; the player sees wind-up -> blow -> recover on the open arena (the old rule landed it 200 ms before the card was gone)
      cueCardMs = ['group','heavy'].includes(fp?.mode) && cutMs > 0 ? cutMs : 0;
      const atkImpact = strike == null ? undefined : cueCardMs > 0 ? Math.max(150, foeCardPoseStart(fp.rec, fp.mode, ACTION_CUT_FADE_MS) + strike - (Date.now() - phaseAt))
        : Math.max(wail ? 150 : FOE_LUNGE_ARRIVE_MS, strike + (wail ? RECIPE_META.foe_wail.hit : 0) - (Date.now() - phaseAt));   // BT4: the impact is never earlier than the rush's arrival
      cue('foe-attack', { impactAt:atkImpact, impactMax:cueCardMs > 0 ? 2000 : undefined, user:`foe:${attacker}`, targets, action:'foe', hitStop:FOE_RANK_FX[foeRank(b, attacker, !!b.ultimate)].hitStop, shakeBoost:FOE_RANK_FX[foeRank(b, attacker, !!b.ultimate)].shake * 2, power:b.ultimate ? 3 : (b.dmg?.you || b.dmg?.crew || 0) >= (b.youMax || 100) * .2 ? 2 : 1, scope:targets.length > 1 ? 'all' : 'single', cutMs });
    }
  };
  /** after every paint: park the camera for the state the fight is in (action cues are started by executeCommand / enemy turn) */
  const cameraSync = (b, parked, activeKey) => {
    if (!camera.stageEl()) return;
    if (parked) { if (camera.currentCue !== 'idle') camera.cue('idle'); return; }
    if (phase) return;
    if (activeKey) { if (camera.currentCue !== `select:${JSON.stringify(activeKey)}`) camera.cue('select', { user:activeKey }); }
    else if (camera.currentCue !== 'idle') camera.cue('idle');
  };
  let prepHidden = false;   // ชุด 30B — ผู้เล่นพับหน้าต่างเตรียมศึกเพื่อดูฉากต่อสู้ (เปิดกลับได้ก่อนกดเข้าสู้)

  const placeCaster = () => {
    const cast = skillView?.cast;
    if (!cast || dash) return;
    const root = allyImg(cast.key)?.closest('[data-crew-pick]');
    if (!root) return;
    root.style.setProperty('translate', cast.x+'px '+cast.y+'px', 'important');
    root.style.setProperty('z-index','41','important');
    root.classList.add('battle-dashing','skill-casting');
  };
  const walkToCentre = async (key, actor) => {
    const stage = dlg.querySelector('.combat-arena');
    await stage?._battleSpriteFit;
    if (!stage?.isConnected || !skillView) return;
    // Taking over translate cancels turn-enter. Measure the settled slot for
    // both endpoints, keeping the unfinished step only as the walk's origin.
    const image = allyImg(key), previous = fxRectSync(image);
    const cast = skillView.cast = { key, x:0, y:0 };
    placeCaster();
    // Combat has already resolved. A lethal target is still standing in the replay.
    const [body, foes] = await Promise.all([
      fxRect(image),
      Promise.all(skillView.foes.filter(f => f.hp > 0).map(async f => {
        const image = foeImg(f.id);
        const falls = g.battle?.foes.find(o => o.id === f.id)?.hp === 0;
        return { rect:await fxRect(image), targetSrc:image?.getAttribute('src'), falls };
      }))
    ]);
    if (!body || !stage.isConnected || skillView?.cast !== cast) return;
    const fromX = previous ? previous.l - body.l : 0;
    const fromY = previous ? previous.b - body.b : 0;
    const zone = actor.homeZone === 'global' ? g.zone : actor.homeZone || g.zone;
    const dx = planCastX(body, stage.clientWidth*.5, foes, { kind:actor.k, zone });
    const dy = stage.clientHeight*.64-body.b;
    cast.x = fromX; cast.y = fromY;
    placeCaster();
    const start = performance.now();
    await new Promise(resolve=>{
      const step = now => {
        if (!stage.isConnected || skillView?.cast !== cast) return resolve();
        const u = Math.max(0,Math.min(1,(now-start)/480)), p = u*u*(3-2*u);
        cast.x = fromX*(1-p) + dx*p;
        cast.y = fromY*(1-p) + dy*p - Math.abs(Math.sin(4*Math.PI*u))*(body.b-body.t)*.065;
        placeCaster();
        if (u<1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
  };

  // Use the fitted, opaque sprite bounds, including the attacker's current step.
  const stageStrike = async (move, image, hits, {enemy=false, allies=enemy, contact, support=false, blow=null}={}) => {
    const special = arenaMoves[move] || (move==='teamJudgment' ? 'judgment' : move);
    contact ??= contactMs[special] ?? 390;
    const stage = dlg.querySelector('.combat-arena');
    await stage?._battleSpriteFit;
    const src = await fxRect(image);
    const targets = (await Promise.all(hits.map(async h=>({
      rect:await fxRect(allies ? allyImg(keyOfActor(h.id)) : foeImg(h.id)), dmg:h.damage,
      live:allies ? liveAlly(keyOfActor(h.id)) : liveFoe(h.id)   // LT1
    })))).filter(t=>t.rect);
    if (!stage?.isConnected || !src || !targets.length) { if (blow) playBlow(blow); return 0; }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (enemy && !support && !reduced) {
      if (special==='charge' || special==='punch') {
        const root = image.closest('.fig.foe'), t = targets[0].rect;
        // The horn / fist is left of the feet in frame 3 of each heavy sheet.
        const x = (t.l+t.r-src.l-src.r)/2 + (src.b-src.t)*(special==='charge' ? .46 : .43);
        const y = t.b-src.b, duration = contact+510;
        const atTarget = x+'px '+y+'px';
        root.animate([{translate:'0 0'}, {translate:'0 0',offset:.1,easing:'ease-in'},
          {translate:atTarget,offset:contact/duration},{translate:atTarget,offset:(contact+160)/duration,easing:'ease-out'},
          {translate:'0 0'}], {duration});
      }
      recoilStruck(hits.filter(h=>h.damage>0).map(h=>allyImg(keyOfActor(h.id))), 'boss', contact);
    }
    const spec = {special,move,contact,src,srcLive:liveImg(image),targets,support,side:enemy?'you':'foe'};   // LT1: srcLive = where the attacker stands when the effect starts
    if (hasSummonMotion(move) && move !== 'wukong' && !reduced) {
      // camera.rectOf removes zoom but keeps the arena's viewport origin: battle-fx.js gives it back for every effect (FXO1), the replacement sprite included.
      const visibility = image.style.visibility;
      spec.onPose = active => { image.style.visibility = active ? 'hidden' : visibility; };
    }
    if (blow) spec.onImpact = ms => playBlow(blow, ms);
    const duration = playBattleFx(spec);
    if (blow && !duration) playBlow(blow);
    return duration;
  };
  const dashRoot = () => dash && (dash.side === 'you'
    ? allyImg(dash.key)?.closest('[data-crew-pick]') : foeImg(dash.key)?.closest('.fig.foe'));
  const applyDashPosition = (stage = null) => {
    if (!dash) { placeCaster(); return; }
    // paint replaces the actor elements, and a refit can resize the arena. Read layout only at those boundaries.
    if (stage || !dash.view) {
      stage ??= dlg.querySelector('.combat-arena');
      if (!stage?.isConnected) return;
      const root = dashRoot();
      if (!root) { dash.view = null; return; }
      const height = stage.offsetHeight || 1;
      const depth = foot => String(5 + Math.round(20 * foot / height));
      const standing = [];
      for (const item of dash.depths) {
        const el = item.side === 'you' ? allyImg(item.key)?.closest('[data-crew-pick]') : foeImg(item.key)?.closest('.fig.foe');
        if (el && el !== root) standing.push({ el, z:depth(item.foot) });
      }
      dash.view = { root, depth, standing };
      root.classList.add('battle-dashing');
    }
    const view = dash.view, { root } = view;
    const phase = dash.returning ? 'return' : dash.hit ? 'hit' : dash.posed ? 'attack' : 'outbound';
    if (root.dataset.dashPhase !== phase) root.dataset.dashPhase = phase;
    const { x, y } = dash.position;
    if (x !== view.x || y !== view.y) {
      root.style.setProperty('translate', `${x}px ${y}px`, 'important');
      view.x = x; view.y = y;
    }
    // Camera cues and formation fitting can also set inline depth. Read inline styles without forcing layout.
    for (const { el, z } of view.standing) {
      if (el.style.zIndex !== z) el.style.setProperty('z-index', z, 'important');
    }
    // FX2: a burning runner goes above the weather layer (z 30) and the camera dim (31), or drifting cloud shadows stain his fire
    const z = dash.aflame ? '33' : view.depth(dash.source.b + y);
    if (root.style.zIndex !== z) root.style.setProperty('z-index', z, 'important');
  };
  // Combat atlases, Nira and the sword all hide their standing image.
  // Recheck the two painted edges after a cell change in camera-neutral pixels.
  const alignCombo = (runner, target) => {
    const edge = (root, aimY) => {
      const canvas = root.querySelector(':scope > canvas');
      const frame = root.dataset.poseFrame ?? canvas?.dataset.drawing ?? canvas?.dataset.frame;
      if (canvas && frame != null) {
        const visible = comboEdge(canvas, frame, camera.rectOf(canvas), aimY);
        if (visible) return visible;
      }
      const image = root.querySelector('img:not(.fx)'), box = fxRectSync(image);
      if (!box) return null;
      return comboEdge(image, image.src, box, aimY) ??
        {x:aimY == null ? box.r : box.l, y:aimY ?? (box.t + box.b) / 2};
    };
    return () => {
      if (!dash?.posed || dash.returning || !target || !runner) return;
      const tip = edge(runner), near = tip && edge(target, tip.y);
      if (!near) return;
      // After contact only back away from a wider recoil or fall.
      const contact = dash.hit && Date.now() - phaseAt <= 80;
      const dx = near.x - 3 - tip.x, dy = contact ? near.y - tip.y : 0;
      if ((!contact && dx >= 0) || (Math.abs(dx) < .25 && Math.abs(dy) < .25)) return;
      const {delta} = dash.stop;
      delta.x += dx;
      delta.y = Math.max(delta.y + dy, dash.stop.minY ?? -Infinity);   // T3: feet never above the floor line
      dash.position = {x:delta.x, y:delta.y};
      applyDashPosition();
    };
  };
  const runDash = async ({ charge = false, side = 'you', key, targetImage, contact, pose, travel, onHit, onFinish, action, cardAction = action, crew, displayOnly = false, visualSkill = null, origin = null, closingHit = null, skillHit = null }) => {
    const b = g.battle, stage = dlg.querySelector('.combat-arena');
    if (!b || !stage) return;
    const blow = typeof dashBlow === 'function' ? dashBlow({ side, key, action, visualSkill, closing:!!closingHit }) : null;   // SFX2: read before the command is paid
    phase = side; phaseAt = Date.now(); commandMenuOpen = false;
    setMoveName(side === 'you' ? action : null, side === 'foe' ? b.ultimate : null);
    // Lock synchronously before the asynchronous opaque-bound measurement.
    b.commandBusy = true;
    dash = { side, key, source:{ b:0 }, depths:[], position:origin || { x:0, y:0 }, posed:false, hit:false };
    const bounded = (promise, fallback) => new Promise(resolve => {
      const timer = setTimeout(() => resolve(fallback()), 1500);
      Promise.resolve(promise).then(value => { clearTimeout(timer); resolve(value); }, () => { clearTimeout(timer); resolve(fallback()); });
    });
    await bounded(stage._battleSpriteFit, () => false);
    const initialRoot = dashRoot();
    await bounded(Promise.all((initialRoot?.getAnimations({subtree:true}) || [])
      .filter(a => Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a => a.finished.catch(() => {}))), () => []);
    const tgtFoeId = targetImage?.closest?.('.fig.foe')?.dataset.foeId, tgtAllyKey = targetImage?.closest?.('[data-crew-pick]')?.dataset.crewPick;
    const measureDash = image => image ? bounded(fxRect(image), () => cameraRectOf(image)) : Promise.resolve(null);
    const source = await measureDash(side === 'you' ? allyImg(key) : foeImg(key));
    const target = await measureDash(targetImage);
    if (g.battle !== b || !dlg.open) { b.commandBusy = false; dash = null; phase = null; return; }
    const reduced = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const actor = side === 'you' ? g.battleActors().find(a => keyOfActor(a.id) === key) : null;
    const chargeKey = charge && !reduced && actor ? allyPoseKey(actor,'charge') : null;
    const ready = chargeKey && await bounded(warmAnimatedSprite(chargeKey,'charge'), () => false);
    if (g.battle !== b || !dlg.open) { b.commandBusy = false; dash = null; phase = null; return; }
    const ally = side === 'you' ? { charge:!!ready, kind:actor?.k, summonKey:actor?.summonKey, zone:actor?.k === 'nira' ? g.zone : actor?.homeZone || g.zone,
      swordStyle:key === 'you' && action === 'atk' ? battleHeroStyle() : null, weapon:g.weapons?.equipped,
      combo:visualSkill === 'teamJudgment', targetSrc:targetImage?.getAttribute?.('src'), falls:displayOnly && b.foes.find(f => f.id === tgtFoeId)?.hp === 0 } : null;
    const delta = source && target && !reduced ? planDash(source, target, 8, ally, battleFloorY()) : { x:0, y:0 };
    const depths = (await Promise.all([
      ...g.battleActors().map(a => ({ side:'you', key:keyOfActor(a.id), image:allyImg(keyOfActor(a.id)) })),
      ...b.foes.map(f => ({ side:'foe', key:f.id, image:foeImg(f.id) }))
    ].map(async item => { const rect = await measureDash(item.image); return rect ? { ...item, image:undefined, foot:rect.b } : null; }))).filter(Boolean);
    dash = { side, key, depths, actor, chargeKey:ready ? chargeKey : null, chargeMs:0, source:source || { b:0 }, position:origin || { x:0, y:0 }, posed:false, hit:false };
    // FX2: the struck enemy's hurt and fallen sheets are fetched now, so patchContact can show them at the blow itself
    const tgtRoot = side === 'you' && tgtFoeId != null ? foeImg(tgtFoeId)?.closest('.fig.foe') : null;
    if (tgtRoot) for (const mode of ['hurt', 'ko']) {
      const pick = resolveFoePose(loadPoseCatalog(), foeCombatKeys(foeStandingOf(tgtRoot), b.zone || g.zone, foeIsControlled(b.foes.find(f => f.id === tgtFoeId))), [mode]);
      if (pick) void warmAnimatedSprite(pick.key, mode).catch(() => {});
    }
    fxNow = null; fxHandled = true; if (!displayOnly) { b.dmg = {}; b.mid = null; b.helper = null; }
    // The active actor is already fitted and on turn. Keep this formation
    // for a plain attack until contact. Combos and charges need fresh poses.
    const primary = action === 'atk' || action === 'strike' || (crew && action === 'crew:' + crew);
    const reuse = primary && side === 'you' && !displayOnly && !charge && !origin &&
      !visualSkill && !closingHit && !skillHit && stage.isConnected && stage._beginAttack?.(key);
    if (reuse) applyDashPosition(stage);
    else paint();
    // Guard also takes the melee path: show his own cutscene before launching, then pay/hit only at contact.
    const showMeleeCard = !displayOnly && side === 'you' && (action.startsWith('crew:') || ['guard', 'flameCharge'].includes(action));
    if (showMeleeCard) await battleCutscenes.wait(cutsceneSource(cardAction));
    if (g.battle !== b || !dlg.open) { b.commandBusy = false; dash = null; phase = null; return; }
    const leadIn = showMeleeCard && playActionCutscene(cardAction) ? ACTION_CUT_MS : 0;
    const cardAt = performance.now();   // FPS57: the clock of the move counts from here (below)
    // B1-BT2b/BT2a (owner 3 Dec: "everyone runs a little past the foe", "Yama vanishes for a while"): the distance above was measured BEFORE the paint() that
    // gives the runner `.turn-forward` (a teammate who is not the actor on turn steps forward by --turn-step-x the moment it runs - Yama does it in his own combo slot), so each
    // runner overshot by exactly that step and came to rest INSIDE the foe's picture, drawn under it (that was the "vanishing"). Measure again now that the layout has settled,
    // from the edge of the foe that faces the runner, so the stop is the visible edge to visible edge gap for every size of foe.
    let delta2 = delta, restLeft = null;
    if (!reduced) {
      await bounded(dlg.querySelector('.combat-arena')?._battleSpriteFit, () => false);
      await bounded(Promise.all((dashRoot()?.getAnimations({subtree:true}) || []).filter(a => Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a => a.finished.catch(() => {}))), () => []);
      if (g.battle !== b || !dlg.open) { b.commandBusy = false; dash = null; phase = null; return; }
      // the picture the runner is aiming at is a new element after paint(): look it up again by its id
      const aim = tgtFoeId ? foeImg(tgtFoeId) : tgtAllyKey ? allyImg(tgtAllyKey) : targetImage;
      const src2 = await measureDash(side === 'you' ? allyImg(key) : foeImg(key)), tgt2 = await measureDash(aim);
      if (src2 && tgt2) {
        const gap = 8;
        delta2 = planDash(src2, tgt2, gap, ally, battleFloorY());
        dash.source = src2;
        // FB8 FT1 / FT2: the combined strike keeps its own edge tracking, the fire charge runs through, a lethal skill keeps clear of the fall
        if (!ally?.combo && !ally?.charge && !ally?.falls) {
          const runner = side === 'you' ? allyImg(key) : foeImg(key);
          const atlas = typeof blowReach !== 'function' ? null : side === 'you' ? allyBlowAtlas(actor) : foeBlowAtlas(foeActionPose(key));
          // Yama and Nira are drawn by their own players: their swing's length is already in ALLY_REACH (battle-dash.js)
          const reach = typeof blowReach !== 'function' || side === 'you' && !atlas ? null : blowReach({ runner, box:src2, atlas, contactMs:contact ?? 260,
            targetRoot:aim?.closest(side === 'you' ? '.fig.foe' : '[data-crew-pick]'), targetBox:tgt2, dy:delta2.y });
          limitBeastDash(delta2, runner?.closest('.fig.foe')?._giantLimits, reach, !!aim?.closest('.giant-beast'));
          if (reach != null) restLeft = src2.l - (origin?.x || 0);
        }
      }
    }
    // Both measurements include the walk to centre. Return an absolute formation translation.
    if (origin && !reduced) { delta2.x += origin.x; delta2.y += origin.y; }
    // T3: the lowest the translation may go (feet on the floor line) - alignCombo moves delta.y later and must respect it too
    const floorNow = battleFloorY();
    const minY = floorNow == null || !dash.source?.b ? -Infinity : floorNow - dash.source.b + (origin?.y || 0);
    if (ally && !reduced && tgtFoeId) dash.stop = { ally, tgtFoeId, delta:delta2, minY, restLeft };
    const timing = charge ? chargeTiming(leadIn, reduced, displayOnly ? pose : undefined)
      : dashTiming({ contact, pose, reduced, leadIn, travel });
    // Use the same dash clock for the approach and the already resolved blow.
    if (skillHit && target && source) {
      playBattleFx({special:visualSkill, move:visualSkill, contact:timing.hit, src:source,
        targets:[{rect:target, dmg:skillHit.dealt, ...(tgtFoeId ? { live:liveFoe(tgtFoeId) } : {})}], side:'foe'});   // LT1
    } else skillHit = null;
    const frames = closingHit && !reduced && finishScenes.length
      ? await Promise.all(finishScenes.map(src => battleCutscenes.wait(src))) : null;
    if (frames && (!dash || g.battle !== b || !dlg.open)) return;
    const finishCut = frames?.every(Boolean) ? judgmentFinish(dlg, timing, frames) : null;
    if (finishCut) dash.finishCut = finishCut;
    const DASH_FRAME_MAX_MS = 400;
    // FPS57: the card has been on screen while the fighters were measured under it - that time is part of its lead-in, not added after it
    let clockAt = performance.now(), elapsed = Math.min(leadIn, clockAt - cardAt);
    // FX2: the fire round Yama, driven by the dash's own clock (pause and slow frames hold it too)
    let flame = null, flameFrom = null;
    const flameAngle = Math.atan2(delta2.y - (origin?.y || 0), delta2.x - (origin?.x || 0));
    const burnFlame = () => {
      if (!charge || reduced || !dash || elapsed < leadIn) return;
      const fade = dash.hit ? (elapsed - timing.hit) / FLAME_OUT_MS : 0;
      if (fade >= 1) { flame?.remove(); if (dash.aflame) { dash.aflame = false; applyDashPosition(); } return; }
      if (!flame) {
        const spot = !dash.hit && chargeSpot(), world = chargeWorld();
        if (!spot || !world) return;
        flameFrom = origin || { x:0, y:0 };
        flame = createChargeFlame(world, { x:spot.x + flameFrom.x, y:spot.y + flameFrom.y, h:spot.h, angle:flameAngle });
        dash.aflame = true; applyDashPosition();
      }
      if (!flame.connected()) attachChargeFx(chargeWorld());
      flame.draw(elapsed - leadIn, { dx:dash.position.x - flameFrom.x, dy:dash.position.y - flameFrom.y, fade,
        run:(elapsed - timing.launch) / Math.max(1, timing.arrive - timing.launch), depth:+dashRoot()?.style.zIndex || 10 });
    };
    // FB6 BA2: the blow's sound is booked a little before contact (a fight with the story's finale card keeps the old way: that card holds the clock)
    let blowBooked = false;
    const blowKey = side === 'you' ? action : 'foe';
    // A heavy repaint can delay the visible sword. Start its sound only once
    // the contact pose has been painted, even after a pause or a slow frame.
    const swordHit=side==='you' && action==='atk' && !crew && !reduced;
    const blowLead = swordHit || finishCut || typeof bookBlowSound !== 'function' ? 0 : Math.max(blowLeadMs(blowKey), blow?.fx ? battleSoundLead(blow.fx) * 1000 + 40 : 0);   // SFX2: room for the whoosh before the hit
    let finishing = false;
    const calls = {
      onPosition:position => { dash.position = position; applyDashPosition(); },
      onPose:() => {
        dash.posed = true; phaseAt = Date.now(); dash.poseAt = phaseAt;
        if (side === 'foe' && !displayOnly) foeSfx('attack', key);   // SF2: the monster starts its strike
        if (crew === 'nira') b.helper = { k:'nira', pose:'attack' };
        fxNow = side === 'you' ? { key:'atk', action, side:'foe', crew } : { key:'foe', side:'you' };
        // A normal slash begins on the very same runner. Only contact changes
        // HP, knockouts and the other poses. Leave the camera and actors in place.
        const idle = swordHit && !displayOnly && !charge && dashRoot()?.querySelector('.yama-sword-idle');
        // FX2: the fire charge hits in this same tick (contact 0): onHit below shows the blow, a repaint here was a second whole arena for nothing
        if (timing.hit === timing.arrive) { /* nothing to repaint */ }
        else if (idle && swordImage(battleHeroStyle(), g.weapons?.equipped)?.naturalWidth) {
          const arena = idle.closest('.combat-arena');
          idle.remove();
          mountBattleSword(arena, battleHeroStyle(), dash.poseAt, g.weapons?.equipped, 1, camera.rectOf);
        } else if (reuse && actor && actor.id!=='you' && allyPoseKey(actor,'attack')) {
          const atlas=allyPoseKey(actor,'attack');
          if (!stage._playPose?.(allyImg(key),{key:atlas,mode:'attack',startedAt:dash.poseAt,
              face:teamAtlasFace(atlas,'attack'),bodyHeights:ALLY_BODY_HEIGHT[atlas],memo:(dash.poseMemo ||= {})})) paint();
        } else paint();
        if (closingHit) void stageStrike('teamJudgment',allyImg(key),[{id:closingHit.foeId,damage:closingHit.dealt}]);
      },
      onHit:() => {
        dash.hit = true; phaseAt = Date.now(); if (!displayOnly) b.commandBusy = false;
        const spot = charge ? chargeSpot(tgtFoeId) : null;   // FX2: measured on the finished picture, before anything changes
        if (!onHit()) { clearMoveName(); dash = null; phase = null; fxNow = null; commandMenuOpen = true; paint(); return false; }
        // Asia's deva interlude removes the battle at contact; close this UI before returning to the story.
        if (g.battle !== b) { b.commandBusy = false; dash = null; phase = null; fxNow = null; finish(); return false; }
        // A normal blow only learns the outcome at contact. Let the post-hit
        // fit back the runner clear of the wider SD fall during recovery.
        if (ally && !displayOnly && ['boss-tester-west','zone-boss-asia','char-lupin'].includes(spriteKey(ally.targetSrc)))
          ally.falls = b.foes.some(f => String(f.id) === tgtFoeId && f.hp <= 0);
        if (swordHit && !blowBooked && blow) {
          blowBooked=true;
          const contactAt=performance.now();
          const soundAtContact=()=>{
            if(!dlg.open||g.battle!==b)return;
            const blade=dlg.querySelector('.yama-sword-animation');
            if(blade && !(Number(blade.dataset.frame)>=4) && performance.now()-contactAt<180){
              requestAnimationFrame(soundAtContact);return;
            }
            playBlow(blow,BLOW_PAINT_MS);
          };
          requestAnimationFrame(soundAtContact);
        }
        if (!blowBooked && blow) { playBlow(blow, 50); blowBooked = true; }   // not booked ahead (finale card): the repaint below comes first
        if (!blowBooked) powerSound(side === 'you' ? action : 'foe');
        if (side === 'foe') yamaHurtVoice();   // VO1
        else if (!displayOnly && b.dmg?.foe > 0) foeSfx('hurt', b.dmg.foeId ?? b.dmg.foeHits?.[0]?.id ?? tgtFoeId);   // SF2: the blow lands on the monster (same instant as the number)
        const arenaNow = dlg.querySelector('.combat-arena');
        if (!(side === 'you' ? (!displayOnly || charge) && arenaNow?.isConnected && patchContact(arenaNow,b)
            : !displayOnly && patchHurt(arenaNow,b))) paint();
        if (side === 'foe' && !displayOnly && typeof guardSparks === 'function') guardSparks(0);   // PX3: the single-fighter strike lands here (after the paint: the figures measured are the ones on screen)
        if (spot?.burst && chargeWorld()) {   // FX2: the explosion behind the foe, the shake and a short flash
          createChargeBurst(chargeWorld(), { ...spot.burst, still:reduced });
          if (reduced) {   // no dash: one still picture of the fire round him too
            const fire = createChargeFlame(chargeWorld(), { x:spot.x, y:spot.y, h:spot.h, still:true });
            fire.draw(0, { run:.2, depth:+dashRoot()?.style.zIndex || 10 });
            setTimeout(fire.remove, BURST_STILL_MS);
          }
          if (camera.motion) { camera.shake(3, 3); camera.flash({ color:'#ffe9b0', alpha:.28, ms:140 }); }
        }
        // Use the actual contact instant; the recipe's own delay must not add a second hit delay.
        cueImpactAtMs = performance.now();
        if (!closingHit && !skillHit) {
          if (!charge && moveName && b.dmg?.foe > 0) camera.flash({alpha:.3});
          if (visualSkill && camera.motion) { camera.shake(2); camera.flash({alpha:.19}); }
          const followThrough = side === 'you' && (action === 'crew:dam' || (action === 'atk' && b.weaponNote?.k === 'replay'));
          startMoveFx(side, visualSkill || action, 0, 0, followThrough ? blow : null, true);
        }
      },
      onReturn:() => { if (dash) { dash.returning = true; applyDashPosition(); } },
      onFinish:() => {
        finishing = true;
        flame?.remove();
        holdNextPaint = true;   // FX2: the repaint below swaps over only when the new arena is ready
        dash = null; phase = displayOnly ? 'you' : null; fxNow = null;
        clearMoveName(); onFinish(); if (displayOnly) return; g.finishBattleCommand(); commandMenuOpen = true;
        // Preserve the original boss-finale flow after the attacker has returned home.
        if (b.storyFinale) { sfx('win'); finishAfterKo(b); return; }
        if (g.battle) { finishWaveAfterDash(); paint(); if (b.over) sfx(b.over === 'win' ? 'win' : 'lose'); }
      }
    };
    const advance = createDashSequence({ timing, delta:delta2, origin, ...calls });
    const runner = dash;
    // FPS57: something in a frame of the move threw - end the move and give the turn back instead of leaving it locked
    const broken = error => {
      const report = e => globalThis.reportError ? globalThis.reportError(e) : console.error(e);
      report(error);
      finishCut?.remove(); flame?.remove();
      recoverBrokenMove({ struck:runner.hit, finishing, report, hit:calls.onHit, finish:calls.onFinish, release:() => {
        if (g.battle !== b) return;
        b.commandBusy = false;
        if (dash === runner) { dash = null; phase = displayOnly ? 'you' : null; fxNow = null; clearMoveName(); }
        if (displayOnly) return;
        if (b.turnAction) g.finishBattleCommand();
        commandMenuOpen = true; paint();
      } });
    };
    // FX2: a move with no action card in front of it (the story finale, an enemy's turn) must not play underneath the held arena
    // (battle-hold.js): its clock starts when the new arena is the one on screen.
    const veilUntil = performance.now() + 700;
    const veiled = () => !leadIn && !elapsed && performance.now() < veilUntil &&
      !!dlg.querySelector(':scope > .repaint-hold')?.classList?.contains('repaint-hold');
    const tick = () => {
      if (!dash || dash !== runner || g.battle !== b || !dlg.open) { finishCut?.remove(); flame?.remove(); return; }
      const now = performance.now();
      // A suspended tab must not dispatch pose, impact and the result together (the fire rocket, the finishing blow).  FPS57: 80 ms a frame made
      // a slow computer play them in slow motion - with frames of 200-300 ms the charge took several times as long.  A slow frame now counts in
      // full (the picture skips), and only a stop of over DASH_FRAME_MAX_MS is cut short.
      if (!veiled() && !userPaused && !pauseDlg.open) elapsed += closingHit || charge ? Math.min(DASH_FRAME_MAX_MS,now-clockAt) : now-clockAt;
      if (dash.chargeKey) dash.chargeMs = Math.max(0, elapsed - leadIn);
      clockAt = now;
      if (!blowBooked && blowLead && !userPaused && !pauseDlg.open && timing.hit - elapsed <= blowLead) { blowBooked = true; bookBlowSound(blowKey, Math.max(0, timing.hit - elapsed), blow); }
      try {
        // Exclude only the extra hold from the real-time cooldown clock.
        if (finishCut) crewClockAt += finishCut.tick(elapsed, advance);
        else advance(elapsed);
        if (dash === runner) burnFlame();
      } catch (error) { broken(error); return; }
      if (dash === runner) {
        if (typeof requestAnimationFrame === 'function' && typeof cancelAnimationFrame === 'function')
          dashFrame = nextMotion(tick);
        else phaseTimer = setTimeout(tick, 16);
      }
    };
    clearTimeout(phaseTimer); tick();
  };
  const finishWaveAfterDash = () => {
    if (!g.battle?.pendingWave) return;
    if (g.battle.kind === 'zoneEvent') g.advanceZoneEventWave();
    else g.advanceFrontierBreachWave();
  };
  // Z1-EVENTS fixup: after a story finale (border boss team move / case 15 fire charge) the exit button waits for the impact effect too, then the box is painted once more
  let finaleExitTimer = 0;
  const holdFinaleExit = b => {
    if (b?.breachFinale !== 'done' || fxIdle()) return;
    clearInterval(finaleExitTimer); let n = 0;
    finaleExitTimer = setInterval(() => {
      if (g.battle !== b || !dlg.open || fxIdle() || ++n > 40) { clearInterval(finaleExitTimer); if (g.battle === b && dlg.open) paint(); }
    }, 150);
  };
  // The attack tab only changes input state. Keep the fitted arena, poses and FX alive.
  let syncAttackTargets = null;
  // FX2: at contact the arena on screen is changed where it stands - the struck enemy, its number, its hurt or fallen pose, the bars.
  // A whole new arena here cost the blow its own moment (owner 2 Jan: the picture froze and Yama was gone). The full repaint comes when the
  // attacker is home again. Anything this cannot show (a counter blow, a healed or hurt team, a story beat) still repaints.
  function patchContact(stage,b) {
    const d=b.dmg;
    if (!stage?._playPose || !dash?.hit || !stage.isConnected || b.over==='lose' || b.weaponNote || b.devaStrike || b.skillNotice ||
        b.storyInterlude && !storyCharge || !d || d.you>0 || d.crew>0 || d.counterFoeId || d.confuseSelf>0 || d.burnSelf>0 || d.healAmount>0) return false;
    const hits=(d.foeHits?.length ? d.foeHits : [{id:d.foeId,damage:d.foe}]).filter(h=>h.damage>0);
    if (!hits.length) return false;
    const list=b.mid?.foes || b.foes, catalog=loadPoseCatalog(), struck=[];
    for (const hit of hits) {
      const foe=list.find(f=>f.id===hit.id), image=foeImg(hit.id), root=image?.closest('.fig.foe');
      if (!root || !foe || foe.hypno || foe.summoned || !Number.isFinite(hit.damage) || !stage.contains(root)) return false;
      const dead=foe.hp<=0, mode=dead?'ko':'hurt', since='foe:'+foe.id;
      if (dead) koPhase(koTrackOf(b),since,true,Date.now());   // the fall starts now
      const pick=resolveFoePose(catalog,foeCombatKeys(foeStandingOf(root),b.zone||g.zone,foeIsControlled(foe)),[mode]);
      if (pick && !stage._playPose(image,{key:pick.key,mode,startedAt:dead?koSince(b,since):phaseAt,settle:null,memo:undefined,
          face:foePoseFace(pick,foeAtlasFace),bodyHeights:FOE_SIDE_CREW_BODY_HEIGHT[pick.key]})) return false;
      struck.push({foe,root,hit,dead,drawn:!!pick});
    }
    const bars=(meters,value,max)=>{ for (const bar of meters) if (bar) bar.style.width=Math.max(0,Math.min(100,100*value/max))+'%'; };
    for (const {foe,root,hit,dead,drawn} of struck) {
      root.classList.add('struck');
      root.insertAdjacentHTML('afterbegin',damageNumber('foe',hit.damage));
      const hp=Math.max(0,Math.round(foe.hp)),max=foe.maxHp;
      const name=root.querySelector('.plate b')?.textContent || txName(foe.who);
      root.setAttribute('aria-label',name+' '+hp+'/'+max);
      const plate=root.querySelector('.plate .hpn');
      if (plate) plate.textContent=tx('กำลังใจ')+' '+hp+' / '+max;
      bars([root.querySelector('.hpbar i')],hp,max);
      if (b.foes.length===1) {
        const meter=stage.querySelector('.battle-boss-status .battle-meter'), text=stage.querySelector('.battle-boss-status small');
        meter?.setAttribute('aria-valuenow',hp);
        if (text) text.textContent=t('battle.morale')+' '+hp+'/'+max;
        bars([meter?.querySelector('i')],hp,max);
      }
      if (!dead) continue;
      root.classList.remove('selected','is-target','choose-target');
      root.classList.add('down',drawn?'foe-ko-atlas':'foe-ko-fallback');
      root.setAttribute('aria-current','false');
      if ('disabled' in root) root.disabled=true;
      root.querySelector('.target-arrow')?.remove();
      root.classList.add('foe-falling');
      root.style.setProperty('--fall-delay',(koSince(b,'foe:'+foe.id)-Date.now())+'ms');
      const sub=root.querySelector('.plate .sub');
      if (sub) sub.textContent=t('event.prisonBreak.down');
    }
    const [health,mana]=stage.querySelectorAll('.battle-yama-card .battle-numbered-meter');
    for (const [box,value,max] of [[health,b.youHp,b.youMax],[mana,g.mp,g.mpMax]]) {
      const text=box?.querySelector('small');
      if (text) text.textContent=Math.round(value)+'/'+max;
      bars([box?.querySelector('i')],value,max);
    }
    return true;
  }
  // FPS57: the same for a blow on OUR side. The enemy's turn used to build a whole new arena at the blow and hold the old one on top until the
  // new one was ready, so the number and the flinch came 0.1-0.2 s after the sound. This changes what arena() would have drawn differently.
  // Anything else (a fall, a shield, a helper, rage, a confused or healed fighter, a foe whose hit points moved) still repaints.
  function patchHurt(stage,b) {
    const d=b.dmg;
    if (!stage?._playPose || !stage.isConnected || !d || b.over || b.rageTurns>0 || b.weaponNote || b.devaStrike || b.storyInterlude || b.summoned ||
        Object.keys(b.protection || {}).length || d.confuseSelf>0 || d.burnSelf>0 || d.healAmount>0 || b.youHp<=0) return false;
    const foeFigs=stage.querySelectorAll('.fig.foe');
    if (foeFigs.length!==b.foes.length) return false;
    for (const [i,foe] of b.foes.entries()) if (!foeFigs[i].querySelector('.plate .hpn')?.textContent.endsWith(` ${Math.round(foe.hp)} / ${foe.maxHp}`)) return false;
    const actors=g.battleActors().filter(a=>a.id!=='you');
    if (g.battleFallen().length!==stage.querySelectorAll('.battle-squad > .is-fallen').length || actors.some(a=>(a.morale ?? 100)<=0)) return false;
    const marked=new Set([...(d.enemyHits || []).map(h=>h.id), d.targetActorId].filter(id=>id && id!=='you'));
    const hurt=new Set([...(d.enemyHits || []).filter(h=>h.damage>0).map(h=>h.id), ...(d.hitActors || []).map(a=>a.id), d.hitActor?.id,
      d.crew>0 ? d.targetActorId : null].filter(id=>id && id!=='you'));
    const hits=[];
    for (const id of new Set([...marked,...hurt])) {
      const c=actors.find(a=>a.id===id);
      const root=c && stage.querySelector(`.battle-squad [data-crew-pick="${crewBattleKey(c)}"]`), image=root?.querySelector(':scope > img');
      if (!image) return false;
      hits.push({c,root,image});
    }
    const now=Date.now(), catalog=loadPoseCatalog();
    for (const {c,image} of hits) {
      if (!hurt.has(c.id)) continue;
      if (c.k==='nira') { if (!stage._niraFlinch) return false; stage._niraFlinch(now); continue; }
      const key=allyPoseKey(c,'hurt');
      if (!poseRecord(catalog,key,'hurt')?.modes?.hurt || !stage._playPose(image,{key,mode:'hurt',startedAt:now,settle:null,memo:undefined,
          face:teamAtlasFace(key,'hurt'),bodyHeights:ALLY_BODY_HEIGHT[key]})) return false;
    }
    const you=stage.querySelector('.fig.you'), youImage=you?.querySelector(':scope > img:not(.fx)');
    if (!youImage) return false;
    if (d.you>0) {
      if (!stage._playPose(youImage,{key:`yama:${battleHeroStyle()}`,mode:'hurt',startedAt:now,weapon:g.weapons?.equipped})) return false;
      youImage.src=heroCry();
      youImage.className=teamFaceClass(heroCry());
      you.classList.remove('atk','raging');
    }
    you.classList.add('struck');
    const claw=you.querySelector(':scope > .fx');
    claw?.replaceWith(claw.cloneNode(true));   // the claw mark starts again at the blow, as a new arena would have done
    if (d.you>0) {
      const number=damageNumber('you',d.you), fx=you.querySelector(':scope > .fx');
      if (fx) fx.insertAdjacentHTML('afterend',number); else you.insertAdjacentHTML('afterbegin',number);
    }
    const bar=(el,value,max)=>{ if (el) el.style.width=Math.max(0,Math.min(100,100*value/max))+'%'; };
    bar(you.querySelector('.plate .hpbar i'),b.youHp,b.youMax);
    const plate=you.querySelector('.plate .hpn');
    if (plate) plate.textContent=`${tx('บารมี')} ${Math.round(b.youHp)} / ${b.youMax}`;
    const meter=(box,value,max,label)=>{
      if (!box) return;
      box.querySelector('[role=progressbar]')?.setAttribute('aria-valuenow',Math.max(0,Math.round(label ?? value)));
      bar(box.querySelector('i'),value,label==null?max:100);
    };
    const [health]=stage.querySelectorAll('.battle-yama-card .battle-numbered-meter');
    meter(health,b.youHp,b.youMax);
    const healthText=health?.querySelector('small');
    if (healthText) healthText.textContent=Math.round(b.youHp)+'/'+b.youMax;
    for (const {c,root} of hits) {
      if (marked.has(c.id)) {
        root.style.filter='brightness(1.5)';      // added to, not replacing: fitTeam keeps the card's place and size in this attribute
        root.style.outline='3px solid #ff8050';
        const after=root.querySelector(':scope > .battle-state-tags') || root.querySelector(':scope > .defend-shield') || root.querySelector(':scope > b');
        after?.insertAdjacentHTML('afterend',`<span style="color:#ff8050">▼ −${d.crew} HP${d.enemyHits?.find(h=>h.id===c.id)?.reduced ? ' 🛡️' : ''}</span>`);
      }
      const card=stage.querySelector(`.battle-team-roster [data-crew-pick="${crewBattleKey(c)}"] .battle-numbered-meter`);
      meter(card,c.morale,100,c.morale);
      const text=card?.querySelector('small');
      if (text) text.textContent=Math.round(allyHp(g,c))+'/'+allyHpMax(g,c);
    }
    return true;
  }
  /** FX2: where Yama and the foe stand now, in the camera world's own px - the frame of the fire rocket's canvases (charge-fx.js) */
  function chargeSpot(foeId) {
    const stage=dlg.querySelector('.combat-arena');
    if (!stage || !dash) return null;
    const frame=stage.getBoundingClientRect(), ox=frame.left+(stage.clientLeft||0), oy=frame.top+(stage.clientTop||0);
    const you=fxRectSync(allyImg(dash.key)), foe=foeId==null?null:fxRectSync(foeImg(foeId));
    if (!you || !(you.b>you.t)) return null;
    const h=you.b-you.t, at=dash.position||{x:0,y:0};
    const spot={h, x:(you.l+you.r)/2-ox-at.x, y:you.b-h*.4-oy-at.y};
    if (foe && foe.b>foe.t) {
      const tall=foe.b-foe.t;
      spot.burst=chargeBurstSpot((foe.l+foe.r)/2-ox+tall*.12, foe.b-tall*.5-oy, foe.b-oy, h, stage.clientHeight, foeImg(foeId)?.closest('.giant-beast') ? stage.clientWidth : Infinity);
    }
    return spot;
  }
  const chargeWorld=()=>dlg.querySelector('.combat-arena .cam-world');
  const refreshCommand = () => { if (!syncAttackTargets?.()) paint(); };
  // Let the browser lay out the new world before camera/pose measurements.
  // Only the covered entry may yield. Turn changes still commit in one frame.
  const paint = () => {
    const work = paintArena(staging && getGraphicsMode() === 'performance');
    function advance() {
      const {done,value:stage} = work.next();
      if (!done) requestAnimationFrame(() => {
        if (stage.isConnected && dlg.open && g.battle === B) advance();
      });
    }
    advance();
  };
  function* paintArena(opening) {
    const b = g.battle;
    if (!b || storyActive) return;
    syncAttackTargets = null;
    warmBattleCutscenes();
    preparingEntry = false;
    if (!storyCharge && b.storyInterlude === 'th' && (phase || dash)) return;   // case 15: let Yama's last swing finish first; paint() runs again when it ends
    if (b.storyInterlude === 'th' && b.thUltimate && !b.thUltimateShown) {
      // case 15: his last move (zone-boss-cutscene) wounds Yama, THEN story-th-01..05 plays inside the fight
      b.thUltimateShown = true; storyActive = true;
      void battleCutscenes.wait(b.thUltimate.image).then(() => {   // the picture must be decoded or the card mounts without it
        if (g.battle !== b || !dlg.open) { storyActive = false; return; }
        if (playActionCutscene('boss', b.thUltimate)) { sfx('hurt'); camera.flash({ alpha:.35 }); }
        clearTimeout(phaseTimer);
        phaseTimer = setTimeout(() => { storyActive = false; if (g.battle === b && dlg.open) paint(); }, ACTION_CUT_MS + 250);
      });
      return;
    }
    if (b.storyInterlude && !storyCharge) {
      const key = b.storyInterlude;
      storyActive = true;
      const overlay = document.createElement('div');
      overlay.className = 'story-battle-overlay'; (dlg.append || dlg.replaceChildren).call(dlg, overlay);   // FB9-T4: the fight stays where it is behind the talk
      // FB8-T2: a talk scene inside a fight stands on the fight's own ground
      if (typeof battleBackground === 'function') {
        const bg = battleBackground(g.zone, b, g.player, g.zoneTravel?.active?.route);
        overlay.style?.setProperty('--battle-bg', `url('${bg}')`);
        const position = roadBattlePosition(bg);
        if (position) overlay.style?.setProperty('background-position', position);
      }
      // EV15: keep the same five-page comic and hold enemy turns while the arena takes over.
      const charge = key === 'th' && b.finaleMove === 'flameCharge';
      const intermission = charge && !b.flameHit ? { after:3, play(resume) {
        storyActive = false; storyCharge = true;
        phase = 'you'; phaseAt = Date.now(); b.mid = null; b.dmg = {}; b.helper = null;
        paint();
        const returnToComic = () => {
          if (g.battle !== b || !storyCharge) return;
          storyCharge = false; storyActive = true; b.commandBusy = false;
          phase = null; dash = null; fxNow = null;
          (dlg.append || dlg.replaceChildren).call(dlg, overlay);
          resume();
        };
        void runDash({ key:'you', targetImage:foeImg(b.selectedFoeId), action:'flameCharge',
          charge, displayOnly:true, pose:1650,
          onHit:() => g.hitYomathatWithFlame(), onFinish:returnToComic });
      } } : null;
      renderStoryComic(overlay, storyOf(key), () => {
        if (key === 'west-hypnosis' || key === 'th-team-judgment-unlock' || key === 'th' || key === 'asia-big-fire-unlock' || key === RYUJIN.strikeStory) g.completeBattleInterlude(); else { b.storyInterlude = null; g.save(); }
        // Both skip and the final page settle once, without replaying the dash.
        if (charge && g.breachFinaleStrike()) { g.finishBattleCommand(); sfx('win'); }
        overlay.remove(); storyActive = false; phase = null; fxNow = null; paint();
        if (charge) holdFinaleExit(b);
      }, intermission);
      return;
    }
    // ข้อ B ชุด 13 คุณเป้ 26 ก.ย. 2569 — สะกดจิต (กานต์): ตา "เขา" ที่ถูกสะกด ฟาดเข้าตัวเอง
    // ไม่ใช่พุ่งเข้าใส่ยมบาทน้อย ต้อง flash ที่ตัวศัตรูเอง ไม่ใช่ที่ยมบาทน้อย (ดู B.dmg.confuseSelf ใน game.js)
    const confuseHit = !!(b.dmg && (b.dmg.confuseSelf > 0 || b.dmg.burnSelf > 0 && !(b.dmg.you > 0 || b.dmg.crew > 0)));
    // ระหว่างจังหวะ "ตาเรา" ให้โชว์ภาพนิ่งตอนที่เขายังไม่สวน เลือดฝั่งเราจึงยังไม่ลด
    let view = skillView ? { ...b, ...skillView, over:null } : phase === 'you' && b.mid
        ? { ...b, foes:b.mid.foes, selectedFoeId:b.mid.selectedFoeId,
            youHp: b.mid.youHp, talk: b.mid.talk,
            dmg: { foe: b.dmg ? b.dmg.foe : 0, you: 0, foeId: b.dmg?.foeId, foeHits:b.dmg?.foeHits } }
      : phase === 'foe'
        // foeId/counterFoeId/confuseSelf ต้องส่งต่อให้ arena() ใช้เลือกว่าศัตรูตัวไหนโดนตี/พุ่งเข้าใส่ (ฉากหลายศัตรู)
        ? { ...b, dmg: confuseHit ? { foe: b.dmg.confuseSelf || b.dmg.burnSelf, you: 0, confuseSelf: b.dmg.confuseSelf, counterFoeId: b.dmg.counterFoeId, confuseHits:b.dmg.confuseHits }
                                  : { ...b.dmg, foe:0 },
            // FB5-BV4: before the blow lands our side shows no hurt: the old hit points, no number, no flinch (foeHurt: see holdFoeHurt)
            ...(!confuseHit && foeHurtLate() ? { hurtAt:foeHurt.at, ...(foeHurt.youBefore != null ? { youHp:foeHurt.youBefore } : {}) } : {}) }
        : { ...b, dmg: { foe: 0, you: 0 } };
    // FB8-T3: once Kuroha's fan has landed, the spirits that were left are shown knocked down (the battle's own numbers are not touched)
    if (devaScene?.blown) view = { ...view, foes:view.foes.map(f => devaThrown.includes(f.id) ? { ...f, hp:0 } : f) };
    // พลังบ้าคลั่งไม่ใช่การโจมตี — ยมบาทน้อยไม่พุ่ง ศัตรูไม่สะดุ้ง (ดู arena(): raging)
    const act = b.devaStrike && !phase ? null : (dash && !dash.hit) || (skillView && (!fxNow || skillView.dmg || !b.dmg?.foeHits)) ? null : phase === 'you' && fxNow?.key === 'rage' ? null
              : phase === 'you' && fxNow?.key === 'defend' ? null      // L2: defending is not an attack — nobody lunges or flinches
              : phase === 'you' && fxNow?.key === 'summonCall' ? null      // FB3-EV5: calling a helper from the lamp is not an attack either
              : phase === 'you' ? { lunge: 'you', struck: 'foe' }
              : phase === 'foe' ? (confuseHit ? { struck: 'foe' } : { lunge: 'foe', struck: foeHurtLate() ? null : 'you' }) : null;   // FB5-BV4: no flinch until the blow lands
    const mp = g.mp;
    const battleHelpers = g.battleCrew();
    // ข้อ C คุณเป้ 25 ก.ย. 2569 — ยักษ์ทวารบาลเข้าร่วมทุกฉากต่อสู้ให้เองถ้าจ้างไว้แล้ว ไม่กินโควตา
    // ใช้ลำดับยักษ์ → ยมทูต → ยมบาทน้อย ให้ตรงกับการ์ด (การ์ดคูลดาวน์ใช้ระบบเดียวกับยมทูตใน arena() ด้านล่าง
    // แค่แยกแหล่งเวลา/ระยะคูลดาวน์เป็น GUARD.battleCd ผ่าน c.k==='guard')
    let squadMembers = g.guardActive() && !(b.absentActors || []).includes(g.guard.id) ? [{ ...g.guard, name: guardName(g.zone, getLang()) }, ...battleHelpers] : [...battleHelpers];
    if (dash?.actor && dash.actor.id !== 'you' && !squadMembers.some(c => c.id === dash.actor.id)) squadMembers.push(dash.actor);
    if (phase === 'foe') for (const c of b.dmg?.hitActors || (b.dmg?.hitActor ? [b.dmg.hitActor] : [])) {
      if (!squadMembers.some(s => s.id === c.id)) squadMembers.push({...c,name:c.name || guardName(g.zone, getLang())});
    }
    // KO-CREW: teammates who fell stay in the scene (lying down) in the slot they had - same order all battle long. They are not in battleActors(), so they
    // get no turn, no target and no hit; the squad list and the cards only DRAW them.
    for (const c of g.battleFallen()) if (!squadMembers.some(s => s.id === c.id)) squadMembers.push(c.k === 'guard' ? { ...c, name: guardName(g.zone, getLang()) } : c);
    { const standing = g.summonedActor(true) || skillView?.helper; if (standing && !squadMembers.some(s => s.id === standing.id)) squadMembers.push(standing); }   // FB3-EV5: the helper from the lamp stands in the team (drawn + gets turns; the foes never hit it)
    { const order = (b.squadOrder ||= []); for (const c of squadMembers) if (!order.includes(c.id)) order.push(c.id);
      squadMembers.sort((a, z) => order.indexOf(a.id) - order.indexOf(z.id)); }
    // แก้รอบ 1 ข้อ C ชุด 13 คุณเป้ 26 ก.ย. 2569 — 3 ปุ่มตามใบงานเป๊ะ: พ่อค้านรก/นิรา/กินหีบยา
    // กดได้ทุกปุ่ม ลำดับไหนก็ได้ หลายครั้งก็ได้ (ไม่ใช่ครั้งเดียวเหมือนของเดิม) เปิดหน้าต่างเดิมที่มีอยู่แล้ว
    // (openMerchant/openTeamManage ใช้ <dialog> ใบเดียวกับฉากต่อสู้ — ปิดแล้วตัวเฝ้า battleUI ที่ท้ายไฟล์
    // เปิดฉากเตรียมศึกกลับให้เองอัตโนมัติภายใน 400ms ไม่ต้องเขียน callback พิเศษ ดูคอมเมนต์ตรง
    // setInterval บนสุดของไฟล์ "ถึงปิดไป ตัวเฝ้าก็เปิดกลับให้อยู่ดีถ้าฉากยังไม่จบ")
    const rest = g.zoneEventRestReady() && !phase;
    // ชุด 30B ข้อ 1 — เตรียมศึก (บอสโซน 2–4 · พักก่อนระลอก 4/8 โซน 4) ใช้หน้าตาเดียวกับหน้าต่างแจ้งเตือนอีเวนต์:
    // กล่องบน = หัวข้อ + คำอธิบาย + ภาพศัตรู + ปุ่ม "เข้าสู้" · กล่องล่าง = 3 ช่อง พ่อค้า / นิรา / กล่องยา
    // วางเป็นชั้นทับในกล่องต่อสู้ — กด ✕ แล้วเห็นฉากต่อสู้ข้างหลังเต็ม และกด "เตรียมศึก" เปิดกลับได้ก่อนเข้าสู้
    const prepOn = rest || b.kind === 'zoneBoss' && !b.prepStarted && !b.over;
    const goLabel = !rest ? t('event.prep.fight') : b.pendingWave === 4
      ? tx('เข้าสู้หัวหน้าทั้ง 4 โซน') : tx('เข้าสู้บอสใหญ่');
    const prepFoeArt = () => {
      if (!rest) return storyFoeArt(b.sp);
      const ev = ZONE_EVENTS[b.zone]?.find(e => e.k === b.eventKey);
      const next = ev?.waves?.[b.pendingWave - 1]?.[0];
      return next?.sp ? storyFoeArt(next.sp) : next?.kind != null && MOB.kinds[next.kind] ? artUrl(MOB.kinds[next.kind].img) : storyFoeArt(b.sp);
    };
    const prepLayer = prepOn ? `<div class="prep-layer" data-prep-layer ${prepHidden ? 'hidden' : ''}><div class="prep-layer-card">
      ${eventAlertMainHtml(rest ? zoneEventText(ZONE_EVENTS[b.zone]?.find(e => e.k === b.eventKey)?.title) : t('battle.prep.title'),
        rest ? (b.pendingWave === 4 ? t('battle.prep.rest4') : t('battle.prep.rest8')) : '',
        prepFoeArt(), `<button class="gold event-alert-go" data-prep-go>⚔️ ${esc(goLabel)}</button>`,
        { note: '',
          extraTop: `<div class="prep-top-actions"><button data-prep-pause aria-label="${esc(t('battle.pause'))}"><img src="img/ui/icon-pause.webp?v=dr1b1-icons" alt=""></button>
            <button data-prep-hide aria-label="${esc(t('common.close'))}">✕</button></div>` })}
      <div class="event-alert-prep"><p>${esc(t('event.prep.title'))}</p><div class="event-alert-cards">
        ${prepCardHtml('merchant', t('event.prep.merchant'), g.zoneCaptivesFree() ? t('event.prep.merchantLine') : t('event.prep.merchantLocked'), 'img/merchant-profile.webp', !g.zoneCaptivesFree())}
        ${prepCardHtml('nira', t('event.prep.nira'), t('event.prep.niraLine'), artUrl('crew-nira-profile'))}
        ${prepItemsHtml('prep')}
      </div></div></div></div>` : '';
    const prep = prepHidden && prepOn ? `<div class="boss-prep-actions"><button data-prep-show>${esc(t('battle.prep.show'))}</button>
      <button class="gold" data-prep-go>⚔️ ${esc(goLabel)}</button></div>` : '';
    const battleChoice = (k, icon, label, ok, note = '') => {
      const skill = COMBAT_SKILLS[k];
      const english = getLang()==='en';
      const localLabel = text => english ? tx(text.split(' / ')[1] || text) : text;
      const fullLabel = localLabel(skill?.name || label);
      label = localLabel(skill?.shortName || label);
      if (english) note = tx(note);
      const chipLabel = !english && skill?.chipParts?.length > 1 ? skill.chipParts.map(part => `<span>${esc(part)}</span>`).join('<wbr>') : esc(label);
      const remaining = yamaSkillRemaining(b, k);
      const baseReady = ok;
      ok = ok && !remaining;
      // Q3: ท่าที่ชื่อเต็มอยู่บนปุ่มแล้ว (chipParts) ไม่ใช้ title — tooltip ของเบราว์เซอร์เคยทับรายการพลัง · ใช้ aria-label แทน
      const nameAttr = skill?.chipParts ? `aria-label="${esc(fullLabel + (note ? ' · ' + note : ''))}"` : `title="${esc(fullLabel + (note ? ' · ' + note : ''))}"`;
      return `<button class="orb-choice${skill ? ' combat-skill-choice' : ''}" data-base-ready="${baseReady}" data-act="${k}" ${ok ? '' : 'disabled'}
      ${nameAttr}>${icon.startsWith('<') ? icon : `<img src="${icon}" alt="">`}<b>${chipLabel}</b>${note ? `<i>${esc(note)}</i>` : ''}${remaining ? `<em class="skill-cooldown" role="status">${remaining}s</em>` : ''}</button>`;
    };
    const battleItem = k => BATTLE.items.find(x => x.k === k);
    const itemChoice = (k, icon) => {
      const it = battleItem(k), pw = it?.power ? g.powerOf(it.power) : null;
      const consumable = !!ITEMS[k]?.consumable;
      // น้ำมนต์ (28E): ต้องมีของ + MP ยังไม่เต็ม · โชว์จำนวนคงเหลือ ×N ใต้ปุ่ม
      const ok = !!it && (consumable ? (g.inventory[k] || 0) > 0 && !!medicineResult(k,b.youHp,b.youMax,mp,g.mpMax,'battle')
        : !!((g.abilities?.[it.power] || (pw && !g.powerLocked(pw))) && mp >= BATTLE.mpCost[it.power]));
      const note = consumable ? `×${g.inventory[k] || 0} · ${itemText(k, 'desc')}` : `${t('battle.mp')} ${BATTLE.mpCost[it?.power] || 0}`;
      return battleChoice(k, icon, (consumable ? itemName(k) : tx(it?.name || k)) + (['ice','hypno'].includes(k)?' · '+tx('ทุกเป้าหมาย'):''), ok, note);
    };
    const bigFire = !!g.abilities?.bigFire;
    // FX5 (owner 23:43): the ultimate row is not shown at all until it is unlocked (g.abilities.teamJudgment); once unlocked it is the same row as before
    const teamJudgmentChoice = !g.abilities?.teamJudgment ? '' : battleChoice('teamJudgment', SKILL_ICONS.teamJudgment, COMBAT_SKILLS.teamJudgment.name, !g.skillWhy('teamJudgment', {id:'you'}), g.skillWhy('teamJudgment', {id:'you'}) || `${t('battle.mp')} 24`);
    // Q3: ท่าไม้ตายอยู่ล่างสุดของรายการพลัง (ใต้สะกดจิต)
    const powerChoices = battleChoice('fire', bigFire ? 'img/fx-fireball-big.webp' : 'img/fx-fireball.webp', bigFire ? 'ลูกไฟใหญ่' : 'ลูกไฟ', mp >= BATTLE.mpCost.fire, `${t('battle.mp')} ${BATTLE.mpCost.fire}`)
      + (g.abilities?.flameCharge ? battleChoice('flameCharge', 'img/fx-flame-charge.webp', 'จรวดเพลิง', mp >= BATTLE.mpCost.charge, `${t('battle.mp')} ${BATTLE.mpCost.charge}`) : '')
      + (g.abilities?.windFan ? battleChoice('windFan', 'img/fx-fan-wind.webp', tx('พัดสายลม')+' · '+tx('ทุกเป้าหมาย'), mp >= BATTLE.mpCost.wind, `${t('battle.mp')} ${BATTLE.mpCost.wind}`) : '')
      + (g.abilities?.rage ? battleChoice('rage', 'img/fx-rage.webp', 'พลังบ้าคลั่ง', mp >= BATTLE.mpCost.rage && !b.rageTurns, `${t('battle.mp')} ${BATTLE.mpCost.rage}`) : '')
      + (g.abilities?.valkyrieSpear ? battleChoice('valkyrieSpear', 'img/fx-valkyrie-spear.webp', tx('หอกวาลคีรี')+' · '+tx('ทุกเป้าหมาย'), mp >= BATTLE.mpCost.spear, `${t('battle.mp')} ${BATTLE.mpCost.spear}`) : '')
      + (g.abilities?.ice ? itemChoice('ice', 'img/fx-ice.webp') : '')
      + (g.abilities?.hypno ? itemChoice('hypno', 'img/fx-hypno.webp') : '')
      + teamJudgmentChoice;
    const currentTurn = !prepOn ? g.beginBattleTurns() : null;
    const actor = g.battleActors().find(c => c.id === (b.actorId || 'you')) || g.battleActors()[0];
    if (!phase && b.actorId && b.actorId !== actor.id) { b.actorId = actor.id; b.command = null; }
    const isYama = actor.id === 'you';
    const isHelper = actor.k === 'summon';   // FB3-EV5: a helper from the lamp is on turn - its menu is its own (attack / its move), not the team's
    const itemChoices = [...new Set(['tea','health','holyWater','food', ...Object.keys(g.inventory).filter(k => ITEMS[k]?.consumable)])].map(k =>
      battleChoice(k, itemImg(k), k === 'food' ? 'ข้าวปั้น / Rice Ball' : itemName(k), g.inventory[k] > 0,
        g.inventory[k] > 0 ? `×${g.inventory[k]}` : (getLang()==='en'?'Out of stock':'ไม่มีของ / No stock'))).join('')
      + (g.inventory.phoenixFeather > 0 ? battleChoice('phoenixFeather', itemImg('phoenixFeather'), itemName('phoenixFeather'), g.phoenixTargets().length > 0, g.phoenixTargets().length ? `×${g.inventory.phoenixFeather} · ${itemText('phoenixFeather', 'desc')}` : t('item.phoenixFeather.noneDown')) : '')   // QUEST-DAM-B: the receiver is a FALLEN teammate
      + (g.abilities.cooldownClock || g.inventory.cooldownClock ? battleChoice('cooldownClock', 'img/fx-clock-reset.webp', 'นาฬิกาย้อนเวลา', !b.clockUsed, b.clockUsed ? 'ใช้แล้ว · รอชุดการต่อสู้ใหม่' : getLang()==='en' ? 'Once per sequence · No MP cost · Excludes Team Judgment' : `1 ครั้งต่อชุด · ไม่ใช้${t('battle.mp')} · ไม่รีเซ็ตไม้ตายทีม`) : '');
    const special = actor.k === 'guard' ? 'guard' : `crew:${crewBattleKey(actor)}`;
    const why = isYama ? '' : actor.k === 'guard' ? g.guardHelpWhy() : g.crewHelpWhy(actor);
    const weaponCd = weaponCooldownState(b, g.weapons?.equipped);
    const attackIcon = weaponCd?.cd ? `<span class="wcd-ico"><img src="img/fx-slash.webp" alt=""><em>${weaponCd.cd}</em></span>` : 'img/fx-slash.webp';
    const unlockedSkill = skillForActor(actor);
    const skillChoiceFor = k => battleChoice(k, SKILL_ICONS[k], COMBAT_SKILLS[k].name, !g.skillWhy(k, actor), g.skillWhy(k, actor) || `กำลังใจ ${COMBAT_SKILLS[k].morale} · 120 วินาที`);
    // QUEST-REWARDS: an ultimate won from a quest fight sits next to the trained one (bound to this roster ID only — see combat-skills.js)
    const questSkillChoices = questSkillsForActor(actor).filter(k => g.skillUnlocked(actor, k)).map(skillChoiceFor).join('');
    const newSkillChoice = (unlockedSkill && g.skillUnlocked(actor, unlockedSkill) ? skillChoiceFor(unlockedSkill) : '') + questSkillChoices;
    const specialChoice = isHelper ? '' : newSkillChoice + battleChoice(special, crewArt(actor, '-profile'), actor.k === 'nira' ? (getLang()==='en' ? `${t('power.nira.name')} +${g.allyStats(actor).heal}` : `แสงฟื้นบารมี / Healing light +${g.allyStats(actor).heal}`) : crewAbility(actor), !why, getLang()==='en' ? (why ? tx(why.split(' / ')[1] || why) : 'Special') : why ? `${why} / Cooldown or low morale` : 'ท่าพิเศษ / Special').replace('<button', `<button data-crew-action="${esc(crewBattleKey(actor))}"`);
    const attacks = isYama ? battleChoice('atk', attackIcon, 'ฟันดาบ / Sword slash', true, g.weapons?.equipped ? t(`weapon.${g.weapons.equipped}.name`) + (weaponCd?.cd ? ` · ⏳${weaponCd.cd}` : '') : '')
      : battleChoice('strike', 'img/fx-slash.webp', 'โจมตี / Attack', true) + (actor.k === 'nira' ? '' : specialChoice);
    const pending = b.command;
    const needsReceiver = pending && (pending === 'food' || pending === 'phoenixFeather' || ITEMS[pending]?.consumable || (!isYama && ['boon','nira'].includes(actor.k) && (pending === special || pending === unlockedSkill)));
    const selfCommand=['defend','rage','cooldownClock'].includes(pending);
    const choosingTarget = !!(pending && !selfCommand && !needsReceiver && !phase && !b.over);
    // L2: choosing a target — enemy OR teammate (items / healing powers) — shows no text box at all.
    // Enemies / eligible teammates carry the "เลือกเป้าหมาย" tag and highlight; the tab stays pressed.
    // Cancel = press the same tab again / Esc / right-click.
    const selection = '';
    if (commandPanelActor !== actor.id) { commandPanel = null; commandPanelActor = actor.id; }
    const battle9Label = text => String(text).split(' / ')[getLang()==='en'?1:0] || String(text).split(' / ')[0];
    const helperDef = isHelper ? LAMP.summonerOf(actor.summonKey) : null;
    const segments = isHelper ? [
      {id:'attack',label:`${lt('helper.attack', '', 'th')} / ${lt('helper.attack', '', 'en')}`,action:'helper:attack'},
      {id:'move',label:`${helperDef.move.name.th} / ${helperDef.move.name.en}`,action:'helper:move'},
    ] : [
      {id:'attack',label:'โจมตี / Attack',action:isYama?'atk':'strike'},
      {id:'power',label:'พลัง / Power',choices:isYama?powerChoices:specialChoice},
      {id:'item',label:'ไอเท็ม / Items',choices:itemChoices},
      {id:'defense',label:'ป้องกัน / Defend',action:'defend'},
      // FB3-BT1: there is no Flee row in any fight any more. The "อัญเชิญ" row (T4) shows only once the lamp is owned; before that the menu is just the four rows.
      ...(LAMP.lampOwned(g) ? [{id:'summon',label:`${lt('battle.button')} / ${lt('battle.button','',  'en')}`,summon:true,disabled:LAMP.SUMMON_BLOCKED_KINDS.includes(b.kind)||b.breachFinale==='ready',reason:lt('battle.cannot')}] : []),
    ];
    // FB3-BT4b: no command menu while a move is playing (dash out / strike / return, skill, item ...): it used to stay mounted and slide along with the attacker
    const acts = currentTurn?.side==='foe' || phase || dash || b.commandBusy || !commandMenuOpen || rest || (b.kind === 'zoneBoss' && !b.prepStarted) || b.over ? '' :
      `<section class="command-wheel actor-wheel battle-command-dock battle9-menu ${phase?'busy':''} ${pending?'targeting':''}" aria-label="${esc(txName(actor.name))} — ${tx('คำสั่งต่อสู้')}">
        <div class="battle-command-heading"><b>${esc(isHelper ? LAMP.summonerName(actor.summonKey, getLang()) : txName(actor.name))}</b>${isHelper ? `<small class="helper-acts-left" data-summon-acts="${actor.left}">${esc(lt('helper.acts', { n:actor.left, max:LAMP.HELPER_ACTS }))}</small>` : ''}</div>
        <div class="battle-command-tabs">${segments.map((v,i)=>`<button class="actor-segment" style="--command-index:${i}" data-command="${v.id}" ${v.action?`data-primary-action="${v.action}"`:''} aria-expanded="${commandPanel===v.id}" aria-pressed="${commandPanel===v.id||!!(v.action&&pending===v.action)}" ${v.disabled?`aria-disabled="true" title="${esc(v.reason)}"`:''} ${phase||v.disabled?'disabled':''}><span>${v.summon ? '<img src="img/ui/cmd-summon.webp?v=dr1b1-icons" width="18" height="18" alt="">' : ''}
          <span>${esc(battle9Label(v.label))}${v.disabled?`<em class="segment-reason">${esc(v.reason)}</em>`:''}</span></span></button>`).join('')}</div>
        ${segments.filter(v=>v.choices).map(v=>`<div class="command-options ${commandPanel===v.id&&!pending?'is-open':''}" data-options="${v.id}" ${commandPanel===v.id&&!pending?'':'inert'} aria-label="${esc(battle9Label(v.label))}">${v.choices}</div>`).join('')}
        <div class="battle9-confirm" ${selection?'':'hidden'}>${selection}</div>
      </section>`;

    const finLabel = b.kind === 'practice' ? t('practice.return')
      : b.kind === 'questFight' && b.over ? (b.over === 'win' ? 'กลับไปคุยต่อ' : 'กลับไปตั้งหลัก')
      : b.over === 'lose' && b.eventKey === SITA.eventKey ? 'ฟังนางสีดา'
      : b.over==='win' && b.dungeonToken ? 'เก็บไอเท็มที่ตก' : b.over==='flee'?'กลับไปตั้งหลัก':b.kind === 'zoneEvent' ? (b.over === 'win' ? t('battle.reward') : 'กลับไปพักแล้วท้าใหม่')
      : b.kind === 'devaTest' ? t('event.devaTest.return') : b.kind === 'frontierBreach' ? t('event.frontierBreach.return') : b.kind === 'prisonBreak'
      ? t('event.prisonBreak.return') :
        // ข้อ F คุณเป้ 24 ก.ย. 2569: เปลี่ยนคำเท่านั้น กลไกรางวัลเดิมทั้งหมด (ดู endBattle kind:'frontier')
        b.over === 'win'  ? (b.dungeonToken || b.kind === 'frontier' || b.kind === 'mob' ? 'เก็บไอเท็มที่ตก' : b.kind === 'zoneBoss' ? 'เปิดทางไปโซนถัดไป' : 'ลากเข้าสถานี')
      : b.over === 'lose' ? (b.kind === 'yama' ? t('battle.verdict')
                          : b.kind === 'dad'  ? t('battle.verdict')
                          : b.kind === 'zoneBoss' ? 'กลับไปตั้งหลักที่สะพาน'
                          : b.kind === 'frontier' ? 'ถอยกลับเข้าประตู'
                          : b.kind === 'mob'  ? 'ถอยกลับไปตั้งหลัก'
                                              : 'ปล่อยเขากลับเข้าคิว') : '';
    // เดิมมีเงื่อนไข `&& !phase` ด้วย — พอจังหวะอนิเมชันค้าง (เจ้าของเจอ 8 ก.ย. 2569)
    // กล่องจะไม่มีปุ่มอะไรเลยสักปุ่ม: ปุ่มโจมตีถูกล็อกเพราะ busy ปุ่มจบก็ไม่ถูกวาด
    // = ทางตัน ปิดกล่องไม่ได้ · ฉากจบแล้วต้องมีทางออกเสมอ ไม่ว่าอนิเมชันจะค้างหรือไม่
    // G3b — การประลองชายแดน: บอสพูดบทแพ้หลังจบ · ศึกบอสตัวเดียวไม่มีกล่องบทพูดกลางจอ จึงแสดงตรงนี้
    // FB6 EV13 (owner 23 Dec "ตัดข้อความด้านล่างออก"): no quote box on a victory
    const challengeLine = b.challenge && b.over === 'lose'
      ? `<p class="challenge-boss-line"><b>${esc(getLang()==='en'?BOSS_NAMES_EN[b.zone]:BOSS_NAMES[b.zone].frontier)}</b> “${esc(t(`challenge.${b.zone}.lose`))}”<small>${esc(t('challenge.lose.note'))}</small></p>` : '';
    // Z1-EVENTS fixup: while the story's closing move is still playing (border boss team move, case 15 fire charge) the exit button waits - it used to sit on top of the animation.
    // Only these finales are held, and only until the animation ends (phase/dash/skillView clear, or the 6 s phase guard resets them), so the old "dead end" cannot come back.
    const finaleBusy = b.breachFinale === 'done' && !!(phase || dash || skillView || !fxIdle());
    const koWait = foeKoResultWait(b, view);   // FA2c: the last enemy's drawn KO is seen before the result button
    clearTimeout(koWaitTimer); if (koWait > 1) koWaitTimer = setTimeout(() => { if (g.battle === b && dlg.open) { paint(); holdFinaleExit(b); } }, koWait + 30);   // FA2d: a story-finale move whose effect still runs when the wait ends keeps polling (it used to hide the button for good: no later repaint)
    const done = b.over && !finaleBusy && !skillView && !koWait   // FB3-EV14: not while a skill replay is still playing (e8: reward button over a half-played ประสานพิพากษา)
      ? `${challengeLine}<div class="row"><button class="${b.over === 'win' ? 'gold' : ''}" data-fin>${esc(tx(finLabel))}</button></div>` : '';
    if (done && (b.over === 'win' || b.over === 'lose') && !battleEndVoiced.has(b)) { battleEndVoiced.add(b); yamaVoice(b.over); }   // VO1: once per battle, when the result row is first shown (covers the combo-finish path that has no win/lose sfx)

    if (summonLayer && (b.over || phase || prepOn)) { summonLayer = false; summonPick = null; }
    const summonLayerHtml = !summonLayer ? '' : (() => {
      const keys = LAMP.slottedSummoners(g), lang = getLang();
      const rows = keys.map(k => {
        const why = LAMP.summonWhy(g, k, b), name = LAMP.summonerName(k, lang), left = LAMP.summonUsesLeft(g, k);
        return `<button class="summon-pick" data-summon-pick="${k}" aria-pressed="${summonPick === k}" ${why ? 'disabled' : ''}>${summonIcon(k)}<span class="n"><b>${esc(name)}</b><small>${esc(LAMP.summonerMoveName(k, lang))} · ${esc(lt('battle.groupHit'))}</small>${why === 'controlled' || why === 'spent' || why === 'present'
          ? `<em>${esc(why === 'controlled' ? lt('bag.controlled') : why === 'spent' ? lt('battle.helperSpent', { name }) : lt('battle.present', { name }))}</em>`
          : `<em class="summon-flames" role="img" aria-label="${esc(lt(left > 0 ? 'bag.ready' : 'bag.usedUp'))}" data-flames="${left}">${Array.from({ length:LAMP.SUMMON_USES }, (_, i) => `<i class="${i < left ? 'lit' : ''}"></i>`).join('')}</em>`}</span></button>`;   // FB3-EV5 / FB3-T8: one flame per call a helper has (now 1; no "x/3" words - the owner cut that line from this window)
      }).join('');
      const note = !keys.length ? lt('battle.lampEmpty') : LAMP.lampAllSpent(g) ? lt('battle.allSpent') : '';
      return `<div class="flee-layer summon-layer" data-summon-layer><div class="flee-card summon-card" role="dialog" aria-modal="true" aria-labelledby="summon-title">
        <h3 id="summon-title">${esc(lt('battle.title'))}</h3>${rows}${note ? `<p class="summon-note">${esc(note)}</p>` : ''}
        <div class="flee-actions"><button data-summon-cancel>${esc(lt('battle.cancel'))}</button><button class="gold" data-summon-call ${summonPick ? '' : 'disabled'}>${esc(lt('battle.call'))}</button></div></div></div>`;
    })();
    // Keep decoded portraits through the turn change. A fresh image can
    // briefly show an empty card even if the same URL was just displayed.
    const portraits = '.battle-turn-queue li > img, .battle-portrait > img';
    // FX2: a repaint while a move is being played keeps the finished arena on screen until the new one is fitted and posed (battle-hold.js).
    // The held arena keeps its own portraits then, and the new ones are decoded before it is taken off.
    const keepOld = !opening && !!(phase || dash || holdNextPaint || dlg.querySelector?.(':scope > .' + HOLD_CLASS));
    holdNextPaint = false;
    const previousFaces = keepOld ? [] : Array.from(dlg.querySelectorAll(portraits))
      .filter(img => img.complete && img.naturalWidth);
    const markup =
      arena(b.kind === 'practice' ? t('practice.title') : b.kind === 'yama' ? (getLang()==='en'?'Lord Yama intervenes':'พญายมลงมาเอง')
          // ข้อ G คุณเป้เจอ 25 ก.ย. 2569 — โซน 2-4 เป็นหัวหน้าที่บัลลังก์ของโซนนั้นลงมาเอง ไม่ใช่ "พ่อ" ของโซน 1
          : b.kind === 'dad'   ? getLang()==='en'?`${HEAD_NAME_EN[g.zone]} intervenes — Three wrong verdicts in a row`:`${g.zone === 'th' ? 'พ่อ' : authorityOf(g.zone).title}ลงมาเอง — ตัดสินพลาดสามสำนวนติด`
          // ข้อ F.1 ชุด 15 — หัวข้อ "บอสโซน<ชื่อโซน>" ตามม็อกอัป Battle5.jpg — g.zoneDef().name
          // มีคำว่า "โซน" นำหน้าอยู่แล้ว (เช่น "โซนสุวรรณภูมิ") ต่อแค่ "บอส" ก็ได้ข้อความตรงม็อกอัปเป๊ะ
          : b.kind === 'zoneBoss' ? getLang()==='en'?`${tx(g.zoneDef().name)} · Boss`:`บอส${g.zoneDef().name}`
          : b.kind === 'frontier' ? getLang()==='en'?`Hell Frontier — Wave ${b.wave}`:`ชายแดนนรก — ระลอกที่ ${b.wave}`
          // Count the boss row too, as on the frontier team screen.
          : b.kind === 'frontierBreach' ? `${t('event.frontierBreach.title')} · ${frontierPhase(b.wave)}`
          : b.kind === 'zoneEvent' ? (() => { const ev = ZONE_EVENTS[b.zone]?.find(x => x.k === b.eventKey); return g.isFinalBattle(b) ? finalBannerLabel(b.encounter, b.wave, getLang()) : `${zoneEventText(ev?.title)}${ev?.waves ? ` · Wave ${b.wave}/${ev.waves.length}` : ''}`; })()
          : b.kind === 'devaTest' ? t('event.devaTest.title')
          : b.kind === 'prisonBreak' ? t('event.prisonBreak.title')
          : b.kind === 'mob'   ? tx('ผีบุกเข้าโซน')
          : b.kind === 'questFight' ? [tx(b.title),txName(QUEST_FIGHTS[b.questId]?.ownerName)].filter(Boolean).join(' · ')
                               : tx('วิญญาณขัดขืน'),
            { name: b.who, sub: b.sub, sp: b.sp }, {...view,choosingTarget}, act, false, fxNow,
            b.helper && Date.now() - b.helper.at < 1400 ? b.helper : null,
            '', squadMembers) +
      `<div class="pad">
        ${view.talk ? `<span class="b3-sr-only" data-battle-line>${esc(battleLine(view.talk))}</span>` : ''}
        ${b.rageTurns > 0 ? `<div class="battle-buff" role="status">🔥 ${getLang()==='en'?`Rage · Boosted attacks remaining ${b.rageTurns}`:`พลังบ้าคลั่ง · โจมตีแรงขึ้นอีก ${b.rageTurns} ครั้ง`}</div>` : ''}
        ${phase === 'you' && fxNow?.key === 'defend' ? `<div class="turnhint">🛡️ ${t('battle.defend.on')}</div>` : ''}
        ${done}
      </div>${prep}${prepLayer}${summonLayerHtml}`;
    const held = paintKeepingArena(dlg, markup, keepOld);

    // while the last arena is held over this one, its elements must not be bound or read by this paint
    const findAll = selector => held ? [...dlg.querySelectorAll(selector)].filter(el => !held.contains(el)) : dlg.querySelectorAll(selector);
    const find = selector => held ? findAll(selector)[0] || null : dlg.querySelector(selector);
    const stage = dlg.querySelector('.combat-arena');
    // Keep the covered arena on the same compositor layer when the dialog
    // reveals it. The next turn replaces this temporary opening stage.
    if (opening) stage.style.willChange='opacity';
    if (getGraphicsMode()==='performance') placePainting(stage);
    stage.dataset.battleKind = b.kind; dlg.firstElementChild.repaintLanguage=()=>{ if (!phase && !dash && !storyActive && !b.over && !b.commandBusy && g.battle===b) paint(); };
    if (storyCharge) stage.querySelector('.fig.you')?.insertAdjacentHTML('beforeend', '<i class="story-flame" aria-hidden="true"></i>');
    if (opening) yield stage;
    camera.attach(stage);
    attachChargeFx(stage.querySelector?.('.cam-world'));
    if (g.abilities?.flameCharge) warmChargeFx();
    // E7-4 (a): in the case-10 fight WATSON-03 scans when the AI Scammer Robot speaks its opening line and again at the half-way line; the scan is the same 20 frames as on the map
    if (b.eventKey === Z4S.eventKey && b.guardGuest && !b.over && g.guardActive()) {
      const seen = (watsonBattleScans.get(b) || watsonBattleScans.set(b, {}).get(b));
      if (!seen.start) { seen.start = true; playWatsonBattleScan(); } else if (b.halfSaid && !seen.half) { seen.half = true; playWatsonBattleScan(); }
    }
    // Hold the existing weather layer while the ultimate owns the frame budget.
    if (b.sceneBiome !== 'water-cave') {
      const weather = () => mountSceneAtmosphere(stage,{zone:g.zone,context:'battle',battle:b,
        paused:()=>userPaused || document.hidden || !!arenaMotion || !!ultimateStyles[skillView?.move] || ultimateActive(),
        busy:()=>!!(dash || phase)
      });
      weather();
      if (opening) yield stage;
    }
    applyDashPosition(stage);
    if (!phase) clearMoveName(); else renderMoveName();
    attachBattleFx(stage); stage.classList.toggle('fx-handled', fxHandled && !!phase);
    try { prepareSwordRing(g.weapons?.equipped); } catch (e) { /* the old arc line plays */ }   // PX2: decoded before the first blow, not during it
    // FX2a: fetch the TsubuNova sheets only for the moves this battle can actually use (the foes' skills, the lamp helpers in the slots) - nothing for a battle that has none
    try { prepareFlipbooks([...(b.foes || []).flatMap(f => (f.skills || []).map(sk => sk.id)), ...LAMP.slottedSummoners(g)]); } catch (e) { /* the move just plays without the extra layer */ }
    // HY1: the hypnosis recipe (Yama's power, or Kan in the team) has its own sheet - fetched only when this battle can cast it
    try { if (g.abilities?.hypno || g.battleCrew().some(c => c.k === 'kan')) prepareFlipbooks(['hypno']); } catch (e) { /* the old look plays */ }
    stage.insertAdjacentHTML('beforeend', acts);
    if (opening) yield stage;
    // FB3-EV5: the helper's last act is done - it goes back into the lamp (the squad member plays .is-leaving) and says its closing line; a repaint when the effect is over drops it from the team
    { const gone = b.summoned?.leaving && !b.over ? b.summoned : null, left = gone ? LAMP.SUMMON_LEAVE_MS - (Date.now() - gone.leaving) : 0;
      if (left > 0) {
        const sd = LAMP.summonerOf(gone.key), lang = getLang() === 'en' ? 'en' : 'th';
        stage.insertAdjacentHTML('beforeend', `<p class="summon-farewell" role="status" data-summon-farewell><small>${esc(lt('helper.farewell', { name:LAMP.summonerName(gone.key, lang) }))}</small>${esc(sd.say.end[lang])}</p>`);
        clearTimeout(farewellTimer); farewellTimer = setTimeout(() => { if (g.battle === b && dlg.open && !phase) paint(); }, left + 40);
      } }
    heldPicture(swordImage(battleHeroStyle(), g.weapons?.equipped));   // FB6 BA2: the slash sheet is decoded before the first swing
    const warmFire = () => prepareCastFire(battleHeroStyle(), g.weapons?.equipped);
    // Avoid decoding two additional fire sheets while the standing team
    // is being measured. A cast requested sooner still starts its own load.
    if (opening) prepare.splice(2,0,warmFire);
    else warmFire();
    if (phase === 'you' && isYamaCastFire(fxNow) && castFireLive(battleHeroStyle(), Date.now(), g.weapons?.equipped)) {
      mountBattleCastFire(stage, battleHeroStyle(), { weapon:g.weapons?.equipped, rectOf:camera.rectOf, reduced:castReduced(), onDone:() => mountBattleSwordIdle(stage, battleHeroStyle(), camera.rectOf, g.weapons?.equipped) });
    }
    else if (phase === 'you' && isYamaSwordAttack(fxNow)) {
      const rate = dash?.stop?.ally.combo ? swordContactMs(SWORD_FRAME_MS) / contactMs.judgment : 1;
      mountBattleSword(stage, battleHeroStyle(), dash?.poseAt || phaseAt, g.weapons?.equipped, rate, camera.rectOf);   // BT5: always the camera-at-rest rect (was: combo only) so the slash is not zoom x bigger than the standing picture
    }
    else if (!(dash?.chargeKey && dash.key === 'you')) mountBattleSwordIdle(stage, battleHeroStyle(), camera.rectOf, g.weapons?.equipped);   // FB2-v2: was `!phase && !b.over` — while a teammate acted / the enemy struck / the fight was over, Yama fell back to the small standing-with-book picture
    mountBattleLight(stage, b, camera.rectOf, spriteRectSync);
    breatheOnBeat(stage);   // FPS58
    // ชื่อฉากตัวทองล้วน ตามแบบ — ตัดอีโมจิ/สัญลักษณ์นำหน้าออก (⚠️ ฯลฯ)
    const sceneTitle = stage.querySelector('.ttl');
    if (sceneTitle) sceneTitle.textContent = sceneTitle.textContent.replace(/^[^\p{L}\p{N}]+/u, '');
    const meter = (value, max, type, label = '') => `<span class="battle-meter ${type}" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.max(0, Math.round(value))}"><i style="width:${Math.max(0, Math.min(100, 100 * value / (max || 1)))}%"></i></span>`;
    // Same stable back-to-front order as the visible squad; Yama is the last/front slot.
    const team = squadMembers;
    stage.insertAdjacentHTML('beforeend', `${b.over ? '' : `<button class="battle-pause" data-battle-pause aria-label="${esc(t('battle.pause'))}"><img src="img/ui/icon-pause.webp?v=dr1b1-icons" alt=""></button>`}
      ${battleTurnOrderHtml(b)}
      <div class="battle-team-hud">
        <div class="battle-team-roster">
        ${team.map(c => {
          if (c.k === 'summon') return `<button class="battle-portrait summon-portrait${c.leaving ? ' is-leaving' : ''}${view.defending?.[c.id] ? ' is-defending' : ''}" data-crew-pick="${esc(crewBattleKey(c))}" aria-label="${esc(txName(c.name))}"><img src="${esc(crewArt(c, '-profile'))}" alt=""><b>${esc(LAMP.summonerName(c.summonKey, getLang()))}</b>${summonActsHtml(c)}</button>`;   // FB3-EV5: no morale / cooldown bars - the acts it has left
          const remaining = c.k === 'guard' ? g.guardCooldown() : g.crewCooldown(c);
          const duration = specialCooldown(c);
          const fallen = (b.fallen || []).includes(c.id);
          const shownMorale = view.hurtAt && foeHurt.before?.[c.id]?.hp != null ? foeHurt.before[c.id].hp : c.morale;   // FB5-BV4: a teammate's bar drops with the blow, not with the enemy's first step
          return `<button class="battle-portrait${view.defending?.[c.id] ? ' is-defending' : ''}${fallen ? ' is-fallen' : ''}" data-crew-pick="${esc(crewBattleKey(c))}" aria-label="${esc(txName(c.name))}"${fallen ? ' aria-disabled="true" tabindex="-1"' : ''}>
            ${b.protection?.[c.id] ? `<small class="battle-protection">${tx('โล่')} ${b.protection[c.id].shield} · +${Math.round(b.protection[c.id].buff * 100)}%</small>` : ''}${view.defending?.[c.id] ? defendShieldHtml() : ''}<img src="${esc(crewArt(c, '-profile'))}" alt=""><b>${esc(txName(c.name))}</b>
            <div class="battle-numbered-meter">${meter(shownMorale, 100, 'health', t('battle.hp'))}<small>${Math.round(allyHp(g,{ ...c, morale:shownMorale }))}/${allyHpMax(g,c)}</small></div><span data-crew-ready="${esc(crewBattleKey(c))}">${meter(duration - remaining, duration, 'ready', txName(c.name))}</span>${g.isFinalBattle() && c.k !== 'guard' ? `<small>${tx(`กำลังใจ ${Math.round(c.morale)} · ฝึก ${c.upLv || 0}`)}</small>` : ''}
          </button>`;
        }).join('')}
        </div>
        <div class="battle-yama-card">
        ${battleWeaponHudHtml(b,g.weapons?.equipped)}
        <button class="battle-portrait hero${view.defending?.you ? ' is-defending' : ''}" data-crew-pick="you">${view.defending?.you ? defendShieldHtml() : ''}<img src="${esc(artUrl('hero-yama-profile') || artUrl('hero-yama'))}" alt=""><b>${esc(txName(HERO_NAME))}</b>
          <div class="battle-numbered-meter">${meter(view.youHp, view.youMax, 'health', t('battle.hp'))}<small>${Math.round(view.youHp)}/${view.youMax}</small></div>
          <div class="battle-numbered-meter">${meter(mp, g.mpMax, 'mana', t('battle.mp'))}<small>${Math.round(mp)}/${g.mpMax}</small></div>
          ${g.abilities.teamJudgment ? `<div class="battle-team-ultimate">${meter(5 - g.teamJudgmentRemaining(), 5, 'ready', tx(COMBAT_SKILLS.teamJudgment.name))}<small>${g.teamJudgmentRemaining() ? tx(`อีก ${g.teamJudgmentRemaining()} เทิร์นยามา`) : ''}</small></div>` : ''}
          ${b.protection?.you ? `<small>${tx('โล่')} ${b.protection.you.shield} · ${tx('โจมตี')} +${Math.round(b.protection.you.buff * 100)}% (${b.protection.you.attacks})</small>` : ''}
        </button>
        </div>
      </div>
      ${view.foes?.length === 1 ? (() => { const f = view.foes[0];
        // a soul that has just lost its fight: its profile card (bottom right) turns to the "scared" drawing like the figure on the field (any failure = the normal card)
        const beatenCard = g.battle?.kind === 'soul' && g.battle.over === 'win' ? soulCardForScare(g.queue.find(x => x.id === g.battle.soulId), storyFoeArt(f.sp)) : null;
        return `<div class="battle-boss-hud">
        <img src="${esc(revisedImageUrl(beatenCard || bossProfileOverride(f.sp, g.zone) || (String(f.sp ?? '').startsWith('leader-') ? storyFoeArt(f.sp) : artUrl(f.sp + '-profile') || storyFoeArt(f.sp))))}" alt="${esc(txName(f.who))}" onerror="this.onerror=null;this.src='${esc(storyFoeArt(f.sp))}'">
        <div class="battle-boss-status"><b>${esc(txName(f.who))}</b>${meter(f.hp, f.maxHp, 'health', t('battle.morale'))}<small>${esc(t('battle.morale'))} ${Math.round(f.hp)}/${f.maxHp}</small></div>
        ${f.sub ? `<p>${esc(tx(f.sub))}</p>` : ''}
      </div>`; })() : ''/* e4 (owner 13 Nov): no speech box under the enemies - demons, werewolves ... do not talk */}
    `);
    if (view.foes?.length > 1) {
      const counts = new Map(), seen = new Map();
      view.foes.forEach(f => counts.set(f.who, (counts.get(f.who) || 0) + 1));
      stage.querySelectorAll('.foe-group [data-foe-id]').forEach((el, i) => {
        const f = view.foes[i], number = (seen.get(f.who) || 0) + 1;
        seen.set(f.who, number);
        const name = counts.get(f.who) > 1 ? `${txName(f.who)} ${number}/${counts.get(f.who)}` : txName(f.who);
        el.querySelector('.plate b').textContent = name;
        el.setAttribute('aria-label', `${name} ${Math.round(f.hp)}/${f.maxHp}`);
      });
    }
    if (previousFaces.length) {
      for (const img of stage.querySelectorAll(portraits)) {
        // A repeated foe needs a separate node for every turn slot.
        const i = previousFaces.findIndex(old => old.isEqualNode(img));
        if (i >= 0) img.replaceWith(previousFaces.splice(i,1)[0]);
      }
    }
    // 28A: ปุ่มจบศึก (data-fin) ตอนชนะ ย้ายออกจากกล่อง .pad ตามภาพที่คุณเป้ชี้
    //  - วิญญาณขัดขืนตัวเดียว (ลากเข้าสถานี) → ลอยเหนือหัววิญญาณเป้าหมาย (ผูกกับ .fig.foe จึงตามตัวไปทุกขนาดจอ)
    //  - ศึกหลายตัว (วิญญาณแหกคุก/ระลอกชายแดน → กลับไปคุมโซน) → กลางล่างเหนือแถบ HUD ไม่ทับกล่องผลรางวัล
    // ปุ่มยังเป็น [data-fin] ตัวเดิม handler ด้านล่างผูกด้วย dlg.querySelector จึงทำงานเหมือนเดิม
    // ชุด 29C ข้อ 6 — ปุ่ม "กลับไปคุมโซน" ของศึกที่กลับสู่แผนที่ (ผีบุก · เทวดาทดสอบ · แหกคุก · ชายแดนบุก) ต้องอยู่กลางจอ
    // ใหญ่ระดับปุ่มหลัก ไม่ใช่ปุ่มเล็กมุมล่างที่ทับ/ชิดกล่องผลกับแถบ HUD (ภาพจากคุณเป้ 2 ต.ค. 2569)
    // ชุด 30B ข้อ 6 — ศึกอีเวนต์โซน 2–4 ที่ชนะ (ปุ่ม "รับรางวัล" ระลอกสุดท้าย) ก็อยู่กลางจอเหมือนกัน ไม่ทับป้ายมุมล่าง
    const returnsToZone = ['devaTest', 'frontierBreach', 'prisonBreak', 'questFight'].includes(b.kind) || (['mob', 'zoneEvent'].includes(b.kind) && b.over === 'win');
    const finRow = b.over === 'win' || (b.over && returnsToZone) ? find('[data-fin]')?.closest('.row') : null;
    if (finRow) {
      const multi = view.foes?.length > 1;
      const foeFig = !multi && b.kind === 'soul' ? stage.querySelector('.fig.foe') : null;
      if (foeFig) { finRow.classList.add('fin-float', 'fin-foe'); foeFig.appendChild(finRow); }
      else if (multi || returnsToZone) { finRow.classList.add('fin-float', 'fin-center', 'fin-main'); stage.appendChild(finRow); }
      // H2 (คุณเป้ 10 ต.ค.): "เก็บไอเท็มที่ตกอยู่" ของศึกชายแดนเดิมค้างอยู่ขวาล่างข้างการ์ดศัตรู → ยกขึ้นเหนือแถวการ์ด
      // อยู่ในพื้นว่างระหว่างยมบาทกับศัตรู (ตำแหน่งดู .fin-above-cards ใน flow29c.css) ไม่บังตัวละคร
      // I1-B ข้อ 4 — ย่อปุ่มลง ~78% และย้ายไป "กลางด้านล่างของสนาม" (ช่องว่างระหว่างการ์ดทีมซ้ายกับการ์ดศัตรูขวา) ไม่ทับการ์ดตัวละคร/ศัตรู
      else if (b.kind === 'frontier') {
        finRow.classList.add('fin-float', 'fin-center', 'fin-main', 'fin-above-cards'); stage.appendChild(finRow);
        // CSS วางกลางล่างเป็นค่าตั้งต้น · วัดการ์ด HUD ที่อยู่แถวเดียวกับปุ่มจริง แล้วจัดกลางในช่องว่างระหว่างกัน (จำนวนทีม/ขนาดจอเปลี่ยนการ์ดกว้างไม่เท่ากัน)
        const placeFin = () => {
          if (!finRow.isConnected) return;
          const area = stage.getBoundingClientRect(), fr = finRow.getBoundingClientRect();
          if (!area.width || !fr.width) return;
          const rel = r => ({ l:r.left - area.left, r:r.right - area.left, t:r.top - area.top, b:r.bottom - area.top });
          const cards = [...stage.querySelectorAll('.battle-team-hud .battle-portrait, .battle-boss-hud, .battle-scene-talk')].map(e => rel(e.getBoundingClientRect()));
          // ตัวละครบนสนามก็ไม่ควรโดนทับ — ใช้กรอบรูปที่หดเข้า 15% ข้างละด้าน (img มีขอบโปร่งใส) เป็นสิ่งกีดขวางด้วย
          const sprites = [...stage.querySelectorAll('.fig img:not(.fx), .battle-squad img')].map(e => rel(camera.rectOf(e, 'settled')))
            .map(r => ({ l:r.l + (r.r - r.l) * 0.15, r:r.r - (r.r - r.l) * 0.15, t:r.t, b:r.b }));
          const obstacles = [...cards, ...sprites].filter(r => r.r > r.l);
          const best = placeFinButton({ area:{ w:area.width, h:area.height }, btn:{ w:fr.width, h:fr.height }, obstacles });
          finRow.style.left = `${best.x}px`; finRow.style.bottom = `${area.height - best.y}px`; finRow.style.top = 'auto';
        };
        placeFin(); requestAnimationFrame(placeFin); setTimeout(placeFin, 260);
        if (typeof ResizeObserver === 'function') new ResizeObserver(placeFin).observe(stage);
      }
    }
    // ชุด 29C ข้อ 7 — ยมทูตฝ่ายเราสูงใกล้เคียงยมบาทน้อย (วัดจากความสูงตัวจริงของภาพ ไม่ใช่ค่าตายตัว) · ทุกโซน ทุกยมทูตรวมยักษ์ทวารบาล
    applyHealFx();
    const formationTurn = !b.over && !prepOn ? g.currentBattleTurn() : null;
    const currentActor = formationTurn?.side==='ally' ? g.battleActors().find(a=>a.id===formationTurn.id) : null;
    const activeKey = dash?.side === 'you' ? dash.key : currentActor ? (currentActor.id==='you'?'you':crewBattleKey(currentActor)) : null;
    if(activeKey!==formationMotion.activeKey){
      formationMotion.previousKey=formationMotion.activeKey;
      formationMotion.activeKey=activeKey;formationMotion.changedAt=Date.now();
    }
    // O2: Yama's own melee (sword slash / flame charge) lunges at the enemy too. Only the crew branch used to set attackKey,
    // and the old .fig.lunge keyframes are overridden by the formation-member rules, so Yama never moved toward the target.
    formationMotion.attackKey=phase==='you'&&fxNow?.crew&&fxNow?.key!=='health'&&fxNow?.key!=='defend'
      ? crewBattleKey(g.battleActors().find(c=>c.id===b.actorId)||b.helper||{})
      : phase==='you'&&!fxNow?.crew&&fxNow?.side==='foe'&&['atk','flameCharge'].includes(fxNow?.action) ? 'you' : null;
    if (dash || skillView) formationMotion.attackKey = null;
    const fitTeam = () => stage._battleSpriteFit = fitBattleSprites(stage, heroFace(), 0, formationMotion).then(result => {
      if (!stage.isConnected) return result;
      // A late image (notably Nira's idle cell) can change the formation step
      // after launch. Correct only an overrun, never chase a recoiling foe.
      if (result && dash?.stop && !dash.stop.ally.combo && dash.posed && !dash.returning) {
        const { ally, tgtFoeId, delta, restLeft } = dash.stop;
        const src = fxRectSync(allyImg(dash.key)), tgt = fxRectSync(foeImg(tgtFoeId));
        if (src && tgt) {
          // FB8 FT2: a stop taken from the painted outlines keeps them - only a formation step that pushed the runner on is taken back (the box rule pulled it short)
          const correction = restLeft != null ? restLeft + delta.x - src.l : planDash(src, tgt, 8, ally).x;
          if (correction < -.5) { delta.x += correction; dash.position.x = delta.x; }
        }
      }
      applyDashPosition(stage);
      stage._combatResize?.();
      return result;
    });
    for (const foe of view.foes || []) {
      const key = 'foe:' + foe.id;
      const state = koPhase(koTrackOf(b), key, foe.hp <= 0, Date.now());
      if (state !== 'fall') continue;
      const root = stage.querySelector(`[data-foe-id="${CSS.escape(String(foe.id))}"]`);
      if (root) {
        root.classList.add('foe-falling');
        root.style.setProperty('--fall-delay', (koSince(b,key) - Date.now()) + 'ms');
      }
    }
    if (opening) yield stage;
    const souls = typeof fadeSoulBodies === 'function' ? fadeSoulBodies(b, view) : [];   // PX3
    mountNiraCombatSprite(stage,g.zone,b,phase,fitTeam,()=>{const at=foeFlinchAt();if(at!=null)return at;const cut=dlg.querySelector('.action-cutscene');return cut?Date.now()+Math.max(0,Math.round(ACTION_CUT_MS*.88)-(Date.now()-phaseAt)):0;},dash?.poseAt || phaseAt || Date.now());
    fitTeam();
    aimFoeLunge();   // FB3-BT8a: every repaint builds fresh elements (the animation restarts), so the measured distance is handed to them each time, after the layout is back
    if (typeof warmGhosts === 'function') warmGhosts(b, view);
    for (const soul of souls) sendSoulUp(b, soul);
    if (dash) stage.querySelectorAll('.lunge').forEach(el => el.classList.remove('lunge'));
    cameraSync(b, !!(b.over || prepOn || (b.devaStrike && !phase)), activeKey);
    // FB8-T3: Kuroha's arrival - no commands, no enemy turn; it starts once Yama's blow has been played out
    if (b.devaStrike) {
      devaThrowFoes(stage);
      if (devaScene || (!phase && !dash && !skillView)) startDevaStrike(stage, b);
    }
    const posed = Promise.all([stage._battleSpriteFit, whenPoseCatalogReady()]).then(([, animSprites]) => {
      if(!stage.isConnected)return;
      // O2 A/E: when a full-screen cutscene card covers the arena (boss ultimate, Yama's/crew's special), the hurt poses used to play
      // underneath it and were over by the time the card faded. Hold them until the card is nearly gone (it fades from ~88%).
      const hurtHold=dlg.querySelector('.action-cutscene')?Math.max(0,Math.round(ACTION_CUT_MS*.88)-(Date.now()-phaseAt)):0;
      const hurtStart=()=>hurtHold>0?Date.now()+hurtHold:phaseAt;
      const flinchStart=()=>foeFlinchAt()??hurtStart();   // FA2b: our side's flinch (see foeFlinchAt)
      // FX5: teammates whose health / morale is gone lie down (drawn `:ko` pose when the catalog has it, else a temporary tilt - see battle-ko.js)
      const koNow = Date.now(), koTrack = koTrackOf(b), koInfo = new Map();
      for (const c of [...g.battleActors(), ...g.battleFallen()]) {
        const isKo = c.id === 'you' ? b.youHp <= 0 : (c.morale ?? 100) <= 0 || (b.fallen || []).includes(c.id);
        const phase = koPhase(koTrack, c.id, isKo, koNow);
        const key = allyPoseKey(c, 'ko');
        const root = c.id === 'you' ? stage.querySelector('.fig.you') : stage.querySelector(`.battle-squad [data-crew-pick="${crewBattleKey(c)}"], .fig.helper[data-crew-pick="${crewBattleKey(c)}"]`);
        const pose = !!key && hasKoPose(key, animSprites);
        koInfo.set(c.id, { phase, pose, key });
        if (root) { root.classList.remove('ko-fall', 'ko-down', 'ko-rise'); const cls = koClass(phase); if (cls && !pose) root.classList.add(cls); root.dataset.ko = phase; }
      }
      const entries=[], hits=new Set([
        ...(b.dmg?.enemyHits||[]).filter(h=>h.damage>0).map(h=>h.id),
        ...(b.dmg?.hitActors||[]).map(a=>a.id),b.dmg?.hitActor?.id,
        ...(b.dmg?.crew>0?[b.dmg?.targetActorId]:[])
      ].filter(Boolean));
      const poseActors = [...g.battleActors(), ...g.battleFallen()];
      if (dash?.actor && !poseActors.some(c => c.id === dash.actor.id)) poseActors.push(dash.actor);
      if (dash?.chargeKey) {
        const runner = dash;
        entries.push({root:dashRoot(), key:runner.chargeKey, mode:'charge', elapsed:() => runner.chargeMs});
      }
      for(const c of poseActors){
        if (dash?.chargeKey && dash.actor.id === c.id) continue;
        if(c.id==='you')continue;
        // Nira's other poses are drawn by mountNiraCombatSprite; only her lying-down picture (F8, `crew:<zone>:nira:ko` in the pose manifest) goes through this list
        if(c.k==='nira'&&!(koInfo.get(c.id)?.pose&&['fall','down'].includes(koInfo.get(c.id)?.phase)))continue;
        const key=crewBattleKey(c),root=stage.querySelector(`.battle-squad [data-crew-pick="${key}"], .fig.helper[data-crew-pick="${key}"]`);
        if (c.summoned) {
          // Only the ordinary dash uses a DOM atlas. The special owns its FX canvas.
          const attack = summonAttack(c.summonKey);
          if (attack && fxNow?.action === 'helper:attack' && dash?.posed && !dash.returning && !matchMedia('(prefers-reduced-motion: reduce)').matches)
            entries.push({root,key:attack.sheet,mode:attack.mode,face:attack.face,startedAt:dash.poseAt,returnToStand:true,memo:(dash.poseMemo ||= {})});
          continue;
        }
        const actingId = dash?.actor?.id || b.helper?.id || b.actorId;
        const attacking=(!dash||dash.posed)&&phase==='you'&&fxNow?.crew===c.k&&actingId===c.id&&fxNow?.key!=='defend';
        const ko=koInfo.get(c.id), koMode=ko?.pose&&(ko.phase==='fall'||ko.phase==='down');
        const mode=koMode?'ko':phase==='foe'&&hits.has(c.id)?'hurt':attacking?'attack':'idle';
        const atlasKey=allyPoseKey(c,mode);
        // Musashi has drawn attack/hurt/KO cels, but stands in his
        // original picture. Never block reveal on a non-existent idle cel.
        if (mode==='idle' && !poseRecord(animSprites,atlasKey,mode)?.modes?.idle) {
          if (atlasKey==='foe:char-musashi-asia') entries.push({root,key:atlasKey,standingOnly:true});
          continue;
        }
        const memo = mode === 'attack' && dash?.posed ? (dash.poseMemo ||= {}) : undefined;   // FB8 FT1: every cell of the blow is shown
        entries.push({root,key:atlasKey,bodyHeights:ALLY_BODY_HEIGHT[atlasKey],memo,face:teamAtlasFace(atlasKey,mode),mode,startedAt:mode==='ko'?koSince(b,c.id):mode==='idle'?key.length*271:mode==='hurt'?flinchStart():(dash?.poseAt||(crewCast.phaseAt===phaseAt?crewCast.at:phaseAt))});
      }
      if(koInfo.get('you')?.pose&&['fall','down'].includes(koInfo.get('you').phase))entries.push({root:stage.querySelector('.fig.you'),key:koInfo.get('you').key,mode:'ko',startedAt:koSince(b,'you')});
      else if(phase==='foe'&&b.dmg?.you>0&&!foeHurtLate())entries.push({root:stage.querySelector('.fig.you'),key:`yama:${battleHeroStyle()}`,weapon:g.weapons?.equipped,mode:'hurt',startedAt:flinchStart()});
      else if(phase==='foe'){   // FPS57: the blow has not landed yet - patchHurt plays his flinch on this arena
        entries.push({root:stage.querySelector('.fig.you'),key:`yama:${battleHeroStyle()}`,mode:'hurt',standingOnly:true});
        void warmAnimatedSprite(`yama:${battleHeroStyle()}`,'hurt').catch(()=>{});
        for(const c of g.battleActors()){const key=c.id!=='you'&&c.k!=='nira'&&allyPoseKey(c,'hurt');if(key&&poseRecord(animSprites,key,'hurt')?.modes?.hurt)void warmAnimatedSprite(key,'hurt').catch(()=>{});}
      }
      const attacker=b.dmg?.counterFoeId||(currentTurn?.side==='foe'?currentTurn.id:null);
      for(const root of stage.querySelectorAll('.fig.foe')){
        const image=root.querySelector('img:not(.fx)');
        if(!image)continue;
        // FA2: the pose key comes from the STANDING picture of this enemy (data-standing-src), not from the <img> on screen - a beaten soul shows its "scared" drawing there
        const id=root.dataset.foeId,keys=foeCombatKeys(foeStandingOf(root),b.zone||g.zone,root.dataset.controlled==='1');
        if(root.classList.contains('down')){
          const pick=resolveFoePose(animSprites,keys,['ko']);
          if(pick){root.classList.add('foe-ko-atlas');entries.push({root,key:pick.key,mode:'ko',face:foePoseFace(pick,foeAtlasFace),startedAt:koSince(b,'foe:'+id),bodyHeights:FOE_SIDE_CREW_BODY_HEIGHT[pick.key]});}
          else root.classList.add('foe-ko-fallback');
          continue;
        }
        const attacking=phase==='foe'&&(!dash||dash.posed)&&(!attacker||id===attacker),mine=b.dmg?.counterFoeId===id;   // the move / ultimate on the battle belongs to the foe that just acted
        const modes=foeModeChain({struck:root.classList.contains('struck'),attacking,skill:mine?foeSkillOf(b,id):null,ultimate:mine?b.ultimate:null});
        const pick=resolveFoePose(animSprites,keys,modes);
        if(!pick){
          // Several small monsters have hurt cells but no idle sheet.
          // Measure their standing foot now, before the first contact.
          const hurt=resolveFoePose(animSprites,keys,['hurt','ko']);   // FX2: ko too - patchContact lays it down without a repaint
          if(hurt)entries.push({root,key:hurt.key,standingOnly:true});
          continue;
        }
        const {key,mode}=pick,wail=mode==='group'&&!!b.ultimate?.noCard;
        entries.push({root,key,mode,face:foePoseFace(pick,foeAtlasFace),bodyHeights:FOE_SIDE_CREW_BODY_HEIGHT[key],memo:dash?.posed&&dash.side==='foe'&&dash.key===id&&mode!=='idle'&&mode!=='hurt'?(dash.poseMemo||={}):undefined,startedAt:mode==='idle'?key.length*331:mode==='hurt'?hurtStart():foeActionStart(pick,wail),...(mode==='idle'||mode==='hurt'?{}:{settle:0})});   // FA2c: a drawn move ends on its last frame, then the foe stands again (combat-sprites.js `settle`)
      }
      // combat-sprites.js (Codex, read-only) measures roots with getBoundingClientRect(); while the camera is zoomed that rect is scaled, so hand it
      // roots whose rect is the un-zoomed one (everything else passes straight through to the real element)
      const camRoot=el=>el&&new Proxy(el,{get:(t,k)=>k==='getBoundingClientRect'?()=>camera.rectOf(t):typeof t[k]==='function'?t[k].bind(t):t[k],set:(t,k,v)=>{t[k]=v;return true;}});
      const align = dash?.posed && dash.stop?.ally.combo
        ? alignCombo(dashRoot(), foeImg(dash.stop.tgtFoeId)?.closest('.fig.foe')) : null;
      const mounted = mountCombatSprites(stage,entries.map(e=>({...e,root:camRoot(e.root)})),align);
      if (stage._placeTags) { const place = () => stage._placeTags?.(); requestAnimationFrame(() => requestAnimationFrame(place)); setTimeout(place, 320); }   // FB6 EV10: again once the pose canvases are drawn
      return mounted;
    });
    releaseWhenReady(held, stage, posed);
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => {
        if (!stage.isConnected) return ro.disconnect();
        // Observation fires once even without a resize. The first fit may
        // still be waiting for art, and will read the current size itself.
        if (!stage._fitSize) return;
        const {width, height} = stage.getBoundingClientRect();
        if (width !== stage._fitSize.width || height !== stage._fitSize.height) fitTeam();
      });
      ro.observe(stage);
    }
    stage.querySelector('[data-battle-pause]')?.addEventListener('click', () => openPause(true));
    stage.querySelector('[data-arena-settings]').title = t('battle.settings');
    stage.querySelector('[data-arena-settings]').setAttribute('aria-label', t('battle.settings'));

    // แก้รอบ 1 ข้อ C ชุด 13 — เปิดหน้าต่างเดิม (พ่อค้า/นิรา) ตรง ๆ ไม่ต้องมี callback "กลับมาหน้าเตรียมศึก"
    // เพราะ battle ยังไม่จบ (b.over ยังเป็น null) ตัวเฝ้า battleUI ที่ท้ายไฟล์เปิดฉากนี้กลับให้เองอัตโนมัติ
    // ทันทีที่ merchant/nira ปิด (เหมือนที่คอมเมนต์บนสุดของไฟล์อธิบายไว้แล้วสำหรับกรณีทั่วไป)
    dlg.querySelector('[data-event-prep="merchant"]')?.addEventListener('click', () => openMerchant());
    dlg.querySelector('[data-event-prep="nira"]')?.addEventListener('click', () => openTeamManage());
    bindPrepItems(dlg, 'prep', () => { paint(); refresh(); });
    dlg.querySelector('[data-prep-pause]')?.addEventListener('click', () => openPause(true));
    dlg.querySelector('[data-prep-hide]')?.addEventListener('click', () => { prepHidden = true; paint(); });
    dlg.querySelector('[data-prep-show]')?.addEventListener('click', () => { prepHidden = false; paint(); });
    findAll('[data-prep-go]').forEach(prepGo => prepGo.onclick = () => { if (rest ? g.advanceZoneEventWave(true) : g.startBossFight()) { prepHidden = false; sfx('gong'); paint(); refresh(); } });
    bindCommandPress(stage);
    if (!find('.battle9-menu')) bindCommandWheel(dlg);
    findAll('[data-crew-pick]').forEach(el => {
      el.setAttribute('aria-pressed', String(el.dataset.crewPick === (isYama ? 'you' : crewBattleKey(actor))));
      el.setAttribute('aria-disabled', String(!!phase));
      if (el.tagName === 'BUTTON') el.disabled = !!phase;
      const activate = () => {
        if (phase) return;
        const key = el.dataset.crewPick;
        const chosen = g.battleActors().find(c => c.id === key || (c.k === 'guard' ? 'guard' : crewBattleKey(c)) === key)
          || (pending === 'phoenixFeather' ? g.phoenixTargets().find(c => c.id === key || (c.k === 'guard' ? 'guard' : crewBattleKey(c)) === key) : null);   // the feather's receiver is a fallen teammate
        if (needsReceiver && chosen) {
          const reason = pending === 'phoenixFeather' ? g.phoenixWhy(chosen.id) : pending === unlockedSkill ? '' : pending === special ? ((chosen.id === 'you' ? b.youHp >= b.youMax : chosen.morale >= 100) ? 'Full' : '') : g.battleRecipientWhy(pending, chosen.id);
          if (!reason) {b.commandRecipient=chosen.id;executeCommand(pending,chosen.id);}
          return;
        }
        if (chosen && g.selectBattleActor(chosen.id)) { commandMenuOpen = true; paint(); }
      };
      // L2: only teammates who can actually receive it light up (same "เลือกเป้าหมาย" tag as the enemy side); the others dim
      const recipient = needsReceiver && !phase ? ([...g.battleActors(), ...(pending === 'phoenixFeather' ? g.phoenixTargets() : [])].find(c => c.id === el.dataset.crewPick || (c.k === 'guard' ? 'guard' : crewBattleKey(c)) === el.dataset.crewPick)) : null;
      const why = recipient ? (pending === 'phoenixFeather' ? g.phoenixWhy(recipient.id) : pending === unlockedSkill ? '' : pending === special ? ((recipient.id === 'you' ? b.youHp >= b.youMax : recipient.morale >= 100) ? 'Full' : '') : g.battleRecipientWhy(pending, recipient.id)) : '';
      el.classList.toggle('choose-recipient', !!recipient && !why);
      el.classList.toggle('recipient-off', !!recipient && !!why);
      if (recipient && !why && !el.classList.contains('battle-portrait')) el.insertAdjacentHTML('beforeend', `<span class="target-prompt">${getLang() === 'en' ? 'Choose target' : 'เลือกเป้าหมาย'}</span>`);
      el.onclick = activate;
      el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } };
    });
    function bindFoeTargets(pending, choosingTarget) {
      const selectedId = selectedVisibleFoeId({...view, choosingTarget});
      stage._placeTags = null;
      findAll('[data-foe-id]').forEach(el => {
        const foe = b.foes.find(f => f.id === el.dataset.foeId);
        const selected = !!foe && foe.id === selectedId;
        el.classList.toggle('selected', selected);
        el.classList.toggle('is-target', selected);
        el.setAttribute('aria-current', String(selected));
        el.querySelector('.target-prompt')?.remove();
        const available = !!(choosingTarget && foe && foe.hp > 0 && !b.over && !phase);
        el.classList.toggle('choose-target', choosingTarget && available);
        el.setAttribute('aria-disabled', String(!available));
        if (choosingTarget && available) {
          el.querySelector('.target-arrow')?.remove();
          el.insertAdjacentHTML('beforeend', `<span class="target-prompt">${getLang() === 'en' ? 'Choose target' : 'เลือกเป้าหมาย'}</span>`);
        }
        const activate = () => {
          if (!available || phase || !g.selectFoe(el.dataset.foeId)) return;
          if (choosingTarget) {b.commandTarget=el.dataset.foeId;executeCommand(pending,'you');}
          else paint();
        };
        el.onclick = activate;
        if (el.tagName !== 'BUTTON') el.onkeydown = e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
        };
      });
      // FB6 EV10: the tag sits just above the DRAWN figure of each enemy (the box of a tall enemy is much lower than its picture), never outside the frame
      if (choosingTarget && !phase) {
        stage._placeTags = () => {
          if (!stage.isConnected || !stage._placeTags) return;
          const frame = camera.rectOf(stage), top = frame.top + 4, queue = stage.querySelector('.timeline-next');
          const q = queue ? camera.rectOf(queue) : null;
          const positions = [];
          for (const root of stage.querySelectorAll('.fig.foe.choose-target')) {
            const tag = root.querySelector('.target-prompt'), still = spriteRectSync(root.querySelector('img:not(.fx)'));
            const head = poseTop(root.querySelector('canvas.combat-pose-atlas'), camera.rectOf) || still;
            if (!tag || !head) continue;
            const box = camera.rectOf(root), w = tag.offsetWidth, h = tag.offsetHeight;
            const mid = Math.max(frame.left + w / 2 + 4, Math.min(frame.right - w / 2 - 4, (head.l + head.r) / 2));
            const floor = q && mid + w / 2 > q.left && mid - w / 2 < q.right ? q.bottom + 4 : top;
            positions.push([tag, { bottom:'auto', left:`${mid - box.left}px`, top:`${Math.max(floor, head.t - h - 6) - box.top}px` }]);
          }
          for (const [tag, style] of positions) Object.assign(tag.style, style);
        };
        stage._placeTags();
        stage._battleSpriteFit?.then(() => stage._placeTags?.());
      }
    }
    bindFoeTargets(pending, choosingTarget);

    const wheel = find('.actor-wheel');
    const anchor = stage.querySelector(`.fig[data-crew-pick="${isYama ? 'you' : crewBattleKey(actor)}"], .battle-squad [data-crew-pick="${isYama ? 'you' : crewBattleKey(actor)}"]`);
    if (wheel?.classList.contains('battle9-menu')) {
      const attack = wheel.querySelector('[data-command="attack"]');
      if (attack && !commandPanel && (!pending || pending === attack.dataset.primaryAction)) {
        stage._beginAttack = key => {
          if (!wheel.isConnected || !wheel.classList.contains('targeting') ||
              key !== activeKey || stage.dataset.formation !== 'perspective' || b.over) return false;
          bindFoeTargets(null,false);
          wheel.remove();
          stage.classList.add('fx-handled');
          syncAttackTargets = null;
          return true;
        };
        syncAttackTargets = () => {
          if (!wheel.isConnected || g.battle !== b || b.commandBusy || phase || dash || b.over ||
              commandPanel || (b.command && b.command !== attack.dataset.primaryAction)) return false;
          wheel.classList.toggle('targeting', !!b.command);
          attack.setAttribute('aria-pressed', String(!!b.command));
          bindFoeTargets(b.command, !!b.command);
          return true;
        };
      }
      const setCommand = action => { selectBattleCommand(b,action,segments.find(v=>v.action===action)?.label.split(' / ')[0]);refreshCommand(); };
      wheel.querySelectorAll('[data-command]').forEach(button => button.onclick = () => {
        if(phase||button.disabled)return;
        if(button.dataset.command==='summon'){commandPanel=null;g.cancelBattleCommand();summonLayer=true;summonPick=null;paint();return;}   // T4: opens the "อัญเชิญ" window
        if(button.dataset.primaryAction){commandPanel=null;
          const action=button.dataset.primaryAction;
          if(action==='defend'||(action==='helper:move'&&helperMoveNeedsNoTarget()))executeCommand(action,'you');   // FB3-EV5: a group / team move of a lamp helper has no target to pick
          else if(b.command===action){g.cancelBattleCommand();refreshCommand();}       // L2: same button again = cancel
          else setCommand(action);}
        else {g.cancelBattleCommand();commandPanel=commandPanel===button.dataset.command?null:button.dataset.command;paint();}
      });
      wheel.querySelectorAll('.command-options').forEach(pane=>pane.querySelectorAll('.orb-choice').forEach((button,i)=>button.style.setProperty('--choice-index',i)));
      const placeMenu = async () => {
        await stage._battleSpriteFit;
        if(!wheel.isConnected||!anchor)return;
        const area=stage.getBoundingClientRect(),sprite=anchor.querySelector('img:not(.fx)');
        // K5: measure what must stay readable (enemies, their name/HP plates, boss HUD) and what we would rather not cover.
        const loc=r=>({l:r.l-area.left,t:r.t-area.top,r:r.r-area.left,b:r.b-area.top});
        const box=el=>{const r=camera.rectOf(el,'settled');return r.width&&r.height?loc({l:r.left,t:r.top,r:r.right,b:r.bottom}):null;};   // M1: where it will be once the camera settles
        const sprites=async sel=>(await Promise.all([...stage.querySelectorAll(sel)].map(async img=>{
          if (img.parentElement?._giantLimits) return img.parentElement._giantLimits.bounds;
          const r=await battleSpriteRect(img,'settled').catch(()=>null);
          return r&&r.r-r.l>=4&&r.b-r.t>=4?loc(r):box(img);
        }))).filter(Boolean);
        // L2: the actor's own teammates are obstacles too (hard) — the menu opens beside the actor but never on top of another ally.
        const allyEls=[...new Set(stage.querySelectorAll('.fig.you img:not(.fx), .battle-squad img:not(.fx), .formation-member img:not(.fx)'))].filter(img=>img!==sprite);
        await Promise.all(anchor.getAnimations({subtree:true}).filter(a=>Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a=>a.finished.catch(()=>{})));   // measure the stepped-out position, not mid-animation
        const rect=await battleSpriteRect(sprite,'settled');if(!wheel.isConnected)return;
        const [foeSprites,allySprites]=await Promise.all([sprites('.fig.foe img:not(.fx)'),Promise.all(allyEls.map(async img=>{const r=await battleSpriteRect(img,'settled').catch(()=>null);return r&&r.r-r.l>=4&&r.b-r.t>=4?loc(r):box(img);})).then(a=>a.filter(Boolean))]);
        if(!wheel.isConnected)return;
        const hard=[...foeSprites,...allySprites,...[...stage.querySelectorAll('.fig.foe .plate, .battle-boss-hud')].map(box)].filter(Boolean);
        const soft=[...[...stage.querySelectorAll('.battle-team-hud, .battle-scene-talk, .battle-timeline')].map(box)].filter(Boolean);
        wheel.style.removeProperty('width');
        const pane=wheel.querySelector('.command-options.is-open');
        const confirm=wheel.querySelector('.battle9-confirm:not([hidden])');
        if(pane){pane.style.removeProperty('top');pane.style.removeProperty('left');pane.style.removeProperty('max-height');pane.style.removeProperty('width');}
        if(confirm){confirm.style.removeProperty('top');confirm.style.removeProperty('left');confirm.style.removeProperty('right');confirm.style.removeProperty('width');}
        const naturalW=wheel.offsetWidth,menuHeight=wheel.offsetHeight;
        // The skewed first-level rows extend left of their layout box. Leave a
        // full sprite-safe gutter so the menu never covers Yama/Nira.
        const left0=Math.min(Math.max(8,area.width-naturalW-8),Math.max(8,rect.r-area.left+44));
        let left=left0;
        // BATTLE-LABEL-390: the squad cards are not an obstacle sprite; on a phone with one foe the last row ("หนี") used to hang over the top of the cards. Stop above them.
        const hudEl=stage.querySelector('.battle-team-hud'),hudTop=hudEl?hudEl.getBoundingClientRect().top-area.top-6:Infinity;
        const bounds={l:6,t:6,r:area.width-6,b:Math.max(area.height*.5,Math.min(area.height-12,hudTop))};
        const maxY=Math.max(12,area.height*.83-menuHeight);
        const top0=Math.max(Math.min(area.height*.36,maxY),Math.min(maxY,rect.t-area.top+12));
        // K5: the stepped rows reach ~36px past the column width. Keep them clear of enemy sprites/plates/HP bars:
        // narrow the column first, then drop it below the enemy row if the actor is hemmed in.
        const widths=[...new Set([naturalW,Math.min(naturalW,168),Math.min(naturalW,132)])];
        // O2: on a phone the gap between the squad and the enemy is narrower than the menu, so the column used to land on top of the
        // enemy (hard obstacle, but nowhere else to go). Also offer "under the squad, at the left edge".
        const narrowStage=area.width<=520;
        const ys=[top0,...hard.map(r=>r.b+6),...(narrowStage?allySprites.map(r=>Math.round(r.b+6)):[]),bounds.b-menuHeight];
        let menuPlan=null;
        // L2: besides "right of the actor", try "right of each teammate" so the menu clears the whole squad.
        const lefts=[...new Set([left0,...allySprites.map(r=>Math.round(r.r+44))])].filter(x=>x>=left0-0.5&&x<=Math.max(8,area.width-naturalW-8));
        if(narrowStage&&!lefts.includes(8))lefts.push(8);
        for(const w of widths)for(const x of lefts){
          const plan=planPlacement({size:{w:w+36,h:menuHeight},bounds,hard,soft,minH:menuHeight,
            candidates:ys.map(y=>({key:w,x,y,penalty:Math.abs(y-top0)*3+(naturalW-w)*40+Math.abs(x-left0)*1.5}))});
          if(plan&&(!menuPlan||plan.cost<menuPlan.cost))menuPlan=plan;
        }
        if(menuPlan)left=menuPlan.x;
        const menuWidth=menuPlan?menuPlan.key:naturalW,top=menuPlan?menuPlan.y:top0;
        if(menuWidth!==naturalW)wheel.style.setProperty('width',`${menuWidth}px`,'important');
        wheel.style.setProperty('--menu-x',`${left}px`);wheel.style.setProperty('--menu-y',`${top}px`);
        wheel.classList.remove('submenu-left');
        const apply=(el,plan)=>{el.style.left=`${plan.x-left}px`;el.style.top=`${plan.y-top}px`;el.style.right='auto';};
        if(pane){
          const command=wheel.querySelector(`[data-command="${pane.dataset.options}"]`);
          const natW=pane.offsetWidth,h=pane.offsetHeight,cmdTop=top+command.offsetTop;
          const preferredTop=pane.dataset.options==='item'?Math.min(bounds.b-h,Math.max(cmdTop,area.height*.48)):cmdTop;
          const ys=[preferredTop,bounds.b-h,...hard.flatMap(r=>[r.b+10,r.t-h-10])];
          // Narrower widths (names ellipsize) before moving away from the tab it belongs to.
          let best=null;
          const minW=Math.min(natW,pane.dataset.options==='power'?215:265);   // item rows carry a wide stock note, keep names readable
          for(const w of [...new Set([natW,minW])]){
            const candidates=ys.flatMap(y=>[
              {key:'right',x:left+menuWidth-12+command.offsetLeft,y,penalty:Math.abs(y-preferredTop)*3+(natW-w)*2},
              {key:'left',x:left+command.offsetLeft+12-w,y,penalty:Math.abs(y-preferredTop)*3+400+(natW-w)*2}]);
            const plan=planPlacement({size:{w,h},candidates,hard,soft,bounds});
            if(plan&&(!best||plan.cost<best.plan.cost))best={plan,w};
          }
          if(best){apply(pane,best.plan);pane.style.setProperty('max-height',`${Math.floor(best.plan.h)}px`);pane.style.width=`${best.w}px`;pane.dataset.place=best.plan.key;}
        }
        if(confirm){
          // Thin hint strip: below the menu if it fits, else beside it; narrower on phones.
          const rowsR=left+menuWidth+40,ownRows={l:left,t:top,r:rowsR,b:top+menuHeight};
          let best=null;
          for(const w of [...new Set([Math.max(menuWidth,200),170])]){
            confirm.style.width=`${w}px`;
            const h=confirm.offsetHeight,belowY=top+menuHeight+6;
            const candidates=[{key:'below',x:left,y:belowY},{key:'above',x:left,y:top-h-6,penalty:300},
              ...[top,...hard.map(r=>r.b+10)].map(y=>({key:'right',x:rowsR+6,y,penalty:600+Math.abs(y-top)*3})),
              {key:'left',x:left-w-8,y:top,penalty:900}].map(c=>({...c,penalty:(c.penalty||0)+(200-w>0?(200-w)*10:0)}));
            const plan=planPlacement({size:{w,h},candidates,hard:[...hard,ownRows],soft,bounds});
            if(plan&&(!best||plan.cost<best.plan.cost))best={plan,w};
          }
          if(best){confirm.style.width=`${best.w}px`;apply(confirm,best.plan);confirm.dataset.place=best.plan.key;}
        }
      };
      placeMenu();requestAnimationFrame(placeMenu);setTimeout(placeMenu,500);   // K5: re-measure once pop-in animations have settled
      if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(()=>{if(wheel.isConnected)placeMenu();else ro.disconnect();});ro.observe(stage);}
    }
    if (wheel && anchor && !wheel.classList.contains('battle-command-dock')) {
      wheel.style.visibility = 'hidden'; // Do not flash the old fixed CSS position while sprites load.
      // I1-B ข้อ 2 — วงคำสั่งอยู่ "ขวาบนของตัวละครที่ถึงตา" ใกล้พอให้รู้ว่าเป็นของตัวนั้น แต่ไม่ทับตัว (H2 เคยย้ายไปชิดคนขวาสุดทุกคน = ไกลจากตัวที่ถึงตา)
      // กรอบภาพวงในแคนวาส 900×1100: ลายวงกินพื้นที่ x 9.4%–95% · y 5.8%–95% (ดูตาราง petals ใน command-wheel.js) — วัดซ้ำหลังกล่องเปิดจริง
      // เพราะ paint() รอบแรกรันก่อน openDlg() (กล่องยังไม่มีขนาด)
      const place = async () => {
        await stage._battleSpriteFit;
        const im = anchor.querySelector('img:not(.fx)');
        const teamImages = [...stage.querySelectorAll('.fig.you img:not(.fx), .battle-squad img, .fig.helper img, .fig.guard img')];
        const foeImages = [...stage.querySelectorAll('.fig.foe img:not(.fx)')];
        const [actorRect, teamRects, foeRects] = await Promise.all([
          battleSpriteRect(im), Promise.all(teamImages.map(battleSpriteRect)), Promise.all(foeImages.map(battleSpriteRect))
        ]);
        if (!wheel.isConnected) return;
        const area = stage.getBoundingClientRect();
        if (!area.width || actorRect.r <= actorRect.l) return;
        wheel.classList.toggle('ally-wheel', !isYama);
        const w = wheel.offsetWidth, h = wheel.offsetHeight;
        const local = r => ({ l:r.l-area.left, r:r.r-area.left, t:r.t-area.top, b:r.b-area.top });
        const me = local(actorRect);
        const { left, top } = placeWheel({ area:{ w:area.width, h:area.height }, wheel:{ w, h }, me,
          team:teamRects.map(local), foes:foeRects.map(local),
          artBounds:isYama ? WHEEL_ART : { ...WHEEL_ART, y1:850/1100 } });
        wheel.style.left = `${left}px`; wheel.style.top = `${top}px`; wheel.style.right = 'auto'; wheel.style.bottom = 'auto'; wheel.style.visibility = 'visible';
      };
      place(); requestAnimationFrame(place); setTimeout(place, 260);
      if (typeof ResizeObserver === 'function') new ResizeObserver(place).observe(stage);   // หมุนจอ/ย่อขยายกลางศึก วงตามตัวละคร
    }
    dlg.querySelector('[data-command-cancel]')?.addEventListener('click', () => { if (!phase && g.cancelBattleCommand()) paint(); });
    const summonLayerEl = find('[data-summon-layer]');
    if (summonLayerEl) {
      summonLayerEl.querySelectorAll('[data-summon-pick]').forEach(bn => bn.onclick = () => { summonPick = bn.dataset.summonPick; paint(); });
      summonLayerEl.querySelector('[data-summon-cancel]').onclick = () => { summonLayer = false; summonPick = null; paint(); };
      summonLayerEl.querySelector('[data-summon-call]').onclick = () => { const k = summonPick; summonLayer = false; summonPick = null; if (k) executeCommand('summon:' + k, 'you'); else paint(); };
    }
    findAll('[data-act]').forEach(el => el.onclick = () => {
      if (phase || el.disabled) return;
      // QUEST-REWARDS: team-wide / area ultimates need no target or receiver (พระคุณปลดปล่อย · ทวารบาลยืนรับแค้น); เนตรซาโตริ still asks for the foe it reads
      const wide = COMBAT_SKILLS[el.dataset.act]; if (wide?.quest && (wide.area || (wide.team && !wide.target))) { executeCommand(el.dataset.act, 'you'); return; }
      if (el.dataset.act === 'cooldownClock' || immediateSelfSkill(el.dataset.act)) { executeCommand(el.dataset.act, 'you'); return; }
      selectBattleCommand(b,el.dataset.act,el.dataset.act===special ? CREW_POWER[actor.k]?.name : wide?.name ?? ITEMS[el.dataset.act]?.name);paint();
    });
    const helperMoveNeedsNoTarget = () => { const a = g.battleActors().find(c => c.id === (g.battle?.actorId || 'you')); return a?.k === 'summon' && ['group', 'guard'].includes(LAMP.summonerOf(a.summonKey)?.move?.kind); };
    const finishWave = () => {
      if (!g.battle?.pendingWave) return;
      if (g.battle.kind === 'zoneEvent') g.advanceZoneEventWave();
      else g.advanceFrontierBreachWave();
    };
    const playSkillScene = async (skill, sources, duration, actor) => {
      if (!sources.length || !dlg.open) return;
      await Promise.all(sources.map(src => battleCutscenes.wait(src)));
      if (!dlg.open || !g.battle) return;
      await new Promise(resolve => {
        const cut = skillCut();
        cut.style.animationDuration = `${duration}ms`;
        const label = document.createElement('strong');
        label.className = 'cutscene-title';
        label.textContent = tx(COMBAT_SKILLS[skill].name);
        cut.append(label);
        let frame = 0, done = false, timer;
        const show = () => showSkillFrame(cut, battleCutscenes.image(sources[frame]));
        const finishScene = () => { if (done) return; done = true; clearInterval(timer); cut.remove(); resolve(); };
        cut.onclick = finishScene; dlg.append(cut); show();
        playSkillVoice(battleVoiceId(actor, skill), getLang());
        timer = setInterval(() => { frame++; if (frame >= sources.length) finishScene(); else show(); }, duration / sources.length);
      });
    };
    const playSkill = async (action, recipient) => {
      if (g.battle?.storyInterlude === 'th') return;   // case 15: the story is on screen
      const b = g.battle, who = g.battleActors().find(a => a.id === (b.actorId || 'you'));
      const before = vitalsOf(g), initialFoes = b.foes.map(f => ({...f}));
      if (!g.confirmBattleCommand(action, recipient)) { paint(); return; }
      commandMenuOpen = false; phase = 'you'; phaseAt = Date.now();
      skillView = { move:action, foes:initialFoes, selectedFoeId:b.selectedFoeId, youHp:before.you?.hp ?? b.youHp, talk:COMBAT_SKILLS[action].name };
      if (action === 'teamJudgment') { yamaVoice('team-name'); yamaVoice('team-start'); }   // VO1 · FB5-BV1b: the move's name first (no recording yet = silent), "พร้อมกันนะ" follows it
      const allDamage = b.dmg, allMid = b.mid;
      b.dmg = {};
      const reduced = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const scenes = actorScenes(action,who);
      fxHandled = true;
      paint();
      if (!reduced) {
        if (who.id !== 'you') await walkToCentre(keyOfActor(who.id), who);
        await waitMs(SKILL_CAST_MS[action]);
      }
      if (g.battle !== b || !dlg.open) return;
      await playSkillScene(action, action === 'teamJudgment' ? scenes.slice(0,1) : scenes, ['laborJudgment','shadowCleaver'].includes(action) ? 700 : 800, who);
      if (g.battle !== b || !dlg.open) return;
      const hits = action === 'teamJudgment' ? [...b.comboHits] : [{ actorId:who.id, kind:who.k, foeId:allDamage.foeId, dealt:allDamage.foe }];
      // B1-BT2c (owner 3 Dec: "Yomathat does not rush in with the others"): the escort guide runs in with the team. Since round 2 teamCombo gives him a real hit; this only adds a number-less
      // hit (just before Yama's closing blow) in the rare case a combo has none for him.
      if (action === 'teamJudgment') {
        const guest = g.battleActors().find(a => a.guestGuide), aim = hits.find(h => h.foeId)?.foeId;
        if (guest && aim && !hits.some(h => h.actorId === guest.id)) hits.splice(Math.max(0, hits.findIndex(h => h.actorId === 'you')), 0, { actorId:guest.id, kind:guest.k, foeId:aim, dealt:0, visualOnly:true });
      }
      // A lethal crew hit can leave Yama with no target. Hold the on-screen
      // fall for his closing wave, without moving or adding any actual damage.
      const closingBoss = action==='teamJudgment' && ((b.eventKey==='cyberFinal' && b.encounter==='boss') || (!reduced && b.breachFinale==='done'))
        && initialFoes.find(f=>f.boss && f.hp>0 && b.foes.find(o=>o.id===f.id)?.hp===0);
      if (closingBoss && !hits.some(h=>h.actorId==='you' && h.foeId)) {
        hits.push({actorId:'you',kind:'yama',foeId:closingBoss.id,dealt:0,visualOnly:true});
      }
      for (const hit of hits) {
        if (g.battle !== b || !dlg.open) return;
        if (action === 'teamJudgment' && !hit.foeId) continue;
        if (action === 'teamJudgment' && hit.actorId === 'you') yamaVoice('team-finish');   // VO1: Yama's closing blow
        let impacted = false;
        const impact = () => {
          if (impacted) return true;
          impacted = true;
          const visible = skillView.foes.find(f => f.id === hit.foeId);
          if (visible) {
            visible.hp = Math.max(0,visible.hp - hit.dealt);
            if (closingBoss && visible.id===closingBoss.id && hits.at(-1).foeId===closingBoss.id) visible.hp = hit.actorId==='you' ? 0 : Math.max(1,visible.hp);
          }
          skillView.youHp = b.youHp;
          b.dmg = action==='teamJudgment' ? { foe:hit.dealt, foeId:hit.foeId, foeHits:hit.foeId ? [{id:hit.foeId,damage:hit.dealt}] : [] } : allDamage;
          b.helper = hit.actorId === 'you' ? null : {...g.battleActors().find(a => a.id === hit.actorId), at:Date.now()};
          return true;
        };
        if (!reduced && (action === 'teamJudgment' || ['laborJudgment','shadowCleaver','abyssGatebreaker'].includes(action))) {
          const combo = action==='teamJudgment', closing = combo && hit.actorId==='you';
          await new Promise(resolve => { void runDash({
            key:keyOfActor(hit.actorId), targetImage:foeImg(hit.foeId), origin:skillView.cast,
            contact:closing ? contactMs.judgment : combo ? 300 : 220,
            pose:closing ? 1160 : combo ? 640 : 620, travel:combo ? 340 : 240,
            action:combo ? (closing ? 'atk' : 'strike') : action, crew:closing ? null : hit.kind,
            displayOnly:true, visualSkill:action, skillHit:['laborJudgment','shadowCleaver'].includes(action) ? hit : null, closingHit:closing ? hit : null, onHit:impact, onFinish:resolve
          }); });
        } else {
          const heal = COMBAT_SKILLS[action].heal, flight = !reduced && contactMs[action];
          if (COMBAT_SKILLS[action].heal) sfx('restore');
          const blow = heal || typeof dashBlow !== 'function' ? null : impactSound({ move:ultimateStyles[action] ? action : null, sheet:allySheet(who), recipe:recipeFor(action, { zone:who.homeZone || g.zone }) });   // SFX2: never silent
          phase = 'you'; phaseAt = Date.now();
          fxNow = {key:heal ? 'health' : 'atk', action, side:heal ? 'you' : 'foe',crew:who.id === 'you' ? null : who.k,recipient};
          if (flight) {
            paint();
            await stageStrike(action,allyImg(keyOfActor(who.id)),allDamage.foeHits,{blow});
            await waitMs(flight);
            if (g.battle!==b || !dlg.open) return;
          }
          impact(); paint();
          if (blow && reduced) playBlow(blow);
          if (!flight) await startMoveFx('you', action, 0, 0, reduced ? null : blow);
          if (!reduced) await waitMs(550);
        }
      }
      if (g.battle !== b) return;
      b.dmg = allDamage; b.mid = allMid; skillView = null; phase = null; fxNow = null;
      showHeals(before,0); g.finishBattleCommand(); commandMenuOpen = true;
      if (b.storyFinale) { finishAfterKo(b); return; }
      finishWave(); paint(); holdFinaleExit(b); refresh();
    };
    // FB3-EV14: the result row waits for skillView (the replay of a combo the game has already settled). Whatever ends playSkill early (battle closed, error), the replay state is dropped here.
    const executeSkill = async (action, recipient) => {
      try { await playSkill(action, recipient); }
      finally { if (skillView) { skillView = null; if (g.battle && dlg.open) paint(); } }
    };
    // FB3-EV5: which picture the lamp cutscene shows - the zone's own drawing when it has been saved (img/summon/cut-lamp-summon-<zone>.webp), else the older lamp picture. Cached per file.
    const lampCutProbe = src => (lampCutProbe.cache ||= new Map()).get(src) || (lampCutProbe.cache.set(src, new Promise(resolve => {
      const im = new Image(); const done = ok => { clearTimeout(timer); resolve(ok); }; const timer = setTimeout(() => done(false), 2500);
      im.onload = () => done(true); im.onerror = () => done(false); im.src = src;
    })), lampCutProbe.cache.get(src));
    const resolveLampCut = async zone => { for (const src of LAMP.lampCutSources(zone)) if (await lampCutProbe(src)) return src; return null; };
    const executeSummonCall = async action => {
      const key = action.slice(7), waiting = g.battle, lang = getLang();
      if (!waiting || phase || waiting.commandBusy) return;
      phase = 'preparing'; phaseAt = Date.now();
      if (hasSummonMotion(key)) void warmSummon(key);
      const src = await resolveLampCut(g.zone);
      if (src) await battleCutscenes.warm([src]);
      if (g.battle !== waiting || !dlg.open) { phase = null; return; }
      phase = null;
      if (!g.confirmBattleCommand(action, 'you')) { paint(); return; }
      const nb = g.battle, sd = LAMP.summonerOf(key), name = LAMP.summonerName(key, lang);
      warmCrewVoice([crewVoiceGroup({ summonKey:key })].filter(Boolean), lang);
      warmSkillVoice(key, lang);   // A lamp helper joins mid-battle. Its voice waits for its own move.
      commandMenuOpen = false; sfx('gong');
      phase = 'you'; phaseAt = Date.now(); fxNow = { key:'summonCall', action, side:'you' }; fxHandled = false;
      if (nb.summoned) nb.summoned.at = Date.now() + (src ? ACTION_CUT_MS : 0);   // the helper steps out of the light when the card fades (CSS .summon-wait -> .summon-arrive)
      paint();   // (a paint replaces the whole box, so the card is mounted after it)
      const cutMs = playActionCutscene(action, null, src, lt('battle.lampCut', { name }), lt('item.lamp.name'), (nb.summon?.call || sd.say.call)[lang === 'en' ? 'en' : 'th']) ? ACTION_CUT_MS : 0;
      startActionCue(cutMs);
      clearTimeout(phaseTimer);
      phaseTimer = setTimeout(() => {
        if (!g.battle) return;
        phase = null; fxNow = null; g.finishBattleCommand(); commandMenuOpen = true; finishWave(); paint(); refresh();
      }, cutMs + 650);
    };
    const executeCommand = async (action, recipient = 'you') => {
      if (phase || g.battle?.storyInterlude === 'th') return;   // case 15: the story is on screen (or about to be) - the closing move waits for it                       // กำลังเล่นจังหวะอยู่ ห้ามกดซ้อน
      if (COMBAT_SKILLS[action]) { await executeSkill(action,recipient); return; }
      if (action.startsWith('summon:')) { await executeSummonCall(action); return; }   // FB3-EV5: Yama lights the lamp, the helper steps into the team
      fxHandled = false;
      const actor = action.startsWith('crew:') ? g.battleCrew().find(c => crewBattleKey(c) === action.slice(5)) : null;
      const k = actor ? 'crew:' + actor.k : action;
      const vitalsBefore = vitalsOf(g);
      const helperBefore = k==='helper:move' && ultimateStyles[g.battle.summoned?.key]
        ? g.battle.foes.map(f=>({...f})) : null;
      if (isMeleeAction(k, k === 'guard' ? g.guard?.homeZone || g.zone : undefined) && g.battle.turnQueue && !['dad','yama'].includes(g.battle.kind) && !(k === 'flameCharge' && g.battle.breachFinale)) {
        const who = g.battleActors().find(a => a.id === (g.battle.actorId || 'you'));
        if (!who || g.battle.commandBusy || g.currentBattleTurn()?.side !== 'ally') return;
        if (who.summoned && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const waitingBattle = g.battle;
          phase = 'preparing'; phaseAt = Date.now();
          await warmSummon(who.summonKey,k);
          phase = null;
          if (g.battle !== waitingBattle || !dlg.open || waitingBattle.actorId !== who.id) return;
        }
        const atlas = allyPoseKey(who,'attack');
        const charge = isFlameCharge(k);
        if (who.id === 'you' && charge) yamaVoice('flameCharge');   // VO5
        else if (who.id === 'you' && k === 'atk') yamaVoice('attack');   // VO1: ~1 in 3, never over another voice (sfx.js VOICE_RULES)
        else if (who.id !== 'you' && !(action === 'guard' || action.startsWith('crew:'))) playCrewVoice('attack', crewVoiceGroup(who), getLang());   // VO4 · VO8: a move with a card says its name there, no shout under it
        const contact = charge ? 0 : who.id === 'you' ? swordContactMs(SWORD_FRAME_MS) : poseContactMs(poseDurations(atlas)) || 260;
        const durations = poseDurations(atlas);
        runDash({ key:keyOfActor(who.id), targetImage:foeImg(g.battle.selectedFoeId), action:k, cardAction:action,
          crew:who.id === 'you' ? null : who.k, charge, contact,
          pose:who.id === 'you' ? SWORD_DURATION_MS : durations?.reduce((a,b)=>a+b,0) || 580,
          onHit:() => g.confirmBattleCommand(action, recipient),
          onFinish:() => showHeals(vitalsBefore, 0) });
        return;
      }
      const waitingBattle = g.battle;
      phase = 'preparing'; phaseAt = Date.now();
      // Start the card and contact clocks only after the first cast can draw its body.
      const motionKey = helperBefore && waitingBattle.summoned.key;
      const card = battleCutscenes.wait(waitingBattle.kind === 'dad' ? waitingBattle.ultimate?.image : cutsceneSource(action));
      if (motionKey && hasSummonMotion(motionKey) && !matchMedia('(prefers-reduced-motion: reduce)').matches) await warmSummon(motionKey,k);
      await card;
      if (g.battle !== waitingBattle || !dlg.open) { phase = null; return; }
      phase = null;
      // A finishing blow removes the helper from battleActors before the cast is painted.
      const helperNow = motionKey && g.summonedActor();
      if (!g.confirmBattleCommand(action, recipient)) { paint(); return; }
      commandMenuOpen = false;
      // L2: defend is not an attack — no lunge, no slash effect, no counter-attack cutscene
      if (action === 'defend') {
        sfx('item'); phase = 'you'; phaseAt = Date.now(); fxNow = { key:'defend', action:'defend', side:'you' }; paint();
        // FX1: the TsubuNova hexagon bubble closes round whoever guards (plays after paint, on the canvas; reduced motion = one soft still)
        const guardKey = keyOfActor(g.battle.actorId || 'you');
        fxRect(allyImg(guardKey)).then(rect => { if (rect && g.battle) playBattleFx({ recipe:'shield', src:rect, targets:[{ rect, dmg:0, live:() => fxRectSync(allyImg(guardKey)) }], side:'you', numbers:false, opts:{ follow:() => fxRectSync(allyImg(guardKey)) } }); }).catch(() => {});
        clearTimeout(phaseTimer);
        phaseTimer = setTimeout(() => {
          if (!g.battle) return;
          phase = null; fxNow = null; g.finishBattleCommand(); commandMenuOpen = true; finishWave(); paint();
        }, DEFEND_STANCE_MS);
        return;
      }
      // L2 (ต่อจากชุด 30B ข้อ 9) — ใครได้เติมเลือด/พลังเวทจากคำสั่งนี้ (ไอเท็ม พลังของบุญ ดาบดูดเลือด ...) ขึ้นประกาย+วงแสง+ตัวเลข
      // ท่าที่มีภาพคั่น (ยมทูต/ยักษ์) เริ่มตอนภาพคั่นจางลงพอดี ไม่งั้นอยู่ใต้ภาพที่ทับเต็มกรอบ
      if (!helperBefore) showHeals(vitalsBefore, (k.startsWith('crew:') || k === 'guard') ? ACTION_CUT_MS + 80 : 120, k === 'crew:boon');
      if (['fire', 'ice', 'windFan', 'rage', 'valkyrieSpear', 'hypno', 'flameCharge'].includes(k)) yamaVoice(k);   // VO1: Yama shouts the move name (the crew's moves are 'crew:*', never these two)
      else if (k === 'atk' && (g.battle.actorId || 'you') === 'you') yamaVoice('attack');   // FB5-BV1a: a plain swing outside the melee path (fights without a turn queue) used to be silent
      if (g.battle?.dmg?.foe > 0) { const hit = g.battle.dmg; setTimeout(() => foeSfx('hurt', hit.foeId ?? hit.foeHits?.[0]?.id), 380); }   // SF2: a cast / item / team move that hurts the monster - the sound follows the hit (the dash path above does its own)
      const blow = typeof castBlow === 'function' ? castBlow(k, helperNow) : null;   // SFX2: a recorded kind waits for the hit (the effect books it)
      if (!blow || (isUltimatePower(k) && actionCutsceneSrc(k))) powerSound(k);                            // ท่าไม้ตายทุกท่ามีเสียงของตัวเอง (28C) · ท่าอื่น = 'hit' · F2: ท่าไม้ตายที่มีคัตซีน = เสียงชาร์จ→ระเบิด ~1.3 วิ
      if (k.startsWith('crew:')) refresh();     // กำลังใจของเขาลด แผงข้างล่างต้องอัปเดตด้วย
      const nb = g.battle;
      if (nb.storyFinale) { if (blow) playBlow(blow); sfx('win'); finishAfterKo(nb); return; }
      if (nb.kind === 'dad') {
        phase='foe'; phaseAt=Date.now(); fxNow={key:'foe',side:'you'}; paint();
        startActionCue(playActionCutscene('boss',nb.ultimate) ? ACTION_CUT_MS : 0); sfx('hurt');
        phaseTimer=setTimeout(()=>{phase=null;fxNow=null;g.finishBattleCommand();finish();},ACTION_CUT_MS+400);
        return;
      }

      // ---- จังหวะที่ 1: ฝั่งเรา ----
      phase = 'you'; phaseAt = Date.now(); castFireReset();
      const effect = ITEMS[k]?.consumable || k === 'phoenixFeather' || (helperNow && LAMP.summonerOf(helperNow.summonKey)?.move?.kind === 'guard') ? 'health' : ({'crew:plerng':'fire','crew:kan':'hypno','crew:boon':'health','crew:nira':'health','holyWater':'health'})[k] || k;
      // crew = คีย์ยมทูต/ยักษ์ที่กำลังลงมือ ใช้กันไม่ให้ยมบาทน้อยสลับเป็นท่าโจมตีของตัวเอง (ดู usingAtk ใน arena())
      const crewNow = g.battle.actorId && g.battle.actorId !== 'you' ? g.battleActors().find(c => c.id === g.battle.actorId)?.k || nb.helper?.k : null;
      fxNow = { key: FX_OF[effect] ? effect : 'atk', action:k, side: (effect === 'health' || effect === 'tea' || effect === 'rage') ? 'you' : 'foe', crew: k.startsWith('summon:') ? null : crewNow, recipient };
      if (helperBefore) {
        skillView = { foes:helperBefore, dmg:{}, move:nb.summoned.key, helper:helperNow };
      }
      fxHandled = true;                         // M2: the canvas effect owns the numbers + old static image from this paint on
      paint();
      let cutMs = 0;
      if (k === 'crew:nira') { playNiraHealingCutscene(dlg,g.zone,artUrl('crew-nira','png',g.zone),ACTION_CUT_MS,()=>camera.cue('idle'),battleCutscenes.image(niraHealingCutscene(g.zone))); playSkillVoice(crewMoveVoiceId('nira'), getLang()); cutMs = ACTION_CUT_MS; }
      else if (k.startsWith('summon:') || k === 'helper:move') {   // T4: the helper's picture (Codex slot - the old Hanuman sweep picture stands in), its name + move + the line it says · FB3-EV5: now played for the standing helper's own move
        const sk = k.startsWith('summon:') ? k.slice(7) : helperNow?.summonKey, sd = LAMP.summonerOf(sk), lang = getLang();
        playSkillVoice(sk, lang);
        cutMs = sd && playActionCutscene(action, null, sd.art.cut, LAMP.summonerMoveName(sk, lang), LAMP.summonerName(sk, lang), (nb.summon?.use || sd.say.use)[lang === 'en' ? 'en' : 'th']) ? ACTION_CUT_MS : 0;
      }
      else cutMs = playActionCutscene(action) ? ACTION_CUT_MS : 0;
      crewCast.phaseAt = phaseAt; crewCast.at = Date.now() + (cutMs ? Math.max(0, cutMs - 130) : 0);   // FB5-BV2: the drawn cast starts with the effect's charge, i.e. as the card fades
      let motionMs = 0;
      if (helperBefore && helperNow) {
        if (cutMs) await waitMs(cutMs);
        if (g.battle!==nb || !dlg.open) return;
        const image = allyImg(crewBattleKey(helperNow));
        const key = helperNow.summonKey, guard = LAMP.summonerOf(key).move.kind==='guard';
        const hits = guard ? nb.dmg.shieldIds.map(id=>({id})) : nb.dmg.foeHits;
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (guard) {
          showHeals(vitalsBefore,reduced ? 0 : summonContacts(key,hits)[0]);
          // The next battle paint removes the cast domes. The shield icons follow actual protection.
          for (const {id} of hits) allyImg(keyOfActor(id))?.closest('[data-crew-pick]')
            ?.insertAdjacentHTML('beforeend', '<i class="golden-bell" aria-hidden="true"></i>');
        }
        motionMs = await stageStrike(key,image,hits,{allies:guard,support:guard,blow});
        // Leave the domes readable after the overlapping heal and hex-shield flashes.
        if (guard) motionMs = Math.max(motionMs, reduced ? 1000 : 2000);
      } else {
        startActionCue(cutMs);
        startMoveFx('you', k, cutMs ? cutMs - 120 : 0, cutMs, blow);
      }

      clearTimeout(phaseTimer);
      phaseTimer = setTimeout(() => {
        if (!g.battle) return;
        if (helperBefore) skillView = null;
        // เขาตายคาที่ หรือไม่ได้สวนกลับ (โดนสตัน/ท่านแพ้ไปแล้ว) → ไม่ต้องมีจังหวะที่ 2
        // ข้อ B ชุด 13 — ถูกสะกดจิตแล้วฟาดใส่ตัวเอง (confuseSelf) ก็ต้องมีจังหวะที่ 2 ให้เห็นด้วย
        const counter = (nb.dmg && (nb.dmg.you > 0 || nb.dmg.crew > 0 || nb.dmg.confuseSelf > 0));
        if (!counter) { phase = null; fxNow = null; g.finishBattleCommand(); commandMenuOpen=true; finishWave(); paint(); holdFinaleExit(nb); if (nb.over) sfx(nb.over === 'win' ? 'win' : 'lose'); return; }

        // ข้อ C คุณเป้ 24 ก.ย. 2569 — เดิมตีสวนต่อทันทีที่อนิเมชันเราเล่นจบ (780ms) รู้สึกโดนตีสวนทันที
        // หน่วงเพิ่มอีก ~2 วิ ก่อนเริ่มจังหวะศัตรูสวนกลับ ผู้เล่นต้องเห็นดาเมจ/แถบเลือดของตัวเองนิ่งอยู่ก่อน
        // phase ยังเป็น 'you' ต่อระหว่างรอ (ปุ่มล็อกอยู่ผ่าน busy:!!phase) กันกดโจมตีซ้อนจนพัง
        phaseTimer = setTimeout(async () => {
          if (!g.battle) return;
          await battleCutscenes.wait(nb.ultimate?.image);
          if (g.battle !== nb || !dlg.open) return;
          // ---- จังหวะที่ 2: ศัตรูสวนกลับ (หรือถูกสะกดจิตแล้วฟาดใส่ตัวเอง) ----
          phase = 'foe'; phaseAt = Date.now();
          bossMoveVoice(nb.skillNotice);
          fxNow = nb.dmg && nb.dmg.confuseSelf > 0 ? { key: 'atk', side: 'foe' } : { key: 'foe', side: 'you' };
          const selfHit = nb.dmg?.confuseSelf > 0;
          if (selfHit) { sfx('hurt'); yamaHurtVoice(); } else holdFoeHurt(nb.mid?.youHp);   // FB5-BV4: the hurt waits for the blow (releaseFoeHurt below)
          fxHandled = true;
          paint();
          { const cutMs = nb.ultimate && playActionCutscene('boss', nb.ultimate) ? ACTION_CUT_MS : 0; startActionCue(cutMs); startMoveFx('foe', null, cutMs ? ACTION_CUT_MS - 120 : 0, cutMs);
            if (!selfHit) releaseFoeHurt(cutMs ? cutMs + 60 : foeLungeContactMs(foeFxContact(foeActionPose(nb.dmg?.counterFoeId)))); }
          phaseTimer = setTimeout(() => {
            phase = null; fxNow = null; g.finishBattleCommand();
            if (g.battle) { finishWave(); paint(); if (g.battle.over) sfx(g.battle.over === 'win' ? 'win' : 'lose'); }
          }, nb.ultimate && !nb.ultimate.noCard ? foeTurnMs(nb, nb.dmg?.counterFoeId, ACTION_CUT_MS + 120) : 780);
        }, COUNTER_WAIT_MS);
      }, (motionMs || Math.max(ACTION_CUT_MS,cutMs)) + 120 + (helperBefore ? 0 : fireTurnExtraFor(k, nb, cutMs) + (fireTurnExtraFor(k, nb, cutMs) && isYamaCastFire(fxNow) && !castReduced() && castFireReady(battleHeroStyle(), g.weapons?.equipped) ? CAST_FIRE_TAIL_MS : 0)));   // T2b: the drawn cast ends 710 ms after the charge starts, 56 ms after the old turn did: the turn waits those last frames (<= 50 ms)
    };
    dlg.querySelectorAll('[data-execute]').forEach(el => el.onclick = () => executeCommand(el.dataset.execute, el.dataset.recipient || 'you'));
    const fin = dlg.querySelector('[data-fin]');
    if (fin) fin.onclick = () => { if (!phase) finish(); };
    const leavePractice = dlg.querySelector('[data-practice-exit]');
    if (leavePractice) leavePractice.onclick = () => { b.over = 'flee'; finish(); };
    // Z1-EVENTS (case 9): the new team move was just unlocked (window closed) -> Yama uses it to close the border boss fight, whoever's turn it was
    if(b.breachFinale==='ready'&&!b.storyInterlude&&!phase&&!b.over&&!b.commandBusy&&!finaleScheduled&&!userPaused&&!pauseDlg.open){
      finaleScheduled=true;
      setTimeout(()=>{finaleScheduled=false;if(g.battle===b&&dlg.open&&!phase&&!b.over&&b.breachFinale==='ready'){if(b.finaleMove==='flameCharge'||b.finaleMove==='fire'||b.finaleMove==='musashiStrike'){b.actorId='you';b.selectedFoeId=b.foes.find(f=>f.boss&&f.hp>0)?.id||b.selectedFoeId;executeCommand(b.finaleMove);}else executeSkill('teamJudgment','you');}},650);
    }
    if(currentTurn?.side==='foe'&&b.breachFinale!=='ready'&&!b.devaStrike&&!phase&&!b.over&&!b.commandBusy&&!enemyScheduled&&!staging&&!userPaused&&!pauseDlg.open){
      enemyScheduled=true;
      phaseTimer=setTimeout(async ()=>{
        enemyScheduled=false;
        if(g.battle!==b||phase||userPaused||pauseDlg.open||!dlg.open)return;
        const attacker = b.foes.find(f => f.id === currentTurn.id);
        // A solo receiver is known without drawing an extra random target. Boss ultimates,
        // confusion, burns and skipped turns retain their existing choreography.
        if (g.battleActors().length === 1 && attacker && !attacker.boss && !attacker.skills?.length && !attacker.stun && !attacker.confuse && !attacker.burn) {   // T1b: a foe with moves keeps the full choreography (banner / group hit)
          const pose = foeActionPose(attacker.id, { plain:true }), durations = foeDurationsOf(pose), vitalsBeforeDash = vitalsOf(g);
          runDash({ side:'foe', key:attacker.id, targetImage:allyImg('you'),
            contact:foeFxContact(pose) || 260, pose:durations.reduce((a,b)=>a+b,0) || 580,
            onHit:() => g.runEnemyTurn(), onFinish:() => showHeals(vitalsBeforeDash, 0) });
          return;
        }
        phase='foe';phaseAt=Date.now();
        const vitalsBeforeFoe=vitalsOf(g);
        if(!g.runEnemyTurn()){phase=null;paint();return;}
        // A single-target arena move also has a card. Keep its damage and pose single-target.
        const arenaMove = b.skillNotice?.phase === 'use' && attacker?.skills?.find(s =>
          s.kind === 'heavyHit' && s.id === b.skillNotice.skillId && s.image);
        const foeCard = b.ultimate || (arenaMove && { name:b.skillNotice.name, image:arenaMove.image, by:attacker.who });   // TF1: `by` = the name on the card (a single-target move used to read "ศัตรู")
        await battleCutscenes.wait(foeCard?.image);
        if(g.battle!==b||!dlg.open)return;
        const used = b.skillNotice?.phase==='use' && b.skillNotice.foeId===attacker?.id && b.skillNotice.skillId;
        const move = ultimateStyles[used] && used;
        bossMoveVoice(b.skillNotice);
        if(b.dmg?.skillOnly){
          phaseAt=Date.now();fxNow=null;sfx('hurt');paint();showSkillBanner(b.skillNotice);
          if (move) {
            const ids = b.dmg.summoned?.length ? b.dmg.summoned : [attacker.id];
            await stageStrike(move,foeImg(attacker.id),ids.map(id=>({id})),{enemy:true,allies:false,support:true});
            if (g.battle!==b || !dlg.open) return;
          }
          phaseTimer=setTimeout(()=>{phase=null;fxNow=null;g.finishBattleCommand();commandMenuOpen=true;finishWave();paint();},2100);
          return;
        }
        foeSfx('attack', attacker?.id);   // SF2: the monster's strike starts (the plain single-fighter strike above does it at its own pose frame)
        arenaMotion = b.dmg?.enemyHits?.length && move;
        const path = arenaMoves[move];
        // R1b arena paths start after the whole card. Other drawn moves start behind
        // the card, revealing frame two at the fade (FA2b).
        if (path && arenaMotion && foeCard && playActionCutscene('boss',foeCard)) {
          await waitMs(ACTION_CUT_MS);
          if (g.battle!==b || !dlg.open) return;
        }
        phaseAt=Date.now();
        const reveal = arenaMotion && !path && foeCard?.image ? ACTION_CUT_FADE_MS : 0;
        let contact;
        if (arenaMotion) {
          const pose = foeActionPose(attacker.id);
          const lead = reveal ? foeDurationsOf(pose)[0] || 0 : 0;
          contact = contactMs[path] ?? Math.max(250,(foeStrike(pose) ?? 390)-lead);
          cueImpactDate = phaseAt + reveal + contact;
        }
        showHeals(vitalsBeforeFoe,400);
        fxNow=b.dmg?.confuseSelf?{key:'atk',side:'foe'}:{key:'foe',side:'you'};
        fxHandled=true;
        const selfHitB = b.dmg?.confuseSelf > 0;
        if (selfHitB) { sfx('hurt'); yamaHurtVoice(); } else holdFoeHurt(vitalsBeforeFoe.you?.hp, vitalsBeforeFoe);   // FB5-BV4: hurt pose / sound / voice / hit points wait for the blow (releaseFoeHurt)
        paint();
        if (arenaMotion && !selfHitB) releaseFoeHurt(contact);   // the drawn move's contact moment (cueImpactDate was set from it above)
        if (arenaMotion) {
          if (!foeCard) showSkillBanner(b.skillNotice);
          if (reveal) {
            setMoveName(null,foeCard,ACTION_CUT_MS);
            if (playActionCutscene('boss',foeCard)) await waitMs(reveal);
            if (g.battle!==b || !dlg.open) return;
          }
          const struck = foeBlow();
          const ms = await stageStrike(arenaMotion,foeImg(attacker.id),b.dmg.enemyHits,{enemy:true,contact,blow:struck?.fx && !selfHitB ? struck : null});
          if (g.battle!==b || !dlg.open) return;
          phaseTimer=setTimeout(()=>{
            arenaMotion=null; phase=null; fxNow=null; g.finishBattleCommand(); commandMenuOpen=true; finishWave(); paint();
          },ms+120);
          return;
        }
        {const cutMs=foeCard&&playActionCutscene('boss',foeCard)?ACTION_CUT_MS:0;startActionCue(cutMs);startMoveFx('foe',null,cutMs?ACTION_CUT_MS-120:0,cutMs);
          if(!selfHitB)releaseFoeHurt(cutMs?cutMs+60:foeLungeContactMs(foeFxContact(foeActionPose(b.dmg?.counterFoeId))));}
        if(b.skillNotice&&(!foeCard||foeCard.noCard))showSkillBanner(b.skillNotice);      // BOSS-SKILLS: warning of a move / a heavy blow (T1b: also the small foes' card-less group move)
        phaseTimer=setTimeout(()=>{phase=null;fxNow=null;g.finishBattleCommand();commandMenuOpen=true;finishWave();paint();},foeCard&&!foeCard.noCard?foeTurnMs(b,b.dmg?.counterFoeId,ACTION_CUT_MS+120,foeCard):b.skillNotice?2200:900);
      },600);
    }
    if (b.kind === 'dad' && !b.over && !authorityAttackScheduled) {
      authorityAttackScheduled=true;
      phaseTimer=setTimeout(()=>{if(g.battle!==b)return;b.actorId='you';b.command='atk';executeCommand('atk');},900);
    }
  };

  // ---- ฉากต่อสู้ "ปิดไม่ได้จนกว่าจะจบ" ----
  // พบ 8 ก.ย. 2569 ว่ามี event close หลุดเข้ามาได้โดยไม่มี cancel นำหน้าและไม่มีใครกดอะไร
  // ผลคือผู้เล่น "แพ้ฟรี" กลางฉาก เลยไม่ผูกการจบฉากไว้กับ event close อีกต่อไป
  let reopen = 0, finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    devaScene?.destroy();
    dash?.finishCut?.remove();
    clearMoveName();
    camera.detach();
    parkPainting();
    releaseHeldPictures();   // FB6 BA2: the fight's decoded sheets go back (src/battle-bitmaps.js)
    battleUI = null;
    lastBattleEnd = Date.now();
    cancelMotion(dashFrame);
    clearTimeout(phaseTimer); clearTimeout(koWaitTimer); clearTimeout(koFinishTimer); koFinishTimer = 0;
    healTimers.forEach(clearTimeout);
    stopBattleFx();
    clearInterval(phaseGuard);
    clearInterval(crewTimer);
    dlg.removeEventListener('cancel', noEsc);
    dlg.removeEventListener('keydown', cancelGesture);
    dlg.removeEventListener('contextmenu', cancelGesture);
    dlg.removeEventListener('close', onClose);
    if (dlg.open) dlg.close();
    // FB6 BA7: the fiend that just fell is gone from the border before the border is shown behind the reward
    if (g.battle?.kind === 'frontier' && g.battle.over === 'win' && typeof removeSessionEnemy === 'function') removeSessionEnemy(g.zone, g.battle.frontierMobId);
    const done = g.endBattle();
    if (!g.pendingReward && !rewardOpen && typeof dropWaitingVoice === 'function') dropWaitingVoice();   // FB6 BA1: no reward page follows - a victory line still waiting is dropped
    // 'dad' ไม่ใช่ Game Over อีกต่อไป (17 ก.ย. 2569) — เกมเดินต่อ เพลงจึงต้องกลับมาเป็นเพลงโซนด้วย
    // 'yama' เท่านั้นที่ยังเป็นจบเกมจริง ไม่ต้องกลับเพลง
    if (done?.kind !== 'yama') sceneMusic();
    updatePlay();
    refresh();
    // ชุด 28B — ถ้ามีหน้าต่างรางวัลรออยู่ ให้ฟังก์ชันต่อท้าย (เช่นกลับแผนที่ชายแดน) รอจนปิดหน้าต่างรางวัลก่อน
    if (done?.over === 'lose' && done.kind !== 'questFight' && done.kind !== 'practice') return;
    if (after) afterReward(() => after(done ? done.over : null, done));
  }

  const noEsc = e => {
    if (storyActive || (g.battle && !g.battle.over)) e.preventDefault();
    if (!phase && g.battle?.command && g.cancelBattleCommand()) refreshCommand();
  };
  // L2: cancel a chosen command with Esc or right-click (keydown first so the browser's own dialog-close never races us)
  const cancelGesture = e => {
    if (e.type === 'keydown' && e.key !== 'Escape') return;
    if (!g.battle || g.battle.over || phase) return;
    if (g.battle.command && g.cancelBattleCommand()) { e.preventDefault(); refreshCommand(); }
  };
  dlg.addEventListener('keydown', cancelGesture);
  dlg.addEventListener('contextmenu', cancelGesture);
  const onClose = () => {
    // ฉากยังไม่จบ = ไม่นับว่าปิด · ตัวเฝ้าจะเปิดกล่องกลับให้เองภายในเสี้ยววินาที
    if (g.battle && !g.battle.over && reopen++ < 200) return;
    finish();
  };

  // จังหวะอนิเมชันค้าง = ปุ่มถูกล็อกค้างไปด้วย ผู้เล่นทำอะไรไม่ได้เลย
  // (setTimeout พลาดได้หลายทาง — แท็บอยู่หลังจอ เครื่องหน่วง กล่องถูกวาดใหม่ระหว่างทาง)
  // เกิน PHASE_GUARD_MS เมื่อไหร่ ปลดล็อกแล้ววาดใหม่ ไม่ปล่อยให้ค้าง
  // (ยกจาก 4000 → 6000ms ข้อ C 24 ก.ย. 2569 — จังหวะ 'you' ตอนนี้กินเวลาเองถึง 780+COUNTER_WAIT_MS
  //  ก่อนสลับเป็น 'foe' ต้องเผื่อระยะปลอดภัยไม่ให้ guard ตัดตอนกลางจังหวะที่ตั้งใจหน่วงไว้)
  const phaseGuard = setInterval(() => {
    // A cold atlas has its own bounded wait. Do not release the turn under a pending summon command.
    const loading = phase === 'preparing' && g.battle?.actorId?.startsWith('summon:');
    if (dash || skillView || storyActive || !phase || Date.now() - phaseAt < PHASE_GUARD_MS + (loading ? SUMMON_LOAD_MS : 0)) return;
    clearTimeout(phaseTimer);
    phase = null; fxNow = null; g.finishBattleCommand();
    if (g.battle) { if (g.battle.pendingWave) {
      if (g.battle.kind === 'zoneEvent') g.advanceZoneEventWave();
      else g.advanceFrontierBreachWave();
    } paint(); }
  }, 600);

  let crewClockAt = performance.now();
  const crewTimer = setInterval(() => {
    const now = performance.now(), elapsed = now - crewClockAt; crewClockAt = now;
    g.advanceBattleTime(elapsed <= 1500 ? elapsed : 0, !userPaused && !pauseDlg.open && !storyActive && dlg.open && !g.battle?.devaStrike);
    g.updateActorRecovery();
    dlg.querySelectorAll('[data-act][data-base-ready]').forEach(button => {
      const skill = COMBAT_SKILLS[button.dataset.act];
      if (skill) { button.disabled = !!phase || !!g.battle?.over || !!g.skillWhy(button.dataset.act); return; }
      const remaining = yamaSkillRemaining(g.battle, button.dataset.act);
      button.disabled = !!phase || !!g.battle?.over || button.dataset.baseReady !== 'true' || !!remaining;
      let badge = button.querySelector('.skill-cooldown');
      if (remaining && !badge) { badge = document.createElement('em'); badge.className = 'skill-cooldown'; badge.setAttribute('role', 'status'); button.append(badge); }
      if (badge) { if (remaining) badge.textContent = `${remaining}s`; else badge.remove(); }
    });
    const updateSpecial = (button,why,actor) => {
      button.disabled=!!phase||!!g.battle?.over||!!why;
      button.title=why?tx(why):crewAbility(actor);
      const note=button.querySelector('i');
      if(note)note.textContent=getLang()==='en' ? tx(why)||'Special'
        : why ? `${why} / Cooldown or low morale` : 'ท่าพิเศษ / Special';
    };
    if(!phase&&!enemyScheduled&&!userPaused&&!pauseDlg.open&&dlg.open&&!g.battle?.devaStrike&&g.currentBattleTurn()?.side==='foe')paint();
    for (const c of g.battleCrew()) {
      const remaining=g.crewCooldown(c), progress=100*(1-remaining/specialCooldown(c));
      const ready=dlg.querySelector(`[data-crew-ready="${crewBattleKey(c)}"] .battle-meter`);
      if(ready){ready.setAttribute('aria-valuenow',Math.round(specialCooldown(c)-remaining));ready.querySelector('i').style.width=progress+'%';}
      const bar=dlg.querySelector(`[data-cooldown="${crewBattleKey(c)}"]`);
      if(bar){bar.setAttribute('aria-valuenow',Math.round(progress));bar.querySelector('i').style.width=progress+'%';}
      const label=dlg.querySelector(`[data-cooldown-label="${crewBattleKey(c)}"]`);
      if(label)label.textContent=remaining?cooldownText(remaining):tx('พร้อม');
      const button=dlg.querySelector(`[data-crew-action="${crewBattleKey(c)}"]`);
      if(button)updateSpecial(button,g.crewHelpWhy(c),c);
    }
    // ข้อ C คุณเป้ 25 ก.ย. 2569 — ยักษ์ทวารบาลมีคูลดาวน์ของตัวเอง (GUARD.helpCdMs · ค่าที่ battleAct ตั้งจริง) แยกจากยมทูต
    if (g.guard) {
      const cdSec=specialCooldown(g.guard), remaining=g.guardCooldown(), progress=100*(1-remaining/cdSec);
      const ready=dlg.querySelector('[data-crew-ready="guard"] .battle-meter');
      if(ready){ready.setAttribute('aria-valuenow',Math.round(cdSec-remaining));ready.querySelector('i').style.width=progress+'%';}
      const bar=dlg.querySelector('[data-cooldown="guard"]');
      if(bar){bar.setAttribute('aria-valuenow',Math.round(progress));bar.querySelector('i').style.width=progress+'%';}
      const label=dlg.querySelector('[data-cooldown-label="guard"]');
      if(label)label.textContent=remaining?cooldownText(remaining):tx('พร้อม');
      const button=dlg.querySelector('[data-crew-action="guard"]');
      if(button)updateSpecial(button,g.guardHelpWhy(),g.guard);
    }
  },1000);
  battleUI = () => {
    staging = true;
    // Publish the modal before building the formation. The map loop can
    // stop immediately and the compositor owns the loading indicator.
    if (!B.over && !B.storyInterlude && !B.devaStrike && getGraphicsMode() === 'performance') {
      dlg.replaceChildren();
      openDlg('rpg battle-staging');
      const generation = dlgGen;
      const pictures = new Set((B.foes || []).map(f=>revisedImageUrl(storyFoeArt(f.sp))));
      if (!g.weapons?.equipped) warmForge(battleHeroStyle(),'guard');
      const ready = Promise.all([
        preparePainting(battleBackground(g.zone,B,g.player,g.zoneTravel?.active?.route)),
        ...Array.from(pictures,prepareFighter)
      ]);
      const limit = new Promise(resolve => setTimeout(resolve, 150));
      Promise.race([ready,limit]).then(() => requestAnimationFrame(() => {
        if (generation !== dlgGen || !dlg.open || g.battle !== B) return;
        paint();
        showWhenReady();
      }));
    } else {
      paint();
      openDlg('rpg');
      showWhenReady();
    }
  };
  battleUI();
  dlg.addEventListener('cancel', noEsc);
  dlg.addEventListener('close', onClose);
}

function openBorder() {
  if(Math.hypot(g.player.x-FRONTIER.x,g.player.y-FRONTIER.y)>FRONTIER.reach)return;
  borderGateLatched=true;
  enterGateCourt();
}
/** What Yama finds in the gate court - walked down from the town, or (FB7 GU5) come out of the road: a waiting invasion first, else the court itself. */
function enterGateCourt() {
  // f1 (owner 13 Nov): the border boss is there the first time Yama walks down - not only after leaving and coming back
  const pending=g.breachPending();
  if(pending){if(!g.eventMapClosed[`${g.zone}:${pending.key}`])g.dismissEventAlert(pending.key);openFrontier(false,pending.key);return;}
  // FB3-L3: the controlled lord of a seized zone (a signal event) is not a `breachPending` one - when its alert has been acknowledged, the gate leads to its team page, not to the ordinary frontier (the auto-open on arrival used to win the race with the march check)
  const march=g.breachMarch();
  if(march?.ev?.signal&&RETURN_GUARD_EVENTS[g.zone]){openFrontier(false,march.key);return;}   // Zones 1-3 only (the seized world); Zone 4's own signal event (cyberSignal) keeps its old way in through the frontier walk
  openFrontierWalk();
}
/** T5'/4 (Rae 7.1): NG-1 -> z2-guanyu-open -> the fight -> z2-guanyu-win (queued by the win) -> `onDone`. A lost fight sends Yama to the tea house as any lost fight; he comes back and walks the route again. */
function playGateScene(onDone) {
  const idle = cb => {
    const w = () => {
      if (g.over || g.battle) return;
      if (dlg.open || storyPlaying || g.storyQueue.length || g.notices.length || g.pendingReward || rewardOpen) { setTimeout(w, 250); return; }
      cb();
    };
    setTimeout(w, 300);
  };
  g.queueNotice(GATE.arriveNotice); g.save();
  openStoryNotice(GATE.arriveNotice);
  idle(() => {
    if (g.pendingRecovery) return;
    if (!g.startGateFight()) { onDone(); return; }
    openBattle(() => idle(onDone));
  });
}
/** T6/5 (Rae R2 B 5.1): NR-1 -> its button leads into z2-ryujin-open (game.js ackNotice) -> the fight (Musashi's strike closes it at ~25 %) -> the win scene + NR-3 -> `onDone`. A lost fight = its lose scene, then the tea house (T5'/0). */
function playRyujinScene(onDone) {
  const idle = cb => {
    const w = () => {
      if (g.over || g.battle) return;
      if (dlg.open || storyPlaying || g.storyQueue.length || g.notices.length || g.pendingReward || rewardOpen) { setTimeout(w, 250); return; }
      cb();
    };
    setTimeout(w, 300);
  };
  g.queueNotice(RYUJIN.arriveNotice); g.save();
  openStoryNotice(RYUJIN.arriveNotice);
  idle(() => {
    if (g.pendingRecovery) return;
    if (!g.startRyujinFight()) { onDone(); return; }
    openBattle(() => idle(onDone));
  });
}
/** T6/6 (Rae R2 B 6.1): NC-1 -> its button leads into z3gate-cerberus-open (game.js ackNotice) -> the fight -> z3gate-cerberus-win + NC-3 -> `onDone` (Musashi's farewell follows in the caller). */
function playCerberusScene(onDone) {
  const idle = cb => {
    const w = () => {
      if (g.over || g.battle) return;
      if (dlg.open || storyPlaying || g.storyQueue.length || g.notices.length || g.pendingReward || rewardOpen) { setTimeout(w, 250); return; }
      cb();
    };
    setTimeout(w, 300);
  };
  g.queueNotice(CERBERUS.arriveNotice); g.save();
  openStoryNotice(CERBERUS.arriveNotice);
  idle(() => {
    if (g.pendingRecovery) return;
    if (!g.startCerberusFight()) { onDone(); return; }
    openBattle(() => idle(onDone));
  });
}
/** T5'/3: NF-1 (the sound in the cave) -> its button leads into z1-frontier12-father (game.js ackNotice) -> `onDone` once both are closed. */
/** T8a: queue one scene, wait until it and everything else has closed, then `onDone` */
function openColosseumReplay() {
  const options = COL_EVENTS.map((bout,i)=>`<option value="${i+1}">${esc(zoneEventText(bout.title))}</option>`).join('');
  modal(`<h2>${esc(t('colosseum.replay'))}</h2><p>${esc(t('colosseum.replayNote'))}</p>
    <label>${esc(t('colosseum.bout'))} <select data-col-replay-round>${options}</select></label>
    <div class="row"><button data-close>${esc(t('room.close'))}</button>
      <button class="gold" data-col-replay>${esc(t('event.prep.fight'))}</button></div>`, d=>{
    d.querySelector('[data-col-replay]').onclick = () => {
      const round = Number(d.querySelector('[data-col-replay-round]').value);
      if (g.startColosseumReplay(round)) openBattle(() => { if (!g.pendingRecovery) openDungeon(); });
    };
  });
  onDlgClose(() => { if (!g.battle && !g.pendingRecovery) openDungeon(); });
}

/** T8a/2 (Rae 1.1): the colosseum - col-gate (once) -> N-COL-1 -> bout after bout; after a won bout the player may go on or rest outside; a lost bout = the tea house and the same bout later. */
function playColosseumScene(onDone) {
  const idle = cb => { const w = () => { if (g.over || g.battle) return; if (dlg.open || storyPlaying || g.storyQueue.length || g.notices.length || g.pendingReward || rewardOpen) { setTimeout(w, 250); return; } cb(); }; setTimeout(w, 300); };
  const bout = () => {
    if (g.pendingRecovery || g.over) return;
    const n = g.colosseumNext(); if (n === null) { onDone(); return; }
    const fight = () => { if (!g.startColosseumBout()) { onDone(); return; } openBattle(() => idle(() => { if (g.pendingRecovery) return; if (g.zoneEventStatus(COL.key(n)) !== 'cleared') { onDone(); return; } more(n); })); };
    if (n === COL.bouts && !g.storySeen[COL.luciferOpen]) playStoryScene(COL.luciferOpen, fight); else fight();
  };
  const more = n => {   // between bouts: on, or out to the mouth of the cave to rest
    if (g.colosseumNext() === null) { onDone(); return; }
    const en = getLang() === 'en';
    modal(`<h2>${esc(en ? `Bout ${n} won` : `ผ่านด่านที่ ${n}`)}</h2><div class="row"><button class="gold" data-col-next>${esc(en ? 'Next bout' : 'ต่อด่านถัดไป')}</button><button data-col-rest>${esc(en ? 'Return to the colosseum entrance' : 'ออกไปพักหน้าลานโคลอสเซียม')}</button></div>`, d => {
      d.querySelector('[data-col-next]').onclick = () => { dlg.close(); idle(bout); };
      d.querySelector('[data-col-rest]').onclick = () => { dlg.close(); onDone(); };
    });
  };
  const start = () => { g.queueNotice(COL.noticeMouth); g.save(); openStoryNotice(COL.noticeMouth); idle(bout); };
  if (!g.storySeen[Z4A.gateStory]) playStoryScene(Z4A.gateStory, start); else if (g.storySeen['notice:' + COL.noticeMouth]) bout(); else start();
}
function playStoryScene(key, onDone) {
  // FB6-T1: a story page waits for the windows to close. Called from the border trail, the emptied trail window must go first, or it stays on a dark page for good (3 -> 4: cave, colosseum, silent gate).
  if (dlg.open && dlg.querySelector('#dungeon-root, .frw-fullscreen')) dlg.close();   // the border gate's window too: the silent gate starts from there
  g.queueStory(key); g.save(); g.onChange();
  const w = () => {
    if (g.over || g.battle) return;
    if (dlg.open || storyPlaying || g.storyQueue.length || g.pendingReward || rewardOpen) { setTimeout(w, 250); return; }
    onDone?.();
  };
  setTimeout(w, 300);
}
function playCaveScene(onDone) {
  g.queueNotice(YOMATHAT.caveNotice); g.save();
  openStoryNotice(YOMATHAT.caveNotice);
  const resume = () => {
    if (g.over || g.battle) return;
    if (dlg.open || storyPlaying || g.storyQueue.length || g.notices.length || g.pendingReward || rewardOpen) { setTimeout(resume, 250); return; }
    onDone?.();
  };
  setTimeout(resume, 400);
}
function openBorderPavilion() {
  const en=getLang()==='en';
  const dir='img/frontier-route/zone1-2-v8/';
  const routeId=dungeonStatus(g)?.route.id;
  const westRoute=routeId==='west:cyberhell';
  const snowRoute=westRoute||routeId==='asia:west';
  const snowDir=westRoute?'img/frontier-route/zone3-4-v3/':'img/frontier-route/zone2-3-v5/';
  const interior=snowRoute?snowDir+'rest-interior.webp':dir+'rest-pavilion-interior-three.webp';
  const seated=pavilionPoses(g);
  const companions=travelCompanions(g);
  const posesByKind={
    ...seated,
    home67:[`${snowDir}rest-home67.webp`,null,null,'img/z3-events/char-home67.webp'],
    musashi:[`${snowDir}rest-musashi.webp`,null,null,'img/z2-events/char-musashi-asia.webp'],
    yomathat:[`${dir}rest-pavilion-yomathat-sit.webp`,null,`${dir}rest-pavilion-yomathat-rise.webp`,'img/zone-boss.webp'],
  };
  const actors=[{kind:'yama',name:t('hud.heroName')},...companions];
  const cards=actors.map(({kind,name,a})=>pavilionVitalHtml(kind,name,travelPortrait(a))).join('');
  let stopRest=()=>{};
  const poses=['sit','brace','lean','stand'];
  const figures=actors.map(({kind,name})=>`<div class="pavilion-actor pavilion-actor-${kind}" role="img" aria-label="${name}">
    ${posesByKind[kind].map((file,i)=>file?`<img class="pavilion-pose pavilion-pose-${poses[i]}" src="${file}" alt="">`:'').join('')}</div>`).join('');
  modal(`<h2>${en?'Waterfall pavilion':'ศาลาริมน้ำตก'}</h2>
    <div class="pavilion-interior-scene">
      <img class="pavilion-interior-bg" src="${interior}" alt="${en?'Inside the pavilion beside the waterfall':'ด้านในศาลาพักริมหน้าผาและน้ำตก'}">
      ${figures}
    </div>
    <div class="pavilion-vitals">${cards}</div>
    <div class="pavilion-interior-actions"><span role="status"></span><button type="button" class="gold" data-pavilion-exit>${en?'Return to the trail':'ออกจากศาลา'}</button></div>`,
    d=>{
      const scene=d.querySelector('.pavilion-interior-scene');
      const fx=mountInteriorFx(scene,scene.querySelector('.pavilion-interior-bg'),interior),shown=dlgGen;
      // FX2: the trail dialog this one replaced still has its 'close' queued - a plain once-listener tore the effects down as the pavilion opened.
      const endFx=()=>{if(d.open&&shown===dlgGen)return;d.removeEventListener('close',endFx);fx.destroy();};d.addEventListener('close',endFx);
      const exit=d.querySelector('[data-pavilion-exit]');
      const status=d.querySelector('.pavilion-interior-actions [role="status"]');
      const meters=[...d.querySelectorAll('[data-pavilion-vital]')];
      const hpStart=g.hp,mpAcc={frac:0};
      const party=companions.map(({a})=>a).filter(actorStanding).map(actor=>({
        actor,hp:actor.morale??100,cooldown:actor.helpRemainingMs||0,
      }));
      let elapsed=0,last=performance.now(),timer,dirty=false;
      const paint=()=>{
        meters.forEach((card,i)=>{
          const {a,name}=actors[i], hp=a?(a.morale??100):g.hp, max=a?100:g.hpMax;
          card.querySelector('.hp-ring').style.setProperty('--hp',Math.max(0,Math.min(100,100*hp/max)));
          if(!a)card.querySelector('.mp i').style.width=Math.max(0,Math.min(100,100*g.mp/g.mpMax))+'%';
          const seconds=Math.ceil((a?.helpRemainingMs||0)/1000);
          const skill=seconds?`${seconds}s`:en?'Ready':'พร้อม';
          const detail=a?`${en?'Skill':'สกิล'} ${skill}`:`${t('battle.mp')} ${Math.round(g.mp)}/${g.mpMax}`;
          card.querySelector('small').textContent=`HP ${Math.round(hp)}/${max}`;
          card.title=`${name} · HP ${Math.round(hp)}/${max} · ${detail}`;
        });
      };
      stopRest=()=>{
        clearInterval(timer);
        if(dirty){dirty=false;g.save();}
      };
      const recover=()=>{
        if(!scene.isConnected||!d.open){stopRest();return;}
        const now=performance.now(),dt=Math.min(250,now-last);
        last=now;
        if(document.hidden)return;
        elapsed+=dt;
        g.hp=teaRecoveredHp(hpStart,g.hpMax,elapsed);
        regenMp(g,mpAcc,dt);
        for(const {actor,hp,cooldown} of party){
          actor.morale=teaRecoveredHp(hp,100,elapsed);
          actor.helpRemainingMs=Math.max(0,Math.round(cooldown*(1-elapsed/TEA_SLEEP_MS)));
        }
        dirty=true;
        paint();
        if(g.hp>=g.hpMax&&g.mp>=g.mpMax&&party.every(({actor})=>actor.morale>=100&&!actor.helpRemainingMs)){
          status.textContent=en?'Rest complete':'ฟื้นพลังเต็มแล้ว';
          stopRest();
        }
      };
      status.textContent=en?'Recovering…':'กำลังฟื้นพลัง…';
      paint();
      timer=setInterval(recover,100);
      exit.onclick=async()=>{
        stopRest();
        exit.disabled=true;
        scene.classList.add('pavilion-rising');
        const animations=scene.getAnimations({subtree:true});
        await Promise.allSettled(animations.map(animation=>animation.finished));
        if(d.open&&exit.isConnected)d.close();
      };
    },'pavilion-interior-dialog');
  onDlgClose(()=>{stopRest();openDungeon();});
}

function onTravelProfileClose(resume){
  const back=()=>{
    if(!heroProfile.hidden||dlg.open)return;
    observer.disconnect();
    dlg.removeEventListener('close',back);
    if(started&&!g.over&&!g.battle&&!g.pendingRecovery)resume();
  };
  const observer=new MutationObserver(back);
  dlg.addEventListener('close',back);
  observer.observe(heroProfile,{attributes:true,attributeFilter:['hidden']});
}

function openBorderTeam(atGate=false) {
  const paint=()=>teamManageHtml(g,travelPortrait,'','combat',{travel:true});
  const bind=d=>{
    d.querySelectorAll('[data-border-medicine]').forEach(b=>b.onclick=()=>{
      if(!g.healBorderCompanion(b.dataset.borderActor,b.dataset.borderMedicine,{atGate}))return;
      sfx('coin');
      d.innerHTML=paint();
      bind(d);
      const next=[...d.querySelectorAll('[data-border-medicine]')].find(el=>
        el.dataset.borderActor===b.dataset.borderActor&&el.dataset.borderMedicine===b.dataset.borderMedicine);
      (next&&!next.disabled?next:d.querySelector('[data-close]')).focus();
    });
  };
  modal(paint(),bind,'team-manage travel-manage');
}

/** FB6-T1 (EV1): ลุงแจว always speaks in the talk scene - at the harbour and at his house on the border. */
let harbourVerse = null;   // BS1: the verse or hum being sung in the poem window
/** it goes quiet when skipped, when a line is changed, and when any of his windows is opened or closed */
function stopVerse() { harbourVerse?.stop(); harbourVerse = null; }
const ferrymanScene = cls => { stopVerse(); return openTalkScene({ who:BOATMAN.name[getLang()==='en'?'en':'th'], npc:talkPortrait('boatman', g.zone, 'normal', { profile:() => BOAT_ART.portrait }), cls, actor:'boatman', sceneId:'boatman-first' }); };
function openBorderBoatman() {
  const en=getLang()==='en', label=o=>o[en?'en':'th'];
  const say=ferrymanScene('harbour-talk');
  say({ text:en?'Come in, traveler. I keep my oars here, above the falls.':'เข้ามาสิพ่อหนุ่ม ลุงเก็บไม้พายไว้ที่นี่ เหนือน้ำตก', choices:[
    ...(canListen(g)?[{label:label(BOATMAN_TEXT.listen),gold:true,attr:'data-boat-song="listen"',act:()=>{if(g.boatListen())dlg.close();}}]:[]),
    ...(canSing(g)?[{label:label(BOATMAN_TEXT.talk),gold:true,attr:'data-boat-song="sing"',act:()=>{if(g.boatSing())dlg.close();}}]:[]),
    {label:en?'Return to the trail':'กลับเส้นทางชายแดน',act:()=>dlg.close()},
  ] });
  onDlgClose(()=>{if(g.storyQueue.length||g.notices.length)whenIdle(openDungeon);else openDungeon();});
}

/** Yama stands at the far gate of a finished border route: the gate's own scenes (keeper, gift, farewell) come first, then the crossing. */
function arriveAtGate(to) {
  const arrive=()=>startMapJourney(to,'dungeon');
  const proceed=()=>{
    if(g.bossGuideFollowing?.()&&!g.home67Guest?.())runBossGuideStory('farewell',arrive);   // T8a: HOME-67 never says farewell at the gate
    else if(g.bossGuideWaiting?.()){
      const place=routeBossCave(dungeonStatus(g)?.route.id)?'ถ้ำ':'ทางเข้าเส้นทางชายแดน';
      modal(getLang()==='en'?`<h2>The inspector is waiting at the ${place==='ถ้ำ'?'cave':'trail entrance'}</h2><p>Go back and speak to the inspector so you can travel to the next realm together.</p><button data-return-guide>Find the inspector</button>`:`<h2>ผู้ตรวจการรอที่${place}</h2><p>ย้อนกลับไปคุยกับผู้ตรวจการที่${place} เพื่อให้เขาพาเดินทางไปยังดินแดนใหม่</p><button data-return-guide>กลับไปตามหา</button>`,d=>{d.querySelector('[data-return-guide]').onclick=()=>openDungeon();});
    }
    else arrive();
  };
  if(g.silentGateDue?.()){playStoryScene(Z4A.silentStory,proceed);return;}   // T8a (1.8): the gate nobody keeps, then Zone 4 - HOME-67 goes in with the team (no farewell)
  if(g.cerberusFightDue?.()){playCerberusScene(proceed);return;}   // T6/6: the western gate - NC-1, the scene, the fight, his bow (NC-3) - and only then Musashi's farewell
  if(g.gateFightDue?.()){playGateScene(proceed);return;}   // T5'/4: Guan Yu keeps the gate - NG-1, the scene, the fight, his win scene - and only then Yomathat's gift (the farewell)
  proceed();
}

/** FB6-T1 (EV3a): a border screen is shown only when its ground and occluders are decoded - until then the normal loading page stands in front of it. */
function holdScene(load) {
  if(!load)return;
  g.sceneLoading=(g.sceneLoading||0)+1;
  coverScene(g.zone,load).finally(()=>{g.sceneLoading--;if(!g.sceneLoading)g.onChange();});
}
function openDungeon() {
  if(!dungeonStatus(g)||g.battle||g.pendingRecovery)return;
  hideBattlePlace();standOnRoad();
  let destroy=null;
  const loadArt=dungeonSceneLoad(g);
  let onFirstFrame;
  const firstFrame=loadArt && getGraphicsMode()==='performance'
    ? new Promise(resolve=>{onFirstFrame=resolve;}) : null;
  const sceneLoad=firstFrame ? async progress=>{
    await loadArt(progress);
    await firstFrame;
  } : loadArt;
  modal('<div id="dungeon-root"></div>',d=>{
    destroy=mountDungeonView(d.querySelector('#dungeon-root'),g,{
      onFirstFrame,
      onGuide:()=>{destroy?.();destroy=null;runBossGuideStory('welcome',()=>openDungeon());},
      onMerchant:()=>{destroy?.();destroy=null;openMerchant();   // T3/2: the same shop as in town; closing it puts Yama back on the route
        const back=()=>{if(dlg.open)return;dlg.removeEventListener('close',back);if(dungeonStatus(g)&&!g.battle&&!g.pendingRecovery)openDungeon();};
        dlg.addEventListener('close',back);},
      onBoatman:()=>{destroy?.();destroy=null;openBorderBoatman();},
      onColosseum:()=>{
        destroy?.();destroy=null;
        if(g.colosseumDue(COL.checkpoint)){playColosseumScene(()=>openDungeon());return;}
        if(g.colosseumReplayDue()){openColosseumReplay();return;}
        const en=getLang()==='en',done=g.colosseumNext()===null;
        modal(`<h2>${en?'Lucifer’s Colosseum':'โคลอสเซียมของลูซิเฟอร์'}</h2>
          <p>${done?(en?'All bouts cleared.':'ผ่านการประลองครบทุกด่านแล้ว'):(en?'Return with HOME-67 to enter.':'กลับมาพร้อม HOME-67 เพื่อเข้าประลอง')}</p>
          <button class="gold" data-close>${en?'Return to the trail':'กลับเส้นทางชายแดน'}</button>`);
        onDlgClose(openDungeon);
      },
      onRest:()=>{destroy?.();destroy=null;openBorderPavilion();},
      onChallenge:()=>{
        destroy?.();destroy=null;
        const returnToTrail=()=>{if(!g.pendingRecovery)openDungeon();};
        if(routeChallengeCamp(dungeonStatus(g)?.route.id))openChallenge(returnToTrail);
        else openCaveInterior(returnToTrail);
      },
      onEncounter:(location,opts)=>{
        destroy?.();destroy=null;
        // T5'/3 (Rae 6.1): the middle of the cave on the walk with Yomathat - NF-1, then the cage scene, then the checkpoint goes on as before
        if(!opts?.chased&&!location?.patrol&&g.z34ArriveDue?.(location?.checkpoint)){playStoryScene(Z4A.arriveStory,()=>openDungeon());return;}   // T8a: the cave of Frontier 3-4 (z34-arrive), then the checkpoint goes on
        if(!opts?.chased&&!location?.patrol&&location?.checkpoint===2&&g.colosseumDue?.(COL.checkpoint)){playColosseumScene(()=>openDungeon());return;}   // T8a/2: Lucifer's colosseum comes before that checkpoint's own fight
        if(!opts?.chased&&!location?.patrol&&g.ryujinFightDue?.(location?.checkpoint)){playRyujinScene(()=>openDungeon());return;}   // T6/5: the water cave (NR-1, the scene, the fight, the win scene) comes before that checkpoint's own fight
        if(!opts?.chased&&!location?.patrol&&g.caveSceneDue(location?.checkpoint)){playCaveScene(()=>openDungeon());return;}
        if(g.startDungeonEncounter(opts?.chased?opts:location?.patrol?{patrol:location.patrol}:location?.checkpoint))openBattle(()=>{if(!g.pendingRecovery)openDungeon();});
        else{g.dungeonChaseCooldown=true;openDungeon();}
      },
      onArrival:to=>{destroy?.();destroy=null;arriveAtGate(to);},
      onLeave:()=>{destroy?.();destroy=null;if(g.leaveBorderDungeon())openFrontierWalk();},
      isPaused:()=>pauseDlg.open||userPaused||autoPausePending||!!g.sceneLoading,
      onHud:function borderHud(action){
        if(action==='pause'){
          openPause(true);
          // The pause menu replaces the same dialog as the border. Return via
          // the border HUD so its renderer is destroyed and mounted again.
          pauseDlg.querySelector('#pause-settings').onclick=()=>{finishPause();borderHud('settings');};
          pauseDlg.querySelector('#pause-more').onclick=()=>{finishPause();borderHud('manual');};
          return;
        }
        if(action==='profile'){
          destroy?.();destroy=null;dlg.close();openHeroProfile();onTravelProfileClose(openDungeon);return;
        }
        destroy?.();destroy=null;({settings:openSettings,manual:openHelp,bag:openBag,team:openBorderTeam})[action]?.();
        const back=()=>{if(dlg.open)return;dlg.removeEventListener('close',back);if(dungeonStatus(g)&&!g.battle&&!g.pendingRecovery)openDungeon();};
        dlg.addEventListener('close',back);
      },
      onMenu:()=>{destroy?.();destroy=null;openBag();
        const back=()=>{if(dlg.open)return;dlg.removeEventListener('close',back);if(dungeonStatus(g)&&!g.battle&&!g.pendingRecovery)openDungeon();};
        dlg.addEventListener('close',back);
      },
    });
    const generation=dlgGen;
    const close=()=>{if(d.open&&generation===dlgGen)return;destroy?.();destroy=null;d.removeEventListener('close',close);if(!roadBusy())offRoad();};d.addEventListener('close',close);
  },'dungeon-dialog');
  holdScene(sceneLoad);
}
// ---------- BS1: Lung Chaew sings (src/boat-song.js) ----------
/** The verse (or the hum) of a harbour just recorded; the sung line lights up in the poem window. */
function singVerse(zone, choices, root) {
  stopVerse();
  const rows = [...root.querySelectorAll('[data-poem-line]')], skip = root.querySelector('[data-verse-skip]');
  const light = at => rows.forEach(row => row.classList.toggle('singing', Number(row.dataset.poemLine) === at));
  const quiet = () => { light(-1); skip.hidden = true; };
  let over = false;
  const verse = playVerse({ zone, choices, onLine:light, onEnd:() => { over = true; quiet(); harbourVerse = null; } });
  if (over) return;
  harbourVerse = { stop() { verse.stop(); quiet(); } };
  skip.hidden = !verse.sung;
  skip.onclick = () => verse.skip();
}
/** The whole song. first = the one time the fourth verse completes the quest (Rae's lines before and after it); otherwise "hear it again". */
function openBoatSong({ first }) {
  stopVerse();
  const zone = g.zone, lang = getLang() === 'en' ? 'en' : 'th';
  const audio = songAudio(BOAT_SONG.url);   // fetched now, not when the game opens
  let release = null;
  const letGo = () => { release?.(); release = null; };
  const talk = (lines, onLast, onDone) => {
    const say = ferrymanScene('harbour-talk boat-song-talk');
    onDlgClose(() => { letGo(); dropSong(audio); });
    const show = i => {
      const row = lines[i], hero = row.who === 'yama', last = i === lines.length - 1;
      if (last) onLast?.();
      say({ text:row[lang], name:hero ? (lang === 'en' ? 'Yama' : 'ยามา') : BOATMAN.name[lang], speaker:hero ? 'hero' : 'npc',
        next:{ label:t('talk.next'), act:() => last ? onDone() : show(i + 1) } });
    };
    show(0);
  };
  const sing = () => {
    letGo(); release = holdBgm({ now:true });
    closeTalk(); dlg.replaceChildren(); openDlg('boat-song-stage');
    const gen = dlgGen, keys = new AbortController();
    const scene = mountBoatSong(dlg, { zone, lang, audio, skipLabel:t('harbour.skip'), alive:() => gen === dlgGen && dlg.open, held:() => pauseDlg.open, onEnd:() => {
      keys.abort(); letGo();   // the music goes on from where it stopped
      if (first) talk(BOAT_SONG_TALK.after, null, () => dlg.close());
      else showHarbourMenu();
    } });
    dlg.addEventListener('cancel', e => { e.preventDefault(); scene.skip(); }, { signal:keys.signal });   // Esc = skip the song, not the window
    onDlgClose(() => { keys.abort(); scene.stop(); letGo(); });
  };
  // the music stops while he says "listen", so the song starts on the next tap
  if (first) talk(BOAT_SONG_TALK.before, () => { release ||= holdBgm(); }, sing);
  else sing();
}
function openHarbour() {
  if (g.bellCall || !g.atHarbour() || g.battle || g.mapTravel) return;
  if (!g.zoneTravel.ports[g.zone]) g.activatePort();
  if (!g.harbourBellAvailable()) return showHarbourMenu();

  pendingTalk = null;
  const bell = HARBOUR_BELLS[g.zone];
  const p = g.player;
  // Approach from the land side. Keep the hand clear of the post.
  if (!g.walkTo(...bellApproach(bell)) && !g.walkTo(bell.x, bell.y)) {
    g.log('ตรงนั้นเดินไปไม่ถึง', 'bad');
    return;
  }
  warmForge(g.outfit || g.zone,'ring');
  g.bellCall = { zone:g.zone, tx:p.tx, ty:p.ty, elapsed:null };
}

function updateBellCall(dt) {
  const call = g.bellCall, p = g.player;
  if (g.over || g.battle || dlg.open || g.mapTravel || g.zone !== call.zone || !g.harbourBellAvailable() ||
      (p.tx != null && (p.tx !== call.tx || p.ty !== call.ty))) {
    g.bellCall = null;
    return;
  }
  if (g.paused || p.tx != null) return;
  if (call.elapsed == null) {
    if (Math.hypot(p.x-call.tx,p.y-call.ty) > 18 || !g.atHarbour()) {
      g.bellCall = null;
      return;
    }
    p.face = 1;
    call.elapsed = 0;
    return;
  }
  const before = call.elapsed;
  call.elapsed += dt;
  if (before < BELL_CONTACT_MS && call.elapsed >= BELL_CONTACT_MS) {
    g.harbourBellAt = performance.now();
    sfx('harbourBell');
  }
  if (call.elapsed >= BELL_CONTACT_MS + 900) {
    g.bellCall = null;
    showHarbourMenu();
  }
}
function showHarbourMenu(mode = 'bell') {
  const destinations = harbourDestinations(g), open = g.harbourBellAvailable();
  const say = ferrymanScene('harbour-talk'), close = { label:t('room.close'), act:() => dlg.close() };
  // BS1: once the song is his, it can be heard again here (also in saves that finished the quest before the song had a voice)
  const again = g.boatman?.quest === 'done' ? [{ label:t('harbour.replaySong'), attr:'data-harbour-replay', act:() => openBoatSong({ first:false }) }] : [];
  if (mode === 'sail' || !open) {
    say({ text:destinations.length ? t('harbour.sail') : t(seizedActive(g) ? 'harbour.locked' : 'harbour.noDestination'), choices:[
      ...destinations.map(k => ({ label:tx(ZONES.find(z => z.k === k).name), gold:true, attr:`data-sail="${k}"`, act:() => sailTo(k) })),
      ...(!open && mode !== 'sail' ? again : []),
      open ? { label:t('harbour.back'), attr:'data-harbour-back', act:() => showHarbourMenu() } : close,
    ] });
    return;
  }
  say({ text:t('harbour.greeting'), choices:[
    { label:t('harbour.talk'), gold:true, attr:'data-harbour-talk', act:openBoatPoem },
    { label:t('harbour.sail'), attr:'data-harbour-sail', act:() => showHarbourMenu('sail') },
    ...again,
    close,
  ] });
}
function openBoatPoem() {
  const zone = g.zone, b = ensureBoatman(g), scheme = BOAT_POEMS[zone], lang = getLang() === 'en' ? 'en' : 'th';
  if (!scheme || !g.atHarbour() || !g.harbourBellAvailable()) return;
  const saved = boatPoem(zone, b.poems[zone]) ? [...b.poems[zone]] : [null, null];
  const count = () => Object.keys(BOAT_POEMS).filter(k => boatPoem(k,b.poems[k])).length;
  const selectLine = (slot, options) => {
    const label = esc(t('harbour.line', { n:slot * 2 + 2 }));
    return `<label class="boat-poem-choice">
      <select data-poem-slot="${slot}" aria-label="${label}">
        <option value="" disabled${saved[slot] == null ? ' selected' : ''}>${esc(t('harbour.chooseLine', { n:slot * 2 + 2 }))}</option>
        ${options.map((line,i) => `<option value="${i}"${i === saved[slot] ? ' selected' : ''}>${esc(line[lang])}</option>`).join('')}
      </select></label>`;
  };
  const say = ferrymanScene('harbour-talk boat-poem-talk');
  const box = say({ text:t('harbour.poemAsk'), extraHtml:`<div class="boat-poem-preview">
      <div data-poem-line="0">${esc(scheme[0][lang])}</div>
      <div data-poem-line="1">${selectLine(0, scheme[1])}</div>
      <div data-poem-line="2">${esc(scheme[2][lang])}</div>
      <div data-poem-line="3">${selectLine(1, scheme[3])}</div>
      <button type="button" class="boat-verse-skip" data-verse-skip hidden>${esc(t('harbour.skip'))} ›</button>
    </div>
    <p role="status">${esc(t('harbour.progress', {n:count()}))}</p>`, choices:[
      { label:t('harbour.record'), gold:true, disabled:saved.includes(null), attr:'data-poem-record', act:() => {
        const record = recordVerse(g, saved);
        if (!record) return;
        sfx('item'); box.el.querySelector('[role=status]').textContent = t('harbour.saved', {n:count()});
        if (record.finale) openBoatSong({ first:true });   // the fourth harbour: no hum, straight to the song
        else singVerse(zone, [...saved], box.el);
      } },
      { label:t('harbour.back'), attr:'data-harbour-back', act:() => showHarbourMenu() },
    ] });
  onDlgClose(stopVerse);
  box.el.querySelectorAll('[data-poem-slot]').forEach(slot => slot.onchange = () => {
    stopVerse();
    saved[Number(slot.dataset.poemSlot)] = Number(slot.value);
    box.el.querySelector('[data-poem-record]').disabled = saved.includes(null);
  });
}
/** wait until nothing is open / playing, then run `cb` (the scenes of this package chain this way) */
function whenIdle(cb) {
  const w = () => {
    if (g.over || g.battle) return;
    if (dlg.open || storyPlaying || g.storyQueue.length || g.notices.length || g.pendingReward || rewardOpen) { setTimeout(w, 250); return; }
    cb();
  };
  setTimeout(w, 300);
}
function sailTo(to) {
  // T5'/7 (Rae 10.2): the very first ride starts with the boatman's one-page greeting; every ride starts with one of his three boarding lines
  const go = () => { g.log(`🚣 ${boatLine(g, 'board', getLang())}`, 'event'); startMapJourney(to, 'boat'); };
  if (g.boatFirstRide()) { if (dlg.open) dlg.close(); g.onChange(); whenIdle(go); return; }
  go();
}
/** FB6-T1 (EV0): the caretaker of the zone being left (กานต์ / ซาโตริ / ซิบิล / ไซเฟอร์ - the same worker, renamed per branch) in the talk scene. */
const kanScene = () => ({ who:txName(crewName(CREW.find(c => c.k === 'kan'), g.zone)), npc:talkPortrait('kan', g.zone, 'normal', { profile:talkProfile }), actor:`kan-${g.zone}` });
function startBorderExpedition(to) {
 // FB7 GU3: the caretaker speaks at the gate Yama walked down to, so the gate court stays behind the talk - never the town (a finished road must not show through either).
 if(typeof showBattlePlace==='function')void showBattlePlace({gate:true});
 const say=openTalkScene(kanScene());
 let go=false;
 // FB7 GU4: out of the gate the road starts at its mouth, even when a road is already under way (its progress is kept).
 onDlgClose(()=>{
  if(!go){openFrontierWalk();return;}
  if(dungeonStatus(g))g.restartBorderDungeon();else if(!g.beginBorderDungeon(to)){openFrontierWalk();return;}
  openDungeon();
 });
 say({text:t('travel.handoff'),choices:[
   {label:t('travel.setOut'),gold:true,attr:'data-border-go',act:()=>{go=true;dlg.close();}},
   {label:t('travel.notYet'),attr:'data-border-stay',act:()=>dlg.close()},
 ]});
}
/** Play the frontier scene and any encounter before starting the return journey. */
function startWalkBack(to) {
  if (!g.walkBackPrelude(to)) { openFrontierWalk(); return; }
  borderGateLatched = true;
  if (dlg.open) dlg.close();
  const cross = () => {
    if (g.walkBackReady(to)) startMapJourney(to, 'walk');
    else openFrontierWalk();
  };
  whenIdle(() => {
    if (to !== 'asia' || !walkBackCavePending(g)) { cross(); return; }
    if (!g.startZoneEvent(Z4G_KEYS.caveEvent)) { openFrontierWalk(); return; }
    openBattle(outcome => { if (outcome === 'win') whenIdle(cross); });
  });
}
async function startMapJourney(to,mode='boat') {
 if(g.mapTravel||g.travelLoading)return;
 const destOutfit=g.outfit||to,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(mode!=='boat'){return crossBorder(to,mode,destOutfit,reduced);}
 // F14 (owner 15 Nov): by boat the order is pick the destination -> the ferry comes -> it floats off to the far right -> loading page -> the
 // destination map. So nothing is loaded up front: the pictures are fetched quietly during the ferry scene (prewarmZone) and the game's own
 // loading page (preloadZone) only appears when the boat is gone, if anything is still missing.
 if(!beginMapTravel(g,to,{mode,reduced,load:mode==='boat'?()=>preloadZone(to,destOutfit,null,{minMs:900}):null}))return;
 if(mode==='boat')prewarmZone(to,destOutfit);
 dlg.close();g.paused=false;setFullMap(false);
 const panel=document.createElement('section');panel.id='map-travel-panel';panel.setAttribute('role','status');
 panel.style='position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:10010;width:min(560px,92vw);box-sizing:border-box;background:var(--panel,#281d22);color:var(--text,#ffe7c4);border:1px solid var(--gold,#d4a355);border-radius:12px;padding:12px;text-align:center;line-height:1.65';
 const blocker=document.createElement('div');blocker.style='position:fixed;inset:0;z-index:10000';blocker.setAttribute('aria-label',(getLang()==='en'?'Travelling':'กำลังเดินทาง'));document.body.append(blocker);
 const text=document.createElement('p');text.style.margin='0 0 8px';panel.append(text);
 const skip=document.createElement('button');skip.textContent=(getLang()==='en'?'Skip journey':'ข้ามฉากเดินทาง');panel.append(skip);
 const cancel=document.createElement('button');cancel.textContent=(getLang()==='en'?'Cancel':'ยกเลิก');panel.append(cancel);document.body.append(panel);
 let last=performance.now(),frame=0,done=false;
 const keyguard=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!g.mapTravel?.committed&&cancelMapTravel(g))close();}else if(e.key!=='Tab'&&!panel.contains(document.activeElement)&&!blocker.contains(document.activeElement)){e.preventDefault();e.stopImmediatePropagation();}};document.addEventListener('keydown',keyguard,true);skip.focus();
 let handoff=null,handedOver=false;
 const endHandoff=()=>{handoff?.destroy();handoff=null;blocker.classList.remove('story-talk');panel.hidden=false;panel.style.display='';};
 // FB6-T1 (EV0): the caretaker's hand-over is the same talk scene here; the boat waits for the answer.
 const askHandoff=()=>{
  const scene=kanScene();panel.hidden=true;panel.style.display='none';blocker.classList.add('story-talk');   // same box height as in the windows
  handoff=createTalkBox({host:blocker,onTap(){handoff?.finish();}});
  stageScene(blocker,[{who:scene.who,actor:scene.actor,speaker:'npc'}],{sceneId:'travel-handoff'}).speak(scene.actor);
  handoff.show({who:scene.who,npc:scene.npc,hero:talkPortrait('yama',battleHeroStyle(),'normal',{profile:talkProfile}),speaker:'npc',text:t('travel.handoff'),
   actionsHtml:`<button type="button" class="gold" data-talk-choice data-border-go>${esc(t('travel.setOut'))}</button><button type="button" data-talk-choice data-border-stay>${esc(t('travel.notYet'))}</button>`});
  handoff.el.querySelector('.tk-next').hidden=true;
  const go=handoff.actionsEl.querySelector('[data-border-go]');go.focus();
  go.onclick=()=>{handedOver=true;if(g.mapTravel)g.mapTravel.elapsed=Number.MAX_SAFE_INTEGER;endHandoff();last=performance.now();};
  handoff.actionsEl.querySelector('[data-border-stay]').onclick=()=>{if(cancelMapTravel(g))close();};
 };
 const close=()=>{if(done)return;done=true;cancelAnimationFrame(frame);endHandoff();panel.remove();blocker.remove();document.removeEventListener('keydown',keyguard,true);g.paused=dlg.open;refresh();g.onChange();};
 skip.onclick=()=>{
  const fail=()=>{close();g.log('เดินทางไม่ได้ กรุณาลองใหม่','bad');};
  if(g.mapTravel?.loaded){if(finishMapTravel(g))close();else fail();return;}
  skip.disabled=true;skipMapTravel(g).then(ok=>ok?close():fail());   // destination pictures still loading: wait for them (loading page), then change zone
 };
 cancel.onclick=()=>{if(cancelMapTravel(g))close();};
 const animate=now=>{
  if(done)return;
  if(!g.mapTravel){close();return;}
  if(g.mapTravel.phase==='handoff'&&!handedOver){if(!handoff)askHandoff();last=now;frame=requestAnimationFrame(animate);return;}
  advanceMapTravel(g,now-last);last=now;
  const a=g.mapTravel;if(!a){close();return;}
  if(a.committed && !a.prepared){
   g.assetsLoading=true;
   preloadZone(to,destOutfit).finally(()=>{
    g.assetsLoading=false;a.prepared=true;last=performance.now();
    if(!done)frame=requestAnimationFrame(animate);
   });
   return;
  }
  const phase={approach:(getLang()==='en'?'The boat is docking. Nira is on her way.':'เรือกำลังเข้าเทียบท่า · นิรากำลังเดินมา'),board:(getLang()==='en'?'Yama and Nira board the boat.':'ยามาและนิรากำลังขึ้นเรือ'),depart:(getLang()==='en'?'The boat sets off to the right.':'ออกเดินทางไปทางขวา'),arrive:(getLang()==='en'?'The boat approaches the new dock from the left.':'ถึงปลายทาง · เรือเข้าจากแม่น้ำทางซ้าย'),land:(getLang()==='en'?'Yama and Nira step onto the pier.':'ยามาและนิราขึ้นท่าเรือ')};
  text.textContent=phase[a.phase]||'';cancel.hidden=a.committed;frame=requestAnimationFrame(animate);
 };frame=requestAnimationFrame(animate);
 return true;
}

/** FB6-T1 (EV31/EV32/EV33): through a gate on foot (dungeon / frontier-return / walk back). One crossing = one zone change: the game's own loading page covers the screen, the zone
 *  changes under it and the same page goes on until the new ground is ready. No panel over an empty screen, and nothing that can be silently dropped half way. */
async function crossBorder(to,mode,destOutfit,reduced){
 const from=g.zone;let started=false,entered=false;
 // FB7 GU5 / GU7: on foot, out or back, the road comes out in the destination's gate court - its pictures are fetched under the same loading page.
 const court=()=>frontierSceneLoad(to,themeBackground(to,'frontier'));
 court()?.(()=>{}).catch(()=>{});
 const commit=()=>{
  started=true;g.paused=false;borderGateLatched=true;
  if(!beginMapTravel(g,to,{mode,reduced}))return false;
  if(dlg.open)dlg.close();
  setFullMap(false);setMapZoom(0);
  entered=!!finishMapTravel(g);
  return entered;
 };
 g.travelLoading=true;g.assetsLoading=true;g.paused=true;   // assetsLoading: the arrival scene waits for this page to leave
 try{await preloadZone(to,destOutfit,null,{minMs:900,commit});}
 catch{if(!started)commit();}
 finally{g.travelLoading=false;g.assetsLoading=false;g.paused=dlg.open;}
 if(!entered){
  g.log('เดินทางไม่ได้ กรุณาลองใหม่','bad');
  if(g.zone===from){if(mode==='dungeon')openDungeon();else openFrontierWalk();}
  return false;
 }
 const rest=court();if(rest)await coverScene(to,rest);
 arriveInGateCourt(mode!=='dungeon');
 refresh();g.onChange();
 return true;
}
/** FB7 GU5: out of the road Yama stands at its mouth in the gate court. The arrival story / "back in the zone" window plays with the court behind it,
 *  and closing it leaves him there: he walks up through the gate into the town himself.
 *  GU7: `back` = the way back, by the lower steps. In the seized world the Guard at this gate still comes first (story, team page, fight, his release, the fire). */
function arriveInGateCourt(back=false) {
 const zone=g.zone;
 borderGateLatched=true;breachPrepOffered=true;
 courtDue=back;
 standAtRoadMouth(zone,g.breachMarch()?.key||g.breachPending()?.key,back);
 void showBattlePlace({gate:true});
 const wait=()=>{
  if(g.over||g.zone!==zone||g.pendingRecovery){courtDue=false;return;}
  // GU7 seized world: the Guard fight takes the backdrop away; the court is put back behind the windows that follow it
  if(back&&typeof battlePlace!=='undefined'&&!battlePlace&&!g.battle&&!g.pendingZone&&!g.assetsLoading)void showBattlePlace({gate:true});
  if(g.battle||g.pendingZone||g.assetsLoading||g.pendingLevel||g.pendingReward||rewardOpen||dlg.open||storyPlaying||g.storyQueue.length||g.notices.length){setTimeout(wait,250);return;}
  if(g.returnGuardAtGate()){openReturnGuard();setTimeout(wait,250);return;}   // the court walk opens after the Guard is freed, not instead of him
  courtDue=false;
  enterGateCourt();
 };
 setTimeout(wait,300);
}
function openOutfit() {
  const en=getLang()==='en';
  pauseForDlg();
  modal(`<h2>👘 ${en?'Yama’s wardrobe':'ห้องเครื่อง Yama'}</h2>
    <p class="outfit-note">${en?'Wear any unlocked outfit in any zone.':'เลือกชุดที่ได้รับแล้ว สวมได้ทุกสาขา'}</p>
    <div class="outfit-list">
    ${ZONES.map(z => {
      const lock = !g.outfitsOwned?.includes(z.k), here = (g.outfit || 'th') === z.k;
      const title=en ? tx(z.name)+' outfit' : 'ชุด'+z.name.replace(/^โซน/, '');
      const folders = { asia:'Asia', west:'West', cyberhell:'CyberHell' };
      const face = z.k === 'th' ? 'img/hero-yama.webp' : `img/${folders[z.k]}/hero-yama-${z.k}.webp`;
      return `<div class="outfit-card${here ? ' selected' : ''}${lock ? ' locked' : ''}">
        <img src="${face}" alt="${esc(en?title:'ชุด'+z.name)}" loading="lazy">
        <span class="outfit-info"><b>${esc(title)}</b>
          ${z.sub ? `<small>${esc(zoneSubtitle(z))}</small>` : ''}
          <span>${en ? lock ? `🔒 Buy from the Underworld Merchant in ${esc(tx(z.name))}` : here ? '✓ Equipped' : 'Available' : lock ? `🔒 ซื้อจากพ่อค้านรกใน${esc(z.name)}` : here ? '✓ กำลังสวม' : 'พร้อมสวม'}</span></span>
        ${here ? `<button class="sm" disabled>${en?'Equipped':'ชุดปัจจุบัน'}</button>`
               : `<button class="sm" data-outfit="${z.k}" ${lock ? 'disabled' : ''}>${en ? lock ? '🔒 Locked' : 'Equip' : lock ? '🔒 ยังสวมไม่ได้' : 'สวม'}</button>`}
      </div>`;
    }).join('')}
    </div>
    <div class="row"><button class="gold" data-close>${en?'Done':'เสร็จแล้ว'}</button></div>`,
    d => { d.classList.add('outfit'); d.querySelectorAll('[data-outfit]').forEach(b => b.onclick = () => {
      if (!g.setOutfit(b.dataset.outfit)) return;
      warmZone(b.dataset.outfit); sfx('gong'); dlg.close(); refresh();
    }); });
}

// ---------- ภาพ/ชื่อไอเท็ม (ชุด 28B) ----------
/** ชื่อไอเท็มตามภาษา — ไอเท็มที่มี nameKey ผ่าน i18n (น้ำมนต์) ที่เหลือใช้ชื่อไทยเดิมตามขอบเขตรอบ C2 */
const crewAbility = actor => {
  const c=typeof actor==='string'?(actor==='guard'?g.guard||actor:g.battleCrew().find(c=>c.k===actor)||g.crew.find(c=>c.k===actor)||actor):actor;
  return c?.guestGuide?tx(`พลังผู้ตรวจการ · โจมตี ${g.allyStats(c).dmg}`):describeCrewAbility(c,g.zone,g.training);
};
const itemText = (k, field) => ITEMS[k]?.[field+'Key'] ? t(ITEMS[k][field+'Key']) : getLang() === 'en' && ITEMS[k]?.[field+'En'] ? ITEMS[k][field+'En'] : tx(ITEMS[k]?.[field]);
// นับยาทุกระดับ (หีบยา/น้ำมนต์/น้ำชา ของทุกโซน) — ใช้บอกว่ากล่องยาเตรียมศึก "มีของ" หรือไม่
const itemName = k => ITEMS[k]?.nameKey ? t(ITEMS[k].nameKey) : (itemText(k, 'name') || k);
/** ภาพชั่วคราวของไอเท็มที่ยังไม่มีไฟล์จริง ใช้ placeholder/glyph/fallback จากข้อมูลไอเท็ม
 *  พอวางไฟล์ img/<ITEMS[k].img>.png จริง ภาพนี้จะไม่ถูกใช้อีกเอง ไม่ต้องแก้โค้ด
 *  สีเท่า token --gold (#d4a355) / --muted (#2a171d) ใน index.html — data-URI อ่านตัวแปร CSS ไม่ได้ */
const placeholderSrc = text => {
  const emoji = [...String(text)].length <= 2 && /\p{Extended_Pictographic}/u.test(String(text));   // glyph อีโมจิ (เช่น ❤️) ใหญ่เต็มกรอบ ไม่ใช่ตัวอักษรเล็ก
  return 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="4" y="4" width="56" height="56" rx="10" fill="#2a171d" stroke="#d4a355" stroke-width="3" stroke-dasharray="6 4"/><text x="32" y="${emoji ? 43 : 40}" font-size="${emoji ? 32 : 20}" font-weight="700" text-anchor="middle" fill="#d4a355" font-family="sans-serif">${text}</text></svg>`
).replace(/'/g, '%27');
};
/** <img> ของไอเท็ม — ไฟล์หายใช้ fallback ที่แสดงได้แทนรูปแตก */
function itemImg(k, attrs = '') {
  const d = ITEMS[k]; if (!d) return '';
  const src = k === 'mirror' ? MAGIC_MIRROR_URL : artUrl(d.img) || `img/${d.img}.webp`;
  const ph = ` onerror="this.onerror=null;this.src='${placeholderSrc(d.placeholder || d.glyph || d.fallback)}'"`;
  return `<img src="${src}" alt="${esc(itemName(k))}" ${attrs}${ph}>`;
}

function bagUseWhy(k) {
  const d = ITEMS[k], en = getLang()==='en';
  if (!d) return en ? 'Unknown item' : 'ไม่รู้จักไอเทมนี้';
  // ข้อ H คุณเป้เจอ 25 ก.ย. 2569 — ลูกไฟ/คัมภีร์น้ำแข็งเป็นของใช้เฉพาะฉากต่อสู้ (มีปุ่มของตัวเองในวงคำสั่ง
  // ต่อสู้อยู่แล้ว) กดใช้จากกระเป๋าตอนไม่ได้ต่อสู้อยู่ไม่มีความหมาย — ปิดปุ่มถาวรพร้อมบอกว่าไปใช้ตรงไหน
  // (การเก็บของสองชิ้นนี้เปลี่ยนไปเติมกระสุน/พลังให้ทันทีตั้งแต่ตอนเก็บแล้ว ดู collectItem ใน game.js
  // จึงแทบไม่มีทางเห็นแถวนี้ในกระเป๋าอีก ยกเว้นเซฟเก่าที่ยังไมเกรตไม่ครบ — ปุ่มก็ยังต้องปิดเหมือนกัน)
  if (k === 'fire' || k === 'ice') return en ? 'Use in battle' : 'ใช้ในฉากต่อสู้';
  if (k === 'mirror') return en ? 'Use only in the interrogation room' : 'ใช้ได้ในห้องสอบสวนเท่านั้น';

  if (k === 'lotus') return en ? 'Give this to Boon at Heaven’s Gate' : 'นำไปมอบให้บุญที่ประตูสวรรค์';
  if (d.material) return en ? `Sell to the merchant for ${d.sell} Karma coins` : `สินค้า · พ่อค้านรกรับซื้อ ${d.sell} เบี้ยกรรม`;
  if (d.hp && g.hp >= g.hpMax && !(d.mp && g.mp < g.mpMax)) return en ? 'HP is full' : 'บารมีเต็มแล้ว';
  if (d.mp && !d.hp && g.mp >= g.mpMax) return t('bag.mpFull');
  if (d.battleOnly) return en ? `Use from Items in battle · No MP cost` : `ใช้จากเมนูไอเท็มในสนามรบ · ไม่ใช้${t('battle.mp')}`;
  if (d.karma < 0 && g.karma <= 0) return en ? 'No karma to clear' : 'ยังไม่มีกรรมให้ชำระ';
  if (d.power) {
    const p = g.powerOf(d.power);
    if (!p || g.powerLocked(p)) return en ? 'This power is still locked' : 'พลังนี้ยังไม่ปลดล็อก';
    if (p.ammo >= p.max) return en ? 'Charges are full' : 'พลังเต็มแล้ว';
  }
  // ข้อ A คุณเป้ 24 ก.ย. 2569 — ลูกไฟแยกจากระบบ power แล้ว เช็ค g.fireAmmo ของตัวเอง
  if (d.fireAmmo && g.fireAmmo >= g.fireAmmoMax) return en ? 'Fireball stock is full' : 'ลูกไฟเต็มแล้ว';
  return '';
}

const bagLock = '<img class="bag-lock" src="img/icon-lock.webp" alt="">';
const bagOutfitIcons = {
  th:'img/item-outfit-th-v1.webp',
  asia:'img/item-outfit-asia-l4b.webp',
  west:'img/item-outfit-west-l4b.webp',
  cyberhell:'img/item-outfit-cyberhell-v3.webp'
};
function outfitCards() {
  const en = getLang() === 'en';
  return ZONES.map(z => {
    const reason = g.outfitWhy(z.k), why = en && reason ? 'Unlocked when the inspector takes you to the gate of this realm.' : reason, lock = !!why, here = (g.outfit || 'th') === z.k;
    const icon = bagOutfitIcons[z.k];
    const name = en ? z.k === 'th' ? 'Suvarnabhumi' : z.k === 'asia' ? 'East' : z.k === 'west' ? 'West' : 'Network Hell' : 'ชุด' + z.name.replace(/^โซน/, '');
    return `<article class="bag-equipment${here ? ' selected' : ''}${lock ? ' locked' : ''}">
      <b>${esc(name)}</b>
      <div class="bag-equip-art"><img src="${esc(icon)}" alt="" loading="lazy">${lock ? bagLock : ''}</div>
      ${lock ? `<small>${esc(why)}</small>` : ''}
      ${here ? `<span class="bag-equipped">${en ? 'Equipped' : 'กำลังสวม'}</span>`
        : `<button class="sm" data-bag-outfit="${z.k}" ${lock ? 'disabled' : ''}>${lock ? (en ? 'Locked' : 'ยังสวมไม่ได้') : (en ? 'Equip' : 'สวม')}</button>`}
    </article>`;
  }).join('');
}

/** ไอคอนอาวุธ — ไฟล์ยังไม่มี = ภาพแทน (กรอบประ + glyph) · วางไฟล์ img/weapons/weapon-icon-<id>.png จริงแล้วขึ้นเอง */
const weaponImg = (id, attrs = '') =>
  `<img src="${weaponIconSrc(id)}" alt="${esc(t(`weapon.${id}.name`))}" ${attrs} onerror="this.onerror=null;this.src='${placeholderSrc('🗡️')}'">`;
function weaponCards() {
  const eq = g.weapons?.equipped || null;
  return [null, ...Object.keys(WEAPONS)].map(id => {
    if (id && !g.weapons?.owned?.[id]) {
      return `<article class="bag-equipment locked" aria-hidden="true">
        <div class="bag-equip-art"><img src="${weaponIconSrc(id)}" alt="" loading="lazy"></div>
      </article>`;
    }
    const on = eq === id;
    const { current, next, delta } = weaponBonusComparison(WEAPONS, eq, id);
    const change = delta > 0 ? 'gain' : delta < 0 ? 'loss' : '';
    const effects = id ? weaponEffectLines(id) : [t('weapon.baseNote', { n:baseSwordAttack(b => g.normalAttack(b)) })];
    return `<article class="bag-equipment${on ? ' selected' : ''}">
      <b>${esc(t(id ? `weapon.${id}.name` : 'weapon.base'))}</b>
      <div class="bag-weapon-effects">${id === 'kusanagi' ? `<small>${esc(t('weapon.kusanagi.how'))}</small>` : ''}${effects.map((line,i) => `<small class="${i === 0 ? change : ''}">${esc(line)}</small>`).join('')}</div>
      <div class="bag-equip-art">${id ? weaponImg(id, 'loading="lazy"') : `<img src="${baseSwordIconSrc}" alt="" loading="lazy">`}</div>
      <div class="bag-equip-actions">${on ? `<span class="bag-equipped">${esc(t('weapon.on'))}</span>` : `
        <small class="weapon-compare ${change}">${esc(t('menu.bonusCompare', { current, next }))}</small>
        <button class="sm" data-bag-weapon="${id || ''}">${esc(t(id ? 'weapon.equip' : 'weapon.unequip'))}</button>`}</div>
    </article>`;
  }).join('');
}

function bagEquipmentPreview(weapon = false) {
  const style = g.outfit || g.zone;
  const title = weapon
    ? (getLang() === 'en' ? 'Yama’s Weapons' : 'อาวุธของยามา')
    : (getLang() === 'en' ? 'Yama’s Outfits' : 'ชุดของยามา');
  const base = swordSheet(style).src;
  const eq = g.weapons?.equipped;
  const swing = eq ? weaponSpriteSrc(eq, style) : base;
  return `<div class="bag-preview"><h2>${title}</h2><div class="bag-preview-art">${weapon
    ? `<div class="bag-sword-frame"><img src="${esc(swing)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${base}'"></div>`
    : `<img src="${esc(artUrl('hero-yama', 'webp', style) || heroFace())}" alt="" loading="lazy">`}</div></div>`;
}

let bagSection = 'items', bagFilter = 'all';
/** T4 (R2 A 2.2): the bag's "ตะเกียงวิเศษ" tab - the three treasure cards, then the lamp's slots (filled / empty / locked) and the helpers that can be placed in them. */
let lampPickSlot = null, lampMsg = '';
const lampLang = () => getLang();
const summonIcon = (k, cls = '') => {
  const d = LAMP.summonerOf(k);
  return `<span class="sum-icon ${cls}"><img src="${esc(summonIconUrl(d))}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'tre-glyph',textContent:'${d?.glyph || '✦'}'}))"></span>`;
};
function bagTreasures() {
  return [
    ...LAMP.TREASURES.slice(0, 2),
    'luciferEye',
    ...LAMP.TREASURES.slice(2),
  ].map(key => {
    const pendant = key === 'luciferEye';
    const state = pendant
      ? {state:g.inventory.luciferEye ? 'charged' : 'none'}
      : LAMP.treasureState(g, key);
    const src = { mirror:MAGIC_MIRROR_URL, lamp:LAMP.LAMP_ICON_SRC, clock:'img/fx-clock-reset.webp',
      luciferEye:'img/item-lucifer-eye.webp' }[key];
    const name = pendant ? itemName(key) : lt(`item.${key}.name`);
    const desc = pendant ? itemText(key, 'desc') : lt(`item.${key}.desc`);
    const available = key === 'lamp' ? LAMP.slottedSummoners(g).reduce((uses, helper) =>
      uses + (LAMP.summonUnavailable(g, helper) ? 0 : LAMP.summonUsesLeft(g, helper)), 0) : state.n;
    const status = state.state === 'none' ? lt('state.notFound')
      : state.max ? (getLang() === 'en' ? `${available}/${state.max} available` : `ใช้ได้ ${available}/${state.max}`)
      : state.state === 'charged' ? lt('state.charged') : lt('state.spent');
    return {src, name, desc, status, locked:state.state === 'none'};
  });
}

function lampTabHtml(treasures) {
  const lamp = LAMP.ensureMagic(g).lamp, lang = lampLang(), cap = LAMP.lampSlotCount(g);
  const cards = treasures.map(({src, name, desc, status, locked}) =>
    `<article class="bag-treasure${locked ? ' locked' : ''}">
      <div class="bag-treasure-art"><img src="${esc(src)}" alt="" loading="lazy">${locked ? bagLock : ''}</div>
      <h3>${esc(name)}</h3><p>${esc(desc)}</p><strong>${esc(status)}</strong>
    </article>`).join('');
  const slots = Array.from({length:LAMP.LAMP_MAX_SLOTS}, (_, i) => {
    const name = lt('bag.slot', {n:i + 1});
    if (i >= cap) return `<article class="bag-lamp-slot locked"><div class="bag-slot-art">${bagLock}</div><b>${esc(name)}</b>
      <small>${esc(lt('bag.locked', {n:i + 1}))}</small></article>`;
    const k = lamp.slots[i], helper = k && LAMP.summonerOf(k);
    const blocked = helper && LAMP.summonUnavailable(g, k);
    const status = helper && lt(blocked ? 'bag.controlled' : LAMP.summonUsesLeft(g, k) ? 'bag.ready' : 'bag.usedUp');
    return `<article class="bag-lamp-slot${lampPickSlot === i ? ' selected' : ''}${blocked ? ' locked' : ''}">
      <div class="bag-slot-art">${helper ? `<img class="bag-helper-body" src="${esc(revisedImageUrl(helper.art.battle || helper.art.icon))}" alt="" loading="lazy">
        <img class="bag-helper-lamp" src="${esc(LAMP.LAMP_ICON_SRC)}" alt="" loading="lazy">${blocked ? bagLock : ''}` : '<span aria-hidden="true">+</span>'}</div>
      <b>${esc(helper ? LAMP.summonerName(k, lang) : name)}</b><small>${esc(status || lt('bag.empty'))}</small>
      <div class="lamp-btns"><button data-lamp-slot="${i}" aria-pressed="${lampPickSlot === i}">${esc(lt(helper ? 'bag.swap' : 'bag.place'))}</button>
      ${helper ? `<button data-lamp-remove="${i}">${esc(lt('bag.remove'))}</button>` : ''}</div>
    </article>`;
  }).join('');
  const emptySlot = lamp.slots.findIndex((key, i) => !key && i < cap);
  const targetSlot = lampPickSlot ?? emptySlot;
  const unlocked = LAMP.unlockedSummoners(g);
  const pool = LAMP.SUMMONER_KEYS.map(k => {
    const d = LAMP.summonerOf(k), allowed = unlocked.includes(k);
    if (!allowed) return `<span class="bag-helper locked" role="img" aria-label="${esc(lt('state.notFound'))}"><span class="bag-helper-icon">${bagLock}</span></span>`;
    const here = lamp.slots.indexOf(k), blocked = LAMP.summonUnavailable(g, k);
    const name = LAMP.summonerName(k, lang);
    return `<button class="bag-helper${here >= 0 ? ' selected' : ''}${blocked ? ' locked' : ''}" data-lamp-place="${k}"
      data-lamp-target="${targetSlot}" ${blocked || targetSlot < 0 || here === targetSlot ? 'disabled' : ''}
      title="${esc(blocked ? lt('bag.controlled') : LAMP.summonerMoveName(k, lang))}">
      <span class="bag-helper-icon"><img src="${esc(summonIconUrl(d))}" alt="" loading="lazy">${blocked ? bagLock : ''}</span><span>${esc(name)}</span>
      ${blocked ? `<small>${esc(lt('bag.controlled'))}</small>` : ''}</button>`;
  }).join('');
  return `<div class="bag-treasure-tab"><h2>${lang === 'en' ? 'Yama’s Treasures' : 'ของวิเศษของยามา'}</h2>
    <div class="bag-treasures">${cards}</div>
    <h2>${esc(lt('bag.heading'))}</h2><p class="lamp-note">${esc(lt('bag.note'))}</p>
    ${!lamp.owned ? `<p class="lamp-note">${esc(lt('none.lamp'))}</p>` : ''}
    ${LAMP.lampAllSpent(g) ? `<div class="lamp-low" role="status">${esc(lt('bag.low'))}</div>` : ''}
    <div class="bag-lamp-slots">${slots}</div>
    ${lampMsg ? `<div class="lamp-msg" role="status">${esc(lampMsg)}</div>` : ''}
    <div class="bag-helper-pool" role="group" aria-label="${esc(lt('bag.pool'))}">${pool}</div></div>`;
}
function openBag() { renderBag(); }
function renderBag(selected) {
  pauseForDlg();
  const scroll = dlg.open ? dlg.querySelector('.bag-content')?.scrollTop || 0 : 0;
  const allCarried = carriedItems(g.inventory, ITEMS);
  const carried = carriedItems(g.inventory, ITEMS, bagFilter), treasures = bagTreasures();
  const en = getLang() === 'en';
  const itemCards = carried.length ? carried.map(([k, n]) => {
    const d = ITEMS[k], recovery = !!d.hpRatio || !!d.mpRatio, why = bagUseWhy(k);
    const line = why || (recovery ? itemText(k, 'desc') : itemText(k, 'say'));
    return `<article class="bag-tile">
      <div class="bag-tile-head"><b>${esc(itemName(k))} × ${n}</b>
        ${(d.consumable || k === 'hypno') && !d.battleOnly ? `<button class="gold" data-use-item="${k}" title="${esc(line)}" ${why ? 'disabled' : ''}>${esc(t('g1.use'))}</button>` : ''}</div>
      ${itemImg(k, 'loading="lazy"')}<small>${esc(line)}</small>
    </article>`;
  }).join('') : `<div class="bag-empty">${esc(allCarried.length ? t('menu.emptyFilter') : t('profile.emptyBag'))}</div>`;
  const counts = { items:allCarried.reduce((sum, [, n]) => sum + n, 0), outfits:g.outfitsOpen().length,
    weapons:1 + Object.values(g.weapons?.owned || {}).filter(Boolean).length, lamp:treasures.filter(card => !card.locked).length };
  counts.keepsakes = Object.keys(g.keepsakes).length;
  const sections = [...BAG_SECTIONS, 'lamp', 'keepsakes'];
  const stat = (name, value, max, cls) => `<progress class="${cls}" aria-label="${esc(name)}" value="${Math.max(0, value)}" max="${max || 1}"></progress>`;

  modal(`<div class="bag-header">
    <nav class="menu-tabs" role="tablist" aria-label="${esc(t('menu.bagTitle'))}">${sections.map(key => `<button id="bag-tab-${key}" role="tab" data-menu-tab="${key}" aria-controls="bag-panel-${key}" aria-selected="${key === bagSection}" tabindex="${key === bagSection ? 0 : -1}">${esc(key === 'keepsakes' ? t('keepsake.tab') : key === 'lamp' ? (en ? 'Treasures' : 'ของวิเศษ') : t('menu.' + key))}<small>${counts[key]}</small></button>`).join('')}</nav>
    <button class="gold bag-close" data-close aria-label="${esc(t('menu.closeBag'))}" title="${esc(t('menu.closeBag'))}">${CLOSE_IMG}</button>
    </div><div class="bag-content">
    <section id="bag-panel-items" class="menu-panel" role="tabpanel" aria-labelledby="bag-tab-items" ${bagSection === 'items' ? '' : 'hidden'}>
      <div class="bag-intro"><div class="bag-hero-status"><img src="${esc(artUrl('hero-yama-profile') || heroFace())}" alt="">
      <b>${en ? 'Young Yama' : 'ยมบาทน้อย'}</b>${stat(en ? 'HP' : 'พลังชีวิต', g.hp, g.hpMax, 'hp')}${stat(t('battle.mp'), g.mp, g.mpMax, 'mp')}</div>
      <img class="bag-intro-icon" src="img/ui/icon-bag.webp?v=dr1b1-icons" alt=""><div><h2>${esc(t('menu.bagTitle'))}</h2><p>${esc(t('menu.bagHint'))}</p></div></div>
      <div class="bag-filters" role="group" aria-label="${esc(t('menu.items'))}">${['all','recovery','material','other'].map(key => `<button data-bag-filter="${key}" aria-pressed="${bagFilter === key}">${esc(t('menu.' + key))}</button>`).join('')}</div>
      <div class="bag-inventory-grid">${itemCards}</div>
    </section>
    <section id="bag-panel-outfits" class="menu-panel" role="tabpanel" aria-labelledby="bag-tab-outfits" ${bagSection === 'outfits' ? '' : 'hidden'}>
      <div class="bag-dressing">${bagEquipmentPreview()}<div class="bag-outfits">${outfitCards()}</div></div></section>
    <section id="bag-panel-weapons" class="menu-panel" role="tabpanel" aria-labelledby="bag-tab-weapons" ${bagSection === 'weapons' ? '' : 'hidden'}>
      <div class="bag-dressing">${bagEquipmentPreview(true)}<div class="bag-weapons">${weaponCards()}</div></div></section>
    <section id="bag-panel-lamp" class="menu-panel" role="tabpanel" aria-labelledby="bag-tab-lamp" ${bagSection === 'lamp' ? '' : 'hidden'}>${lampTabHtml(treasures)}</section>
    <section id="bag-panel-keepsakes" class="menu-panel" role="tabpanel" aria-labelledby="bag-tab-keepsakes" ${bagSection === 'keepsakes' ? '' : 'hidden'}>
      ${keepsakeTab(g.keepsakes, selected)}
    </section>
    </div>`, d => {
      const content = d.querySelector('.bag-content');
      content.scrollTop = scroll;
      const selectSection = key => {
        if (!sections.includes(key)) return;
        if (bagSection !== key) content.scrollTop = 0;
        bagSection = key;
        d.querySelectorAll('[data-menu-tab]').forEach(button => {
          const active = button.dataset.menuTab === key;
          button.setAttribute('aria-selected', String(active)); button.tabIndex = active ? 0 : -1;
        });
        sections.forEach(section => { d.querySelector('#bag-panel-' + section).hidden = section !== key; });
      };
      const slots = d.querySelectorAll('[data-keepsake]');
      slots.forEach(button => button.onclick = () => {
        slots.forEach(slot => slot.setAttribute('aria-pressed', String(slot === button)));
        const detail = d.querySelector('[data-keepsake-detail]');
        detail.innerHTML = keepsakeDetail(g.keepsakes, button.dataset.keepsake);
        detail.scrollIntoView({ block:'nearest' });
      });
      bindMenuTabs(d, '[data-menu-tab]', selectSection);
      // FB12-BG1: showModal gives the focus to the first tab whatever is open - it belongs on the open one, without a ring until a key is pressed
      focusQuietly(d.querySelector(`[data-menu-tab="${bagSection}"]`));
      d.querySelectorAll('[data-bag-filter]').forEach(button => button.onclick = () => {
        bagFilter = button.dataset.bagFilter; openBag();
        dlg.querySelector(`[data-bag-filter="${bagFilter}"]`).focus();
      });
      // T4: the lamp tab - pick a slot, then who stands in it · remove · a helper stands in one slot at most
      d.querySelectorAll('[data-lamp-slot]').forEach(b => b.onclick = () => { const i = Number(b.dataset.lampSlot); lampPickSlot = lampPickSlot === i ? null : i; lampMsg = ''; sfx('gong'); openBag();
        if (lampPickSlot !== null) dlg.querySelector('.bag-helper-pool')?.scrollIntoView({block:'nearest'});
        dlg.querySelector(`[data-lamp-slot="${i}"]`)?.focus({preventScroll:true}); });
      d.querySelectorAll('[data-lamp-place]').forEach(b => b.onclick = () => {
        const k = b.dataset.lampPlace; if (g.placeHelper(Number(b.dataset.lampTarget), k)) { lampMsg = lt('bag.placed', { name:LAMP.summonerName(k, lampLang()) }); lampPickSlot = null; sfx('gong'); }
        openBag(); refresh();
      });
      d.querySelectorAll('[data-lamp-remove]').forEach(b => b.onclick = () => { g.placeHelper(Number(b.dataset.lampRemove), null); lampPickSlot = null; lampMsg = ''; sfx('gong'); openBag(); refresh(); });
      d.querySelectorAll('[data-bag-weapon]').forEach(b => b.onclick = () => {
        if (!g.equipWeapon(b.dataset.bagWeapon || null)) return;
        sfx('gong'); openBag(); refresh();
      });
      d.querySelectorAll('[data-use-item]').forEach(b => b.onclick = () => {
        const key = b.dataset.useItem;
        if (!g.useBag(key)) return;
        sfx('gong'); openBag(); refresh();
        const focus = d.querySelector(`[data-use-item="${key}"]:enabled`) ||
          d.querySelector(`[data-bag-filter="${bagFilter}"]`);
        focus?.focus({preventScroll:true});
        showBagUseAnimation(key, itemName(key), t('common.close'), artUrl('hero-yama', 'webp') || heroFace(), g.outfit || g.zone);
      });
      d.querySelectorAll('[data-bag-outfit]').forEach(b => b.onclick = () => {
        if (!g.setOutfit(b.dataset.bagOutfit)) return;
        warmZone(b.dataset.bagOutfit); sfx('gong'); openBag(); refresh();
      });
    }, 'bag');
}

// ---------- บทเรียนทีละขั้น ----------
// เจ้าของบอก 7 ก.ย. 2569 ว่า "ดูยากไป ต้องค่อยสอนทีละอย่าง"
// กติกา: ทีละขั้นเท่านั้น และขั้นจะโผล่ตอนที่เรื่องนั้นเพิ่งมีความหมายจริง (เงื่อนไข when อยู่ใน data.js)
// ขั้นที่ boss:true พญายมมาพูดเองแล้วหยุดเกม · ที่เหลือขึ้นเป็นแถบโค้ชโดยไม่ขัดจังหวะ
const coachEl = $('#coach');
let coachStep = null;

/** A chapter's hint names the Gate Guard of the zone the player is in. */
const currentLesson = st => coachLesson(st, TUTOR.indexOf(st) + 1, getLang());
const coachHint = st => st.hint.replace('{guard}', guardName(g.zone, getLang()));
function openCoachInbox() {
  const available = TUTOR.filter(st => g.taught.includes(st.k) || (!st.boss && st.when(g)));
  const unread = available.filter(st => !g.taught.includes(st.k));
  // รายการสุดท้ายในกล่องคือ "เป้าหมายสั้น ๆ" ของโซน (เดิมเป็นแถบกลางจอ) — ไม่มีบทไหนค้างอ่านก็เปิดที่นี่ก่อน
  const goalIndex = available.length;
  let index = unread.length ? available.indexOf(unread[unread.length - 1]) : goalIndex;
  unread.forEach(st => g.taught.push(st.k));
  coachStep = null;
  g.save();
  const paint = () => {
    const source = available[index], st = source && currentLesson(source);
    dlg.innerHTML = `<div class="coach-reader-head"><img src="img/ui/icon-bell.webp?v=dr1b1-icons" alt=""><h2>${esc(t('coach.notice'))}</h2></div>
      ${!st ? `<h3>📜 ${esc(t('coach.goal'))}</h3><p>${esc(miniGoalText())}</p>` : `
      <p class="coach-reader-count">${esc(t('coach.chapter'))} ${TUTOR.indexOf(source) + 1} / ${TUTOR.length}</p>
      <h3>${esc(st.title)}</h3><p>${esc(st.text)}</p>
      ${st.hint ? `<div class="coach-reader-hint">▸ ${esc(coachHint(st))}</div>` : ''}`}
      <div class="coach-reader-nav">
        <button id="coach-prev" ${index === 0 ? 'disabled' : ''}>← ${esc(t('coach.previous'))}</button>
        <button id="coach-next" ${index === goalIndex ? 'disabled' : ''}>${esc(t('coach.next'))} →</button>
      </div>`;
    dlg.querySelector('#coach-prev').onclick = () => { index--; paint(); };
    dlg.querySelector('#coach-next').onclick = () => { index++; paint(); };
  };
  modal('', paint, 'coach-modal');
}

function drawCoach() {
  // ยังอยู่หน้าปก — ห้ามสอนอะไรทั้งนั้น ไม่งั้นโมดัลบทที่ 1 จะเด้งทับปกตั้งแต่ยังไม่ได้กดเริ่ม
  if (!$('#title')?.classList.contains('gone')) { coachEl.hidden = true; return; }
  // มีฉากต่อสู้ค้างอยู่ = ห้ามสอนอะไรทั้งนั้น ไม่งั้นโมดัลบทเรียนจะไปเปิดชนกับฉากต่อสู้
  // แล้ว showModal ของฉากต่อสู้จะพังเงียบ ๆ (ปุ่มข้างในไม่ผูก handler)
  if (g.battle) { coachEl.hidden = true; return; }
  if (g.over) { coachEl.hidden = true; return; }
  if (dlg.open || g.pendingVerdictScene) return; // มีโมดัลค้างอยู่ — รอปิดก่อน (dlg.showModal ซ้อนกันไม่ได้)
  if(firstCourtJob(g)&&!g.taught.includes('court-first-steps')){
    g.taught.push('court-first-steps');g.save();coachEl.hidden=true;
    if (getLang() === 'en') {
      bossModal('Your first case', 'Open the court and wait for the boat to deliver a soul. Before your first hearing, walk north and build the Copper Cauldron so the soul has somewhere to go once you issue the warrant. Select Start trial to enter the interrogation room.', tx('รับทราบ'));
    } else bossModal('รับสำนวนแรก',COURT_FIRST_STEPS,'รับทราบ');
    return;
  }
  if (!coachStep) coachStep = TUTOR.find(t => !g.taught.includes(t.k) && t.when(g)) || null;
  const available = TUTOR.filter(st => g.taught.includes(st.k) || (!st.boss && st.when(g)));

  // ขั้นของพญายมต้องเป็นโมดัล — ท่านพูดเองแล้วเกมหยุดฟัง
  if (coachStep?.boss) {
    const st = currentLesson(coachStep);
    coachEl.hidden = true;
    // ปิดขั้นนี้ตรงนี้เลย แล้วปล่อยให้ตัวจับ close ของ dlg เป็นคนเรียกขั้นถัดไป
    // (ห้ามเรียก markTaught ที่วน drawCoach ต่อ ไม่งั้นโมดัลของพญายมจะซ้อนกันแล้ว showModal พัง)
    if (!g.taught.includes(st.k)) g.taught.push(st.k);
    coachStep = null;
    g.save();
    bossModal(st.title, st.text + (st.hint ? `\n\n▸ ${coachHint(st)}` : ''), tx('รับทราบ'));
    return;
  }
  const unread = available.filter(st => !g.taught.includes(st.k)).length;
  coachEl.hidden = false;
  coachEl.innerHTML = `<button class="coach-bell ${unread ? 'has-unread' : ''}" aria-label="${esc(t('coach.notice'))}">
    <img src="img/ui/icon-bell.webp?v=dr1b1-icons" alt="">${unread ? `<span class="coach-count">${unread}</span>` : ''}</button>`;
  coachEl.querySelector('button').onclick = openCoachInbox;
}

// ---------- ปุ่ม ----------
/** ปลดพักให้วาระเดิน — ต้องเรียก **ก่อน** เปิดกล่องฉากเปิด
 *  เพราะ pauseForDlg() จำค่า paused ตอนกล่องใบแรกเปิด แล้วคืนค่านั้นตอนปิด
 *  ถ้าเข้าเกมมาแบบพักอยู่ ค่าที่ถูกคืนก็คือ "พัก" ตลอดไป */
function resume() { userPaused = false; if (!g.over && g.paused) { g.paused = false; updatePlay(); } }

function finishPause() {
  autoPausePending = false;
  userPaused = false;
  if (pauseDlg.open) pauseDlg.close();
  releaseDlgPause();
  if (dlg.open) dlg.focus({ preventScroll:true });
}

function openPause(allowReplacing = false) {
  if (g.over || pauseDlg.open || (dlg.open && !allowReplacing)) return;
  autoPausePending = false;
  userPaused = true;
  pauseForDlg();
  pauseDlg.innerHTML = `<div class="pause-head">
      <strong>${esc(t('pause.title'))}</strong>
    </div>
    <nav class="pause-actions" aria-label="${esc(t('pause.title'))}">
      <button id="pause-home"><img src="img/ui/icon-home.webp?v=dr1b1-icons" alt=""><span>${esc(t('pause.home'))}</span></button>
      <button id="pause-resume"><img src="img/ui/icon-play.webp?v=dr1b1-icons" alt=""><span>${esc(t('pause.resume'))}</span></button>
      <button id="pause-settings"><img src="img/ui/icon-setting2.webp?v=dr1b1-icons" alt=""><span>${esc(t('pause.settings'))}</span></button>
      <button id="pause-more"><img src="img/ui/icon-book.webp?v=dr1b1-icons" alt=""><span>${esc(t('profile.more'))}</span></button>
    </nav>`;
  pauseDlg.querySelector('#pause-resume').onclick = finishPause;
  pauseDlg.querySelector('#pause-home').onclick = () => { finishPause(); goMenu(); };
  pauseDlg.querySelector('#pause-settings').onclick = () => { finishPause(); openSettings(); };
  pauseDlg.querySelector('#pause-more').onclick = () => { finishPause(); openLegacyDrawer(); };
  pauseDlg.showModal();
}

function pauseWhenLeaving() {
  if (!started || g.over || pauseDlg.open || autoPausePending) return;
  userPaused = true;
  autoPausePending = true;
  if (!g.paused) { g.paused = true; updatePlay(); }
}
function showAutoPause() {
  // visibilitychange can fire before the browser reports document focus again.
  // The tab being visible is enough to present the pause dialog on return.
  if (!autoPausePending || document.hidden || g.over) return;
  autoPausePending = false;
  openPause(dlg.open);
}
addEventListener('blur', pauseWhenLeaving);
addEventListener('focus', () => setTimeout(showAutoPause, 0));

function updatePlay() {
  const play = $('#play');
  play.textContent = t(g.courtClosed ? 'hud.openCourt' : 'hud.closeCourt');
  play.title = t(g.courtClosed ? 'hud.openCourtTip' : 'hud.closeCourtTip');
  const outfit = $('#outfit');
  if (outfit) outfit.hidden = g.outfitsOpen().length < 2;
  const bag = $('#bag');
  if (bag) {
    const n = Object.values(g.inventory || {}).reduce((s, v) => s + (Number(v) || 0), 0);
    bag.textContent = `🎒 ${getLang()==='en'?'Bag':'กระเป๋า'}${n ? ` (${n})` : ''}`;
  }
  // PAUSE ขวาบนเปิดหน้าต่างพักเสมอ; ปุ่มเปิด/ปิดศาลด้านล่างคุมเฉพาะคดีใหม่และการมาถึง
  const hp = $('#hud-pause-img');
  if (hp) hp.src = 'img/ui/icon-pause.webp?v=dr1b1-icons';
  const court = $('#hud-open-court');
  if (court) {
    court.textContent = t(g.courtClosed ? 'hud.openCourt' : 'hud.closeCourt');
    court.disabled = !!g.over;
    court.setAttribute('aria-pressed', String(!g.courtClosed));
    court.title = t(g.courtClosed ? 'hud.openCourtTip' : 'hud.closeCourtTip');
    court.setAttribute('aria-label', `${court.textContent} — ${court.title}`);
  }
}
function toggleCourt() {
  if (g.over) return;
  g.courtClosed = !g.courtClosed;
  if(!g.courtClosed){if(!g.queue.length)g.spawnSoul();else g.startCourtArrival(g.queue[0]);}
  updatePlay();
  refresh();
}
$('#play').onclick = toggleCourt;
$('#help').onclick = openHelp;
const outfitButton = $('#outfit');
if (outfitButton) outfitButton.onclick = openOutfit;
$('#bag').onclick = openBag;
$('#settings').onclick = openSettings;
$('#menu').onclick = goMenu;

// ---------- ข้อ D ชุด 15 — ปุ่ม HUD ใหม่ (ไอคอนลอยบนแผนที่) ----------
// ปุ่มเดิม (#play/#help/#bag/#settings ฯลฯ) ยังอยู่ในโค้ด แค่ย้ายเข้า legacy-drawer (D.6)
// ปุ่มใหม่เรียกฟังก์ชันเดียวกันตรงๆ ไม่ได้สร้างกลไกซ้ำ
$('#hud-pause').onclick = openPause;
$('#hud-settings').onclick = () => openSettings();
$('#hud-book').onclick = () => openHelp();
$('#hud-bag').onclick = () => openBag();
$('#hud-open-court').onclick = toggleCourt;
$('#hud-trial').onclick = goTrial;

const legacyDrawer = $('#legacy-drawer');
function openLegacyDrawer() { legacyDrawer.hidden = false; }
function closeLegacyDrawer() { legacyDrawer.hidden = true; }
const heroProfile = $('#hero-profile');
let profileSection = 'status';
function selectProfileSection(key) {
  if (!PROFILE_SECTIONS.includes(key)) return;
  profileSection = key;
  heroProfile.querySelectorAll('[data-menu-tab]').forEach(button => {
    const active = button.dataset.menuTab === key;
    button.setAttribute('aria-selected', String(active)); button.tabIndex = active ? 0 : -1;
  });
  heroProfile.querySelectorAll('[data-profile-section]').forEach(panel => {
    panel.hidden = panel.dataset.profileSection !== key;
  });
}
function drawHeroProfile() {
  const face = artUrl('hero-yama-profile') || artUrl('hero-yama');
  $('#hero-profile-face').src = face;
  $('#hero-profile-standee').src = artUrl('hero-yama');
  $('#hero-profile-intro').innerHTML = `<h2>${esc(txName(HERO_NAME))}</h2><p class="hero-title">${esc(tx(HERO_TITLE))}</p>
    <div class="profile-stars" aria-label="${esc(t('profile.rank'))}">${'★'.repeat(g.level)}${'☆'.repeat(Math.max(0, LEVELS.length - g.level))}</div>
    <strong>${esc(t('profile.rank'))} ${g.level}/${LEVELS.length} - ${esc(tx(LEVELS[g.level - 1].name))}</strong>
    <p>${esc(t('profile.story'))}${esc(tx(g.zoneDef().name))}</p><p>${esc(t('profile.duty'))}</p>`;
  // help = ชื่อแถบที่ explainBar() รู้จัก → ปุ่ม "?" ท้ายแถว (P4: บารมีเปิดกล่องอธิบายที่ P8 แก้ข้อความแล้ว)
  const row = (img, value, label, extra = '', help = '') => `<div class="hero-profile-row">${img.startsWith('<') ? img : `<img src="${img}" alt="">`}<span class="profile-row-text"><b>${esc(value)}</b><small>${esc(label)}</small>${extra}</span>${help ? `<button type="button" class="profile-help" data-profile-help="${help}" aria-label="${esc(t('profile.help.' + help))}" title="${esc(t('profile.help.' + help))}">?</button>` : ''}</div>`;
  const hpBar = `<span class="hero-profile-hp"><i style="width:${Math.max(0, Math.min(100, 100 * g.hp / g.hpMax))}%"></i></span>`;
  // P1: ยังไม่มีศาลาน้ำชา = ยังไม่มีที่นอน — บอกทางไปที่นอนตรงบรรทัดบารมี (หายเองเมื่อสร้างเสร็จ หรือเมื่อบารมีเต็ม)
  const sleepHint = !g.teaBedReady() && g.hp < g.hpMax ? `<small class="profile-hint">${esc(t('sleep.needTea'))}</small>` : '';
  const status = row('<span class="profile-emoji">❤️</span>', `${Math.round(g.hp)}/${g.hpMax}`, t('profile.hp'), hpBar + sleepHint, 'hp')
    + row('<span class="profile-emoji">🔹</span>', `${Math.round(g.mp)}/${g.mpMax}`, t('battle.mp'), `<span class="hero-profile-hp profile-mp"><i style="width:${Math.max(0, Math.min(100, 100 * g.mp / g.mpMax))}%"></i></span>`)
    + row('img/ui/icon-coin.webp?v=dr1b1-icons', Math.round(g.coin), t('profile.coin'))
    + row('img/item-food.webp', Math.round(g.food), t('profile.food'))
    + row('img/ui/icon-justice.webp?v=dr1b1-icons', Math.round(g.order), t('profile.order'))
    + row('img/ui/icon-skull.webp?v=dr1b1-icons', g.karma.toFixed(1), t('profile.karma'))
    + row('img/ui/icon-book.webp?v=dr1b1-icons', g.casesDone, t('profile.cases'));
  const lvBonus = (g.level - 1) * 2;
  const fireDmg = g.controlledFireDamage(BATTLE.fireDmg + (g.abilities.bigFire ? 20 : 0) + lvBonus);
  const powerIcon = { roar:'img/icon-fang.webp', mirror:MAGIC_MIRROR_URL, ice:'img/fx-ice.webp', hypno:'img/fx-hypno.webp' };
  const mpCost = key => `${BATTLE.mpCost[key]} ${t('battle.mp')}`;
  const abilityRows = [
    ['flameCharge', 'img/fx-flame-charge.webp', 'charge'],
    ['windFan', 'img/fx-fan-wind.webp', 'wind'],
    ['rage', 'img/fx-rage.webp', 'rage'],
    ['valkyrieSpear', 'img/fx-valkyrie-spear.webp', 'spear'],
  ].filter(([k]) => g.abilities[k]).map(([, img, key]) => row(img, t('profile.ab.' + key),
    key === 'charge' ? `${65 + (g.level - 1) * 3} · ${mpCost(key)}` : mpCost(key)));
  const powers = row('img/icon-sword.webp', t('profile.attack'), `${g.normalAttack(BATTLE.atk[0])}–${g.normalAttack(BATTLE.atk[1])} · ${t('profile.strike')}`)
    + row('img/fx-fireball-t2.webp', t('profile.fire'), `${fireDmg} · ${t('profile.fire')} ×${g.fireAmmo} · ${t('g5.level')} ${g.fireControlState().level}/4`)
    + abilityRows.join('')
    + POWERS.filter(p => !g.powerLocked(p)).map(p => {
      const value = p.realtime ? `${p.cdMs / 60000} ${t('profile.cooldownMinutes')}`
        : p.k === 'mirror' ? `${g.powerOf('mirror').ammo}/${g.powerOf('mirror').max}` : mpCost(p.k);
      return row(powerIcon[p.k], t('power.' + p.k), `${value} · ${t('profile.power.' + p.k)}`);
    }).join('');
  const carried = Object.entries(g.inventory || {}).filter(([k, n]) => n > 0 && ITEMS[k]);
  const bag = carried.length ? carried.map(([k, n]) => row(itemImg(k), `×${n}`, itemName(k))).join('') : `<small>${esc(t('profile.emptyBag'))}</small>`;
  const crew = g.crew.map(c => `<div class="hero-profile-row crew"><span class="pw-av"><img src="${artUrl(`crew-${c.k}-profile`) || artUrl(`crew-${c.k}`)}" alt="">${powerBadgeHtml(c.k, { zone: g.zone, actor: c })}</span><span class="profile-row-text"><b>${esc(txName(crewName(c, g.zone)))}</b><small>${esc(crewAbility(c))}</small>${c.k === 'plerng' ? `<small>${esc(t('g5.level'))} ${g.fireControlState(c).level}/4</small>` : ''}<small>${esc(t('profile.wage'))} ${c.pay} · ${esc(t('profile.order'))} ${c.reader ? g.allyStats(c).order : c.rabiab} · ${esc(t('profile.training'))} ${g.allyStats(c).level}</small></span></div>`).join('');
  const guard = `<div class="hero-profile-row crew"><span class="pw-av"><img src="${artUrl('crew-guard-profile') || artUrl('crew-guard')}" alt="">${powerBadgeHtml('guard', { zone: g.zone, actor: g.guard })}</span><span class="profile-row-text"><b>${esc(guardName(g.zone, getLang()))}</b><small>${esc(t('profile.guardTeam'))}</small><small>${esc(t('profile.attack'))} ${g.allyStats(g.guard || 'guard').dmg} · ${esc(t('profile.wage'))} ${GUARD.pay}</small></span></div>`;
  $('#hero-profile-columns').innerHTML = [
    [t('profile.status'), status], [t('profile.powers'), powers],
    [t('profile.bag'), bag], [t('profile.crew'), crew + guard]
  ].map(([title, content], index) => `<section id="profile-panel-${PROFILE_SECTIONS[index]}" data-profile-section="${PROFILE_SECTIONS[index]}" class="hero-profile-column" role="tabpanel" aria-labelledby="profile-tab-${PROFILE_SECTIONS[index]}" ${profileSection === PROFILE_SECTIONS[index] ? '' : 'hidden'}><h3>${esc(title)}</h3>${content}</section>`).join('');
  const tabs = $('#hero-profile-tabs');
  if (tabs.dataset.lang !== getLang()) {
    tabs.dataset.lang = getLang();
    tabs.innerHTML = PROFILE_SECTIONS.map(key => `<button id="profile-tab-${key}" role="tab" data-menu-tab="${key}" aria-controls="profile-panel-${key}" aria-selected="${key === profileSection}" tabindex="${key === profileSection ? 0 : -1}">${esc(t('profile.' + key))}</button>`).join('');
    bindMenuTabs(tabs, '[data-menu-tab]', selectProfileSection);
  }
  // กล่องอธิบายเป็น <dialog> โมดัล → ขึ้นทับโปรไฟล์ได้เสมอ ปิดแล้วกลับมาที่โปรไฟล์เดิม (ไม่ต้องปิดโปรไฟล์ก่อน จึงไม่ค้าง)
  heroProfile.querySelectorAll('[data-profile-help]').forEach(b => b.onclick = () => explainBar(b.dataset.profileHelp));
  applyI18n(heroProfile);
}
function openHeroProfile() { drawHeroProfile(); heroProfile.hidden = false; heroProfile.querySelector('[aria-selected=true]').focus(); }
function closeHeroProfile() { heroProfile.hidden = true; $('#hud-avatar').focus({ preventScroll:true }); }
$('#hud-avatar').onclick = openHeroProfile;
$('#hero-profile-close').onclick = closeHeroProfile;
$('#hero-profile-pause').onclick = () => { closeHeroProfile(); openPause(); };
heroProfile.addEventListener('keydown', event => {
  if (event.key === 'Escape') { event.preventDefault(); closeHeroProfile(); }
  if (event.key !== 'Tab') return;
  const buttons = [...heroProfile.querySelectorAll('button:not([disabled]):not([hidden])')].filter(button => button.tabIndex >= 0);
  const first = buttons[0], last = buttons[buttons.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
$('#legacy-drawer-close').onclick = closeLegacyDrawer;
legacyDrawer.addEventListener('click', e => { if (e.target === legacyDrawer) closeLegacyDrawer(); });

onLangChange(() => { refresh(); updateTrialBtn(); });

/** กลับไปหน้าเมนู — บันทึกก่อน แล้วโหลดใหม่โดยไม่ตั้งธง fresh
 *  หน้าปกจะขึ้นมาพร้อมปุ่ม "เล่นต่อ" (ต่างจากปุ่มเดิมที่ลบเซฟทิ้งเลย) */
function goMenu() {
  g.save();
  saveAt = Infinity;                       // กันลูปเฟรมเขียนเซฟทับตอนกำลังรีโหลด
  sessionStorage.removeItem('avegee.fresh');
  location.reload();
}

/** ปุ่มปิด/เปิดเสียงด่วน — สลับได้ทันทีโดยไม่ต้องเข้าหน้าตั้งค่า (I1-B ข้อ 5: ใช้รูป icon-sound / icon-sound-close ไม่ใช้อีโมจิ)
 *  โมเดลเสียงเหลือสวิตช์เดียวต่อชนิด: AUDIO.bgmOn (เพลง) · AUDIO.sfxOn (เอฟเฟกต์) — ปุ่มด่วนปิด/เปิดทั้งคู่พร้อมกัน
 *  สวิตช์รวม AUDIO.on คงไว้ true เสมอ (ดู normalizeMasterMute) จึงไม่มีกรณี "ปิดรวมอยู่แต่ไอคอนบอกว่าเปิด" */
const allMuted = () => AUDIO.bgmOn === false && AUDIO.sfxOn === false;
/** เซฟเก่าที่ปิดเสียงรวม (on=false) ย้ายมาเป็นปิดเพลง+เอฟเฟกต์ — พฤติกรรมเงียบเท่าเดิม แต่ไอคอนทุกที่ตรงกัน */
function normalizeMasterMute() {
  if (AUDIO.on === false) { AUDIO.on = true; AUDIO.bgmOn = false; AUDIO.sfxOn = false; saveAudio(); }
}
normalizeMasterMute();
function drawMute() {
  const b = $('#mute');
  if (!b) return;
  const off = allMuted();
  const img = b.querySelector('img');
  if (img) img.src = `img/ui/${off ? 'icon-sound-close' : 'icon-sound'}.webp?v=dr1b1-icons`;
  b.setAttribute('aria-pressed', String(off));
  const label = t(off ? 'hud.unmute' : 'hud.mute');
  b.title = label; b.setAttribute('aria-label', label);
}
$('#mute').onclick = () => {
  const turnOn = allMuted();
  AUDIO.on = true; AUDIO.bgmOn = turnOn; AUDIO.sfxOn = turnOn;
  syncBgm(); saveAudio(); drawMute();
  if (turnOn) { unlock(); sceneMusic(currentBgm()); sfx('crack'); }
};
drawMute();

// M1: the canvas now covers the whole stage (letterbox included) — only points inside the map count
const insideScene = (sx, sy) => sx >= 0 && sy >= 0 && sx <= SCENE.w && sy <= SCENE.h;
cv.onmousemove = e => {
  const [sx, sy] = toScene(cv, e);
  if (!insideScene(sx, sy)) { hover = null; cv.style.cursor = 'default'; return; }
  const def = hitStation(sx, sy);
  const frontier = hitFrontier(g, sx, sy);
  const actor = hitActor(g, sx, sy);
  hover = frontier ? FRONTIER.k : def ? def.k : null;
  cv.style.cursor = (def || frontier || actor) ? 'pointer' : 'default';
};
cv.onmouseleave = () => { hover = null; };
cv.onclick = e => {
  if(g.bossJustice?.active && bossJusticeActive(g))return;
  const [sx, sy] = toScene(cv, e);
  if (!insideScene(sx, sy)) return;
  onSceneClick(sx, sy);
};

/** คลิกโซนบนฉาก — ใช้ร่วมกันทั้งสองมุมมอง */
function onSceneClick(sx, sy) {
  g.bellCall = null;
  pendingTalk = null;                         // แตะที่อื่น = ยกเลิกการเดินเข้าหาตัวละครที่จะคุย
  if (hitFrontier(g, sx, sy)) {
    const near = Math.hypot(g.player.x - FRONTIER.x, g.player.y - FRONTIER.y) <= FRONTIER.reach;
    if (near) return openFrontier();
    if (g.walkTo(FRONTIER.x, FRONTIER.y))
      g.log(`เดินไป${FRONTIER.name} — เข้าได้เมื่อยืนใกล้ซุ้มประตู`, 'act');
    else g.log(`${FRONTIER.name}อยู่ในจุดที่เดินไปไม่ถึง`, 'bad');
    return;
  }
  // B2b: ผู้ท้าชิง/ค่ายพักของศึกสุดท้ายมาก่อนป้ายสร้างอาคาร — ดงต้นงิ้วที่ยังไม่สร้างมีกรอบคลิกทับหัวหน้าโซน 3 อยู่
  if (g.finalEventOnMap()) {
    const fa = hitActor(g, sx, sy);
    if (fa?.kind === 'finalRest') {
      if (Math.hypot(g.player.x-fa.x,g.player.y-fa.y) <= INTERACTION_REACH) openStation('tea', true);
      else g.walkTo(fa.x,fa.y);
      return;
    }
    if (fa?.kind === 'devaEncounter') return openDevaEncounter(fa.key);
    if (fa?.kind === 'finalEncounter') return openFinalEncounter(fa.key);
  }
  const def = hitStation(sx, sy);
  const st = def && g.stations.find(x => x.def.k === def.k);

  const enterStation = key => {
    const d = STATIONS.find(x => x.k === key);
    if (!d) return;
    const near = Math.hypot(g.player.x - d.x, g.player.y - d.y) <= INTERACTION_REACH;
    if (near) return openStation(key);
    if (g.walkTo(d.x, d.y))
      g.log(`เดินไปหา${d.name} — เข้าได้เมื่อยืนใกล้ทางเข้า`, 'act');
    else g.log(`${d.name}อยู่ในจุดที่เดินไปไม่ถึง`, 'bad');
  };

  // ป้าย "กดเพื่อสร้าง" มาก่อนทุกอย่าง — ตอนนั้นเรายืนอยู่ตรงจุดพอดี
  // ถ้าไปเช็คตัวละครก่อน คลิกยังไงก็โดนตัวเราเองเสมอ แล้วจะไม่มีทางกดสร้างได้เลย
  // ชุดที่ 10 (ข้อ E3) — เดิมเช็คแค่กรอบพื้น def.hit แต่ป้าย "กดตรงนี้เพื่อสร้าง" ลอยเหนือภาพสถานี
  // ซึ่งบางหลังลอยพ้นกรอบ def.hit ไปเลย ผู้เล่นกดตรงป้ายจริง ๆ แต่กรอบคลิก
  // อยู่คนละที่ กดเท่าไหร่ก็ไม่ติด (คุณเป้เจอที่หอส่องกรรมโซนบูรพา 25 ก.ย. 2569) — เพิ่ม hitBuildPrompt
  // เป็นทางเลือกที่สอง: ยืนใกล้พอ (nearBuild) แล้วคลิกโดนป้ายจริงที่วาดบนจอ ก็ให้เปิดกล่องสร้างได้เหมือนกัน
  if (def && !st && nearBuild(g, g.player.x, g.player.y)?.k === def.k) return openBuild(def);
  const buildSpot = nearBuild(g, g.player.x, g.player.y);
  if (buildSpot && (!def || def.k !== buildSpot.k) && hitBuildPrompt(ctx, buildSpot, sx, sy, g)) return openBuild(buildSpot);

  // คลิกโดนตัวไหนสักตัว = เอาขึ้นแผงข้อมูล (มาก่อนสถานี เพราะตัวละครยืนทับกรอบสถานีได้)
  const a = hitActor(g, sx, sy);
  if (a) {
    if (a.kind === 'station') { enterStation(a.key); return; }
    if (a.kind === 'zoneEvent') {
      if (a.key === 'devaTest') return openDevaAlert();
      const ev = (ZONE_EVENTS[g.zone] || []).find(e => e.k === a.key);
      if (ev) openZoneEventAlert(ev);
      return;
    }
    if (a.kind === 'merchant') {
      if (Math.hypot(g.player.x - MERCHANT.x, g.player.y - MERCHANT.y) <= INTERACTION_REACH) return openMerchant();
      g.walkTo(MERCHANT.x, MERCHANT.y); g.log(`เดินไปหา${MERCHANT.name} — ซื้อขายได้เมื่อยืนใกล้`, 'act'); return;
    }
    if (a.kind === 'bossPending') return openBossAlert();
    if (a.kind === 'eventRaider') {
      openRaiderAlert(a.key);
      return;
    }
    if (a.kind === 'boss') {
      if (g.bossPierCanTalk()) return openBossPier();
      g.walkTo(SPOTS.bossPier.x, SPOTS.bossPier.y); return;
    }
    if (a.kind === 'crew' && a.key === 'nira') {
      const c = g.crewOf('nira');
      if (c && Math.hypot(g.player.x - c.x, g.player.y - c.y) <= INTERACTION_REACH) return openNiraOffice();
      if (c) { g.walkTo(c.x, c.y); return; }
    }
    if (a.kind === 'worker') { talkTo(`worker:${a.key}`); return; }   // P4: คนงานคลิกได้แล้ว (เดิมไม่มี hit-test)
    select(a);
    if (a.kind === 'crew') talkTo(`crew:${a.key}`);
    else if (a.kind === 'guard') talkTo('guard:0');
    else if (a.kind === 'soul') talkTo(`soul:${a.key}`);     // หัวคิว (กำลังไต่สวน) ไม่อยู่ในรายการคุย → talkTo คืน false เฉย ๆ
    if (a.kind === 'mob') tryFight();      // เปรตนอกจากดูข้อมูลแล้วก็เข้าต่อสู้เลย
    refresh();
    return;
  }

  if (!def) {                                  // คลิกที่โล่ง = สั่งให้เดินไปตรงนั้น
    if (!g.walkTo(sx, sy))                     // อ้อมลาวาให้เอง · ไปไม่ได้จริงค่อยบอก
      g.log('ตรงนั้นเดินไปไม่ถึง — ต้องข้ามลาวาหรือแม่น้ำวิญญาณ', 'bad');
    return;
  }
  if (!st) {                                   // ยังไม่ได้สร้าง และยังยืนไม่ถึงจุด → เดินไปก่อน
    if (!g.walkTo(def.x, def.y)) g.log('ตรงนั้นเดินไปไม่ถึง', 'bad');
    return;
  }
  if (st.build) {
    return modal(`<h2>${def.glyph} ${esc(tx(def.name))}</h2>
      <p style="font-size:var(--text-sm);line-height:var(--leading-body)">${tx('กำลังก่อสร้างอยู่ — รออีกสักครู่')}</p>
      <div class="row"><button data-close>${t('room.close')}</button></div>`);
  }
  // อาคารที่สร้างแล้วต้องเดินไปถึงก่อน จึงเปิดฉากด้านในได้
  // คลิกจากไกล = สั่งเดินไปทางเข้า; เมื่อถึงแล้วคลิกอีกครั้งเพื่อเข้า
  return enterStation(def.k);
}

// เดินด้วยคีย์บอร์ดด้วยก็ได้
const KEY = {};
addEventListener('keydown', e => {
  if(g.mapTravel)return;
  if (dlg.open || !heroProfile.hidden || /input|textarea|select/i.test(e.target.tagName)) return;
  if (talkSess && !e.repeat) {                       // P4/TK1: กล่องคุยเปิดอยู่ — Esc ปิด · Enter/E/Space = แสดงครบ → บทถัดไป
    if (e.key === 'Escape') { closeTalk(); e.preventDefault(); return; }
    if (e.key === 'Enter' || e.key === ' ' || e.key.toLowerCase() === 'e') { advanceTalk(); e.preventDefault(); return; }
  }
  if (e.key.toLowerCase() === 'e' && isTownZone(g.zone)) {
    if (!e.repeat) activateTownAction();
    e.preventDefault(); return;
  }
  KEY[e.key.toLowerCase()] = true;
  if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase())) e.preventDefault();
  if (e.key === ' ' && !g.over && !document.querySelector('#mg-ov:not([hidden]), .st-diag:not([hidden])')) { tryFight(); }        // เว้นวรรค = สู้กับเปรตตนที่ใกล้ที่สุด
});
addEventListener('keyup', e => { KEY[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const key in KEY) KEY[key] = false; });

function keyWalk(dt) {
  if(bossJusticeActive(g))return;
  const P = g.player;
  let dx = 0, dy = 0;
  if (KEY.a || KEY.arrowleft) dx -= 1;
  if (KEY.d || KEY.arrowright) dx += 1;
  if (KEY.w || KEY.arrowup) dy -= 1;
  if (KEY.s || KEY.arrowdown) dy += 1;
  if (!dx && !dy) return;
  g.bellCall = null;
  pendingTalk = null;                              // เดินเอง = ยกเลิกการเดินเข้าหาตัวละครที่จะคุย
  const d = Math.hypot(dx, dy);
  for (const ms of walkSlices(dt)) {
    const sp = 0.205 * ms;
    if (!stepTo(P, dx / d * sp, dy / d * sp, true)) break;
  }
  P.tx = null; P.path = null; g.huntMob = false; // กดปุ่มแล้วยกเลิกจุดหมายที่คลิกไว้ (รวมคำสั่งไล่เปรต)
  if (dx) P.face = dx < 0 ? -1 : 1;
}

/** ---------- หน้าของสถานีหนึ่งหลัง (9 ก.ย. 2569) ----------
 *  เจ้าของสั่ง: กดสถานีแล้วต้องเห็น "ฉากของหลังนั้น" พร้อมรายละเอียดว่ามันมีไว้ทำอะไร
 *  และมีอะไรให้กดจริง ๆ ตรงนั้น — ไม่ใช่กล่องข้อความสองบรรทัดเหมือนเดิม
 *  ฉากหลังคือ img/BG-<ชื่อคีย์>.jpeg ที่เจ้าของวาดมาเอง ไม่มีไฟล์ก็ถอยไปใช้เวทีกลาง */
const stBg = k => roomBackground(g.zone, k) || artUrl(`BG-${k[0].toUpperCase()}${k.slice(1)}`, 'webp');

/** จุดยึดของห้อง — ฉากห้องของโซนที่องค์ประกอบต่างจากโซน 1 มีชุดจุดยึดของตัวเองใน ROOMS[k].zones
 *  ใช้เฉพาะตอนที่ฉากของโซนนั้นมีจริง (ยังไม่มีไฟล์ = ใช้ฉากโซน 1 ก็ต้องใช้จุดยึดโซน 1) */
function roomFor(k) {
  if (k === 'canteen') {
    const base = {...ROOM_DEFAULT, souls:[], crew:null, me:[.5,.9], walk:[.2,.65,.8,.94], act:[.5,.7]};
    if (g.zone !== 'th') return base;
    return {...base, ...TH_CANTEEN_ROOM};
  }
  if (k === 'tea') return teaRoom(g.zone);
  const wide = wideStationRoom(g.zone, k);
  if (wide) return wide;
  const base = ROOMS[k] || ROOM_DEFAULT;
  const cap = `BG-${k[0].toUpperCase()}${k.slice(1)}`;
  const own = base.zones && base.zones[g.zone];
  return own && stBg(k) !== `img/${cap}.webp` ? { ...base, ...own }
    : g.zone === 'th' && base.ui4 ? { ...base, ...base.ui4 } : base;
}

// The drill has already settled. Only a saved prize may produce a reward row.
function traineeName(a){
  return !a ? (getLang()==='en'?'Yama':'ยามา') : a.k==='guard'?guardName(g.zone,getLang()):staffName(a.name||a.k);
}
function strengthPicker(host){
  const actors=[null,...g.crew,...(g.guard?[g.guard]:[])];
  const select=document.createElement('select');
  select.className='strength-picker';
  select.setAttribute('aria-label',getLang()==='en'?'Trainee':'เลือกผู้ฝึก');
  actors.forEach(a=>select.add(new Option(traineeName(a)+' · HP '+(a?allyHpMax(g,a):g.hpMax)+' → '+(strengthClaimed(g,a)?tx(itemRewardText):'Max HP +5'))));
  host.before(select);
  return ()=>actors[select.selectedIndex];
}
function drillResultHtml(k, {prize, message}, completed, trainee=null) {
  const en = getLang() === 'en';
  const title = prize ? (en ? 'Training complete' : 'ฝึกสำเร็จ')
    : message ? (en ? 'Save failed' : 'บันทึกไม่สำเร็จ') : (en ? 'Try again' : 'ยังไม่ผ่าน');
  let row = '';
  if (prize) {
    const icon = src => `<img src="${esc(src)}" alt="">`;
    let art, label, detail, amount;
    if (prize === itemRewardText) {
      art = itemImg('food');
      label = en ? 'Supply pack' : 'ห่อเสบียง';
      detail = en ? 'Added to inventory' : 'เก็บเข้ากระเป๋าแล้ว';
      amount = '×1';
    } else if (k === 'sawan') {
      art = icon('img/ui/power-heal-lotus.webp');
      label = en ? 'Yama · Max MP' : 'ยามา · Max MP';
      detail = (en ? 'New maximum ' : 'ค่าสูงสุดใหม่ ') + g.mpMax + ' MP';
      amount = '+3';
    } else if (k === 'lan') {
      art = icon('img/ui/icon-defend-shield.webp');
      label = traineeName(trainee)+' · Max HP';
      detail = 'HP '+(trainee?allyHpMax(g,trainee):g.hpMax);
      amount = '+5';
    } else if (k === 'lokan') {
      art = icon('img/ui/icon-justice.webp');
      label = en ? 'Team Judgment' : 'ประสานพิพากษา';
      detail = 'Lv ' + (drillRank(g,k)+1) + (en ? ' · Total power +' : ' · ความแรงรวม +') + drillRank(g,k)*5 + '%';
      amount = '+5%';
    } else if (k === 'krajok') {
      art = icon(LAMP.LAMP_ICON_SRC);
      label = en ? 'Magic lamp' : 'ตะเกียงวิเศษ';
      detail = en ? 'Temple lit' : 'วิหารสว่างครบแล้ว';
      amount = 'Lv ' + LAMP.lampSlotCount(g);
    }
    if (art) row = `<div class="reward-row">${art}<span><b>${esc(label)}</b><small>${esc(detail)}</small></span><span class="amt">${amount}</span></div>`;
  }
  const caption = (completed && k === 'sawan' ? '5/5 · ' : '') + (prize && row
    ? (en ? 'Rewards earned' : 'รางวัลที่ได้รับ') : tx(message) || (en ? 'You can try again' : 'ลองอีกครั้งได้'));
  return `<section class="drill-result reward-world-panel">
    <div role="status"><header class="reward-heading">
      <img class="reward-glow" src="img/ui/result-glow-v1.webp?v=dr1b1-icons" alt="">
      <div class="reward-title"><img class="reward-banner" src="img/ui/result-banner-v1.webp?v=dr1b1-icons" alt=""><h2>${title}</h2></div>
      <p class="reward-who">${esc(caption)}</p>
    </header>${row}</div>
    <div class="reward-actions"><button type="button">${en?'Return to room':'กลับห้อง / Return'}</button></div>
  </section>`;
}

function openStation(k, emergency = false, atPractice = false) {
  const def = STATIONS.find(d => d.k === k);
  // FB13-BD1: no way into a burning building. The recovery sleep (emergency) and the return from a practice bout inside the room stay open,
  // and a room that catches fire while Yama is already inside is left as it is.
  if (!emergency && !atPractice && stationOnFire(g, g.stations.find(st => st.def.k === k))) { showFireNotice(); return; }
  if(k==='canteen'&&!g.stations.some(st=>st.def.k===k&&!st.build&&!st.repair&&!st.fire))return;
  // T4 (R2 A 2.5): the first time Yama walks into the Mirror Tower with the lamp, Kan explains it (one page) - then the room opens as usual
  if (k === 'krajok' && LAMP.lampOwned(g) && !g.storySeen['z1-kan-lamp'] && !dlg.open && !g.battle) {
    g.queueStory('z1-kan-lamp'); showPendingStory();
    dlg.addEventListener('close', () => setTimeout(() => { if (!dlg.open) openStation(k, emergency); }, 60), { once:true });
    return;
  }
  const room = roomFor(k);
  if (atPractice && room.practice) room.me = room.practice.approach;
  // The Thai tower has its own traced floor and stand footprint.
  if(k === 'krajok' && g.zone !== 'th')room.walk=[{poly:[[.17,.51],[.81,.51],[.81,.81],[.68,.81],[.68,.83],[.59,.83],[.59,1],[.41,1],[.41,.83],[.23,.83],[.17,.72]]}];
  const emergencyStation = emergency ? { def, slots:[], fire:0, build:0 } : null;
  const stationHere = () => g.stations.find(x => x.def.k === k) || emergencyStation;
  let myGen = -1;                       // รุ่นของกล่องที่หน้านี้เป็นเจ้าของ (ตั้งค่าหลัง openDlg)
  let R = null;                         // ตัวคุมฉากในห้อง (src/room.js)
  let canteenOpen = false;              // the canteen's orders panel
  function inspectPrison(id) {
    if (!g.inspectPrison(id)) return false;
    R.gateEffect(id,'scan');
    sfx('gateScan');
    if (mine()) panels();
    refresh();
    return true;
  }
  let practiceRequested = false;
  const nearPractice = () => {
    if (!R || !room.practice) return false;
    const [x,y] = R.pos(), [px,py] = room.practice.approach;
    return Math.hypot(x-px,y-py) <= .055;
  };
  const beginPractice = () => {
    practiceRequested = false;
    if (!nearPractice() || mgOpen || R.isLocked() || !g.startSwordPractice()) return false;
    g.battle.worldBackground = stBg(k);
    R.destroy();
    openBattle(() => openStation(k, false, true));
    return true;
  };
  const requestPractice = () => {
    if (mgOpen || R.isLocked()) return;
    if (nearPractice()) beginPractice();
    else { practiceRequested = true; R.walkTo(...room.practice.approach); }
  };
  let trainingQuit = null, minigameQuit = null, mirrorCharge = null;
  let diag = null;                      // P4: ใบวินิจฉัยวิญญาณ (เฉพาะตะราง/ประตูสวรรค์) — mountDiagnosis() ตอนสร้างห้องเสร็จ
  let mgOpen = false;                   // มินิเกม "เร่งการทำงาน" กำลังเปิดอยู่ไหม (ชุดที่ 9)
  let treasureMsg = '';                 // T4: the last line the Mirror Tower panel said (refilled / upgraded / refused)
  const treasureIcons = { mirror:MAGIC_MIRROR_URL, clock:'img/fx-clock-reset.webp', lamp:LAMP.LAMP_ICON_SRC };
  /** Select a treasure for the altar. The upgrade action is independent of charging. */
  const treasurePaneHtml = () => {
    const cards = LAMP.TREASURES.map(it => {
      const s = LAMP.treasureState(g, it), name = lt(`item.${it}.name`);
      const stateTxt = s.state === 'none' ? lt('state.notFound') : s.state === 'charged' ? lt('state.charged')
        : s.state === 'partial' ? lt('state.partial', { n:s.n, max:s.max }) : lt('state.spent');
      const can = g.canChargeTowerTreasure(it);
      return `<div class="st-row tre-card tre-${s.state}"><span class="tre-icon"><img src="${esc(treasureIcons[it])}" alt=""></span><span class="tre-text"><b>${esc(name)}</b><small>${esc(lt(`item.${it}.desc`))}</small><em>${esc(stateTxt)}</em></span>
        <button class="btn-gold" data-place-treasure="${it}" ${can ? '' : 'disabled'} ${s.state === 'none' ? `title="${esc(lt('tower.noItem', { item:name }))}"` : ''}>${esc(t('room.krajok.place'))}</button></div>`;
    }).join('');
    const owned = LAMP.lampOwned(g), lvl = LAMP.lampSlotCount(g), zoneUp = !!LAMP.ensureMagic(g).lamp.towers[g.zone];
    const upgrade = !owned ? `<div class="st-pane-note">${esc(lt('tower.upNoLamp'))}</div>`
      : `<div class="st-pane-title">${esc(lt('tower.upHeading'))}</div><div class="st-pane-note">${esc(lt('tower.upNow', { n:lvl }))}</div>`
        + (zoneUp ? '<div class="st-pane-note">'+esc(lt('tower.upAlready'))+'</div>' : '');
    return `<div class="st-pane" data-pane="treasure">
      <button class="st-drawer-x" type="button" data-drawer-close aria-label="${esc(t('room.close'))}">✕</button>
      <div class="st-pane-title">${esc(lt('tower.heading'))}</div><div class="st-pane-note">${esc(lt('tower.note'))}</div>
      ${cards}
      ${treasureMsg ? `<div class="st-pane-note tre-msg" role="status">${esc(treasureMsg)}</div>` : ''}
      ${upgrade}
    </div>`;
  };
  let drawerMode = null;                // 29C: หน้าต่างรายชื่อ/ตรวจกรรมไม่ขึ้นเองตอนเข้าห้อง — ขึ้นเมื่อกดปุ่มเท่านั้น
                                         // กัน panels() ที่วาดใหม่ทุก 900ms เปิดปุ่มซ้ำจนเปิดเกมซ้อนกัน

  const mine = () => myGen < 0 || (dlg.open && dlgGen === myGen);
  // เขียน innerHTML เฉพาะตอนเนื้อหาเปลี่ยนจริง — panels() วาดซ้ำทุก 0.9 วินาที ปุ่มต้องไม่ถูกสร้างใหม่ใต้นิ้วผู้เล่น
  const put = (el, html) => { if (el._h === html) return; el._h = html; el.innerHTML = html; };

  /** เนื้อหาฝั่งซ้าย/ขวา — วาดใหม่ได้บ่อยโดยไม่แตะ canvas ของฉาก
   *  (ถ้าวาดทั้งกล่องใหม่ทุกครั้ง ตัวละครในห้องจะกระโดดกลับจุดเริ่มทุก 0.7 วินาที) */
  const panels = () => {
    const st = stationHere();
    if (!st) return;
    const cap = g.stCap(st);
    const inside = !!(R && R.inReach());

    // ---- ทุกอย่างในห้องวาดตามแบบ UI4: การ์ดหัวเรื่อง · ปุ่มทองกลางฉาก · แผงรายชื่อ (ตะราง/ประตูสวรรค์) ----
    const L = dlg.querySelector('#st-left'), Rg = dlg.querySelector('#st-right'),
          A = dlg.querySelector('#st-actions'), AL = dlg.querySelector('#st-alert');
    const row = (label, btn) => `<div class="st-row"><span>${label}</span>${btn}</div>`;
    // P4: แถวรายชื่อตะราง/ประตูสวรรค์ — กดชื่อหรือปุ่ม "วินิจฉัย" เปิดใบวินิจฉัย · ปุ่มเดิม (ตรวจ/ส่ง) อยู่ข้างกัน
    const drow = (key, name, label, btn) => `<div class="st-row"><span class="st-row-name" role="button" tabindex="0" data-diag="${key}">${label}</span>
      <span class="st-row-diag"><button type="button" class="btn-diag" data-diag="${key}" aria-label="${esc(t('diag.openAria', { name }))}">🔍 ${esc(t('diag.open'))}</button>${btn}</span></div>`;
    const note = txt => `<div class="st-pane-note">${esc(txt)}</div>`;

    if(k==='canteen'){
      // FOREMAN: while Dam stands at the kitchen the orders (hire cook / server, who gets the rice) are given to him in ONE window - this one shows the same numbers read-only
      // FB3-MN5 (owner m4): no "go and talk to Dam" button any more - Dam and the workers stand INSIDE the canteen, and the player is inside too, so the orders are given right here
      // owner 22 Dec: the orders open and close with a button, so the room itself stays in view
      put(L,`<button type="button" class="btn-gold canteen-toggle" aria-expanded="${canteenOpen}">🍙 ${esc(t(canteenOpen?'canteen.manageClose':'canteen.manage'))}</button>${canteenOpen?canteenPanelHtml(g,inside):''}`);
      L.querySelector('.canteen-toggle').onclick=()=>{canteenOpen=!canteenOpen;panels();L.querySelector('.canteen-toggle').focus();};
      if(canteenOpen)bindWorkersPanel(L,g,()=>{panels();refresh();});
      put(A,'');if(Rg)Rg.hidden=true;return;
    }

    // 29M: ปุ่มซ่อมย้ายไปอยู่บนแผนที่ทุกสถานที่แล้ว (รวมตะราง/ประตูสวรรค์) — ในห้องเหลือแค่ปุ่มเยี่ยมนิรา
    if (AL) {
      if (g.niraRest && (k === 'tea' || (k === 'sala' && !g.stations.some(s => s.def.k === 'tea' && !s.build)))) {
        put(AL, `<button class="btn-gold" id="visit-nira-tea">🍵 ${getLang()==='en'?'Wake Nira':'ปลุกนิรา'}</button>`);
        AL.querySelector('#visit-nira-tea').onclick = () => { if(g.visitNira()){dlg.close();refresh();} else {dlg.close();g.walkTo(def.x,def.y);} };
      } else put(AL, '');
    }

    // ข้อมูลมินิเกม "เร่งการทำงาน" ของสถานีนี้ (เหตุผลที่กดไม่ได้ → ใช้แทนคำใต้ปุ่มชั่วคราว)
    const mgOn = !!(cap && MINIGAMES[k]);
    const mgWhy = k === 'krata' ? mgOpen ? t('room.mgBusy') : t(g.stokeWhy(st) || 'g5.stokeHint') : k === 'sala' ? mgOpen ? t('room.mgBusy') : (st.documentCd || 0)>g.tick ? (getLang()==='en'?t('room.mgWait',{n:st.documentCd-g.tick}):`พักอีก ${st.documentCd-g.tick} วาระ`) : '' : !mgOn ? ''
      : mgOpen ? t('room.mgBusy')
      : k === 'lokan' && !g.activePunishmentSlots(st).length ? t('room.noPunishment')
      : (st.speedLv || 0) >= UPGRADES.max ? t('room.mgMaxed')
      : g.level < g.mgLevelNeed(st.speedLv || 0) ? t('room.mgLevel').replace('{n}', g.mgLevelNeed(st.speedLv || 0))
      : (st.mgCd || 0) > g.tick ? t('room.mgWait').replace('{n}', st.mgCd - g.tick) : '';
    const mgReady = k === 'krata' ? !mgOpen && !g.stokeWhy(st) : k === 'sala' ? !mgWhy && g.documentPuzzleReady(st) : mgOn && !mgWhy && g.mgReady(st);

    // ---- แผงด้านขวา (เปิดจากปุ่มในฉาก) ----
    let drawer = '';
    if (k === 'tarang') {
      const sentenced = g.sentences.filter(x => x.zone === g.zone && x.stage === 'prison');
      // ตรวจและส่งตัวจากรายชื่อได้ โดยไม่ต้องเดินไปหานิรา
      const rows = sentenced.map(x => {
        const name = esc(txName(x.soul.name || x.soul.who)), ready = g.tick >= (x.readyAt ?? x.until ?? 0);
        const needSawan = x.repentant && !g.stations.some(s => s.def.k === 'sawan' && !s.build);
        const status = x.inspected ? t(x.repentant ? 'room.repentant' : 'room.notRepentant')
          : ready ? '' : t('room.wait').replace('{n}', (x.readyAt ?? x.until) - g.tick);
        const label = `#${String(x.soul.id).padStart(3, '0')} ${name}${status ? ` · ${esc(status)}` : ''}${needSawan ? ` · ${esc(t('room.needSawan'))}${g.buildLocked('sawan') ? ` (${esc(buildLockHint('sawan'))})` : ''}` : ''}`;
        return drow(`prison:${x.soul.id}`, name, label, x.inspected
          ? `<button class="btn-gold" data-prison-send="${x.soul.id}" ${!R?.prisonEscorting(x.soul.id) && (!x.repentant || !needSawan) ? '' : 'disabled'}>${esc(t(x.repentant ? 'room.toGate' : 'room.toQueue'))}</button>`
          : `<button class="btn-gold" data-prison-check="${x.soul.id}" ${ready ? '' : 'disabled'}>${esc(t('room.niraCheck'))}</button>`);
      }).join('');
      const heldHtml = g.held.length
        ? `<div class="st-pane-title">${esc(t('room.heldTitle').replace('{n}', g.held.length))}</div>`
          + g.held.map(h => drow(`held:${h.id}`, esc(txName(h.name || h.who)), esc(txName(h.who)), `<button class="btn-gold" data-rel="${h.id}">${esc(t('room.release'))}</button>`)).join('')
        : '';
      // 29C: ปุ่ม "ตรวจความเข็ดหลาบ" ถูกตัด — งานตรวจ/ส่งไปประตูสวรรค์ย้ายมารวมในหน้าต่างเดียวกับรายชื่อ
      drawer = `<div class="st-pane" data-pane="roster">
          <button class="st-drawer-x" type="button" data-drawer-close aria-label="${esc(t('room.close'))}">✕</button>
          ${heldHtml}
          <div class="st-pane-title">${esc(t('room.roster').replace('{n}', sentenced.length))}</div>
          ${rows}
          ${!sentenced.length && !g.held.length ? note(t('room.noneHeld')) : ''}
        </div>`;
    }
    if (k === 'krajok') drawer = treasurePaneHtml();
    if (k === 'sawan') {
      const arrivals = g.sentences.filter(x => x.zone === g.zone && x.stage === 'gate');
      const rows = arrivals.map(x => {
        const name = esc(txName(x.soul.name || x.soul.who));
        const label = `#${String(x.soul.id).padStart(3, '0')} ${name} · ${esc(x.checked ? t('room.karmaLeft').replace('{n}', x.karmaLeft) : t('room.gateWait'))}`;
        return drow(`gate:${x.soul.id}`, name, label, x.checked
          ? `<button class="btn-gold" data-gate-send="${x.soul.id}">${esc(t(x.karmaLeft > 0 ? 'room.toReborn' : 'room.toSky'))}</button>`
          : `<button class="btn-gold" data-gate-check="${x.soul.id}">${esc(t('room.gateCheck'))}</button>`);
      }).join('');
      drawer = `<div class="st-pane" data-pane="inspect">
          <button class="st-drawer-x" type="button" data-drawer-close aria-label="${esc(t('room.close'))}">✕</button>
          <div class="st-pane-title">${esc(t('room.gateTitle', { n:arrivals.length }))}</div>
          ${rows || note(t('room.gateEmpty'))}
        </div>`;
    }
    if (Rg) {
      put(Rg, drawer);
      Rg.hidden = !drawer || !drawerMode;
      Rg.querySelectorAll('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== drawerMode; });
    }

    // ---- การ์ดหัวเรื่อง (ซ้ายบน) ----
    if (L) L.dataset.room = k;
    if (L) put(L, `<h2>${esc(tx(def.name))}</h2>
      <p>${esc(t(`room.${k}.desc`))}</p>${k === 'tea' ? '<div data-tea-rest-panel></div>' : ''}
      ${def.tags.length ? `<p>${esc(t('room.karma').replace('{sins}', t(`room.${k}.sins`)))}</p>` : ''}
      ${def.tags.length ? `<p>${esc(t('room.capacity').replace('{n}', cap))}</p>` : ''}
      `);
    // F2 ข้อ 1 (คุณเป้ 9 ต.ค.): ตัดปุ่ม "ฝึกตัวละคร" ออกจากการ์ดทุกห้อง/ทุกโซน — ระบบฝึกยังอยู่ (จุดฝึกบนพื้น → openTraining)
    // ภายหลังจะมีปุ่มมินิเกมมาแทนตรงนี้

    // ---- ปุ่มทองกลางฉาก (ตำแหน่ง = room.actions สัดส่วน 0-1 ของกรอบ) ----
    // spec = [ป้ายปุ่ม, คำใต้ปุ่ม, handler, กดไม่ได้?, คำแทนคำใต้ปุ่มตอนกดไม่ได้เพราะเงื่อนไขของเกม]
    if (A) {
      const toggle = mode => () => { drawerMode = drawerMode === mode ? null : mode; panels(); };

      const specs = ['ngiw','dab'].includes(k) ? [] : k === 'tarang' ? [      // 29C: ปุ่มจัดการรายชื่อย้ายไปลอยบนหัวนิรา (npcTags) — กลางฉากไม่มีปุ่มแล้ว
      ] : k === 'sala' ? [
        ['room.sala.action', null, () => { showArchive(true); sfx('stamp'); }, !inside, !inside ? t('room.nearArch') : ''],
        ['room.sala.action2', null, () => openMinigame(k), !mgReady, mgWhy],
      ] : k === 'krata' ? [
        ['g5.stoke', 'g5.stokeHint', () => openKrata(false), !mgReady, mgWhy],
      ] : k === 'sawan' ? [
        ['room.sawan.action', 'room.sawan.hint', toggle('inspect'), mgOpen],
      ] : k === 'tea' ? [
        [R?.sitting() ? 'room.tea.rise' : 'room.tea.action', 'room.tea.hint', () => { R.setSit(!R.sitting()); panels(); },
          !R?.sitting() && (!inside || g.mp >= g.mpMax),
          !R?.sitting() ? (g.mp >= g.mpMax ? getLang()==='en' ? 'MP full' : `${t('battle.mp')}เต็มแล้ว` : !inside ? t('room.nearTea') : '') : ''],
      ] : k === 'krajok' ? [
        ['room.krajok.adjust', null, () => mirrorCharge?.adjust(), !mirrorCharge?.placed() || !nearMirror(R?.pos() || [0,0]),
          mirrorCharge?.placed() && !nearMirror(R?.pos() || [0,0]) ? t('h4.mirrorNear') : ''],
        mirrorCharge?.placed()?['mirror.remove',null,()=>{mirrorCharge.remove();drawerMode=null;panels();}]:['room.krajok.place', null, toggle('treasure')],
      ] : [[`room.${k}.action`, `room.${k}.hint`, () => openMinigame(k), !mgReady, mgWhy]];
      if (k === 'tea') {
        // P1 (22 ต.ค. 2569): ไม่มีปุ่มซื้อที่นอนแล้ว — สร้างศาลาน้ำชาเสร็จก็นอนได้เลย (ปุ่มนี้อยู่ในห้องศาลา จึงมีเฉพาะหลังสร้างเสร็จ)
        const asleep = R?.sleeping();
        const rising = R?.rising();
        specs[0][3] ||= !!asleep || !!rising;
        specs.push([tx(asleep ? 'กำลังนอนพัก…' : 'นอนพัก'),
          null, () => { R.setSleep(); panels(); },
          !!asleep || !!rising || !!R?.sitting() || !R?.nearBed() || g.hp >= g.hpMax,
          tx(asleep ? 'HP ค่อย ๆ ฟื้นระหว่างนอน' : g.hp >= g.hpMax ? 'บารมีเต็มแล้ว' : R?.nearBed() ? 'HP ค่อย ๆ ฟื้นระหว่างนอน 5 วินาที' : 'เดินไปที่นอนก่อน')]);
      }
      put(A, specs.map(([label, hint, , disabled, why], i) => {
        const [u, v] = k === 'krajok' ? (i === 0 ? [MIRROR_ROOM_LAYOUT.pivot[0], MIRROR_ROOM_LAYOUT.pivot[1]-.15] : i === 1 ? [MIRROR_ROOM_LAYOUT.target[0], MIRROR_ROOM_LAYOUT.target[1]-.11] : [room.crew[0], room.crew[1]-.30]) : room.actions?.[i] || [0.5, 0.5];
        const [ax, ay] = (k === 'tea' || k === 'krajok' || k === 'sala' || k === 'krata') && R ? R.anchor(u, v) : [u*100,v*100];
        // Keep the stoke button clear of the middle pot's name and timer.
        const actionY = k === 'krata' && g.zone === 'th' && R && st.slots.length ? R.anchor(u, .405)[1] : ay;
        const x = Math.max(12, Math.min(88, ax))/100, y = Math.max(k === 'krajok' ? 10 : 15, Math.min(80, actionY))/100;
        const sub = k === 'tea' ? '' : why || (hint ? t(hint) : '');
        return `<div class="st-action" style="--action-x:${x * 100}%;--action-y:${y * 100}%">
          <button class="btn-gold" data-room-action="${i}" ${disabled ? 'disabled' : ''}>${esc(label.startsWith('lt:') ? lt(label.slice(3)) : label.includes('.') ? t(label) : label)}</button>
          ${sub ? `<small>${esc(sub)}</small>` : ''}
        </div>`;
      }).join(''));
      A.querySelectorAll('[data-room-action]').forEach(b => b.onclick = specs[+b.dataset.roomAction][2]);
    }

    // ---- ปุ่มลอยข้างตัวละครประจำห้อง (ชุด 29C) — ตะราง: "จัดการรายชื่อ" บนหัวนิรา · ประตูสวรรค์: "ให้ดอกบัว" ข้างบุญ ----
    // ตำแหน่งคิดจากจุดยืนของตัวละครในฉากจริง (R.anchor) จึงตามไปทุกขนาดจอ · วางในชั้น .st-npc ที่ทับบน canvas
    const restPanel = dlg.querySelector('[data-tea-rest-panel]');
    if (restPanel) {
      const resters=teaStaff(g).filter(c => c.teaRest?.zone === g.zone), expanded=!!restPanel.querySelector('details')?.open;
      restPanel.innerHTML = resters.length ? `<details class="tea-rest-list" ${expanded?'open':''}><summary>${esc(txf('พักศาลาน้ำชา {count} คน · คนละ {minutes} นาที',{count:resters.length,minutes:STAFF_TEA_REST_MS/60000}))}</summary><div>${resters.map(c => guardRestWidget(c, true)).join('')}</div></details>` : '';
    }
    const N = dlg.querySelector('#st-npc');
    if (N && R) {
      const tags = [];
      if (k === 'dab' && room.crew) {
        const [ax,ay] = R.anchor(...room.crew,R.crewHeight+.025);
        tags.push({id:'sword-training',ax,ay,pos:'above',label:tx('ฝึกวิชาดาบ'),disabled:mgOpen});
      } else if (k === 'ngiw' && room.crew) {
        const [ax,ay] = R.anchor(...room.crew,R.crewHeight+.025);
        tags.push({id:'sword-training',ax,ay,pos:'above',label:tx('ฝึกฟันดาบ'),hint:tx('เพิ่มพลังดาบ'),keep:true,disabled:mgOpen});
      }
      if (room.practice) {
        const [ax,ay] = R.anchor(...room.practice.prop,.035);
        tags.push({id:'sword-practice',ax,ay,pos:'above',label:t('practice.title'),
          disabled:mgOpen||!!(st.build||st.fire||st.repair)});
      }
      if (k === 'krata' && g.crew.some(c => c.k === 'plerng')) {
        const [ax,ay] = R.anchor(...room.crew,R.crewHeight+.025);
        const plerngHere = residentPresent(g, 'krata') || st.crewK === 'plerng' && keeperPresent(g, st);
        tags.push({id:'fire-training',ax,ay,pos:'above',label:t('g5.train'),hint:plerngHere?t('g5.trainHint'):txf('{name}ไม่อยู่ที่นี่ตอนนี้',{name:txName(crewName(CREW.find(c=>c.k==='plerng'),g.zone))}),keep:true,disabled:mgOpen||!plerngHere});
      }
      if (k === 'tarang' && room.crew) {
        const [ax, ay] = R.anchor(room.crew[0], room.crew[1], R.crewHeight + 0.012);
        tags.push({ id:'manage', ax, ay, pos:'above', label:t('room.manage'), hint:t('room.manageHint'), pressed:drawerMode === 'roster' });
      }
      if (k === 'sawan' && room.crew) {
        const lotus = g.inventory.lotus || 0;
        const why = lotus <= 0 ? t('room.lotusNone') : !(g.karma > 0) ? t('room.lotusNoKarma') : '';
        const boonAt = st.crewK === 'boon' ? room.guard || [room.crew[0] + .13, room.crew[1]] : room.crew;
        const [ax, ay] = R.anchor(...boonAt, R.crewHeight + 0.025);
        const boonHere = residentPresent(g, 'sawan') || st.crewK === 'boon' && keeperPresent(g, st);
        const lotusTag = { id:'lotus', ax, ay, pos:'above', label:t('room.lotus'), hint:t('room.lotusWhy'), keep:true, karma:Math.round(g.karma*10)/10, disabled:!!why || !boonHere };
        if (!boonHere) lotusTag.hint = txf('{name}ไม่อยู่ที่นี่ตอนนี้',{name:lotusKeeperName()});
        tags.push({...lotusTag, label:stationCopy(lotusTag.label)});
      }
      // P4: ปุ่ม "ใบวินิจฉัย" ลอยเหนือหัววิญญาณที่ยืนรออยู่บนจอ (สูงสุด 3 ดวง — เกินนั้นใช้แผงรายชื่อ)
      if (diag) for (const sub of diagnosisSubjects(g, k)) {
        const at = R.soulAnchor(sub.soul.id);
        if (at) tags.push({ diag: subjectKey(sub), name: txName(sub.soul.name || sub.soul.who), ax: at[0], ay: at[1] });
      }
      put(N, tags.map(x => x.diag ? `<div class="st-npc-tag above" style="left:${x.ax.toFixed(2)}%;top:${x.ay.toFixed(2)}%"><button type="button" class="btn-diag" data-diag="${x.diag}" aria-label="${esc(t('diag.openAria', { name: x.name }))}">🔍 ${esc(t('diag.openTag'))}</button></div>`
        : `<div class="st-npc-tag ${x.pos}" style="left:${x.ax.toFixed(2)}%;top:${x.ay.toFixed(2)}%">
          <button class="btn-gold" type="button" data-npc="${x.id}" ${x.disabled ? 'disabled' : ''} ${x.pressed ? 'aria-pressed="true"' : ''}>${esc(x.label)}</button>
          ${x.hint ? `<small class="${[x.disabled && x.id !== 'lotus' ? 'reason' : '', x.keep ? 'keep' : ''].join(' ').trim()}">${esc(x.hint)}</small>` : ''}${x.karma !== undefined ? `<small class="gate-total-karma keep" role="status">${esc(t('h4.yamaKarma').replace('{n}',x.karma))}</small>` : ''}</div>`).join(''));
      const swordTrainingBtn = N.querySelector('[data-npc="sword-training"]');
      if (swordTrainingBtn) swordTrainingBtn.onclick = () => openTraining(k,true);
      const practiceButton = N.querySelector('[data-npc="sword-practice"]');
      if (practiceButton) practiceButton.onclick = requestPractice;
      const fireTrainingBtn = N.querySelector('[data-npc="fire-training"]');
      if (fireTrainingBtn) fireTrainingBtn.onclick = () => openKrata(true);
      const manageBtn = N.querySelector('[data-npc="manage"]'), lotusBtn = N.querySelector('[data-npc="lotus"]');
      if (manageBtn) manageBtn.onclick = () => { drawerMode = drawerMode === 'roster' ? null : 'roster'; panels(); if (drawerMode) dlg.querySelector('#st-right')?.scrollIntoView?.({ block:'nearest' }); };
      if (lotusBtn) lotusBtn.onclick = () => {
        if(g.offerLotusBoon()){ sfx('gong');panels();refresh(); }
      };
    }
    dlg.querySelectorAll('[data-drawer-close]').forEach(b => b.onclick = () => { drawerMode = null; panels(); });
    dlg.querySelectorAll('[data-place-treasure]').forEach(b => b.onclick = () => {
      const id = b.dataset.placeTreasure;
      if (!mirrorCharge?.place({ id, name:lt(`item.${id}.name`), src:treasureIcons[id] })) return;
      drawerMode = null;
      mirrorCharge.adjust();
      panels();
    });
    dlg.querySelectorAll('[data-diag]').forEach(el => {
      const open = () => diag?.show(el.dataset.diag, el);
      el.onclick = open;
      if (el.getAttribute('role') === 'button') el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
    });
    const on = (id, fn) => { const b = dlg.querySelector(id); if (b) b.onclick = fn; };
    dlg.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => {
      if (g.release(+b.dataset.rel)) { sfx('stamp'); panels(); refresh(); }
    });
    const afterCheck = ok => { if (ok) { sfx('stamp'); if(mine()) panels(); refresh(); } };
    dlg.querySelectorAll('[data-prison-check]').forEach(b => b.onclick = () => inspectPrison(+b.dataset.prisonCheck));
    dlg.querySelectorAll('[data-prison-send]').forEach(b => b.onclick = () => { const id=+b.dataset.prisonSend; if(R.prisonEscort(id, () => afterCheck(g.moveFromPrison(id)))) panels(); });
    dlg.querySelectorAll('[data-gate-check]').forEach(b => b.onclick = () => {
      const id=+b.dataset.gateCheck;if(g.inspectGate(id)){R.gateEffect(id,'scan');sfx('gateScan');panels();refresh();}
    });
    dlg.querySelectorAll('[data-gate-send]').forEach(b => b.onclick = () => {
      const id=+b.dataset.gateSend,entry=g.sentenceOf(id,'gate');if(!entry?.checked)return;
      const kind=gateKarma(entry)>0?'reborn':'sky';R.gateEffect(id,kind);
      if(g.resolveGate(id)){sfx(kind==='sky'?'gateSky':'gateReborn');panels();refresh();}
    });
    // ชุดที่ 9 — "เร่งการทำงาน" เป็นมินิเกม (data-mg) ไม่ใช่การจ่ายเบี้ย
    dlg.querySelectorAll('[data-mg]').forEach(b => b.onclick = () => openMinigame(b.dataset.mg));
    // แถบบารมี/ดาวยศใน HUD ล่างซ้าย
    const hpf = dlg.querySelector('#st-hud-hp');
    if (hpf) hpf.style.setProperty('--hp', Math.max(0, Math.min(100, 100 * g.hp / g.hpMax)));
    const mpf = dlg.querySelector('#st-hud-mp');
    if (mpf) mpf.style.width = `${Math.max(0, Math.min(100, 100 * g.mp / (g.mpMax || 1)))}%`;
    const lv = Math.min(3, Math.max(0, g.level || 1));
    dlg.querySelectorAll('#st-stars .rk-star').forEach(el => el.classList.toggle('on', Number(el.dataset.lv) <= lv));
  };

  /** แฟ้มทะเบียนกรรม — ประวัติทุกดวงที่เคยผ่านมือท่าน (เจ้าของสั่ง 10 ก.ย. 2569)
   *  ทับอยู่บนฉากในห้องเดียวกัน ไม่ใช่กล่องใหม่ — ปิดแล้วกลับมายืนที่เดิม */
  let archiveFocus=null;
  function showArchive(on) {
    const box=dlg.querySelector('#st-arch'),hud=dlg.querySelector('.st-hud');if(!box)return;
    box.hidden=!on;hud?.classList.toggle('archive-open',on);R?.lock(on);
    // Remove obscured HUD controls from keyboard navigation while the modal owns focus.
    const covered=dlg.querySelectorAll('#st-left,#st-actions,#st-alert,#st-npc,#st-right,.st-bottom-left,.st-controls');
    covered.forEach(el=>el.inert=on);
    if(!on){archiveFocus?.focus();return;}
    archiveFocus=document.activeElement;
    box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',t('h4.archive'));
    const records=[...g.ledger].reverse().map(x=>archiveRecord(x,x.archiveSoul || g.closed.find(c=>c.soul.id===x.id)?.soul));
    const list=records.map((x,i)=>archiveCard(x,i,artUrl(typeof x.portrait==='number'?'spirit'+x.portrait:x.portrait))).join('');
    box.innerHTML=`<div class="arch-head"><b>${esc(t('h4.archive'))}</b><button type="button" data-archive-close>${t('room.close')}</button></div>
      <div class="arch-sum">${esc(t('h4.archiveSummary').replace('{n}',records.length).replace('{five}',records.filter(x=>x.stars===5).length).replace('{over}',records.filter(x=>x.over>0).length).replace('{short}',records.filter(x=>x.short>0).length))}</div>
      <div class="arch-card-grid">${list || `<p>${t('h4.emptyArchive')}</p>`}</div><div class="arch-detail" hidden></div>`;
    const close=box.querySelector('[data-archive-close]');close.onclick=()=>showArchive(false);close.focus();
    const grid=box.querySelector('.arch-card-grid'),detail=box.querySelector('.arch-detail');
    box.querySelectorAll('[data-archive-card]').forEach(button=>button.onclick=()=>{
      const x=records[+button.dataset.archiveCard],tag=DAD_TAG[dadGrade(x)] || DAD_TAG.ok;
      grid.hidden=true;detail.hidden=false;
      detail.innerHTML=`<button type="button" data-archive-back>${t('h4.backCards')}</button><h3>${esc(x.name)}</h3><p>${t('h4.deserved')}: ${x.deserved} · ${t('h4.given')}: ${x.given} · ${esc(t('h4.'+x.verdict))}</p><p>${'★'.repeat(Math.max(0,Math.min(5,x.stars || 0)))} · ${t('h4.points')}: ${x.score ?? 0} · ${t('h4.turn')}: ${x.tick}</p><p>${t('h4.over')}: ${x.over || 0} · ${t('h4.short')}: ${x.short || 0} · ${t('h4.playerKarma')}: +${x.karma || 0}${x.back ? ' · '+t('h4.returned') : ''}</p><h4>${t('h4.deeds')}</h4><p>${esc(x.deeds)}</p><h4>${t('h4.father')}</h4><p style="color:${tag.c}">${esc(tx(tag.t))}</p><p>${esc(tx(BOSS_LINE[dadGrade(x)] || BOSS_LINE.ok))}</p>`;
      const back=detail.querySelector('[data-archive-back]');back.onclick=()=>{detail.hidden=true;grid.hidden=false;button.focus();};back.focus();
    });
    box.onkeydown=e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();showArchive(false);return;}
      if(e.key==='Tab'){
        const buttons=[...box.querySelectorAll('button')].filter(b=>!b.closest('[hidden]'));
        const first=buttons[0],last=buttons[buttons.length-1];
        if(e.shiftKey && document.activeElement===first){e.preventDefault();last?.focus();}
        else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first?.focus();}
      }
    };
  }

  function trainingLabel(why) {
    if (!why || getLang() !== 'en') return why;
    const wait = /^รอ (\d+) วาระ/.exec(why);
    if (wait) return `Turns remaining: ${wait[1]}`;
    const limit = /^ครบ (\d+) ครั้งในช่วง (\d+)/.exec(why);
    return limit ? `Limit reached: ${limit[1]} attempts per ${limit[2]} turns` : tx(why);
  }
  function openTraining(sk, fromDam = false) {
    const ov = dlg.querySelector('#mg-ov'), game = TRAINING_GAMES[sk];
    if (!ov || !game || mgOpen || (!R?.inTrainingReach() && !(fromDam && ['dab','ngiw'].includes(sk)))) return;
    mgOpen = true;
    R.lock(true);
    ov.hidden = false; ov.classList.add('mg-train');
    let stop = null, session = null, closed = false;
    let pauseOwned = false;
    const releasePause = () => { if (pauseOwned) { g.paused = false; pauseOwned = false; } };
    const teardown = () => {
      if (closed) return;
      closed = true; stop?.(); releasePause();
      R?.practiceSword(false);
      if (session) g.cancelTraining(session.id);
      R?.lock(false); mgOpen = false; trainingQuit = null;
      ov.classList.remove('mg-train');
      if (mine()) { ov.hidden = true; ov.replaceChildren(); panels(); refresh(); }
    };
    trainingQuit = teardown;
    ov.innerHTML = `<div class="mg-head"><b>${esc(tx(game.name))}</b><button class="mg-x" type="button">✕ ${t('room.close')}</button></div>
      <div class="mg-intro"><p>${esc(tx(game.tip))}</p>
        <p>${tx('2 ครั้ง / 100 วาระ · พัก 30 วาระ · ปิดหลังเริ่มเสียครั้ง / 2 attempts per 100 ticks; 30 tick cooldown; quitting consumes attempt')}</p>
        <label>${tx('ผู้ฝึก / Trainee')} <select class="training-target"></select></label>
        <p class="training-why" role="status"></p>
        <button class="gold mg-start" type="button">▶ ${tx('เริ่ม / Start')}</button></div>
      <button class="training-pause" type="button" hidden>${tx('พัก / Pause')}</button><div class="mg-stage" hidden></div>`;
    const select = ov.querySelector('select');
    for (const actor of g.trainingTargets(sk)) {
      const option = document.createElement('option'); option.value = actor.id;
      option.textContent = actor.kind === 'guard' ? guardName(g.zone, getLang()) : txName(actor.name || actor.kind); select.append(option);
    }
    const reason = ov.querySelector('.training-why'), start = ov.querySelector('.mg-start');
    const check = () => {
      const why = g.trainingWhy(sk, select.value);
      const pr = trainingProgress(g, select.value);
      const progress = `Lv ${pr.level}/${pr.cap} · EXP ${pr.exp}`;
      reason.textContent = `${progress} · ${trainingLabel(why) || tx(['dab','ngiw'].includes(sk) ? (zoneClaimed(g,'attack')||pr.level>=pr.cap?itemRewardText:'พลังโจมตีปกติ +1 Lv / Normal attack +1 Lv') : 'เพิ่มพลังผู้ฝึกคนที่เลือก / Selected trainee only')}`;
      start.disabled = !!why;
    };
    select.onchange = check; check();
    if (['dab','ngiw'].includes(sk)) {
      const intro=ov.querySelector('.mg-intro');intro.classList.add('sword-intro');
      const targets=g.trainingTargets(sk);
      intro.innerHTML=`<div class="training-guide"><article><h3>1 · ${tx('เลือกดาบ')}</h3><p>${esc(t('weapon.training'))}</p><div class="training-weapons"></div></article><article><h3>2 · ${tx('เลือกผู้ฝึก')}</h3><p>${tx('ชนะครั้งแรกในโซนเพิ่มพลังโจมตีปกติ 1 ขั้น · ชนะซ้ำได้ห่อเสบียง')}</p><div class="training-actors"></div></article><article><h3>3 · ${tx('วิธีเล่น')}</h3><p>${sk==='ngiw'?tx('กดเมาส์ค้างแล้วลากผ่านท่อนไม้ที่ลอยขึ้นมา'):tx('คลิกปุ่มสีหรือช่องบนลาน เมื่อโน้ตเข้าแถบทอง')}</p><div class="training-rule"><b>⚔ ${tx('โดน 10 ครั้ง')}</b><span>${tx('ก่อนพลาด 10 ครั้ง')}</span></div><p>${tx('ฝึกได้ 2 ครั้งใน 100 วาระ · พัก 30 วาระหลังฝึก')}<br>${tx('เริ่มแล้วปิดเกมจะใช้สิทธิ์ 1 ครั้ง')}</p></article></div>`;
      const weaponGrid=intro.querySelector('.training-weapons');
      for(const id of [null,...Object.keys(g.weapons?.owned || {}).filter(id=>g.weapons.owned[id])]){
        const b=document.createElement('button');b.type='button';b.className='training-choice';b.dataset.weapon=id || '';
        b.innerHTML=`<img src="${id?weaponIconSrc(id):baseSwordIconSrc}" alt=""><b>${id?esc(t(`weapon.${id}.name`)):tx('ดาบเริ่มต้น')}</b>`;
        const mark=()=>{for(const x of weaponGrid.querySelectorAll('button')){const on=x.dataset.weapon===(g.weapons?.equipped || '');x.classList.toggle('selected',on);x.setAttribute('aria-pressed',String(on));}};
        b.onclick=()=>{g.equipWeapon(id);mark();};weaponGrid.append(b);mark();
      }
      const actorGrid=intro.querySelector('.training-actors');
      for(const actor of targets){
        const b=document.createElement('button');b.type='button';b.className='training-choice';b.dataset.actor=actor.id;
        const source=actor.id===HERO_TRAINING_ID?artUrl('hero-yama-profile'):artUrl(`crew-${actor.kind==='guard'?'guard':actor.k || actor.kind}-profile`);
        b.innerHTML=`<img src="${source || artUrl('hero-yama')}" alt=""><b>${esc(txName(actor.name || 'ยมบาทน้อย'))}</b><small>${tx('เลือกใช้ฝึก')}</small>`;
        b.onclick=()=>{select.value=actor.id;check();for(const x of actorGrid.querySelectorAll('button')){const on=x===b;x.classList.toggle('selected',on);x.setAttribute('aria-pressed',String(on));}};
        actorGrid.append(b);if(actor.id===select.value){b.classList.add('selected');b.setAttribute('aria-pressed','true');}
      }
      select.hidden=true;intro.append(select,reason,start);check();
    }
    ov.querySelector('.mg-x').onclick = teardown;
    const pauseButton = ov.querySelector('.training-pause');
    pauseButton.onclick = () => {
      if (g.paused && !pauseOwned) return;
      pauseOwned = !pauseOwned; g.paused = pauseOwned;
      pauseButton.textContent = pauseOwned ? tx('เล่นต่อ / Resume') : tx('พัก / Pause');
    };
    start.onclick = () => {
      if (session || closed) return;
      session = g.startTraining(sk, select.value);
      if (!session) { check(); reason.textContent = trainingLabel(g.trainingWhy(sk, select.value)) || tx('เซฟไม่ได้ / Could not save'); return; }
      ov.querySelector('.mg-intro').hidden = true;
      const stage = ov.querySelector('.mg-stage'); stage.hidden = false; pauseButton.hidden = false;
      try {
        stop = runTraining(stage, { station:sk, session, alive:mine, paused:() => g.paused,
          zone:g.zone, weapon:()=>g.weapons?.equipped,
          heroStyle:session.actorId === HERO_TRAINING_ID ? g.outfit || g.zone : null,
          onSword:() => R.practiceSword(true),
          onAbandon:teardown, onResult:result => {
            const receipt = g.finishTraining(result);
            stop?.(); releasePause(); R.practiceSword(false); pauseButton.hidden = true;
            if (!receipt) { teardown(); return; }
            session = null;
            const next = receipt.next == null ? 'MAX' : receipt.next;
            stage.textContent = tx(receipt.item) || `${receipt.unlockedSkill ? tx('ปลดล็อก') + ' ' + tx(COMBAT_SKILLS[receipt.unlockedSkill].name) + ' · ' : ''}${receipt.score} / 100 · EXP +${receipt.exp} (${receipt.total}/${next}) · Lv ${receipt.before} → ${receipt.level} · ${tx('พลัง / Power')} ×${receipt.multiplierBefore.toFixed(2)} → ×${receipt.multiplierAfter.toFixed(2)}`;
            refresh();
          } });
      } catch (error) { teardown(); throw error; }
    };
  }

  /** มินิเกม "เร่งการทำงาน" — ทับอยู่บนฉากในกล่องเดียวกัน ไม่ใช่กล่องใหม่ (แนวเดียวกับ showArchive ด้านบน)
   *  ชุดที่ 9 คุณเป้ 24 ก.ย. 2569: มีคำอธิบาย 1 บรรทัด + ปุ่ม "เริ่มเลย" ก่อนตัวจับเวลาในเกมเริ่มนับ
   *  ปิดได้ทุกเมื่อไม่มีบทลงโทษ — cooldown ตั้งเฉพาะตอน "เล่นจบจริง" (ชนะ/แพ้) เท่านั้น ดู g.finishMinigame()
   *  ระหว่างเล่น: ห้องล็อกอินพุต (R.lock) กันเว้นวรรค/ลูกศรชนกับปุ่มมินิเกม — ส่วนเกมหลัก (g.step()) เดินต่อ
   *  ตามปกติไม่พัก (หน้าสถานีนี้ไม่เคยเรียก pauseForDlg() อยู่แล้วตั้งแต่ต้น) เลือกแบบนี้เพราะปลอดภัยสุด
   *  ไม่ต้องแตะ pauseForDlg/releaseDlgPause ที่เคยมีบั๊กเกมค้างมาก่อน (ดูคอมเมนต์ยาวเหนือฟังก์ชันนั้น) */
  function lightMirrorRoom(){
    const canvas=dlg.querySelector('#st-cv');
    if(canvas&&k==='krajok'&&LAMP.ensureMagic(g).lamp.towers[g.zone]){
      canvas.style.transition='filter 800ms ease-out';
      canvas.style.filter='brightness(1.24) saturate(1.12)';
    }
  }
  function openStationDrill(){
    if(mgOpen||!drills[k]||!stationHere())return;
    const zone=g.zone,station=stationHere(),def=drills[k],ov=dlg.querySelector('#mg-ov'),reason=drillStatus(g,k);
    if(reason){   // R11: cannot be played - one window in the middle of the screen, no how-to line or reward line
      mgOpen=true; R.lock(true);
      const gate=showDrillGate({reason,cleared:k==='krajok'&&!!LAMP.ensureMagic(g).lamp.towers[zone],
        onClose:()=>{mgOpen=false;minigameQuit=null;R.lock(false);}});
      minigameQuit=gate.close;
      return;
    }
    const prizes=getLang()==='en' ? {krajok:'Magic Lamp +1 level',sawan:'Yama · Max MP +3',lan:'Max HP +5',lokan:'Team Judgment · Power +5%'} : {krajok:'ตะเกียงวิเศษ +1 Lv / Lamp level',sawan:'ยามา Max MP +3',lan:'Max HP +5',lokan:'ประสานพิพากษา +5% / Team Judgment'};
    const meditate = k === 'sawan';
    if (meditate) drawerMode = null;
    mgOpen=true; R.lock(true); ov.hidden=false; ov.classList.add('mg-train','station-scene');
    if (meditate) {
      panels();
      ov.classList.add('approaching');
      R.meditate(() => { if (alive()) ov.classList.remove('approaching'); });
    }
    if(k === 'lokan') ov.style.background = 'center / cover no-repeat url("'+stBg(k)+'")';
    // Relative URLs in var() resolve against training.css, not the game page.
    ov.style.setProperty('--room-image', `url("${new URL(k==='lan'?'img/minigames/yard-'+zone+'.webp':stBg(k), document.baseURI).href}")`);
    ov.innerHTML='<div class="mg-head"><b>'+esc(tx(def.name))+'</b><button class="mg-x" type="button">✕ '+esc(t('room.close'))+'</button></div><div class="mg-stage"></div>';
    const stage=ov.querySelector('.mg-stage');
    const rank=k==='krajok'?LAMP.lampSlotCount(g):drillRank(g,k)+(k==='lokan'?1:0);
    // FB11 KJ1 (owner e46): the how-to, the reward and the button stand in one frame, not as loose lines over the room picture.
    stage.innerHTML='<div class="drill-start"><p>'+esc(tx(def.tip))+'</p><p>'+esc(tx(zoneClaimed(g,k)?itemRewardText:prizes[k]))+' · Lv '+rank+'</p></div>';
    const pick=k==='lan'?strengthPicker(stage.querySelector('.drill-start p:last-child')):()=>null;
    const loadCast=()=>prepareDrillCast(k,zone,pick(),g.outfit || zone);
    let cast=loadCast();
    if(k==='lan'){
      stage.querySelector('.drill-start p:last-child').remove();
      stage.querySelector('.strength-picker').onchange=()=>{ cast=loadCast(); };
    }
    let stop=null,closed=false,settled=false,paused=false;
    const light=k==='lokan'||k==='lan'?mountDrillLight(ov,zone,k,k==='lan'?'img/minigames/yard-'+zone+'.webp':stBg(k)):null;   // FB12-MG1: the lit floor the people stand on
    const pause=document.createElement('button');
    pause.type='button';pause.textContent=tx('พัก / Pause');pause.hidden=true;
    ov.querySelector('.mg-head').prepend(pause);
    pause.onclick=()=>{paused=!paused;pause.textContent=paused?tx('เล่นต่อ / Resume'):tx('พัก / Pause');};
    const alive=()=>!closed&&mine()&&zone===g.zone&&g.stations.includes(station);
    let rising=false;
    const unlock=()=>{
      rising=false;
      if(closed && mine()){mgOpen=false;R.lock(false);panels();}
    };
    const rise=()=>{
      rising=true;
      R.standFromMeditation(unlock);
    };
    const close=()=>{
      if(closed)return;
      closed=true;stop?.();light?.destroy();ov.hidden=true;if(k==='lokan') ov.style.removeProperty('background');
      ov.classList.remove('mg-train','station-scene','approaching');minigameQuit=null;
      if(meditate && !settled && mine())rise();
      else if(!rising)unlock();
    };
    minigameQuit=close;ov.querySelector('.mg-x').onclick=close;
    const start=document.createElement('button');start.type='button';start.className='gold';start.textContent=tx('เริ่ม / Start');stage.querySelector('.drill-start').append(start);
    start.onclick=()=>{
      start.disabled=true;
      pause.hidden=false;
      stop=playDrill(stage,k,alive,result=>{
        if(settled||!alive())return;
        settled=true;pause.hidden=true;
        if(meditate)rise();
        const receipt=result.completed?saveDrillWin(g,k,pick()):{prize:'',message:''};
        if(receipt.prize)sfx('gong');
        if(receipt.prize && k==='krajok')lightMirrorRoom();
        stage.innerHTML=drillResultHtml(k,receipt,result.completed,pick());
        const back=stage.querySelector('.reward-actions button');
        back.onclick=close;
        back.focus({preventScroll:true});
      },close,k==='krajok'?{zone,treasure:mirrorCharge?.placedItem()}:{zone,light,cast,trainee:pick(),breathPose:R.breathPose,hero:heroFace(),left:artUrl('crew-kan'),right:artUrl('crew-nira')},()=>paused);
    };
  }

  /** FB12C-Y3: what a minigame's pause holds - the whole game and Yama's walk in the room. Released = back to the player's own pause button
   *  (userPaused, the one source of truth), never "whatever it was before". */
  const holdForMinigame = on => {
    R?.hold?.(on);
    if (on) g.paused = true;
    else if (!g.over && !g.bossWalk && !pauseDlg.open && (mine() || !dlg.open)) g.paused = userPaused;
    else return;
    updatePlay();
  };
  const minigamePause = head => mountMgPause(head, { hold:holdForMinigame });

  function openKrata(training) {
    const st=stationHere(), ov=dlg.querySelector('#mg-ov');
    if (mgOpen || !st || !ov || (training ? !g.crew.some(c=>c.k==='plerng') : !!g.stokeWhy(st))) return;
    mgOpen=true; R.lock(true); ov.hidden=false;
    dlg.querySelector('#st-cv')?.scrollIntoView?.({block:'center'});   // จอเตี้ย (844×390) ห้องสูงกว่าจอ — เลื่อนให้เห็นยมบาทกับกระทะระหว่างเล่น
    ov.classList.add('g5-overlay');
    ov.classList.toggle('g5-stoke',!training);
    const close=()=>{ minigameQuit?.(); minigameQuit=null; ov.hidden=true; ov.classList.remove('g5-overlay','g5-stoke'); R.walkTo(...R.pos().slice(0,2)); R.lock(false); mgOpen=false; if (mine()) panels(); };
    minigameQuit=runKrataQte(ov,{g,st,room:R,training,portraitFor:actor=>actor==='yama'?artUrl('hero-yama-profile','png',g.outfit || g.zone):artUrl('crew-plerng-profile','png',g.zone),alive:()=>mine() && g.stations.includes(st),onClose:close,mountPause:minigamePause});
    panels();
  }

  function openMinigame(sk) {
    if (['dab','ngiw'].includes(sk)) { openTraining(sk,true); return; }
    if (sk === 'krata') { openKrata(false); return; }
    const stx = g.stations.find(x => x.def.k === sk);
    const game = MINIGAMES[sk];
    const ov = dlg.querySelector('#mg-ov');
    if (!stx || !game || !ov || mgOpen || !(sk === 'sala' ? g.documentPuzzleReady(stx) : g.mgReady(stx))) return;

    mgOpen = true;
    let cleanup = null, closed = false, started = false, pauseOwned = false, mgPause = null;
    const zone = g.zone;
    const active = () => mine() && g.zone === zone && g.stations.includes(stx);
    const teardown = () => {
      mgPause?.end(); mgPause = null;
      cleanup?.(); cleanup = null;
      if (pauseOwned) { if (mine() || !dlg.open) g.paused = false; pauseOwned = false; }
      R?.lock?.(false);
      ov.hidden = true; ov.innerHTML = ''; ov.classList.remove('mg-documents');
      mgOpen = false; minigameQuit = null;
    };
    const finish = won => {
      if (closed || !active() || (sk === 'sala' && g.paused)) return false;
      if (sk === 'sala') {
        if (!g.finishDocumentPuzzle(won)) return false;
      } else g.finishMinigame(sk, won, trainee);
      closed = true; teardown();
      sfx(won ? 'coin' : 'crack');
      if (mine()) panels(); refresh();
      return true;
    };
    const quit = () => {
      if (closed) return; closed = true;
      teardown();
      if (mine()) panels();
    };
    minigameQuit = quit;

    R?.lock?.(true);
    dlg.querySelector('.st-hud')?.scrollTo?.(0, 0);
    ov.hidden = false;
    ov.classList.toggle('mg-documents',sk === 'sala');
    ov.innerHTML = `
      <div class="mg-head"><b>${sk === 'sala' ? '' : game.icon || '🎮'} ${esc(tx(game.name))}</b>${sk === 'sala' ? `<button class="doc-pause" type="button" aria-pressed="false">${esc(t('doc.pause'))}</button>` : ''}<button class="mg-x" type="button">✕ ${t('room.close')}</button></div>
      <div class="mg-intro">
        <p class="mg-tip">${esc(tx(game.tip))}</p>
        <button class="gold mg-start" type="button">▶ ${tx('เริ่มเลย')}</button>
      </div>
      <div class="mg-stage" hidden></div>`;
    ov.querySelector('.mg-x').onclick = quit;
    let trainee=null;
    const choose=sk==='lan'?strengthPicker(ov.querySelector('.mg-start')):()=>null;
    const pauseButton = ov.querySelector('.doc-pause');
    if (pauseButton) pauseButton.onclick = () => {
      if (g.paused && !pauseOwned) return;
      pauseOwned = !pauseOwned; g.paused = pauseOwned;
      pauseButton.textContent = pauseOwned ? t('doc.resume') : t('doc.pause');
      pauseButton.setAttribute('aria-pressed',String(pauseOwned));
    };
    const start = () => {
      if (closed || started) return;
      started = true;
      ov.querySelector('.mg-intro').hidden = true;
      const stage = ov.querySelector('.mg-stage'); stage.hidden = false;
      if (sk === 'lan' || sk === 'lokan') mgPause = minigamePause(ov.querySelector('.mg-head'));   // FB12C-Y3 (the document puzzle has its own)
      try {
        trainee=choose();
        cleanup = game.run(stage, {
          zone, trainee, outfit:g.outfit || zone,
          held: () => !!mgPause?.paused(),
          level: stx.speedLv || 0, alive: () => !closed && active(), paused: () => g.paused,
          reward: () => Math.max(0,Math.min(8,100-g.order)),
          bonus: () => { const b = g.documentPuzzleBonus(); return { ...b, itemName: b.item ? itemName(b.item) : '' }; },
          onWin: () => finish(true), onLose: () => finish(false),
        });
      } catch (error) { quit(); throw error; }
    };
    ov.querySelector('.mg-start').onclick = start;
    if (sk === 'sala') start();
  }

  // ---- โครงของหน้า วาดครั้งเดียว: canvas ของฉากต้องไม่ถูกสร้างใหม่ ----
  dlg.innerHTML = `
    <div class="hud st-hud zone1-room" data-room="${k}">
      <div class="st-room"><canvas id="st-cv" width="900" height="620"></canvas>
        <div class="st-arch" id="st-arch" hidden></div>
        <div class="st-diag" id="st-diag" hidden></div>
        <div class="mg-ov" id="mg-ov" hidden></div>
        <div class="st-npc" id="st-npc"></div>${k === 'krata' ? '<div id="st-actions"></div>' : ''}</div>
      <div class="st-card" id="st-left"></div>
      ${k !== 'krata' ? '<div id="st-actions"></div>' : ''}
      <div class="st-drawer" id="st-right" hidden></div>
      <div class="st-alert" id="st-alert"></div>
      <div class="st-controls">
        ${drills[k] ? '<button type="button" class="btn-gold" id="st-drill">'+esc(k==='sawan' ? (getLang()==='en'?'Meditate':'นั่งสมาธิ') : k==='lokan' && getLang()!=='en' ? drills[k].name.replace(' / ', '\n') : tx(drills[k].name))+'</button>' : ''}
        <button id="st-pause" class="st-icon-btn" aria-label="${esc(t('hud.pause'))}"><img src="img/ui/icon-pause.webp?v=dr1b1-icons" alt=""></button>
      </div>
      <div class="st-bottom-left">
        <div class="st-avatar"><span class="st-ava-row"><span class="hp-ring" id="st-hud-hp"><img src="${esc(artUrl('hero-yama-profile') || artUrl('hero-yama'))}" alt=""></span><span class="hud-rank-stars" id="st-stars"><i class="rk-star" data-lv="1">★</i><i class="rk-star" data-lv="2">★</i><i class="rk-star" data-lv="3">★</i></span></span>
          <span class="hud-hpbar mp" title="${esc(t('battle.mp'))}"><i id="st-hud-mp"></i></span><small>${esc(t('hud.heroName'))}</small></div>
        <button id="st-book" class="st-hud-item" aria-label="${esc(t('room.hud.book'))}"><img src="img/ui/icon-book.webp?v=dr1b1-icons" alt=""><span>${esc(t('room.hud.book'))}</span></button>
        <button id="st-bag" class="st-hud-item" aria-label="${esc(t('hud.bag'))}"><img src="img/ui/icon-bag.webp?v=dr1b1-icons" alt=""><span>${esc(t('hud.bag'))}</span></button>
      </div>
    </div>`;
  openDlg('hudwrap town-interior');           // กรอบเดียวกับห้องสอบสวน — .hud ต้องการกรอบใสเต็มความกว้าง
  myGen = dlgGen;
  document.activeElement?.blur?.();     // กล่องโฟกัสปุ่มแรกให้เอง — ไม่ให้เห็นกรอบโฟกัสบนปุ่มพักตั้งแต่เปิด
  const drillButton=dlg.querySelector('#st-drill');
  if(drillButton)drillButton.onclick=openStationDrill;
  lightMirrorRoom();
  dlg.querySelector('#st-pause').onclick = () => {
    if (trainingQuit) { dlg.querySelector('.training-pause')?.click(); return; }
    if (k === 'sala' && mgOpen) { dlg.querySelector('.doc-pause')?.click(); return; }
    dlg.close(); openPause();
  };
  dlg.querySelector('#st-book').onclick = () => { dlg.close(); openHelp(); };
  dlg.querySelector('#st-bag').onclick = () => { dlg.close(); openBag(); };

  const cv2 = dlg.querySelector('#st-cv');
  R = makeRoom(cv2, g, def, room, stBg(k), artUrl('BG-Turn-Base', 'webp'), mine);
  R.st = stationHere();
  R.onResident=(key,x,y)=>{
    const c=g.crewOf(key);
    const target={kind:'crew',key,id:'crew:'+key,name:c?.name};
    const line=c && pickTalk(g,target,{heroName:HERO_NAME,heroTitle:HERO_TITLE});
    const box=dlg.querySelector('.st-room')||dlg.querySelector('#st-npc').parentElement;
    box.querySelector('.room-speech')?.remove();
    const bubble=document.createElement('button');
    bubble.type='button';bubble.className='room-speech';
    const [left,top]=R.anchor(x,y,R.crewHeight);
    bubble.style.left=Math.max(23,Math.min(77,left))+'%';
    bubble.style.top=Math.max(29,top)+'%';
    bubble.textContent=line?((line.who||traineeName(c))+' · '+line.text):(getLang()==='en'?'I’m on duty.':'ข้ากำลังทำงานอยู่');
    bubble.onclick=()=>bubble.remove();box.append(bubble);
    setTimeout(()=>bubble.remove(),5000);
  };
  if (room.practice) R.onPracticeProp = requestPractice;
  if (k === 'tea') {
    img(g.pendingRecovery ? 'hero-yama-unconscious' : 'hero-yama-sleep');
    img('hero-yama-tea-clean');
    img('hero-yama-wake-poses', g.outfit || g.zone);
    img('ferry-yama-jump', g.outfit || g.zone);
  }
  R.onAct = () => {
    if (nearPractice()) { beginPractice(); return; }
    if (k === 'krata') { openKrata(false); return; }
    if (k === 'sala' && R.inTrainingReach()) { openMinigame(k); return; }
    if (k !== 'krata' && room.training && R.inTrainingReach() && TRAINING_GAMES[k]) { openTraining(k); return; }
    // ศาลาน้ำชา: เว้นวรรค/ปุ่มขวาที่จุดนั่งสลับนั่ง-ลุกได้เลย ไม่ต้องไล่กดปุ่มในแผงขวา (ข้อ A 24 ก.ย. 2569)
    if (R.sleeping() || R.rising()) return;
    if (R.canSit && R.nearBed()) { R.setSleep(); panels(); return; }
    if (R.canSit) { R.setSit(!R.sitting()); panels(); return; }
    if (k === 'sawan' && !mgOpen) drawerMode = drawerMode === 'inspect' ? null : 'inspect';
    panels();           // เว้นวรรคในห้องเปิดข้อมูลล่าสุด; การส่งวิญญาณต้องกดเลือกชื่อ
  };
  R.onCollect = () => { panels(); refresh(); };
  if (k === 'tarang' || k === 'sawan') {
    // P4 ใบวินิจฉัยวิญญาณ — ปุ่มหลักเรียกฟังก์ชันเดิมทั้งหมด (release / inspectPrison / moveFromPrison / inspectGate / resolveGate)
    // พร้อมแอนิเมชันห้องเดิม · เปิดใบ = พักเกม (ปล่อยคืนตอนปิดใบ ผ่าน userPaused เหมือนกล่องอื่น)
    const sheet = dlg.querySelector('#st-diag'), hud = dlg.querySelector('.st-hud');
    const covered = () => dlg.querySelectorAll('#st-left,#st-actions,#st-alert,#st-npc,#st-right,.st-bottom-left,.st-controls');
    const after = ok => { if (ok) { sfx('stamp'); if (mine()) panels(); refresh(); } return ok; };
    diag = mountDiagnosis({
      g, roomK: k, box: sheet,
      portrait: m => artUrl(soulKey(m.sp || 7)) || DEDICATED_SPIRIT_ART.spirit7,
      escorting: id => !!R?.prisonEscorting(id),
      onOpen: () => { pauseForDlg(); hud?.classList.add('diag-open'); R.lock(true); covered().forEach(el => el.inert = true); },
      onClose: () => {
        hud?.classList.remove('diag-open'); covered().forEach(el => el.inert = false);
        if (mine()) { R.lock(false); panels(); }
        if (!userPaused && !g.bossWalk && !g.over) { g.paused = false; updatePlay(); }
      },
      onAct: (m, api) => {
        const id = m.id;
        switch (m.action.kind) {
          case 'release': return g.release(id) ? (after(true), { result: 'close', next: 'now' }) : null;
          case 'inspectPrison': return inspectPrison(id) ? { result: 'stay' } : null;
          case 'moveFromPrison':
            return R.prisonEscort(id, () => { after(g.moveFromPrison(id)); api.openNext(); }) ? (panels(), { result: 'close', next: 'manual' }) : null;
          case 'inspectGate':
            if (!g.inspectGate(id)) return null;
            R.gateEffect(id, 'scan'); sfx('gateScan'); panels(); refresh(); return { result: 'stay' };
          case 'resolveGate': {
            const entry = g.sentenceOf(id, 'gate'); if (!entry?.checked) return null;
            const kind = gateKarma(entry) > 0 ? 'reborn' : 'sky'; R.gateEffect(id, kind);
            if (!g.resolveGate(id)) return null;
            sfx(kind === 'sky' ? 'gateSky' : 'gateReborn'); panels(); refresh();
            const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
            return { result: 'close', next: reduced ? GATE_EFFECT_REDUCED_MS : GATE_EFFECT_MS[kind] };
          }
        }
        return null;
      },
    });
    onDlgClose(() => diag?.close(true));
  }
  let recoveryControls;
  if (emergency) {
    R.setSleep(true);
    recoveryControls = document.createElement('div');
    recoveryControls.innerHTML = `<button type="button" class="btn-gold" id="st-skip-recovery">${getLang() === 'en' ? 'Skip' : 'ข้ามฉาก'}</button>
      <button type="button" data-close>${getLang() === 'en' ? 'Exit' : 'ออก'}</button>`;
    recoveryControls.querySelector('#st-skip-recovery').onclick = () => { R.skipRecovery(); recoveryControls.remove(); };
    onDlgClose(R.skipRecovery);
  }
  let wasNear = R.inReach(), wasTrainingNear = R.inTrainingReach(), wasSitting = false, wasRising = false, wasSleeping = R.sleeping();
  const exit = roomExit(k, g.zone, room);
  // P5: ไม่มีปุ่ม "ออกไปแผนที่" แล้ว — เดินถึงวงทางออกบนพื้น (บันไดล่างของห้อง) = ออกเลย
  // latch: เข้าห้องแล้วยืนตรงทางออกอยู่ (ห้องส่วนใหญ่เกิดที่ทางออกเอง) ไม่เด้งออก ต้องเดินออกจากวงก่อน
  // ไม่ออกระหว่าง: มินิเกม/หอทะเบียน (R.isLocked) · ฝึก · หลับ · ต่อสู้
  R.exitSpot = { x: exit.x, y: exit.y, reach: exit.reach ?? ROOM_EXIT_REACH, label: tx('ออกไปแผนที่') };
  let exitLatched = true;
  let wasMirrorNear=false;
  R.onFrame = near => {
    if (practiceRequested && nearPractice() && beginPractice()) return;
    const leave = exitStep({ at: nearRoomExit(R.pos(), exit), latched: exitLatched,
      blocked: mgOpen || R.isLocked() || R.sleeping() || R.rising() || !!g.battle || !!trainingQuit || !!minigameQuit });
    exitLatched = leave.latched;
    if (leave.fire) { dlg.close(); return; }
    // นั่งอยู่ — บารมีขยับทุกเฟรมจริง (room.js เขียนตรงที่ g.hp โดยไม่ผ่าน onChange/refresh()
    // เพราะตั้งใจให้ฟื้นต่อได้แม้เกมพักอยู่กับกล่องโมดัล — ดู room.js setSit) อัปเดตเฉพาะตัวเลข
    // แบบเบา ๆ ไม่วาดทั้งแผงใหม่ทุกเฟรม แต่ต้องอัปเดต "ทั้งสองที่" พร้อมกัน:
    // ป้ายในหน้าต่างศาลา (#st-hp-chip) กับแถบหลักด้านหลัง (#res-hp-chip) — ไม่งั้นสองที่ไม่ตรงกัน
    // ระหว่างนั่ง (ข้อ C คุณเป้ 24 ก.ย. 2569 — ก่อนแก้ แถบหลักค้างค่าเก่าเพราะไม่มีอะไรเรียก refresh()
    // จนกว่าจะมี action อื่นที่ผ่าน g.onChange() บังเอิญเกิดขึ้น)
    if (R.sitting() || R.sleeping()) {
      const barHtml = bar(100 * g.hp / g.hpMax, 'hp'), num = Math.round(g.hp);
      const pct = Math.max(0, Math.min(100, 100 * g.hp / g.hpMax));
      const fill = dlg.querySelector('#st-hp-fill'); if (fill) fill.style.width = `${pct}%`;
      const val = dlg.querySelector('#st-hp-value'); if (val) val.textContent = `${num}/${g.hpMax}`;
      const hud = dlg.querySelector('#st-hud-hp'); if (hud) hud.style.setProperty('--hp', pct);
      const outer = document.querySelector('#res-hp-chip');
      if (outer) outer.innerHTML = `❤️ ${getLang()==='en'?'HP':'บารมี'} ${barHtml} <b>${num}</b>`;
    }
    // T5'/0: Nira runs in (drawn in the room, room.js) and says ONE line - shown as a bubble at the foot of the scene from the moment she arrives until everybody is up
    const beat = R.recoveryBeat?.();
    const speaking = !!g.pendingRecovery && (beat === 'say' || beat === 'wake');
    if (speaking && !dlg.querySelector('.nira-wakeup')) {
      const wake = document.createElement('div'); wake.className = 'nira-wakeup'; wake.setAttribute('role', 'status');
      wake.innerHTML = `<img src="${artUrl('crew-nira-profile') || artUrl('crew-nira')}" alt=""><p>${esc(NIRA_WAKE_LINE[getLang()] || NIRA_WAKE_LINE.th)}</p>`;
      const host = dlg.querySelector('.st-main') || dlg; host.append(wake);
      const cv = dlg.querySelector('canvas');       // the bubble sits right under the room picture (Nira is in it) - the CSS bottom edge is the fallback
      if (cv) { const hr = host.getBoundingClientRect(), cr = cv.getBoundingClientRect(); if (cr.bottom - hr.top > 0 && cr.bottom < hr.bottom - 60) { wake.style.top = `${Math.round(cr.bottom - hr.top + 10)}px`; wake.style.bottom = 'auto'; } }
    }
    if (!speaking) dlg.querySelector('.nira-wakeup')?.remove();
    if (recoveryControls?.isConnected && !beat && !R.departures().length) recoveryControls.remove();
    if (R.sleeping() !== wasSleeping) { wasSleeping = R.sleeping(); panels(); refresh(); }
    if (R.sitting() !== wasSitting || R.rising() !== wasRising) {
      wasSitting = R.sitting(); wasRising = R.rising(); panels();
    }
    if (k === 'tea') {   // FB2-13: HP/MP live under the profile (bottom-left), no bars inside the window
      const mpf = dlg.querySelector('#st-hud-mp'); if (mpf) mpf.style.width = `${Math.max(0, Math.min(100, 100 * g.mp / (g.mpMax || 1)))}%`;
    }
    if(k === 'krajok') { const nearStand=nearMirror(R.pos()); if(nearStand!==wasMirrorNear){wasMirrorNear=nearStand;panels();} }
    const trainingNear = R.inTrainingReach();
    if (near === wasNear && trainingNear === wasTrainingNear) return;     // แตะ DOM เฉพาะตอนสถานะเปลี่ยนจริง
    wasNear = near; wasTrainingNear = trainingNear; panels();
  };
  if (k === 'krajok') {
    mirrorCharge = mountMirrorCharge(dlg.querySelector('.st-room'), {
      anchor:(...p) => R.anchor(...p), alive:mine, paused:() => g.paused,
      onState:() => { if(mine())panels(); },
      canAdjust:()=>nearMirror(R.pos()),
      canPlace:item => g.canChargeTowerTreasure(item?.id),
      canCharge:item => g.canChargeTowerTreasure(item?.id),
      onCharge:(angle,aspect,item) => {
        const ok = g.chargeTowerTreasure(item?.id, angle, aspect);
        if (ok) { sfx('item'); panels(); refresh(); }
        return ok;
      },
    });
    R.mirrorPlaced=()=>!!mirrorCharge?.placed();
    R.mirrorState=()=>({placed:!!mirrorCharge?.placed(), item:mirrorCharge?.placedItem(), angle:mirrorCharge?.angle() || 0, adjusting:!!mirrorCharge?.panelOpen()});
    onDlgClose(() => mirrorCharge.destroy());
  }
  R.start();
  window.__room = R;            // ไว้ส่องตอนดีบักในเบราว์เซอร์ เหมือน window.G
  const noSleepExit = e => { if (R.sleeping() && !R.recoveryBeat()) e.preventDefault(); };
  dlg.addEventListener('cancel', noSleepExit);
  const controls = dlg.querySelectorAll('.st-controls button, .st-hud-item');
  for (const b of controls) { const action = b.onclick; b.onclick = e => { if (!R.sleeping()) action?.(e); }; }
  if (recoveryControls) dlg.querySelector('.st-controls').prepend(recoveryControls);
  panels();
  // ปิดหน้าต่างศาลาแล้วแถบหลักต้องเห็นค่าล่าสุดแน่ ๆ ไม่ว่าจะนั่งพักหรือทำอะไรในนี้มา (ข้อ C)
  // refresh() วาดใหม่จาก g ปัจจุบันเฉย ๆ ไม่แตะ dlg เลย เรียกตอนปิดกี่ครั้ง/กล่องไหนก็ปลอดภัย
  const cleanRoom = () => {
    if (mine()) return;
    dlg.removeEventListener('close', cleanRoom);
    dlg.removeEventListener('cancel', noSleepExit);
    refresh();
  };
  dlg.addEventListener('close', cleanRoom);

  // แผงข้อมูลอัปเดตตามวาระที่เดินอยู่ (ทัณฑ์คืบหน้า · ไฟไหม้ · คิว)
  const tm = setInterval(() => {
    if (!mine()) { trainingQuit?.(); minigameQuit?.(); clearInterval(tm); return; }
    const st = stationHere();
    if (!st) { dlg.close(); return; }
    R.st = st;
    panels();
  }, 900);
  // ไม่ผูกการเก็บกวาดไว้กับ event close — ทั้งลูปเฟรมและตัวจับเวลาเช็ค mine() เองอยู่แล้ว
  // (close ยิงแบบ async · ใบที่ปิดไปตอน openDlg จะมาถึงหลังกล่องใหม่เปิด แล้วเก็บของใหม่ทิ้ง)
}

function buildLockHint(k){return k==='canteen'&&g.buildLocked(k)?t('unlock.canteenBoss'):buildLockLabel(g,k);}
function openBuild(def) {
  const worker = g.constructionBuilder(def);
  const zoneBlock = g.zone === 'west' && g.zoneEventStatus('westHypnotized') !== 'cleared' ? t('build.westBlocked')
                  : !g.zoneCaptivesFree() ? t('build.captivesBlocked') : '';
  const locked = g.buildLocked(def.k), recommended = g.recommendedBuild() === def.k;
  const afford = g.coin >= def.cost && !zoneBlock && !locked;
  const builderHint = worker ? txf('{name}จะเดินมาสร้างให้',{name:staffName(worker.name)}) : tx('เข้าคิวสร้างเมื่อมีช่างว่าง');
  modal(`<h2>${def.glyph} ${esc(tx(def.name))}</h2>
    <p style="font-size:var(--text-sm);line-height:var(--leading-body)">${esc(stationCopy(def.desc))}</p>
    <div class="hint">${def.tags.length ? tx('ตรงกรรม') + ': ' + def.tags.map(t => tx(SINS[t].name)).join(' · ') : tx('ไม่ใช้ลงทัณฑ์')}
      · ${tx('แรง')} ${def.pow} · ${esc(builderHint)}</div>
    ${zoneBlock ? `<div class="hint" style="color:var(--gold)">${esc(zoneBlock)}</div>` : ''}
    ${locked ? `<div class="hint build-lock" style="color:var(--gold)">🔒 ${esc(buildLockHint(def.k))} — ${esc(t('unlock.why.' + def.k))}</div>`
      : recommended ? `<div class="hint build-recommend" style="color:var(--gold)">★ ${esc(t('unlock.recommend'))} — ${esc(t('unlock.why.' + def.k))}</div>` : ''}
    <div class="row"><button data-close>${tx('ยังไม่สร้าง')}</button>
      <button class="gold" id="bd" ${afford ? '' : 'disabled'}>${locked ? esc(buildLockHint(def.k)) : esc(txf('สร้าง {cost} เบี้ยกรรม',{cost:def.cost}))}</button></div>`,
    d => { const b = d.querySelector('#bd'); if (b) b.onclick = () => { g.build(def.k); dlg.close(); refresh(); }; });
}

/** หน้าต่างเลื่อนขั้น — บอกเป็นรายการว่าได้ความสามารถอะไรเพิ่ม (ข้อ 1 ของเจ้าของ 11 ก.ย. 2569)
 *  รายการมาจาก LEVELS[].gains ซึ่งต้องตรงกับที่ checkLevel() ใน game.js ทำจริง
 *  โซนที่เพิ่งเปิดอ่านจาก ZONES ตอนนี้เลย ไม่ hardcode — เพิ่มโซนใหม่แล้วบรรทัดนี้ตามเอง
 *  (g.level ถูกบวกไปแล้วตอนเรียกถึงตรงนี้ ขั้นก่อนหน้าจึงเป็น g.level - 2) */
function openLevelUp(lv) {
  const en = getLang()==='en';
  pauseForDlg();
  sfx('levelup');
  const prev = LEVELS[g.level - 2];
  const zonesNew = g.pendingZoneOpen || [];
  g.pendingZoneOpen = null;                 // บอกในกล่องนี้แล้ว ไม่ต้องเด้งซ้ำอีกกล่อง
  // Construction unlocks are announced by their own notices.
  const unlockRows = [];
  const nextBuild = STATIONS.find(x => x.k === g.recommendedBuild());
  if (nextBuild) unlockRows.push({ g: '★', t: t('unlock.next', { name: tx(nextBuild.name) }), d: t('unlock.why.' + nextBuild.k) });
  const rows = [
    ...(lv.gains || []),
    ...unlockRows,
    ...zonesNew.map(z => en ? {g:'🗺️',t:`Unlocked · ${tx(z.name)}`,
      d:`${zoneSubtitle(z) ? zoneSubtitle(z)+' · ' : ''}Cross the border on foot on your first visit. After that, use the boat at the pier. Your other branches will be waiting just as you left them.`} : ({ g: '🗺️', t: `เปิด${z.name}ให้ท่านคุม`,
                            d: `${z.sub ? `${z.sub} · ` : ''}ครั้งแรกเดินออกชายแดนไปเอง จากนั้นนั่งเรือลุงแจวที่ท่าเรือไปกลับได้ ` +
                               'สาขาที่ทิ้งไว้ถูกเก็บไว้ให้ ย้ายกลับมาเมื่อไหร่ก็ยังอยู่' })),
  ];
  const face = artUrl('hero-yama-profile') || artUrl('hero-yama');
  modal(`<h2>🎖️ ${en?'Promotion':'เลื่อนขั้น'}</h2>
    <div class="lvup">
      <img src="${face}" alt="" onerror="this.onerror=function(){this.remove()};this.src='${artUrl('hero-yama')}'">
      <div class="rank">
        ${prev ? `<div class="from">${en?'From':'จาก'} ${esc(tx(prev.name))}</div>` : ''}
        <div class="to">${esc(tx(lv.name))}</div>
      </div>
    </div>
    <p style="font-size:var(--text-sm);line-height:var(--leading-body);margin:0 0 var(--space-3)">
      ${en?'“I’ve counted every case you judged correctly.” Lord Yama hands you a gift without another word.':'"สำนวนที่เจ้าตัดสินถูก ข้านับอยู่ทุกเรื่อง" — พญายมยื่นของให้โดยไม่อธิบาย'}</p>
    <div style="font-size:var(--text-xs);color:var(--muted-foreground);margin-bottom:6px">${en?'Rewards':'ท่านได้เพิ่ม'}</div>
    ${rows.length
      ? rows.map(r => `<div class="gain"><span class="g">${esc(r.g)}</span>
          <span class="n"><b>${esc(tx(r.t))}</b><span>${esc(tx(r.d))}</span></span></div>`).join('')
      : en?'<div class="hint">Your title has changed. There are no extra rewards at this rank.</div>':'<div class="hint">ขั้นนี้ยังไม่มีของแถม — แต่ชื่อขั้นของท่านเปลี่ยนแล้ว</div>'}
    <div class="row"><button class="gold" data-close>${en?'Accept':'รับไว้'}</button></div>`);
}

/** Reuses the intro's page layout for both battle interludes and victory scenes. */
function renderStoryComic(root, story, onDone, intermission = null, card = null) {
  // FB8-T2 (EV3/EV6): a comic in which anyone speaks is played as the big talk scene. `card` = one painting of such a scene, drawn here (nav from the scene).
  if (!card && typeof playStoryTalk === 'function' && playStoryTalk(root, story, onDone, intermission)) return;
  if (!card && typeof storyMusic === 'function') storyMusic(root, story);
  let page = 0, done = false;
  // ภาพแทนคัตซีน 16:9 ที่ยังไม่มีไฟล์จริง (p.fallback = glyph) — สีเท่า token --muted/--gold · มีแค่ glyph ไม่มีตัวอักษร
  const placeholder = glyph => ('data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1375 768"><rect width="1375" height="768" fill="#1d1016"/><rect x="40" y="40" width="1295" height="688" rx="28" fill="none" stroke="#d4a355" stroke-width="6" stroke-dasharray="22 14"/><text x="687" y="470" font-size="300" text-anchor="middle">${glyph}</text></svg>`)).replace(/'/g, '%27');
  const stopVideo = () => root.querySelector('video')?.pause?.();
  // Battle interludes use a plain <div> overlay inside the battle <dialog>: 'close' never fires on the overlay, so also watch the host dialog.
  const hosts = new Set([root, root.closest?.('dialog')].filter(Boolean));
  const finish = () => { if (!done) { done = true; stopVideo(); hosts.forEach(h => h.removeEventListener?.('close', stopVideo)); onDone(); } };
  hosts.forEach(h => h.addEventListener?.('close', stopVideo, { once:true }));
  const paint = () => {
    stopVideo();
    const p = story.pages[page];
    const en = typeof getLang === 'function' && getLang() === 'en';
    const playVideo = p.video;
    const media = playVideo
      ? `<video src="${esc(p.video)}" poster="${esc(p.poster || p.image)}" autoplay muted playsinline controls preload="auto" aria-label="${esc(p.title)}"></video>`
      : `<img src="${revisedImageUrl(p.image)}" alt="${esc(p.title)}"${p.imageFallback ? ` onerror="this.onerror=${p.fallback ? `function(){this.onerror=null;this.src='${placeholder(p.fallback)}'}` : 'null'};this.src='${p.imageFallback}'"` : p.fallback ? ` onerror="this.onerror=null;this.src='${placeholder(p.fallback)}'"` : ''}>`;   // p.imageFallback: the first picture may not be drawn yet (FB3 cut-zN-guard-freed) -> the older one, then the placeholder
    const at = card ? card.at : page + 1, total = card ? card.total : story.pages.length;
    root.innerHTML = `<div class="intro-comic${p.full ? ' is-full' : ''}" role="region" aria-label="${esc(story.title)} ${en ? 'page' : 'หน้า'} ${at} ${en ? 'of' : 'จาก'} ${total}">
      <div class="intro-comic-frame">${media}
        <div class="intro-comic-head"><span>${esc(p.badge || story.title)}</span><span>${at} / ${total}</span></div>
      </div><div class="intro-comic-caption"><h2>${esc(p.title)}</h2><p style="white-space:pre-line">${p.speakerPortrait ? `<img src="${esc(revisedImageUrl(p.speakerPortrait))}" alt="" style="float:right;width:min(24%,144px);margin:0 0 8px 12px">` : ''}${esc(p.line)}</p></div>
      <div class="intro-comic-controls"><button data-story-skip>${en ? 'Skip scene' : 'ข้ามฉาก'}</button>
        <button data-story-back ${(card ? card.canBack : page) ? '' : 'disabled'}>← ${en ? 'Back' : 'ย้อนกลับ'}</button>
        <button class="gold" data-story-next>${(card ? card.last : page + 1 === story.pages.length) ? (en ? 'Continue' : 'ดำเนินเรื่องต่อ') : (en ? 'Next page →' : 'หน้าถัดไป →')}</button></div></div>`;
    prepareComicImages(root);
    if (playVideo) {
      const video = root.querySelector('video');
      const frame = root.querySelector('.intro-comic-frame');
      if (frame.style) frame.style.aspectRatio = String(p.videoAspect || 16/9);
      video.onerror = () => {
        video.outerHTML = `<img src="${esc(p.image)}" alt="${esc(p.title)}">`;
        prepareComicImages(root);
      };
    }
    root.querySelector('[data-story-skip]').onclick = finish;
    root.querySelector('[data-story-back]').onclick = () => { if (page) { page--; paint(); } };
    root.querySelector('[data-story-next]').onclick = () => {
      if (++page === story.pages.length) return finish();
      if (page === intermission?.after) {
        const { play } = intermission;
        intermission = null;   // going back to page 3 must not deal damage again
        return play(paint);
      }
      paint();
    };
    if (card) {
      root.querySelector('[data-story-skip]').onclick = () => { stopVideo(); card.onSkip(); };
      root.querySelector('[data-story-back]').onclick = () => { stopVideo(); card.onBack(); };
      root.querySelector('[data-story-next]').onclick = () => { stopVideo(); card.onNext(); };
    }
  };
  paint();
}

// ---------- หน้าต่างรางวัลหลังชนะปีศาจ/บอส (ชุด 28B) ----------
// game.js ตั้ง g.pendingReward ตอน endBattle (ค่าจากส่วนต่างจริง ไม่ใช่เดา) → g.onChange เด้งกล่องนี้
// หลังเรื่องราวจบแล้วเสมอ (คิวเรื่องราวมาก่อน) จากนั้นหน้าต่างอธิบายของใหม่/เลื่อนขั้นค่อยตามมา
// ปิดกล่อง (ปุ่มรับรางวัล / ปุ่ม × มุมขวาบนที่ MutationObserver วางให้ทุกกล่อง / Esc) = เคลียร์ g.pendingReward แล้วปล่อยคิวถัดไป · ฟังก์ชันที่ค้างรอไว้ (rewardAfter) ทำงานหลังกล่องนี้
const ABILITY_FX = Object.fromEntries(Object.entries(ABILITY_REWARDS).map(([k, d]) => [k, d.image]));
let rewardAfter = null, rewardOpen = false;
// FB6 BA7 (owner 23 Dec, f3 / f4): behind the windows after a border or gate fight stands the place Yama is really in - the live border map of this zone,
// drawn by the same code as the walk (so both map modes, all zones, Yama at his spot), held still. It goes when the walk itself is back or nothing is open.
let battlePlace = null;
// During startup the saved road waits behind the normal story / notice / reward queue.
let resumeRoad = null;
const onBorderRoad = () => !resumeRoad && g.zoneTravel.active?.onRoad === true && !g.pendingRecovery && !!dungeonStatus(g);
let roadWatch = null;
const offRoad = () => {
  resumeRoad = null;
  if (g.zoneTravel.active) delete g.zoneTravel.active.onRoad;
  clearInterval(roadWatch); roadWatch = null;
};
const roadBusy = () => dlg.open || !heroProfile.hidden || g.battle || g.pendingReward || rewardOpen || storyPlaying || g.storyQueue.length || g.notices.length || g.pendingLevel || g.pendingZone || g.sceneLoading;
/** The road is left the moment its window closes on nothing (Esc, X), after a defeat, or once the town has stood bare for a second (a window opened from the road was closed instead of going back). */
function standOnRoad() {
  resumeRoad = null;
  g.zoneTravel.active.onRoad = true;
  let quiet = 0;
  clearInterval(roadWatch);
  roadWatch = setInterval(() => {
    quiet = roadBusy() ? 0 : quiet + 1;
    if (g.over || g.pendingRecovery || !dungeonStatus(g) || quiet > 3) offRoad();
  }, 300);
}
function keepRoadBehind() { if (onBorderRoad() && !battlePlace && globalThis.document?.body) void showBattlePlace(); }
function hideBattlePlace() {
  if (!battlePlace) return;
  clearInterval(battlePlace.timer); battlePlace.walk?.destroy(); battlePlace.el.remove(); battlePlace = null;
}
async function showBattlePlace({ gate = false } = {}) {
  hideBattlePlace();
  if (!globalThis.document?.body) return;
  const zone = g.zone, el = document.createElement('div');
  // FB6-T3: on a border road the place is the road itself (the road's own view, held still: no walking, no encounters)
  const onRoad = !gate && !!dungeonStatus(g);   // FB7 GU3: `gate` = he stands in the gate court even though a road is still under way
  el.className = onRoad ? 'battle-place on-road' : 'battle-place'; el.setAttribute('aria-hidden', 'true'); el.inert = true;
  el.innerHTML = onRoad ? '' : '<div class="frw-fullscreen"><div class="frw-map"><canvas width="1376" height="768"></canvas></div></div>';
  document.body.append(el);
  const mine = battlePlace = { el, walk:null, timer:0, quiet:0 };
  mine.timer = setInterval(() => {
    const busy = dlg.open || g.battle || g.pendingReward || rewardOpen || storyPlaying || g.storyQueue.length || g.notices.length || g.pendingLevel || g.pendingZone;
    mine.quiet = busy ? 0 : mine.quiet + 1;
    if (g.zone !== zone || g.over || mine.quiet > 3) hideBattlePlace();
  }, 300);
  if (onRoad) {
    const chased = g.dungeonChaseCooldown;   // the next real view of the road still gets this grace period
    mine.walk = { destroy:mountDungeonView(el, g, { isPaused:() => true }) };
    g.dungeonChaseCooldown = chased;
    return;
  }
  const bg = themeBackground(zone, 'frontier'), load = frontierSceneLoad(zone, bg);
  if (load) await load(() => {});
  if (battlePlace !== mine) return;
  const unused = () => document.createElement('button');
  // FB13-EV2: while an invasion waits, the held court is the invasion's own - its army stands there and Yama keeps the spot he is on
  mine.walk = makeFrontierWalk(el.querySelector('canvas'), g, { bg, kinds:g.zoneDef().mobs || [], wave:(g.frontierOf().clears || 0) + 1, alive:() => battlePlace === mine,
    invasionKey:g.breachMarch?.()?.key || g.breachPending?.()?.key, fab:unused(), nira:unused(), challenge:unused(), guide:unused(), isPaused:() => true, still:true, exits:{} });
  await mine.walk.start();
}
function afterReward(fn) { if (g.pendingReward || rewardOpen) rewardAfter = fn; else fn(); }
function openBattleReward() {
  const r = g.pendingReward;
  if (!r || rewardOpen || dlg.open) return;
  rewardOpen = true; sfx('star');
  let title=r.title, who=r.who, description=r.description;
  if (r.guideZone && getLang()==='en') {
    const zone = r.guideZone;
    const outfit = zone==='th'?'eastern robes':zone==='asia'?'western robes':'an outfit for the new realm';
    title = zone==='th'?'A gift from your brother':zone==='asia'?'A gift from the general':'Supplies for the next realm';
    who = `${txName(ZONES.find(z=>z.k===zone)?.bossName)} gives Yama ${outfit} for the journey.`;
    description = `Received ${r.coin} karma coins and ${outfit}.`;
  }
  const model = rewardView(r), totals = [], rows = [];
  const profile = r.victoryProfile;
  // FB6 BA7: a border / gate reward carried the old painting of the gate - the live place takes its spot
  const roadPosition = r.background && roadBattlePosition(r.background);
  const atGate = (typeof onBorderRoad === 'function' && onBorderRoad() || !!r.background && r.background === themeBackground(g.zone, 'frontier')) && !!globalThis.document?.body;
  if (atGate) void showBattlePlace();
  if (model.coin > 0) totals.push(`<div class="reward-row"><img src="img/ui/icon-coin.webp?v=dr1b1-icons" alt=""><span><b>${esc(t('reward.coin'))}</b></span><span class="amt" aria-hidden="true" data-reward-coin>+${model.coin}</span></div>`);
  if (model.exp > 0) totals.push(`<div class="reward-row"><span class="badge">EXP</span><span><b>${esc(t('reward.exp'))}</b></span><span class="amt" aria-hidden="true" data-reward-exp>+${model.exp}</span></div>`);
  for (const it of model.items) if (ITEMS[it.k]) rows.push(`<div class="reward-row">${itemImg(it.k)}<span><b>${esc(itemName(it.k))}</b></span><span class="amt">×${it.n}</span></div>`);
  for (const id of model.weapons) rows.push(`<div class="reward-row power">${weaponImg(id)}<span><b>${esc(t(`weapon.${id}.name`))}</b><small>${esc(t('weapon.reward.hint'))}</small></span></div>`);
  // FB13-CS1b (owner 27 Dec, e11 / e23): a power learnt in this fight is told here, with a small icon - what it does and how to use it
  const learnt = r.newPower ? ABILITY_REWARDS[r.newPower] : null, words = learnt && (getLang() === 'en' && learnt.en || learnt);
  const newPower = learnt ? `<section class="reward-newpower" data-reward-newpower><img src="${esc(learnt.icon || learnt.image)}" alt=""><div><h3>${esc(t('reward.newPower', { name:t('power.' + r.newPower) }))}</h3><p><b>${esc(t('reward.newPower.what'))}</b> ${esc(tx(words.text || learnt.text))}</p><p><b>${esc(t('reward.newPower.how'))}</b> ${esc(tx(words.howTo || learnt.howTo))}</p></div></section>` : '';
  for (const k of model.abilities) if (k !== r.newPower) rows.push(`<div class="reward-row power">${ABILITY_FX[k] ? `<img src="${ABILITY_FX[k]}" alt="">` : '<span class="badge">+</span>'}<span><b>${esc(tx(COMBAT_SKILLS[k]?.name) || t('power.' + k))}</b><small>${esc(t('reward.power'))}</small></span></div>`);
  if (!r.guideZone && !rows.length && !newPower) rows.push(`<div class="reward-none">${esc(t('reward.noDrop'))}</div>`);
  modal(`${r.background && !atGate ? `<img class="reward-world-image" src="${esc(r.background)}"${roadPosition ? ` style="object-position:${roadPosition}"` : ''} alt="${esc(t('reward.background'))}">` : ''}<section class="reward-world-panel">
    <header class="reward-heading"><img class="reward-glow" src="img/ui/result-glow-v1.webp?v=dr1b1-icons" alt="" aria-hidden="true" onerror="this.remove()"><div class="reward-title"><img class="reward-banner" src="img/ui/result-banner-v1.webp?v=dr1b1-icons" alt="" aria-hidden="true" onerror="this.remove()"><h2>${esc(tx(title) || t('reward.title'))}</h2></div>
    ${profile ? `<img class="reward-victory-profile" src="${esc(profile.art)}" alt="${esc(txName(who || ''))}"><p class="reward-description">${esc(getLang() === 'en' ? profile.en : profile.th)}</p>` : `<p class="reward-who">${esc(txName(who || ''))}</p>`}${description ? `<p class="reward-description">${esc(tx(description))}</p>` : ''}</header>
    <div class="reward-content">${newPower}<section class="reward-totals"><h3>${esc(t('reward.summary'))}</h3><div class="reward-list">${totals.join('') || `<p class="reward-none">${esc(t('reward.noGain'))}</p>`}</div></section>
      <section class="reward-loot"><h3>${esc(t('reward.loot'))}</h3><div class="reward-list">${rows.join('')}</div></section></div>
    <p class="b3-sr-only" role="status" aria-live="polite" aria-atomic="true" data-reward-live></p>
    <footer class="reward-actions"><button type="button" class="gold" data-reward-next>${esc(t('reward.showTotals'))}</button></footer></section>`, null, atGate ? 'battle-reward reward-world reward-place' : r.background ? 'battle-reward reward-world' : 'battle-reward');
  const gen = dlgGen, button = dlg.querySelector('[data-reward-next]');
  const counter = startRewardCount({ ...model, reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
    isCurrent:() => dlg.open && gen === dlgGen && g.pendingReward === r,
    onUpdate:values => { for (const key of ['coin','exp']) { const el = dlg.querySelector(`[data-reward-${key}]`); if (el) el.textContent = '+' + values[key]; } },
    onDone:values => { button.textContent = t('reward.continue'); dlg.querySelector('[data-reward-live]').textContent = t('reward.totalsAnnounce', values); }
  });
  button.onclick = () => { if (!counter.skip()) dlg.close(); };
  // Ignore the asynchronous close event of the preceding battle while this generation is open.
  const closed = () => {
    if (dlg.open && gen === dlgGen) return;
    counter.cancel(); dlg.removeEventListener('close', closed); rewardOpen = false;
    if (typeof dropWaitingVoice === 'function') dropWaitingVoice();   // FB6 BA1: the reward page is closed - a victory line still waiting is dropped
    // A replacement receipt owns its own acknowledgement and must not be cleared by this close.
    if (g.pendingReward !== r) { g.onChange(); return; }
    if (r.encounter) { if (!g.acknowledgeFinalReward()) { g.onChange(); return; } }
    else {
      if (r.guideZone) acknowledgeBossGuideGrant(g,r.guideZone);
      if (r.newPower) g.seePowerNotice(r.newPower);
      g.pendingReward = null;
      if (r.guideZone || r.newPower || g.zoneTravel?.active?.onRoad) g.save();
    }
    const next = rewardAfter; rewardAfter = null;
    g.onChange();
    if (next) { if (dlg.open) onDlgClose(next); else next(); }
  };
  dlg.addEventListener('close', closed);
}

function openBossJustice() {
  const c=bossJusticeCase(g);if(!c||!['dais','trial','sentenceScene'].includes(c.phase))return;
  const persist=()=>{g.save();};
  if(c.phase==='sentenceScene') {
    modal(`<div class="intro-comic"><div class="intro-comic-frame"><img src="img/boss-justice/final-sentence-v1.webp" alt="${(getLang()==='en'?'The keeper escorts the Zone 4 boss to punishment':'ผู้คุมพาบอสโซน 4 ไปรับโทษ')}"></div><div class="intro-comic-caption"><h2>${(getLang()==='en'?'Final verdict':'คำตัดสินสุดท้าย')}</h2><p>${(getLang()==='en'?'The keeper takes the warrant and escorts the Zone 4 boss to serve Little Yama’s sentence. Nira has recorded the verdict.':'ผู้คุมรับหมายและพาบอสโซน 4 ไปรับโทษตามคำตัดสินของยมบาทน้อย นิราบันทึกคดีเรียบร้อยแล้ว')}</p></div><button class="gold" id="justice-end">${(getLang()==='en'?'Continue':'ดำเนินเรื่องต่อ')}</button></div>`,d=>{
      d.querySelector('#justice-end').onclick=()=>{if(releaseBoss(g)){persist();d.close();setTimeout(()=>g.onChange(),0);}};
    },'intro-comic-dialog');return;
  }
  if(c.final||c.arena){   // Z1-EVENTS: Zone 1's border boss is tried on the same trial page as the final boss (answer locked by the mirror) - not the small form (owner e5 / e6)
    pauseForDlg();bgm('bgm-trial');openDlg('hudwrap town-interior');   // the border / final boss is being judged here: the court's song, the zone's again when the court closes
    onDlgClose(() => sceneMusic());
    warmYamaVoice('trial', getLang());   // VO8: the mirror card of this court speaks
    mountFinalBossCourt(dlg,g,{
      assets:{background:artUrl('BG-Turn-Base','webp'),hero:heroFace(),portrait:artUrl('hero-yama-profile')||heroFace(),foe:storyFoeArt(c.art),
        station:stBg,crew:k=>artUrl(`crew-${k}-profile`)||artUrl(`crew-${k}`)},
      onPaint:()=>{
        mountYamaTrialIdle(dlg.querySelector('.fig.you img'),g.outfit||g.zone);
        bindCommandPress(dlg.querySelector('.trial-comment8'));trialCameraAttach();
        requestAnimationFrame(()=>{
          const stage=dlg.querySelector('.hud-body>.hud-stage'),menu=stage?.querySelector('.comment8-menu'),pane=menu?.querySelector('.court-options.is-open');
          if(!stage?.isConnected||!pane)return;
          const command=menu.querySelector(`[data-court-panel="${pane.dataset.courtOptions}"]`);
          pane.style.left=`${Math.max(0,Math.min(menu.offsetWidth-12+command.offsetLeft,stage.clientWidth-menu.offsetLeft-pane.offsetWidth-8))}px`;
          pane.style.top=`${command.offsetTop}px`;
          pane.style.maxHeight=`${Math.max(90,stage.clientHeight-menu.offsetTop-command.offsetTop-18)}px`;
        });
      },
      onPause:()=>openPause(true),
      onMirror:()=>{powerSound('mirror');playActionCutscene('mirror');},
      onSentence:()=>{sfx('stamp');dlg.close();setTimeout(()=>g.onChange(),0);},
      lead:act=>{const gen=dlgGen;afterThumbUp(dlg,dlg.querySelector('.fig.you img'),()=>{if(gen===dlgGen)act();});},   // C1226-FIX: the thumb up first
    });
    return;
  }
  const paint=()=>{
    const dests=bossJusticeStations(g),crew=bossJusticeCrew(g),a=bossJusticeAnswer(g),p=c.pick;
    const image=c.final?'img/boss-justice/final-bound-v1.webp':artUrl('BG-Turn-Base','webp');
    const selected=(value,current)=>value===current?'selected':'';
    const valid=p.station&&p.crew&&Number.isInteger(p.intensity)&&c.asked&&(!c.final||c.mirror&&p.station===a.station&&p.crew===a.crew&&p.intensity===5);
    const en=getLang()==='en', name=esc(txName(c.name));
    const choices=c.phase==='dais'?`<p>${en?`Nira: We have brought ${name} before the court. Please question the accused and choose a sentence.`:`นิรา: จับกุม ${name} มาถึงแท่นตัดสินแล้ว ขอให้ท่านสอบสวนและเลือกบทลงโทษ`}</p><button id="justice-enter" class="gold">${en?'Begin questioning':'เริ่มสอบสวน'}</button>`:`<div class="row"><button id="justice-ask">${en?(c.asked?'Ask more':'Question the accused'):c.asked?'ถามเพิ่มเติม':'สอบสวนข้อกล่าวหา'}</button><button id="justice-mirror" ${c.asked?'':'disabled'}>${en?'Use Magic Mirror':'ใช้กระจกวิเศษ'}${c.final?(en?' · Required':' · จำเป็น'):''}</button></div>
      ${c.asked?`<p>${en?'Nira reads the charges. The boss admits to abusing their power, tormenting souls and blocking the frontier road.':'นิราอ่านสำนวน: ใช้อำนาจข่มเหงวิญญาณ ปิดกั้นเส้นทางชายแดน และก่อความเดือดร้อน บอสยอมรับต่อหน้าศาลแล้ว'}</p>`:en?'<p>Question the accused before issuing a warrant.</p>':'<p>สอบสวนก่อนออกหมายลงทัณฑ์</p>'}
      ${c.mirror?`<p class="hint" data-justice-answer>${en?'Magic Mirror':'กระจกวิเศษเฉลย'}: ${esc(tx(dests.find(s=>s.def.k===a.station)?.def.name||''))} · ${en?'Keeper':'ผู้คุม'} ${esc(txName(crew.find(v=>v.k===a.crew)?.name||''))} · ${tx('ความแรงสูงสุด')} ${tx(INTENSITY[5])}</p>`:''}
      <div class="row"><label>${en?'Station':'สถานที่ลงทัณฑ์'} <select data-justice-pick="station"><option value="">${en?'Select a station':'เลือกสถานที่'}</option>${dests.map(s=>`<option value="${s.def.k}" ${selected(s.def.k,p.station)}>${esc(tx(s.def.name))}</option>`).join('')}</select></label>
      <label>${en?'Keeper':'ผู้คุม'} <select data-justice-pick="crew"><option value="">${en?'Select a keeper':'เลือกผู้คุม'}</option>${crew.map(v=>`<option value="${v.k}" ${selected(v.k,p.crew)}>${esc(txName(v.name))}</option>`).join('')}</select></label>
      <label>${en?'Intensity':'ความแรง'} <select data-justice-pick="intensity"><option value="">${en?'Select intensity':'เลือกความแรง'}</option>${[1,2,3,4,5].map(n=>`<option value="${n}" ${selected(n,p.intensity)}>${tx(INTENSITY[n])}</option>`).join('')}</select></label></div>
      ${c.final?en?'<p>Use the Magic Mirror for the final case. Choose the station and keeper it reveals, then set intensity to maximum.</p>':'<p>คดีสุดท้ายต้องใช้กระจกวิเศษ แล้วเลือกสถานที่ ผู้คุม และความแรงสูงสุดตามที่กระจกเฉลย</p>':''}
      <button id="justice-sentence" class="gold" ${valid?'':'disabled'}>${en?'Issue warrant and send the keeper':'ออกหมาย · ให้ผู้คุมพาไปลงทัณฑ์'}</button>`;
    dlg.innerHTML=`<div class="boss-justice-court" data-justice-phase="${c.phase}"><h2>${en?'Judgment dais':'แท่นตัดสิน'} · ${name}</h2><div style="position:relative;min-height:240px;background:linear-gradient(transparent,#160d13),url('${image}') center/cover;border:1px solid #a78143;border-radius:12px;display:flex;align-items:flex-end;justify-content:center;gap:65px;padding:24px">${c.final?'':`<img style="height:140px" src="${artUrl('hero-yama')}" alt="${en?'Little Yama':'ยมบาทน้อย'}"><div style="position:relative"><img style="height:140px" src="${artUrl(boundFrontierKey(c) || c.art)}" alt="${name} ${boundFrontierKey(c)?esc(t('court.awaiting')):en?'Bound':'ถูกจับมัด'}"></div><img style="height:140px" src="${artUrl('crew-nira')}" alt="${en?'Nira':'นิรา'}">`}</div>${choices}</div>`;
    dlg.querySelector('#justice-enter')?.addEventListener('click',()=>{c.phase='trial';persist();paint();});
    dlg.querySelector('#justice-ask')?.addEventListener('click',()=>{interrogateBoss(g);persist();paint();});
    dlg.querySelector('#justice-mirror')?.addEventListener('click',()=>{mirrorBoss(g);persist();paint();});
    dlg.querySelectorAll('[data-justice-pick]').forEach(el=>el.onchange=()=>{c.pick[el.dataset.justicePick]=el.dataset.justicePick==='intensity'?Number(el.value)||null:el.value||null;persist();paint();});
    dlg.querySelector('#justice-sentence')?.addEventListener('click',()=>{if(sentenceBoss(g,c.pick)){persist();dlg.close();setTimeout(()=>g.onChange(),0);}});
  };
  pauseForDlg();bgm('bgm-trial');openDlg('boss-justice-dialog');onDlgClose(() => sceneMusic());paint();
}
function showBossJusticeMapStatus() {
  const c=bossJusticeCase(g);let el=ov.querySelector('[data-justice-status]');
  if(!c||!['escort','punishment','return'].includes(c.phase)){el?.remove();return false;}
  if(!el){el=document.createElement('div');el.dataset.justiceStatus='';el.className='final-continue';el.style.cssText='position:absolute;bottom:100px;left:50%;transform:translateX(-50%);padding:12px 22px;background:#27171f;border:1px solid #bc9250;border-radius:12px;color:#ffe0a4;pointer-events:none';ov.appendChild(el);}
  el.textContent=getLang()==='en' ? (c.phase==='escort'?`The keeper is escorting ${txName(c.name)} to punishment.`:c.phase==='punishment'?`${txName(c.name)} is serving the sentence · Intensity: ${tx(INTENSITY[c.pick.intensity])}`:`The keeper is releasing ${txName(c.name)} at the frontier.`) : c.phase==='escort'?`ผู้คุมกำลังพา ${c.name} ไปลงทัณฑ์`:c.phase==='punishment'?`${c.name} กำลังรับทัณฑ์ · ความแรง ${INTENSITY[c.pick.intensity]}`:`ผู้คุมกำลังปล่อย ${c.name} กลับชายแดน`;
  return true;
}

// FB9-T4 (owner 24 Dec): whoever talks in a scene also stands in the picture behind it. Which picture that is, is read off the screen here;
// talk-stage.js keeps the one scene that is up, and it ends by itself when its window does (Skip, Esc, a new window, the overlay removed).
function phantomUnmasked() { return !!g?.storySeen?.['z4-reveal'] || g?.zoneEvents?.cyberhell?.cyberSala === 'cleared'; }
function syncStageChrome() {
  const body = globalThis.document?.body;
  if (!body?.classList) return;
  const stage = talkStage();
  body.classList.toggle('phantom-veiled', !phantomUnmasked() && sceneRule(stage?.sceneId).unmasks !== 'phantom404');
  body.classList.toggle('talk-staging', stage?.where === 'map');
}
function stageScene(host, lines, { sceneId = '', soulArt = '', partner = '' } = {}) {
  const dialog = host.closest?.('dialog'), gen = dlgGen;
  const where = host.classList?.contains('trial-talk') ? 'court'
    : host.classList?.contains('story-battle-overlay') && dlg.querySelector?.('.arena .cam-world') ? 'arena' : battlePlace ? 'road' : 'map';
  const soulId = soulArt ? g.queue?.find(s => trialSoulImage(s) === soulArt)?.id ?? null : null;
  const handle = openStage({ sceneId, lines, where, zone:g.zone, soulArt, partner, soulId,
    veiled:!phantomUnmasked() && sceneRule(sceneId).unmasks !== 'phantom404',
    alive:() => host.isConnected !== false && (!dialog || dialog.open && gen === dlgGen) });
  let picture = null;
  const api = {
    stage:handle.stage,
    speak(actor, reveal) { handle.speak(actor, reveal); picture?.speak(handle.stage.speaker); },
    // the court / the battle stage: the DOM picture gets the missing people (called again after the scene's own markup is rebuilt)
    mountPicture() {
      if (where !== 'court' && where !== 'arena') return;
      const behind = where === 'court' ? dlg.querySelector('.trial-hud .cam-stage-box') : dlg.querySelector('.arena .cam-world');
      picture = mountDomStage(host, behind, handle.stage, where, id => figureFor(id, { zone:g.zone, soulArt }));
      picture?.speak(handle.stage.speaker);
    },
  };
  syncStageChrome();
  return api;
}

// The one player of a talk scene (FB8-T2): stories, notices, the questions after a verdict and other conversations all end up here as `lines`
// (src/talk-script.js). Same modal lifecycle as a comic - map conversations expire or close on movement, these do not.
/** lines: [{ who, text, speaker:'hero'|'npc'|'none', hero, npc, title }] or { card } for a painting.
 *  opts: actions [{ label, act, gold, attr }] on the last line instead of "next" · extraHtml under the last line (rewards) · onEnd / onSkip ·
 *  card(line, nav) draws a painting · between(from, to, move, drop) may take the screen between two lines (battle interlude) · mode('talk'|'card'). */
function renderStoryTalk(root, lines, { actions = [], extraHtml = '', onEnd = () => root.close(), onSkip = null, card = null, between = null, mode = () => {}, scene = {} } = {}) {
  closeTalk();
  const stage = typeof stageScene === 'function' ? stageScene(root, lines, scene) : { speak() {}, mountPicture() {} };
  const en = getLang() === 'en';
  let index = 0, box = null, back = null, head = null;
  const drop = () => { box?.destroy(); box = null; };
  const forward = () => {
    if (index + 1 >= lines.length) return onEnd();
    const move = () => { index++; paint(); };
    if (between?.(lines[index], lines[index + 1], move, drop)) return;
    move();
  };
  const backward = () => { if (index) { index--; paint(); } };
  const skip = () => {
    if (onSkip) return onSkip();
    if (actions.length > 1) { index = lines.length - 1; paint(); return; }     // a question is never skipped: jump to it
    if (actions.length) return actions[0].act();
    onEnd();
  };
  const mount = () => {
    mode('talk');
    root.innerHTML = `<p class="story-talk-title" hidden></p><div class="story-talk-controls">
      <button type="button" data-story-skip>${en ? 'Skip scene' : 'ข้ามฉาก'}</button>
      <button type="button" data-story-back>${en ? 'Back' : 'ย้อนกลับ'}</button>
    </div>`;
    back = root.querySelector('[data-story-back]'); head = root.querySelector('.story-talk-title');
    box = createTalkBox({ host:root, onTap() {
      if (box.finish() || (actions.length && index === lines.length - 1)) return;
      forward();
    } });
    back.onclick = backward;
    root.querySelector('[data-story-skip]').onclick = skip;
    stage.mountPicture();
  };
  const paint = () => {
    const line = lines[index], last = index === lines.length - 1;
    if (line.card) { drop(); mode('card'); card(line, { canBack:index > 0, last:last && !actions.length, onNext:forward, onBack:backward, onSkip:skip }); return; }
    if (!box) mount();
    back.disabled = index === 0;
    if (head) { head.textContent = tx(line.title || ''); head.hidden = !line.title; }
    const choose = last && actions.length > 0;
    stage.speak(line.speaker === 'none' ? '' : line.actor, line.reveal);
    box.show({
      who:line.who, text:line.text, speaker:line.speaker, hero:line.hero, npc:line.npc,
      nextLabel:t(last ? 'talk.close' : 'talk.next'), extraHtml:last ? extraHtml : '',
      actionsHtml:choose ? actions.map((c, i) => `<button type="button" data-talk-choice="${i}"${c.gold ? ' class="gold"' : ''}${c.disabled ? ' disabled' : ''} ${c.attr || ''}>${esc(c.label)}</button>`).join('') : '',
    });
    box.el.querySelector('.tk-line').scrollTop = 0;
    box.el.querySelector('.tk-next').hidden = choose;
    if (choose) {
      const buttons = box.actionsEl.querySelectorAll('[data-talk-choice]');
      buttons.forEach(b => b.onclick = () => actions[Number(b.dataset.talkChoice)].act());
      [...buttons].find(b => !b.disabled)?.focus();
    } else box.el.querySelector('.tk-next').focus();
  };
  // 'close' of a replaced window arrives late (openDlg): only the close of THIS window takes the scene down. A battle interlude is a <div> in the battle dialog.
  const host = root.closest?.('dialog') || root, gen = dlgGen, gone = () => {
    if (host.open && gen === dlgGen) return;
    host.removeEventListener?.('close', gone); drop();
  };
  host.addEventListener('close', gone);
  paint();
  return { drop, restage:() => { if (box) stage.mountPicture(); } };   // the picture behind was rebuilt under the talk
}
/** FB8-T2: a window that is really a conversation (pier, quest, guide ...): its rows go through the same converter, its buttons act on the last line. */
function talkWindow(rows, { title = '', translatedRows, actions = [], extraHtml = '', soul = '', cls = '' } = {}) {
  pauseForDlg(); dlg.replaceChildren(); openDlg(`story-talk ${cls}`.trim());
  const ctx=talkContext({soul});
  const lines=(translatedRows||cls.startsWith('quest-journal'))?localizedTalkLines(rows,ctx,title,translatedRows):scriptLines(rows.join('\n'),ctx,title);
  return renderStoryTalk(dlg, lines, { actions, extraHtml, scene:{ sceneId:`window:${cls}`, soulArt:soul, partner:soul ? 'soul' : '' } });
}
/** The same for a window with a painting: the picture first, then the talk. false = nobody speaks in it. */
function paintedTalk(story, { actions, extraHtml, cls = '' } = {}) {
  pauseForDlg(); openDlg(`intro-comic-dialog ${cls}`.trim());
  return playStoryTalk(dlg, story, () => dlg.close(), null, { actions, extraHtml });
}
/** A spoken row for a window that names the speaker outside the line (the pier, the guide): `name: "line"`. A row that already has a name stays. */
const spoken = (name, line) => /^[^:"“]{1,48}:\s/.test(line) ? line : `${name}: ${/^["“]/.test(line) ? line : `"${line}"`}`;
/** What the talk scene needs to know about the game: the zone of the scene, Yama's outfit, the language. */
// FB8-T3 T2a: Yama wears what he has on (map, interrogation and fight show the same - owner ZB7a); Nira and the officers dress for the zone
const talkContext = extra => ({ zone:g.zone, heroZone:battleHeroStyle(), lang:getLang(), profile:talkProfile, ...extra });
/** FB8-T2 (EV3/EV6): a comic story in which anyone speaks. Its paintings are still shown in full, once each, then the talk goes on over the place Yama is in.
 *  false = nobody speaks, the comic stays as it was. */
function playStoryTalk(root, story, onDone, intermission = null, { actions = [], extraHtml = '' } = {}) {
  const steps = storySteps(story, talkContext());
  if (!steps) return false;
  if (typeof storyMusic === 'function') storyMusic(root, story);
  const base = root.className, own = root === dlg;
  let finished = false;
  let talk = null;
  const finish = () => { if (finished) return; finished = true; hosts.forEach(h => h.removeEventListener?.('close', stop)); stop(); talk?.drop(); onDone(); };
  const stop = () => root.querySelector('video')?.pause?.();
  const hosts = new Set([root, root.closest?.('dialog')].filter(Boolean));
  if (typeof keepRoadBehind === 'function') keepRoadBehind();
  talk = renderStoryTalk(root, steps, {
    onEnd:finish, actions, extraHtml, scene:{ sceneId:storyKeyOf(story) },
    mode:kind => { root.className = kind === 'card' ? base : own ? 'story-talk' : `${base} story-talk`.trim(); },
    card:(line, nav) => {
      const page = story.pages[line.card.index];
      renderStoryComic(root, { ...story, pages:[{ ...page, line:line.card.rows.join('\n') }] }, finish, null,
        { at:line.card.index + 1, total:story.pages.length, ...nav });
    },
    // the battle's own animation between page 3 and page 4 of a finale: once, and never again after going back
    between:(from, to, move, drop) => {
      if (!intermission || !(from.page < intermission.after && to.page >= intermission.after)) return false;
      const { play } = intermission;
      intermission = null;
      drop();
      play(() => { root.className = `${base} story-talk`.trim(); move(); });
      return true;
    },
  });
  // Battle interludes are a plain <div> inside the battle <dialog>: 'close' never fires on the overlay, so the host dialog is watched as well.
  hosts.forEach(h => h.addEventListener?.('close', stop, { once:true }));
  return true;
}

let courtStoryKeys = null;
function courtStory(key) {
  courtStoryKeys ||= new Set([...Object.values(ZONE_EVENTS).flat().filter(e => e.team === 'frontier' || e.returnGuard).flatMap(e => e.winStories || []),
    ...Object.values(ARENA_STORIES).flatMap(s => [s.toDais, s.released])]);
  return courtStoryKeys.has(key);
}

function showPendingStory(fromTrial = false) {
  const pending = g.storyQueue[0];
  if (!pending || storyPlaying || (dlg.open && !fromTrial) || g.battle) return;
  storyPlaying = true;
  const closed = next => {
    const gen = dlgGen;
    const handler = () => {
      if (dlg.open || gen !== dlgGen) return;
      dlg.removeEventListener('close', handler);
      storyPlaying = false;
      next(); g.save();
      setTimeout(() => g.onChange(), 0);
    };
    dlg.addEventListener('close', handler);
  };
  const comic = pending.stage === 'comic' ? storyOf(pending.key) : null;
  if (comic) {
    // FB13-EV3: what is said after a border fight (and at the release) is said at the gate court - hold the live court behind it, not the town map
    if (typeof courtStory === 'function' && courtStory(pending.key) && !battlePlace && globalThis.document?.body) void showBattlePlace({ gate:true });
    const classes = ['intro-comic-dialog'];
    if (comic.compact) classes.push('compact-story-portrait');
    if (comic.borderGate) classes.push('border-gate-backdrop');
    if (typeof keepRoadBehind === 'function') keepRoadBehind();
    pauseForDlg();
    const cls = classes.join(' ');
    if (fromTrial && dlg.open) dlg.className = cls;
    else openDlg(cls);
    if (Object.values(Z4G_KEYS.restored).includes(pending.key)) sfx('restore');
    renderStoryComic(dlg, comic, () => dlg.close());
    speakStoryVerdict(pending.verdictVoice);
    closed(() => {
      g.completeStory();
      if (pending.verdictVoice && g.pendingVerdict) showVerdict(g.pendingVerdict);
      if (pending.verdictVoice && g.pendingVerdictScene) openVerdictScene();
      if (pending.key.startsWith('z2-orochi-reveal')) {
        const fight = () => {
          if (!g.startZoneEvent('asiaOrochi')) return;
          zoneEventTried.add('asia:asiaOrochi');
          zoneEventAlertSeen.add('asia:asiaOrochi');
          openBattle(afterBreachBattle);
        };
        // Archived files have no head review. Otherwise wait for its dismissal.
        if (dlg.open) { storyPlaying = true; closed(fight); }
        else fight();
      }
    });
    return;
  }
  storyPlaying = false;
  g.completeStory();
  setTimeout(() => g.onChange(), 0);
}

function openDiscovery() {
  const id = g.discoveryQueue[0];
  if (!started || !id || dlg.open || g.battle || g.pendingReward || rewardOpen) return;
  const [kind, k] = id.split(':');
  const def = kind === 'item' ? ITEMS[k] : kind === 'power' ? POWERS.find(p => p.k === k) : ABILITY_REWARDS[k];
  if (!def) { g.acknowledgeDiscovery(id); return; }
  pauseForDlg();
  sfx('item');
  const icon = kind === 'item' ? itemImg(k, 'style="width:96px;height:96px;object-fit:contain"')
    : `<img src="${def.image || (def.glyph.startsWith('img/') ? def.glyph : k === 'mirror' ? MAGIC_MIRROR_URL : `img/fx-${k}.webp`)}" alt="" style="width:96px;height:96px;object-fit:contain" onerror="this.onerror=null;this.src='${placeholderSrc('พลัง')}'">`;
  const en = getLang() === 'en';
  const title = en ? (kind === 'item' ? 'New item' : 'New power') : (kind === 'item' ? 'ได้ไอเท็มใหม่' : 'ได้พลังใหม่');
  const copy = en && def.en || def;
  modal(`<h2>✨ ${title} · ${esc(kind === 'item' ? itemName(k) : tx(def.name))}</h2>
    ${icon}<p><b>${esc(t('reward.newPower.what'))}</b> ${esc(kind === 'item' ? itemText(k, 'desc') : tx(copy.desc || copy.text || copy.say || def.desc || def.text || def.say))}</p>
    <p><b>${esc(t('reward.newPower.how'))}</b> ${esc(kind === 'item' ? itemText(k, 'howTo') : tx(copy.howTo || def.howTo))}</p>
    <div class="row"><button class="gold" data-close>${tx('เข้าใจแล้ว')}</button></div>`, null, 'discovery');
  const gen = dlgGen;
  const closed = () => {
    if (dlg.open || gen !== dlgGen) return;
    dlg.removeEventListener('close', closed);
    g.acknowledgeDiscovery(id);
    setTimeout(() => g.onChange(), 0);
  };
  dlg.addEventListener('close', closed);
}

function openDefeatRecovery() {
  const recovery = g.pendingRecovery;
  if (!recovery || dlg.open || g.battle) return;
  if (['sleep','wake'].includes(recovery.stage)) { openStation('tea', true); return; }
  modal(`<div style="position:relative;min-height:60vh;display:grid;place-items:center;overflow:hidden;background:#160c20">
    <img src="${esc(recovery.bg || teaBackground(recovery.zone))}" alt="" style="position:absolute;width:100%;height:100%;object-fit:cover;opacity:.35">
    <img src="${yamaDownImage(recovery.outfit)}" alt="${getLang()==='en'?'Yama has collapsed':'ยมบาทน้อยนอนสลบ'}" style="position:relative;width:50%;max-height:45vh;object-fit:contain">
    <p style="position:absolute;bottom:1rem;text-align:center">${getLang()==='en'?'Yama is exhausted… Returning to the Tea Pavilion.':'ยมบาทน้อยหมดแรง… กำลังพากลับศาลาน้ำชา / Exhausted… returning to tea pavilion'}</p></div>`, null, 'defeat-recovery');
  const gen = dlgGen;
  const noSkip = e => e.preventDefault();
  dlg.addEventListener('cancel', noSkip);
  setTimeout(() => {
    dlg.removeEventListener('cancel', noSkip);
    if (dlgGen !== gen || !g.pendingRecovery) return;
    recovery.stage = 'sleep'; g.save();
    const site = STATIONS.find(d => d.k === 'tea');
    if (site) { const [x,y] = nearestWalk(site.x, site.y + 90); g.player.x=x; g.player.y=y; }
    openStation('tea', true);
  }, DEFEAT_SCENE_MS);
}

// ---------- เหตุการณ์เด้ง ----------
g.onChange = () => {
  // Home (before START / a slot) is not play: g is a throw-away fresh game there, and every dialog that closes on Home (settings, save slots,
  // the language box ...) lands here through the 'close' listener.  Without this guard syncDiscoveries() queues the starter powers and the
  // "ได้พลังใหม่ · ตวาดข่มขู่" box pops up over the settings / cover (found 12 Nov 2569).  Notifications wait until startPlay().
  if (!started) return;
  if(g.mapTravel)return;
  if (g.assetsLoading || g.sceneLoading) return;
  // Hold the world before story/boss handlers can show any art from the new branch.
  if (g.pendingZone) {
    const z = g.pendingZone;
    g.assetsLoading = true; g.paused = true;
    preloadZone(z.k, g.outfit || z.k).then(() => {
      g.pendingZone = null; g.assetsLoading = false;
      refresh();
      if (z.returnWalk) { g.paused=dlg.open; g.onChange(); return; }
      if (!z.back || (zoneIntroduction(z.k) && !g.zoneIntroSeen[z.k])) openZoneArrival(z);
      else if (getLang()==='en') bossModal(`Welcome back · ${tx(z.name)}`,
        `${z.sub ? zoneSubtitle(z)+'\n\n' : ''}Your stations, reapers and queue are just as you left them.`, 'Begin work');
      else bossModal(`กลับมาที่${z.name}`,
        `${z.sub ? `${z.sub}\n\n` : ''}สถานี ยมทูต และคิวที่ท่านทิ้งไว้ที่สาขานี้ยังอยู่ครบเหมือนวันที่ท่านจากไป`, 'เริ่มงาน');
    });
    return;
  }
  g.syncDiscoveries();
  if(!g.pendingReward)g.pendingReward=pendingBossGuideGrant(g);
  refresh();
  if (g.battle?.kind === 'devaTest' && g.devaVisits?.th?.phase === 'fighting' && !dlg.open) { openBattle(); return; }
  if (storyPlaying) return;
  // T5'/0: the defeat scene of the fight itself (a boss / event / frontier line already queued) plays first; the tea-house wake-up follows when it closes
  if (g.pendingRecovery && !g.battle && !g.pendingDadPunish && !(g.pendingRecovery.stage === 'return' && g.storyQueue.length)) {
    if (!dlg.open) openDefeatRecovery();
    return;
  }
  if (g.storyQueue[0]?.verdictVoice && !g.battle && !dlg.open) { showPendingStory(); return; }
  if (!g.battle && !dlg.open) g.releaseHeldVerdict();   // FB11 OR1: the page that waited for the fight
  if (g.pendingVerdictScene && !g.battle && !dlg.open) { openVerdictScene(); return; }
  if (g.pendingWarn && !g.battle && !dlg.open) { openAuthorityWarning(); return; }
  // ฉากพญายมลงมาเอง (บารมีหมด/ตัดสินแดงครบสาม) เปิดอัตโนมัติ
  // ฉากต่อสู้กับวิญญาณเปิดจากปุ่มออกหมาย · ฉากต่อสู้กับผีเปิดจากปุ่มบนแผนที่เท่านั้น
  if (g.battle && (g.battle.kind === 'yama' || g.battle.kind === 'dad') && !dlg.open) { openBattle(); return; }
  // startDadFight() เรียก this.onChange() เองข้างในอยู่แล้ว ซึ่งเข้าเงื่อนไข if แรกด้านบนให้เปิดฉากสู้ให้เอง
  // ห้ามเรียก openBattle() ซ้ำตรงนี้ — เรียกซ้ำแล้วมี onClose ของฉากสู้สองชุดค้างอยู่บน dlg element เดียวกัน
  // ชุดเก่าที่ไม่มีใครเคลียร์จะมาเรียก dlg.close() ทับกล่องถัดไป (กระทะทองแดง) ทิ้งทันที (เจอ 17 ก.ย. 2569)
  if (g.dadFight && !g.battle && !dlg.open) { g.startDadFight(); return; }
  if (g.over && (g.over.k !== 'finalWin' || (!g.pendingReward?.encounter && !g.storyQueue.length))) { g.paused = true; updatePlay(); openEnding(g.over); return; }
  // แพ้พ่อครบสามครั้งเตือน — โชว์กระทะทองแดงแล้วเล่นต่อ (ไม่ใช่ Game Over อีกต่อไป)
  if (g.pendingDadPunish && !dlg.open) {
    const p = g.pendingDadPunish; g.pendingDadPunish = null;
    openDadPunish(p); return;
  }
  // Give the new move its receipt before Akura's surrender and court sequence.
  if ((g.pendingReward?.encounter || g.pendingReward?.newPower) && !g.battle) {
    if (!dlg.open && !rewardOpen) openBattleReward();
    return;
  }
  if (g.isFinalBattle() && !dlg.open) { openBattle(afterBreachBattle); return; }
  if (!g.battle && g.storyQueue.length) {
    if (!dlg.open && !storyScheduled) {
      storyScheduled = true;
      setTimeout(() => { storyScheduled = false; if (!dlg.open && !g.battle) showPendingStory(); }, 0);
    }
    return;
  }
  if (!g.battle && !dlg.open && g.returnGuardAtGate()) { openReturnGuard(); return; }
  if (!g.battle && !dlg.open && g.notices?.length) { openStoryNotice(g.notices[0]); return; }
  if (!g.battle && !dlg.open && g.bossJustice?.active && bossJusticeActive(g)) {
    const c=bossJusticeCase(g);
    if (['dais','trial','sentenceScene'].includes(c.phase)) { openBossJustice(); return; }
    if (showBossJusticeMapStatus()) return;
  } else if (g.bossJustice && !bossJusticeActive(g)) ov.querySelector('[data-justice-status]')?.remove();
  if (!g.battle && !dlg.open && g.finalEventOnMap()) {
    const s = g.finalEventState();
    // NF-1 must be acknowledged before the army warp starts and opens NF-2.
    if (s.phase === 'ready' && !s.presentation && !s.warpDone && !s.openSeen &&
        !s.minionsCleared && g.zoneEventStatus('cyberFinal') === 'pending' && !g.eventMapClosed['cyberhell:cyberFinal']) {
      openZoneEventAlert(ZONE_EVENTS.cyberhell.find(ev => ev.k === 'cyberFinal'));
      return;
    }
    if (archonArrivalPending(s, g.storySeen)) {
      beginBossWalkIn(() => {
        s.archonWalkSeen = true;
        g.save();
        g.onChange();
      }, {
        to:FINAL_EVENT.enemyPositions[4], kind:'final',
        eligible:() => archonArrivalPending(g.finalEventState(), g.storySeen),
      });
      return;
    }
    if (g.beginFinalArrival()) { refresh(); return; }
    if (s.presentation === 'gate') { openFinalGate(); return; }   // T8d: the army has appeared in front of him - NF-2
    if (s.presentation === 'prepare') { openFinalPreparationWithHint(s.minionsCleared === 0 ? nextFinalEncounter(s) : null); return; }   // T8d: after z4-final-open the window carries the fight button for wave 1
    if (s.presentation === 'reinforcementMap') {
      let button = ov.querySelector('.final-continue');
      if (!button) {
        button = document.createElement('button'); button.className = 'final-continue zone-eventfab';
        button.textContent = t('final.map.continue'); button.style.cssText = 'position:absolute;bottom:90px;left:50%;transform:translateX(-50%)';
        button.onclick = () => { button.remove(); g.continueFinalMapScene(); }; ov.appendChild(button);
      }
      return;
    }
  }
  // หน้าต่างรางวัลหลังชนะ (ชุด 28B) — อยู่หลังคิวเรื่องราว/พลังใหม่ ก่อนหน้าต่างอื่นทั้งหมด · เปิดไม่ได้ตอนมีกล่องอื่นค้างอยู่
  if (g.pendingReward && !g.battle) {
    if (!dlg.open && !rewardOpen) openBattleReward();
    return;
  }
  if (!g.battle && dlg.open) return;
  if (!g.battle && !dlg.open && !g.pendingLevel && g.discoveryQueue.length) {
    openDiscovery(); return;
  }
  if (g.battle) return;   // รอฉากต่อสู้ปิดก่อนค่อยเด้งกล่องเลื่อนขั้น/โซน (endBattle เรียก onChange ซ้ำเอง)
  if (!g.battle && g.bossPending && !dlg.open && !g.pendingVerdict && !g.pendingLevel && !g.pendingZone) {
    const z = g.zoneDef();
    const proceed = () => {
      openBossAlert();
    };
    // ฉากมาถึงขึ้นก่อนครั้งแรกเท่านั้น — รีแมตช์ (ติดธงแล้ว) ข้ามตรงไปสู้เลยตามใบงาน
    // ชุดที่ 10 (ข้อ E1) — เดิมติดธง "เห็นแล้ว" + เซฟ ก่อนเปิดฉากด้วยซ้ำ ถ้าผู้เล่นรีเฟรช/ปิดแท็บ
    // กลางฉาก (เซฟไปแล้วตั้งแต่บรรทัดนี้) โหลดกลับมาจะข้ามฉากไปเลยทั้งที่ยังไม่เคยเห็นจริง — บอสเดินเข้ามา
    // สู้ทันทีไม่มีฉากเปิด (คุณเป้เจอ 25 ก.ย. 2569) ย้ายการติดธง/เซฟไปไว้ใน "onDone" แทน ให้ติดธงหลัง
    // ฉากปิดจริง (ไม่ว่าอ่านจบทุกหน้าหรือกดปิดกลางคัน) ไม่ใช่ก่อนเปิด
    if (!g.bossArriveSeen[g.zone]) {
      const arrive = () => openBossArrive(z, () => {
        g.bossArriveSeen[g.zone] = true; g.save();
        proceed();
      });
      // T7b-2/5 (Rae R2 C 5.1): N15-1 "the auditor has arrived" first, then his arrival scene (z3-sev-open), then the serpent's fight
      if (z.k === 'west' && !g.storySeen['notice:' + SEV.arriveNotice]) { g.queueNotice(SEV.arriveNotice); g.onChange(); return; }
      // Z2-EVENTS case 15 (Rae 5.1): the notice "the general has come" -> he walks in through the lower border gate to the dais -> his words -> the test window
      if (z.k === 'asia' || (z.k === 'west' && !g.storySeen['z3-sev-open'])) {
        if (z.k === 'asia' && !g.storySeen['notice:z2-lian-arrive']) {
          g.queueNotice('z2-lian-arrive'); g.onChange(); return;
        }
        if (z.k==='asia') beginBossWalkIn(arrive,{to:[1840,967],kind:'dais'});
        else beginBossWalkIn(arrive);
        return;
      }
      arrive();
    } else proceed();
    return;
  }
  // สาขาใหม่เพิ่งปลดล็อก — เด้งเองเฉพาะตอนที่ไม่มีหน้าต่างเลื่อนขั้นตามมา
  // (pendingZoneOpen ถูกตั้งใน checkLevel เสมอ ซึ่งตั้ง pendingLevel ด้วยทุกครั้ง
  //  หน้าต่างเลื่อนขั้นมีบรรทัด "เปิดโซน..." อยู่แล้ว ถ้าเด้งทั้งคู่ = บอกเรื่องเดียวกันสองกล่องติด)
  if (g.pendingZoneOpen && !g.pendingLevel) {
    const zs = g.pendingZoneOpen; g.pendingZoneOpen = null;
    if (getLang()==='en') {
      bossModal('New branch unlocked', `Your rank, ${tx(LEVELS[g.level-1].name)}, lets you oversee ${zs.map(z=>tx(z.name)).join(' and ')}.\n\nCross the border on foot the first time. After that, visit the boatman at the pier to travel between branches.`, 'Understood');
      return;
    }
    bossModal('เปิดสาขาใหม่ให้ท่านแล้ว',
      `ขั้น "${LEVELS[g.level - 1].name}" เปิด${zs.map(z => z.name).join(' และ ')}ให้ท่านคุมได้แล้ว\n\n` +
      'ครั้งแรกเดินออกชายแดนไปเอง จากนั้นนั่งเรือลุงแจวที่ท่าเรือไปกลับได้', 'รับทราบ');
    return;
  }
  // คิวล้นจนระเบียบหมด — เตือนก่อนสามครั้ง พร้อมบอกวิธีแก้ให้ผู้เล่นใหม่
  if (g.pendingOrderWarn) {
    const w = g.pendingOrderWarn; g.pendingOrderWarn = null;
    if (getLang() === 'en') {
      const head = HEAD_NAME_EN[g.zone] || HEAD_NAME_EN.th;
      const lines = [
        `${head} looks down from the throne. “The queue grows longer every turn. Have you noticed?”`,
        '“I have warned you once already.” He does not turn to look at you.',
        '“One more time and I will take over.” This time, he rises from the throne.'
      ];
      const remaining = w.of - w.n;
      const reminder = remaining > 0
        ? `Order has been restored to give you time to recover. ${remaining} more warning${remaining === 1 ? '' : 's'} left.`
        : '“No more warnings. Next time I will come down myself.”';
      bossModal(`Queue overflow warning ${w.n}/${w.of}`,
        `${lines[w.n-1] || lines[0]}\n\nClear the queue by issuing warrants and sending souls to stations. If the stations are full, build more or use the Holding Cells. Match each sentence to the soul’s karma to restore Order.\n\n${reminder}`, 'Understood');
      return;
    }
    bossModal(`ตักเตือนเรื่องคิวล้น ${w.n}/${w.of}`,
      `${w.text}\n\n${ORDER_WARN.how}\n\n` +
      (w.n < w.of ? `ระเบียบถูกยกให้ตั้งหลักใหม่แล้ว — เหลือโอกาสอีก ${w.of - w.n} ครั้ง`
                  : 'ครั้งหน้าไม่มีเตือนแล้ว พ่อจะลงมาเอง'), 'รับทราบ');
    return;
  }
  if (g.pendingKpi) {
    const k = g.pendingKpi; g.pendingKpi = null;
    if (getLang() === 'en') {
      const scores = `Order ${Math.round(g.order)}. Average score ${k.avg}.`;
      bossModal(k.pass ? 'Inspection passed' : 'Inspection failed', k.pass
        ? `“${scores} … Acceptable.” He says nothing more. You have passed ${g.kpiPassed} of 3 inspections.`
        : `“${scores}” He reads out the numbers slowly, one by one, then falls silent.`, 'Understood');
      return;
    }
    bossModal(k.pass ? 'ตรวจการ — ผ่าน' : 'ตรวจการ — ไม่ผ่าน',
      k.pass
        ? `"ระเบียบ ${Math.round(g.order)} คะแนนเฉลี่ย ${k.avg} ... พอใช้ได้" ท่านพูดแค่นั้นแล้วก็เงียบ — ผ่านแล้ว ${g.kpiPassed} จาก 3 รอบ`
        : `"ระเบียบ ${Math.round(g.order)} คะแนนเฉลี่ย ${k.avg}" ท่านอ่านตัวเลขออกเสียงช้า ๆ ทีละตัว แล้วไม่พูดอะไรต่อ`);
    return;
  }
  if (g.pendingLevel) {
    const lv = g.pendingLevel; g.pendingLevel = null;
    openLevelUp(lv);
    return;
  }
  if (g.pendingEvent) {
    const ev = g.pendingEvent; g.pendingEvent = null;
    pauseForDlg();
    modal(`<h2>【${esc(tx(ev.title))}】</h2><p style="line-height:var(--leading-body)">${esc(tx(ev.text))}</p>
      <div class="row"><button class="gold" data-close>${tx('รับทราบ')}</button></div>`);
    return;
  }
  if (resumeRoad && !rewardOpen) {
    const road = resumeRoad;
    resumeRoad = null;
    if (road === g.zoneTravel.active && road.onRoad) openDungeon();
  }
};

dlg.addEventListener('close', () => setTimeout(drawCoach, 0));   // ปิดโมดัลแล้วค่อยต่อบทเรียนขั้นถัดไป

addEventListener('pointerdown', e => {          // แตะที่อื่นแล้วปิดบับเบิลที่กางอยู่
  if (!e.target.closest('.mark')) ov.querySelectorAll('.mark.show').forEach(m => m.classList.remove('show'));
}, true);

// ---------- หน้าปก ----------
// เกมไม่เริ่มเดินจนกว่าจะกดจากหน้าปก — ลูปเฟรมจึงต้องรอ ไม่งั้นบันทึกอัตโนมัติ
// จะเขียนทับเซฟเก่าตั้งแต่ก่อนผู้เล่นจะได้เลือกว่าจะเล่นต่อหรือเริ่มใหม่
const titleEl = $('#title');
const splashEl = $('#splash');
const splashVideo = $('#splash-video');
const coverArtEl = $('#cover-art');
let started = false;
let splashDone = false;
let coverSettled = false;

// ---- อินโทร v3: intro-opening-v3.mp4 (~19 วิ: โลโก้ไฟ → มืด → ค่อยสว่าง → ยมบาทน้อยหันหลังเดินขึ้นบัลลังก์) เล่นจนจบครั้งเดียว ----
// เฟรมสุดท้ายของวิดีโอคือองค์ประกอบเดียวกับภาพปก cover-v4 (#cover-art อยู่ใต้สแปลชอยู่แล้ว) → ค้างเฟรมสุดท้ายแล้ว dissolve เข้าปกนิ่ง
// ปุ่มข้าม/error/reduced-motion/timeout สำรอง = dissolve เร็วเข้าปกเลย · เมนู/โลโก้ค่อยๆ โผล่หลังสแปลชหาย · H5b เริ่มเมื่อปกนิ่ง
// (เลิกใช้วิดีโอปก H5a แล้ว — ยมฯ ในนั้นหันหน้า ขัดกับปก v4 ที่หันหลัง)

/** ปกนิ่งพร้อมแล้ว — โชว์เมนู/โลโก้ (.ready) และแจ้ง H5b เริ่มเอฟเฟกต์ไฟ/ลาวา (.cover-settled) */
function settleCover() {
  if (coverSettled) return;
  coverSettled = true;
  titleEl.classList.add('ready', 'cover-settled');
  document.dispatchEvent(new CustomEvent('avegee:cover-settled'));
}

/** เฟรมสุดท้ายของวิดีโอ = ปก v4 ที่ครอปบน/ล่างข้างละ ~1.2% (1300×708 เทียบ 1376×768) → บนจอสูง/จอ 16:9 วิดีโอซูมกว่าภาพปกนิ่ง ~2.5%
 *  คืนค่า k = สเกลวิดีโอ ÷ สเกลปกนิ่ง (ตาม object-fit:cover ทั้งคู่) ให้ปกเริ่มที่ k แล้วค่อยถอยเป็น 1 ระหว่าง dissolve = ต่อภาพตรงเป๊ะ ไม่สะดุด */
function coverMatchScale() {
  const vw = splashEl.clientWidth, vh = splashEl.clientHeight;
  const { videoWidth: w, videoHeight: h } = splashVideo;
  if (!vw || !vh || !w || !h) return 1;
  const COVER_W = 1376, COVER_H = 768;                      // อัตราส่วนปก v4 (1678×937 ≈ 1376×768)
  const seenH = h * COVER_W / w;                            // ความสูงของปก (หน่วยพิกเซลปก) ที่เห็นในวิดีโอ
  const k = Math.max(vw / COVER_W, vh / seenH) / Math.max(vw / COVER_W, vh / COVER_H);
  return Number.isFinite(k) ? Math.min(1.06, Math.max(1, k)) : 1;
}

/** slow = วิดีโอเล่นจบ (dissolve ช้า + ปกถอยซูมเข้าที่) · ไม่ slow = ข้าม/ผิดพลาด/หมดเวลา */
function hideSplash(slow = false) {
  if (splashEl.hidden) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { splashEl.hidden = true; return settleCover(); }
  if (slow && coverArtEl) {
    coverArtEl.style.transition = 'none';
    coverArtEl.style.transform = `scale(${coverMatchScale()})`;
    void coverArtEl.offsetWidth;                            // บังคับ reflow ให้เริ่มจาก k จริง
    coverArtEl.style.transition = 'transform .9s ease-in-out';
    coverArtEl.style.transform = 'scale(1)';
  }
  splashEl.classList.toggle('slow', slow);
  splashEl.classList.add('leaving');
  setTimeout(() => { splashEl.hidden = true; if (!started) settleCover(); }, slow ? 900 : 380);
}

/** วิดีโอจบ/ข้าม/ผิดพลาด/หมดเวลา → ปกนิ่ง (เรียกซ้ำได้ ทำครั้งเดียว) */
function revealTitle(slow = false) {
  if (splashDone) return;
  splashDone = true;
  splashVideo.pause();
  hideSplash(slow);
}

/** เริ่มเล่นจริง — เรียกได้ครั้งเดียว */
// Only prepare the active party. Yield between sheets and abandon speculative
// work as soon as a dialog, battle or zone transition takes priority.
let releaseArenaSheets, warmPartyTimer;
function schedulePartyWarmup() {
  clearTimeout(warmPartyTimer);
  if (globalThis.requestIdleCallback) warmPartyTimer = setTimeout(warmPartyAtRest, 1500);
}
onActiveTownZone(() => {
  releaseArenaSheets?.();
  releaseArenaSheets = null;
  releaseRig('combat');
  releaseRoadWalks();
  if (started) schedulePartyWarmup();
});
function warmPartyAtRest() {
  if (!started || document.hidden || dlg.open || g.battle || g.assetsLoading || g.pendingZone) return;
  const zone = g.zone, party = g.battleActors();
  const style = battleHeroStyle(), weapon = g.weapons?.equipped;
  const jobs = [
    () => whenPoseCatalogReady(),
    () => warmCombatRig(style,weapon),
    () => {
      const bg = new Image();
      bg.decoding = 'async';
      const src = battleBackground(zone,{},g.player);
      if (getGraphicsMode()!=='performance') bg.src = src;
      releaseArenaSheets?.();
      releaseArenaSheets = prepareFluidSheets(src,true);
      return bg.src ? bg.decode?.() : preparePainting(src);
    },
    () => prepareSwordRing(weapon),
    () => prepareCastFire(style,weapon),
    async () => {
      const sheet = swordImage(style,weapon);
      await sheet?.decode?.();
      heldPicture(sheet);
    }
  ];
  for (const actor of party) {
    jobs.push(() => {
      const src = actor.id === 'you' ? heroFace() : revisedImageUrl(crewArt(actor));
      if (!src) return;
      const image = new Image();
      image.decoding = 'async';
      image.src = src;
      return warmSpriteBox(image);
    });
    if (actor.k === 'nira') jobs.push(async () => {
      const frames = await warmNiraCombat(zone);
      if (!frames || g.battle || g.zone !== zone) return;
      const reference = new Image();
      reference.src = frames.reference;
      await warmSpriteBox(reference);
    });
    else if (actor.id !== 'you') jobs.push(() => warmAnimatedSprite(allyPoseKey(actor,'idle'),'idle'));
    jobs.push(() => warmAnimatedSprite(allyPoseKey(actor,'attack'),'attack'));
  }
  // Decode just the current command icons. Large images used at icon
  // scale can otherwise be decoded together at the first menu paint.
  for (const src of [
    'img/ui/icon-setting2.webp?v=dr1b1-icons','img/ui/icon-close.webp?v=dr1b1-icons',
    weapon ? weaponIconSrc(weapon) : baseSwordIconSrc, 'img/fx-fireball.webp',
    ...['tea','health','holyWater'].map(k=>ITEMS[k]?.img).filter(Boolean).map(id=>artUrl(id)||`img/${id}.webp`)
  ]) jobs.push(() => {
    if (!src) return;
    const icon = new Image();
    icon.decoding = 'async';
    icon.src = src;
    return icon.decode?.();
  });
  const next = async () => {
    if (!started || g.zone !== zone || document.hidden || dlg.open || g.battle || g.assetsLoading || g.pendingZone) return;
    try { await jobs.shift()(); } catch { /* combat retries on demand */ }
    if (jobs.length) setTimeout(() => requestIdleCallback(next), 60);
  };
  requestIdleCallback(next);
}

function startPlay(fresh) {
  if (started) return;
  started = true;
  unlock();                                  // เบราว์เซอร์ยอมให้เล่นเสียงได้หลังการกดครั้งแรกเท่านั้น
  schedulePartyWarmup();
  warmHitArt();                              // HIT2: the punch / claw pictures are here before the first blow
  splashDone = true;
  splashVideo.pause();
  splashEl.hidden = true;
  titleEl.classList.add('gone');
  resume();                                  // ต้องมาก่อนกล่องฉากเปิด — ดูหมายเหตุที่ resume()
  g.courtClosed = true;                     // เมื่อเข้าแผนที่ครั้งแรก ให้ผู้เล่นกดเปิดศาลเอง
  if(fresh)beginCourtOnboarding(g);
  if(fresh&&g.queue[0])g.startCourtArrival(g.queue[0]); // เรือรออยู่นอกฉากจนกดเปิดศาล
  updatePlay();
  if (fresh) {
    // เพลงชื่อเรื่องเริ่มตั้งแต่ splash และเล่นต่อคลุมฉากเปิดของพญายม
    // แล้วค่อยสลับเป็นเพลงโซนตอนท่านพูดจบ
    bgm('bgm-title');
    openIntro();
    onDlgClose(() => sceneMusic());
  } else {
    if (g.zoneTravel.active?.onRoad && dungeonStatus(g) && !g.pendingRecovery) {
      resumeRoad = g.zoneTravel.active;
      // The town coordinates still point at the gate, even between startup dialogs.
      borderGateLatched = true;
    }
    sceneMusic();
  }
  refresh();
  // B2b: เซฟที่ค้างหน้าต่างรางวัล/ศึกสุดท้ายต้องเด้งกลับมาทันทีหลังกดเล่นต่อ (บนแผนที่ศึกสุดท้ายไม่มีวาระให้ onChange ทำงานเอง)
  if (resumeRoad || g.pendingRecovery || g.pendingReward?.encounter || g.isFinalBattle()) g.onChange();
  last = performance.now();
  requestAnimationFrame(frame);
}

/** โลโก้หน้าปกมีสองไฟล์แยกภาษา (ข้อ A.1) — สลับ src ตรงๆ ไม่ต้องวาดใหม่ทั้งหน้า */
const titleLogoUrl = lang => lang === 'en' ? 'img/ui/logo-eng.webp' : 'img/ui/logo-th.webp';
function applyTitleLang() {
  const lang = getLang();
  const src = titleLogoUrl(lang);
  for (const logo of [$('#title-logo'), $('#splash-logo')]) {
    if (!logo) continue;
    logo.alt = lang === 'en' ? 'Avegee — CEO of Hell' : 'อเวจี — CEO of Hell';
    logo.src = src;
  }
  const enterLogo = $('#enter-logo');
  if (enterLogo) enterLogo.src = src;
}

onLangChange(() => {
  applyI18n(document); applyTitleLang();
  document.querySelectorAll('dialog[open] .help-reader').forEach(reader=>reader.repaintLanguage?.());
  if (dlg.open) dlg.firstElementChild?.repaintLanguage?.();
  if (dlg.open && dlg.classList.contains('bag')) renderBag();
});
function bindHomeLanguage(d) {
  const loading = $('#home-language-load');
  const status = $('#home-language-status');
  const spinner = loading.querySelector('.language-spinner');
  const close = loading.querySelector('button');
  close.onclick = () => loading.close();
  loading.oncancel = event => { if (close.hidden) event.preventDefault(); };
  for (const button of d.querySelectorAll('[data-home-lang]')) {
    button.onclick = async () => {
      const next = button.dataset.homeLang;
      if (started || loading.open || next === getLang()) return;
      close.hidden = true;
      spinner.hidden = false;
      status.lang = next;
      status.textContent = next === 'en' ? 'Loading English…' : 'กำลังโหลดภาษาไทย…';
      loading.showModal();
      let timer;
      try {
        const logo = new Image();
        logo.src = titleLogoUrl(next);
        // Keep the message readable on a warm cache. Never apply a timed-out selection.
        await Promise.race([
          Promise.all([preloadLanguage(next), logo.decode(), new Promise(resolve => setTimeout(resolve, 500))]),
          new Promise((_, reject) => { timer = setTimeout(() => reject(Error('Language load timed out')), 15000); })
        ]);
        await setLang(next);
        loading.close();
      } catch (error) {
        console.warn('Home language', error);
        status.lang = getLang();
        status.textContent = getLang() === 'en' ? 'Could not load Thai. Please reload the page and try again.' :
          'โหลดภาษาอังกฤษไม่สำเร็จ กรุณาโหลดหน้าเกมใหม่แล้วลองอีกครั้ง';
        spinner.hidden = true;
        close.hidden = false;
        close.focus();
      } finally {
        clearTimeout(timer);
      }
    };
  }
}
function buildTitle() {
  // เบราว์เซอร์ห้ามเล่นเสียงก่อนผู้ใช้แตะจอ — ปลุกเพลงหน้าปกตอนแตะครั้งแรกที่ไหนก็ได้บนปก
  const wake = () => { unlock(); bgm('bgm-title'); titleEl.removeEventListener('pointerdown', wake); };
  titleEl.addEventListener('pointerdown', wake);

  // หน้าปกเป็น webp ตั้งแต่ 8 ก.ย. 2569 — png เดิม 1.3 MB คือไฟล์ใหญ่สุดของทั้งเกม
  // และเป็นภาพแรกที่ต้องมาถึง (144 KB แล้ว) · ถ้าวันหลังดรอป cover.png กลับมาก็ยังใช้ได้
  // ไม่มีสักไฟล์ก็ยังสวยอยู่ได้ด้วยไล่สีใน CSS
  // G2: ปกใหม่ใช้สัดส่วนตัวละครปัจจุบัน; เก็บปกเดิมไว้เป็น fallback
  const art = $('#cover-art');
  (function probeCover(list) {
    if (!list.length) return;
    const [url, ...rest] = list;
    const probe = new Image();
    probe.onload = () => { art.style.backgroundImage = `url('${url}')`; art.classList.add('has'); };
    probe.onerror = () => probeCover(rest);
    probe.src = url;
  })(['img/cover-v4.webp', 'img/cover-v3.webp', 'img/cover.webp']);   // v4 = ยมฯ หันหลัง ตรงกับเฟรมสุดท้ายของ intro-opening-v3 (cover-v5 ยมฯ หันหน้า ไม่ใช้แล้ว)

  applyTitleLang();
  applyI18n(titleEl);

  $('#t-start').onclick = () => { unlock(); sfx('gong'); openSaveSlots(); };
  $('#t-intro')?.closest('.title-secondary')?.remove();
  $('#t-set').onclick = () => { unlock(); openSettings(); };
}

function showSaveSlotError() {
  modal(`<h2>${getLang()==='en'?'Save unavailable':'บันทึกไม่ได้'}</h2><p>${esc(slotMenuError(getLang()))}</p><button data-close>${getLang()==='en'?'Close':'ปิด'}</button>`);
}
function enterSaveSlot(id) {
  if (started || !validSlot(id)) return false;
  const slot=readSaveSlot(id);
  if (!['empty','occupied'].includes(slot.status)) return false;
  try {
    const fresh=slot.status==='empty';
    if (!g.restore(fresh?createGame().snapshot():slot.data)) return false;
    if (!selectSaveSlot(id)) return false;
    g.saveSlot=id;
    if(fresh)beginCourtOnboarding(g);
    if (!g.save()) {g.saveSlot=null;return false;}
    if (dlg.open) dlg.close();
    preloadZone(g.zone, g.outfit || g.zone).then(() => startPlay(fresh));
    return true;
  } catch {g.saveSlot=null;return false;}
}
function openSaveSlots(message='') {
  const migrationNote=!slotMigration.ok?(getLang()==='en'?'Existing save data could not be read. It has not been overwritten.':'อ่านข้อมูลเซฟเดิมไม่ได้ ข้อมูลยังเก็บไว้และไม่ถูกเขียนทับ'):'';
  modal(saveSlotMenuHtml(listSaveSlots(),{lang:getLang(),message:message||migrationNote}),d=>{
    d.querySelector('[data-slot-back]').onclick=()=>d.close();
    d.querySelectorAll('[data-save-slot]').forEach(button=>button.onclick=()=>{
      if(!enterSaveSlot(Number(button.dataset.saveSlot))){
        d.querySelector('.save-slot-message').textContent=slotMenuError(getLang());
      }
    });
    // FB2-17: trash button -> confirmation (slot, what is in it, "cannot be recovered") -> delete. Cancel has the focus; Esc cancels only the confirmation.
    const closeConfirm=()=>{const box=d.querySelector('.save-slot-confirm');if(!box)return false;const id=box.dataset.slot;box.remove();d.querySelector(`[data-slot-delete="${id}"]`)?.focus();return true;};
    d.addEventListener('cancel',e=>{if(closeConfirm())e.preventDefault();});
    d.querySelectorAll('[data-slot-delete]').forEach(button=>button.onclick=()=>{
      const id=Number(button.dataset.slotDelete),slot=readSaveSlot(id);
      if(slot.status!=='occupied'||d.querySelector('.save-slot-confirm'))return;
      d.insertAdjacentHTML('beforeend',saveSlotConfirmHtml(slot,{lang:getLang()}));
      const box=d.querySelector('.save-slot-confirm');box.dataset.slot=String(id);
      box.querySelector('[data-slot-cancel]').onclick=closeConfirm;
      box.addEventListener('click',e=>{if(e.target===box)closeConfirm();});
      box.querySelector('[data-slot-confirm]').onclick=()=>{
        if(clearSaveSlot(id))openSaveSlots(slotDeletedNote(id,getLang()));
        else{closeConfirm();d.querySelector('.save-slot-message').textContent=slotMenuError(getLang());}
      };
      box.querySelector('[data-slot-cancel]').focus();
    });
  },'save-slots-modal');
}

// ---------- ตั้งค่า ----------
/** ปุ่มบันทึกมีภาพแยกไทย/อังกฤษ (ข้อ B) — เรียกทุกครั้งที่เปิดกล่องตั้งค่า
 *  และทุกครั้งที่ภาษาเปลี่ยนระหว่างกล่องเปิดอยู่ (ผูกกับ onLangChange ด้านล่าง) */
function paintSettingsLangAssets(d) {
  for (const button of d.querySelectorAll('[data-home-lang]'))
    button.setAttribute('aria-pressed', String(button.dataset.homeLang === getLang()));
  const en = getLang() === 'en';
  const save = d.querySelector('#s-save-img'); if (save) save.src = en ? 'img/ui/icon-save-eng.webp?v=dr1b1-icons' : 'img/ui/icon-save-th.webp?v=dr1b1-icons';
}

/** ข้อ B ชุด 15 — กล่องมืดขอบทอง ตามม็อกอัป UI3-menu-*.jpg
 *  เปิดจากหน้าเมนูแรก (ยังไม่ started) = เลือกภาษาได้ · เปิดระหว่างเล่น = บ้าน/เริ่มใหม่/บันทึก (B.4) */
function openSettings() {
  const inGame = started;
  modal(`<div class="settings-head">
      <img class="settings-gear" src="img/ui/icon-setting2.webp?v=dr1b1-icons" alt="">
      <span class="settings-title-pill" data-t="settings.title"></span>
      <button class="settings-close" data-close aria-label="close">${CLOSE_IMG}</button>
    </div>

    ${!inGame ? `<div id="home-language" role="group" aria-labelledby="s-language-label">
      <span id="s-language-label" data-t="settings.language"></span>
      <div class="settings-gfx-options">
        <button type="button" class="settings-gfx-opt" lang="th" data-home-lang="th">ไทย</button>
        <button type="button" class="settings-gfx-opt" lang="en" data-home-lang="en">English</button>
      </div>
    </div>` : ''}
    <div class="settings-row" data-off="${AUDIO.bgmOn === false}">
      <button type="button" id="s-bgm-toggle" class="settings-row-icon settings-row-toggle" aria-pressed="${AUDIO.bgmOn === false}"
        data-t-title="settings.musicToggle" data-t-aria="settings.musicToggle" aria-label="${esc(t('settings.musicToggle'))}" title="${esc(t('settings.musicToggle'))}"><img src="img/ui/${AUDIO.bgmOn === false ? 'icon-music-close' : 'icon-music'}.webp?v=dr1b1-icons" alt=""></button>
      <div class="settings-row-body">
        <label for="s-bgm"><span data-t="settings.music"></span><output for="s-bgm" id="s-bgm-value">${Math.round(AUDIO.bgm * 100)}%</output></label>
        <input type="range" id="s-bgm" min="0" max="100" value="${Math.round(AUDIO.bgm * 100)}">
      </div>
    </div>
    <div class="settings-row" data-off="${AUDIO.sfxOn === false}">
      <button type="button" id="s-sfx-toggle" class="settings-row-icon settings-row-toggle" aria-pressed="${AUDIO.sfxOn === false}"
        data-t-title="settings.soundsToggle" data-t-aria="settings.soundsToggle" aria-label="${esc(t('settings.soundsToggle'))}" title="${esc(t('settings.soundsToggle'))}"><img src="img/ui/${AUDIO.sfxOn === false ? 'icon-sound-close' : 'icon-sound'}.webp?v=dr1b1-icons" alt=""></button>
      <div class="settings-row-body">
        <label for="s-sfx"><span data-t="settings.sounds"></span><output for="s-sfx" id="s-sfx-value">${Math.round(AUDIO.sfx * 100)}%</output></label>
        <input type="range" id="s-sfx" min="0" max="100" value="${Math.round(AUDIO.sfx * 100)}">
      </div>
    </div>
    <div class="hint" data-t="settings.audioHint"></div>

    <label class="settings-row cam-row" for="s-cam">
      <span data-t="settings.camera"></span>
      <input type="checkbox" id="s-cam" ${camera.enabled ? 'checked' : ''}>
    </label>
    <div class="hint" data-t="settings.cameraHint"></div>
    <label class="settings-row cam-row" for="s-weather">
      <span data-t="settings.weather"></span>
      <input type="checkbox" id="s-weather" ${weatherEnabled() ? 'checked' : ''}>
    </label>

    <!-- GFX-1110 -->
    <div class="settings-gfx" role="radiogroup" aria-labelledby="s-gfx-label">
      <span id="s-gfx-label" class="settings-gfx-label" data-t="settings.graphics"></span>
      <div class="settings-gfx-options">
        ${GRAPHICS_MODES.map(m => `<button type="button" role="radio" class="settings-gfx-opt" data-gfx="${m}" aria-checked="${getGraphicsMode() === m}" data-t="settings.graphics.${m}"></button>`).join('')}
      </div>
    </div>
    <div class="hint settings-gfx-hint" id="s-gfx-hint" aria-live="polite"></div>

    <div class="settings-actions">
      ${inGame ? `<div class="settings-action-wrap"><button id="s-home" class="settings-square" data-t-title="settings.home" data-t-aria="settings.home" aria-label="home">
          <img src="img/ui/icon-home.webp?v=dr1b1-icons" alt=""></button><small data-t="settings.home"></small></div>
        <div class="settings-action-wrap"><button id="s-restart" class="settings-square" data-t-title="settings.restart" data-t-aria="settings.restart" aria-label="restart">
          <img src="img/ui/icon-restart.webp?v=dr1b1-icons" alt=""></button><small data-t="settings.restart"></small></div>` : ''}
      <div class="settings-action-wrap"><button id="s-save" ${inGame?'':'disabled'} class="settings-square settings-square--save" data-t-aria="settings.save" aria-label="save">
        <img id="s-save-img" src="img/ui/icon-save-th.webp?v=dr1b1-icons" alt="">
      </button><small data-t="settings.save"></small></div>
    </div>
    <div class="hint" id="s-saved-hint" style="text-align:center;min-height:1.4em"></div>`,
    d => {
      applyI18n(d);
      paintSettingsLangAssets(d);
      if (!inGame) bindHomeLanguage(d);

      const bind = (id, key) => {
        const r = d.querySelector(id);
        r.oninput = () => { AUDIO[key] = r.value / 100; d.querySelector(id + '-value').textContent = r.value + '%'; syncBgm(); };
        r.onchange = () => { saveAudio(); if (key === 'sfx') sfx('stamp'); };
      };
      bind('#s-bgm', 'bgm'); bind('#s-sfx', 'sfx');
      // F2 ข้อ 7 — ไอคอนหน้าแถบเลื่อนเป็นปุ่มปิด/เปิดเสียงเพลงและเสียงเอฟเฟกต์แยกกัน (เก็บใน AUDIO → localStorage 'avegee.audio')
      const bindToggle = (id, key, onIcon, offIcon) => {
        const b = d.querySelector(id), img = b.querySelector('img'), row = b.closest('.settings-row');
        b.onclick = () => {
          AUDIO[key] = AUDIO[key] === false;           // เปิด↔ปิด
          const off = AUDIO[key] === false;
          img.src = `img/ui/${off ? offIcon : onIcon}.webp?v=dr1b1-icons`; b.setAttribute('aria-pressed', String(off)); row.dataset.off = String(off);
          syncBgm(); saveAudio(); drawMute();
          if (!off && key === 'sfxOn') { unlock(); sfx('stamp'); }
        };
      };
      // GFX-1110: graphics mode, takes effect on the next frame
      const paintGfx = () => {
        const cur = getGraphicsMode();
        d.querySelectorAll('[data-gfx]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.gfx === cur)));
        const hint = d.querySelector('#s-gfx-hint'); if (hint) hint.textContent = t(`settings.graphics.${cur}Hint`);
      };
      d.querySelectorAll('[data-gfx]').forEach(b => b.onclick = () => { if (setGraphicsMode(b.dataset.gfx)) { sfx('stamp'); paintGfx(); } });
      paintGfx();
      d._gfxPaint = paintGfx;
      d.querySelector('#s-weather').onchange=e=>setWeatherEnabled(e.currentTarget.checked);
      d.querySelector('#s-cam').onchange = e => { camera.setEnabled(e.currentTarget.checked); sfx('stamp'); };   // M1: battle / interrogation camera effects
      bindToggle('#s-bgm-toggle', 'bgmOn', 'icon-music', 'icon-music-close');
      bindToggle('#s-sfx-toggle', 'sfxOn', 'icon-sound', 'icon-sound-close');
      const savedHint = d.querySelector('#s-saved-hint');
      d.querySelector('#s-save').onclick = () => {
        if (!started || !g.save()) {savedHint.textContent=slotMenuError(getLang());return;}
        sfx('stamp'); savedHint.textContent = t('settings.saved');
      };

      if (inGame) {
        d.querySelector('#s-home').onclick = () => goMenu();
        // เริ่มใหม่ระหว่างเล่น — ต้องมีกล่องยืนยันในเกม ห้ามใช้ confirm() ของเบราว์เซอร์ (ข้อ B.4)
        d.querySelector('#s-restart').onclick = () => {
          modal(`<h2>${esc(t('settings.restart.confirmTitle'))}</h2>
            <p style="line-height:var(--leading-body);font-size:var(--text-sm)">${esc(t('settings.restart.confirmBody'))}</p>
            <div class="row"><button data-close>${esc(t('settings.restart.confirmCancel'))}</button>
              <button class="gold" id="rgo" style="border-color:var(--destructive);background:var(--destructive)">${esc(t('settings.restart.confirmOk'))}</button></div>`,
            d2 => d2.querySelector('#rgo').onclick = () => {
              if (!clearSave(g.saveSlot)) return showSaveSlotError();
              saveAt=Infinity;g.saveSlot=null;
              sessionStorage.setItem('avegee.fresh', '1');
              location.reload();
            });
        };
      }
    }, 'settings-modal');
}
onLangChange(() => { const d = $('#dlg'); if (d && d.open) { paintSettingsLangAssets(d); d._gfxPaint?.(); } });

// ฉากเปิดต้องมาก่อน refresh() — ไม่งั้น drawCoach จะเปิดโมดัลบทที่ 1 ทับ แล้วบทที่ 1 หายไปเลย
const titleAudioReady = primeAudio(['bgm-title']); // ให้ path พร้อมก่อนจังหวะแตะ (สำคัญกับ Brave)
// preload.js downloads the music completely before boot-ready, including on iOS.
const FRESH = sessionStorage.getItem('avegee.fresh');
sessionStorage.removeItem('avegee.fresh');
const enterGate = $('#enter-gate');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
$('#splash-skip').onclick = () => revealTitle();
splashVideo.addEventListener('ended', () => revealTitle(true), { once:true });   // เล่นจบ = dissolve ช้า เข้าปก v4
splashVideo.addEventListener('error', () => revealTitle(), { once:true });
function playSplash() {
  if (splashDone) return;
  if (reducedMotion) return revealTitle();
  splashEl.classList.add('playing');
  if (splashVideo.error) revealTitle();
  else splashVideo.play().catch(() => revealTitle());
  setTimeout(() => revealTitle(), 25000); // วิดีโอ 19 วิ เล่นจนจบเอง · 25 วิ = สำรองถ้าค้าง (ยังมีปุ่มข้ามด้วย)
}
function enterFromTap() {
  enterGate.hidden = true;
  sessionStorage.setItem('avegee.audioUnlocked', '1');
  unlock();
  bgm('bgm-title');
  playSplash();
}
$('#enter-button').onclick = enterFromTap;
async function afterBoot() {
  if (FRESH) return;
  await titleAudioReady;
  if (navigator.userActivation?.hasBeenActive || sessionStorage.getItem('avegee.audioUnlocked') === '1') {
    unlock();
    if (await bgm('bgm-title')) return playSplash();
  }
  enterGate.hidden = false;
}
if (document.documentElement.dataset.bootReady === 'true' || !$('#boot')) afterBoot();
else addEventListener('avegee:boot-ready', afterBoot, { once:true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {pauseWhenLeaving();if(started)g.save();}
  if (!document.hidden) setTimeout(showAutoPause, 0);
});
updatePlay();
buildTitle();
applyI18n(document); document.documentElement.removeAttribute('data-en-boot'); // ข้อ C1 — ทา i18n ทั้งจอครั้งแรกตอนบูต (HUD/แผงต่างๆ)
if (FRESH && !enterSaveSlot(readActiveSlot())) revealTitle();              // เพิ่งกด "เริ่มใหม่" มา ไม่ต้องกลับไปหน้าปกอีกรอบ
else refresh();                          // วาดแผงไว้ใต้หน้าปก จะได้ไม่กระพริบตอนกดเริ่ม
addEventListener('pagehide',()=>{if(started)g.save();});

/** ฉากเปิด — พญายมมาบ่น มอบหมายงาน แนะนำคนสองคนที่เหลือ แล้วยัดเบี้ยกรรมให้ก้อนหนึ่ง
 *  โผล่เฉพาะเกมใหม่ ไม่ใช่ทุกครั้งที่เปิดหน้าเว็บ (เดิมเด้งทุกครั้งแม้โหลดเซฟเก่า) */
function openIntro(fromTitle = false) {
  const en = getLang() === 'en';
  const pages = [
    { title:'สามร้อยปีที่ไม่มีใครอยากพูดถึง', art:'scene', line:'โซนสุวรรณภูมิเคยมีผู้คุมสิบสองคน ตอนนี้เหลือสองคน และสำนวนที่ยังไม่มีใครกล้าเปิดอ่าน' },
    { title:'งานแรกของลูกพญายม', art:'hero-boss', line:'“เจ้าจะไม่ตัดสินจากหน้าตา จากคำร่ำลือ หรือจากความโกรธของตัวเอง” พ่อวางตรายมบาทลงในมือยมบาทน้อย' },
    { title:'แฟ้มเล่มแรก', art:'crew-nira', line:'“นิราจะอ่านสำนวนให้ท่าน และแค่คอยช่วยอยู่ด้านหลัง” พ่อแนะนำก่อนให้นิราเปิดแฟ้ม นิราอ่านเพียงสิ่งที่คนบนโลกเห็น บางวิญญาณดูดี บางวิญญาณดูร้าย แต่สิ่งที่ซ่อนอยู่จะปรากฏก็ต่อเมื่อเจ้าสอบสวน' },
    { title:'คำตัดสินเดินได้', art:'hero-yama', line:'เมื่อออกหมาย ยมทูตจะพาวิญญาณไปยังสถานที่ที่เจ้าสร้างไว้ ตัดสินให้ตรงกรรมและตรงวาระ เพราะทุกคำสั่งมีผลตามมา' },
    { title:'กฎข้อเดียวที่ห้ามลืม', art:'hero-boss', line:en ? `“Punishment beyond what a soul deserves never disappears. It goes on the judge’s own ledger.” Father hands you ${BAL.startCoin} Karma coins and leaves you to hear your first case.` : `“ทัณฑ์ที่เกินกรรมไม่ได้หายไปไหน มันกลับมาอยู่ในบัญชีของผู้ตัดสิน” พ่อให้ ${BAL.startCoin} เบี้ยกรรม แล้วปล่อยให้เจ้ารับสำนวนแรก` },
  ];
  let page = 0;
  const paint = () => {
    const p = pages[page], image = `img/intro-panel-0${page + 1}-v2.webp`;
    dlg.innerHTML = `<div class="intro-comic" role="region" aria-label="${en ? `Prologue, page ${page + 1} of ${pages.length}` : `เรื่องเปิดเกม หน้า ${page + 1} จาก ${pages.length}`}">
      <div class="intro-comic-frame">
        <img src="${image}" alt="" onerror="this.onerror=null;this.src='${artUrl(p.art)}'">
        <div class="intro-comic-head"><span>${en ? 'Avegee · Prologue' : 'อเวจี · บทนำ'}</span><span>${page + 1} / ${pages.length}</span></div>
      </div>
      <div class="intro-comic-caption"><h2>${esc(tx(p.title))}</h2><p>${esc(tx(p.line))}</p></div>
      <div class="intro-comic-controls"><button id="intro-skip">${en ? (fromTitle ? 'Close prologue' : 'Skip prologue') : fromTitle ? 'ปิดบทนำ' : 'ข้ามบทนำ'}</button><button class="gold" id="intro-next">${en ? (page + 1 === pages.length ? (fromTitle ? 'Back to menu' : 'Accept assignment') : 'Next page →') : page + 1 === pages.length ? (fromTitle ? 'กลับหน้าเมนู' : 'รับงาน') : 'หน้าถัดไป →'}</button></div>
    </div>`;
    prepareComicImages(dlg);
    dlg.querySelector('#intro-skip').onclick = () => dlg.close();
    dlg.querySelector('#intro-next').onclick = () => { if (++page === pages.length) dlg.close(); else paint(); };
  };
  if (!fromTitle) pauseForDlg();
  openDlg('intro-comic-dialog');
  paint();
}


window.G = g;
window.__gateScene = playGateScene; window.__ryujinScene = playRyujinScene; window.__cerberusScene = playCerberusScene; window.__bossPier = openBossPier;   // T5'/4: Playwright handle - the end of the border walk without walking it (like window.__camera)
window.__caveScene = playCaveScene; window.__frontierWalk = openFrontierWalk; window.__borderWalk = openDungeon;   // SF1: Playwright handle - opens the real frontier walk screen (the gate itself is far from the spawn); everything after (walk, fight button, battle) is the player's own path
window.__sceneToClient = (x, y) => {   // Playwright: จุดบนฉาก → พิกัดหน้าจอ (ตรงข้ามกับ toScene)
  const v = mapCam.viewport, r = cv.getBoundingClientRect();
  return v?.sx ? [r.left + (x * v.sx + v.tx) / v.width * r.width, r.top + (y * v.sy + v.ty) / v.height * r.height]
    : [r.left + x / SCENE.w * r.width, r.top + y / SCENE.h * r.height];
};
window.__camera = camera;     // M1: debug / Playwright handle (like window.G)

// Shared station copy names the local reaper who receives lotus offerings.
function lotusKeeperName() {
  return txName(crewName(CREW.find(c => c.k === 'boon'), g.zone));
}
function stationCopy(text) {
  const copy = tx(text);
  if (getLang() !== 'en' || !copy.includes('Boon')) return copy;
  return copy.replace(/\bBoon\b/g, lotusKeeperName());
}

// Review pages use the same production dialogs with isolated in-memory saves.
export {openHelp,openQuests,openOwnerQuests,talkTo,openBattle,openDungeon,openHarbour,openBorder,openTrial,openNiraOffice,startPlay,openMerchant,openStation};
