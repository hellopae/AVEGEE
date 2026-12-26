// WK1 (owner 27 Dec 2569): Wukong's Monkey Army shows many clones even against a single foe - picture only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {drawSummon, summonContacts, summonFxSource, warmSummon, wukongArmy} from '../src/summon-motion.js';

const manifest = JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json',import.meta.url)));
globalThis.fetch = async () => ({ok:true,json:async()=>manifest});
globalThis.Image = class { set src(url) { this.srcPath=url.split('?')[0]; this.onload(); } };
const sheets = new Map(Object.values(manifest.sprites).map(r=>[r.src,r]));
// every clone = one tinted pose cell stamped into the arena at its place (drawn twice: the body, then its glow)
let clones = [], sprites = 0, at = {x:0,y:0};
const gradient = {addColorStop(){}};
const ctx = new Proxy({
  getTransform:()=>({a:1}), createLinearGradient:()=>gradient, createRadialGradient:()=>gradient,
  translate(x,y) { at = {x,y}; },
  drawImage(image,x,y,w,h) {
    if (image instanceof Image) sprites++;
    else if (image?.bodyHeight && this.globalCompositeOperation !== 'lighter') clones.push({x:at.x, y:at.y, body:h*image.bodyHeight/image.height});
  }
},{get:(obj,k)=>obj[k] ?? (()=>{})});
globalThis.document = {createElement:()=>({style:{},getContext:()=>new Proxy(ctx,{get:(obj,k)=>k==='drawImage'||k==='translate'?()=>{}:Reflect.get(obj,k)})})};

const caster = {l:200,r:380,x:290,w:180,y:560,h:180,feet:650,top:470};
const foesOf = n => Array.from({length:n},(_,i)=>({x:1150+i*190, y:540, feet:600+i*25, h:120}));
const stage = {w:1920, h:1080};
const paint = (foes,ms,opts={stage}) => {
  clones = [];
  const src = summonFxSource('wukong',caster);
  drawSummon(ctx,'wukong',caster,foes,summonContacts('wukong',foes),ms,src,opts);
  return clones;
};

test('WK1 the contact clock of the move is unchanged', async () => {
  assert.ok(await warmSummon('wukong'));
  for (const [n,hits] of [[1,[590]],[3,[590,645,700]],[4,[590,645,700,755]]])
    assert.deepEqual(summonContacts('wukong',foesOf(n)),hits);
});

test('WK1 at least five clones on screen together, against 1, 3 and 4 foes', async () => {
  assert.ok(await warmSummon('wukong'));
  for (const n of [1,3,4]) {
    const foes = foesOf(n), hits = summonContacts('wukong',foes);
    assert.equal(wukongArmy(n),n+5);
    for (let ms=250; ms<=hits[0]+200; ms+=1000/60) {
      const seen = paint(foes,ms);
      assert.equal(seen.length,n+5,`${n} foes at ${ms.toFixed(0)} ms`);
      for (const c of seen) assert.ok(c.x>0 && c.x<stage.w && c.y<=stage.h,`off stage ${n} foes at ${ms.toFixed(0)} ms: ${c.x},${c.y}`);
    }
    // gone before the move ends (the move lasts until the last contact + 600 ms, as before)
    assert.equal(paint(foes,Math.max(...hits)+600).length,0);
  }
});

test('WK1 the clones are spread over every foe and do not stack in one place', async () => {
  assert.ok(await warmSummon('wukong'));
  for (const n of [1,3,4]) {
    const foes = foesOf(n), hits = summonContacts('wukong',foes);
    const seen = paint(foes,hits.at(-1));
    for (const t of foes) assert.ok(seen.some(c=>Math.abs(c.x-t.x)<c.body && Math.abs(c.y-t.feet)<c.body),`no clone at foe x=${t.x}`);
    for (let i=0;i<seen.length;i++) for (let j=i+1;j<seen.length;j++)
      assert.ok(Math.hypot(seen[i].x-seen[j].x,seen[i].y-seen[j].y)>20,`${n} foes: clones ${i} and ${j} overlap`);
  }
});

test('WK1 a foe using the same drawing keeps one clone per target', async () => {
  assert.ok(await warmSummon('wukong'));
  for (const n of [1,3]) assert.equal(paint(foesOf(n),400,{foe:true,stage}).length,n);
});

test('WK1 other summons are not multiplied', async () => {
  for (const key of ['hanuman','musashi']) {
    assert.ok(await warmSummon(key));
    const foes = foesOf(3), hits = summonContacts(key,foes);
    sprites = 0; clones = [];
    drawSummon(ctx,key,caster,foes,hits,400,caster,{stage});
    assert.equal(sprites,1,key);
    assert.equal(clones.length,0,key);
  }
});
