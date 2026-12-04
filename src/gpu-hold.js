// P2 (4 Dec 2026): the copy used to be taken every 2.5 s with drawImage(7 MP canvas -> CPU canvas) + toBlob: a read-back of the whole GPU canvas on the main thread = one frame of 175-190 ms
// every 2.5 s (Long Animation Frame, P1).  Now: the copy is cut down by the browser (createImageBitmap with a resize: the main thread only hands the canvas over), encoded asynchronously,
// and only taken when needed - the first one once the page has been painted for a moment, then at most every HOLD_MAX_AGE_MS, and one more when the tab is hidden.  The timer below only
// looks at the clock (no pixel work).  If createImageBitmap(canvas) is missing the old synchronous copy is used, at the same slower rate.
// T3/13 (owner 19 Nov: "ไม่อยากให้ขึ้นจอดำเลย มันดูเหมือนเกมไม่สมบูรณ์"): after a GPU loss the map canvas is transparent (black on the stage) for ~0.5 s while the ground is baked again.
// Keep the last picture on screen meanwhile: every HOLD_EVERY_MS a small copy of the map canvas is taken into a CPU canvas (one read-back of a downscaled draw every 2.5 s - never per frame)
// and published as a JPEG blob into a plain <div> background (decoded image memory, not GPU canvas memory, so it survives the loss).  On `contextlost` the <img> is shown over the
// canvas; once the ground is painted again it fades out (200 ms).  Pure browser glue: no pixel is read at any other time, nothing is drawn into the game's canvas.
export const HOLD_EVERY_MS = 2500, HOLD_SCALE = .34, HOLD_FADE_MS = 200, HOLD_MAX_MS = 3500, HOLD_POLL_MS = 80;
export const HOLD_MAX_AGE_MS = 20000, HOLD_FIRST_MS = 3000, HOLD_ASYNC_SCALE = .25;   // P2

export function createFrameHold(cv, { every = HOLD_EVERY_MS, scale = HOLD_SCALE, maxAge = HOLD_MAX_AGE_MS, firstMs = HOLD_FIRST_MS, canSnap = () => true, doc = globalThis.document, setTimer = globalThis.setTimeout, setEvery = globalThis.setInterval, clearEvery = globalThis.clearInterval, now = () => Date.now() } = {}) {
  if (!cv || !doc) return { show() {}, hideWhen() {}, destroy() {}, snapshotNow() {}, get state() { return { shown: false, hasPicture: false, snapshots: 0 }; } };
  const img = doc.createElement('div');   // a div, not an <img>: the page's global img rules (height:auto) squash it
  img.className = 'gpu-hold'; img.hidden = true; img.setAttribute('aria-hidden', 'true');
  img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:1;background:center/100% 100% no-repeat;transition:opacity ' + HOLD_FADE_MS + 'ms linear';
  cv.insertAdjacentElement ? cv.insertAdjacentElement('afterend', img) : cv.parentNode?.appendChild(img);
  const snap = doc.createElement('canvas'); let sctx = null; try { sctx = snap.getContext('2d', { willReadFrequently: true }); } catch {}
  const st = { shown: false, hasPicture: false, snapshots: 0, url: null, busy: false, token: 0, lastAt: 0, born: now(), async: 0, sync: 0 };
  let destroyed = false;
  const publish = blob => {
    st.busy = false; if (!blob || st.shown || destroyed) return;
    const old = st.url; st.url = URL.createObjectURL(blob);
    const probe = new Image(); probe.src = st.url;   // decoded before it is needed
    (probe.decode ? probe.decode() : Promise.resolve()).catch(() => {}).then(() => { img.style.backgroundImage = 'url("' + st.url + '")'; st.hasPicture = true; if (old) URL.revokeObjectURL(old); });
    st.snapshots++;
  };
  const size = k => [Math.max(16, Math.round(cv.width * k)), Math.max(16, Math.round(cv.height * k))];
  /** the old way: the whole canvas is read back and scaled on the CPU, on the main thread (~180 ms at 3582 x 1962) - only without createImageBitmap, or when the tab is being hidden */
  const snapshotSync = () => {
    const [w, h] = size(scale);
    if (snap.width !== w || snap.height !== h) { snap.width = w; snap.height = h; }
    try { sctx.drawImage(cv, 0, 0, w, h); } catch { return; }
    st.busy = true; st.sync++;
    try { snap.toBlob(publish, 'image/jpeg', .72); } catch { st.busy = false; }
  };
  /** the browser cuts the canvas down itself (createImageBitmap: the main thread only hands it over, ~0.5 ms) and a worker draws + encodes it: the GPU read-back that this needs waits for
   *  every frame still queued on the GPU, so it must not run on the main thread (toBlob there froze a frame for 100-190 ms).  No worker / OffscreenCanvas = the synchronous copy. */
  let worker = null, workerFailed = typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap !== 'function', nextId = 0;
  const waiting = new Map();
  const retrySync = () => {
    st.busy = false;
    if (!destroyed && !st.shown && !doc.hidden && cv.width && cv.height) snapshotSync();
  };
  const abandonWorker = () => {
    workerFailed = true;
    worker?.terminate?.();
    worker = null;
    waiting.clear();
    retrySync();
  };
  const getWorker = () => {
    if (worker || workerFailed) return worker;
    try {
      worker = new Worker(new URL('./gpu-hold-worker.js?v=p2b', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }) => {
        if (!waiting.delete(data.id)) return;
        if (data.blob) publish(data.blob);
        else abandonWorker();
      };
      worker.onerror = abandonWorker;
      worker.onmessageerror = abandonWorker;
    } catch { workerFailed = true; worker = null; }
    return worker;
  };
  const snapshotAsync = () => {
    const w = getWorker(); if (!w) return snapshotSync();
    const [pw, ph] = size(Math.min(scale, HOLD_ASYNC_SCALE));
    let p; try { p = createImageBitmap(cv, { resizeWidth: pw, resizeHeight: ph, resizeQuality: 'low' }); } catch { return snapshotSync(); }
    st.busy = true; st.async++;
    p.then(bmp => {
      if (destroyed || worker !== w) { bmp.close?.(); return; }
      const id = ++nextId;
      waiting.set(id, true);
      try { w.postMessage({ id, bmp, w: pw, h: ph }, [bmp]); }
      catch { bmp.close?.(); abandonWorker(); }
    }, () => { if (worker === w) retrySync(); });
  };
  const snapshotNow = (force = false) => {
    if (!sctx || destroyed || st.busy || st.shown || (doc.hidden && !force) || !cv.width || !cv.height) return;
    st.lastAt = now();
    if (!force && typeof createImageBitmap === 'function') snapshotAsync(); else snapshotSync();
  };
  /** the timer only looks at the clock: the first picture once the page has been painted for HOLD_FIRST_MS, then a fresh one every HOLD_MAX_AGE_MS */
  const tick = () => { if (!canSnap()) return; if (st.hasPicture || st.snapshots ? now() - st.lastAt >= maxAge : now() - st.born >= firstMs) snapshotNow(); };   // canSnap: the map is on show (a copy of the empty title-page canvas is a black picture)
  const timer = setEvery(tick, every);
  const onVis = () => { if (doc.hidden && canSnap()) snapshotNow(true); };   // the last picture before the tab goes away (a hidden tab can lose its GPU)
  doc.addEventListener?.('visibilitychange', onVis);
  return {
    snapshotNow,
    /** the canvas was lost: put the last picture over it (nothing to show before the first snapshot) */
    show() { if (!st.hasPicture) return false; st.token++;
      // the page's own rules size children of .scene-box (a bare div came out 249 px high): copy the canvas's box in pixels
      img.style.inset = 'auto'; img.style.left = cv.offsetLeft + 'px'; img.style.top = cv.offsetTop + 'px'; img.style.width = cv.clientWidth + 'px'; img.style.height = cv.clientHeight + 'px'; img.style.aspectRatio = 'auto'; st.shown = true; img.style.transition = 'none'; img.style.opacity = '1'; img.hidden = false; return true; },
    /** poll `ready()` every HOLD_POLL_MS; when the ground is back (or after HOLD_MAX_MS) fade the picture out */
    hideWhen(ready, maxMs = HOLD_MAX_MS) {
      if (!st.shown) return;
      const token = st.token, t0 = now();
      const tick = () => {
        if (token !== st.token || !st.shown) return;
        let ok = false; try { ok = !!ready(); } catch { ok = true; }
        if (ok || now() - t0 >= maxMs) {
          img.style.transition = 'opacity ' + HOLD_FADE_MS + 'ms linear'; img.style.opacity = '0';
          setTimer(() => { if (token === st.token) { img.hidden = true; st.shown = false; } }, HOLD_FADE_MS + 30);
        } else setTimer(tick, HOLD_POLL_MS);
      };
      setTimer(tick, HOLD_POLL_MS);
    },
    destroy() {
      destroyed = true;
      clearEvery(timer); worker?.terminate?.(); waiting.clear();
      doc.removeEventListener?.('visibilitychange', onVis); img.remove();
      if (st.url) URL.revokeObjectURL(st.url);
    },
    get state() { return { shown: st.shown, hasPicture: st.hasPicture, snapshots: st.snapshots, async: st.async, sync: st.sync }; },
  };
}
