import { assertVersionedImports } from './helpers/versioned-imports.mjs';
// P5b — Codex art inserted: zone-3 boss hands the weapon sheathed (cane v2), pier repair r3-c3, zone-1 worker sheet v2
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {weaponCutsceneSrc,WEAPON_ART_FILES} from '../src/weapons.js';
import {storyOf} from '../src/story.js';
import {TOWN_TERRAIN_REPAIRS} from '../src/town-terrain-repair.js';
import {WORKER_SHEETS_V2,WORKER_ROW_V2,workerSheet,workerSheetV2,workerRow,workerHeading,workerFrameRect,drawWorker} from '../src/workers.js';
import {imageMeta} from './helpers/image-meta.mjs';

const html=readFileSync('index.html','utf8'),catalog=JSON.parse(readFileSync('img/preload-catalog.json','utf8'));
const allCatalogFiles=Object.values(catalog).flatMap(function walk(v){return Array.isArray(v)?v:v&&typeof v==='object'?Object.values(v).flatMap(walk):[];});
function webpSize(file){
  const b=readFileSync(file);assert.equal(b.toString('latin1',0,4),'RIFF');assert.equal(b.toString('latin1',8,12),'WEBP');
  const kind=b.toString('latin1',12,16);
  if(kind==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];
  if(kind==='VP8L'){const v=b.readUInt32LE(21);return [1+(v&0x3fff),1+((v>>14)&0x3fff)];}
  throw new Error('unexpected webp chunk '+kind);
}
function jpegSize(file){const m=imageMeta(file);return [m.width,m.height];}   // name kept; the art is WebP since 12 Nov

test('P5b boss zone 3: cane cutscene points at the v2 art, other zones unchanged, file is 1375x768',()=>{
  assert.equal(weaponCutsceneSrc('cane'),'img/weapons/weapon-cutscene-cane-v2.webp');
  for(const w of ['fang','chain','trojan'])assert.equal(weaponCutsceneSrc(w),`img/weapons/weapon-cutscene-${w}.webp`);
  assert.ok(storyOf('weapon-cane').pages[0].image.endsWith('weapon-cutscene-cane-v2.webp'),'story page asks for v2');
  assert.ok(WEAPON_ART_FILES.cutscenes.includes('img/weapons/weapon-cutscene-cane-v2.webp'));
  assert.deepEqual(jpegSize('img/weapons/weapon-cutscene-cane-v2.webp'),[1375,768]);
  assert.ok(existsSync('img/weapons/weapon-cutscene-cane.webp'),'v1 file stays (nothing overwritten)');
  assert.ok(allCatalogFiles.includes('img/weapons/weapon-cutscene-cane-v2.webp'),'preloaded');
  assertVersionedImports(html, ['weapons.js']);
  const imports = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  assert.equal(imports['./src/weapons.js?v=i1b'], imports['./src/weapons.js']);
  assertVersionedImports(html, ['story.js']);
});

test('P5b pier: the v5 ground repairs are gone (FB3-CLEAN2) - the registry is empty, the repair files are not in the tree or in the preload list, and the played ground repairs nothing at run time',()=>{
  // The pier / r2-c3 / r1-c3 repair images belonged to the v5 ground only (v7r has its own native repairs).  They are in git at 6e752785; tests/helpers/zone1-ground-v5.mjs registers them for the loader contract tests.
  assert.equal(TOWN_TERRAIN_REPAIRS.length,0);
  assert.ok(!existsSync('img/map-zone1/repairs/r3-c3-pier-v1.webp'));
  assert.ok(!allCatalogFiles.some(f=>f.startsWith('img/map-zone1/repairs/')),'no repair image is preloaded');
  assertVersionedImports(html, ['town-terrain-repair.js']);
});

test('P5b walk mask is untouched: pier floor strip still walkable, water beside it not',async()=>{
  const {townFloorAt}=await import('../src/town-layout.js');
  assert.ok(townFloorAt(2240,1700),'pier deck centre');
  assert.ok(!townFloorAt(2150,1700),'water left of the pier');
});

test('P5b worker sheet v2: 1280x4160, v1 stays for every zone and for thumbnails (P9: all four zones now have a v2 entry)',()=>{
  assert.deepEqual(Object.keys(WORKER_SHEETS_V2),['th','asia','west','cyberhell']);
  assert.equal(workerSheetV2('th'),'img/workers/worker-th-sheet-v2.webp');
  for(const z of ['asia','west','cyberhell'])assert.equal(workerSheetV2(z),`img/workers/worker-${z}-sheet-v2.webp`);
  assert.equal(workerSheetV2('nowhere'),null);
  for(const z of ['th','asia','west','cyberhell'])assert.equal(workerSheet(z),`img/workers/worker-${z}-sheet-v1.webp`);
  assert.deepEqual(webpSize('img/workers/worker-th-sheet-v2.webp'),[1280,4160]);
  assert.equal(WORKER_SHEETS_V2.th.insets.length,52);
  assert.deepEqual(workerFrameRect('th',3,0,WORKER_SHEETS_V2.th.insets),{left:0,top:0,right:0,bottom:0,x:0,y:3,w:1,h:1});
  assert.ok(!allCatalogFiles.includes('img/workers/worker-th-sheet-v2.webp'));
  assert.ok(allCatalogFiles.includes('img/worker-rig-v1/th-walk.webp'));
  assertVersionedImports(html, ['workers.js']);
  assertVersionedImports(html, ['ui.js']);
});

test('P5b worker rows follow what the worker is doing (v2) with natural escort walking on both atlas versions',()=>{
  const R=WORKER_ROW_V2,w=o=>({job:null,moving:false,arrived:false,cargo:null,heading:'side',...o});
  assert.equal(workerRow(w({job:{kind:'escort'},moving:true}),true),R.walk);
  assert.equal(workerRow(w({}),true),R.idle);
  assert.equal(workerRow(w({moving:true,job:{kind:'build'}}),true),R.walk);
  assert.equal(workerRow(w({moving:true,heading:'down',job:{kind:'build'}}),true),R.down);
  assert.equal(workerRow(w({moving:true,heading:'up',job:{kind:'build'}}),true),R.up);
  assert.equal(workerRow(w({arrived:true,job:{kind:'build'}}),true),R.build);
  assert.equal(workerRow(w({arrived:true,job:{kind:'repair'}}),true),R.repair);
  assert.equal(workerRow(w({arrived:true,job:{kind:'supervise'}}),true),R.supervise);
  assert.equal(workerRow(w({arrived:true,job:{kind:'gather',material:'ngiwWood',phase:'collect'}}),true),R.chopThorns);
  assert.equal(workerRow(w({arrived:true,job:{kind:'gather',material:'dabShards',phase:'collect'}}),true),R.collectShards);
  assert.notEqual(R.chopThorns,R.collectShards);assert.notEqual(R.repair,R.build);
  assert.equal(workerRow(w({moving:true,cargo:'ngiwWood',heading:'down',job:{kind:'gather',phase:'sell'}}),true),R.carryThorns,'cargo shows the load, even walking vertically');
  assert.equal(workerRow(w({moving:true,cargo:'dabShards',job:{kind:'gather',phase:'sell'}}),true),R.carryShards);
  assert.equal(workerRow(w({arrived:true,cargo:'dabShards',job:{kind:'gather',phase:'sell'}}),true),R.idle,'waiting at the merchant never plays a walk cycle in place');
  // v1 fallback also uses ordinary walking for escort duty.
  assert.equal(workerRow(w({job:{kind:'escort'}})),0);assert.equal(workerRow(w({moving:true})),1);
  assert.equal(workerRow(w({arrived:true,job:{kind:'supervise'}})),0);assert.equal(workerRow(w({arrived:true,job:{kind:'gather'}})),2);
  assert.equal(workerHeading(1,10),'down');assert.equal(workerHeading(1,-10),'up');assert.equal(workerHeading(10,3),'side');assert.equal(workerHeading(-5,5),'side');
});

test('P5b drawWorker falls back to the 12-row v2 sheet by row and the 4-row v1 sheet for a zone without v2 (P9: only an unknown zone falls back now)',()=>{
  const prevImage=globalThis.Image,srcs=[];
  globalThis.Image=class{constructor(){this.complete=true;}set src(v){this._s=v;if(v.includes('/worker-rig-v1/')||v.endsWith('worker-th-meal-rig-v3.webp')){this.naturalWidth=0;this.onerror?.();return;}srcs.push(v);this.naturalWidth=1280;this.naturalHeight=v.includes('-v2')?4160:1280;}get src(){return this._s;}};
  const calls=[];
  const ctx=new Proxy({},{get:(_,k)=>k==='drawImage'?(...a)=>calls.push(a):()=>{},set:()=>true});
  const mk=(homeZone,extra)=>({homeZone,x:100,y:100,face:1,job:null,moving:false,arrived:false,cargo:null,...extra});
  drawWorker(ctx,mk('th',{arrived:true,job:{kind:'repair'}}),0,48);
  drawWorker(ctx,mk('nowhere',{arrived:true,job:{kind:'repair'}}),0,48);
  globalThis.Image=prevImage;
  assert.ok(srcs.includes('img/workers/worker-th-sheet-v2.webp?v=tw3efix')&&srcs.includes('img/workers/worker-th-sheet-v1.webp'));
  const th=calls[0],asia=calls[1];
  assert.equal(th[2],8*320,'th repair = v2 row 8 (source y in pixels)');assert.equal(th[4],320);
  assert.equal(Math.floor(asia[2]/320),2,'a zone without a v2 entry keeps v1 build row 2 (th inset table adds a few px of top inset)');
});
