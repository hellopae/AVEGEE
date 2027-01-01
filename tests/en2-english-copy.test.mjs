import test from 'node:test';
import assert from 'node:assert/strict';
import {setLang, t} from '../src/i18n.js';
import {ABILITY_REWARDS} from '../src/story.js';
import {tx} from '../src/story-en.js';
import {ZONES} from '../src/data.js';

test('English reward headings match the nine unlocks and command names',async()=>{
  await setLang('en');
  for(const [key, ability] of Object.entries(ABILITY_REWARDS)){
    const name=t('power.'+key);
    assert.equal(name,tx(ability.name),key);
    assert.doesNotMatch(name,/[ก-๛]|^power\./);
    if(!['teamJudgment','bigFire'].includes(key)){
      assert.equal(name,t('battle.move.'+key));
      assert.ok(tx(ability.howTo).includes(name),key);
    }
  }
  assert.equal(t('power.nira.name'),tx('แสงฟื้นบารมี'));
  assert.equal(t('power.cooldownClock'),t('profile.ab.clock'));
  assert.equal(t('power.valkyrieSpear'),t('profile.ab.spear'));
  await setLang('th');
  assert.equal(t('power.teamJudgment'),ABILITY_REWARDS.teamJudgment.name);
});

test('the sentence recovery hint distinguishes health from merit and preserves current HP',async()=>{
  await setLang('en');
  const text=t('punish.recover',{hp:17});
  assert.match(text,/17 HP/);
  assert.match(text,/Tea Pavilion/);
  assert.doesNotMatch(text,/merit|\{hp\}/i);
  assert.equal(t('event.prep.medicine'),t('g1.health.name'));
});

test('all four frontier challenges have distinct English dialogue for each stage',async()=>{
  await setLang('en');
  for(const beat of ['talk','invite','win','lose']){
    const lines=ZONES.map(z=>t('challenge.'+z.k+'.'+beat));
    assert.equal(new Set(lines).size,ZONES.length);
    for(const line of lines)assert.doesNotMatch(line,/^challenge\.|[ก-๛]|undefined/);
  }
});
