import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createGame} from '../src/game.js';
import {breachApproachActors} from '../src/breach-approach.js';
import {meditation} from '../src/minigames/training/breath.js';
import {storyOf} from '../src/story.js';
import {setLang} from '../src/i18n.js';
import {residentPresent} from '../src/crew-presence.js';
import {syncSceneZone} from '../src/data.js';
import {interrogateBoss,mirrorBoss,sentenceBoss,bossJusticeAnswer} from '../src/boss-justice.js';

globalThis.document ??= {documentElement:{}};
const ui = readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
test('EV8: the frontier walk restores the waiting boss after team management and mid-battle reload',()=>{
  const g=createGame();
  g.save=()=>true;
  g.zoneCases.th=9;
  g.zoneEvents.th={prisonBreak:'cleared',devaTest:'cleared',frontierBreach:'pending'};
  // Both closing the team dialog and pressing Start must return to the pending invasion.
  const walk=ui.match(/function openFrontierWalk\([^\n]*?\) \{/)[0];
  const frontier=ui.slice(ui.indexOf('function openFrontier('),ui.indexOf('\n}',ui.indexOf('function openFrontier('))+2);
  const team=ui.slice(ui.indexOf('function openTeamManage('),ui.indexOf('\n}',ui.indexOf('function openTeamManage('))+2);
  const boss=game=>{
    const start={};
    let close,actors;
    const dlg={firstElementChild:{},close(){close();},querySelectorAll:()=>[],querySelector:selector=>{
      assert.equal(selector,'[data-frontier-start]');return start;
    }};
    const ctx={g:game,dlg,SIGNAL_KEYS:{},pauseForDlg(){},crewArt(){},teamManageHtml:()=>'',bindPersonnelTabs(){},
      openDlg(){},onDlgClose:fn=>{close=fn;},show:key=>{actors=breachApproachActors(game.zone,key);}};
    runInNewContext(walk+' show(invasionKey); }\n'+team+'\n'+frontier,ctx);
    const invoke=action=>{
      actors=null;ctx.openFrontier(true);action();
      return actors.find(e=>e.boss);
    };
    const waiting=invoke(()=>dlg.close());
    assert.equal(invoke(()=>start.onclick())?.id,waiting?.id);
    return waiting;
  };
  g.dismissEventAlert('frontierBreach');
  assert.ok(g.setFrontierTeam('taan'));
  assert.equal(boss(g)?.id,'breach:boss');
  delete g.eventMapClosed['th:frontierBreach'];
  assert.equal(boss(g)?.id,'breach:boss');
  assert.ok(g.startFrontierBreach());
  assert.equal(g.eventMapClosed['th:frontierBreach'],true);
  const reload=createGame();
  reload.save=()=>true;
  assert.ok(reload.restore(g.snapshot()));
  assert.equal(boss(reload).id,'breach:boss');
  reload.zoneEvents.th.frontierBreach='cleared';
  assert.equal(boss(reload),undefined);
});
test('MN15c: a press at overlap or timed release scores once per breath, and cancel never scores',()=>{
  const b=meditation();
  b.input('hold');b.input('cancel');b.step(2.4);b.input('release');
  assert.equal(b.view().hits,0);
  for(let i=1;i<=5;i++){
    if(i>1){b.step(1.2);if(i%2===0)b.input('hold');b.step(2.3);}
    assert.ok(b.view().aligned);
    b.input('hold');b.input('release');b.input('hold');b.input('release');
    assert.equal(b.view().hits,i);
  }
  assert.equal(b.completed(),true);
});
test('MP1a: no resident Dam in the Sword Forest, even before hiring',()=>{
  assert.equal(residentPresent(createGame(),'dab'),false);
});
test('TX18: page two preserves the three verdict replies and localizes Hanuman’s words',()=>{
  try {
    for(const k of ['hold','free','punish']){
      setLang('th');
      const key='sita-hanuman-open-'+k, page=storyOf(key).pages[1];
      assert.equal(page.title,'ข้ามาตามคำบัญชาของพระราม');
      const [yama,...lines]=page.line.split('\n');
      assert.match(yama,/^ยมบาทน้อย: /);
      assert.deepEqual(lines,['หนุมาน: "ข้าไม่ได้มาเพื่อฟังคำของท่าน ข้ามาเพื่อปกป้องพระนางเท่านั้น ท่านจงเตรียมรับมือ"',
        'บรรยาย: หนุมานยกมือตั้งท่า เพื่อเตรียมต่อสู้เพื่อปกป้องนายของตน']);
      setLang('en');
      assert.match(storyOf(key).pages[1].line,/I came only to protect her/);
    }
  } finally { setLang('th'); }
});

test('UI13: all four first frontier hearings leave the current town behind the reward',()=>{
  try {
    for (const [zone,eventKey] of Object.entries({th:'frontierBreach',asia:'asiaRageBreach',west:'westVampireBreach',cyberhell:'cyberBreach'})) {
      const g=createGame();
      g.zone=zone;syncSceneZone(zone);
      g.save=()=>true;
      g.battle={zone,eventKey,kind:zone==='th'?'frontierBreach':'zoneEvent',over:'win',youHp:g.hp,
        foes:[{boss:true,who:'Captain',sp:'boss-frontier-'+zone}],summary:{background:'frontier',coin:120}};
      g.endBattle();
      assert.ok(g.bossJustice.active,zone);
      while(g.storyQueue.length)g.completeStory();
      interrogateBoss(g);mirrorBoss(g);
      assert.ok(sentenceBoss(g,bossJusticeAnswer(g)),zone);
      while(g.storyQueue.length)g.completeStory();
      assert.equal(g.bossJustice.active,null);
      assert.equal(g.pendingReward.background,null);
      assert.equal(g.pendingReward.coin,120);
    }
  } finally {syncSceneZone('th');}
});
