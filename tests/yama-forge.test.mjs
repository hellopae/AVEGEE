import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {forgeFrame} from '../src/yama-forge.js';

for (const zone of ['th','asia','west','cyberhell']) {
 const root=new URL('../img/yama-forge/'+zone+'/',import.meta.url);
 const catalog=JSON.parse(readFileSync(new URL('index.json',root),'utf8'));
 test(zone+' • each action exports only its playable views',()=>{
  const side=['guard','slash','fire','charge','hurt','ko','sit','sleep','wake'];
  const front=['nod','think','scratch','thumbsUp','doze','rice','tea','water','medicine','largeWater','largeMedicine'];
  const map=['idle','walk','run','hop'];
  assert.deepEqual(Object.keys(catalog).sort(),[...map,...side,...front,'ring'].sort());
  for(const [key,m] of Object.entries(catalog)){
   const directions=map.includes(key)?['down','left','right','up']:side.includes(key)?['left','right']:key==='ring'?['right']:['down'];
   assert.deepEqual(Object.keys(m.clips).sort(),directions,key);
   assert.equal(new Set(Object.values(m.clips).flat()).size,m.frames.length,key);
   const sheet=readFileSync(new URL(key+'.webp',root));
   assert.equal(m.revision,createHash('sha256').update(sheet).digest('hex').slice(0,16),key);
  }
 });
 test(zone+' • vertical jumps tuck, steps land and the bell matches its sound',()=>{
  const {hop,ring,walk,run}=catalog;
  for(const d of Object.keys(hop.clips)){
   const frames=hop.clips[d].map(id=>hop.frames[id]);
   const height=frames[0][3];
   assert.ok(frames[1][3]<height && frames[10][3]<height);
   // A translated standing sprite would keep the same cropped height.
   assert.ok(frames[5][3]<height*.95 && frames[5][5]<frames[0][5]-90);
   assert.deepEqual(frames[0].slice(2),frames.at(-1).slice(2));
  }
  for(const d of Object.keys(run.clips)){
   const sole=(m,i)=>{const f=m.frames[m.clips[d][i]];return f[5]+f[3];};
   for(const i of [0,6]){
    assert.ok(Math.abs(sole(walk,i))<=3);
    assert.ok(Math.abs(sole(run,i))<=3 && sole(run,i+4)<-4);
   }
  }
  assert.equal(ring.events[0].ms,310);
  assert.equal(ring.events[0].frame,forgeFrame(ring,310));
 });
 test(zone+' • sitting stays on the shadow for every direction and breath',()=>{
  const {sit}=catalog;
  for(const [, , ,height, ,top] of sit.frames)assert.equal(top+height,1);
 });
 test(zone+' • Forge clips have complete, registered sprites',()=>{
  let count=0;
  for(const [name,m] of Object.entries(catalog)){
   assert.ok(statSync(new URL(name+'.webp',root)).size>500);
   assert.ok(m.w<=4096 && m.h<=4096 && m.res>0);
   assert.ok(m.durations.every(t=>t>0));
   for(const list of Object.values(m.clips)){
    assert.equal(m.durations.length,list.length);
    let clock=0;
    for(const [i,id]of list.entries()){
     assert.equal(forgeFrame(m,clock+.01),i);
     const [x,y,w,h,l,t]=m.frames[id];
     assert.ok(w>1&&h>1&&x>=0&&y>=0&&x+w<=m.w&&y+h<=m.h);
     assert.ok(Number.isFinite(l+t));
     clock+=m.durations[i];count++;
    }
    assert.equal(forgeFrame(m,clock+.1),m.loop?0:list.length-1);
   }
  }
  assert.equal(count,502);
 });
 test(zone+' • retained views share the approved step, strike, palm and bell times',()=>{
  const {slash,fire,ring,walk,run}=catalog;
  assert.equal(slash.durations.reduce((a,b)=>a+b),580);
  assert.equal(forgeFrame(slash,259),9);
  assert.equal(forgeFrame(slash,260),10);
  assert.equal(forgeFrame(fire,300),6);
  assert.equal(forgeFrame(ring,310),4);
  assert.equal(walk.durations.length,12);
  assert.equal(run.durations.length,12);
  assert.notDeepEqual(run.frames,walk.frames);
 });
}
