// A lighter blend retains the alpha of an opaque black matte. Derive coverage
// from the brightest channel. For unmatte art, preserve premultiplied colour.
export function paintGlow(canvas, image, unmatte) {
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  ctx.drawImage(image, 0, 0);
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = frame.data;
  for (let i = 0; i < d.length; i += 4) {
    const light = Math.max(d[i], d[i+1], d[i+2]);
    if (unmatte && light) {
      const k = 255 / light;
      d[i] *= k; d[i+1] *= k; d[i+2] *= k;
    }
    d[i+3] = Math.round(d[i+3] * light / 255);
  }
  ctx.putImageData(frame, 0, 0);
  return canvas;
}

// This same module runs in a dedicated worker when transferable bitmaps exist.
if (typeof DedicatedWorkerGlobalScope !== 'undefined' && self instanceof DedicatedWorkerGlobalScope) {
  self.onmessage = async ({data:{key, url, unmatte, decodeOnly}}) => {
    let image;
    try {
      if (!url) {
        const {proceduralTexture} = await import('./battle-fx-tex.js?v=fps47');
        const result = proceduralTexture(key).transferToImageBitmap();
        self.postMessage({key,result},[result]);
        return;
      }
      const response = await fetch(url);
      if (!response.ok) throw new Error('Texture unavailable');
      image = await createImageBitmap(await response.blob());
      if (decodeOnly) {
        self.postMessage({key,result:image},[image]);
        image = null;
        return;
      }
      const canvas = new OffscreenCanvas(image.width, image.height);
      const result = paintGlow(canvas, image, unmatte).transferToImageBitmap();
      self.postMessage({key, result}, [result]);
    } catch {
      self.postMessage({key, result:null});
    } finally {
      image?.close();
    }
  };
}
