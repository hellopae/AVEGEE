import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const read=p=>readFileSync(p,'utf8');
const base=p=>execFileSync('git',['show','d728e019:'+p],{encoding:'utf8',maxBuffer:10_000_000});
const baked='src/route-blockout/rooms-baked.js';
assert.equal(read(baked).split('export const westRoomFloors')[0],base(baked));
const html=read('index.html'),changed=html.split('\n').filter(s=>s.includes('-iz3a-'));
assert.equal(changed.length,8);
assert.equal(changed.filter(s=>s.includes('/room.js?')).length,2);
assert.ok(changed.every(s=>/\?v=[\w]+-[\w]+-iz3a-[\w-]+"/.test(s)));
assert.equal(html.replaceAll('-iz3a-','-'),base('index.html'));
console.log('Thai and Asia baked rooms intact. Import map only: 8 URLs, including both room.js entries.');
for(const key of process.argv.slice(2)){
 const json=JSON.parse(read(new URL(key+'/paths.json',import.meta.url)));
 assert.ok(json.every(({target,got,n})=>n<=1200&&target.every((v,i)=>Math.abs(got[i]-v)<1e-7)));
 const spots=JSON.parse(read(new URL(key+'.points',import.meta.url)));
 assert.ok(spots.every(([x,y],i)=>Math.abs((x+.5)/1000-json[i].got[0])<1e-7&&Math.abs((y+.5)/535-json[i].got[1])<1e-7));
 const log=s=>read(new URL(key+'.'+s,import.meta.url));
 assert.equal(log('exact').trim(),key);
 assert.equal(log('log').match(/pixels 0 None/g)?.length,3);
 assert.equal(log('log').match(/commands \d+ \d+ True/g)?.length,2);
 for(const s of ['occupied','motion']){
   assert.match(log(s),/reduced motion diff bbox None/);
   assert.match(log(s),/runtime reads 0/);
 }
 console.log(key,spots.length,'poses',json.length,'stops',json.reduce((a,b)=>a+b.n,0),'steps',log('walk').split('\n')[1]);
}
