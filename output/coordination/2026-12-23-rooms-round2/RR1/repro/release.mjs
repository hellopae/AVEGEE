import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const {assertModuleRelease,importMap}=await import(pathToFileURL(process.cwd()+'/tests/helpers/release-imports.mjs'));
const html=readFileSync('index.html','utf8');
const old=execFileSync('git',['show','42c84d43:index.html'],{encoding:'utf8'});
assert.equal(html.replaceAll('-rr1',''),old);
const changes=Object.entries(importMap(html)).filter(([key,v])=>v!==importMap(old)[key]);
assert.equal(changes.length,6);
for(const file of ['room','canteen-room-motion','route-blockout/room-floor','route-blockout/rooms','route-blockout/rooms-baked']){
 const url=assertModuleRelease('src/'+file+'.js',html);
 assert(url.includes('-rr1-'));
 console.log('ok',file);
}
console.log('All 6 URLs retain original prefixes and suffixes. Removing -rr1 gives the exact baseline HTML.');
