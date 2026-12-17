import { isDemo } from './build-target.js';
import {actorStanding} from './actor-recovery.js';
import { SIDE_CONTENT, KIN_CONTENT, CROSS_ZONE_LINES } from './e1-content.js';
import { CREW, MERCHANT, GUARD_POST, STATIONS, ZONE_ENTRY, ZONES, crewName, guardName } from './data.js';
import { rosterId } from './roster.js';
import { nearestWalk, findPath } from './walk.js?v=k1d';
import { isTownZone } from './zone-skin.js';
import { questBonus, questSkillOf, questNeedsFight } from './quest-rewards.js';
import { unlockQuestSkill } from './combat-skills.js';
import { QUEST_FIGHTS } from './quest-fights.js';
import { FEATHER_ID, FEATHER_NEED, FEATHER_PIT, featherHas, featherLines, featherText } from './feather-quest.js';
const sideRules = [
 ['sqNira','th','nira','swapdoc','cyberBreach'],['sqTaan','asia','taan','chainhand','cyberBreach'],
 ['sqPlerng','west','plerng','hirefire','cyberBreach'],['sqKan','asia','kan','silentman','cyberBreach'],
 ['sqBoon','west','boon','hospice','cyberBreach'],['sqDam','th','dam','campelder','cyberRescue'],
 ['sqMerchant','asia','merchant','smokeheir','cyberRescue'],['sqGuard','th','guard','feudgran','cyberRescue'],
];
const kinRules = [
 ['kinTaan','cyberhell','th','taan','health'],['kinPlerng','cyberhell','th','plerng','holyWater'],
 ['kinKan','cyberhell','th','kan','lotus'],['kinBoonCousin','th','cyberhell','boon','lotus'],
 ['kinBoonGrand','asia','th','boon','lotus'],['kinDamBro','cyberhell','th','dam','food'],
 ['kinDamCousin','th','west','dam','tea'],['kinGuard','cyberhell','th','guard','lotus'],
];
export const SIDE_QUESTS=sideRules.map(([id,zone,npc,caseId,requires])=>({...SIDE_CONTENT.find(c=>c.id===id),id,zone,npc,caseId,requires}));
// QUEST-DAM-B: the merchant's second quest. It has no judgement case and no choice: take it, bring the ash, set the bundle down at the pit (a fight), come back. Words: feather-quest.js (Rae).
const FEATHER_QUEST={id:FEATHER_ID,zone:'asia',npc:'merchant',caseId:null,requires:null,feather:true,kin:false,choices:[],responses:[],dialogue:{},get title(){return featherText().title;}};
/** the step at which a quest ends in a fight (the other fight quests: after the judgement, step 3) */
export const questFightStep=q=>q?.feather?2:3;
export const KIN_QUESTS=kinRules.map(([id,from,to,npc,item])=>({...KIN_CONTENT.find(c=>c.id===id),id,from,to,npc,item,kin:true}));
export const QUESTS=[...SIDE_QUESTS,FEATHER_QUEST,...KIN_QUESTS];
function addItems(g,items){for(const[k,n]of Object.entries(items||{}))g.inventory[k]=(g.inventory[k]||0)+n;}
export function initializeQuests(g,saved={}) {
  g.sideQuests={};
  for(const q of QUESTS){const s=saved.sideQuests?.[q.id];if(s&&typeof s==='object')g.sideQuests[q.id]={
    step:Math.max(0,Math.min(q.kin?3:5,Math.trunc(s.step)||0)),choice:[0,1].includes(s.choice)?s.choice:null,
    done:!!s.done,caseId:s.caseId||null,verdict:s.verdict?structuredClone(s.verdict):null,
    // QUEST-REWARDS: fought = the end-of-quest fight was won · reward = what the closing paid (null on saves made before the reward table)
    ...(s.fought?{fought:true}:{}),...(s.fightLost&&!s.fought?{fightLost:true}:{}),...(s.reward&&typeof s.reward==='object'?{reward:structuredClone(s.reward)}:{})};}
  g.merchantJourney=structuredClone(saved.merchantJourney||{asia:{elapsed:0,arrived:false}});
  // Existing saves already showed the shop. Do not revoke it from a legacy visit.
  if(!saved.e1Version && saved.zone && g.zoneTravel?.visited?.asia)g.merchantJourney.asia={elapsed:90000,arrived:true};
  if(!saved.e1Version && saved.zone)for(const [zone,key]of [['west','westHypnotized'],['cyberhell','cyberRescue']]) {
    if(g.zoneEvents?.[zone]?.[key]==='cleared')g.merchantJourney[zone]={elapsed:0,arrived:true};
  }
  g.questPortsOpened=!!saved.questPortsOpened;
  g.signalChoices={...saved.signalChoices};
  unlockQuestPorts(g);
  grantRetroQuestRewards(g);
}
// QUEST-REWARDS: a quest closed before the reward table existed gets the tier bonus (and the quest's ultimate, if it has one) ONCE when the save loads.
// `reward` is the latch: restoring the same save again, or saving and reloading, never pays twice.
function grantRetroQuestRewards(g){
  for(const q of QUESTS){
    const s=g.sideQuests?.[q.id];
    if(!s?.done||s.reward)continue;
    const bonus=questBonus(q,s),skill=questSkillOf(q.id);
    g.coin+=bonus.coin;addItems(g,bonus.items);
    if(skill)unlockQuestSkill(g,skill);
    s.reward={coin:bonus.coin,order:0,exp:0,items:{...bonus.items},skill:skill||null,retro:true,seen:false};
    if(skill)s.fought=true;
    g.log(`🎁 ภารกิจ “${q.title}” ที่ปิดไปแล้ว ได้รางวัลเพิ่มย้อนหลัง`,'good');
  }
}
/** retro rewards the player has not been told about yet (the UI shows one notice window, then calls ackRetroQuestRewards) */
export const pendingRetroQuestRewards=g=>QUESTS.filter(q=>g.sideQuests?.[q.id]?.reward?.retro&&!g.sideQuests[q.id].reward.seen);
export function ackRetroQuestRewards(g){
  let n=0;for(const q of pendingRetroQuestRewards(g)){g.sideQuests[q.id].reward.seen=true;n++;}
  if(n){g.save();g.onChange();}return n;
}
export function unlockQuestPorts(g){
  if(g.questPortsOpened||!(g.gameCompleted||g.zoneEvents?.cyberhell?.cyberRescue==='cleared')||!g.zoneTravel)return;
  for(const [zone,visited]of Object.entries(g.zoneTravel.visited))if(visited)g.zoneTravel.ports[zone]=true;
  g.questPortsOpened=true;
}
export const questState=(g,id)=>g.sideQuests?.[id]||{step:0,choice:null,done:false};
// Show the current conversation and the chosen reply, never both mutually exclusive replies.
export function questDialogue(g,q){
  const s=questState(g,q.id);
  if(q.feather)return featherLines(g,s);
  if(!q.kin){
    if(q.id==='sqDam'&&s.step>=3&&s.verdict&&!s.verdict.right)return ['ดำ: "ผมไม่ได้โทษท่านครับ แค่อยากบอกให้ท่านรู้ว่า ลุงคนนั้นไม่ได้ทำอะไรผิดเลย"'];
    const lines=[...(q.dialogue[String(Math.min(s.step+1,5))]||[])];
    if(q.id==='sqKan'&&s.step===3&&s.verdict?.privateOpened)lines.unshift('ซาโตริ: "ท่านเปิดเรื่องที่เขายังไม่ได้อนุญาตให้ใครรู้ไปแล้วนะครับ"');
    const reply=q.id==='sqBoon'?(s.choice===0&&s.step===2||s.choice===1&&s.step===3):s.step>=4;
    return reply?[...(q.responses?.[s.choice]||[]),...lines]:lines;
  }
  const choiceAt=q.id==='kinGuard'?2:1;
  const filter=lines=>(lines||[]).flatMap(line=>{
    const branch=line.match(/^\*\*\[(.*?)\]\*\*\s*→\s*(.*)$/);
    if(branch)return q.choices.indexOf(branch[1])===s.choice?[branch[2]]:[];
    if(q.id==='kinBoonGrand'&&/^\((ตามตรง|ขอบคุณ)\)/.test(line))return line.startsWith(s.choice===0?'(ตามตรง)':'(ขอบคุณ)')?[line.replace(/^\([^)]*\)\s*/,'')]:[];
    if(q.id==='kinDamBro'&&/^\((เขียน|ไม่เขียน)\)/.test(line))return line.startsWith(s.choice===0?'(เขียน)':'(ไม่เขียน)')?[line.replace(/^\([^)]*\)\s*/,'')]:[];
    return [line];
  });
  const lines=filter(q.dialogue[Math.min(s.step,2)]);
  if(choiceAt===1&&s.step>=2){
    const branch=q.dialogue[1].filter(line=>line.startsWith('**['));
    return [...filter(branch),...lines];
  }
  return lines;
}
/** zone of the character the quest currently points at (same rule as questTarget, without the walk lookup) */
export const questTargetZone=(g,q)=>{const s=questState(g,q.id);return q.kin?(s.step===1?q.to:q.from):(s.step>=4&&['sqPlerng','sqBoon'].includes(q.id)?'th':q.zone);};
/** zone of the character who gives the quest (the starting point). Hand-off steps point somewhere else: see questTargetZone. */
export const questOwnerZone=q=>q.kin?q.from:q.zone;
const npcHiredIn=(g,npc,zone)=>{
  if(npc==='nira'||npc==='merchant')return true;
  if(zone===g.zone)return npc==='guard'?!!g.guard:(g.crew||[]).some(c=>c.k===npc);
  return !!g.roster?.[rosterId(zone,npc)];
};
/** PART-A (10 พ.ย. 2569, changed 11 พ.ย. by Khun Pae): a quest exists once the character who GIVES it (starting point) is hired.
 *  Nira (follows every branch) and the merchant (not hireable) always count as hired; Taan / Nira given at the start of a branch are in `crew` already.
 *  Other branches are read from the roster (owned actors only), the current branch from `crew` / `guard`. Progress is never deleted. */
export function questCharacterHired(g,q){
  return !!q&&npcHiredIn(g,q.npc,questOwnerZone(q));
}
/** Cross-zone hand-off (kin quests step 1, sqBoon/sqPlerng step 4): the quest stays visible, but the hand-off only works once the receiver in the
 *  destination zone is hired. Returns null when nothing blocks, else {name,zone,zoneName,text} for the journal / tracker. */
export function questHandoffNeed(g,q){
  if(!q||!questCharacterHired(g,q))return null;
  const zone=questTargetZone(g,q);
  if(npcHiredIn(g,q.npc,zone))return null;
  const name=crewName(CREW.find(c=>c.k===q.npc),zone),zoneName=ZONES.find(z=>z.k===zone)?.name||zone;
  return {name,zone,zoneName,text:`ต้องจ้าง${name}ที่${zoneName}ก่อนจึงฝากของได้`};
}
export function questUnlocked(g,q){
  if(isDemo || !q)return false;
  if(!questCharacterHired(g,q))return false;
  if(q.kin)return (g.gameCompleted||g.zoneEvents?.cyberhell?.cyberBreach==='cleared')&&[q.from,q.to].every(z=>g.zoneTravel?.visited?.[z]&&g.zoneTravel?.ports?.[z]);
  if(q.feather)return !!g.sideQuests?.sqMerchant?.done;   // owner 15 Nov: opens after the merchant's first quest is finished
  return g.gameCompleted||g.zoneEvents?.cyberhell?.[q.requires]==='cleared';
}
export function questsPaused(g){
  const phase=g.finalEvent?.phase;
  return !g.gameCompleted && ((phase&&!['locked','completed'].includes(phase))||['pending','active'].includes(g.zoneEvents?.cyberhell?.cyberFinal));
}
export function questTarget(g,q){
  if(q.feather&&questState(g,q.id).step===2){   // the bundle is tied: the target is the ash pit by the frontier (not a person)
    const pit=nearestWalk(...FEATHER_PIT)||FEATHER_PIT;
    return {zone:q.zone,npc:'pit',x:pit[0],y:pit[1],name:featherText().pitName,art:'img/mob-q-ashsmoke.webp'};
  }
  const zone=questTargetZone(g,q);
  const npc=q.npc;
  const actor=npc==='guard'?g.guard:(g.crew||[]).find(c=>c.k===npc);
  const def=CREW.find(c=>c.k===npc);
  let point=npc==='merchant'?[MERCHANT.x,MERCHANT.y]:npc==='guard'?GUARD_POST:
    npc==='nira'?[STATIONS.find(st=>st.k==='sala').x,STATIONS.find(st=>st.k==='sala').y]:[def?.hx||300,def?.hy||380];
  if(zone===g.zone&&actor&&(npc!=='nira'||actorStanding(actor)&&!g.niraRest&&Number.isFinite(actor.x)&&Number.isFinite(actor.y)))point=[actor.x??actor.hx??point[0],actor.y??actor.hy??point[1]];
  if(zone===g.zone)point=nearestWalk(...point)||point;
  return {zone,npc,x:point[0],y:point[1],name:npc==='merchant'?'พ่อค้าควันทอง':npc==='guard'?guardName(zone):npc==='nira'?'นิรา':crewName(def,zone),art:npc==='merchant'?'img/merchant.webp':null};
}
// Current target ownership includes later cross-zone replies; paused quests remain readable.
export function questsForActor(g,npc,zone=g.zone){
  return QUESTS.filter(q=>questUnlocked(g,q)&&!questState(g,q.id).done&&!questHandoffNeed(g,q)).filter(q=>{
    const target=questTarget(g,q);return target.npc===npc&&target.zone===zone;
  });
}
export const questNear=(g,q)=>{const p=questTarget(g,q);return g.zone===p.zone&&(p.npc!=='merchant'||merchantAvailable(g))&&Math.hypot(g.player.x-p.x,g.player.y-p.y)<=150;};
export function questMarkers(g){return QUESTS.filter(q=>questUnlocked(g,q)&&!questState(g,q.id).done&&!questHandoffNeed(g,q)&&!(q.caseId&&questState(g,q.id).step===2)).map(q=>({...questTarget(g,q),id:q.id,title:q.feather&&questState(g,q.id).step===0?featherText().pin:q.title})).filter(p=>p.zone===g.zone);}
function award(g,q,s){
  // Claim latch is written before granting anything. Reload and repeated clicks cannot pay twice.
  if(s.done)return false;s.done=true;
  let coin=0,order=0,items={};const a=s.choice===0;
  if(q.kin){
    coin=q.id==='kinDamCousin'?70:a?100:60;order=q.id!=='kinDamCousin'&&a?8:0;
    items=q.id==='kinDamCousin'?{food:1,tea:1}:a?{}:{[q.item]:q.item==='food'?2:1};
  }else switch(q.id){
    case 'sqNira':coin=a?90:60;order=a?10:0;items=a?{}:{lotus:2};break;
    case 'sqMerchant':coin=a?60:0;items={lotus:a?1:2};break;
    case 'sqDam':
      if(!s.verdict?.right){coin=30;break;}
      coin=a?60:80;items=a?{food:2}:{};
      if(a){const actor=g.roster?.['th:dam'];if(actor){actor.hunger=100;actor.morale=100;}}
      break;
    case 'sqGuard':coin=a?60:80;items=a?{lotus:1}:{};break;
    case FEATHER_ID:coin=0;items={};break;   // everything it pays is the tier row in quest-rewards.js: 60 coins + Phoenix Feather x2 + holy water x1 (+ EXP 30 below)
    default:coin=a?100:60;order=a?8:0;items=a?{}:{[q.id==='sqPlerng'?'holyWater':'lotus']:1};
  }
  // W2 §8.10 permitted fallback for the unavailable direct helper EXP grant.
  const helperExp=q.kin || ['sqTaan','sqPlerng','sqKan','sqBoon'].includes(q.id) ||
    (q.id==='sqDam'&&s.verdict?.right&&a) || (q.id==='sqGuard'&&a);
  if(helperExp)addItems(g,{food:2});
  // QUEST-REWARDS: tier bonus on top of the reward above (table in quest-rewards.js) · the receipt is kept so the closing window and the journal can show it
  const bonus=questBonus(q,s),given={...items};
  if(helperExp)given.food=(given.food||0)+2;
  for(const[k,n]of Object.entries(bonus.items))given[k]=(given[k]||0)+n;
  coin+=bonus.coin;
  g.coin+=coin;g.order=Math.min(100,g.order+order);addItems(g,items);addItems(g,bonus.items);g.gainExp(30,'ภารกิจ');
  s.reward={coin,order,exp:30,items:given,skill:questSkillOf(q.id)&&s.fought?questSkillOf(q.id):null,retro:false};
  g.log(`✓ ${q.title} · ${coin} เบี้ยกรรม · EXP 30${Object.keys(bonus.items).length?' · ได้ของเพิ่ม':''}`,'good');
  if(q.feather){g.discover?.('item','phoenixFeather');g.log(featherText().receipt,'good');}
  return true;
}
/** QUEST-DAM-B: the four steps of "ขนที่ไม่ไหม้" (see feather-quest.js). Each call advances one step, or returns false when the step's condition is not met. */
function advanceFeather(g,q,s){
  if(s.step===0){s.step=1;g.log(`รับภารกิจ: ${q.title}`,'act');return true;}
  if(s.step===1){                                   // the ash: taken from the bag only when the player gives it
    if(!featherHas(g))return false;
    for(const [k,n] of Object.entries(FEATHER_NEED)){g.inventory[k]-=n;if(g.inventory[k]<=0)delete g.inventory[k];}
    s.step=2;g.log('🧳 ส่งเถ้าให้พ่อค้าควันทอง — ได้ห่อเซ่นมาถือไว้','act');return true;
  }
  if(s.step===2){                                   // set the bundle down at the pit: the fight (a lost fight keeps step 2 and the bundle)
    if(g.battle)return false;
    return !!g.startQuestFight(q.id);
  }
  if(s.step===3){s.step=5;return award(g,q,s);}
  return false;
}
export function advanceQuest(g,id,choice=null){
  const q=QUESTS.find(q=>q.id===id);if(!questUnlocked(g,q)||questHandoffNeed(g,q)||(!q.kin&&questsPaused(g))||g.battle||g.over||!questNear(g,q))return false;
  const s=g.sideQuests[id] ||= {step:0,choice:null,done:false};if(s.done)return false;
  if(q.feather){if(!advanceFeather(g,q,s))return false;g.save();g.onChange();return true;}
  const accepting=s.step===0;
  const validChoice=[0,1].includes(choice);
  if(q.kin){
    const needsChoice=q.choices.length>0&&s.step===(id==='kinGuard'?2:1);
    if(needsChoice&&!validChoice)return false;
    if(needsChoice)s.choice=choice;
    s.step++;if(s.step===3)award(g,q,s);
  }else if(s.step===0)s.step=1;
  else if(s.step===1){
    if(q.id==='sqBoon'&&!validChoice)return false;
    if(q.id==='sqBoon')s.choice=choice;
    if(!g.enqueueQuestCase(q.caseId))return false;
    s.caseId=q.caseId;s.step=2;
  }else if(s.step===2)return false;
  else if(s.step===3){
    if(q.id==='sqDam'&&!s.verdict?.right){s.step=5;award(g,q,s);}
    else{
      // QUEST-REWARDS: the three hard quests end in a fight. The fight start keeps step 3; winning (endBattle -> finishQuestFight) moves to step 4.
      // A lost fight keeps the saved choice, so the retry needs no new choice.
      const fight=questNeedsFight(q.id)&&!s.fought,retry=fight&&q.id!=='sqBoon'&&!validChoice&&[0,1].includes(s.choice);
      if(q.id!=='sqBoon'&&!validChoice&&!retry)return false;
      if(fight&&g.battle)return false;
      const before=s.choice;
      if(q.id!=='sqBoon'&&!retry)s.choice=choice;
      if(q.id==='sqMerchant'&&choice===1){if(g.coin<60)return false;g.coin-=60;}
      if(fight){if(!g.startQuestFight(q.id)){s.choice=before;return false;}}
      else s.step=4;
    }
  }else if(s.step===4){s.step=5;award(g,q,s);}
  if(accepting)g.log(`รับภารกิจ: ${q.title}`,'act');
  g.save();g.onChange();return true;
}
/** Called by endBattle() for a questFight. Win: step 3 -> 4 and the quest's ultimate is learned. Lose / flee: nothing is lost, the quest stays at step 3. */
export function finishQuestFight(g,B){
  const q=QUESTS.find(x=>x.id===B.questId),s=g.sideQuests?.[B.questId];
  if(!q||!s||s.done||s.step!==questFightStep(q))return false;
  if(q.feather){   // the bundle fight: no ultimate to learn; win = step 2 -> 3 (go back to the merchant)
    if(B.over!=='win'){s.fightLost=true;g.log(`⚔️ ${QUEST_FIGHTS[q.id].title} ยังไม่สงบ — ตั้งหลักแล้วกลับไปวางห่อเซ่นใหม่ได้`,'bad');g.save();return false;}
    s.fought=true;s.step=3;delete s.fightLost;
    g.log(`⚔️ ทำให้${QUEST_FIGHTS[q.id].title}สงบแล้ว`,'good');g.save();return true;
  }
  // PART-A: a lost / fled fight is remembered (the quest window then offers "สู้อีกครั้ง" instead of the first-time talk button) — the choice and step stay
  if(B.over!=='win'){s.fightLost=true;g.log(`⚔️ ${QUEST_FIGHTS[q.id]?.title||q.title} ยังไม่ยอมไป — ตั้งหลักแล้วกลับไปคุยเพื่อสู้ใหม่ได้`,'bad');g.save();return false;}
  s.fought=true;s.step=4;delete s.fightLost;
  const skill=questSkillOf(q.id);
  g.log(`⚔️ ปราบ${QUEST_FIGHTS[q.id]?.title||'เงา'}ได้แล้ว`,'good');
  if(skill&&unlockQuestSkill(g,skill))g.log(QUEST_FIGHTS[q.id].unlockLog,'good');
  g.save();return true;
}
export function recordQuestVerdict(g,soul,r){
  const q=SIDE_QUESTS.find(q=>q.caseId===soul.case),s=q&&g.sideQuests[q.id];
  if(!s||s.step!==2||s.done)return;
  s.verdict={right:!!r.right,heaven:!!r.heaven,privateOpened:!!soul.privateOpened};s.step=3;
}
export function merchantAvailable(g){
  if(g.zone==='asia')return !!g.merchantJourney?.asia?.arrived;
  return g.zone==='west'?g.zoneEvents?.west?.westHypnotized==='cleared':g.zone==='cyberhell'?g.zoneEvents?.cyberhell?.cyberRescue==='cleared':true;
}
export function merchantRun(g){
  const s=g.merchantJourney?.[g.zone];if(!s?.running)return null;
  const cyberTown=g.zone==='cyberhell'&&isTownZone(g.zone);
  // An interrupted arrival may have serialized a route on the retired map.
  if(cyberTown&&s.z4TownVersion!==3){delete s.path;s.z4TownVersion=3;}
  const start=ZONE_ENTRY.gate;   // T3/3: every zone's merchant arrives from its border gate (west used [230,500] and th [1038,350] - no walkable route from there to the stall)
  const from=nearestWalk(...start)||start,to=nearestWalk(MERCHANT.x,MERCHANT.y)||[MERCHANT.x,MERCHANT.y];
  const path=s.path ||= [from,...(findPath(...from,...to)||[]),to];
  const lengths=path.slice(1).map((v,i)=>Math.hypot(v[0]-path[i][0],v[1]-path[i][1]));
  let left=lengths.reduce((sum,n)=>sum+n,0)*Math.min(1,s.runMs/6000);
  for(let i=0;i<lengths.length;i++){
    if(left<=lengths[i]&&lengths[i]>0){const t=left/lengths[i];if(t>=1-1e-9)return {x:path[i+1][0],y:path[i+1][1]};return {x:path[i][0]+(path[i+1][0]-path[i][0])*t,y:path[i][1]+(path[i+1][1]-path[i][1])*t};}
    left-=lengths[i];
  }
  return {x:to[0],y:to[1]};
}
export function advanceMerchant(g,dt){
  if(g.paused||g.over||g.battle||g.pendingZone||g.storyQueue?.length||!(dt>0))return;
  const s=(g.merchantJourney ||= {})[g.zone] ||= {elapsed:0,arrived:false};
  if(s.arrived)return;
  if(g.zone==='asia'){s.elapsed=Math.min(90000,s.elapsed+dt);if(s.elapsed>=84000){s.running=true;s.runMs=s.elapsed-84000;}if(s.elapsed<90000)return;}
  const ready=g.zone==='asia'?s.elapsed>=90000:g.zone==='west'?g.zoneEvents?.west?.westHypnotized==='cleared':g.zone==='cyberhell'?g.zoneEvents?.cyberhell?.cyberRescue==='cleared':false;
  if(!ready)return;
  if(!s.running){s.running=true;s.runMs=0;}
  if(g.zone!=='asia')s.runMs+=dt;
  if(s.runMs>=6000){s.running=false;s.arrived=true;g.queueStory(`mrun-${g.zone==='cyberhell'?'cyber':g.zone}`);g.save();}
}
export function crossZoneTalk(g,npc){
  if(!['taan','plerng','kan','boon','dam','guard','merchant'].includes(npc))return null;
  const r=(g.talk ||= {seen:{}}).seen;r[`met:${npc}@${g.zone}`]=true;
  const z={th:'th',as:'asia',we:'west',cy:'cyberhell'};
  for(const c of CROSS_ZONE_LINES){
    if(r[`xz:${c.id}`])continue;
    const parts=c.id.split('-');let ok=false;
    if(parts[1]==='mer'&&npc==='merchant'){
      const role=parts[2],second=role==='boon'?'asia':'cyberhell';ok=!!r[`met:${role}@th`]&&!!r[`met:${role}@${second}`];
    }else if(parts[1]===npc){const a=z[parts[2]],b=z[parts[3]],forward=parts[4]==='f';ok=g.zone===(forward?b:a)&&!!r[`met:${npc}@${forward?a:b}`];}
    if(c.id==='xz-guard-as-we-f'&&g.zoneEvents?.west?.westVampireBreach!=='cleared')ok=false;
    if(ok){r[`xz:${c.id}`]=true;g.save();return c.line;}
  }
  g.save();return null;
}
