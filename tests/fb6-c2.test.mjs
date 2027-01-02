import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {imageMeta} from './helpers/image-meta.mjs';
import {actionCutsceneLabel} from '../src/action-cutscene-fx.js';
import {BOSS_SKILLS,escortMoveName} from '../src/boss-skills-data.js';
import * as LAMP from '../src/lamp.js';
import {revisedImageUrl} from '../src/asset-preload.js';
import {chargeTiming, createDashSequence, isFlameCharge, isMeleeAction, planDash} from '../src/battle-dash.js';
import {recipeFor} from '../src/battle-fx-map.js';
import {BRIDGE_RAILS} from '../src/town-bridge-rails.js';
import {deckY, railBandSlices} from '../src/town-bridge-rail-front.js';

const read = file => readFileSync(new URL('../' + file,import.meta.url),'utf8');
const ui = read('src/ui.js');
const outfits = ['th','asia','west','cyberhell'];

test('EV26 escort uses the full-size painted card and the named skill in both languages',()=>{
  const code = ui.slice(ui.indexOf('const GUIDE_CUTSCENE ='),ui.indexOf('\n}',ui.indexOf('function crewCutsceneSrc('))+2);
  for(const [lang,name,move] of [['th','ยมทัต','ดาบเพลิงพิฆาต'],['en','Yomathat','Flame-Slaying Sword']]){
    const guide = {guestGuide:true,homeZone:'th'};
    const card = new Function('g','LAMP','escortMoveName','getLang',code+";return crewCutsceneSrc('guide')")(
      {battleActors:()=>[guide]},LAMP,escortMoveName,()=>lang);
    assert.equal(card.actorName,name);
    assert.equal(card.moveName,move);
    assert.deepEqual(imageMeta(card.src),imageMeta('img/crew-guard-cutscene.webp'));
    assert.match(revisedImageUrl(card.src),/\?v=fb6c2/);
  }
  for (const key of ['fire','flameCharge','ice','hypno','mirror','roar','windFan','rage','valkyrieSpear','cooldownClock','guard','boss'])
    assert.ok(actionCutsceneLabel(key) && actionCutsceneLabel(key)!=='ท่าพิเศษ',key);
  assert.equal(actionCutsceneLabel('unknown'),'');
  assert.match(ui,/cs\?\.moveName/);
});

test('BA6 the fitted charge frames meet the target on the damage tick and recoil before return',async()=>{
  const {poseRecord,poseFrame}=await import('../src/combat-sprites.js');
  const catalog=JSON.parse(read('img/combat-animation-v1/manifest.json')).sprites;
  const t=chargeTiming(1300,false);
  for(const action of ['flameCharge']){   // FB11 BT1: the crew's "เพลิงพิพากษา" is a fireball thrown from their own spot, no longer a ram
    assert.ok(isMeleeAction(action) && isFlameCharge(action));
    assert.equal(recipeFor(action),'fire_charge');
    for(const zone of outfits){
      const key=action==='flameCharge'?'yama:'+zone:'crew:'+zone+':plerng';
      const rec=poseRecord(catalog,key,'charge'), {frames,durations}=rec.modes.charge;
      assert.deepEqual(rec.anchor,[192,484]);
      assert.equal(rec.bodyHeight,catalog[key].bodyHeight);
      assert.deepEqual(imageMeta(rec.src),{format:'webp',width:rec.frameWidth*rec.cols,height:rec.frameHeight*rec.rows,hasAlpha:true});
      const frame=ms=>poseFrame(ms-1300,frames,durations);
      assert.deepEqual([t.launch-1,t.launch,t.launch+80,t.launch+145,t.hit-1,t.hit,t.hit+105].map(frame),[0,1,2,3,3,4,5]);
      assert.ok(t.returning>t.hit+105);
    }
  }
  const delta=planDash({l:0,r:40,t:0,b:100},{l:400,r:470,t:50,b:160},8,{charge:true});
  let position,hits=0;
  const tick=createDashSequence({timing:t,delta,onPosition:p=>position=p,onHit:()=>{
    assert.equal(position.x+20+46+8,400);
    assert.equal(position.y+100,160);
    hits++;
  }});
  tick(t.hit-1);assert.equal(hits,0);
  tick(t.hit);tick(t.hit+1);assert.equal(hits,1);
  tick(t.end);assert.deepEqual(position,{x:0,y:0});
  const reduced=chargeTiming(0,true);
  assert.equal(reduced.hit,0);
  assert.equal(isFlameCharge('fire'),false);
});

test('ZB7a pavilion poses follow equipped clothes on all three borders including return trips',async t=>{
  const previous=globalThis.fetch;
  t.after(()=>globalThis.fetch=previous);
  globalThis.fetch=async path=>({ok:path.startsWith('img/manifest.json'),json:async()=>JSON.parse(read('img/manifest.json'))});
  const {pavilionPoses}=await import('../src/dungeon-view.js');
  for(const zone of ['th','asia','west'])for(const outfit of outfits){
    const {yama,nira}=pavilionPoses({zone,outfit});
    assert.equal(nira[0],'img/tea-rest/crew-nira-'+outfit+'-sit-v1.webp');
    assert.equal(yama.filter(Boolean).length,4);
    assert.equal(nira.filter(Boolean).length,3);
    for(const file of [...yama,...nira].filter(Boolean)){
      assert.ok(existsSync(file),file);
      if(outfit!=='th')assert.ok(file.includes('-'+outfit),file);
      else assert.doesNotMatch(file,/-(asia|west|cyberhell)/);
    }
    assert.deepEqual(pavilionPoses({zone}),pavilionPoses({zone,outfit:zone}));
  }
});

test('ZA5 both terrain tiles, preview and local atlas keep the same rail-free arch',()=>{
  const [arch]=BRIDGE_RAILS.th;
  assert.deepEqual(railBandSlices(arch),[]);
  for(let x=arch.rect[0];x<=arch.rect[2];x++){
    const px=x*9830/3840-7378, y=deckY(arch,x)*6554/2560-1024;
    const top=.00079*(px-305)**2-6;
    assert.ok(y>=top && y<=top+60);
  }
  for(const [file,w,h] of [['r1-c8',1024,1024],['r2-c8',1024,1024],['zone1-terrain-v7-preview',1536,1024],['local-atlas-v1/terrain',4915,3277]]){
    const path='img/map-zone1/v7r/'+file+'.webp';
    const {width,height}=imageMeta(path);
    assert.deepEqual([width,height],[w,h]);
    if(file.startsWith('local'))assert.match(read('src/town-local-atlas.js'),/terrain'\?'\?v=fb6c2'/);
    else assert.match(revisedImageUrl(path),/\?v=fb6c2/);
  }
});

// FX2 (owner 2 Jan 2570): the burst is much bigger - its body is drawn behind the foe (charge-fx.js), only a short flash and thin things on top.
test('BA6/FX2 the burst is 2-2.5 foe heights, behind the figures, and its flash is short',()=>{
  const src=read('src/battle-fx.js'),body=src.slice(src.indexOf('R.fire_charge = X'),src.indexOf('function elementalCast'));
  const [,flash,burst]=src.match(/CHARGE_FLASH_MS = (\d+), CHARGE_BURST_MS = (\d+)/).map(Number);
  assert.ok(flash<=150 && burst>=450 && burst<=700);
  assert.match(body,/t\.h \* 2\.25/);
  // nothing solid over the foe: no flame tongues or explosion picture on the canvas that lies above the figures
  assert.doesNotMatch(body,/fx-fire-explosion|fx-fire-flame-[ac]|spr\([`']fx-fire-flame|ray-burst-red/);
  const fx=read('src/charge-fx.js');
  assert.match(fx,/canvasIn\(world, 'charge-burst', [^\n]*, 1\);/);
});
