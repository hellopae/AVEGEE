import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SUMMONER_KEYS} from '../src/lamp.js';
import {fitAllySizes} from '../src/character-scale.js';
import {mountCombatSprites, poseRecord} from '../src/combat-sprites.js?v=night-v1';
import {drawSummon, drawSummonPose, isStationarySummon, summonAttack, summonContacts, summonFxSource, warmSummon} from '../src/summon-motion.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

const manifest = JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json',import.meta.url)));
globalThis.fetch = async () => ({ok:true,json:async()=>manifest});
globalThis.Image = class {
  set src(url) { this.srcPath=url.split('?')[0]; this.onload(); }
};
const sheets = new Map(Object.values(manifest.sprites).map(r=>[r.src,r]));
const heights = [];
const gradient = {addColorStop(){}};
const ctx = new Proxy({
  getTransform:()=>({a:1}), createLinearGradient:()=>gradient, createRadialGradient:()=>gradient,
  drawImage(image,sx,sy,sw,sh,x,y,w,h) {
    if (image instanceof Image) heights.push(h * sheets.get(image.srcPath).bodyHeight / sh);
  }
},{get:(obj,k)=>obj[k] ?? (()=>{})});
globalThis.document = {createElement:()=>({style:{},getContext:()=>ctx})};
globalThis.getComputedStyle = ()=>({objectPosition:'50% 50%',transform:'none'});
globalThis.requestAnimationFrame = ()=>1;
const near = (a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} vs ${b}`);

function fit(key) {
  const actors = ['taan',key,'yama'].map(key=>({key,box:{w:.7,h:.8},aspect:1}));
  const slots = actors.map((_,i)=>({x:150+i*100,y:450,scale:.94+i*.03}));
  return fitAllySizes(120,actors,slots,{width:1000,height:600}).map(s=>s.h*.8);
}

for (const key of SUMMONER_KEYS) test('PG-S1 standing, dash and cast share one fitted body · '+key,async()=>{
  const [mate,h,hero] = fit('summon-'+key);
  const [adult,,yama] = fit('kan');
  near(mate,adult);
  near(hero,yama);
  near(h,adult*(['jormungandr','ryujin'].includes(key)?2:1.78)*(key==='kumanthong'?.8:1));

  const {sheet,mode,face} = summonAttack(key);
  const rec = poseRecord(manifest.sprites,sheet,mode);
  assert.ok(await warmSummon(key,'helper:attack'));
  // A standing image with a transparent margin above and below its body.
  const pixels = new Uint8Array(10*4);
  pixels[7]=pixels[35]=255;
  ctx.getImageData=()=>({data:pixels});
  const rect = ()=>({left:0,top:0,height:h/.8,width:h/8});
  const image = {src:key,style:{},complete:true,naturalHeight:10,naturalWidth:1,getBoundingClientRect:rect};
  const root = {dataset:{},getBoundingClientRect:rect,querySelector:()=>image,querySelectorAll:()=>[],
    appendChild(canvas){this.canvas=canvas;}};
  const elapsed = rec.modes.attack.durations.slice(0,3).reduce((a,b)=>a+b);
  await mountCombatSprites({isConnected:true,dataset:{}},[{root,key:sheet,mode,face,startedAt:Date.now()-elapsed,returnToStand:true}]);
  assert.equal(+root.dataset.poseFrame,rec.modes.attack.frames[3]);
  near(parseFloat(root.canvas.style.height)*rec.bodyHeight/rec.frameHeight,h);

  assert.ok(await warmSummon(key));
  const src = {l:80,r:180,x:130,w:100,y:400-h/2,h,feet:400,top:400-h};
  for (const size of [24,300]) {
    const targets = [600,820].map(x=>({x,h:size,feet:450,y:450-size/2}));
    const hits = summonContacts(key,targets);
    heights.length=0;
    if (isStationarySummon(key)) assert.ok(drawSummonPose(ctx,key,src,0));
    else assert.ok(drawSummon(ctx,key,src,targets,hits,hits[0],summonFxSource(key,src)));
    assert.equal(heights.length,key==='wukong'?2:1);
    heights.forEach(v=>near(v,h));
  }
});

test('PG-S1 V6b keeps the pre-boost FX geometry and hit clocks',()=>{
  const src={x:189,y:311,l:100,r:278,top:222,feet:400,w:178,h:178};
  for (const key of ['wukong','musashi'])
    assert.deepEqual(summonFxSource(key,src),{x:150,y:350,l:100,r:200,top:300,feet:400,w:100,h:100});
  for (const key of ['hanuman','ryujin']) assert.equal(summonFxSource(key,src),src);
  for (const [key,hits] of Object.entries({hanuman:[470,665],wukong:[590,645],musashi:[690,690],ryujin:[390,390]}))
    assert.deepEqual(summonContacts(key,[1,2]),hits);
});

test('PG-S1 cache version covers the three renderer modules',()=>{
  for (const name of ['battle-fx','summon-motion','character-scale'])
    assert.match(assertModuleRelease('src/'+name+'.js'),/-pgs1\b/);
});
