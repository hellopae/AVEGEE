import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {MOB} from '../src/data.js';
import {mapMobVisual} from '../src/enemy-art.js';
import {enemyPointerTargets} from '../src/enemy-pointers.js';
import {drawMapMob} from '../src/scene.js';
import {foeUnits} from '../src/battle-foe-size.js';
import {foeCombatKeys,resolveFoePose} from '../src/foe-combat.js';
import {poseFrame,warmAnimatedSprite} from '../src/combat-sprites.js?v=night-v1';
import {revisedImageUrl} from '../src/asset-preload.js';
import {regionalSpiritAliases,DEDICATED_SPIRIT_ART} from '../src/regional-spirits.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

const manifest=JSON.parse(readFileSync('img/combat-animation-v1/manifest.json'));
const ghosts=['mob-pret','mob-pret2'];

test('F4B map and arena use the same two hungry ghosts, including the pointer and event art override',()=>{
  for(const [kind,key] of ghosts.entries()){
    const m={id:1,kind,x:10,y:15};
    assert.deepEqual(mapMobVisual(m),{key,h:MOB.h*2.25});
    const [marker]=enemyPointerTargets({zone:'th',devaTestStatus:()=>null,zoneEventStatus:()=>null,mobs:[m]});
    assert.equal(marker.h,MOB.h*2.25);
    assert.equal(foeUnits('img/'+key+'.webp?v=1'),2.25);
    assert.equal(mapMobVisual({...m,eventArt:'mob-pop'}).h,MOB.h);
  }
  assert.equal(foeUnits('img/boss-frontier-th.webp'),foeUnits('img/CyberHell/boss-frontier-cyberhell.webp'));
  assert.equal(foeUnits('img/boss-frontier-th.webp'),1.85*1.5);
});

test('F4B resisting souls grow only in their own encounter, including named and regional art',()=>{
  const paths=new Set(Object.values(DEDICATED_SPIRIT_ART));
  for(const zone of ['th','asia','west','cyberhell'])
    for(const src of Object.values(regionalSpiritAliases(zone))) paths.add('img/'+src);
  for(const src of paths){
    assert.equal(foeUnits(src,{battleKind:'soul'}),1.5,src);
    assert.equal(foeUnits(src,{battleKind:'prisonBreak'}),1,src);
  }
});

test('F4B real map renderer follows travel, switches back to four breathing cells and respects reduced motion',async t=>{
  const calls=[];
  const noop=()=>{};
  const ctx={drawImage:(im,...args)=>calls.push([im.url,...args]),save:noop,restore:noop,translate:noop,scale:noop,beginPath:noop,ellipse:noop,fill:noop};
  const before=globalThis.Image;
  t.after(()=>{globalThis.Image=before;});
  t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>manifest}));
  globalThis.Image=class {
    set src(url){
      this.url=url.split('?')[0];
      this.naturalWidth=url.includes('walk-vertical')?896:2048;
      this.naturalHeight=url.includes('walk-vertical')?400:512;
      this.onload();
    }
  };
  for(const [kind,key] of ghosts.entries()){
    const m={kind,x:100,y:200},draw=(time,reduced=false)=>{
      drawMapMob(ctx,m,key,100,time,'th',reduced);
      return calls.at(-1);
    };
    assert.ok(await warmAnimatedSprite('foe:'+key,'idle'));
    const idle=manifest.sprites['foe:'+key+':idle'];
    assert.deepEqual([0,350,610,950,1230].map(ms=>draw(ms)[1]),[0,512,1024,1536,0]);
    assert.equal(draw(1300)[0],idle.src);
    m.x+=14;
    assert.deepEqual(draw(1400).slice(0,3),['img/'+key+'-walk.webp',512,0]);
    m.y-=14;
    assert.deepEqual(draw(1500).slice(0,3),['img/enemy-walk-vertical/'+key+'.webp',448,200]);
    assert.equal(draw(1900)[0],idle.src);
    assert.equal(draw(2100,true)[0],'img/'+key+'.webp');
    for(const mode of ['idle','attack','hurt','heavy','group','ko']){
      const pick=resolveFoePose(manifest.sprites,foeCombatKeys('img/'+key+'.webp','th'),[mode]);
      const a=pick.rec.modes[mode];
      assert.equal(poseFrame(0,a.frames,a.durations,a.loop),a.frames[0]);
      assert.ok(a.frames.length>=2);
    }
  }
});

test('F4B all 25 Arunadet frames have clear side margins and no original internal straight wing cut',()=>{
  execFileSync('python3',['-c',`
import json,numpy as np
from PIL import Image
n=0
for k,r in json.load(open('img/combat-animation-v1/manifest.json'))['sprites'].items():
 if not k.startswith('boss:th:boss-tester'): continue
 w,h=r['frameWidth'],r['frameHeight']
 a=np.asarray(Image.open(r['src']))[:,:,3]>40
 for mode in r['modes'].values():
  for f in mode['frames']:
   x=f%r['cols']*w
   y=f//r['cols']*h
   cell=a[y:y+h,x:x+w]
   assert cell.any() and not cell[:,:8].any() and not cell[:,-8:].any(), (k,f)
   # The old drawing was cut 19 px INSIDE the cell. Check silhouettes too.
   for side in (cell,cell[:,::-1],cell.T):
    edge=side[side.any(axis=1)].argmax(axis=1)
    runs=np.split(edge,np.flatnonzero(np.diff(edge))+1)
    assert max(map(len,runs))<32, (k,f,max(map(len,runs)))
   n+=1
assert n==25,n
`]);
});

test('F4B client and image revisions reach every changed runtime module',()=>{
  for(const name of ['ui','scene','enemy-pointers','enemy-art','battle-scale','battle-foe-size','combat-sprites','asset-preload'])
    assert.match(assertModuleRelease('src/'+name+'.js',undefined,null,{entry:name==='ui'}),/-f4b-/);
  for(const key of ['boss:th:boss-tester',...ghosts.map(k=>'foe:'+k+':idle')])
    assert.match(revisedImageUrl(manifest.sprites[key].src),/\?v=f4b$/);
});
