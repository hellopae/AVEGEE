// E7 (owner 3 Dec): Lupin cannot answer the lamp while the AI Scammer Robot holds the record hall of Zone 4 (case 10); he answers again as soon as the robot falls (cyberSala cleared) - old saves past that point are free at once.
import test from 'node:test';
import assert from 'node:assert/strict';
import { zone4 } from './helpers/zone4.mjs';
import { hallHeldByRobot, returnSummonerBlock } from '../src/seized.js';
import { unlockSummoner, receiveLamp, setSlot, summonWhy, summonUnavailable, slottedSummoners, ensureMagic } from '../src/lamp.js';

const withLupin = () => { const g = zone4(); receiveLamp(g); ensureMagic(g).lamp.level = 4; unlockSummoner(g, 'lupin'); assert.equal(setSlot(g, 0, 'lupin'), ''); return g; };
const battleOf = g => ({ kind:'mob', over:null, foes:[{ hp:10 }] });

test('Lupin: free before case 10, held while the robot holds the hall, free again when it falls', () => {
  const g = withLupin();
  for (const state of [undefined, 'locked']) { g.zoneEvents.cyberhell.cyberSala = state; assert.equal(hallHeldByRobot(g), false); assert.equal(summonUnavailable(g, 'lupin'), '', 'case 10 not reached'); }
  for (const state of ['pending', 'active']) {
    g.zoneEvents.cyberhell.cyberSala = state; assert.equal(hallHeldByRobot(g), true, state);
    assert.equal(summonUnavailable(g, 'lupin'), 'controlled', state); assert.equal(summonWhy(g, 'lupin', battleOf(g)), 'controlled', state + ': the lamp refuses him');
    assert.equal(setSlot(g, 1, 'lupin'), 'controlled', 'a held Lupin cannot be put in a slot either');
  }
  g.zoneEvents.cyberhell.cyberSala = 'cleared';
  assert.equal(summonUnavailable(g, 'lupin'), '', 'the robot fell'); assert.equal(summonWhy(g, 'lupin', battleOf(g)), '', 'he answers again'); assert.equal(setSlot(g, 1, 'lupin'), '');
});

test('Lupin: only Lupin is touched; an old save that is past the robot (or in the walk back) has him at once, in any zone', () => {
  const g = withLupin(); g.zoneEvents.cyberhell.cyberSala = 'pending';
  for (const k of ['hanuman', 'kumanthong', 'wukong', 'thor', 'lucifer', 'eirlin']) assert.equal(returnSummonerBlock(g, k), '', k + ' is not held by the robot');
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) { g.zone = zone; assert.equal(summonUnavailable(g, 'lupin'), 'controlled', 'held wherever Yama stands: ' + zone); }
  g.zoneEvents.cyberhell.cyberBreach = 'cleared'; g.zoneEvents.cyberhell.cyberSala = 'cleared';   // the shape of a save that already won the fight (the walk back has started)
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) { g.zone = zone; assert.equal(summonUnavailable(g, 'lupin'), '', 'free in ' + zone); }
  assert.ok(slottedSummoners(g).includes('lupin'));
});
