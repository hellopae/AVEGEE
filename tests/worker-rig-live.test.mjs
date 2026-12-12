import {revisedImageUrl} from '../src/asset-preload.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {drawWorker,WORKER_SHEETS_V2,workerFit,workerRow} from '../src/workers.js';
import {TH_WALK_PARTS,TH_WALK_SRC,WORKER_MEAL_PARTS,WORKER_MEAL_SRC} from '../src/worker-meal-rig-assets.js';
import {WORKER_REGION_RIGS} from '../src/worker-region-rig-assets.js';
import {WORKER_RIGS} from '../src/worker-rig-assets.js';
import {imageMeta} from './helpers/image-meta.mjs';

const assets=[],images=new Map();
globalThis.Image=class{
  set src(path){this.path=path;this.complete=true;this.naturalWidth=1200;assets.push(path);images.set(path,this);}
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
        assert.equal(args[i][0].path,revisedImageUrl(side?(regional?.walkSrc??TH_WALK_SRC):idle?(regional?.src??WORKER_MEAL_SRC):page.src));
        assert.deepEqual(args[i].slice(1,5),[x,y,w,h]);
        const [destX,destY,width,height]=args[i].slice(5);
        near(destX,(-160+fit.dx+dx)*scale);near(destY,(-320+dy)*scale);
        near(width,w*scale);near(height,h*scale);
      }
    }
    for(const page of Object.values(rig))assert.equal(assets.filter(src=>src===revisedImageUrl(page.src)).length,1);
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

test('empty-handed walk cels fit their atlas and stay inside the 320 px cell',()=>{
  for(const [zone,{walk}] of Object.entries(WORKER_RIGS)){
    const regional=WORKER_REGION_RIGS[zone];
    const sideSrc=regional?.walkSrc??TH_WALK_SRC,side=regional?.walk??TH_WALK_PARTS;
    assert.equal(side.length,8);
    assert.equal(walk.rows[1].length,8);
    for(const [frame,part] of side.entries()){
      args.length=0;
      const height=40;
      drawWorker(ctx,{homeZone:zone,x:100,y:180,face:1,moving:true,heading:'side',walkDistance:frame*(height*24/320)},0,height);
      assert.equal(args.length,1);
      assert.equal(args[0][0].path,revisedImageUrl(sideSrc));
      assert.deepEqual(args[0].slice(1,5),part.slice(0,4));
    }
    const sideImage=images.get(revisedImageUrl(sideSrc));
    sideImage.complete=false;
    try{
      for(let frame=0;frame<8;frame++){
        args.length=0;
        drawWorker(ctx,{homeZone:zone,x:100,y:180,face:-1,moving:true,heading:'side',walkDistance:frame*6},0,80);
        assert.equal(args[0][0].path,revisedImageUrl(walk.src));
        assert.deepEqual(args[0].slice(1,5),walk.rows[1][frame][0].slice(0,4));
      }
    }finally{sideImage.complete=true;}
    for(const [path,parts] of [
      [sideSrc,side],
      [walk.src,[1,4,5].flatMap(row=>walk.rows[row].flat())],
    ]){
      const {width,height,hasAlpha}=imageMeta(path);
      assert.equal(hasAlpha,true);
      for(const [sx,sy,w,h,x,y] of parts){
        assert.ok(sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=width&&sy+h<=height);
        assert.ok(x>=0&&y>=0&&x+w<=320&&y+h<=320);
      }
    }
  }
});

test('the Thai repair shadow reaches the far brick on both sides',()=>{
  const {work}=WORKER_RIGS.th;
  const height=48,x=100,fit=workerFit(WORKER_SHEETS_V2.th,8);
  for(const face of [1,-1])for(let col=0;col<4;col++){
    drawWorker(ctx,{homeZone:'th',x,y:180,face,arrived:true,job:{kind:'repair'}},col*160,height);
    const [cx,,rx,ry]=shadows.at(-1);
    const edge=Math.max(...work.rows[8][col].map(([, , width, , atX])=>atX+width));
    assert.ok((cx-x)*face+rx>=(edge-160+fit.dx)*height*fit.scale/320);
    assert.ok(ry>height*.065);
  }
});
