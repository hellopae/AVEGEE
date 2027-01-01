// HTMLImageElement.decode() does not guarantee that a canvas compositor can
// reuse its decoded pixels. Decode from encoded bytes off the drawing path.
// Only use this for short-lived scene assets, never the global image cache.
export async function decodedArt(url) {
  if (typeof createImageBitmap === 'function' && typeof fetch === 'function' &&
      globalThis.location?.protocol !== 'file:') {
    try {
      const response = await fetch(url);
      if (response.ok) return await createImageBitmap(await response.blob());
    } catch { /* A native asset URL or codec may only work in an image element. */ }
  }
  const image = new Image();
  image.decoding = 'async';
  if (image.decode) {
    image.src = url;
    try { await image.decode(); }
    catch (error) { if (!image.naturalWidth) throw error; }
  } else {
    await new Promise((resolve,reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = url;
    });
  }
  return image;
}
