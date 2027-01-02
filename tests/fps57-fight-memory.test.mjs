import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installCoverFx} from '../src/cover-fx-h5b.js';

globalThis.Image??=class{set src(v){}};
const {ZONE_STAY_MS}=await import('../src/gpu-budget.js');
const {SHADER_IDLE_MS}=await import('../src/fluid-shader.js');

// FPS57 (owner 2 Jan): the fight filled the graphics card. Two things held memory long after it was needed.
test('the water of the zone just left is old enough to be freed at the one moment the budget asks',()=>{
  assert.ok(SHADER_IDLE_MS<ZONE_STAY_MS,`${SHADER_IDLE_MS} < ${ZONE_STAY_MS}`);
});
test('the title effect gives its canvases back once the title has left the screen, not for a hidden tab',()=>{
  const source=readFileSync('src/cover-fx-h5b.js','utf8');
  assert.match(source,/const gone = \(\) => title\.classList\.contains\('gone'\) \|\| title\.hidden/);
  assert.match(source,/createCoverEngine\(\{doc:tracked,/);
  assert.match(source,/if \(gone\(\)\) release\(\)/);
  assert.equal(typeof installCoverFx,'function');
});
test('the half-size water is a choice: full size unless the address asks for ?fluid=half',async()=>{
  assert.equal((await import('../src/fluid-shader.js')).FLUID_RESOLUTION,1);
  const source=readFileSync('src/fluid-shader.js','utf8');
  assert.match(source,/FLUID_RESOLUTION = configuredFluid === 'half' \? \.5 : 1;/);
});
