import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
const base=path=>execFileSync('git',['show','de9a9e2b:'+path],{maxBuffer:8<<20,encoding:'utf8'})
const local=path=>readFileSync(import.meta.dirname+'/'+path)
const load=path=>JSON.parse(local(path+'.json'))
const floors=s=>Object.fromEntries([...s.matchAll(/export const (\w+) = ([^;]+);/g)].map(([,k,f])=>[k,JSON.parse(f)]))
const baked='src/route-blockout/rooms-baked.js'
const after=floors(readFileSync(baked,'utf8')),before=floors(base(baked))
let count=0
for(const k of ['westRoomFloors','cyberhellRoomFloors']){
 assert.notDeepEqual(before[k].canteen,after[k].canteen)
 delete before[k].canteen;delete after[k].canteen
}
assert.deepEqual(after,before)
console.log('identical baked rooms',Object.values(after).reduce((n,r)=>n+Object.keys(r).length,0))
const raw=readFileSync('index.html','utf8')
assert.equal(raw.replace(/\?v=([^-"]+)-([^-"]+)-cn1b-/g,(_,a,b)=>{count++;return '?v='+a+'-'+b+'-'}),base('index.html'))
assert.equal(count,10)
console.log('versioned paths',count)
const other=load('other-rooms')
let frames=0
for(const z of ['th','asia','west','cyberhell']){
 assert.deepEqual(other[z],other[z+'-now']);frames+=Object.keys(other[z]).length
}
assert.equal(frames,42)
console.log('matching room frames',frames)
for(const z of ['west','cyberhell']){
 const get=p=>load(z+'-'+p)
 const d=get('dialog')
 assert.deepEqual(d.errors,[])
 for(const [q,enabled] of [['dialog-default',false],['dialog-off',false],['dialog-unlit',true],['dialog',true]]){
  const {info,requests,errors}=get(q)
  assert.deepEqual(errors,[])
  assert.deepEqual(info.spawn.slice(0,2),enabled?[.812,.834]:[.5,.9])
  assert.deepEqual([info.exit.x,info.exit.y],enabled?[.884,.95]:[.5,.9])
  assert.equal(info.canvases.some(([w,h])=>w===167&&h===90),q==='dialog')
  assert(requests.includes(enabled?'img/food-art/interior-'+z+'-v1.webp':'img/food-art/interior.webp'))
 }
 const statsText=local(z+'-sweep.log').toString()
 for(const check of ['viaNativeGrid: 0','reachPercent: 100','routes: 289'])assert.equal(statsText.split(check).length,5)
 assert.equal(local(z+'-strict.log').toString().split('overlap 0').length,7)
 console.log(z,'four UI modes and floor checks OK')
 for(const [x,y] of [['original','default'],['off-old','off']])
  { assert(get(x).raw); assert.equal(get(x).raw,get(y).raw);assert(local(z+'-'+x+'.webp').equals(local(z+'-'+y+'.webp'))) }
 const log=get('after-service')
 assert.equal(log.length,20);assert.deepEqual(log,get('before-service'))
 const range=k=>[Math.min(...log.map(x=>x[k])),Math.max(...log.map(x=>x[k]))]
 console.log(z, 'dialog requests',d.requests.length,'fallback images identical, 20 matching rounds incl saves',Object.fromEntries(['stock','pickup','delivered','meals','served','cooked'].map(k=>[k,range(k)])))
 for(const phase of ['before','after','empty','unlit','motion','original','default','off-old','off','perf-base','perf-next']){
  const r=get(phase);assert.deepEqual(r.errors,[])
  if(r.reads){assert.deepEqual(r.reads,[]);assert.deepEqual(r.bad,[])}
 }
 assert.equal(get('empty').differentPixels,0)
 assert.equal(get('after').reducedDiff,0);assert.equal(get('motion').pulses,8)
 for(const phase of ['before','after'])assert.equal(get(phase).walk.length,36)
 const stats=['perf-base','perf-next'].map(phase=>{
  const {mean,dt,layers,nativeDpr}=get(phase)
  assert.equal(nativeDpr,2);assert.equal(dt.length,144);assert.deepEqual(layers[0].slice(0,2),[2880,1800])
  dt.sort((a,b)=>a-b)
  return {mean,median:dt[72],p95:dt[136]}
 })
 const delta=stats[1].mean-stats[0].mean
 console.log(z, '36 points, empty + reduced-motion diffs = 0, 8 light frames. draw ms',stats,'delta',delta)
 assert(delta<=1.5)
}
let total=0
for(const k of [0,1,2,3]){
 const path='tests-'+k,log=local(path+'.log').toString()
 assert.equal(Number(local(path+'.exit')),0)
 const n=Number(log.match(/ℹ tests (\d+)/)[1])
 assert(log.includes('ℹ pass '+n+'\n'));total+=n
 console.log('group',k,n)
}
console.log('total',total)
