import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {battleBackground} from '../src/battle-background.js';
import {themeBackground} from '../src/theme-assets.js';
import {BATTLE_FLOORS} from '../src/battle-floor.js';
import {scenes} from '../src/battle-light-scenes.js';
import {STORY,WEAPON_STORY,storyOf,storyKeyOf} from '../src/story.js';
import {Z1_STORIES,TEAM_MOVE_UNLOCK} from '../src/z1-events.js';
import {SIGNAL_STORIES,MERCHANT_STORIES} from '../src/e1-content.js';
import {BOON_STORIES} from '../src/boon-events.js';
import {setLang} from '../src/i18n.js';
import {tx,txName} from '../src/story-en.js';
import {DEEDS,MERITS,WHO} from '../src/data.js';

test('ART2: gate combat has a registered floor and lights, while walking keeps the original map',()=>{
  const catalog=JSON.parse(readFileSync(new URL('../img/preload-catalog.json',import.meta.url)));
  for(const zone of ['th','asia','west','cyberhell']){
    const bg=battleBackground(zone,{kind:'zoneEvent',borderCourt:true});
    assert.equal(bg,`img/frontier-route/battle-gate-${zone}-v1.webp`);
    assert.equal(themeBackground(zone,'frontier'),`img/theme-v4/frontier-${zone}.webp`);
    assert.deepEqual(BATTLE_FLOORS[bg],{w:1672,h:941,top:zone==='th'?.53:.46});
    assert.ok(scenes[bg].points.length>=4);
    assert.ok(catalog.zones[zone].includes(bg));
  }
});

test('EN3: every registered scene displays English and keeps its key, art and Thai originals',async()=>{
  const registered=Object.keys({...STORY,...WEAPON_STORY,...Z1_STORIES,...SIGNAL_STORIES,...BOON_STORIES});
  const keys=[...new Set([...registered,TEAM_MOVE_UNLOCK,'asia-big-fire-unlock',...Object.keys(MERCHANT_STORIES).map(k=>'mrun-'+k),
    ...['th','asia','west'].flatMap(z=>['welcome','praise','farewell'].map(b=>'boss-guide-'+z+'-'+b))])];
  await setLang('th');
  const originals=keys.map(k=>JSON.stringify(storyOf(k)));
  try{
    await setLang('en');
    for(const [i,k] of keys.entries()){
      const s=storyOf(k);
      assert.equal(storyKeyOf(s),k);
      assert.doesNotMatch([s.title,...s.pages.flatMap(p=>[p.title,p.badge,p.line])].join(' '),/[ก-๛]/,k);
      assert.deepEqual(s.pages.map(p=>p.image),JSON.parse(originals[i]).pages.map(p=>p.image),k);
    }
    assert.match(storyOf('z2-akura-down').pages[0].line,/let no one bind me/);
    assert.match(storyOf('frontier-asia-boss-released').pages[0].line,/without looking back/);
  }finally{await setLang('th');}
  assert.deepEqual(keys.map(k=>JSON.stringify(storyOf(k))),originals);
});

test('EN3: all common deeds, merits and procedural identities have an English rendering',async()=>{
  try{
    await setLang('en');
    for(const {t} of [...DEEDS,...MERITS])assert.doesNotMatch(tx(t),/[ก-๛]/,t);
    for(const name of WHO)assert.doesNotMatch(txName(name),/[ก-๛]/,name);
  }finally{await setLang('th');}
});
