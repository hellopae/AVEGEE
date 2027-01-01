// blend-compose.js — FPS54 (owner 1 Jan): the lights and painted water of a still picture, without CSS mix-blend-mode.
// One element with a blend mode anywhere on the page makes Brave recompose the whole screen every frame (Intel UHD 630: 17 fps in a fight, 9 in court).
// Here the same blends are worked out on the graphics card over a copy of the painting, and the result lies on the page as a normal layer:
// for a pixel whose blended colour is C over painting d with total coverage a, the layer is (C - d(1-a), a), so the page shows C again.
// The layer has the painting's own pixel size, so nothing loses detail. Without WebGL (or with ?blend=css) the CSS blend modes stay as they were.

import { gpuLossEpoch } from './gpu-budget.js';
import { heldArt } from './decoded-art.js';

export const BLENDS = Object.freeze({
  normal:'s',
  screen:'b+s-b*s',
  overlay:'mix(2.*b*s,1.-2.*(1.-b)*(1.-s),step(.5,b))',
  'hard-light':'mix(2.*b*s,1.-2.*(1.-b)*(1.-s),step(.5,s))',
  'color-dodge':'mix(min(vec3(1.),b/max(1.-s,vec3(.0001))),vec3(0.),vec3(lessThanEqual(b,vec3(0.))))',
  'soft-light':'mix(b-(1.-2.*s)*b*(1.-b),b+(2.*s-1.)*(mix(((16.*b-12.)*b+4.)*b,sqrt(b),step(.25,b))-b),step(.5,s))',
  luminosity:'clipColor(b+vec3(lum(s)-lum(b)))',
});
const MAX_LAYERS = 7;   // 8 texture units in every WebGL 1: the painting + 7

export function fragmentSource(blends) {
  return `precision mediump float;
varying vec2 v;
uniform sampler2D base;
${blends.map((_, i) => `uniform sampler2D t${i};uniform vec4 r${i};uniform float o${i};`).join('\n')}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 clipColor(vec3 c){float l=lum(c),n=min(min(c.r,c.g),c.b),x=max(max(c.r,c.g),c.b);
if(n<0.)c=l+(c-l)*l/(l-n);if(x>1.)c=l+(c-l)*(1.-l)/(x-l);return c;}
void main(){
vec3 under=texture2D(base,v).rgb,acc=under;float cover=0.;
${blends.map((blend, i) => `{vec2 p=(v-r${i}.xy)/r${i}.zw;
if(p.x>=0.&&p.x<=1.&&p.y>=0.&&p.y<=1.){vec4 px=texture2D(t${i},p);float a=px.a*o${i};
if(a>0.){vec3 s=px.rgb/px.a,b=acc;acc=mix(b,${BLENDS[blend]},a);cover=a+cover*(1.-a);}}}`).join('\n')}
gl_FragColor=vec4(acc-under*(1.-cover),cover);
}`;
}

const cssOnly = () => { try { return new URLSearchParams(globalThis.location?.search).get('blend') === 'css'; } catch { return false; } };

/** One WebGL layer, reused by every picture it is moved to. Returns null where it cannot work. */
export function createBlendComposer() {
  if (typeof document === 'undefined' || cssOnly()) return null;
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext?.('webgl', { antialias:false, depth:false, stencil:false, premultipliedAlpha:true });
  if (!gl?.createProgram) return null;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('data-blend-composed', '');
  Object.assign(canvas.style, { position:'absolute', left:'0', top:'0', width:'100%', height:'100%', pointerEvents:'none', zIndex:'0', borderRadius:'0' });
  const programs = new Map(), textures = new Map();   // source -> { texture, key }
  let buffer = null, drawn = '';
  const build = blends => {
    const made = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, 'attribute vec2 q;varying vec2 v;void main(){v=q;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);}'], [gl.FRAGMENT_SHADER, fragmentSource(blends)]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(made, shader);
    }
    gl.bindAttribLocation(made, 0, 'q');
    gl.linkProgram(made);
    return made;
  };
  const program = blends => {
    const id = blends.join(',');
    let hit = programs.get(id);
    if (hit !== undefined) return hit;
    const made = build(blends);
    hit = gl.getProgramParameter(made, gl.LINK_STATUS) ? { made, at:blends.map((_, i) => [gl.getUniformLocation(made, 'r' + i), gl.getUniformLocation(made, 'o' + i)]) } : null;
    if (hit) {
      gl.useProgram(made);
      gl.uniform1i(gl.getUniformLocation(made, 'base'), 0);
      blends.forEach((_, i) => gl.uniform1i(gl.getUniformLocation(made, 't' + i), i + 1));
    }
    programs.set(id, hit);
    return hit;
  };
  /** Upload only when the source was repainted (canvas.revision) or resized. */
  const bind = (unit, source, key) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    let entry = textures.get(source);
    if (!entry) {
      textures.set(source, entry = { texture:gl.createTexture(), key:null });
      gl.bindTexture(gl.TEXTURE_2D, entry.texture);
      for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    } else gl.bindTexture(gl.TEXTURE_2D, entry.texture);
    if (entry.key !== key) {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      entry.key = key;
    }
  };
  return {
    canvas,
    lost:() => gl.isContextLost(),
    /** width/height = pixels of the layer; view = size of the picture's box; base = the painting already composed at width x height;
     *  layers = [{ source, blend, opacity, x, y, w, h }] in the box's units, bottom first. Returns false when this set cannot be composed. */
    draw({ width, height, view, base, layers }) {
      if (layers.length > MAX_LAYERS || layers.some(l => !BLENDS[l.blend])) return false;
      const key = [width, height, view.w, view.h, base.revision, ...layers.flatMap(l => [l.blend, l.source.revision, l.source.width, l.source.height, l.opacity, l.x, l.y, l.w, l.h])].join('|');
      if (key === drawn && layers.every(l => l.source.revision !== undefined && textures.has(l.source))) return true;
      const use = program(layers.map(l => l.blend));
      if (!use) return false;
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.useProgram(use.made);
      if (!buffer) {
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      }
      bind(0, base, 'base:' + base.revision);
      layers.forEach((l, i) => {
        // a source with no revision is repainted by its owner at any time: upload it on every draw
        bind(i + 1, l.source, l.source.revision === undefined ? {} : `${l.source.revision}:${l.source.width}x${l.source.height}`);
        gl.uniform4f(use.at[i][0], l.x / view.w, l.y / view.h, l.w / view.w, l.h / view.h);
        gl.uniform1f(use.at[i][1], l.opacity);
      });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const used = new Set([base, ...layers.map(l => l.source)]);
      for (const [source, entry] of textures) if (!used.has(source)) { gl.deleteTexture(entry.texture); textures.delete(source); }
      drawn = key;
      return true;
    },
    /** The layer left the page: give the textures back. */
    release() {
      for (const entry of textures.values()) gl.deleteTexture(entry.texture);
      textures.clear(); drawn = ''; canvas.remove();
    },
  };
}

let styled = false;
function mountStyle() {
  if (styled || !document.head) return;
  styled = true;
  const sheet = document.createElement('style');
  sheet.textContent = '.blend-composed>.scene-atmosphere-ground,.blend-composed>.bl-steady,.blend-composed>.bl-fire,.blend-composed>.bl-impact,.blend-composed>[data-blend-source]{display:none!important}';
  document.head.append(sheet);
}

/** The picture's vignette (.arena .cam-world::before in battle-camera.css) lies under the lights, so the copy of the painting carries it too. */
function vignette(ctx, w, h) {
  ctx.save(); ctx.translate(w * .5, h * 1.2); ctx.scale(1.2 * w, .8 * h);
  const round = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  round.addColorStop(0, 'rgba(0,0,0,.55)'); round.addColorStop(.6, 'rgba(0,0,0,0)'); round.addColorStop(1, 'rgba(0,0,0,0)');
  const fall = ctx.createLinearGradient(0, 0, 0, h);
  fall.addColorStop(0, 'rgba(36,17,41,.5)'); fall.addColorStop(.38, 'rgba(36,17,41,0)'); fall.addColorStop(.381, 'rgba(11,5,8,0)'); fall.addColorStop(1, 'rgba(11,5,8,.75)');
  ctx.fillStyle = round; ctx.fillRect(-1, -2, 2, 2); ctx.restore();   // painted first = the lower of the two, as CSS stacks them
  ctx.save(); ctx.fillStyle = fall; ctx.fillRect(0, 0, w, h); ctx.restore();
}

let arenaComposer, arenaEpoch = gpuLossEpoch();   // one WebGL context for every fight and hearing; made again after a graphics loss
const ARENA_SOURCES = '.scene-atmosphere-ground,.bl-steady,.bl-fire,.bl-impact';
const blendOf = el => el.dataset.blend || (el.classList.contains('scene-atmosphere-ground') ? 'normal' : 'color-dodge');
// FPS55: the lamps breathe a little on every frame, so the whole picture was composed - and shown again - on every frame, between the frames
// that show new weather (the hearing: 39 fps, 60 without it). The breath is now composed in the same frame as the weather, so the screen is
// repainted once for both. A repaint, a move or a flash is still composed at once; BREATH_MS is the longest the breath waits without weather.
export const BREATH_MS = 50;
// FPS55: a painting that is `complete` is not decoded yet - drawing it into a canvas decoded it on the page's own thread (a stop of ~70 ms
// as the hearing opened). The copy is drawn from a bitmap decoded in the background; until it is there the CSS blends show the picture.
const bitmaps = new Map();   // painting url -> the decoded picture, null while it is being made
const drawable = painting => {
  if (typeof painting.decode !== 'function') return painting;   // the performance arena's own canvas
  const url = painting.src;
  if (!bitmaps.has(url)) {
    bitmaps.set(url, null);
    heldArt(url).then(art => bitmaps.set(url, art), () => bitmaps.set(url, painting));
    while (bitmaps.size > 3) bitmaps.delete(bitmaps.keys().next().value);
  }
  return bitmaps.get(url);
};
/** Fights and hearings: call once per frame with the live .cam-world, its painting and that painting's cover box(W, H, position). */
export function createArenaBlend(coverBox) {
  let world = null, base = null, baseKey = '', styleOf = null, position = '', shaded = false, madeKey = '', madeAt = -Infinity;
  const off = () => { world?.classList?.remove('blend-composed'); arenaComposer?.canvas.remove(); };
  return {
    /** withWeather = called in the frame that has just painted the water, lava and sky */
    update(next, painting, withWeather = false) {
      if (arenaEpoch !== gpuLossEpoch()) { off(); arenaComposer?.release(); arenaComposer = undefined; arenaEpoch = gpuLossEpoch(); baseKey = ''; }
      if (arenaComposer === undefined) arenaComposer = createBlendComposer();
      if (!arenaComposer || !next?.isConnected || !next.children) return;
      if (next !== world) { world?.classList?.remove('blend-composed'); world = next; }
      if (arenaComposer.lost()) { off(); arenaComposer.release(); arenaComposer = null; return; }   // back to the CSS blends
      const weatherOff = world.classList.contains('scene-weather-off');
      const sources = [...world.children].filter(el => el.matches(ARENA_SOURCES) && !el.hidden && !(weatherOff && el.classList.contains('scene-atmosphere-ground')));
      const W = world.clientWidth, H = world.clientHeight, sw = painting?.naturalWidth, sh = painting?.naturalHeight;
      if (!sources.some(el => blendOf(el) !== 'normal') || !(W > 0 && H > 0) || !painting?.complete || !sw) { off(); return; }
      const art = drawable(painting);
      if (!art) { off(); return; }
      if (styleOf !== world) {
        styleOf = world; position = getComputedStyle(world).backgroundPosition;
        shaded = getComputedStyle(world, '::before').backgroundImage.includes('radial-gradient');
      }
      mountStyle();
      const painted = world.classList.contains('arena-painted');   // the performance arena shows the painting on its own canvas (object-fit: cover, centred)
      const box = coverBox(W, H, sw, sh, painted ? '50% 50%' : position);
      const k = Math.min(sw / box.w, globalThis.devicePixelRatio || 1);
      const width = Math.round(W * k), height = Math.round(H * k);
      const key = [painting.src, width, height, box.x, box.y, shaded].join('|');
      if (key !== baseKey) {
        baseKey = key;
        base ||= document.createElement('canvas');
        base.width = width; base.height = height;
        const ctx = base.getContext('2d');
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.fillStyle = '#221324'; ctx.fillRect(0, 0, width, height);
        ctx.drawImage(art, box.x * k, box.y * k, box.w * k, box.h * k);
        if (shaded) vignette(ctx, width, height);
        base.revision = (base.revision || 0) + 1;
      }
      const layers = sources.map(el => ({
        source:el, blend:blendOf(el), opacity:el.style.opacity === '' ? 1 : Number(el.style.opacity),
        x:parseFloat(el.style.left) || 0, y:parseFloat(el.style.top) || 0, w:parseFloat(el.style.width) || W, h:parseFloat(el.style.height) || H,
      }));
      const made = [width, height, W, H, base.revision, ...layers.flatMap(l => [l.blend, l.source.revision, l.source.width, l.source.height,
        l.source.classList?.contains('bl-fire') ? 'breath' : l.opacity, l.x, l.y, l.w, l.h])].join('|');
      const now = performance.now();
      if (arenaComposer.canvas.parentNode === world && made === madeKey && !withWeather && now - madeAt < BREATH_MS) return;
      madeKey = made; madeAt = now;
      if (!arenaComposer.draw({ width, height, view:{ w:W, h:H }, base, layers })) { off(); return; }
      if (arenaComposer.canvas.parentNode !== world) world.prepend(arenaComposer.canvas);
      world.classList.add('blend-composed');
    },
    destroy() {
      off(); arenaComposer?.release();
      if (base) base.width = base.height = 1;
      baseKey = ''; world = styleOf = null;
    },
  };
}

let pictureComposer;
/** The pavilions and caves of the border roads: `scene` holds the picture `bg`; `sources()` = the blended canvases over it, bottom first. */
export function createPictureBlend(scene, bg, sources) {
  if (pictureComposer === undefined) pictureComposer = createBlendComposer();
  const composer = pictureComposer;
  if (!composer) return null;
  mountStyle();
  let base = null, epoch = gpuLossEpoch();
  return {
    update() {
      if (epoch !== gpuLossEpoch()) { epoch = gpuLossEpoch(); composer.release(); base = null; }
      const sw = bg.naturalWidth, sh = bg.naturalHeight, r = scene.clientWidth, t = scene.clientHeight;
      if (composer.lost() || !bg.complete || !sw || !(r > 0 && t > 0)) { scene.classList?.remove('blend-composed'); composer.canvas.remove(); return; }
      if (!base) {
        base = document.createElement('canvas'); base.width = sw; base.height = sh;
        base.getContext('2d').drawImage(bg, 0, 0);
        base.revision = 1;
      }
      const list = sources();
      const percent = (value, full) => value === '' ? full : parseFloat(value) / 100 * full;
      const layers = list.map(el => ({
        source:el, blend:el.dataset.blendSource, opacity:el.style.opacity === '' ? 1 : Number(el.style.opacity),
        x:percent(el.style.left || '0%', sw), y:percent(el.style.top || '0%', sh), w:percent(el.style.width, sw), h:percent(el.style.height, sh),
      }));
      if (!layers.length || !composer.draw({ width:sw, height:sh, view:{ w:sw, h:sh }, base, layers })) { scene.classList?.remove('blend-composed'); composer.canvas.remove(); return; }
      if (!composer.canvas.parentNode) bg.after(composer.canvas);
      scene.classList?.add('blend-composed');
    },
    destroy() { scene.classList?.remove('blend-composed'); composer.release(); },
  };
}
