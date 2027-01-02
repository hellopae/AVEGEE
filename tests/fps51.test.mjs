import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {teamAtlasFace,foeAtlasFace,teamFaceClass,foeFaceClass} from '../src/battle-facing.js';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const sprites=JSON.parse(read('img/combat-animation-v1/manifest.json')).sprites;

test('Musashi stands and attacks towards the opponent on either side',()=>{
 const src='img/z2-events/char-musashi-asia.webp?v=current', key='foe:char-musashi-asia';
 // Standing art points right. The attack sheet points left.
 assert.equal(teamFaceClass(src),'face-native');
 assert.equal(foeFaceClass(src),'face-flip');
 const attack=sprites[key+':attack'];
 for(const frame of attack.modes.attack.frames){
  assert.equal(teamAtlasFace(key,'attack'),-1);
  assert.equal(foeAtlasFace(key,'attack',frame),1);
 }
 assert.deepEqual(attack.anchor,[320,484]);
 assert.deepEqual(sprites[key+':hurt'].anchor,attack.anchor);
 const {contact,durations}=attack.modes.attack;
 assert.equal(durations.slice(0,contact).reduce((sum,n)=>sum+n,0),290);
});
test('Combat atlas cells, anchors, frame durations and contact slots fit the exported sheets',()=>{
 for(const [key,r] of Object.entries(sprites)){
  const [x,y]=r.anchor;
  assert.ok(x>=0 && x<=r.frameWidth && y>=0 && y<=r.frameHeight,key);
  for(const [mode,{frames,durations,contact}] of Object.entries(r.modes)){
   const name=key+' '+mode;
   assert.ok(frames.length && frames.length===durations.length,name);
   assert.ok(frames.every(i=>Number.isInteger(i) && i>=0 && i<r.cols*r.rows),name);
   assert.ok(durations.every(d=>Number.isFinite(d) && d>0),name);
   if(contact!=null)assert.ok(Number.isInteger(contact)&&contact>=0 && contact<frames.length,name);
  }
 }
});
test('Every combat and road import uses the current renderer, including aliases',()=>{
 const {imports}=JSON.parse(read('index.html').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
 for(const name of ['battle-facing','combat-sprites','dungeon-view','scene-atmosphere','ui','yama-sword']){
  const key='./src/'+name+'.js';
  if(name==='dungeon-view')assert.match(imports[key],/^[^?]+\?v=(?:(?!-fps).)*-wk2-fps/);
  assert.match(imports[key],/-fps51(?:-fps54)?(?:-fps55)?(?:-fx2)?(?:-fps57)?(?:-fps58)?$/,name);
  for(const [path,url] of Object.entries(imports))if(path.split('?')[0]===key)assert.equal(url,imports[key]);
 }
});
