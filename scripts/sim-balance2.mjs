// BALANCE-2: paired seeded trials through the production battle queue and commands.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ENCOUNTER_BALANCE } from '../src/encounter-balance.js';
import { bossGuideState } from '../src/boss-guides.js';
import { createGame } from '../src/game.js';
import { BATTLE, LEVELS, ZONE_EVENTS, TRAINING_RULES, WEAPON_EFFECT_COOLDOWN } from '../src/data.js';
import { actorFromLegacy, syncRoster } from '../src/roster.js';
import { yamaSkillRemaining } from '../src/yama-cooldown.js';
import { receiveLamp, summonWhy, unlockSummoner } from '../src/lamp.js';
import { COMBAT_SKILLS, recordSkillTraining, skillForActor } from '../src/combat-skills.js';
export const zones = ['th','asia','west','cyberhell'];
export const teamOrder = ['taan','nira','guard','dam','plerng','boon'];
// T8d: the finale has THREE minion waves now. `minion:4` stays in this list only because it is the identity of the recorded BALANCE-2 evidence (30 Oct: 200 scenarios, tests/balance2.test.mjs compares the ids); a new run skips it
export const finalEncounters = ['minion:1','minion:2','minion:3','minion:4','ruler:th','ruler:asia','ruler:west','ruler:cyberhell','boss'];
export const outDir = fileURLToPath(new URL('../output/coordination/2026-10-30-balance2/',import.meta.url));
const seeded = seed => () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
export function scenarios() {
  const cases=[];
  for (const [index,zone] of zones.entries()) for(let size=3;size<=index+4;size++) {
    // Guard is awarded after the Thai breach, never in the preceding border encounters.
    if(zone!=='th'||size===3) for(const kind of ['frontier','breach']) cases.push({zone,size,kind});
    if(zone!=='cyberhell') cases.push({zone,size,kind:'boss'});
    else for(const encounter of finalEncounters) cases.push({zone,size,kind:'final',encounter});
  }
  return cases;
}
export function setup({zone,size,kind,weapon,afterWanthong,encounter,eventKey,moves,fullBreach=false,team,level,teamJudgment,signalChoice='rush'}) {
  const g=createGame();g.save=()=>true;g.onChange=()=>{};g.zone=zone;
  const index=zones.indexOf(zone),kinds=team || teamOrder.slice(0,size-1);
  g.bossCleared=Object.fromEntries(zones.slice(0,index).map(z=>[z,true]));
  g.crew=kinds.filter(k=>k!=='guard').map(k=>actorFromLegacy({k,morale:100},zone));
  g.guard=kinds.includes('guard')?actorFromLegacy({morale:100},zone,'guard'):null;
  g.roster={};syncRoster(g);g.party.members=kinds.filter(k=>k!=='guard');
  g.party.finalMembers=g.crew.map(a=>a.id);g.frontierOf().team=[...g.party.members];
  g.level=level ?? index+2;
  const rank=LEVELS[g.level-1];
  if(!Number.isInteger(g.level)||!rank) throw Error(`invalid hero level ${g.level}`);
  g.hp=g.hpMax=rank.hpMax;g.mp=g.mpMax=rank.mpMax;
  g.inventory={health:Math.ceil(size/2),holyWater:Math.ceil(size/2)};
  g.zoneEvents[zone]=Object.fromEntries(ZONE_EVENTS[zone].map(ev=>[ev.k,'cleared']));
  if(zone==='th'&&kind!=='boss'&&!((kind==='mob'||kind==='soul')&&size>=4))g.zoneEvents.th.frontierBreach='pending';   // T1b: a team of 4 in zone 1 is the one after the breach (the gate keeper has joined)
  else g.zoneEvents.th={...g.zoneEvents.th,frontierBreach:'cleared'};
  g.abilities.bigFire=eventKey!=='asiaOrochi' && (zone!=='th'||kind==='boss');
  g.abilities.teamJudgment=teamJudgment ?? (!!moves&&(zone!=='th'||kind==='boss'));
  if(moves) for(const actor of [...g.crew,g.guard].filter(Boolean)) {
    const skill=skillForActor(actor),records=actor.k==='nira'?g.training.shared:(g.training.zones[zone]||={});
    const record=records[actor.id]||={exp:0,readyAtTick:0,attempts:{}};
    for(const score of [60,80]) {
      recordSkillTraining(record,actor,COMBAT_SKILLS[skill].station,score);
      record.exp += TRAINING_RULES.rewards.find(reward=>reward.score===score).exp;
    }
  }
  if(weapon) { g.weapons.owned[weapon]=true; g.weapons.equipped=weapon; }
  if(afterWanthong) {
    g.zoneCases.th=kind==='boss'?15:13;
    Object.assign(g.zoneEvents.th,{frontierBreach:'cleared',sitaHanuman:'cleared',khunPhaen:'cleared'});
    receiveLamp(g); unlockSummoner(g,'kumanthong');
    g.abilities.bigFire=true;
    if(zone==='asia')g.abilities.flameCharge=true;
  }
  if(kind==='challenge')g.startChallenge();
  else if(kind==='frontier')g.startFrontierBattle({kindIdx:0,level:1,id:'balance2'});
  // T1b: the ordinary single foes - a wandering ghost of the zone's own pool (`mob`) and a resisting spirit at the court (`soul`, 'deserved' 3-6 = HP 54-108 before the zone factor)
  else if(kind==='mob'){const pool=g.zoneDef().mobs;g.mobs.push({id:'sim-mob',x:0,y:0,hp:3,kind:pool[Math.floor(Math.random()*pool.length)]});const ga=g.guardActive;g.guardActive=()=>false;try{g.startMobBattle(g.mobs.length-1);}finally{g.guardActive=ga;}}   // the gate keeper's watch only blocks mobs on the map, not the fight itself
  else if(kind==='soul')g.startBattle({id:900,who:'simulation',name:'simulation',deserved:3+Math.floor(Math.random()*4),resist:true,sp:1});
  else if(kind==='breach'&&fullBreach) {
    const key={th:'frontierBreach',asia:'asiaRageBreach',west:'westVampireBreach',cyberhell:'cyberBreach'}[zone];
    g.zoneEvents[zone][key]='pending';
    if(zone==='th')g.startFrontierBreach();else g.startZoneEvent(key);
  }
  else if(kind==='event') {   // Z2-FIXUP: a single story fight of the zone (ZONE_EVENTS[zone][eventKey]) on its own, the way the player first meets it
    // BOSS-SKILLS: the signal-arc fights (SIGNAL_EVENTS: the border lords met again, hypnotised) need their opening story seen and a choice made; 'rush' = no free stun on the boss (the harder way)
    const sig=ZONE_EVENTS[zone].find(e=>e.k===eventKey);
    if(sig?.colBout) {
      g.home67Joined=true; g.home67={phase:'joined'};
      Object.assign(bossGuideState(g,'west'),{won:true,following:true,farewell:false});
    }
    if(eventKey==='asiaOrochi') g.storySeen['z2-orochi-reveal']=true;
    if(eventKey==='cyberSala') g.inventory.luciferEye=1;
    if(sig?.signal){if(zone!=='cyberhell'){g.zoneEvents.cyberhell={...g.zoneEvents.cyberhell,cyberSignal:'cleared'};for(const [z,k] of [['west','signalWest'],['asia','signalAsia']])if(z!==zone)(g.zoneEvents[z] ||= {})[k]='cleared';}   /* T8c: the order 3 -> 2 -> 1: the zones above must be freed first */g.storySeen[eventKey==='cyberSignal'?'cyber-signal-open':`signal-${zone}-open`]=true;g.signalChoices[eventKey]=signalChoice;}
    g.zoneEvents[zone][eventKey]='pending';g.startZoneEvent(eventKey);
  }
  else if(kind==='breach') {
    const key={th:'frontierBreach',asia:'asiaRageBreach',west:'westVampireBreach',cyberhell:'cyberBreach'}[zone];
    const ev=ZONE_EVENTS[zone].find(e=>e.k===key),wave=ev.waves.length;
    // Isolate the border lord's real final wave, with normal resources after map rest.
    // Full breach attrition is a separate scenario; this never claims to model its earlier waves.
    g.startBattle({id:999,who:'simulation',deserved:4,resist:true});
    const foes=zone==='th'?g.frontierBreachFoes(wave):g.zoneEventFoes(ev,wave);
    Object.assign(g.battle,{kind:zone==='th'?'frontierBreach':'zoneEvent',zone,eventKey:key,wave,foes,selectedFoeId:foes[0].id});
    delete g.battle.balance;g.prepareEncounter();
  } else if(kind==='final') {
    const position=finalEncounters.indexOf(encounter);
    g.finalEvent={version:1,migrationVersion:3,openSeen:true,warpDone:true,phase:encounter==='boss'?'bossReady':'staging',
      minionsCleared:encounter.startsWith('minion:')?position:3,
      rulersCleared:finalEncounters.slice(0,position).filter(e=>e.startsWith('ruler:')).map(e=>e.slice(6)),
      reinforcementsSeen:true,approachSeen:true,duelSeen:true,rewardLedger:{}};
    g.startFinalEncounter(encounter);
  } else if(zone==='th') {g.zoneEvents.th.thBorderBoss='pending';g.startZoneEvent('thBorderBoss');}
  else {g.bossGuarding[zone]=true;g.startZoneBoss('alert');}
  if(!g.battle)throw Error(`cannot start ${zone}/${kind}/${encounter}`);
  const actual = g.battleActors().filter(a => !a.guestGuide).length;
  // The Western breach recruits Van Helsing only when the selected roster
  // has no guard. A guard already selected is included in size.
  const storyGuard = kind === 'breach' && fullBreach &&
    (zone === 'th' || (zone === 'west' && g.guard?.breachGuest === true));
  const expected = size + Number(storyGuard);
  if (actual !== expected) throw Error(`team size ${actual}, expected ${expected}`);
  return g;
}
function choose(g,{moves,attackStyle,teamJudgment=moves,useJudgment=teamJudgment,useStoryPowers=false,useLamp=false,summonWave=2}) {
  const b=g.battle,actor=g.battleActors().find(a=>a.id===b.actorId),hero=actor.id==='you';
  if(actor.k==='summon') return ['helper:move','you'];
  const missing=a=>a.id==='you'?b.youMax-b.youHp:100-a.morale;
  const receiver=g.battleActors().slice().sort((a,c)=>missing(c)-missing(a))[0];
  const skill=skillForActor(actor);
  if(missing(receiver)>=45&&g.inventory.health>0&&!g.battleRecipientWhy('health',receiver.id))return ['health',receiver.id];
  if(hero&&g.mp<24&&g.inventory.holyWater>0&&!g.battleRecipientWhy('holyWater','you'))return ['holyWater','you'];
  if(['boon','nira'].includes(actor.k)&&missing(receiver)>=20) {
    if(moves&&!g.skillWhy(skill,actor))return [skill,receiver.id];
    if(!g.crewHelpWhy(actor))return ['crew:'+(g.isFinalBattle()?actor.id:actor.k),receiver.id];
  }
  if(hero) {
    if(attackStyle==='mixed') b.heroChoices=(b.heroChoices||0)+1;
    if(attackStyle==='melee'||(attackStyle==='mixed'&&b.heroChoices%2))return ['atk','you'];
    if(useJudgment&&!g.skillWhy('teamJudgment',actor))return ['teamJudgment','you'];
    const canCast = (power, cost) => !yamaSkillRemaining(b,power) && g.mp >= cost;
    if(useStoryPowers&&g.abilities.windFan&&b.foes.filter(foe=>foe.hp>0).length>1&&canCast('windFan',BATTLE.mpCost.wind))return ['windFan','you'];
    if((attackStyle || useStoryPowers || !b.simFireUsed) && canCast('fire',BATTLE.mpCost.fire)){
      b.simFireUsed=true;return ['fire','you'];
    }
    if(useStoryPowers&&g.abilities.flameCharge&&canCast('flameCharge',BATTLE.mpCost.charge))return ['flameCharge','you'];
    return ['atk','you'];
  }
  if(useLamp&&b.wave===summonWave&&actor.k==='guard'&&!summonWhy(g,'hanuman',b))return ['summon:hanuman','you'];
  if(!['boon','nira'].includes(actor.k)) {
    if(moves&&!g.skillWhy(skill,actor))return [skill,'you'];
    if(actor.k==='guard'&&!g.guardHelpWhy())return ['guard','you'];
    if(actor.k!=='guard'&&!g.crewHelpWhy(actor))return ['crew:'+(g.isFinalBattle()?actor.id:actor.k),'you'];
  }
  return ['strike','you'];
}
export function simulate(options) {
  options={fullBreach:options.kind==='breach',...options};
  const random=Math.random,now=Date.now;Math.random=seeded(options.seed);Date.now=()=>1800000000000;
  try {
    const g=setup(options),b=g.battle;
    if(options.useLamp) receiveLamp(g);
    if(options.useStoryPowers) Object.assign(g.abilities,{flameCharge:true,windFan:true});
    const initial=b.foes.map(({hp,atk,boss})=>({hp,atk,boss:!!boss}));
    let procs=0,weaponHeal=0,healthUsed=0,swings=0,extraCrit=0,commands=0,actions=0,round=1,completedRounds=0,healing=0,absorbed=0,ultimates=0,summoned=0,lastUlt=b.ultimateLastTurn;
    while(!b.over&&actions<1000) {
      // Z1-EVENTS: the story holds the fight at the border boss's last quarter; the closing move (breach: team move, case 15: fire charge) ends it, whoever's turn it was
      if(b.breachFinale==='ready'){if(b.storyInterlude==='th')g.completeBattleInterlude();if(!g.breachFinaleStrike())throw Error('finale rejected');actions++;g.finishBattleCommand();continue;}
      const turn=g.beginBattleTurns();if(!turn)throw Error('no active turn');
      round=b.turnQueue.round;
      if(turn.side==='foe') {
        if(!g.runEnemyTurn())throw Error('enemy rejected');
        // BATTLE-FX: boss attack counter + cutscene counter (an ultimate sets b.ultimate and moves ultimateLastTurn)
        if(b.ultimate&&b.ultimateLastTurn!==lastUlt){ultimates++;lastUlt=b.ultimateLastTurn;}
      }
      else {
        const [action,recipient]=choose(g,options);
        const preferBoss = !options.preferAdds;
        const first = b.foes.find(foe=>foe.hp>0 && Boolean(foe.boss)===preferBoss);
        const target = first || b.foes.find(foe=>foe.hp>0);
        if(target)g.selectFoe(target.id);
        if(!g.confirmBattleCommand(action,recipient))throw Error(`rejected ${turn.id}/${action}`);
        commands++;
        if(action==='health')healthUsed++;
        if(action==='atk') {
          swings++;
          if(b.weaponCd===WEAPON_EFFECT_COOLDOWN)procs++;
          if(b.weaponNote?.k==='drain')weaponHeal+=b.weaponNote.n;
          if(options.weapon==='fafuen' && b.weaponCd===WEAPON_EFFECT_COOLDOWN)extraCrit++;
        }
        if(action.startsWith('summon:')) summoned++;
        healing+=b.dmg?.healAmount||0;
      }
      absorbed+=(b.dmg?.enemyHits||[]).reduce((sum,h)=>sum+(h.absorbed||0),0);
      actions++;g.finishBattleCommand();g.advanceBattleTime(1000,true);
      if(b.pendingWave) {
        if(!options.fullBreach)throw Error('unexpected additional wave in isolated encounter');
        completedRounds+=round;
        const ok=b.kind==='frontierBreach'?g.advanceFrontierBreachWave():g.advanceZoneEventWave(true);
        if(!ok)throw Error('cannot advance breach');
        if(b.storyInterlude==='west-hypnosis')g.completeBattleInterlude();
      }
    }
    return {...options,...(options.attackStyle ? {swings,extraCrit,commands,procs,weaponHeal,healthUsed} : {}),result:b.over||'timeout',rounds:completedRounds+round,bossRounds:round,actions,healing,absorbed,heroHp:b.youHp,ultimates,firstUltAct:b.ultimateActs?.[0]||0,bossActs:Math.max(0,...b.foes.filter(f=>f.boss).map(f=>f.attacks||0)),
      fallen:(b.absentActors||[]).length,initial,summoned,wave:b.wave,
      clones:b.foes.filter(f=>f.summoned).length,...(options.eventKey==='asiaOrochi' ? {used:b.foes[0].sk?.used||{}} : {}),skillUses:b.foes.reduce((n,f)=>n+Object.values(f.sk?.used||{}).reduce((a,v)=>a+v,0),0)};   // BOSS-SKILLS: summoned foes in the fight / moves the foes played
  } finally {Math.random=random;Date.now=now;}
}
export function run(label='after',count=200) {
  if(label==='before') for(const key of Object.keys(ENCOUNTER_BALANCE))delete ENCOUNTER_BALANCE[key];
  mkdirSync(outDir,{recursive:true});const rows=[];
  for(const scenario of scenarios())for(const moves of [false,true]) {
    const samples=Array.from({length:count},(_,i)=>simulate({...scenario,moves,seed:30000+i}));
    const wins=samples.filter(r=>r.result==='win');
    const mean=(set,key)=>set.length?Number((set.reduce((sum,r)=>sum+r[key],0)/set.length).toFixed(2)):null;
    const row={...scenario,moves,samples:count,wins:wins.length,winRate:100*wins.length/count,
      rounds:mean(samples,'rounds'),winRounds:mean(wins,'rounds'),bossRounds:mean(samples,'bossRounds'),winBossRounds:mean(wins,'bossRounds'),timeouts:samples.filter(r=>r.result==='timeout').length,
      healing:mean(samples,'healing'),absorbed:mean(samples,'absorbed'),initial:samples[0].initial};
    rows.push(row);console.log(JSON.stringify(row));
  }
  const runtimeHashes=Object.fromEntries(['game','data','combat-skills','party-balance','encounter-balance'].map(name=>[name,createHash('sha256').update(readFileSync(new URL(`../src/${name}.js`,import.meta.url))).digest('hex')]));
  writeFileSync(outDir+label+'.json',JSON.stringify({label,count,seedStart:30000,teamOrder,runtimeHashes,rows},null,2)+'\n');
  return rows;
}
if(process.argv[1]===fileURLToPath(import.meta.url))run(process.argv[2]||'after',Number(process.argv[3]||200));
