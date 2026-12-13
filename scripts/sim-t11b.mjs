// First attempts only. Every command, wave transition and result belongs to the game.
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { BATTLE, LEVELS, ZONE_EVENTS, STATIONS, FRONTIER } from '../src/data.js';
import { actorFromLegacy, syncRoster } from '../src/roster.js';
import { bossGuideState } from '../src/boss-guides.js';
import { yamaSkillRemaining } from '../src/yama-cooldown.js';
import { receiveLamp, summonWhy } from '../src/lamp.js';
import { QUEST_FIGHTS } from '../src/quest-fights.js';
import { MINION_WAVES, RULER_ORDER } from '../src/final-event.js';
import { SIGNAL_KEYS, signalStory } from '../src/signal-arc.js';
import { CERBERUS } from '../src/z2b-cerberus.js';
import { Z4G_KEYS } from '../src/seized-keys.js';

export const zones = ['th','asia','west','cyberhell'];
const finals = [...Array.from({length:MINION_WAVES}, (_,i) => 'minion:'+(i+1)),
  ...RULER_ORDER.map(z => 'ruler:'+z), 'boss'];
const base = ['taan','nira'];
const parties = {
  th: [...base,'guard'], asia: [...base,'dam','guard'],
  west: [...base,'dam','plerng','guard'], cyberhell: [...base,'dam','plerng','boon','guard'],
};
// Count team members selected before starting. Production adds the guide and
// the guest Guard, and replaces the selected crew for forced expeditions.
const earlyThai = ['mob','soul','frontier','prisonBreak','devaTest','frontierBreach'];
const trips = ['road','z2Gate','z2Ryujin','z3Cerberus','cyberRescue','thChallenge','asiaChallenge'];
const exceptions = ['dad','yama','practice','asiaPrisonFire'];
const ordinary = ['prisonBreak','westHypnotized','returnGuard'];

export function scenarios() {
  const rows = [];
  for (const [index,zone] of zones.entries()) {
    function add(id, extra = {}) {
      const ev = ZONE_EVENTS[zone].find(e => e.k === id);
      const back = ev?.returnCave || ev?.returnGuard || ev?.signal;
      const trip = trips.includes(id) || !!ev?.colBout;
      const level = back || QUEST_FIGHTS[id] ? 5 : index+2;
      let team = parties[zone];
      if (zone === 'th' && earlyThai.includes(id)) team = base;
      if (zone === 'asia' && ['asiaPrisonFire','asiaDevaTest','asiaWukong','asiaRageBreach','asiaGuardTest'].includes(id))
        team = [...base,'dam'];
      if (id === 'mob') team = team.filter(k => k !== 'guard');
      if (trip || ev?.returnCave || ev?.returnGuard || id === 'z4Lupin') team = ['nira'];
      if (id === 'westHypnotized') team = ['taan'];
      if (['westVampireBreach','cyberBreach'].includes(id)) team = base;
      if ((ev?.signal && zone !== 'cyberhell') || id === 'cyberSala') team = ['nira','guard'];
      if (id === 'sqKan') team = [...base,'kan','guard'];
      if (id === 'sqBoon') team = [...base,'dam','boon','guard'];
      const target = exceptions.includes(id) ? null : ['mob','soul','road'].includes(id) ? [85,100]
        : ordinary.includes(id) || QUEST_FIGHTS[id] || id === 'frontier' || ev?.challenge || id.startsWith('minion:') ? [70,90] : [55,80];
      rows.push({zone,id,level,team,trip,target,...extra});
    }
    for (const id of ['mob','soul','frontier']) add(id);
    if (zone !== 'cyberhell') add('road');
    for (const ev of ZONE_EVENTS[zone]) {
      if (ev.mode === 'story') continue;
      if (ev.k === 'cyberFinal') { for (const id of finals) add(id); continue; }
      add(ev.k);
      if (ev.k === 'westVampireBreach') {
        add(ev.k,{noCombo:true,target:[50,100]});
        add(ev.k,{team:[...base,'dam']});
        add(ev.k,{team:[...base,'dam'],noCombo:true,target:[50,100]});
      }
    }
    if (zone !== 'cyberhell') add('zoneBoss');
    for (const [id,q] of Object.entries(QUEST_FIGHTS)) if (q.zone === zone) add(id);
    for (const id of ['dad','yama','practice']) add(id,{team:[]});
  }
  return rows;
}

function start({zone,id,level,team,trip}) {
  const g = createGame();
  g.save = () => true;
  g.onChange = () => {};
  g.zone = zone;
  const index = zones.indexOf(zone), ev = ZONE_EVENTS[zone].find(e => e.k === id);
  const late = zone === 'cyberhell' || !!(ev?.signal || ev?.returnGuard || ev?.returnCave || QUEST_FIGHTS[id]);
  const early = zone === 'th' && earlyThai.includes(id);
  g.crew = team.filter(k => k !== 'guard').map(k => actorFromLegacy({k,morale:100},zone));
  g.guard = team.includes('guard') ? actorFromLegacy({morale:100},zone,'guard') : null;
  g.roster = {};
  syncRoster(g);
  g.party.members = g.crew.map(a => a.k);
  g.party.finalMembers = g.crew.map(a => a.id);
  g.frontierOf().team = [...g.party.members];
  g.level = level;
  g.hp = g.hpMax = LEVELS[level-1].hpMax;
  g.mp = g.mpMax = LEVELS[level-1].mpMax;
  g.inventory = {health:2,holyWater:2};
  if (ev?.requiresItem) g.inventory[ev.requiresItem] = 1;
  g.bossCleared = Object.fromEntries(zones.slice(0,late ? 3 : index).map(z => [z,true]));
  // Stage prerequisites in memory. This models a fresh attempt, not a campaign save.
  for (const z of zones.slice(0,late ? 4 : index+1)) {
    g.zoneEvents[z] = Object.fromEntries(ZONE_EVENTS[z]
      .filter(e => !e.signal && !e.returnGuard && !e.returnCave && !e.challenge && e.k !== 'cyberFinal')
      .map(e => [e.k,'cleared']));
  }
  if (index >= 2 || late) g.storySeen[CERBERUS.winStory] = true;
  if (early) delete g.zoneEvents.th.frontierBreach;
  if (!early) g.abilities.teamJudgment = true;
  if (late || index > 0 || trip) g.abilities.flameCharge = true;
  if (late || index > 1 || (index === 1 && !['asiaPrisonFire','asiaDevaTest'].includes(id))) g.abilities.windFan = true;
  if (late || index > 1 || (index === 1 && !['asiaPrisonFire','asiaDevaTest','asiaWukong','asiaRageBreach'].includes(id))) g.abilities.bigFire = true;
  if (!early && id !== 'sitaHanuman') receiveLamp(g);
  if (trip) Object.assign(bossGuideState(g,zone === 'cyberhell' ? 'west' : zone),{won:true,following:true,farewell:false});
  if (ev?.signal || ev?.returnGuard || ev?.returnCave) {
    for (const z of zones.slice(index + (ev.returnCave ? 0 : 1))) g.zoneEvents[z][SIGNAL_KEYS[z]] = 'cleared';
    Object.assign(g.player,{x:FRONTIER.x,y:FRONTIER.y});
    if (ev.returnGuard) g.storySeen[Z4G_KEYS.guardStory[zone]] = true;
    if (ev.returnCave) g.storySeen[Z4G_KEYS.caveOpen] = true;
    if (ev.signal) {
      if (zone !== 'cyberhell') g.zoneEvents[zone].returnGuard = 'cleared';
      g.storySeen[signalStory(id,'open')] = true;
    }
  }
  if (ev && !ev.challenge) g.zoneEvents[zone][id] = 'pending';
  if (id === 'mob' || id === 'road') {
    const pool = g.zoneDef().mobs;
    g.mobs.push({id:'sim',x:0,y:0,hp:3,kind:pool[Math.floor(Math.random()*pool.length)],dungeonToken:id === 'road' ? 'sim' : null});
    g.startMobBattle(g.mobs.length-1);
  } else if (id === 'soul') g.startBattle({id:900,who:'sim',name:'sim',deserved:3+Math.floor(Math.random()*4),resist:true,sp:1});
  else if (id === 'frontier') g.startFrontierBattle({kindIdx:g.zoneDef().mobs[0],level:1,id:'sim'});
  else if (id === 'zoneBoss') {
    g.legacyBossGate = zone === 'th';
    g.zoneCases[zone] = 15;
    assert.equal(g.startZoneBoss()?.kind,'zoneBoss');
    assert.ok(g.startBossFight());
  } else if (id === 'practice') {
    g.stations.push({def:STATIONS.find(s => s.k === 'dab')});
    g.startSwordPractice();
  } else if (id === 'dad') g.startDadFight();
  else if (id === 'yama') g.startYamaFight();
  else if (id === 'prisonBreak') g.startPrisonBreak();
  else if (id === 'devaTest') g.startDevaTest();
  else if (id === 'frontierBreach') g.startFrontierBreach();
  else if (ev?.challenge) {
    if (trip) g.zoneTravel.active = {route:zone+':'+zones[index+1]};
    g.startChallenge();
  } else if (QUEST_FIGHTS[id]) {
    g.sideQuests[id] = {step:id === 'sqMerchantFeather' ? 2 : 3,choice:0,done:false,verdict:{right:true,privateOpened:false}};
    assert.ok(g.startQuestFight(id)?.ownerJoined);
  } else if (finals.includes(id)) {
    for (const z of zones) g.zoneEvents[z][SIGNAL_KEYS[z]] = 'cleared';
    g.zoneCases.cyberhell = 15;
    g.zoneEvents.cyberhell.signalClose = 'cleared';
    g.zoneEvents.cyberhell.cyberFinal = 'pending';
    const pos = finals.indexOf(id);
    g.finalEvent = {version:1,migrationVersion:3,openSeen:true,warpDone:true,phase:id === 'boss' ? 'bossReady' : 'staging',
      minionsCleared:Math.min(pos,MINION_WAVES),rulersCleared:RULER_ORDER.slice(0,Math.max(0,pos-MINION_WAVES)),
      reinforcementsSeen:true,approachSeen:true,duelSeen:true,rewardLedger:{}};
    g.startFinalEncounter(id);
  } else g.startZoneEvent(id,ev?.signal ? 'rush' : null);
  assert.ok(g.battle, 'cannot start '+id);
  g.prepareEncounter();
  return g;
}

function choose(g,noCombo) {
  const b = g.battle, actors = g.battleActors(), a = actors.find(c => c.id === b.actorId);
  if (a.k === 'summon') return ['helper:move'];
  const missing = c => c.id === 'you' ? b.youMax-b.youHp : 100-c.morale;
  const hurt = actors.filter(c => !c.summoned).sort((x,y) => missing(y)-missing(x))[0];
  if (missing(hurt) >= 45 && !g.battleRecipientWhy('health',hurt.id)) return ['health',hurt.id];
  if (a.id === 'you') {
    if (g.mp < 24 && !g.battleRecipientWhy('holyWater','you')) return ['holyWater'];
    if (!noCombo && !g.skillWhy('teamJudgment',a)) return ['teamJudgment'];
    if (b.foes.some(f => f.hp > 0 && f.boss) && !summonWhy(g,'hanuman')) return ['summon:hanuman'];
    const ready = (k,cost) => g.mp >= cost && !yamaSkillRemaining(b,k);
    if (g.abilities.windFan && b.foes.filter(f => f.hp > 0).length > 1 && ready('windFan',BATTLE.mpCost.wind)) return ['windFan'];
    if (ready('fire',BATTLE.mpCost.fire)) return ['fire'];
    if (g.abilities.flameCharge && ready('flameCharge',BATTLE.mpCost.charge)) return ['flameCharge'];
    return ['atk'];
  }
  if (a.k === 'guard') return [g.guardHelpWhy() ? 'strike' : 'guard'];
  if (!g.crewHelpWhy(a)) {
    const help = 'crew:'+(g.isFinalBattle() ? a.id : a.k);
    if (!['nira','boon'].includes(a.k)) return [help];
    if (missing(hurt) >= 20) return [help,hurt.id];
  }
  return ['strike'];
}

export function simulate(row,seed) {
  const random = Math.random, now = Date.now;
  let s = seed, ms = 1800000000000;
  Math.random = () => ((s = (Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
  Date.now = () => ms;
  try {
    const g = start(row), b = g.battle;
    const team = g.battleActors().map(a => a.k);
    const size = b.balance.partySize;
    if (row.trip || row.id === 'z4Lupin') assert.deepEqual(team,['yama','nira','guide']);
    else if (row.id === 'cyberBreach') assert.deepEqual(team,['yama','nira','guide','guard']);
    else {
      const expected = ['yama',...row.team];
      if (['westVampireBreach','frontierBreach'].includes(row.id)) expected.push('guard');
      assert.deepEqual(team,expected);
    }
    assert.equal(size,team.filter(k => k !== 'guide').length);
    let rounds = 0, round = 1, summons = 0, combos = 0;
    const waves = [];
    for (let i = 0; !b.over; i++) {
      assert.ok(i < 1000,'timeout');
      if (b.storyInterlude) assert.ok(g.completeBattleInterlude());
      if (b.breachFinale === 'ready') {
        // A forced fire finisher still checks the active-time cooldown.
        const wait = 1000*yamaSkillRemaining(b,b.finaleMove);
        g.advanceBattleTime(wait,true);
        ms += wait;
        assert.ok(g.breachFinaleStrike());
      } else if (['dad','yama'].includes(b.kind)) assert.ok(g.confirmBattleCommand('atk'));
      else {
        const t = g.beginBattleTurns();
        round = b.turnQueue.round;
        if (t.side === 'foe') assert.ok(g.runEnemyTurn());
        else {
          const foe = b.foes.find(f => f.hp > 0 && (f.boss || f.bigOne)) || b.foes.find(f => f.hp > 0);
          assert.ok(g.selectFoe(foe.id));
          const [act,to] = choose(g,row.noCombo);
          assert.ok(g.confirmBattleCommand(act,to), 'rejected '+act);
          if (act.startsWith('summon:')) summons++;
          if (act === 'teamJudgment') combos++;
        }
      }
      if (b.devaArrived) {
        assert.ok(g.finishDevaDescent() && g.completeDevaArrival());
        assert.equal(b.over,'win');
      } else g.finishBattleCommand();
      g.advanceBattleTime(1000,true);
      ms += 1000;
      if (b.pendingWave || b.over) {
        rounds += round;
        waves.push(b.wave || 1);
        if (b.pendingWave) assert.ok(b.kind === 'frontierBreach' ? g.advanceFrontierBreachWave() : g.advanceZoneEventWave(true));
      }
    }
    assert.ok(['win','lose'].includes(b.over));
    assert.ok(summons <= 1 && (!row.noCombo || !combos));
    return {team,size,rounds,win:b.over === 'win',hp:b.youHp,waves,summons,combos};
  } catch (error) {
    throw new Error([row.zone,row.id,seed,error.message].join(' '),{cause:error});
  } finally { Math.random = random; Date.now = now; }
}

export const seedStarts = [62000,72000,82000], blockSize = 64;
export const count = seedStarts.length * blockSize;

export function measure(row) {
  const batches = seedStarts.map(first => Array.from({length:blockSize}, (_,i) => simulate(row,first+i)));
  const battles = batches.flat();
  const wins = battles.filter(b => b.win);
  const mean = (set,key) => set.length ? +(set.reduce((sum,b) => sum+b[key],0)/set.length).toFixed(2) : null;
  const {team,size} = battles[0];
  const waves = {};
  for (const b of battles) {
    assert.deepEqual(b.team,team);
    for (const w of b.waves) {
      const wave = waves[w] ||= {entered:0,cleared:0};
      wave.entered++;
      if (b.win || w !== b.waves.at(-1)) wave.cleared++;
    }
  }
  return {team,size,wins:wins.length,winsByBlock:batches.map(group => group.filter(b => b.win).length),
    rate:100*wins.length/count,rounds:mean(battles,'rounds'),hp:mean(wins,'hp'),
    summons:mean(battles,'summons'),combos:mean(battles,'combos'),waves};
}
