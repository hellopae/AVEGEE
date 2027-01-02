import './helpers/old-town.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

// Separate module graphs so the shader and atlas read the exact same setting as the UI.
function profile(protocol, platform = 'MacIntel', saved = null, search = '', maxTouchPoints = 0) {
  return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
    const [protocol, platform, saved, search, maxTouchPoints] = JSON.parse(process.argv[1]);
    globalThis.location = {protocol, search};
    Object.defineProperty(globalThis,'navigator',{value:{platform, maxTouchPoints}});
    globalThis.localStorage = {getItem: () => saved, setItem() {}};
    const g = await import('./src/graphics-setting.js');
    const {fluidMode} = await import('./src/fluid-shader.js');
    const {useLocalAtlas} = await import('./src/town-local-atlas.js');
    const {setActiveTownZone} = await import('./src/zone-skin.js');
    const state = () => [g.getGraphicsMode(), g.mapDprCap(), fluidMode(),
      useLocalAtlas('th', {dir:'img/map-zone1/v7r/'})];
    const initial=state();
    g.setGraphicsMode('performance');
    const perf=state();
    setActiveTownZone('asia');
    const other=fluidMode();
    setActiveTownZone('th');
    g.setGraphicsMode('high');
    console.log(JSON.stringify({initial, perf, other, high:state()}));
  `, JSON.stringify([protocol, platform, saved, search, maxTouchPoints])], {cwd:root, encoding:'utf8'}));
}

test('PF4 Mac web defaults to Performance, keeps HTTP terrain and a live High option', () => {
  const high = ['high', 2, 'shader', false];
  const perf = ['performance', 1.5, 'frames', false];
  assert.deepEqual(profile('http:'), {initial:perf, perf, other:'shader', high});
  assert.deepEqual(profile('https:', 'MacIntel', 'high').initial, high);
  assert.deepEqual(profile('https:', 'MacIntel', 'performance').initial, perf);
  assert.deepEqual(profile('http:', 'MacIntel', null, '?fluid=shader&mapdpr=1').initial,
    ['performance', 1, 'shader', false]);
  assert.deepEqual(profile('http:', 'MacIntel', null, '?fluid=none&mapdpr=2').initial,
    ['performance', 2, 'none', false]);
  assert.deepEqual(profile('avegee:').initial, ['performance', 1, 'frames', true]);
  for (const p of [profile('http:', 'Win32'), profile('https:', 'MacIntel', null, '', 5)]) {
    assert.deepEqual(p.initial, high);
    assert.deepEqual(p.perf, ['performance', 1.5, 'shader', false]);
  }
});

test('PF4 cache versions include legacy aliases', () => {
  const map = JSON.parse(read('index.html').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  for (const path of ['graphics-setting', 'town-fluid-fx', 'fluid-shader']) {
    const suffix = path==='town-fluid-fx' ? '' : path==='graphics-setting' ? '-fps44-fps49' : '-fps44';
    assert.match(map['./src/'+path+'.js'], new RegExp('-pf4(?:-pf5)?'+suffix+'(?:-fps57)?(?:-fps58)?$'));
  }
  for (const [key, url] of Object.entries(map)) {
    if (/^\.\/src\/(game|ui)\.js(?:\?|$)/.test(key)) assert.match(url, /-pf4-/);
  }
  assert.equal(map['./src/town-fluid-fx.js?v=v5fx'], map['./src/town-fluid-fx.js']);
});

test('PF4 sparse layers cover every nontransparent pixel once, with a filter margin', async () => {
  const {fluidDrawPlan, fluidRegions} = await import('../src/town-fluid-fx.js');
  const dir = 'img/map-zone1/v5-fx/';
  const layout = JSON.parse(read(dir + 'fx-layout.json'));
  const plan = fluidDrawPlan(layout);
  const regions = plan.flatMap(fluidRegions);
  const ids = regions.map(item => item.piece?.id ?? item.puffs[0].id);
  assert.equal(new Set(ids).size, ids.length, 'each layer needs independent reuse and eviction');
  for (const mask of ['foam-ice-edge', 'cloud-sea', 'ice-upper', 'ice-central', 'ice-lower', 'ice-east']) {
    const item = plan.find(i => i.piece?.mask === mask);
    const [x,y,w,h] = item.rect;
    const [,,width,height] = item.piece.maskRectPx;
    const boxes = fluidRegions(item).map(region => {
      assert.deepEqual(region.rect, item.rect, 'pattern origin and mask stay in world coordinates');
      const [a,b,c,d] = region.bounds;
      return [(a-x)*width/w,(b-y)*height/h,c*width/w,d*height/h].map(Math.round);
    });
    assert.ok(boxes.reduce((s,[,,a,b]) => s+a*b, 0) < width*height*(mask.startsWith('ice-')?.41:.25));
    execFileSync('python3', ['-c', `
from PIL import Image, ImageFilter
import sys, json
a = Image.open(sys.argv[1]).getchannel('A').filter(ImageFilter.MaxFilter(5))
used = Image.new('L', a.size)
for x,y,w,h in json.loads(sys.argv[2]):
    box = x,y,x+w,y+h
    assert not used.crop(box).getbbox()
    used.paste(255, box)
    a.paste(0, box)
assert not a.getbbox(), a.getbbox()
`, dir + 'masks/' + mask + '.webp', JSON.stringify(boxes)], {cwd:root});
  }
});

test('PF4 click walk spends the remaining distance at a corner without crossing the ice rails', async () => {
  const {syncSceneZone} = await import('./helpers/m2-map.mjs');
  const {createGame} = await import('../src/game.js');
  const {canWalk} = await import('../src/walk.js?v=k1d');
  const game = createGame();
  syncSceneZone('th');
  game.paused = false;
  const p = game.player;
  Object.assign(p, {x:3000,y:407,path:[[3001,407],[3007,407],[3030,407]],tx:3030,ty:407});
  game.stepWorld(120);
  assert.equal(p.x,3015);
  assert.equal(p.y,407);
  for (const dt of [16, 33, 120]) {
    Object.assign(p,{x:2890,y:420,path:null,tx:null});
    for (const [x,y] of [[3198,466],[3494,598],[3445,804],[3232,956]]) {
      assert.ok(game.walkTo(x,y));
      for (let ms=0; p.path && ms<6000; ms+=dt) {
        const [a,b] = [p.x,p.y];
        game.stepWorld(dt);
        assert.ok(canWalk(p.x,p.y));
        assert.ok(Math.hypot(a-p.x,b-p.y) <= dt*.125 + 1e-6);
      }
      assert.ok(Math.hypot(x-p.x,y-p.y)<5, JSON.stringify({dt,x,y,p}));
      assert.equal(p.tx,null);
    }
  }
});
