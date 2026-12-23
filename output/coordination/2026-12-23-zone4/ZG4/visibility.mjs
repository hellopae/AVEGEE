globalThis.location={search:'?blockout=1'};
const {prepareCourtyard,frontierWalkable,frontierSegmentClear}=await import(process.cwd()+'/src/frontier-navigation.js');
const zone='cyberhell';await prepareCourtyard(zone);
const free=p=>frontierWalkable(zone,...p);
let count=0,bad=0;
for(let y=0;y<941;y++)for(let x=0;x<1672;x++){
 const p=[(x+.5)/1672,(y+.5)/941];
 if(!free(p))continue;
 count++;
 const a=Math.floor(p[0]*100),b=Math.floor(p[1]*100);
 let found=false;
 for(let r=0;r<=5&&!found;r++)for(let v=b-r;v<=b+r&&!found;v++)for(let u=a-r;u<=a+r;u++){
  if(r&&Math.abs(u-a)<r&&Math.abs(v-b)<r)continue;
  const q=[(u+.5)/100,(v+.5)/100];
  if(free(q)&&frontierSegmentClear(zone,p,q)){found=true;break;}
 }
 if(!found){if(++bad<=50)console.log('cannot see grid',x,y)}
}
console.log({count,bad});
