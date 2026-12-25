import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import {assertModuleRelease,assertStylesheetRelease} from './helpers/release-imports.mjs';
import {actorStanding} from '../src/actor-recovery.js';
import {teaRecoveredHp,TEA_SLEEP_MS} from '../src/tea-recovery.js';
import {regenMp} from '../src/mp-regen.js';
import {beginDungeon} from '../src/zone-travel.js';
import {bossGuideState,bossGuideCombatant} from '../src/boss-guides.js';
import {teamManageHtml,travelHeroHtml,travelCompanions,pavilionVitalHtml} from '../src/team-hud.js';
import {getLang,setLang,t} from '../src/i18n.js';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const ui=read('src/ui.js'),index=read('index.html'),view=read('src/dungeon-view.js'),css=read('src/dungeon-view.css');
const previousFetch=globalThis.fetch;
globalThis.fetch=async url=>({ok:url.startsWith('img/manifest.json'),json:async()=>JSON.parse(read('img/manifest.json'))});
const {createGame}=await import('../src/game.js');
const {artUrl,bindZone,bindHeroStyle}=await import('../src/art.js');
const {travelTeamHud,travelPortrait,pavilionPoses}=await import('../src/dungeon-view.js');
globalThis.fetch=previousFetch;
globalThis.document={documentElement:{}};
const zones=['th','asia','west','cyberhell'];
function game(zone='th',following=true){
  const g=createGame();
  g.zone=g.outfit=zone;
  bindZone(()=>zone);bindHeroStyle(()=>g.outfit);
  g.save=g.onChange=()=>{};
  const state=bossGuideState(g,zone==='cyberhell'?'west':zone);
  Object.assign(state,{won:true,following,welcomed:following});
  return g;
}
const count=(html,pattern)=>[...html.matchAll(pattern)].length;
const source=name=>ui.slice(ui.indexOf('function '+name+'(')).split('\n}\n')[0]+'\n}';

test('ZB5 the shared station HUD uses the equipped round portrait and real HP in every zone',()=>{
  const template=ui.slice(ui.indexOf('<div class="st-avatar">'),ui.indexOf('<button id="st-book"'));
  const update=ui.slice(ui.indexOf("const hpf = dlg.querySelector('#st-hud-hp')"),ui.indexOf('const lv =',ui.indexOf("const hpf = dlg.querySelector('#st-hud-hp')")));
  for(const zone of zones){
    const g=game(zone),ring={},mp={style:{}};
    const html=vm.runInNewContext('`'+template+'`',{t,esc:String,artUrl});
    assert.match(html,/class="hp-ring" id="st-hud-hp"><img/);
    assert.ok(html.includes(travelPortrait())&&existsSync(travelPortrait()));
    if(zone!=='th')assert.ok(html.includes('-'+zone+'-profile.webp'));
    g.hp=g.hpMax*.35;g.mp=g.mpMax*.5;
    vm.runInNewContext(update,{g,dlg:{querySelector:id=>id==='#st-hud-hp'?{style:{setProperty:(k,v)=>ring[k]=v}}:mp}});
    assert.equal(Math.round(ring['--hp']),35);assert.equal(mp.style.width,'50%');
  }
  assert.match(index,/\.hp-ring > :is\(img,\.team-face\)[^}]+border-radius:50%/);
  assert.doesNotMatch(index,/\.frw-avatar|\.hud-avatar img\s*\{/);
});

test('EV3b gate and trail share the round hero, MP, icon glow and clear map controls',()=>{
  const g=game();g.hp=g.hpMax*.4;g.mp=g.mpMax*.2;
  const hero=travelHeroHtml(g,travelPortrait());
  assert.match(hero,/class="hp-ring" style="--hp:40"/);
  assert.match(hero,/class="hud-hpbar mp"[^>]*><i style="width:20%"/);
  assert.ok(view.includes('travelHeroHtml(g,travelPortrait())')&&source('openFrontierWalk').includes('travelHeroHtml(g,travelPortrait())'));
  for(const action of ['manual','bag','pause','settings'])
    assert.match(view,new RegExp('class="hud-icon-btn[^"]*" data-hud="'+action+'"'));
  assert.match(css,/button:not\(:where\(\.hud-avatar,\.hud-icon-btn,\.team-member/);
  assert.match(read('src/menu-ui.css'),/\.hud-icon-btn, \.hud-avatar[^}]*:hover,:focus-visible[^}]*var\(--icon-glow\)/);
  const [,percent,inset]=css.match(/\.dungeon-actions button\{max-width:calc\((\d+)% - (\d+)px\)/);
  const [,controls]=css.match(/\.dungeon-hud-right\{[^}]*right:calc\([^+]+\+ (\d+)px/);
  const [,right,width]=css.match(/\.dungeon-minimap\{[^}]*right:calc\([^+]+\+ (\d+)px[^}]*width:(\d+)px/);
  assert.ok(+controls>+right + +width);
  for(const [w,h] of [[1440,900],[1792,976]]){
    const margin=(w-w*percent/100+Number(inset))/2;
    assert.ok(w*.03+106+2*(64+10)<margin);
    assert.ok(w*.03+2*76+16<margin);
    assert.ok(h*.98-186>174+80);
  }
  assert.match(read('src/frontier.js'),/fab.style.top = .min\(.*98% - 186px/);
});

test('EV3c only the current traveling party gets town slots, including HOME-67 in zone four',()=>{
  for(const [i,zone] of zones.entries()){
    const g=game(zone,false),state=bossGuideState(g,zone==='cyberhell'?'west':zone);
    assert.equal(count(travelTeamHud(g),/class="hp-ring"/g),1);
    state.following=true;
    const guide=bossGuideCombatant(g);guide.morale=23;g.crewOf('nira').morale=45;
    const html=travelTeamHud(g);
    assert.equal(count(html,/class="hp-ring"/g),2);
    assert.ok(html.includes(['ยมทัต','มูซาชิ','HOME-67','HOME-67'][i]));
    assert.match(html,/--hp:45[\s\S]*--hp:23/);
    assert.ok(html.indexOf('>จัดทีม<')<html.indexOf('class="team-hud-row"'));
    assert.doesNotMatch(html,/worker-face|data-team-food/);
    for(const {a} of travelCompanions(g))assert.ok(existsSync(travelPortrait(a))&&html.includes(travelPortrait(a)));
    state.farewell=true;
    assert.doesNotMatch(travelTeamHud(g),/guide:/);
  }
  assert.ok(view.includes('${travelTeamHud(g)}')&&source('openFrontierWalk').includes('travelTeamHud(g)'));
});

test('EV3d actual dialog clicks spend one rice ball or one box, repaint both counts and lock empty/full actions',()=>{
  const g=game(),guide=bossGuideCombatant(g),nira=g.crewOf('nira');
  g.food=2;g.inventory={health:1,healthLarge:1};
  nira.morale=30;nira.hunger=20;guide.morale=40;
  let buttons=[];
  const dialog={
    set innerHTML(html){
      this.html=html;
      buttons=[...html.matchAll(/<button [^>]*data-border-actor="([^"]+)" data-border-medicine="([^"]+)"([^>]*)>/g)]
        .map(([,borderActor,borderMedicine,attrs])=>({dataset:{borderActor,borderMedicine},disabled:attrs.includes('disabled'),focus(){}}));
    },
    querySelectorAll:()=>buttons,querySelector:()=>({focus(){}}),
  };
  const modal=(html,bind,cls)=>{assert.equal(cls,'team-manage travel-manage');dialog.innerHTML=html;bind(dialog);};
  vm.runInNewContext(source('openBorderTeam')+';openBorderTeam(true)',{g,modal,travelPortrait,teamManageHtml,sfx(){}});
  const button=(id,key)=>buttons.find(b=>b.dataset.borderActor===id&&b.dataset.borderMedicine===key);
  assert.equal(buttons.length,6);
  assert.equal(count(dialog.html,/class="hp-ring"/g),2);
  assert.equal(count(dialog.html,/class="team-meter (hp|hunger)"/g),4);
  assert.doesNotMatch(dialog.html,/workers|data-team-(rest|eat)|st-tea|ศาลาน้ำชา/);
  for(const asset of ['item-food','item-health','item-health-large'])assert.ok(dialog.html.includes(asset+'.webp'));
  button('nira','food').onclick();
  assert.deepEqual([g.food,nira.morale,nira.hunger],[1,50,60]);
  assert.equal(count(dialog.html,/title="ข้าวปั้น ×1 ·/g),2);
  button(guide.id,'food').onclick();
  assert.equal(guide.morale,60);assert.equal(g.food,0);assert.ok(button('nira','food').disabled);
  button('nira','health').onclick();
  assert.equal(nira.morale,100);assert.ok(button(guide.id,'health').disabled);
  assert.ok(button('nira','healthLarge').disabled);
  button(guide.id,'healthLarge').onclick();
  assert.equal(guide.morale,100);assert.deepEqual(g.inventory,{});
  assert.equal(count(dialog.html,/--hp:100/g),2);
});

test('EV3d road food rejects invalid, full or fallen actors and uses the real kitchen first',()=>{
  const g=game(),guide=bossGuideCombatant(g);
  g.food=2;guide.morale=10;
  assert.equal(g.healBorderCompanion(guide.id,'food'),false);
  g.bossCleared.th=true;g.zoneEvents.th={frontierBreach:'cleared',thBorderBoss:'cleared'};
  assert.ok(beginDungeon(g,'asia'));
  g.stations.push({def:{k:'canteen'}});
  g.canteenState={th:{meals:1,served:0}};
  assert.ok(g.healBorderCompanion(guide.id,'food'));
  assert.deepEqual([guide.morale,g.food,g.canteenState.th.meals],[30,2,0]);
  assert.equal(g.healBorderCompanion('guide:west','food'),false);
  for(const hp of [0,100]){
    guide.morale=hp;assert.equal(g.healBorderCompanion(guide.id,'food'),false);
  }
  assert.equal(g.food,2);
});

test('EV3c / EV3d English party names and care actions',()=>{
  setLang('en');
  try{
    for(const [zone,name] of [['th','Yomathat'],['asia','Musashi'],['west','HOME-67']]){
      const g=game(zone);
      assert.match(travelTeamHud(g),/Manage team/);
      const html=teamManageHtml(g,travelPortrait,'','combat',{travel:true});
      for(const text of ['Travel party','Nira',name,'Fullness','Rice Ball','Medkit','Large Medkit','Done'])assert.ok(html.includes(text),text);
      assert.doesNotMatch(html,/[ก-๙]/);
    }
  }finally{setLang('th');}
});

for(const [zone,following] of [['th',false],['th',true],['asia',true],['west',true]]){
 test(`${following?'EV7':'ZB7b'} ${zone} pavilion seats and fills each real ring with one MP strip`,()=>{
  const g=game(zone,following),members=travelCompanions(g);
  g.hp=g.hpMax*.5;g.mp=g.mpMax-10;
  for(const {a} of members){a.morale=20;a.helpRemainingMs=5000;}
  let now=0,tick,html;
  const cards=Array.from({length:members.length+1},()=>({
    mp:{style:{}},small:{},querySelector(key){
      if(key==='.hp-ring')return {style:{setProperty:(k,v)=>this[k]=v}};
      return key==='small'?this.small:this.mp;
    }
  }));
  const scene={isConnected:true,querySelector:()=>({})};
  const modal=(text,bind)=>{
    html=text;
    bind({open:true,addEventListener(){},querySelectorAll:()=>cards,querySelector:k=>k==='.pavilion-interior-scene'?scene:{}});
  };
  vm.runInNewContext(source('openBorderPavilion')+';openBorderPavilion()',{dlgGen:1,
    g,getLang,t,travelCompanions,pavilionPoses,pavilionVitalHtml,travelPortrait,actorStanding,teaRecoveredHp,TEA_SLEEP_MS,regenMp,
    dungeonStatus:()=>({route:{id:zone+':'+zones[zones.indexOf(zone)+1]}}),
    modal,mountInteriorFx:()=>({}),document:{hidden:false},onDlgClose(){},
    performance:{now:()=>now},setInterval:fn=>{tick=fn;return 1;},clearInterval(){},
  });
  assert.equal(count(html,/class="pavilion-actor /g),cards.length);
  assert.equal(count(html,/class="hp-ring"/g),cards.length);
  assert.equal(count(html,/class="hud-hpbar mp"/g),1);
  assert.doesNotMatch(html,/<progress|<meter/);
  for(const [,file] of html.matchAll(/src="([^"?]+)/g))assert.ok(existsSync(file),file);
  assert.equal(cards[0]['--hp'],50);
  const startWidth=parseFloat(cards[0].mp.style.width);
  for(let i=0;i<10;i++){now+=250;tick();}
  assert.ok(cards[0]['--hp']>50&&cards[0]['--hp']<100);
  assert.ok(parseFloat(cards[0].mp.style.width)>startWidth);
  assert.ok(cards.slice(1).every(c=>c['--hp']===60));
  for(let i=0;i<10;i++){now+=250;tick();}
  assert.ok(cards.every(c=>c['--hp']===100));
  assert.ok(members.every(({a})=>!a.helpRemainingMs));
 });
}

test('FB6-C3 all changed imports, aliases and stylesheets are versioned',()=>{
  for(const file of ['game','team-hud','dungeon-view','frontier','ui'])assert.match(assertModuleRelease('src/'+file+'.js'),/-fb6c3-/);
  assert.match(assertStylesheetRelease('src/dungeon-view.css'),/-fb6c3-/);
});
