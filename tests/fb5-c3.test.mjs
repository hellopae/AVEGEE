import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame } from '../src/game.js';
import { ZONE_EVENTS } from '../src/data.js';
import { absorbShield, grantProtection } from '../src/combat-skills.js';
import { completeCombatTurn } from '../src/battle-turns.js';
import { storyOf } from '../src/story.js';
import * as LAMP from '../src/lamp.js';
import { callHelper, helperAct } from './summon-helper.mjs';

globalThis.Image = class {};
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const ui = read('src/ui.js');
function fight() {
  const g = createGame();
  g.zoneCases.th = 15;
  g.zoneEvents.th = Object.fromEntries(ZONE_EVENTS.th.filter(e => e.atCases < 15).map(e => [e.k, 'cleared']));
  g.refreshZoneEvents();
  assert.ok(g.startZoneEvent('thBorderBoss'));
  return g;
}

test('EV12a: the shared battle speech has a text outline and no backdrop', () => {
  const rule = read('src/lamp.css').match(/\.action-cutscene \.cutscene-line\{([^}]+)\}/)[1];
  assert.match(rule, /background:none/);
  assert.match(rule, /text-shadow:[^;]+#/);
});

test('EV12b: cast and icon target the recipients, then clear on absorption, replacement or expiry', () => {
  const g = fight(), b = g.battle;
  g.giveLamp(); g.unlockHelper('kumanthong'); g.upgradeLampDev('asia'); g.placeHelper(0, 'kumanthong');
  g.beginBattleTurns();
  b.turnQueue.remaining.unshift({side:'ally',id:'you'});
  assert.ok(callHelper(g, 'kumanthong'));
  const fallen = g.crewOf('taan');
  fallen.morale = 0;
  assert.ok(g.downActor(fallen));
  const team = g.battleActors().filter(a => !a.summoned).map(a => a.id);
  assert.ok(team.length > 1);
  assert.ok(helperAct(g, 'helper:move', 'kumanthong'));
  assert.deepEqual(b.dmg.shieldIds, team);
  assert.ok(g.battleActors().some(a=>a.id===fallen.id), 'raised after the shield was granted');
  assert.ok(!b.protection[fallen.id]);
  assert.match(ui, /guard \? nb\.dmg\.shieldIds\.map/);
  assert.match(ui, /class="golden-bell"/);
  const icon = new Function('hp','LAMP','esc','getLang', ui.slice(ui.indexOf('  const shieldAt ='), ui.indexOf('  const dmgAt =')) + 'return shieldAt;')(b,LAMP,String,()=> 'th');
  for (const id of team) assert.match(icon(id), /defend-shield/);
  assert.equal(icon('summon:kumanthong'), '');
  absorbShield(b, 'you', 999);
  assert.equal(icon('you'), '');
  grantProtection(b,'you',{shield:24,buff:.2});
  assert.equal(icon('you'), '');
  const id = team[1], turn = { side:'ally', id };
  for (let i=1; i<=2; i++) {
    b.turnQueue.remaining.unshift(turn);
    completeCombatTurn(g,turn);
    assert.equal(!!icon(id), i===1);
  }
});

// Exercise the production comic controls and battle callbacks. Substitute only the DOM and dash clock.
function comic(g) {
  const b = g.battle, events = [];
  let controls = {}, dash;
  const overlay = {
    set innerHTML(html) { controls = {}; events.push(html.match(/<h2>(.+?)<\/h2>/)[1]); },
    querySelector(key) { return controls[key] ||= {}; },
    remove() {},
  };
  const start = ui.indexOf('function renderStoryComic(');
  const renderer = ui.slice(start,ui.indexOf('\n}\n',start)+2);
  const startBranch = ui.indexOf('    if (b.storyInterlude && !storyCharge)');
  const branch = ui.slice(startBranch, ui.indexOf('\n    }',startBranch)+6);
  const deps = {
    g,b,storyOf,document:{ createElement:()=>overlay },dlg:{ replaceChildren(){} },
    esc:String,revisedImageUrl:String,prepareComicImages(){},paint(){},sfx(){},holdFinaleExit(){},
    foeImg:id=>id,runDash(opts){ dash=opts; events.push(opts.action); },
  };
  new Function(...Object.keys(deps), `let storyActive, storyCharge, phase, phaseAt, dash, fxNow;
    ${renderer}
    ${branch}`)(...Object.values(deps));
  return { events, click:key=>controls['[data-story-'+key+']'].onclick(), get dash(){return dash;} };
}
for (const skip of ['none','before','after']) test('EV15: three pages, automatic nonlethal charge, two pages, one win (skip '+skip+')', () => {
  const g = fight(), b = g.battle, boss = b.foes.find(f=>f.boss), mp = g.mp;
  boss.hp = skip==='after' ? 1 : Math.floor(boss.maxHp*.25);
  b.selectedFoeId = boss.id;
  assert.ok(g.battleAct('atk'));
  const scene = comic(g), next = () => scene.click('next');
  next(); next();
  assert.equal(scene.events.at(-1),'ไฟจากข้างใน');
  if (skip==='before') scene.click('skip');
  else {
    const hp = boss.hp;
    next();
    assert.equal(scene.events.at(-1),'flameCharge');
    assert.equal(scene.dash.targetImage,boss.id);
    assert.ok(scene.dash.onHit());
    assert.ok(boss.hp > 0 && boss.hp <= boss.maxHp*.1 && boss.hp < hp);
    assert.equal(g.runEnemyTurn(),false);
    assert.equal(g.hitYomathatWithFlame(),false);
    const mid = createGame(); mid.restore(g.snapshot());
    assert.equal(mid.battle,null);
    assert.ok(mid.startZoneEvent('thBorderBoss'), 'ordinary event battles can be restarted on reload');
    assert.equal(b.over,null);
    assert.ok(!g.abilities.flameCharge && !g.storySeen.th);
    scene.dash.onFinish();
    assert.equal(scene.events.at(-1),'พุ่งชนเพลิง');
    scene.click('back'); next();
    assert.equal(scene.events.filter(x=>x==='flameCharge').length,1);
    if (skip==='after') scene.click('skip');
    else {
      next();
      assert.equal(scene.events.at(-1),'พี่ใหญ่ยอมรับ');
      assert.equal(b.over,null);
      next();
    }
  }
  assert.equal(b.over,'win');
  assert.ok(b.summary && g.abilities.flameCharge && g.storySeen.th);
  assert.deepEqual([b.summary.coin,b.summary.exp,b.summary.abilities],[160,60,['flameCharge']]);
  assert.equal(g.mp,mp);
  assert.equal(g.breachFinaleStrike(),false);
  g.endBattle();
  const loaded = createGame(); loaded.restore(g.snapshot());
  assert.ok(loaded.bossCleared.th && loaded.abilities.flameCharge);
  assert.ok(!loaded.storyQueue.some(s=>s.key==='th'));
});
