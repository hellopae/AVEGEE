import test from 'node:test';
import assert from 'node:assert/strict';
import {setup} from '../scripts/sim-balance2.mjs';

test('the western signal call reaches Valdric alone when the return pair arrives',()=>{
  for(const choice of ['rush','call']){
    const g=setup({zone:'west',level:4,kind:'event',eventKey:'signalWest',signalChoice:choice,size:3,team:['nira','guard']});
    assert.ok(g.battle.foes.every(f=>!f.stun));
    g.battle.pendingWave=2;
    assert.ok(g.advanceZoneEventWave(true));
    assert.deepEqual(g.battle.foes.map(f=>f.stun),[choice==='call'?1:0,0]);
  }
});
