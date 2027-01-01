// encode-offthread.js — FPS55: canvas.toBlob does its encoding on the page's own thread (Yama's standing frames cost 3.8 s of it while
// the hearing was opening, in stops of up to 260 ms). The pixels go to a worker instead; the file that comes back holds the same pixels.
// A canvas's pixels are handed over as plain numbers and encoded by a canvas that never touches the graphics card: handing over an
// ImageBitmap and reading it back inside the worker froze the whole page on the Intel chip (1 opening in 2).
let worker, count = 0;
const waiting = new Map();

const plain = (canvas, type, quality) => new Promise(done => canvas.toBlob(done, type, quality));

function start() {
  if (worker !== undefined) return worker;
  worker = null;
  if (typeof Worker !== 'function' || typeof createImageBitmap !== 'function' || typeof OffscreenCanvas !== 'function') return null;
  try {
    worker = new Worker(new URL('./encode-worker.js?v=20270102-fps55', import.meta.url), { type:'module' });
    worker.onmessage = ({ data }) => { waiting.get(data.id)?.(data.blob || null); waiting.delete(data.id); };
    worker.onerror = () => {   // could not load or died: everything still waiting, and everything later, is encoded on the page
      for (const done of waiting.values()) done(null);
      waiting.clear();
      worker?.terminate();
      worker = null;
    };
  } catch { worker = null; }
  return worker;
}

const send = (job, transfer) => new Promise(done => {
  const id = ++count;
  waiting.set(id, done);
  worker.postMessage({ id, ...job }, transfer);
});

/** canvas.toBlob as a promise, encoded off the page's thread where that is possible. null = it could not be encoded. */
export async function encodeCanvas(canvas, type = 'image/png', quality) {
  if (start()) {
    try {
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
      const blob = await send({ pixels, type, quality }, [pixels.data.buffer]);
      if (blob) return blob;
    } catch { /* fall through to the page's own encoder */ }
  }
  return plain(canvas, type, quality);
}
