import {storyEncounterRole} from './story-progression.js';
import { t } from './i18n.js';
import { txName } from './story-en.js';
/** Captured bosses have a separate docket: ordinary spirit queues and rewards are untouched. */
import { STATIONS, SPOTS, FRONTIER, CREW, ZONE_EVENTS, isFrontierBreachEvent } from './data.js';
import { findPath, nearestWalk } from './walk.js?v=k1d';
import { pathWalkPose, pathLength } from './escort.js';
import { AKURA_TRIAL } from './z2-events.js';
import { WEST_TRIAL } from './z3c-frontier.js';   // T7/2: Zone 3's border boss Valdric is tried the same way
import { CYBER_TRIAL } from './z4d-trojan.js';
export const JUSTICE_PHASES = ['capture','dais','trial','escort','punishment','sentenceScene','return','aftermath','released'];
// Z1-EVENTS (owner 13 Nov 2026): Zone 1's border boss is tried in the real trial arena with the answer locked by the mirror, and the
// walk to the dais / the punishment / the release are cutscenes (no small form, no escort walk on the map - owner e5 e6 e7).
//   capture --story ARENA_STORY.toDais--> dais -> trial --sentence--> aftermath --stories punished, released--> released
export const ARENA_STORY = Object.freeze({ toDais:'frontier-th-boss-to-dais', punished:'frontier-th-boss-punished', released:'frontier-th-boss-released' });
// Z2-EVENTS (owner 14 Nov 2026): Zone 2's border boss Akura is tried the same way - the answer is locked by the mirror, here the exercise yard at middle strength (AKURA_TRIAL).
export const ARENA_STORIES = Object.freeze({ th:ARENA_STORY, asia:Object.freeze({ toDais:'frontier-asia-boss-to-dais', punished:'frontier-asia-boss-punished', released:'frontier-asia-boss-released' }),
  west:Object.freeze({ toDais:'frontier-west-boss-to-dais', punished:'frontier-west-boss-punished', released:'frontier-west-boss-released' }),
  cyberhell:Object.freeze({ toDais:'frontier-cyberhell-boss-to-dais', punished:'frontier-cyberhell-boss-punished', released:'frontier-cyberhell-boss-released' }) });
const arenaStories = c => ARENA_STORIES[c?.zone] || ARENA_STORY;
const arenaDocket = (zone, role, final) => !final && Object.hasOwn(ARENA_STORIES, zone) && role === 'frontier';
const arenaTrials = Object.freeze({ asia:AKURA_TRIAL, west:WEST_TRIAL, cyberhell:CYBER_TRIAL });
export const bossArenaTrial = c => c?.arena ? arenaTrials[c.zone] : null;
/** After a reload: a docket waiting on a cutscene that is no longer queued must not hang. */
export function reconcileArenaDocket(g) {
  const c = bossJusticeCase(g); if (!c?.arena) return;
  const queued = key => g.storyQueue?.some(p => p.key === key), st = arenaStories(c);
  if (c.phase === 'capture' && !queued(st.toDais)) { if (g.storySeen?.[st.toDais]) c.phase = 'dais'; else g.queueStory(st.toDais); }
  if (c.phase === 'aftermath' && !queued(st.released)) {
    if (g.storySeen?.[st.released]) releaseBoss(g);
    else { g.queueStory(st.punished); g.queueStory(st.released); }
  }
}
export function initializeBossJustice(g, saved = g.bossJustice) {
  const state = saved?.version === 1 ? structuredClone(saved) : {version:1, active:null, ledger:{}};
  state.ledger ||= {};
  for(const entry of Object.values(state.ledger))entry.encounterRole ||= entry.final?'final':entry.frontierBoss?'frontier':String(entry.art).startsWith('zone-boss')?'ruler':'ordinary';
  // Z1-EVENTS (owner 14 Nov 2026): a zone boss (the "ruler": Zone 1 Yommathat, Zone 2, Zone 3) is NOT tried - the existing boss-guide system (boss-guides.js) takes over:
  // praise -> he waits at the border gate -> welcome -> follows -> farewell at the next land. Only border bosses go to the court. A save that is
  // still holding him at the court is moved on to "waiting at the border" (boss-guides.js bossGuideWaiting) and keeps every other bit of progress.
  // FB6-EV15 (owner 23 Dec 2026): the same for a save held in the court after the 10-wave trial - that duel is not tried, so the docket is closed
  // where it stands (the boss, the station and the road come back) and its court scenes leave the queue: nothing waits for a verdict.
  for (const [id, entry] of Object.entries(state.ledger)) {
    const trial = isTrialDocket(id);
    if ((entry.encounterRole !== 'ruler' && !trial) || entry.final || entry.phase === 'released') continue;
    if (trial && state.active === id) {
      const scenes = Object.values(arenaStories(entry));
      g.storyQueue = (g.storyQueue || []).filter(p => !scenes.includes(p.key));
    }
    for (const key of entry.courtResources?.temporary || []) g.stations = (g.stations || []).filter(st => st.def?.k !== key);     // the requisitioned chamber goes back
    for (const held of entry.courtResources?.construction || []) { const st = g.stations?.find(x => x.def?.k === held.key); if (st) { st.build = held.build; st.buildWait = held.buildWait; } }
    entry.phase = 'released'; entry.elapsed = 0; entry.migratedNoTrial = true;
    if (state.active === id) state.active = null;
  }
  if (!state.ledger[state.active] || !JUSTICE_PHASES.includes(state.ledger[state.active].phase)) state.active=null;
  g.bossJustice=state;
  // Station snapshots omit court-only flags. Keep requisitions on the persisted
  // docket so a reload cannot turn a temporary chamber into a free building.
  const active=state.ledger[state.active];
  if(active&&active.zone===g.zone&&active.phase!=='released'){
    for(const key of active.courtResources?.temporary||[]){
      const st=g.stations?.find(s=>s.def.k===key);if(st)st.bossCourtTemporary=true;
    }
    for(const held of active.courtResources?.construction||[]){
      const st=g.stations?.find(s=>s.def.k===held.key);
      if(st)st.bossCourtConstruction={build:held.build,buildWait:held.buildWait};
    }
  }
  return state;
}
/** A docket opened for the 10-wave frontier trial (only saves made before 23 Dec 2026 have one): `<zone>:<challenge event>`, plus `:2`... */
function isTrialDocket(id) {
  const [zone, key] = id.split(':');
  return (ZONE_EVENTS[zone] || []).some(ev => ev.challenge && ev.k === key);
}
export function bossJusticeCase(g) { return g.bossJustice?.ledger?.[g.bossJustice.active] || null; }
export function bossJusticeActive(g) { const c=bossJusticeCase(g);return !!c && c.phase!=='released'; }
export function bossJusticePending(g,zone) { return Object.values(g.bossJustice?.ledger||{}).some(c=>c.zone===zone&&c.phase!=='released'); }
export function queueBossJustice(g,b,{final=false}={}) {
  const zone=b.zone||g.zone,
    frontier=b.kind==='frontierBreach'||b.kind==='zoneEvent'&&isFrontierBreachEvent(zone,b.eventKey);
  // FB6-EV15 (owner 23 Dec 2026): the second fight with a border boss (the 10-wave trial) is a duel - nobody is arrested, tried or punished for it.
  if(!final&&b.kind==='zoneEvent'&&b.challenge&&(ZONE_EVENTS[zone]||[]).some(ev=>ev.k===b.eventKey&&ev.challenge))return false;
  if(b.over!=='win'||(!final&&b.kind!=='zoneBoss'&&b.eventKey!=='thBorderBoss'&&!frontier))return false;
  // Z1-EVENTS (owner 14 Nov 2026): zone bosses (rulers) are never put on the dais - the boss-guide system handles them. Only border bosses are tried (and the final boss, which has its own path).
  if(!final&&storyEncounterRole(b)==='ruler')return false;
  const state=g.bossJustice||initializeBossJustice(g),role=storyEncounterRole(b),base=final?'final:cyberhell':`${zone}:${role==='ruler'?'ruler':b.eventKey||'frontierBreach'}`;
  // A named boss answers to the court once. Rematches may still be fought,
  // but a fresh battle object must not bypass the persistent court ledger.
  if(state.active || b.justiceDocket || state.ledger[base] || role==='ruler'&&zone==='th'&&state.ledger['th:frontier']?.encounterRole==='ruler')return false;
  let id=base,attempt=1;while(state.ledger[id])id=`${base}:${++attempt}`;
  b.justiceDocket=id;
  const boss=b.foes?.find(f=>f.boss)||b.foes?.find(f=>String(f.sp).includes('boss-frontier'));
  const courtResources={temporary:[],construction:[]};
  const arena=arenaDocket(zone,role,final),toDaisSeen=!!g.storySeen?.[arenaStories({zone}).toDais];
  const cyberTrial=arena&&zone==='cyberhell'?CYBER_TRIAL:null;
  const stations=bossJusticeStations(g);
  if(cyberTrial?!stations.some(st=>st.def.k===cyberTrial.station):!stations.length){
    const wanted=cyberTrial?.station||(zone==='asia'?'lan':'krata');
    const missing=d=>!g.stations.some(st=>st.def.k===d.k);
    const chamber=d=>!d.heaven&&!['tea','sala','krajok','tarang'].includes(d.k);
    const def=STATIONS.find(d=>d.k===wanted&&missing(d))||
      (!cyberTrial&&(STATIONS.find(d=>d.k==='krata'&&missing(d))||STATIONS.find(d=>chamber(d)&&missing(d))));
    if(def){g.stations.push({def,slots:[],crewK:null,intensity:cyberTrial?.intensity??3,build:0,repair:0,fire:0,bossCourtTemporary:true});courtResources.temporary.push(def.k);}
    else {
      const held=g.stations.find(st=>cyberTrial?st.def.k===wanted:chamber(st.def));
      if(held){held.bossCourtConstruction={build:held.build||0,buildWait:!!held.buildWait};courtResources.construction.push({key:held.def.k,...held.bossCourtConstruction});held.build=0;held.buildWait=false;}
    }
  }
  const throne=SPOTS.throne;
  const c={id, encounterRole:final?'final':storyEncounterRole(b), frontierBoss:!!frontier, zone:b.zone||g.zone, name:boss?.who||boss?.name||b.who, art:boss?.sp||b.sp||'zone-boss', final, ...(arena?{arena:true}:{}), phase:final||arena&&!toDaisSeen?'capture':'dais', elapsed:0,
    asked:false, mirror:false, pick:{station:null,crew:null,intensity:null}, courtResources,
    dais:[throne.x,throne.y+55], suspendedRoute:g.zoneTravel?.active?structuredClone(g.zoneTravel.active):null};
  state.ledger[id]=c;state.active=id;
  if(g.zoneTravel)g.zoneTravel.active=null;
  Object.assign(g.player,{x:throne.x-45,y:throne.y+20,path:null,tx:null,ty:null});
  g.huntMob=false;g.bossPending=false;
  if(arena&&!toDaisSeen)g.queueStory?.(arenaStories({zone}).toDais);
  return true;
}
export function bossJusticeCrew(g) {
  const owned=(g.crew||[]).filter(c=>!c.reader&&!c.self&&c.k!=='nira');
  const taan=CREW.find(c=>c.k==='taan');
  if(bossArenaTrial(bossJusticeCase(g))===CYBER_TRIAL&&!owned.some(c=>c.k==='taan'))return [...owned,taan];
  return owned.length?owned:[{...taan,name:'ผู้คุมศาล · ทัณฑ์ (รับหมายชั่วคราว)'}];
}
export function bossJusticeStations(g) {
  // Court temporarily requisitions an existing chamber, including its busy keeper.
  return (g.stations||[]).filter(s=>!s.build&&!s.def.heaven&&!['tea','sala','krajok','tarang'].includes(s.def.k));
}
export function bossJusticeAnswer(g) {
  const dest=bossJusticeStations(g), crew=bossJusticeCrew(g), c=bossJusticeCase(g);
  const trial=bossArenaTrial(c);
  return {station:(dest.find(s=>s.def.k===(trial?trial.station:'krata'))||dest.find(s=>s.def.k==='krata')||dest[0])?.def.k,
    crew:(crew.find(c=>c.k==='taan')||crew[0])?.k,intensity:trial?trial.intensity:5};
}
export function interrogateBoss(g) {
  const c=bossJusticeCase(g);if(!c||!['dais','trial'].includes(c.phase))return false;
  c.phase='trial';c.asked=true;return true;
}
export function mirrorBoss(g) {
  const c=bossJusticeCase(g);if(!c||c.phase!=='trial'||!c.asked)return false;
  // Final boss mirror is court evidence; inventory exhaustion cannot block the ending.
  c.mirror=true;c.answer=bossJusticeAnswer(g);return true;
}
export function sentenceBoss(g,pick) {
  const c=bossJusticeCase(g);if(!c||c.phase!=='trial'||!c.asked)return false;
  const st=bossJusticeStations(g).find(s=>s.def.k===pick.station),crew=bossJusticeCrew(g).find(a=>a.k===pick.crew);
  if(!st||!crew||!Number.isInteger(pick.intensity)||pick.intensity<1||pick.intensity>5)return false;
  const a=bossJusticeAnswer(g);
  if((c.final||c.arena)&&(!c.mirror||pick.station!==a.station||pick.crew!==a.crew||pick.intensity!==a.intensity))return false;
  if(c.arena){
    c.pick={...pick};c.phase='aftermath';c.elapsed=0;
    g.log(`⚖️ ออกหมาย ${c.name} → ${st.def.name} · ผู้คุม ${crew.name} · ความแรง ${pick.intensity}`,'event');
    const arts=arenaStories(c);
    if(g.storySeen?.[arts.released])releaseBoss(g);
    else{g.queueStory(arts.punished);g.queueStory(arts.released);}
    return true;
  }
  c.pick={...pick};c.phase='escort';c.elapsed=0;
  c.destination=[st.def.x,st.def.y];
  const end=nearestWalk(...c.destination)||c.destination;
  c.path=findPath(...c.dais,...end)||[c.dais,end];
  c.escortDuration=Math.max(3000,pathLength(c.path)/.14);
  c.punishmentDuration=3000+pick.intensity*1000;
  g.log(`⚖️ ออกหมาย ${c.name} → ${st.def.name} · ผู้คุม ${crew.name} · ความแรง ${pick.intensity}`,'event');
  return true;
}
export function advanceBossJustice(g,dt) {
  const c=bossJusticeCase(g);if(!c||!['escort','punishment','return'].includes(c.phase)||g.paused||g.battle)return false;
  c.elapsed+=Math.max(0,Math.min(100,dt));
  if(c.phase==='escort'&&c.elapsed>=c.escortDuration){c.phase='punishment';c.elapsed=0;}
  else if(c.phase==='punishment'&&c.elapsed>=c.punishmentDuration){
    c.phase=c.final?'sentenceScene':'return';c.elapsed=0;
    const start=c.path.at(-1),end=nearestWalk(FRONTIER.x,FRONTIER.y)||[FRONTIER.x,FRONTIER.y];
    c.returnPath=findPath(...start,...end)||[start,end];c.returnDuration=Math.max(3000,pathLength(c.returnPath)/.16);
  } else if(c.phase==='return'&&c.elapsed>=c.returnDuration)releaseBoss(g);
  else return true;
  g.save();g.onChange();return true;
}
export function releaseBoss(g) {
  const c=bossJusticeCase(g);if(!c||!['return','sentenceScene','aftermath'].includes(c.phase))return false;
  c.phase='released';c.elapsed=0;g.bossJustice.active=null;
  g.stations=g.stations.filter(st=>!st.bossCourtTemporary);
  for(const st of g.stations)if(st.bossCourtConstruction){Object.assign(st,st.bossCourtConstruction);delete st.bossCourtConstruction;}
  // City return is intentional. The saved route remains on the docket for the next expedition.
  if(c.final){
    g.finalEvent.phase='completed';g.gameCompleted=true;
    g.zoneEvents.cyberhell.cyberFinal='cleared';g.bossCleared.cyberhell=true;g.bossGuarding.cyberhell=false;
    g.queueStory('ending');
    g.over={k:'finalWin',title:'ยมบาทน้อยพิชิตนรกทั้งสี่สาขา',text:'บอสโซน 4 รับคำตัดสินแล้ว ทั้งสี่โซนกลับคืนสู่ความสงบ'};
  } else {
    // FB13-EV4 (owner 27 Dec, e24): a border lord is seen off at his gate - Yama stands there, not back at the dais. ui.js opens the gate court once the
    // windows that follow (release scene, notices) are done; standing at the gate in the town is what a reload or a closed court falls back to.
    if (c.arena) {
      g.bossJustice.gateReturn = c.zone;
      if (g.zone === c.zone) Object.assign(g.player, { x:FRONTIER.x, y:FRONTIER.y, path:null, tx:null, ty:null });
    }
    g.log(`✓ ${c.name} รับทัณฑ์ครบแล้ว ผู้คุมปล่อยกลับไปประจำชายแดน`,'good'); g.refreshZoneEvents?.(c.zone); }   // T8c: events that waited for this court (the record hall of Zone 4) may open now
  return true;
}
export function completeBossJusticeStory(g,key) {
  const c=bossJusticeCase(g);
  // A delayed acknowledgement may be delivered again after a saved trial/escort.
  // Capture is a one-way transition; later sentencing phases must never rewind.
  if(c?.final&&c.phase==='capture'&&key==='ending-capture')c.phase='dais';
  if(c?.arena&&c.phase==='capture'&&key===arenaStories(c).toDais)c.phase='dais';
  if(c?.arena&&c.phase==='aftermath'&&key===arenaStories(c).released)releaseBoss(g);
}
// A captive uses a separate standee. Keep the encounter art on the saved docket.
// FB13-AR2 (owner 27 Dec, e17): a border lord stands before the court empty-handed and untied (frontier-court-*, same canvas and feet as the old
// frontier-bound-* drawing) and is called "awaiting judgment". The name of the function is older than that; only the final boss is still bound.
export function boundFrontierKey(c) {
  return !c.final && (c.arena || c.art === `boss-frontier-${c.zone}`) && Object.hasOwn(ARENA_STORIES, c.zone)
    ? `boss-justice/frontier-court-${c.zone}` : null;
}
export function bossJusticeActors(g) {
  const c=bossJusticeCase(g);if(!c||c.zone!==g.zone||['capture','aftermath','released'].includes(c.phase))return [];
  const motion = c.phase === 'escort' ? pathWalkPose(c.path, c.elapsed / c.escortDuration)
    : c.phase === 'return' ? pathWalkPose(c.returnPath, c.elapsed / c.returnDuration) : null;
  const moving = !!motion?.moving;
  const p = motion ? [motion.x, motion.y] : ['punishment','sentenceScene'].includes(c.phase) ? c.path.at(-1) : c.dais;
  const court=boundFrontierKey(c);
  const actors=[{id:'justice-boss',x:p[0],y:p[1],art:court || c.art,sourceZone:c.zone,name:court?`${txName(c.name)} · ${t('court.awaiting')}`:`${c.name} · ถูกพันธนาการ`,bound:true,moving,motion}];
  if(c.pick.crew)actors.push({id:'justice-keeper',x:p[0]+38,y:p[1]-15,art:`crew-${c.pick.crew}`,name:g.crewOf(c.pick.crew)?.name||'ผู้คุม',moving,motion,sourceZone:c.zone});
  if(['dais','trial'].includes(c.phase))actors.push({id:'justice-nira',x:c.dais[0]+75,y:c.dais[1]-20,art:'crew-nira',name:'นิรา · บันทึกคำตัดสิน',sourceZone:c.zone});
  return actors;
}
