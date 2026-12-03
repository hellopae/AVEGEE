// E7 (owner 3 Dec): snow / rain fall OVER buildings, trees and people - the frontier route and the post draw their snow in a second part after the sprites.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const gradient = { addColorStop(){} };
globalThis.document = { createElement:() => ({ width:0, height:0, getContext:() => new Proxy({ createRadialGradient:() => gradient }, { get:(t, k) => k in t ? t[k] : () => {}, set:() => true }) }) };
const mock = () => { const calls = [], ctx = new Proxy({ canvas:{ width:1440, height:900 }, getTransform:() => ({ a:1, b:0, c:0, d:1, e:-1900, f:-700 })   /* = the translate(x, y) of the caller */, createLinearGradient:() => gradient, createRadialGradient:() => gradient },
  { get:(t, k) => k in t ? t[k] : (...x) => { calls.push([k, ...x]); }, set:(t, k, v) => { t[k] = v; return true; } }); return { ctx, calls }; };
const { drawFrontierAmbient } = await import('../src/frontier-ambient.js');
const { FRONTIER_MIX } = await import('../src/frontier-fx-mix.js');
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const flakes = calls => calls.filter(c => c[0] === 'rect' || c[0] === 'stroke').length;
const args = (id, part) => ({ time:5000, reduced:false, x:-1900, y:-700, w:3840, h:2160,   // the camera looks at the snowy part of the route
    trees:[], waterfalls:[], leafArea:null, ...FRONTIER_MIX[id], part });

test('frontier route: part "base" paints no snow, part "weather" paints the snow (and the fog), "all" = both as before; reduced motion paints neither', () => {
  for (const id of ['asia:west', 'west:cyberhell']) {
    const base = mock(), weather = mock(), all = mock(), still = mock();
    drawFrontierAmbient(base.ctx, args(id, 'base')); drawFrontierAmbient(weather.ctx, args(id, 'weather')); drawFrontierAmbient(all.ctx, args(id, 'all')); drawFrontierAmbient(still.ctx, { ...args(id, 'weather'), reduced:true });
    assert.equal(flakes(base.calls), 0, id + ' base: no flakes under the sprites');
    assert.ok(flakes(weather.calls) > 0, id + ' weather: flakes');
    assert.ok(flakes(all.calls) > 0);
    assert.equal(flakes(still.calls), 0, id + ' reduced motion');
  }
});

test('the callers lay the weather part after the sprites: route view after the actor sort, frontier post after the actor list (never before)', () => {
  const dv = src('src/dungeon-view.js'), early = dv.indexOf("trees:[],part:'base'"), late = dv.indexOf("trees:[],part:'weather'"), sort = dv.indexOf('actors.sort(');
  assert.ok(early > 0 && early < sort && late > sort, 'route view');
  const fr = src('src/frontier.js'), sorted = fr.indexOf('acts.sort('), biome = fr.indexOf('drawFrontierBiome(ctx, weather)');
  assert.ok(sorted > 0 && biome > sorted, 'frontier post');
  assert.equal(fr.split('drawFrontierBiome(ctx, weather)').length - 1, 1, 'one call only');
});
