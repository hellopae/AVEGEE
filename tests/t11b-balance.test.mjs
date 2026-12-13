import test from 'node:test';
import assert from 'node:assert/strict';
import { scenarios, simulate, measure } from '../scripts/sim-t11b.mjs';
import { encounterBalanceKey } from '../src/encounter-balance.js';
import { encounterProfile } from '../src/party-balance.js';

test('T11b selects only the boss wave for Signal, without intercepting the finale or hypnosis', () => {
  const key = b => encounterBalanceKey(b,encounterProfile(b,4));
  const event = {kind:'zoneEvent',zone:'west',eventKey:'signalWest',signalChoice:'rush'};
  assert.equal(key({...event,wave:1,foes:[{boss:false}]}),'west:other');
  assert.equal(key({...event,wave:2,foes:[{boss:true}]}),'west:signalWest');
  assert.equal(key({kind:'zoneEvent',zone:'west',eventKey:'westVampireBreach',wave:4}),'west:hypnosis');
  assert.equal(key({kind:'zoneEvent',zone:'cyberhell',eventKey:'cyberFinal',encounter:'ruler:west'}),'cyberhell:ruler:west');
});

test('T11b live prison encounter and four-person Western siege without judgment stay winnable', () => {
  const rows = scenarios();
  const prison = measure(rows.find(r => r.id === 'prisonBreak'));
  assert.ok(prison.rate >= 70 && prison.rate <= 90);
  const west = rows.find(r => r.id === 'westVampireBreach' && r.noCombo && r.team.length === 2);
  const siege = measure(west);
  assert.deepEqual(siege.team,['yama','taan','nira','guard']);
  assert.equal(siege.combos,0);
  assert.ok(siege.rate >= 50);
  assert.equal(siege.waves[5].cleared,siege.wins);
});

test('T11b uses the real return parties and excludes only the guide from arena scaling', () => {
  const rows = scenarios();
  for (const id of ['returnGuard','signalTh','signalAsia','signalWest','colS1']) {
    const row = rows.find(r => r.id === id);
    const {team,size} = simulate(row,62000);
    const expected = id === 'returnGuard' ? [] : [id === 'colS1' ? 'guide' : 'guard'];
    assert.deepEqual(team,['yama','nira',...expected]);
    assert.equal(size,id.startsWith('signal') ? 3 : 2);
  }
});
