import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const root=pathToFileURL(process.cwd()+'/src/');
const load=(source)=>import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const src=(name,old)=>old?execFileSync('git',['show','42c84d43:src/'+name],{encoding:'utf8'}):readFileSync('src/'+name,'utf8');
const motion=src('canteen-room-motion.js',false).replaceAll("from './","from '"+root.href);
const floor=async old=>{
 const source=src('route-blockout/room-floor.js',old).replace('./rooms-baked.js',new URL(old?'current.mjs':'route-blockout/rooms-baked.js',old?import.meta.url:root).href);
 const {roomBlockout}=await load(source);
 return roomBlockout('th','canteen','img/food-art/interior-th.webp','?blockout=1');
};
const old=await floor(true),now=await floor(false);
const {aisle,lanes,WAIT_SPOTS,pickup,PLATES,corner,west,uv,set}=await load(motion+'\nexport {aisle,lanes,pickup,PLATES,corner,west,uv}; export function set(value){floor=value;}');
const points=[...WAIT_SPOTS,...PLATES.map((p,i)=>pickup(i)),corner,west,...lanes.map(l=>l[0])];
let checks=0;
for(const from of points)for(const to of points){
 set(old); const a=aisle(from,to);
 set(undefined); const b=aisle(from,to);
 assert.deepEqual(a,b,JSON.stringify([from,to,a,b]));
 let start=from;
 for(const end of b){
  assert(now.clear(...uv(start),...uv(end)),JSON.stringify([start,end]));
  start=end;
 }
 checks++;
}
console.log(checks,'canteen route pairs identical to 42c84d43 and walkable, including all wait spots, pickups, bends and both landings');
