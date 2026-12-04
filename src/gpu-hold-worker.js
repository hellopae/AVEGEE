// P2: encodes the small copy of the map canvas for gpu-hold.js off the main thread.  The ImageBitmap that createImageBitmap(canvas) returns is read back from the GPU only when it is
// drawn / encoded, and that read-back waits for every frame still queued on the GPU (100-190 ms at 3582 x 1962 on a busy GPU): on the main thread it was a frame-long freeze, here it only
// blocks this worker.
self.onmessage = async e => {
  const { id, bmp, w, h } = e.data;
  try {
    const oc = new OffscreenCanvas(w, h), c = oc.getContext('2d');
    c.drawImage(bmp, 0, 0, w, h); bmp.close?.();
    const blob = await oc.convertToBlob({ type: 'image/jpeg', quality: .72 });
    self.postMessage({ id, blob });
  } catch (error) { try { bmp.close?.(); } catch {} self.postMessage({ id, error: String(error) }); }
};
