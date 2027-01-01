import {assertModuleRelease} from './helpers/release-imports.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Offscreen canvases (textures) may use shadowBlur once; the frame context never may use filter/shadowBlur.
const sets=[];
const proxyCtx=(frame,log)=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{
  get:(o,k)=>k in o?o[k]:(k==='drawImage'?(...a)=>log.draw++:()=>{}),
  set:(o,k,v)=>{o[k]=v;if(frame&&(k==='filter'||k==='shadowBlur'))sets.push(k);return true;}
});
globalThis.document={createElement:()=>({width:0,height:0,getContext(){return proxyCtx(false,{draw:0});}})};
const art=await import('../src/battle-ultimate.js');
const paths=await import('../src/battle-special.js');
const soft=await import('../src/fx-soft.js');

const body=(x,y,h)=>({x,y,w:h*.6,h,feet:y+h/2,top:y-h/2,l:x-h*.3,r:x+h*.3});
const src=body(160,380,110);
const specialKey=id=>paths.arenaMoves[id]||(id==='teamJudgment'?'judgment':id);

for (const [id,style] of Object.entries(art.ultimateStyles)) test('TV6 soft effect renders every phase without error · '+id,()=>{
  for (const n of [1,3]) for (const boss of [false,true]) for (const reduced of [false,true]) {
    const targets=Array.from({length:n},(_,i)=>body(700+i*110,380+i*18,110));
    const hits=targets.map((_,i)=>500+i*60), log={draw:0};
    const c=proxyCtx(true,log);
    for (let ms=0;ms<hits[n-1]+800;ms+=40) {
      art.drawUltimate(c,style,src,targets,hits,ms,1440,810,boss,reduced);
      if (!reduced) paths.drawSpecial(c,specialKey(id),src,targets,hits,ms,style);
    }
  }
  assert.deepEqual(sets,[],'frame loop does not use ctx.filter or shadowBlur');
});

test('TV6 impact stamps soft textures at the hit frame (not hard strokes)',()=>{
  const log={draw:0}, c=proxyCtx(true,log), t=[body(700,380,110)];
  art.drawUltimate(c,art.ultimateStyles.thor,src,t,[500],560,1440,810,false,false);
  assert.ok(log.draw>20,'many soft textures drawn at impact: '+log.draw);
});

test('TV6 reduced motion draws far fewer layers than full effects',()=>{
  const t=[body(700,380,110)], full={draw:0}, low={draw:0};
  art.drawUltimate(proxyCtx(true,full),art.ultimateStyles.lucifer,src,t,[500],560,1440,810,true,false);
  art.drawUltimate(proxyCtx(true,low),art.ultimateStyles.lucifer,src,t,[500],560,1440,810,true,true);
  assert.ok(low.draw<full.draw/2,`${low.draw} vs ${full.draw}`);
});

test('TV6 fx-soft helpers are deterministic and bounded',()=>{
  assert.equal(soft.hash(3,4),soft.hash(3,4));
  const log={draw:0}, c=proxyCtx(true,log);
  soft.embers(c,{x:0,y:0,t:300,n:40,col:'#ff8800'});
  assert.ok(log.draw<=80);
  assert.match(soft.hotOf('#000000',.5),/^#8[0-9a-f]8[0-9a-f]8[0-9a-f]$/);
});

test('TV6 cache id is shared by the edited modules',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  for (const m of ['fx-soft','battle-ultimate','battle-special','summon-motion','battle-fx','ui']) {
    const url=assertModuleRelease('src/'+m+'.js',html,null,{entry:m==='ui'});
    const tags=m==='ui' ? '-tv6v-tv6w-tv6p2-tv6r3-sd5-sd7' : m==='summon-motion' ? '-tv6v-tv6w-tv6r3' : '-tv6v';
    assert.match(url,new RegExp(tags+'(?:-[a-z0-9]+)*$'),m);
  }
});
