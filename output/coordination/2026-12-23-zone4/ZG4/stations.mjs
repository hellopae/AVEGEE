import {breachCrowdActors} from '../../../../src/breach-approach.js';
import {clearStand,placeSentries} from '../../../../src/route-blockout/courtyard-view.js';
import {baked} from '../../../../src/route-blockout/courtyard-cyberhell-baked.js';
const zone='cyberhell',w=1672,h=941;
for(const search of ['','?blockout=1']){
 globalThis.location={search};
 const nav=await import('../../../../src/frontier-navigation.js?stations'+search);
 await nav.prepareCourtyard(zone);
 const crowd=breachCrowdActors(zone,'cyberBreach',(x,y)=>nav.frontierWalkable(zone,x,y));
 if(search)placeSentries(crowd,baked);
 console.log(search||'original',crowd.map(a=>[a.x*w,a.y*h,a.sway.ax*w]));
 if(!search)continue;
 for(const [x,y] of [[708,300],[966,296],[1446,572],[236,572],[281,489],[1346,464],[1192,403]]){
  console.log([x,y],'->',nav.frontierSnap(zone,[x/w,y/h]).map((a,i)=>a*(i?h:w)));
 }
}
