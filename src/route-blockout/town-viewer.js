// Dev-only adapter for _blockout.html. Extrude only the traced plinths;
// the game's building silhouettes come from the real sprite alpha.
import {prepareTown,townFor} from './town-floor.js';
import {fixedBases,stationPlan} from './town-bases.js';
import {townSkinOf} from '../zone-skin.js';
import {STATIONS,syncSceneZone} from '../data.js';
import {TOWN_HOUSE_SITES,TOWN_PROP_COLLIDERS,setTownSlotOpen,townContains} from '../town-layout.js?v=k1d';

export async function townViewer(zone='th'){
  await prepareTown(zone,true);
  const layout=townFor(zone);
  if(!layout)return null;
  const {town,townMesh,townLevel}=await import(zone==='cyberhell'?'./town-cyberhell.js':zone==='west'?'./town-west.js':zone==='asia'?'./town-asia.js':'./town.js');
  const {cuts}=layout;
  syncSceneZone(zone);
  const plans=STATIONS.map(d=>stationPlan(d,layout)).filter(Boolean);
  setTownSlotOpen(null,plans);
  const [l,t,r,b]=town.bounds;
  const spans=[];
  for(let y=t;y<b;y++){
    let open=false;
    const row=[];
    for(let x=l;x<r;x++)if(townContains(x,y)!==open){row.push(x);open=!open;}
    if(open)row.push(r);
    spans.push(row);
  }
  const blocks=[...fixedBases(TOWN_HOUSE_SITES,layout),...plans];
  for(const p of TOWN_PROP_COLLIDERS){
    if(p.x<l||p.x>=r||p.y<t||p.y>=b)continue;
    const polygon=Array.from({length:12},(_,i)=>[p.x+p.rx*Math.cos(i*Math.PI/6),p.y+p.ry*Math.sin(i*Math.PI/6)]);
    blocks.push({id:p.id,polygon,root:true});
  }
  const bases=blocks.map(({id,polygon,root})=>{
    const z=townLevel(...polygon[0]);
    const base=polygon.map(([x,y])=>[x,y+z,z]);
    const cap=polygon.map(([x,y])=>[x,y+z,z+(root?6:16)]);
    const faces=base.map((p,i)=>{
      const j=(i+1)%base.length;
      return [p,base[j],cap[j],cap[i]];
    });
    return {id,faces:[...faces,cap],baseColor:root?'#f98590':'#f6b95d'};
  });
  const tile={src:townSkinOf(zone).terrain.preview,x:0,y:0,w:3840,h:2560};
  return {town,model:townMesh(),tile,bases,cuts,patch:{bounds:town.bounds,spans,layers:[]}};
}
