import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame } from '../src/game.js';
import { WEAPONS, WEAPON_OF_ZONE } from '../src/data.js';
import { setLang, t } from '../src/i18n.js';
import { storyOf } from '../src/story.js';
import { NOTICES } from '../src/z1-events.js';
import { weaponEffectLines, weaponNoteText, weaponOnHit, weaponIconSrc } from '../src/weapons.js';
import { weaponSheetFor } from '../src/yama-sword.js';
import { yamaPoseSrc } from '../src/yama-animation.js';
import { castFireSrc, CAST_FIRE_STYLES } from '../src/yama-cast-fire.js';
import { imageMeta } from './helpers/image-meta.mjs';
import { zoneAssets } from '../src/asset-preload.js';

globalThis.Image = class { set src(url) { this.complete = true; this.naturalWidth = 1; } };
globalThis.document = { documentElement:{} };
const catalog = JSON.parse(readFileSync('img/preload-catalog.json'));
const gifts = [
  ['lokishade','west','westLoki','z3-loki-win','ดาบเงาลวง',"Trickster's Shade"],
  ['lumen','cyberhell','cyberRescue','z4-lumen-win','ดาบแสงพิทักษ์','Lumen Ward'],
];
function reload(g) {
  const h = createGame();
  assert.equal(h.restore(JSON.parse(JSON.stringify(g.snapshot()))), true);
  return h;
}
for (const [id,zone,key,scene,th,en] of gifts) {
  const notice = 'weapon-'+id+'-received';
  test(id+' is awarded once after the win scene, even across reloads', () => {
    let g = createGame();
    g.zone = zone;
    g.zoneEvents[zone] = {[key]:'pending'};
    assert.equal(g.equipWeapon(id),false);
    const b = g.startZoneEvent(key);
    b.youHp = 9999;
    for (const foe of b.foes) { foe.hp = 1; foe.atk = [0,0]; }
    for (let turn=0; turn<10 && !b.over; turn++) {
      g.selectFoe(b.foes.find(f=>f.hp>0).id);
      g.battleAct('atk');
    }
    assert.equal(b.over,'win');
    g.endBattle();
    g = reload(g);
    assert.equal(g.storyQueue[0].key,scene);
    assert.ok(!g.weapons.owned[id] && !g.notices.includes(notice));
    if (id==='lumen') {
      assert.ok(g.abilities.cooldownClock && g.zoneCaptivesFree());
      g.home67Joined = true;
      g.home67 = {phase:'joined'};
    }
    g.completeStory();
    if (id==='lumen') assert.deepEqual(g.notices.filter(n=>n===notice||n.startsWith('z4-')),
      ['z4-clock','z4-released',notice,'z4-home67-left']);
    g = reload(g);
    assert.equal(g.weapons.equipped,null);
    assert.equal(g.grantEventWeapon(id),false);
    assert.deepEqual(g.notices.filter(n=>n===notice),[notice]);
    g.ackNotice(notice);
    assert.ok(g.equipWeapon(id));
    g = reload(g);
    assert.equal(g.weapons.equipped,id);
    assert.ok(!g.notices.includes(notice));
    assert.ok(g.equipWeapon(null));
  });

  test(id+' has localized story, notice, bag and battle text', () => {
    assert.equal(WEAPONS[id].source,'event');
    assert.equal(WEAPONS[id].eventKey,key);
    assert.equal(WEAPONS[id].zone,zone);
    assert.equal(NOTICES[notice].openWeapons,true);
    assert.equal(NOTICES[notice].art,weaponIconSrc(id));
    try {
      for (const lang of ['th','en']) {
        setLang(lang);
        const name = lang==='th'?th:en;
        assert.equal(t('weapon.'+id+'.name'),name);
        assert.ok((lang==='th'?NOTICES[notice]:NOTICES[notice].en).title.includes(name));
        const line = storyOf(scene).pages[0].line;
        if (id==='lokishade') assert.match(line,/ท่านลองฟันดูเองเถอะ|try swinging it/);
        else {
          const gift = line.search(/แสงนี้เคยกัก|This light once/);
          const clock = line.search(/นาฬิกานี้|This clock/);
          assert.ok(clock>=0 && gift>clock);
        }
        const note = weaponNoteText({k:WEAPONS[id].effect.type,n:2},id);
        const detail = weaponEffectLines(id).join(' ');
        for (const text of [note,detail]) {
          assert.doesNotMatch(text,/packet|แพ็กเก็ต|ดูดเลือด|blood|\{\w+\}/i);
          assert.match(text,id==='lumen'?/แสงฟื้นบารมี|Light restores/:/เงา|shadow/i);
        }
      }
    } finally { setLang('th'); }
  });

  test(id+' has all four outfits and only preloads its icon', () => {
    const check = (url,width,height) => assert.deepEqual(imageMeta(url),{format:'webp',width,height,hasAlpha:true},url);
    check(weaponIconSrc(id),512,512);
    assert.ok(catalog.shared.includes(weaponIconSrc(id)));
    for (const z of CAST_FIRE_STYLES) {
      const slash = weaponSheetFor(z,id), combat = yamaPoseSrc(z,'combat',id), cast = castFireSrc(z,id);
      assert.equal(slash.frames,8);
      assert.deepEqual(slash.anchor,{x:240,y:570});
      check(slash.src,5120,640);
      check(cast,3840,640);
      const base = imageMeta(yamaPoseSrc(z,'combat'));
      check(combat,base.width,base.height);
      for (const path of [slash.src,combat,cast]) {
        assert.ok(path.endsWith('-'+id+'.webp'));
        assert.ok(!zoneAssets(catalog,z).includes(path));
      }
    }
  });
}
test('RW1 restores both old wins without changing equipped sword or frontier rewards', () => {
  for (const proof of ['scene','cleared','pending','active','absent']) {
    let g = createGame();
    g.weapons = {owned:{fang:true},equipped:'fang'};
    for (const [,zone,key,scene] of gifts) {
      if (proof==='scene') g.storySeen[scene]=true;
      else if (proof!=='absent') g.zoneEvents[zone]={[key]:proof};
    }
    g = reload(reload(g));
    const won = ['cleared','scene'].includes(proof);
    assert.deepEqual(g.weapons,{owned:won?{fang:true,lokishade:true,lumen:true}:{fang:true},equipped:'fang'});
    assert.equal(g.notices.filter(n=>n.startsWith('weapon-')).length,won?2:0);
    assert.equal(g.grantEventWeapon('cane'),false);
    assert.deepEqual(WEAPON_OF_ZONE,{th:'fang',asia:'chain',west:'cane',cyberhell:'trojan'});
  }
});
test('RW1 uses the existing effects, thresholds, rounding, cap and cooldown', () => {
  const hit = (id,n,r,ready=true) => weaponOnHit(id,{dealt:n,youHp:10,youMax:100},()=>r,ready);
  assert.equal(hit('lokishade',30,.119).replay,5);
  assert.equal(hit('lokishade',30,.12).replay,0);
  assert.equal(hit('lumen',20,0).heal,1);
  assert.equal(hit('lumen',100,0).heal,2);
  assert.equal(hit('lokishade',30,0,false).replay,0);
  assert.equal(hit('lumen',100,0,false).heal,0);
  assert.equal(hit('cane',100,0).heal,4);
  assert.equal(hit('trojan',30,0).replay,15);
});
