// FPS57 probe (test only): every canvas the page made a context on, and every WebGL texture / buffer it holds, with the place that made it.
(() => {
  const canvases = [], gls = [];
  const where = () => (new Error().stack || '').split('\n').slice(2, 7).map(l => (l.match(/\/src\/([^?:]+)[^:]*:(\d+)/) || []).slice(1).join(':')).filter(Boolean).join(' < ');
  for (const C of [window.HTMLCanvasElement, window.OffscreenCanvas]) {
    if (!C) continue;
    const get = C.prototype.getContext;
    C.prototype.getContext = function (type, ...rest) {
      const ctx = get.call(this, type, ...rest);
      if (ctx && !this.__seen) { this.__seen = true; canvases.push({ ref: new WeakRef(this), type, at: where(), cpu: !!rest[0]?.willReadFrequently }); if (String(type).includes('webgl')) watch(ctx); }
      return ctx;
    };
  }
  function watch(gl) {
    const t = new Map(), b = new Map(), bound = {}, record = { ref: new WeakRef(gl), t, b };
    let unit = 0, buf = null;
    gls.push(record);
    const wrap = (name, fn) => { const own = gl[name]; if (own) gl[name] = function (...a) { fn(a); return own.apply(gl, a); }; };
    wrap('activeTexture', a => { unit = a[0]; });
    wrap('bindTexture', a => { bound[unit + ':' + a[0]] = a[1]; });
    const size = a => a.length >= 9 ? [a[3], a[4]] : [a[5]?.naturalWidth || a[5]?.videoWidth || a[5]?.width || 0, a[5]?.naturalHeight || a[5]?.videoHeight || a[5]?.height || 0];
    wrap('texImage2D', a => { const tex = bound[unit + ':' + a[0]]; if (!tex) return; const [w, h] = size(a); const e = t.get(tex) || { levels: {}, at: where() }; e.levels[a[1]] = [w, h]; t.set(tex, e); });
    wrap('generateMipmap', a => { const e = t.get(bound[unit + ':' + a[0]]); if (e) e.mips = true; });
    wrap('deleteTexture', a => t.delete(a[0]));
    wrap('bindBuffer', a => { buf = a[1]; });
    wrap('bufferData', a => { if (buf) b.set(buf, typeof a[1] === 'number' ? a[1] : a[1]?.byteLength || 0); });
    wrap('deleteBuffer', a => b.delete(a[0]));
  }
  window.__shrink = (pattern, label) => {
    let n = 0, mb = 0;
    for (const c of canvases) {
      const el = c.ref.deref(); if (!el || c.cpu) continue;
      const key = (el.id || '') + ' ' + c.at;
      if (!new RegExp(pattern).test(key)) continue;
      n++; mb += el.width * el.height * 4 / 1048576;
      if (label === 'water-webgl') { const gl = el.getContext('webgl'); gl?.getExtension('WEBGL_lose_context')?.loseContext(); }
      el.width = el.height = 1;
    }
    return [n, Math.round(mb)];
  };
  window.__gpu = () => {
    const out = { canvases: [], gl: [], canvasMB: 0, detachedMB: 0, glMB: 0 };
    for (const c of canvases) {
      const el = c.ref.deref(); if (!el) continue;
      const mb = el.width * el.height * 4 / 1048576, on = !!el.isConnected;
      out.canvases.push({ w: el.width, h: el.height, type: c.type, cpu: c.cpu, on, cls: String(el.className || ''), parent: String(el.parentElement?.className || ''), at: c.at, mb: +mb.toFixed(2) });
      if (!c.cpu) { out.canvasMB += mb; if (!on) out.detachedMB += mb; }
    }
    for (const g of gls) {
      const gl = g.ref.deref(); if (!gl) continue;
      const list = [...g.t.values()].map(e => { const mb = Object.values(e.levels).reduce((n, [w, h]) => n + w * h * 4, 0) * (e.mips ? 1.333 : 1) / 1048576; out.glMB += mb; return { size: e.levels[0], mips: !!e.mips, at: e.at, mb: +mb.toFixed(2) }; });
      out.gl.push({ textures: list, bufferMB: +([...g.b.values()].reduce((a, n) => a + n, 0) / 1048576).toFixed(2), canvas: gl.canvas ? [gl.canvas.width, gl.canvas.height] : null, lost: gl.isContextLost() });
    }
    for (const k of ['canvasMB', 'detachedMB', 'glMB']) out[k] = Math.round(out[k]);
    return out;
  };
})();
