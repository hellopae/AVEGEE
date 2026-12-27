import test from 'node:test';
import assert from 'node:assert/strict';
import {setLang,t} from '../src/i18n.js';
import {tx} from '../src/story-en.js';
import {STATIONS,CREW,BOSS_NAMES,LEVELS,ZONES} from '../src/data.js';
import {BOSS_ULTIMATE_NAMES} from '../src/boss-skills-data.js';
import {finalCourtMarkup} from '../src/boss-court-view.js';
import {DUNGEON_ROUTES} from '../src/zone-travel.js';
import {zoneIntroduction} from '../src/zone-introductions.js';
import {storyOf} from '../src/story.js';

const english = value => {
  assert.ok(value);
  assert.doesNotMatch(value,/[ก-๛]|undefined|\{\w+\}/);
};
test('Three crossings, rank rewards, guide pages and arrivals use the selected language',async()=>{
  await setLang('en');
  for (const r of DUNGEON_ROUTES){
    for (const point of [r,...r.checkpoints]) english(tx(point.name));
    const intro=zoneIntroduction(r.to,'en');
    assert.equal(intro.image,zoneIntroduction(r.to).image);
    assert.match(zoneIntroduction(r.to).welcome,/[ก-๛]/);
    for (const key of ['welcome','guidance','speaker']) english(intro[key]);
    for (const beat of ['praise','welcome','farewell']){
      const story=storyOf('boss-guide-'+r.from+'-'+beat);
      english(story.title);
      for (const page of story.pages) english(page.line);
    }
  }
  for(const zone of ZONES) english(tx(zone.name));
  for(const rank of LEVELS){
    english(tx(rank.name));
    for (const gain of rank.gains||[]) {english(tx(gain.t));english(tx(gain.d));}
  }
  assert.equal(t('road.score',{n:2,kills:1,total:6}),'Checkpoints 2/3 · Patrols defeated 1/6');
  await setLang('th');
  assert.equal(t('road.score',{n:2,kills:1,total:6}),'ผ่านด่าน 2/3 · ปีศาจลาดตระเวนที่ปราบ 1/6');
});
test('Frontier trials and final verdict, before and after using the mirror',async()=>{
  await setLang('en');
  const assets={hero:'',portrait:'',foe:'',background:'',station:k=>k,crew:k=>k};
  for (const zone of Object.keys(BOSS_NAMES)){
    english(tx(BOSS_ULTIMATE_NAMES[zone]));
    for(const final of zone==='cyberhell'?[false,true]:[false]){
      const c={zone,arena:!final,final,name:final?'อาร์คอน-ศูนย์':BOSS_NAMES[zone].frontier,pick:{},phase:'trial'};
      const g={hp:60,hpMax:100,mp:30,mpMax:40,bossJustice:{active:'x',ledger:{x:c}},crew:CREW,stations:STATIONS.map(def=>({def}))};
      for(const mirror of [false,true]){
        c.mirror=mirror;
        const html=finalCourtMarkup(g,{assets,prompt:true});
        english(html.replace(/<[^>]*>/g,''));
        for(const [,text] of html.matchAll(/(?:aria-label|alt|title)="([^"]+)"/g))english(text);
      }
    }
  }
  await setLang('th');
});
