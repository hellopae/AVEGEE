import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createGame} from '../src/game.js';
import {storyOf, ABILITY_REWARDS} from '../src/story.js';
import {getLang, setLang, t} from '../src/i18n.js';
import {rewardView, startRewardCount} from '../src/battle-result.js';
import {recipeFor} from '../src/battle-fx-map.js';
import {bossJusticeCase} from '../src/boss-justice.js';
import {commandHarness} from './helpers/r2-battle-runtime.mjs';

globalThis.Image ??= class {};
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
function block(from, to) {
  const a = ui.indexOf(from), b = ui.indexOf(to, a);
  assert.ok(a >= 0 && b > a, from);
  return ui.slice(a,b);
}
const key = 'asiaRageBreach', scene = 'asia-big-fire-unlock';
function game() {
  const g = createGame();
  g.save = () => true;
  g.zone = 'asia';
  g.zoneCases.asia = 11;
  g.zoneEvents.asia = {asiaPrisonFire:'cleared', asiaDevaTest:'cleared', asiaWukong:'cleared', [key]:'pending'};
  return g;
}
const save = g => JSON.parse(JSON.stringify(g.snapshot()));
function load(d) {
  const g = game();
  assert.ok(g.restore(d));
  return g;
}
function reachBoss(g) {
  const b = g.startZoneEvent(key);
  assert.ok(b);
  for (let i=0; i<30 && !b.foes.some(f=>f.boss); i++) {
    const f = b.foes.find(f=>f.hp>0);
    g.selectFoe(f.id);
    f.hp = 1;
    assert.ok(g.battleAct('atk'));
    if (b.pendingWave) assert.ok(g.advanceZoneEventWave(true));
  }
  assert.equal(b.foes[0].sp,'boss-frontier-asia');
  assert.equal(b.storyInterlude, undefined);
  b.foeHp = 1;
  assert.ok(g.battleAct('atk'));
  assert.equal(b.foeHp,1);
  assert.equal(b.breachFinale,'ready');
  return b;
}

// Run the production comic, timer, command and receipt callbacks with a virtual clock.
// The adapter replaces the DOM and graphics only. No Skip, Next or attack input.
async function autoFire(g) {
  const b = g.battle;
  const {ctx,finish} = commandHarness(async () => null);
  const elements = new Map();
  const overlay = {isConnected:true, remove(){this.isConnected=false;},
    querySelector(s){if (!elements.has(s)) elements.set(s,{complete:true});return elements.get(s);}};
  const moves = [];
  Object.assign(ctx, {g,b,storyOf,storyCharge:false,storyActive:false,prepareComicImages(){},
    userPaused:false,pauseDlg:{open:false},finaleScheduled:false,recipeFor,
    startMoveFx(side,k){ moves.push([side,k,vm.runInContext('moveRecipe("fire",b,{dmg:b.dmg.foe})',ctx)]); }});
  const create = ctx.document.createElement;
  ctx.document.createElement = () => overlay;
  ctx.dlg.append = () => {};
  vm.runInContext(block('function renderStoryComic(', '\n}')+'\n}'+
    '\n'+block('  const moveRecipe =', '  const fireTurnExtraFor ='),ctx);
  ctx.paint = () => vm.runInContext(block("    if(b.breachFinale==='ready'", "    if(currentTurn?.side==='foe'"),ctx);
  if (b.storyInterlude) {
    vm.runInContext('(()=>{'+block('    if (b.storyInterlude && !storyCharge)', '    // ข้อ B ชุด 13')+'})()',ctx);
    assert.match(overlay.innerHTML,/intro-comic is-full/);
    assert.match(overlay.innerHTML,/img\/z2-events\/cut-yama-bigfire-asia.webp/);
    assert.equal(b.over,null);
    finish();
    assert.equal(b.storyInterlude,null);
  } else ctx.paint();
  ctx.document.createElement = create;
  const mp = g.mp = 0;
  finish();
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(moves,[['you','fire','fire_l']]);
  assert.equal(b.actorId,'you');
  assert.equal(b.dmg.foeId,b.foes[0].id);
  assert.equal(b.foeHp,0);
  assert.equal(b.over,'win');
  assert.equal(g.mp,mp);
  finish();
  assert.equal(g.breachFinaleStrike(),false);
}

function showReward(g) {
  let html,close;
  const dlg = {open:false,querySelector:()=>({}),removeEventListener(){},addEventListener(_,fn){close=fn;}};
  const ctx = vm.createContext({g,dlg,started:true,storyPlaying:false,storyScheduled:false,dlgGen:1,
    rewardOpen:false,rewardAfter:null,rewardView,startRewardCount,getLang,t,ABILITY_REWARDS,
    matchMedia:()=>({matches:true}),esc:String,sfx(){},refresh(){},ITEMS:{},pendingBossGuideGrant:()=>null,
    setTimeout(){},modal(markup){html=markup;dlg.open=true;},openDiscovery(){assert.fail('duplicate discovery');}});
  vm.runInContext(block('function openBattleReward()', 'function openBossJustice()') +
    block('g.onChange = () => {', "dlg.addEventListener('close', () => setTimeout(drawCoach"),ctx);
  g.onChange();
  assert.equal(html.match(/data-reward-newpower/g)?.length,1);
  assert.match(html,/ได้พลังใหม่ · ลูกไฟใหญ่/);
  assert.match(html,/img\/ui\/power-bigfire.webp/);
  assert.match(html,/พลังลูกไฟแรงขึ้น 20 หน่วย/);
  assert.match(html,/ในฉากต่อสู้ กดลูกไฟ \(แรงขึ้นอัตโนมัติ\)/);
  assert.doesNotMatch(html,/ได้จากการชนะบอส|บนวงคำสั่ง ใช้พลังเวท/);
  dlg.open=false;
  close();
  assert.equal(g.pendingReward,null);
  assert.equal(g.discoverySeen['ability:bigFire'],true);
  assert.ok(!g.discoveryQueue.includes('ability:bigFire'));
  assert.equal(save(g).bigFireReward,undefined);
}

test('CS1a/b · Akura survives the hit, full-screen painting → automatic large fire → receipt before court, once',async()=>{
  const g=game(), b=reachBoss(g);
  assert.equal(b.storyInterlude,scene);
  await autoFire(g);
  const ctx={g,b,dlg:{querySelector:()=>({})},koFinishTimer:0,setTimeout:fn=>fn(),finish:()=>g.endBattle()};
  vm.runInNewContext(block("    const fin = dlg.querySelector('[data-fin]')", '    const leavePractice'),ctx);
  assert.equal(g.storyQueue[0].key,'z2-akura-down');
  assert.equal(g.pendingReward.newPower,'bigFire');
  showReward(g);
  assert.equal(load(save(g)).pendingReward,null);
});

test('CS1a · losing a wave does not consume the first unlock',async()=>{
  const g=game(), b=g.startZoneEvent(key);
  b.team=[]; b.youHp=1;
  for(let i=0;i<5 && !b.over;i++) g.battleAct('atk');
  assert.equal(b.over,'lose');
  g.endBattle();
  assert.equal(g.zoneEventStatus(key),'pending');
  assert.ok(!g.abilities.bigFire);
  g.completeTeaRecovery();
  assert.equal(reachBoss(g).storyInterlude,scene);
  await autoFire(g);
});

test('CS1a · a pre-checkpoint active save with the power retries without a second unlock or notice',async()=>{
  const g=game(); reachBoss(g);
  const d=save(g); delete d.bigFireBattle;
  delete d.discoverySeen['ability:bigFire']; d.discoveryQueue.push('ability:bigFire');
  const old=load(d);
  assert.equal(old.zoneEventStatus(key),'pending');
  assert.ok(old.abilities.bigFire);
  const b=reachBoss(old);
  assert.ok(!b.storyInterlude && !b.newPower);
  await autoFire(old);
  old.endBattle();
  assert.ok(!old.pendingReward.newPower);
  assert.ok(!old.discoveryQueue.includes('ability:bigFire'));
});

test('CS1 · reload during comic, before cast, after impact and on receipt preserves one grant and a playable hearing',async()=>{
  const g=game();reachBoss(g);
  const comic=load(save(g));
  assert.equal(comic.battle.storyInterlude,scene);
  assert.ok(comic.completeBattleInterlude());
  const cast=load(save(comic));
  assert.equal(cast.battle.storyInterlude,null);
  await autoFire(cast);
  const paid=cast.coin;
  const impact=load(save(cast));
  assert.equal(impact.pendingReward.newPower,'bigFire');
  assert.equal(bossJusticeCase(impact).phase,'capture');
  cast.endBattle();
  const receipt=load(save(cast));
  assert.equal(receipt.coin,paid);
  assert.equal(receipt.zoneEventStatus(key),'cleared');
  showReward(receipt);
  assert.equal(receipt.coin,paid);
  const legacy=save(cast);
  delete legacy.bigFireReward;
  legacy.discoveryQueue.push('ability:bigFire');
  delete legacy.discoverySeen['ability:bigFire'];
  const old=load(legacy);
  assert.equal(old.coin,paid);
  assert.equal(old.pendingReward,null);
  assert.ok(!old.discoveryQueue.includes('ability:bigFire'));
  assert.equal(old.startZoneEvent(key),null);
  for(let i=0;old.storyQueue.length && i<10;i++) old.completeStory();
  assert.equal(bossJusticeCase(old).phase,'dais');
});
