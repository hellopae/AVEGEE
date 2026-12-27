import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {battleBiomeFor,battleBackground,BATTLE_BIOMES} from '../src/battle-background.js';
test('Thai map fights select biome at the encounter location',()=>{
  assert.equal(battleBiomeFor('th',{kind:'mob'},{x:550,y:600}),'volcano');
  assert.equal(battleBiomeFor('th',{kind:'mob'},{x:3480,y:740}),'ice');
  assert.equal(battleBiomeFor('th',{kind:'mob'},{x:3450,y:1830}),'forest');
  assert.equal(battleBiomeFor('th',{kind:'mob'},{x:1920,y:1250}),null);
  assert.equal(battleBiomeFor('th',{kind:'zoneBoss'},{x:550,y:600}),null);
});
test('route encounters use new wilderness and cave art while other realms keep their own art',()=>{
  assert.equal(battleBackground('th',{kind:'mob',dungeonToken:'th:asia:0'}),'img/frontier-route/battle-border-v1.webp');
  assert.equal(battleBackground('th',{kind:'zoneEvent',sceneBiome:'cave'}),'img/frontier-route/battle-cave-v1.webp');
  assert.ok(existsSync(battleBackground('th',{sceneBiome:'cave'})));
  assert.ok(existsSync(battleBackground('th',{kind:'frontier'})));
  assert.equal(battleBackground('asia',{kind:'mob',sceneBiome:'ice'}),'img/theme-v4/arena-asia.webp');
  assert.equal(battleBackground('west',{kind:'frontier'}),'img/frontier-route/battle-gate-west-v1.webp');
  for(const sceneBiome of BATTLE_BIOMES)assert.ok(existsSync(battleBackground('th',{sceneBiome})));
});

test('four gate battles and three roads have distinct art, in both directions',()=>{
  const zones=['th','asia','west','cyberhell'];
  const art=new Set();
  for(const [i,zone] of zones.entries()){
    const gate=battleBackground(zone,{kind:'frontierBreach'});
    assert.equal(gate,`img/frontier-route/battle-gate-${zone}-v1.webp`);
    assert.equal(battleBackground(zone,{kind:'zoneEvent',borderCourt:true,sceneBiome:'border'}),gate);
    art.add(gate);
    if(!i)continue;
    const from=zones[i-1], road=`img/frontier-route/battle-border${['','','-23','-34'][i]}-v1.webp`;
    for(const [a,b] of [[from,zone],[zone,from]]){
      const route=a+':'+b;
      assert.equal(battleBackground(a,{kind:'mob',dungeonToken:route+':0:1'}),road);
      assert.equal(battleBackground(a,{kind:'zoneEvent',challenge:true},null,route),road);
    }
    art.add(road);
  }
  assert.equal(art.size,7);
  for(const url of art)assert.ok(existsSync(url),url);
});
