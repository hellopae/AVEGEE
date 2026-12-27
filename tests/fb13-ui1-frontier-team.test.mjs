import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../src/game.js';
import {actorFromLegacy} from '../src/roster.js';
import {ZONE_EVENTS} from '../src/data.js';
import {setLang} from '../src/i18n.js';
import {teamManageHtml} from '../src/team-hud.js';

function setup(zone,key) {
  const g=createGame();
  g.save=()=>true;
  g.onChange=()=>{};
  g.zone=zone;
  g.crew=['nira','taan','dam','kan','plerng','boon'].map(k=>actorFromLegacy({},zone,k));
  g.guard=actorFromLegacy({},zone,'guard');
  g.party.members=['dam'];
  g.frontierOf().team=['taan'];
  const event=ZONE_EVENTS[zone].find(e=>e.k===key);
  const frontier={event,forcedTeam:!!event?.signal,fixedLabel:()=>'Fixed team',fixedInfo:()=>'Locked'};
  return {g,html:()=>teamManageHtml(g,a=>a.k,'','combat',{frontier})};
}

for(const [zone,key,total] of [['th','frontierBreach',4],['asia','asiaRageBreach',4],['west','westVampireBreach',5],['cyberhell','cyberBreach',5]]) {
  test(zone+' uses frontier choices, includes the boss and omits workers',()=>{
    const {g,html}=setup(zone,key);
    setLang('th');
    assert.ok(html().includes('ระลอก 1/'+total));
    assert.match(html(),/กลับแผนที่/);
    assert.match(html(),/เริ่มสกัดปีศาจ/);
    setLang('en');
    assert.ok(html().includes('Wave 1/'+total));
    assert.match(html(),/Reward: \d+ coins/);
    assert.doesNotMatch(html(),/data-personnel-tab="workers"/);
    assert.match(html(),/data-team-party="taan" aria-pressed="true"/);
    assert.ok(g.setFrontierTeam('taan'));
    assert.equal(/data-frontier-start disabled/.test(html()),zone==='th');
    for(const k of ['nira','taan','kan','plerng','boon'].slice(0,g.partyMax()))assert.ok(g.setFrontierTeam(k));
    assert.match(html(),/data-team-party="dam" aria-pressed="false" disabled/);
    assert.deepEqual(g.party.members,['dam']);
    assert.match(teamManageHtml(g,a=>a.k),/data-personnel-tab="workers"/);
  });
}
test('fixed team shows Nira and standing guard, no selection, start enabled',()=>{
  const {html}=setup('asia','signalAsia');
  assert.match(html(),/Fixed team/);
  assert.match(html(),/Locked/);
  assert.match(html(),/is-guard/);
  assert.match(html(),/src="nira"/);
  assert.match(html(),/data-frontier-start/);
  assert.doesNotMatch(html(),/data-team-party|data-frontier-start disabled|src="taan"/);
});

for(const zone of ['th','asia','west','cyberhell']) test(zone+' normal gate and Nira share the frontier party, independent of town',async()=>{
  const {g}=setup(zone,'');
  g.frontierOf().clears=3;
  const render=fromWalk=>teamManageHtml(g,a=>a.k,'','combat',{frontier:{fromWalk}});
  try{
    await setLang('th');
    assert.match(render(false),/เข้าสู่ลานชายแดน/);
    assert.match(render(true),/กลับลานชายแดน/);
    for(const fromWalk of [false,true]){
      assert.match(render(fromWalk),/ระลอกที่ 4/);
      assert.match(render(fromWalk),/data-team-party="taan" aria-pressed="true"/);
      assert.doesNotMatch(render(fromWalk),/data-personnel-tab="workers"|เริ่มสกัดปีศาจ/);
    }
    assert.ok(g.setFrontierTeam('taan'));
    assert.match(render(false),/data-frontier-start disabled/);
    assert.doesNotMatch(render(true),/data-frontier-start disabled/);
    assert.ok(g.setFrontierTeam('boon'));
    await setLang('en');
    assert.match(render(true),/Return to the frontier/);
    assert.match(render(false),/Enter the frontier/);
    assert.match(render(true),/Wave 4/);
    assert.match(render(true),/data-team-party="boon" aria-pressed="true"/);
    assert.deepEqual(g.party.members,['dam']);
  }finally{await setLang('th');}
});
