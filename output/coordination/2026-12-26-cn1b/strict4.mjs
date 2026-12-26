import {roomBlockout} from '../../../src/route-blockout/room-floor.js';
import {roomCuts,cyberhellRooms} from '../../../src/route-blockout/rooms.js';
import {mirrorHeroSortY} from '../../../src/mirror-charge.js';
import {execFileSync} from 'node:child_process';
for(const key of process.argv.slice(2)){
 console.log(key); const image=cyberhellRooms[key].image,p=roomBlockout('cyberhell',key,image,'?blockout=1');
 const {width:w,height:h}=p;
 const layers=Object.entries(roomCuts(key,'cyberhell'));
 const depth=([name,src])=>name==='front'?p.frontDepth??Infinity:p.layerDepth({src});
 layers.sort((a,b)=>depth(a)-depth(b));
 const depths=layers.map(depth);
 const order=Buffer.alloc(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=(i+.5)/w,y=(j+.5)/h;
   if(!p.inside(x,y))continue;
   const foot=key==='krajok'?mirrorHeroSortY(x,y):p.heroDepth(x,y);
   order[j*w+i]=1+depths.filter(d=>d<=foot).length;
 }
 const samples=Object.fromEntries(layers.map(([name])=>[name,[]]));
 const header=JSON.stringify({size:[w,h],image,layers,samples})+'\n';
 execFileSync('python3',[new URL('strict.py',import.meta.url).pathname],{stdio:['pipe','inherit','inherit'],input:Buffer.concat([Buffer.from(header),order])});
}
