// FB13-BT1 (owner 27 Dec, e10): a border lord appears once in his own fight, whatever the team size.
import test from 'node:test';
import assert from 'node:assert/strict';
import { scaleEncounter } from '../src/party-balance.js';

const EVENTS = [['th','frontierBreach','frontierBreach'], ['asia','zoneEvent','asiaRageBreach'], ['west','zoneEvent','westVampireBreach'], ['cyberhell','zoneEvent','cyberBreach']];
const lord = () => ({ id:'boss', sp:'boss', who:'lord', boss:true, hp:200, maxHp:200, atk:[10,20] });

test('the boss wave of every border breach has exactly one lord and no copy of him', () => {
  for (const [zone, kind, eventKey] of EVENTS) for (const size of [3,4,5,6,7]) {
    const battle = { zone, kind, eventKey, wave:4, foes:[lord()] };
    scaleEncounter(battle, size);
    assert.equal(battle.foes.length, 1, `${zone} team ${size}`);
    assert.equal(battle.foes[0].hp, battle.foes[0].maxHp);
  }
});

test('waves of ordinary demons still grow with the team', () => {
  const battle = { zone:'asia', kind:'zoneEvent', eventKey:'asiaRageBreach', wave:1, foes:[lord(), { id:'m', sp:'mob', hp:50, maxHp:50, atk:[5,9] }] };
  scaleEncounter(battle, 5);
  assert.equal(battle.foes.length, 3); assert.equal(battle.foes.filter(f => f.boss).length, 1);
});
