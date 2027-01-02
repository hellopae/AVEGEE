import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mapFrameDpr, setGraphicsMode } from '../src/graphics-setting.js';

test('Performance only lowers the density of the map under sustained load', () => {
  setGraphicsMode('performance');
  const town={}, border={};
  for(let i=0;i<100;i++) assert.equal(mapFrameDpr(town, i*16.67, 1.5), 1.5);
  assert.equal(mapFrameDpr(town, 2000, 1.5), 1.5);
  assert.equal(mapFrameDpr(town, 20000, 1.5), 1.5);
  let at=20000;
  for(let i=0;i<8;i++) mapFrameDpr(town, at+=40, 1.5);
  assert.equal(mapFrameDpr(town, at+=40, 1.5), 1);
  assert.equal(mapFrameDpr(border, at, 1.5), 1.5);
  for(let i=0;i<500;i++) assert.equal(mapFrameDpr(town, at+=16, 1.5), 1);
  for(let i=0;i<150;i++) mapFrameDpr(town, at+=16, 1.5);
  assert.equal(mapFrameDpr(town, at+=16, 1.5), 1.5);
  setGraphicsMode('high');
  for(let i=0;i<120;i++) assert.equal(mapFrameDpr(town, at+=50, 2), 2);
});

test('An explicit mapdpr override stays fixed under load', async () => {
  const original=globalThis.location;
  try {
    globalThis.location={search:'?mapdpr=1.25'};
    const gfx=await import('../src/graphics-setting.js?explicit-density');
    gfx.setGraphicsMode('performance');
    const cv={};
    for(let i=0;i<120;i++) assert.equal(gfx.mapFrameDpr(cv,i*50,gfx.mapDprCap()),1.25);
  } finally {
    if(original===undefined) delete globalThis.location;
    else globalThis.location=original;
  }
});

test('Updated scripts and legacy imports share one module per file', () => {
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const map=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  for (const file of ['ui','scene','graphics-setting','town-shade','town-scenery','zone-clouds','dungeon-view','frontier','fluid-shader','battle-light','battle-fx','court-light','scene-atmosphere','scene-fluid-fx','yama-trial-idle','map-ambient','frontier-layers']) {
    const aliases=Object.entries(map).filter(([key])=>key.split('?')[0]==='./src/'+file+'.js');
    const urls=new Set(aliases.map(([,url])=>url));
    assert.equal(urls.size,1,file);
    if(file==='dungeon-view')assert.match([...urls][0],/^[^?]+\?v=(?:(?!-fps).)*-wk2-fps/);
    assert.match([...urls][0],/-(fps44|fps45|fps46|fps47|fps48|fps49|fps50|fps51|fps54|fps55|fps57|fps58|fx2|t1b-smooth|t1b-smoothness)$/,file);
  }
  assert.ok(html.includes('src="'+map['./src/ui.js'].slice(2)+'"'));
});

test('Every border has its own 180 x 110 WebP terrain cache', () => {
  for(const route of ['th-asia','asia-west','west-cyberhell']){
    const bytes=readFileSync(new URL('../img/frontier-route/mini-'+route+'.webp',import.meta.url));
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    const kind=bytes.toString('ascii',12,16);
    const dims=kind==='VP8X'
      ? [bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1]
      : [bytes.readUInt16LE(26)&16383,bytes.readUInt16LE(28)&16383];
    assert.deepEqual(dims,[180,110]);
  }
});

test('Layered weather uses the size already calculated by the renderer', async () => {
  const {viewMetrics,biomeBudget,weatherViewport}=await import('../src/map-ambient.js');
  const ctx={canvas:{width:720,height:450,get clientWidth(){throw Error('layout')},get clientHeight(){throw Error('layout')}},
    weatherWidth:720,weatherHeight:450,getTransform:()=>({a:2,d:2,e:0,f:0})};
  assert.equal(weatherViewport(ctx).height,450);
  assert.equal(viewMetrics(ctx,1000,1000).u,.5);
  assert.ok(biomeBudget(ctx,1000,1000)>0);
});
