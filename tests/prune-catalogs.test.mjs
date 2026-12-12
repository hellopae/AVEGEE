import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

test('prune-missing preserves curated tiers, zone names, walking metadata and order; repeated runs are stable', () => {
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'avegee-prune-catalogs-'));
 try {
  fs.mkdirSync(path.join(root,'scripts'));fs.mkdirSync(path.join(root,'img'));
  for(const name of ['make-manifest.py','make-preload-catalog.mjs','pages-files.mjs','deploy-exclude.txt']) fs.copyFileSync(new URL('../scripts/'+name,import.meta.url),path.join(root,'scripts',name));
  fs.writeFileSync(path.join(root,'img','live.webp'),'fixture');
  for(const dir of ['src','audio','img/frontier-route']) fs.mkdirSync(path.join(root,dir));
  for(const name of ['.nojekyll','index.html']) fs.writeFileSync(path.join(root,name),'');
  fs.writeFileSync(path.join(root,'img','frontier-route','zone1-2-v6.webp'),'retained in repo, excluded from Pages');
  const manifest={critical:['live.webp','missing.webp'],rest:[],zones:{th:['live.webp','missing.webp']},boxes:{live:[0,0,1,1],missing:[0,0,1,1]},stationSizes:{live:[2,2],missing:[2,2]},crewWalks:{th:['live.webp']},heroWalks:{th:'live.webp'}};
  const catalog={shared:['missing.webp','img/live.webp','img/missing.webp','img/frontier-route/zone1-2-v6.webp'],zones:{th:['img/live.webp','img/missing.webp']}};
  fs.writeFileSync(path.join(root,'img','manifest.json'),JSON.stringify(manifest));
  fs.writeFileSync(path.join(root,'img','preload-catalog.json'),JSON.stringify(catalog));
  const run=()=>{
   execFileSync('python3',['scripts/make-manifest.py','--prune-missing'],{cwd:root});
   execFileSync(process.execPath,['scripts/make-preload-catalog.mjs','--prune-missing'],{cwd:root});
   return ['manifest.json','preload-catalog.json'].map(p=>fs.readFileSync(path.join(root,'img',p),'utf8'));
  };
  const first=run();assert.deepEqual(run(),first);
  const m=JSON.parse(first[0]);assert.deepEqual(m,{...manifest,critical:['live.webp'],zones:{th:['live.webp']},boxes:{live:[0,0,1,1]},stationSizes:{live:[2,2]}});
  assert.deepEqual(JSON.parse(first[1]),{shared:['img/live.webp'],zones:{th:['img/live.webp']}});
 } finally {fs.rmSync(root,{recursive:true,force:true});}
});
