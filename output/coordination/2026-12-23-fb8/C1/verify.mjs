import {readFileSync,statSync,readdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import * as now from '../../../../src/route-blockout/rooms-baked.js'
const git=(...args)=>execFileSync('git',args,{maxBuffer:8<<20})
const head=p=>git('show','HEAD:'+p)
const old=await import('data:text/javascript;base64,'+head('src/route-blockout/rooms-baked.js').toString('base64'))
const dir=import.meta.dirname+'/'
const json=f=>JSON.parse(readFileSync(dir+f+'.json'))
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
for (const [zone,rooms] of Object.entries(now)){
 for(const k of Object.keys(old[zone])){
  if(zone==='asiaRoomFloors'&&k==='canteen')continue
  assert.deepEqual(rooms[k],old[zone][k])
 }
 console.log(zone,Object.keys(rooms).length)
}
const path='img/food-art/interior.webp'
assert.deepEqual(readFileSync(path),head(path))
console.log(path,hash(head(path)))
const index=readFileSync('index.html','utf8')
const source=git('diff','--name-only','HEAD','--','src').toString().trim().split('\n')
for(const src of source){
 const lines=index.split('\n').filter(l=>l.includes('"./'+src+'"')||l.includes('"./'+src+'?v=')&&l.includes('": '))
 assert.ok(lines.length&&lines.every(l=>l.split('": ')[1]?.includes('-fb8c1-')),src)
 console.log(src,lines.length)
}
const art=['img/food-art/interior-asia-v1.webp',...readdirSync('img/rooms-wide').filter(s=>/^asia-canteen-.*-v2.webp$/.test(s)).map(s=>'img/rooms-wide/'+s)]
console.log('Image bytes',art.reduce((s,f)=>s+statSync(f).size,0),'source bytes delta',source.reduce((s,f)=>s+statSync(f).size-head(f).length,0),'index delta',statSync('index.html').size-head('index.html').length)
const entries=json('after-service')
assert.deepEqual(entries,json('before-service'))
assert.equal(entries.length,20)
for (const k of ['stock','pickup','delivered','served','cooked','meals']){
 const nums=entries.map(r=>r[k]); console.log(k,Math.min(...nums),Math.max(...nums),nums.reduce((a,b)=>a+b))
}
for(const s of ['before','after','delivery'])assert.deepEqual(json(s).missing,[])
const after=json('after').record,before=json('before').record
const matched=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6
for(const d of [1,2]){
 let n=0,same=0
 for (const [i,r] of after.entries()){
  if(!r.file.endsWith('-d'+d+'.webp')||!r.target)continue
  assert.ok(matched(r.target,r.actual))
  assert.ok(matched(r.target,before[i].target))
  if(matched(before[i].actual,r.actual))same++
  n++
 }
 console.log('DPR',d,'hit',n,'same coordinates as HEAD',same)
 assert.ok(same>=24)
}
assert.equal(json('other-zones').length,18)
assert.ok(json('other-zones').every(o=>o.rawRGBAEqual&&o.changedWebPPixels===0))
console.log('18 other-zone frames identical')
