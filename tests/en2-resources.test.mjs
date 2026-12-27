import test from 'node:test';
import assert from 'node:assert/strict';
import {FRONTIER, STATIONS, LEVELS, ORDER_TIERS, KARMA_TIERS} from '../src/data.js';
import {MINIGAMES} from '../src/minigames/index.js';
import {TRAINING_GAMES} from '../src/minigames/training/index.js';
import {drills} from '../src/minigames/station-drills.js';
import {setLang} from '../src/i18n.js';
import {tx,txf} from '../src/story-en.js';

const clean=s=>{assert.ok(s);assert.doesNotMatch(s,/[ก-๛]|undefined|\{\w+\}/);};
test('Resource tier effects retain every percentage and threshold in English',async()=>{
  await setLang('en');
  for(const tier of [...ORDER_TIERS,...KARMA_TIERS]){
    clean(tx(tier.name));clean(tx(tier.eff));
    assert.deepEqual(tx(tier.eff).match(/\d+%?/g),tier.eff.match(/\d+%?/g));
  }
  for(const rank of LEVELS)clean(tx(rank.name));
  await setLang('th');
  for(const tier of [...ORDER_TIERS,...KARMA_TIERS])assert.equal(tx(tier.eff),tier.eff);
});
test('Station cards, builder names and prices switch without changing the original data',async()=>{
  await setLang('en');
  for(const s of STATIONS)for(const key of ['name','desc','use'])clean(tx(s[key]));
  assert.equal(txf('{name}จะเดินมาสร้างให้',{name:'Oni helper 2'}),'Oni helper 2 will come and build it.');
  assert.equal(txf('สร้าง {cost} เบี้ยกรรม',{cost:180}),'Build for 180 karma coins');
  await setLang('th');
  assert.equal(txf('สร้าง {cost} เบี้ยกรรม',{cost:180}),'สร้าง 180 เบี้ยกรรม');
});
test('Training, work and drill introductions use instructions specific to each activity',async()=>{
  await setLang('en');
  for(const group of [TRAINING_GAMES,MINIGAMES,drills]){
    for(const game of Object.values(group)){clean(tx(game.name));clean(tx(game.tip));}
  }
  assert.match(tx(MINIGAMES.lokan.tip),/mist/);
  assert.match(tx(drills.lokan.tip),/rope/);
  assert.match(tx(MINIGAMES.lan.tip),/flag/);
  assert.match(tx(drills.lan.tip),/three/i);
  await setLang('th');
});

test('Frontier name and locked map label display in English',async()=>{
  await setLang('en');
  clean(tx(FRONTIER.name));
  clean(tx('🔒 ช่วยทัณฑ์และพ่อค้า'));
});
