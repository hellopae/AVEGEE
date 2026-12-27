// FB13-BD1 (owner 27 Dec, e2/e3): a burning building has no "go in" button and cannot be entered.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.Image ??= class {};
const { createGame } = await import('../src/game.js');
const { mapInteractions, stationOnFire } = await import('../src/proximity.js');
const { MERCHANT } = await import('../src/data.js');
const { setLang, t } = await import('../src/i18n.js');

test('burning: repair button first, then the fire message while the repair runs, and "go in" only once the fire is out', () => {
  const g = createGame(); g.save = () => true; g.onChange = () => {};
  const st = g.stations[0], button = () => mapInteractions(g, MERCHANT).find(x => x.id === st.def.k);
  st.build = 0;
  assert.equal(stationOnFire(g, st), false); assert.equal(button().kind, 'station');
  st.fire = 60; st.repair = 0; assert.equal(button().kind, 'repair');
  st.repair = Date.now() + 5000; assert.equal(button().kind, 'burning');
  assert.equal(button().label, t('station.onFire')); assert.equal(button().label, 'ไฟไหม้อยู่ ให้คนงานซ่อมก่อน');
  setLang('en'); try { assert.equal(button().label, 'On fire. Have the workers repair it first.'); } finally { setLang('th'); }
  st.fire = 0; st.repair = 0; assert.equal(button().kind, 'station');
});
