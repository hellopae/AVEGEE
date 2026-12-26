import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {commandHarness} from './helpers/r2-battle-runtime.mjs';
import {drawSummon, drawSummonPose, hasSummonMotion, isStationarySummon, summonContacts, warmSummon, wukongArmy} from '../src/summon-motion.js';
import {ultimateStyles} from '../src/battle-ultimate.js';

const manifest = JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json',import.meta.url)));
globalThis.fetch = async () => ({ok:true,json:async()=>manifest});
const pending = [];
globalThis.Image = class {
  set src(url) { this.path = url.split('?')[0]; pending.push(this); }
};
const gradient = {addColorStop(){}};
const bodies = [], copies = [];
function context() {
  return new Proxy({
    createRadialGradient:()=>gradient, createLinearGradient:()=>gradient, getTransform:()=>({a:1}),
    drawImage(image,x,y,w,h) {
      if (image instanceof Image) bodies.push(image.path);
      if (image.orange) {
        assert.ok(image.width>=w && image.height>=h, `cropped clone: ${w}×${h} from ${image.width}×${image.height}`);
        copies.push(this.globalCompositeOperation);
      }
    },
    fillRect() { if (this.globalCompositeOperation==='source-atop') this.canvas.orange=true; }
  }, {get:(obj,k)=>obj[k] ?? (()=>{})});
}
// A new HTML canvas is rectangular, even when the requested square fits its width.
globalThis.document = {createElement:()=>({width:300,height:150,getContext(){
  const ctx=context();ctx.canvas=this;return ctx;
}})};
const src={x:200,feet:420,h:75};
const targets=Array.from({length:4},(_,i)=>({x:600+80*i,y:350,h:100,feet:400}));
const sheets={wukong:'boss-wukong-asia',hanuman:'boss-hanuman-th',musashi:'char-musashi-asia',
  ryujin:'boss-ryujin-asia',jormungandr:'boss-jormungandr-west',lupin:'char-lupin',thor:'col-s9',lucifer:'col-s10'};

for (const [key,sheet] of Object.entries(sheets)) test('TV6-R3 first helper command waits for its drawable sheet · '+key,async()=>{
  const {g,ctx,execute,phase}=commandHarness(async()=>({}));
  Object.assign(ctx,{ultimateStyles,hasSummonMotion,warmSummon,matchMedia:()=>({matches:false})});
  g.battle.summoned={key};
  let confirmed=0;
  g.confirmBattleCommand=()=>{confirmed++;return false;}; // stop at the boundary before the card clock starts
  const command=execute('helper:move');
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(confirmed,0);
  assert.equal(phase(),'preparing');
  assert.equal(pending.length,1);
  const image=pending.shift(), mode=key==='ryujin'?'group':'attack';
  assert.equal(image.path,manifest.sprites['foe:'+sheet+':'+mode].src);
  image.onload();
  await command;
  assert.equal(confirmed,1);
  bodies.length=copies.length=0;
  if (isStationarySummon(key)) assert.ok(drawSummonPose(context(),key,src,-300));
  else drawSummon(context(),key,src,targets,summonContacts(key,targets),180);
  // WK1: Wukong's pose cells are tinted once and stamped per clone, so the sheet itself is read once per cell
  if (key==='wukong') { assert.ok(bodies.length>=1 && bodies.every(p=>p===image.path)); assert.ok(copies.length>=targets.length*2); }
  else assert.deepEqual(bodies,[image.path]);
  assert.equal(pending.length,0);
});

test('TV6-R3 small Wukong casts composite a complete orange body and glow per clone',async()=>{
  const ready=warmSummon('wukong');
  await new Promise(resolve=>setImmediate(resolve));
  pending.shift()?.onload();
  await ready;
  for (const n of [4,1,2,3]) {
    const foes=targets.slice(0,n);
    for (const ms of [340,590,900]) {
      copies.length=0;
      drawSummon(context(),'wukong',src,foes,summonContacts('wukong',foes),ms);
      assert.deepEqual(copies,Array(wukongArmy(n)).fill(['source-over','lighter']).flat());
    }
  }
});
