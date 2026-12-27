// FB13-EV1b (owner 27 Dec, e5): the court's dusk lies on the figures too, not on the paving only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { veilLeft, shadeActor } from '../src/route-blockout/courtyard-light.js';

test('a figure mid-court wears the whole veil; a flame or the gate opens it', () => {
  const gate = { x:836, opening:.85 }, fires = [{ x:300, y:500, radius:90 }];
  assert.equal(veilLeft(fires, gate, 836, 700), 1);
  assert.ok(veilLeft(fires, gate, 300, 493) < .05);
  assert.ok(veilLeft(fires, gate, 836, 220) < .2);
});

test('the shade stays on the drawn figure and the contact shadow goes under it', () => {
  const ops = [], c = new Proxy({ createRadialGradient:() => ({ addColorStop(){} }) }, {
    get:(o, k) => o[k] ?? (() => {}), set:(o, k, v) => { if (k === 'globalCompositeOperation') ops.push(v); o[k] = v; return true; } });
  shadeActor(c, 100, 200, 60, { color:'rgb(5,9,28)', strength:.4 });
  assert.deepEqual(ops, ['source-atop', 'destination-over']);
});
