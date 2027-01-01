// Decode the exact two label channels once. Transfer ownership to the
// renderer, which may later bake a different tree size after a zoom.
self.onmessage = async ({data:{id,url}}) => {
  let image;
  try {
    const response = await fetch(url);
    if (!response.ok) throw Error('missing labels');
    image = await createImageBitmap(await response.blob());
    const {width:LW,height:LH} = image;
    const ctx = new OffscreenCanvas(LW,LH).getContext('2d',{willReadFrequently:true});
    ctx.drawImage(image,0,0);
    const rgba = ctx.getImageData(0,0,LW,LH).data;
    const lab = new Uint8Array(LW*LH), ins = new Uint8Array(LW*LH);
    for (let i=0; i<lab.length; i++) {
      lab[i] = rgba[i*4];
      ins[i] = rgba[i*4+1] > 127 ? 1 : 0;
    }
    self.postMessage({id,result:{lab,ins,LW,LH}},[lab.buffer,ins.buffer]);
  } catch { self.postMessage({id,result:null}); }
  finally { image?.close(); }
};
