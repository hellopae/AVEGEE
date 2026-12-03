// E7-9: Nira's 8-frame th walk from the hybrid rig.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
globalThis.Image=class{constructor(){this.complete=true;this.naturalWidth=1600;}set src(v){this._s=v;}get src(){return this._s;}};
const {NIRA_TH_WALK}=await import('../src/nira-rig-assets.js');
const {drawNiraRigWalk,niraRigFrame}=await import('../src/nira-rig-walk.js');
const rec=()=>{const calls=[];return {calls,ctx:new Proxy({},{get:(o,k)=>k in o?o[k]:(...a)=>calls.push([k,...a]),set:(o,k,v)=>(o[k]=v,true)})};};

test('E7-9 the embedded clips are the hybrid rig JSON: 8 frames each way, atlas file exists',()=>{
 const json=JSON.parse(readFileSync('img/nira-rig-v1/th/nira-th-hybrid.json','utf8'));
 assert.deepEqual(NIRA_TH_WALK.clips['walk-left'],json.clips['walk-left']);assert.deepEqual(NIRA_TH_WALK.clips['walk-right'],json.clips['walk-right']);
 assert.equal(NIRA_TH_WALK.clips['walk-left'].length,8);assert.equal(NIRA_TH_WALK.clips['walk-right'].length,8);
 assert.ok(existsSync(NIRA_TH_WALK.src));
});
test('E7-9 eight frames over the old 56-unit stride (7 per frame), never negative, wraps',()=>{
 assert.deepEqual([0,6.9,7,14,49,55.9,56,63].map(niraRigFrame),[0,0,1,2,7,7,0,1]);assert.equal(niraRigFrame(-30),0);
});
test('E7-9 the rig draws body then head on the foot line, scaled by h, mirrored for the left',()=>{
 const r2=rec();const ok=drawNiraRigWalk(r2.ctx,100,200,50,0,1);assert.equal(ok,true);
 const t=r2.calls.find(c=>c[0]==='translate');assert.deepEqual(t.slice(1),[100,200],'origin = the foot point');
 const sc=r2.calls.find(c=>c[0]==='scale');assert.deepEqual(sc.slice(1),[-50,50],'facing right (face +1)');
 const l=rec();drawNiraRigWalk(l.ctx,100,200,50,0,-1);assert.deepEqual(l.calls.find(c=>c[0]==='scale').slice(1),[50,50],'facing left');
 assert.ok(r2.calls.filter(c=>c[0]==='drawImage').length>=2,'body + head pieces');
 const f=rec(),g=rec();drawNiraRigWalk(f.ctx,0,0,50,0,1);drawNiraRigWalk(g.ctx,0,0,50,7,1);assert.notDeepEqual(f.calls,g.calls,'the next 7 units show the next frame');
});
test('E7-9 Nira uses the rig (E8: every region has one now; a region without a rig keeps its own sheet)',()=>{
 const art=readFileSync('src/art.js','utf8');
 assert.match(art,/key === 'crew-nira' && niraRigRegion\(zoneOf\(\)\) && drawNiraRigWalk\(/);
});
