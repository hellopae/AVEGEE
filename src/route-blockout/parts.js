// Dimensions are measured on the 3 px/unit artwork. At stairs the ground
// line can be steeper than 1:1, so use narrower depth samples there.
export const floor=(id,polygon)=>({id,height:0,polygon});
export const rail=(id,line,height=19)=>({id,line,height,thickness:4});
export function pillar(id,x,y,w,h,flame=0){
  const rings=[[0,w*.92,4],[h-5,w*.88,3],[h-5,w,3],[h,w,2],[h,w*.45,1],
    [h+4,w*.6,1],[h+6,w*.4,1],[h+(flame||10),0,0]];
  return {id,at:[x,y],rings,flame:flame?h+5:null};
}
