import {splitPieces,fingerprintGap} from './tree-sway.js?v=fps49';

// Only a clone of the active route bitmap is transferred here.
self.onmessage=({data:{image,w,h,lab,ins,LW,LH,meta}})=>{
  try {
    const ctx=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(image,0,0,w,h);
    const rgba=ctx.getImageData(0,0,w,h).data;
    if(w>=64 && h>=64 && fingerprintGap(meta,rgba,w,h)>14){
      self.postMessage(null);
      return;
    }
    const cut=splitPieces(rgba,w,h,lab,ins,LW,LH);
    const buffers=cut.pieces.map(p=>p.data.buffer);
    if(cut.inside)buffers.push(cut.inside.data.buffer);
    self.postMessage(cut,buffers);
  } finally { image.close(); }
};
