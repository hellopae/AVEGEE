// encode-worker.js — FPS55: turns the pixels of a canvas into a picture file away from the page's own thread.
self.onmessage = async ({ data:{ id, pixels, type, quality } }) => {
  try {
    const canvas = new OffscreenCanvas(pixels.width, pixels.height);
    canvas.getContext('2d', { willReadFrequently:true }).putImageData(pixels, 0, 0);
    self.postMessage({ id, blob:await canvas.convertToBlob({ type, quality }) });
  } catch (error) {
    self.postMessage({ id, error:String(error) });
  }
};
