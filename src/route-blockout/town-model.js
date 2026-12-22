import {floor, pillar} from './parts.js';
import {mesh} from './mesh.js';

export function townParts(){
  const floors=[],rails=[],posts=[];
  function terrace(id,h,points){
    floors.push({...floor(id,points.map(([x,y])=>[x,y+h])),height:h});
  }
  function stair(id,top,bottom){
    terrace(id,0,[...top,...bottom.slice().reverse()]);
  }
  // The lip and toe share x stations. The rock face is below the lip, not a
  // railing above it. Its base must not subtract a second band from the paving.
  function cliff(id,profile){
    rails.push({id,line:profile.map(([x,,base])=>[x,base]),thickness:0,
      height:profile.map(([,rim,base])=>base-rim)});
  }
  function post(id,x,y,w,h){
    posts.push(pillar(id,x,y,w,h));
  }

  return {floors,rails,posts,terrace,stair,cliff,post};
}

export function projectTown(town,townLevel,flights,slope){
  const {rails}=town;
  const model=mesh(town);
  for(const obj of model.ground){
    const ends=flights[obj.id];
    obj.faces[0]=obj.faces[0].map(([x,v,h],i)=>{
      const y=v-h;
      let z=h;
      if(ends)z=ends[i<2?0:1];
      z=slope(obj.id,x,y,i,z);
      return [x,y+z,z];
    });
  }
  const walls=new Set(rails.filter(r=>!r.thickness).map(r=>r.id));
  for(const obj of model.solids){
    const wall=walls.has(obj.id);
    obj.faces=obj.faces.map(face=>face.map(([x,y,h])=>{
      const offset=townLevel(x,obj.depth??y);
      // Rim and toe are on different landings. Keep the exact painted
      // profile even if the rock slopes back from its foot.
      const rim=wall&&h?townLevel(x,y-h-10):offset;
      const z=rim>offset?rim:offset+h;
      return [x,y-h+z,z];
    }));
  }
  return model;
}
