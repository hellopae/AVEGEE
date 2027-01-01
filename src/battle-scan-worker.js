import {rowEdges, attackTexture} from './battle-scan.js?v=fps47';

self.onmessage = async ({data:{id,source,size,cells,layout}}) => {
  let image;
  try {
    if (typeof source === 'string') {
      const response = await fetch(source);
      if (!response.ok) throw new Error('Sheet unavailable');
      image = await createImageBitmap(await response.blob());
      if (layout) {
        const sheet = attackTexture(image,layout,new OffscreenCanvas(1,1)).transferToImageBitmap();
        self.postMessage({id,result:sheet},[sheet]);
      } else {
        // Nira uses a single idle reference for all four rows, even on a cast.
        const width=image.width/4, height=image.height/4;
        if (!Number.isInteger(width) || !Number.isInteger(height)) throw new Error('Invalid sheet');
        const tile = new OffscreenCanvas(width,height);
        tile.getContext('2d').drawImage(image,0,0,width,height,0,0,width,height);
        const blob=await tile.convertToBlob();
        self.postMessage({id,result:{source:image,blob,width,height}},[image]);
        image = null;
      }
      return;
    }
    const {w,h} = size;
    image = source instanceof ImageBitmap ? source : await createImageBitmap(source,
      cells ? {} : {resizeWidth:w,resizeHeight:h});
    const canvas = new OffscreenCanvas(w,h);
    const ctx = canvas.getContext('2d',{willReadFrequently:true});
    function scan({x,y,flip}) {
      ctx.setTransform(flip ? -1 : 1,0,0,1,flip ? w : 0,0);
      ctx.clearRect(0,0,w,h);
      ctx.drawImage(image,x,y,w,h,0,0,w,h);
      return rowEdges(ctx.getImageData(0,0,w,h).data,w,h);
    }
    if (cells) self.postMessage({id,result:cells.map(scan)});
    else {
      const edges = scan({x:0,y:0});
      const box = edges && {l:edges.x0/w,t:edges.y0/h,w:(edges.x1-edges.x0)/w,h:(edges.y1-edges.y0)/h};
      self.postMessage({id,result:{box}});
    }
  } catch {
    self.postMessage({id,result:null});
  } finally {
    image?.close();
  }
};
