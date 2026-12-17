import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assertModuleRelease} from './helpers/release-imports.mjs';
import {battleBoost} from '../src/character-scale.js';
import {drawSummonPose, hasSummonMotion, isStationarySummon, summonContacts, warmSummon} from '../src/summon-motion.js';
import {drawUltimate, ultimateStyles} from '../src/battle-ultimate.js';

const manifest = JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json',import.meta.url)));
globalThis.fetch = async () => ({ok:true,json:async()=>manifest});
const requests = [], loads = [];
globalThis.Image = class {
  set src(url) { this.path = url.split('?')[0]; requests.push(this.path); loads.push(()=>this.onload()); }
};
const gradient = {addColorStop(){}};
const context = methods => new Proxy({createRadialGradient:()=>gradient,createLinearGradient:()=>gradient,...methods},
  {get:(o,k)=>o[k] ?? (()=>{})});
globalThis.document = {createElement:()=>({getContext:()=>context({})})};

const origin = {x:60,y:32};
const src = {x:360,feet:532,h:370,top:162,r:530,y:347};
const targets = [700,900,1100].map(x=>({x,y:410,h:110,feet:465}));
const sheets = {ryujin:'boss-ryujin-asia',jormungandr:'boss-jormungandr-west',lupin:'char-lupin',thor:'col-s9',lucifer:'col-s10'};

for (const [key,sheet] of Object.entries(sheets)) test('TV6-W standing cast · '+key,async()=>{
  assert.ok(hasSummonMotion(key) && isStationarySummon(key));
  const mode = ['ryujin','thor','jormungandr'].includes(key) ? 'group' : key==='lucifer' ? 'heavy' : 'attack';
  const rec = manifest.sprites['foe:'+sheet+':'+mode];
  const ready = warmSummon(key);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(requests.at(-1),rec.src);
  const frames = [];
  const c = context({
    translate:(x,y)=>assert.deepEqual([x,y],[300,500]),
    scale:(x,y)=>assert.deepEqual([x,y],[-1,1]),
    drawImage:(im,x,y,w,h,dx,dy,dw,dh)=>{
      assert.equal(im.path,rec.src);
      assert.equal(dh,rec.frameHeight*(src.h/rec.bodyHeight));
      frames.push(x/w + y/h*rec.cols);
    }
  });
  // Keep the standing image until the very same preloaded sheet is ready.
  assert.equal(drawSummonPose(c,key,src,-250,origin),null);
  loads.shift()();
  assert.equal(await ready,true);
  assert.equal(loads.length,0);
  const hit = mode==='group' && key!=='ryujin' ? 470 : 390;
  assert.deepEqual(summonContacts(key,targets),targets.map(()=>hit));
  assert.deepEqual(summonContacts(key,targets,410),targets.map(()=>Math.max(hit,410)));
  for (const age of [-250,0,165]) assert.ok(drawSummonPose(c,key,src,age,origin));
  const expected = {group:[1,4,5], heavy:[1,3,4], attack:[0,3,4]};
  assert.deepEqual(frames,key==='ryujin' ? [3,4,5] : expected[mode]);
  assert.equal(drawSummonPose(c,key,src,570,origin),null);
});

test('TV6-W charge and every water beam start at the mirrored jaws until fade-out',async()=>{
  const ready = warmSummon('ryujin');
  await new Promise(resolve=>setImmediate(resolve));
  loads.shift()?.();
  assert.equal(await ready,true);
  assert.equal(battleBoost('summon-ryujin'),2);
  for (const [age,x,y] of [[-245,381,169],[-150,441,380],[0,441,380],[150,440,415],[280,440,415]]) {
    const pose = drawSummonPose(context({}),'ryujin',src,age,origin);
    assert.deepEqual(pose.mouth,{x,y});
    const starts = [], glows = [];
    const c = context({
      translate:(a,b)=>starts.push([a,b]),
      drawImage:(_,a,b,w,h)=>glows.push([a+w/2,b+h/2])
    });
    drawUltimate(c,ultimateStyles.ryujin,pose,targets,[390,390,390],390+age,1440,810,false,false);
    if (age<0) assert.ok(glows.some(([a,b])=>a===x && b===y),'charge');
    if (age>-200) assert.ok(starts.filter(([a,b])=>a===x && b===y).length>=4*targets.length,'four beam layers per target');
  }
});

test('TV6-W leaves the other helpers and release aliases intact',()=>{
  for (const k of ['liangang','eirlin','yomathat','kumanthong']) assert.ok(hasSummonMotion(k) && isStationarySummon(k));
  for (const k of ['hanuman','wukong','musashi']) assert.ok(hasSummonMotion(k) && !isStationarySummon(k));
  for (const k of ['ui','battle-fx','battle-ultimate','summon-motion','combat-sprites'])
    assert.match(assertModuleRelease('src/'+k+'.js',undefined,null,{entry:k==='ui'}),k==='ui' ? /-tv6w-tv6p2-tv6r3-sd5-sd7$/ : ['combat-sprites','summon-motion'].includes(k) ? /-tv6w-tv6r3$/ : /-tv6w$/);
});
