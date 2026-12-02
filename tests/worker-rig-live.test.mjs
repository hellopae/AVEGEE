import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {drawWorker,WORKER_SHEETS_V2,workerFit,workerRow} from '../src/workers.js';
import {TH_WALK_PARTS,TH_WALK_SRC,WORKER_MEAL_PARTS,WORKER_MEAL_SRC} from '../src/worker-meal-rig-assets.js';
import {WORKER_REGION_RIGS} from '../src/worker-region-rig-assets.js';
import {WORKER_RIGS} from '../src/worker-rig-assets.js';

const assets=[];
globalThis.Image=class{
  set src(path){this.path=path;this.complete=true;this.naturalWidth=1200;assets.push(path);}
};
const args=[],scales=[],shadows=[];
const ctx={save(){},restore(){},beginPath(){},ellipse(...a){shadows.push(a);},fill(){},translate(){},
  scale(...a){scales.push(a);},drawImage(...a){args.push(a);}
};
const cases=[
  {},{moving:true,heading:'side'},{moving:true,heading:'up'},{moving:true,heading:'down'},
  {moving:true,cargo:'ngiwWood'},{moving:true,cargo:'dabShards'},
  ...['build','repair','supervise'].map(kind=>({arrived:true,job:{kind}})),
  ...['ngiwWood','dabShards'].map(material=>({arrived:true,job:{kind:'gather',phase:'collect',material}})),
];
const near=(got,want)=>assert.ok(Math.abs(got-want)<1e-9,`${got} ≠ ${want}`);

test('the game selects each worker pose and preserves fit and facing',()=>{
  for(const [zone,rig] of Object.entries(WORKER_RIGS)){
    for(const state of cases)for(let frame=0;frame<4;frame++){
      const worker={id:'worker:1',homeZone:zone,x:100,y:180,face:-1,...state};
      const row=workerRow(worker,true),page=rig.walk.rows[row]?rig.walk:rig.work;
      const fit=workerFit(WORKER_SHEETS_V2[zone],row),scale=48*fit.scale/320;
      args.length=scales.length=0;
      drawWorker(ctx,worker,frame*160,48);
      const side=row===1;
      const regional=WORKER_REGION_RIGS[zone];
      const idle=row===0;
      const parts=side?[(regional?.walk??TH_WALK_PARTS)[Math.floor(frame*160/88)%8]]:idle?[(regional?.meal??WORKER_MEAL_PARTS).idle]:page.rows[row][frame];
      assert.equal(args.length,parts.length);
      assert.deepEqual(scales,[[-1,1]]);
      for(const [i,[x,y,w,h,dx,dy]] of parts.entries()){
        assert.equal(args[i][0].path,side?(regional?.walkSrc??TH_WALK_SRC):idle?(regional?.src??WORKER_MEAL_SRC):page.src);
        assert.deepEqual(args[i].slice(1,5),[x,y,w,h]);
        const [destX,destY,width,height]=args[i].slice(5);
        near(destX,(-160+fit.dx+dx)*scale);near(destY,(-320+dy)*scale);
        near(width,w*scale);near(height,h*scale);
      }
    }
    for(const page of Object.values(rig))assert.equal(assets.filter(src=>src===page.src).length,1);
  }
  assert.equal(assets.some(src=>src.includes('sheet-v2')),false);
});
test('the first download covers walking; work remains available on demand and resting uses its own existing pose',()=>{
  const catalog=JSON.parse(readFileSync('img/preload-catalog.json','utf8'));
  for(const [zone,rig] of Object.entries(WORKER_RIGS)){
    assert.ok(Object.values(rig).every(page=>statSync(page.src).size>1000));
    assert.ok(catalog.zones[zone].includes(rig.walk.src));
    assert.ok(!catalog.zones[zone].includes(rig.work.src));
    assert.ok(!catalog.zones[zone].includes(`img/workers/worker-${zone}-sheet-v2.webp`));
    drawWorker(ctx,{homeZone:zone,x:100,y:180,sitting:true},0,48);
    assert.equal(args.at(-1)[0].path,`img/workers/worker-${zone}-rest-v1.webp`);
  }
});

test('Thai walking coils have room to swing and the repair shadow reaches the far brick on both sides',()=>{
  const {walk,work}=WORKER_RIGS.th;
  for(const col of [0,1]) {
    assert.ok(walk.rows[1][col].some(([, , width, , x])=>x+width>320));
  }
  const height=48,x=100,fit=workerFit(WORKER_SHEETS_V2.th,8);
  for(const face of [1,-1])for(let col=0;col<4;col++){
    drawWorker(ctx,{homeZone:'th',x,y:180,face,arrived:true,job:{kind:'repair'}},col*160,height);
    const [cx,,rx,ry]=shadows.at(-1);
    const edge=Math.max(...work.rows[8][col].map(([, , width, , atX])=>atX+width));
    assert.ok((cx-x)*face+rx>=(edge-160+fit.dx)*height*fit.scale/320);
    assert.ok(ry>height*.065);
  }
});
