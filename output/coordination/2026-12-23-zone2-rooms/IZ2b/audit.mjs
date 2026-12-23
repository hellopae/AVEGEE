import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {asiaRoomFloors,roomFloors} from '../../../../src/route-blockout/rooms-baked.js';
import {roomBlockout} from '../../../../src/route-blockout/room-floor.js';
import {asiaRooms,roomCuts} from '../../../../src/route-blockout/rooms.js';
import {importMap,readReleaseFile,assertModuleRelease} from '../../../../tests/helpers/release-imports.mjs';
const base=f=>execFileSync('git',['show','14158ecf:'+f],{encoding:'utf8',maxBuffer:10**7});
const before=base('src/route-blockout/rooms-baked.js');
const thai=JSON.parse(before.split('export const roomFloors = ')[1].split(';')[0]);
const old=JSON.parse(before.split('export const asiaRoomFloors = ')[1].split(';')[0]);
assert.deepEqual(roomFloors,thai);
for(const [key,room] of Object.entries(old))assert.deepEqual(asiaRoomFloors[key],room);
console.log('unchanged',Object.keys(thai).length,'th',Object.keys(old).length,'asia');
const newKeys=Object.keys(asiaRooms).filter(k=>!old[k]);
assert.deepEqual(newKeys,['dab','lan','krajok','sawan','tea','canteen']);
const index=importMap(readReleaseFile('index.html')),prior=importMap(base('index.html'));
const diffs=Object.keys(index).filter(k=>index[k]!==prior[k]);
assert.equal(diffs.length,6);
for(const k of diffs){
 const [a,b,...rest]=prior[k].split('-iz2b-').join('-').split('?v=')[1].split('-');
 assert.equal(index[k],prior[k].split('?v=')[0]+'?v='+[a,b,'iz2b',...rest].join('-'));
 const path=k.slice(2).split('?')[0];
 for(const f of ['index.html','output/game-review/index.html'])assertModuleRelease(path,readReleaseFile(f));
 console.log(k,index[k].slice(0,67));
}
const load=f=>readFileSync(new URL(f,import.meta.url),'utf8');
let stops=0,steps=0,points=0;
for(const k of newKeys){
 const path=JSON.parse(load(k+'/paths.json')),edges=JSON.parse(load(k+'.points'));
 for(const s of path)assert.ok(s.n<=1200 && Math.hypot(s.target[0]-s.got[0],s.target[1]-s.got[1])<1e-6);
 assert.ok(edges.length>=10);
 const {image}=asiaRooms[k];
 for(const q of ['', '?blockout=0','?blockout=01','?light=1'])assert.equal(roomBlockout('asia',k,image,q),null);
 for(const z of ['th','west','cyberhell'])assert.equal(roomBlockout(z,k,image,'?blockout=1'),null);
 const trace=load(k+'.log');
 assert.equal(trace.match(/pixels 0 None commands/g).length,3);
 assert.equal(trace.match(/True/g).length,2);
 assert.doesNotMatch(trace,/ERROR|404 /);
 const still=load(k+'.motion');
 assert.match(still,/reduced motion diff bbox None/);
 assert.match(still,/active motion diff bbox \(/);
 assert.match(still,/runtime reads 0/);
 console.log(k, Object.keys(roomCuts(k,'asia')).length, 'cuts', edges.length,'edges',path.length,'targets');
 stops+=path.length;steps+=path.reduce((n,s)=>n+s.n,0);points+=edges.length;
}
console.log({stops,steps,points});
