import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const load=async(name,head=false)=>{
 const path='src/'+name+'.js';
 if(!head)return import(pathToFileURL(path));
 const src=execFileSync('git',['show','038e52b8:'+path],{encoding:'utf8'});
 return import('data:text/javascript;base64,'+Buffer.from(src.replaceAll("from './","from '"+pathToFileURL('src/') )).toString('base64'));
};
const files=['frontier-courtyard-art','frontier-courtyard-nav','frontier-rail-art','frontier-navigation-source'];
for(const name of files)execFileSync('git',['diff','--exit-code','038e52b8','--','src/'+name+'.js']);
const baseline=await load('frontier-navigation',true),current=await load('frontier-navigation');
const original=await load('frontier-courtyard-art',true),art=await load('frontier-courtyard-art');
assert.deepEqual(current.courtyardBlockout,baseline.courtyardBlockout);
for(const zone of ['th','asia','west','cyberhell']){
 const old=[baseline.FRONTIER_NAV[zone],original.FRONTIER_COURTYARD_ART[zone]];
 const now=[current.FRONTIER_NAV[zone],art.FRONTIER_COURTYARD_ART[zone]];
 assert.deepEqual(now,old);
 let diff=0;
 for(let y=0;y<941;y++)for(let x=0;x<1672;x++){
  const u=(x+.5)/1672,v=(y+.5)/941;
  diff+=Number(baseline.frontierWalkable(zone,u,v)!==current.frontierWalkable(zone,u,v));
 }
 console.log(zone,'identical nav/art sha256',createHash('sha256').update(JSON.stringify(now)).digest('hex'),'walkable differences',diff,'of',1672*941);
 assert.equal(diff,0);
}
