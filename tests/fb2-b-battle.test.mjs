import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fitAllySizes,BATTLE_TRIM} from '../src/character-scale.js';
import {planBattleFormation} from '../src/battle-formation.js';
import {foeNeedsMirror,soulPoseBaseKey,FOE_DRAWN_FACING_RIGHT} from '../src/battle-facing.js';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');

test('FB2-v2: two teammates of the same drawn height are the same height whatever slot they stand in; Yama keeps his own slot',()=>{
  const box={l:.1,t:.04,w:.5,h:.8};
  for(const order of [['plerng','boon','yama'],['boon','plerng','yama'],['taan','plerng','boon','yama']]){
    const actors=order.map(key=>({key,box,aspect:1})),slots=planBattleFormation(order.length,1440,900);
    const sizes=fitAllySizes(900*.24,actors,slots,{width:1440,height:900});
    // FB3-BT7 (owner 26 Nov "Boon a little too big"): Boon alone is trimmed to BATTLE_TRIM.boon of the others - the rest of the crew is still equal
    const crew=sizes.slice(0,-1).map((s,i)=>({k:order[i],h:s.h})),rest=crew.filter(c=>c.k!=='boon');
    for(const c of rest)assert.ok(Math.abs(c.h-rest[0].h)<1e-9,`${order}: all crew except Boon equal`);
    for(const c of crew.filter(c=>c.k==='boon'))assert.ok(Math.abs(c.h/rest[0].h-BATTLE_TRIM.boon)<1e-9,`${order}: Boon trimmed`);
    assert.ok(sizes.at(-1).h<rest[0].h,'Yama stays smaller than a teammate');
  }
});
test('FB2-v2: Yama never falls back to the standing-with-book picture while a teammate acts or the enemy strikes',()=>{
  const ui=read('src/ui.js');
  assert.match(ui,/else if \(!\(dash\?\.chargeKey && dash\.key === 'you'\)\) mountBattleSwordIdle\(stage, battleHeroStyle\(\), camera\.rectOf, g\.weapons\?\.equipped\);/);   // T3 BT5: + the camera-at-rest rect
  assert.doesNotMatch(ui,/else if \(!phase && !b\.over\) mountBattleSwordIdle/);
  const sw=read('src/yama-sword.js');
  assert.match(sw,/if\(swordIdleDrawn\)standing\.style\.visibility='hidden'/,'idle canvas hides the reference picture at mount');
});
test('FB2-9: spirits drawn facing right are mirrored to face the team on the left; their scared/cry poses follow their standing picture',()=>{
  for(const k of ['img/Thai/spirit-clerk-th-v2.webp','img/Thai/spirit-woman-th-v2.webp','img/Asia/spirit-clerk-asia-v2.webp','img/West/spirit-elder-woman-west-v2.webp'])assert.equal(foeNeedsMirror(k),true,k);
  assert.equal(foeNeedsMirror('img/soul-poses/clerk-th-caught-lie-v1.webp'),true);
  assert.equal(foeNeedsMirror('img/soul-poses/elder-woman-th-cry-v1.webp'),true);
  assert.equal(foeNeedsMirror('img/soul-poses/officer-th-necessity-v1.webp'),false);
  assert.equal(foeNeedsMirror('img/Thai/spirit-girl-th-v2.webp'),false,'drawn facing left already: untouched');
  assert.equal(soulPoseBaseKey('img/soul-poses/elder-woman-cyberhell-scared-v1.webp'),'spirit-elder-woman-cyberhell');
  assert.equal(soulPoseBaseKey('img/Thai/spirit-clerk-th-v2.webp'),'');
  assert.equal(foeNeedsMirror('img/z2-events/char-musashi-asia.webp'),true);
  for(const k of FOE_DRAWN_FACING_RIGHT)assert.match(k,/^(mob-|spirit-|boss-|col-s|crew-|char-musashi-asia$)/);   // FB3-EV13 added the bosses, the colosseum fighters and the hypnotised crew
});
test('FB2-v2: the cloud-shadow cut over name plates is feathered, not a hard rectangle',()=>{
  const src=read('src/scene-atmosphere.js');
  assert.match(src,/shadowOffsetX=OFF/);assert.match(src,/shadowBlur=12\*kk/);
});
