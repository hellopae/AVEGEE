import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { plantedSwordSources, drawPlantedSwords } from '../src/asipatta-swords.js';
const zones = ['th','asia','west','cyberhell'];
test('L4a: all regional sword variants ship in manifest and zone preload', () => {
  const manifest = JSON.parse(readFileSync('img/manifest.json'));
  const catalog = JSON.parse(readFileSync('img/preload-catalog.json'));
  const registered = [...manifest.critical, ...manifest.rest];
  for (const zone of zones) for (const src of plantedSwordSources(zone)) {
    assert.ok(existsSync(src), src);
    assert.ok(registered.includes(src.slice(4)), src);
    assert.ok(catalog.zones[zone].includes(src), src);
  }
  assert.deepEqual(plantedSwordSources('unknown'), plantedSwordSources('th'));
});
test('L4a: cold/failed images are safe; warm images retain original tips and angles without filters', () => {
  const oldImage = globalThis.Image;
  const images = [];
  globalThis.Image = class { constructor(){ images.push(this); this.complete=false; this.naturalWidth=0; } };
  const calls = [];
  const ctx = Object.fromEntries(['save','restore','translate','rotate','drawImage'].map(k => [k,(...args)=>calls.push([k,...args])]));
  Object.defineProperty(ctx,'filter',{set(){assert.fail('per-frame filter');}});
  try {
    for (const zone of zones) drawPlantedSwords(ctx,100,200,1000,zone);
    assert.equal(calls.length,0);
    images.forEach(im=>{ im.complete=true; });
    for (const zone of zones) drawPlantedSwords(ctx,100,200,1000,zone);
    assert.equal(calls.length,0,'failed images have no width');
    images.forEach(im=>Object.assign(im,{complete:true,naturalWidth:100,naturalHeight:500}));
    // e9 รอบ 2: ดาบกลางสี่เล่มปักทุกโซน ดาบข้างยังใช้ภาพประจำโซน
    for (const zone of zones) {
      calls.length=0;
      drawPlantedSwords(ctx,100,200,1000,zone);
      assert.deepEqual(calls.filter(c=>c[0]==='translate').map(c=>c.slice(1)),
        [[64,191],[86,180],[113,194],[136,182],[35,205],[165,205]], zone);
      assert.deepEqual(calls.filter(c=>c[0]==='rotate').map(c=>c[1]),[-.28,-.035,.02,.26,-.22,.22], zone);
      const sources = [...Array(4).fill('img/asipatta-f4c/sword.webp'), ...plantedSwordSources(zone)];
      assert.deepEqual(calls.filter(c=>c[0]==='drawImage').map(c=>c[1].src),
        sources.map(src=>new URL('../'+src, import.meta.url).href), zone);
    }
    assert.equal(images.length,9,'one shared blade and two cached swords per zone');
  } finally { globalThis.Image=oldImage; }
});
