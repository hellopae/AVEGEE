import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { POTS, drawPotSoul } from '../src/pot-souls.js';
import { planDash, dashTiming, ALLY_BODY_HEIGHT } from '../src/battle-dash.js';
import { teamPoseKey, teamAtlasFace, foeAtlasFace } from '../src/battle-facing.js';
import { poseRecord } from '../src/combat-sprites.js';
import { foeUnits, FOE_TIER } from '../src/battle-foe-size.js';
import { assertModuleRelease } from './helpers/release-imports.mjs';

test('Every cauldron keeps feet behind the rim with at least 80% of the figure above it', () => {
  const ctx = new Proxy({}, { get:(_, key) => key === 'createRadialGradient' ? () => ({addColorStop(){}}) : () => {} });
  const env = { px:x=>1920*x, py:y=>1080*y, U:1080, t:420 };
  for (const pot of Object.values(POTS)) for (const [i, cx] of pot.cx.entries()) {
    let feet;
    drawPotSoul(ctx,pot,i,env,(x,y)=>{assert.equal(x,env.px(cx)); feet=y;});
    const depth = feet-env.py(pot.rim.lip / pot.rim.height);
    assert.ok(depth>0 && depth<=env.U*.085*.2);
  }
});

// Measure shipped pixels in one decoder process. Use the same alpha threshold as battle-scale.
const sprites = JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json',import.meta.url))).sprites;
function cells(records) {
  const script = `
import sys,json
from PIL import Image
out=[]
for r in json.load(sys.stdin):
    a=Image.open(r['src']).convert('RGBA').getchannel('A').point(lambda v: 255 if v>40 else 0)
    w,h,c=r['frameWidth'],r['frameHeight'],r['cols']
    out.append([a.crop((i%c*w,i//c*h,i%c*w+w,i//c*h+h)).getbbox() for i in r['modes']['attack']['frames']])
print(json.dumps(out))`;
  return JSON.parse(execFileSync('python3',['-I','-c',script],{cwd:new URL('../',import.meta.url), input:JSON.stringify(records)}));
}

test('All four crews stop left of Severin even from beyond him, including the full mirrored thrust', () => {
  const actors = ['th','asia','west','cyberhell'].flatMap(zone =>
    ['guard','dam','taan','kan','plerng','boon'].map(kind => {
      const key = teamPoseKey(`crew:${zone}:${kind}`,'attack');
      return {zone,kind,key,rec:poseRecord(sprites,key,'attack'),targetSrc:'img/West/zone-boss-west-v2.webp?v=1'};
    }));
  const boxes = cells(actors.map(a=>a.rec));
  const target = {l:800,r:1000,t:300,b:640};
  const left = 900-154; // mirrored idle frame 0 at native height
  assert.equal(foeAtlasFace('boss:west:zone-boss','idle',0),-1);
  const swapped = [];
  actors.forEach((a,i)=>{
    const guard = a.key === 'foe:boss-guanyu-asia';
    if (guard) swapped.push([a.zone,a.kind]);
    for (const x of [200,950]) {
      const src = {l:x-30,r:x+30,t:400,b:500};
      const d = planDash(src,target,8,a);
      assert.equal(d.face,1);
      assert.equal(src.b+d.y,target.b);
      boxes[i].forEach(([l,t,r,b],j)=>{
        // FB8 FT3b: one body height for every cell of the thrust (the blade over his hat does not shrink him any more)
        const h = guard ? ALLY_BODY_HEIGHT[a.key].attack : a.rec.bodyHeight;
        const edge = teamAtlasFace(a.key,'attack')===-1 ? a.rec.frameWidth-l : r;
        const right = x+d.x+(edge-a.rec.anchor[0])*100/h;
        assert.ok(left-right>=7.99, `${a.key} frame ${j} gap ${left-right}`);
      });
    }
  });
  assert.deepEqual(swapped,[['asia','guard']]);
  assert.equal(dashTiming({travel:240,contact:220,pose:620}).hit,520);
});

test('Only the Cyberhell frontier boss receives the 1.5x battle boost', () => {
  assert.equal(foeUnits('img/CyberHell/boss-frontier-cyberhell-v2.webp'),1.5*FOE_TIER.bigBoss);
  for (const k of ['boss-frontier-west','boss-frontier-asia','boss-frontier','zone-boss-cyberhell'])
    assert.equal(foeUnits(k+'.webp'),FOE_TIER.bigBoss);
});

test('TV6-P release covers all aliases and the entry script', () => {
  for (const name of ['ui','battle-dash','battle-foe-size','battle-scale','combat-sprites','pot-souls'])
    assert.match(assertModuleRelease('src/'+name+'.js',undefined,null,{entry:name==='ui'}),
      name==='ui' ? /-tv6p-tv6p1b-tv6v-tv6w-tv6p2-tv6r3-sd5-sd7(?:-fb5b1)?(?:-sf1)?(?:-cb1)?(?:-[a-z0-9]+)*$/ : name==='battle-dash' ? /-tv6p-tv6p2-sd5(?:-[a-z0-9]+)*$/ :
      name==='pot-souls' ? /-tv6p-tv6p1b(?:-tv6v(?:-tv6w)?)?(?:-[a-z0-9]+)*$/ : name==='combat-sprites' ? /-tv6p-tv6w-tv6r3(?:-[a-z0-9]+)*$/ : /-tv6p-sd5(?:-[a-z0-9]+)*$/);
});
