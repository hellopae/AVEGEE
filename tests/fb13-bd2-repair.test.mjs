// FB13-BD2 (owner 27 Dec, e4): a repair the workers finish is done at once - nobody has to inspect it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
globalThis.Image ??= class {};

test('a save that was left waiting for the inspection is repaired on the first tick after loading', () => {
  const make = () => { const g = createGame(); g.save = () => true; g.onChange = () => {}; return g; };
  const g = make(), st = g.stations[0], key = st.def.k;
  st.build = 0; st.fire = 80; st.repair = Date.now() + 1; st.repairWait = true;
  st.workerWork = { kind:'repair', remaining:0, ready:true, inspected:false };
  const loaded = make(); assert.equal(loaded.restore(JSON.parse(JSON.stringify(g.snapshot()))), true);
  const after = loaded.stations.find(s => s.def.k === key);
  assert.equal(loaded.crew.some(c => c.buildK === key), false, 'nobody is sent to accept it');
  loaded.stepWorld(120);
  assert.deepEqual([after.fire, after.repair, after.repairWait, after.workerWork], [0, 0, false, null]);
});
