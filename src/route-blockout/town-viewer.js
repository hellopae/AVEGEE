// Dev-only adapter for _blockout.html. Extrude only the traced plinths;
// the game's building silhouettes come from the real sprite alpha.
import {town,townMesh,townLevel} from './town.js';
import {cuts} from './town-baked.js';
import {fixedBases,stationPlan} from './town-bases.js';
import {townSkinOf} from '../zone-skin.js';
import {STATIONS,syncSceneZone} from '../data.js';
import {TOWN_HOUSE_SITES,TOWN_PROP_COLLIDERS,setTownSlotOpen,townContains} from '../town-layout.js?v=k1d';

export function townViewer(){
  syncSceneZone('th');
  const plans=STATIONS.map(stationPlan).filter(Boolean);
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
  const blocks=[...fixedBases(TOWN_HOUSE_SITES),...plans];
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
  const tile={src:townSkinOf('th').terrain.preview,x:0,y:0,w:3840,h:2560};
  return {town,model:townMesh(),tile,bases,cuts,patch:{bounds:town.bounds,spans,layers:[]}};
}
