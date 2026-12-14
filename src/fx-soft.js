// TV6-V: soft light kit for the ultimate effects. Every texture here is drawn ONCE into an offscreen canvas (gradients and
// shadowBlur are fine at that point) and then stamped with drawImage in the frame loop, so nothing in the loop uses
// ctx.filter / shadowBlur. All helpers draw into a canvas whose transform is already the arena's CSS-pixel space and
// expect `globalCompositeOperation='lighter'` unless they say otherwise (see `puff`).
//
// Language: every element is outer glow + coloured body + hot white core, edges always fade by gradient.
//   stamp(c,img,x,y,w,h,rot,a)     one textured quad, centred
//   glow / flare / ring / beam / ray / trail / puff / bolt / embers   the building blocks
//   tex(name,color,variant)        raw cached offscreen canvas if you need a custom stamp
import {registerGpuLossReset} from './gpu-budget.js';
const TAU = Math.PI*2;
const cache = new Map();
registerGpuLossReset('fx-soft', () => cache.clear());   // textures are rebuilt lazily after a GPU context loss
const mk = (w,h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const clamp = (x,a=0,b=1) => x<a?a:x>b?b:x;
let master = 1;
/** global alpha multiplier applied by every helper below (set while a whole layer fades, reset to 1 after) */
export const setMaster = v => { master = v; };
export const mixN = (a,b,t) => a+(b-a)*t;
/** deterministic pseudo random in 0..1 from an integer-ish seed */
export const hash = (i,k=0) => { const s = Math.sin(i*127.1+k*311.7+.5)*43758.5453; return s-Math.floor(s); };

const rgbCache = new Map();
export function rgb(col) {
  let v = rgbCache.get(col);
  if (!v) {
    const h = col.replace('#','');
    const f = h.length===3 ? h.split('').map(x=>x+x).join('') : h.slice(0,6);
    v = [parseInt(f.slice(0,2),16),parseInt(f.slice(2,4),16),parseInt(f.slice(4,6),16)];
    rgbCache.set(col,v);
  }
  return v;
}
const rgba = (c,a) => `rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const lift = (c,t) => [c[0]+(255-c[0])*t,c[1]+(255-c[1])*t,c[2]+(255-c[2])*t];
/** colour lifted toward white; returns '#rrggbb' */
export function hotOf(col,t=.6) {
  const c = lift(rgb(col),t);
  return '#'+c.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('');
}

function build(key,w,h,paint) {
  let c = cache.get(key);
  if (!c) {
    if (typeof document === 'undefined') return null;
    c = mk(w,h); paint(c.getContext('2d'),w,h); cache.set(key,c);
  }
  return c;
}
/** gaussian-ish falloff stops, white-hot centre into col */
function glowStops(g,col,core=1,spread=1) {
  const k = rgb(col), hot = lift(k,.82);
  g.addColorStop(0,rgba(hot,core));
  g.addColorStop(.08*spread,rgba(lift(k,.55),.9*core));
  g.addColorStop(.22*spread,rgba(k,.55*core));
  g.addColorStop(.45*spread,rgba(k,.2*core));
  g.addColorStop(.7,rgba(k,.05*core));
  g.addColorStop(1,rgba(k,0));
}

// ---------------------------------------------------------------- textures
export function glowTex(col) {
  return build('glow'+col,128,128,(x,w) => { const g = x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2); glowStops(g,col); x.fillStyle = g; x.fillRect(0,0,w,w); });
}
/** soft round blob without a white centre — for big coloured washes and ground pools */
export function washTex(col) {
  return build('wash'+col,128,128,(x,w) => {
    const k = rgb(col), g = x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);
    g.addColorStop(0,rgba(k,.8)); g.addColorStop(.4,rgba(k,.42)); g.addColorStop(.75,rgba(k,.1)); g.addColorStop(1,rgba(k,0));
    x.fillStyle = g; x.fillRect(0,0,w,w);
  });
}
/** soft lens flare: bright core, long thin horizontal streak, short vertical one — no hard points */
export function flareTex(col) {
  return build('flare'+col,256,256,(x,w) => {
    const k = rgb(col);
    const g = x.createRadialGradient(128,128,0,128,128,128); glowStops(g,col,1,1.3); x.fillStyle = g; x.fillRect(0,0,w,w);
    for (const [sx,sy,a] of [[1,.07,.9],[.34,1,.5]]) {
      x.save(); x.translate(128,128); x.scale(sx*128,sy*128);
      const h = x.createRadialGradient(0,0,0,0,0,1); h.addColorStop(0,rgba(lift(k,.8),a)); h.addColorStop(.35,rgba(k,a*.4)); h.addColorStop(1,rgba(k,0));
      x.fillStyle = h; x.beginPath(); x.arc(0,0,1,0,TAU); x.fill(); x.restore();
    }
  });
}
/** soft noise ring: bright rim with a falling soft edge, irregular on purpose */
export function ringTex(col,seed=1) {
  return build('ring'+col+seed,256,256,(x,w) => {
    const k = rgb(col), c0 = w/2;
    const g = x.createRadialGradient(c0,c0,0,c0,c0,c0);
    g.addColorStop(0,rgba(k,0)); g.addColorStop(.66,rgba(k,0)); g.addColorStop(.77,rgba(k,.2)); g.addColorStop(.86,rgba(k,.7));
    g.addColorStop(.9,rgba(lift(k,.8),.95)); g.addColorStop(.945,rgba(k,.55)); g.addColorStop(.985,rgba(k,.12)); g.addColorStop(1,rgba(k,0));
    x.fillStyle = g; x.fillRect(0,0,w,w);
    for (let i=0;i<46;i++) {          // bright knots riding the rim
      const a = hash(i,seed)*TAU, r = c0*(.88+hash(i,seed+9)*.04), s = c0*(.04+hash(i,seed+3)*.07);
      const b = x.createRadialGradient(c0+Math.cos(a)*r,c0+Math.sin(a)*r,0,c0+Math.cos(a)*r,c0+Math.sin(a)*r,s);
      b.addColorStop(0,rgba(lift(k,.7),.55*hash(i,seed+5))); b.addColorStop(1,rgba(k,0));
      x.fillStyle = b; x.fillRect(c0-c0,c0-c0,w,w);
    }
    x.globalCompositeOperation = 'destination-out';
    for (let i=0;i<30;i++) {          // soft bites out of the rim so it is never a clean circle
      const a = hash(i,seed+21)*TAU, r = c0*(.88+hash(i,seed+17)*.05), s = c0*(.04+hash(i,seed+13)*.08);
      const b = x.createRadialGradient(c0+Math.cos(a)*r,c0+Math.sin(a)*r,0,c0+Math.cos(a)*r,c0+Math.sin(a)*r,s);
      b.addColorStop(0,'rgba(0,0,0,.55)'); b.addColorStop(1,'rgba(0,0,0,0)');
      x.fillStyle = b; x.fillRect(0,0,w,w);
    }
  });
}
/** horizontal light bar with a bright core. mode 'beam' fades both ends, 'trail' is bright at +x and fades out toward -x, 'ray' tapers to a point at +x */
export function beamTex(col,mode='beam') {
  return build('beam'+col+mode,256,64,(x,w,h) => {
    const k = rgb(col);
    for (let i=0;i<w;i++) {
      const t = i/w;
      let env = 1, half = 1;
      if (mode==='beam') env = Math.min(1,t/.1)*Math.min(1,(1-t)/.1);
      else if (mode==='trail') env = t**1.6*Math.min(1,(1-t)/.14);
      else { env = (1-t)**1.2*Math.min(1,t/.03); half = 1-t*.82; }
      if (env<=.004) continue;
      const g = x.createLinearGradient(0,h/2-h/2*half,0,h/2+h/2*half);
      g.addColorStop(0,rgba(k,0)); g.addColorStop(.28,rgba(k,.38*env)); g.addColorStop(.43,rgba(lift(k,.5),.85*env));
      g.addColorStop(.5,rgba(lift(k,.92),env)); g.addColorStop(.57,rgba(lift(k,.5),.85*env)); g.addColorStop(.72,rgba(k,.38*env)); g.addColorStop(1,rgba(k,0));
      x.fillStyle = g; x.fillRect(i,h/2-h/2*half,1,h*half);
    }
  });
}
/** billowy puff built from many overlapping soft discs; variant 0..3 */
export function puffTex(col,variant=0) {
  return build('puff'+col+variant,128,128,(x,w) => {
    const k = rgb(col);
    for (let i=0;i<16;i++) {
      const a = hash(i,variant*7+1)*TAU, r = w*.2*hash(i,variant*7+2), px = w/2+Math.cos(a)*r, py = w/2+Math.sin(a)*r, s = w*(.17+hash(i,variant*7+3)*.16);
      const g = x.createRadialGradient(px,py,0,px,py,s);
      g.addColorStop(0,rgba(lift(k,.18*hash(i,variant+4)),.34)); g.addColorStop(.6,rgba(k,.16)); g.addColorStop(1,rgba(k,0));
      x.fillStyle = g; x.fillRect(0,0,w,w);
    }
    x.globalCompositeOperation = 'destination-in';
    const m = x.createRadialGradient(w/2,w/2,w*.12,w/2,w/2,w/2); m.addColorStop(0,'#fff'); m.addColorStop(.6,'rgba(255,255,255,.7)'); m.addColorStop(1,'rgba(255,255,255,0)');
    x.fillStyle = m; x.fillRect(0,0,w,w);
  });
}
/** crescent slash: glowing blade sweep, hot white spine, soft fading tail (points right) */
export function slashTex(col) {
  return build('slash'+col,512,128,(x,W,H) => {
    const k = rgb(col);
    const path = (a,b,k1,k2) => { x.beginPath(); x.moveTo(a[0],a[1]); x.quadraticCurveTo(W*.5,H*k1,b[0],b[1]); x.quadraticCurveTo(W*.5,H*k2,a[0],a[1]); x.closePath(); };
    const L = [W*.04,H*.62], R = [W*.96,H*.4];
    x.shadowColor = rgba(k,.9); x.shadowBlur = 26;
    const g = x.createLinearGradient(0,0,W,0); g.addColorStop(0,rgba(k,0)); g.addColorStop(.25,rgba(k,.6)); g.addColorStop(.7,rgba(k,.95)); g.addColorStop(1,rgba(k,0));
    x.fillStyle = g; path(L,R,1.3,.5); x.fill(); x.fill();
    x.shadowBlur = 0;
    const g2 = x.createLinearGradient(0,0,W,0); g2.addColorStop(0,'rgba(255,255,255,0)'); g2.addColorStop(.3,rgba(lift(k,.8),.75)); g2.addColorStop(.65,'rgba(255,255,255,1)'); g2.addColorStop(1,'rgba(255,255,255,0)');
    x.fillStyle = g2; path([L[0]+W*.12,L[1]-H*.04],[R[0]-W*.1,R[1]],1.08,.78); x.fill();
  });
}
/** sword wave: a crescent bulging toward +x with both tips tapering back; coloured glow edge, lighter body, white-hot core. Square texture, centre = middle. */
export function waveTex(edge,body) {
  return build('wave'+edge+body,256,256,(x,W,H) => {
    const ke = rgb(edge), kb = rgb(body), cy = H/2;
    const cres = (tipX,tipY,bulge,inner) => { x.beginPath(); x.moveTo(tipX,cy-tipY); x.quadraticCurveTo(tipX+bulge*2,cy,tipX,cy+tipY); x.quadraticCurveTo(tipX+bulge*2*inner,cy,tipX,cy-tipY); x.closePath(); };
    x.shadowColor = rgba(ke,.95); x.shadowBlur = 34; x.fillStyle = rgba(ke,.8); cres(40,110,150,.42); x.fill(); x.fill();
    x.shadowColor = rgba(kb,.9); x.shadowBlur = 18; x.fillStyle = rgba(kb,.95); cres(48,98,144,.6); x.fill();
    x.shadowColor = 'rgba(255,255,255,.95)'; x.shadowBlur = 10; x.fillStyle = '#ffffff'; cres(62,84,134,.8); x.fill();
  });
}
/** small glass shard, faceted but with a lit rim and bloom */
export function shardTex(col) {
  return build('shard'+col,128,128,(x,w) => {
    const k = rgb(col);
    const pts = [[w*.5,w*.04],[w*.66,w*.42],[w*.58,w*.95],[w*.44,w*.78],[w*.34,w*.4]];
    x.shadowColor = rgba(k,.95); x.shadowBlur = 20;
    x.beginPath(); pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b)); x.closePath();
    const g = x.createLinearGradient(w*.3,0,w*.7,w); g.addColorStop(0,rgba(lift(k,.9),.95)); g.addColorStop(.5,rgba(k,.6)); g.addColorStop(1,rgba(lift(k,.4),.8));
    x.fillStyle = g; x.fill(); x.shadowBlur = 0;
    x.strokeStyle = rgba(lift(k,.9),.9); x.lineWidth = 2; x.lineJoin = 'round'; x.stroke();
    x.beginPath(); x.moveTo(w*.5,w*.06); x.lineTo(w*.5,w*.9); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1.5; x.stroke();
  });
}
/** feather, tinted dark with a lit rim (drawn source-over, then add glow with `glow`) */
export function featherTex(body,rim) {
  return build('feather'+body+rim,64,128,(x,w,h) => {
    const k = rgb(rim);
    x.shadowColor = rgba(k,.9); x.shadowBlur = 14;
    x.beginPath(); x.moveTo(w*.5,h*.97); x.bezierCurveTo(w*.05,h*.6,w*.12,h*.2,w*.52,h*.04); x.bezierCurveTo(w*.95,h*.25,w*.9,h*.62,w*.5,h*.97); x.closePath();
    const g = x.createLinearGradient(0,0,w,0); g.addColorStop(0,body); g.addColorStop(.55,rgba(k,.9)); g.addColorStop(1,body);
    x.fillStyle = g; x.fill(); x.shadowBlur = 0;
    x.strokeStyle = rgba(lift(k,.7),.9); x.lineWidth = 1.4; x.stroke();
    x.beginPath(); x.moveTo(w*.5,h*.96); x.quadraticCurveTo(w*.46,h*.5,w*.52,h*.08); x.strokeStyle = rgba(lift(k,.9),.9); x.lineWidth = 1.2; x.stroke();
  });
}
/** bat silhouette with a violet rim */
export function batTex(rim) {
  return build('bat'+rim,128,64,(x,w,h) => {
    const k = rgb(rim);
    x.shadowColor = rgba(k,.95); x.shadowBlur = 12;
    x.beginPath(); x.moveTo(w*.5,h*.28);
    x.bezierCurveTo(w*.42,h*.1,w*.2,h*.08,w*.03,h*.3); x.quadraticCurveTo(w*.2,h*.38,w*.26,h*.62); x.quadraticCurveTo(w*.36,h*.46,w*.42,h*.7);
    x.lineTo(w*.5,h*.55); x.lineTo(w*.58,h*.7); x.quadraticCurveTo(w*.64,h*.46,w*.74,h*.62); x.quadraticCurveTo(w*.8,h*.38,w*.97,h*.3);
    x.bezierCurveTo(w*.8,h*.08,w*.58,h*.1,w*.5,h*.28); x.closePath();
    x.fillStyle = '#12091f'; x.fill(); x.shadowBlur = 0; x.strokeStyle = rgba(lift(k,.5),.85); x.lineWidth = 1.5; x.stroke();
    x.fillStyle = '#ffd8ff'; x.fillRect(w*.46,h*.3,3,3); x.fillRect(w*.53,h*.3,3,3);
  });
}
/** parchment page with lit edge */
export function pageTex(col) {
  return build('page'+col,64,88,(x,w,h) => {
    const k = rgb(col);
    x.shadowColor = rgba(k,.9); x.shadowBlur = 12;
    x.fillStyle = rgba(lift(k,.82),.92); x.beginPath(); x.roundRect?.(10,8,w-20,h-16,5); if (!x.roundRect) x.rect(10,8,w-20,h-16); x.fill();
    x.shadowBlur = 0; x.fillStyle = rgba(k,.55);
    for (let j=0;j<5;j++) x.fillRect(16,18+j*11,w-32-(j%2)*10,2.5);
  });
}
/** serpent/dragon head: smooth curved silhouette, rendered small (128x80) then stretched so every edge is soft, with a bloom pass */
export function dragonHeadTex(base,edge) {
  return build('dhead'+base+edge,128,80,(x,w,h) => {
    const k = rgb(edge), b = rgb(base);
    x.save(); x.translate(w*.62,h*.55); x.scale(43,43); x.lineJoin = 'round'; x.lineCap = 'round';
    const head = () => { x.beginPath(); x.moveTo(.6,-.05); x.bezierCurveTo(.5,-.3,.1,-.38,-.2,-.5); x.bezierCurveTo(-.5,-.62,-.9,-.8,-1.3,-1.0); x.bezierCurveTo(-1.0,-.5,-.95,-.2,-1.25,.2); x.bezierCurveTo(-.9,.35,-.5,.45,-.1,.32); x.bezierCurveTo(.2,.28,.5,.15,.6,-.05); x.closePath(); };
    x.shadowColor = rgba(k,1); x.shadowBlur = 22;
    const g = x.createLinearGradient(-1.3,-.9,.6,.4); g.addColorStop(0,rgba(b,.95)); g.addColorStop(.55,rgba(lift(b,.35),.95)); g.addColorStop(1,rgba(lift(k,.7),1));
    x.fillStyle = g; head(); x.fill(); x.fill();
    x.shadowBlur = 0; x.strokeStyle = rgba(lift(k,.8),.55); x.lineWidth = .08; x.stroke();
    x.strokeStyle = rgba(lift(k,.9),.7); x.lineWidth = .05;
    x.beginPath(); x.moveTo(.35,-.1); x.bezierCurveTo(.9,-.7,1.3,.1,1.5,-.6); x.stroke();      // whisker
    x.beginPath(); x.moveTo(.3,.05); x.bezierCurveTo(.8,.5,1.2,.2,1.45,.55); x.stroke();
    const e = x.createRadialGradient(-.15,-.18,0,-.15,-.18,.3); e.addColorStop(0,'rgba(255,255,255,1)'); e.addColorStop(1,'rgba(255,255,255,0)');
    x.fillStyle = e; x.fillRect(-.5,-.5,.7,.7);
    x.restore();
  });
}

// ---------------------------------------------------------------- stamping
/** one textured quad centred on x,y, w×h pixels, rotated `rot`, at alpha a (blend is whatever the context is set to) */
export function stamp(c,img,x,y,w,h,rot,a) {
  a *= master; if (!img || a<=.005 || w<=.5 || h<=.5) return;
  c.globalAlpha = a>1?1:a;
  if (!rot) { c.drawImage(img,x-w/2,y-h/2,w,h); return; }
  c.save(); c.translate(x,y); c.rotate(rot); c.drawImage(img,-w/2,-h/2,w,h); c.restore();
}
/** quad whose left edge sits on x,y (for beams/rays/trails pointing along rot) */
export function stampFrom(c,img,x,y,len,wid,rot,a) {
  a *= master; if (!img || a<=.005 || len<=.5 || wid<=.5) return;
  c.globalAlpha = a>1?1:a; c.save(); c.translate(x,y); c.rotate(rot); c.drawImage(img,0,-wid/2,len,wid); c.restore();
}

export const glow = (c,x,y,r,col,a=1) => stamp(c,glowTex(col),x,y,r*2,r*2,0,a);
export const wash = (c,x,y,rx,ry,col,a=1) => stamp(c,washTex(col),x,y,rx*2,ry*2,0,a);
export const flare = (c,x,y,r,col,a=1,rot=0) => stamp(c,flareTex(col),x,y,r*2,r*2,rot,a);
/** noise ring centred on x,y with radius r (outer rim); ratio<1 squashes it onto the floor */
export function ring(c,x,y,r,col,a=1,ratio=1,rot=0,seed=1) {
  a *= master; const t = ringTex(col,((seed|0)%3+3)%3); if (!t || a<=.005) return;
  c.globalAlpha = a>1?1:a; c.save(); c.translate(x,y); c.rotate(rot); c.scale(1,ratio); c.drawImage(t,-r*1.09,-r*1.09,r*2.18,r*2.18); c.restore();
}
/** soft light bar from (x0,y0) to (x1,y1); wid in px. mode beam | trail | ray */
export function beam(c,x0,y0,x1,y1,wid,col,a=1,mode='beam') {
  const dx = x1-x0, dy = y1-y0, len = Math.hypot(dx,dy);
  stampFrom(c,beamTex(col,mode),x0,y0,len,wid*1.9,Math.atan2(dy,dx),a);
}
export const puff = (c,x,y,r,col,a=1,rot=0,variant=0) => stamp(c,puffTex(col,variant&1),x,y,r*2,r*2,rot,a);
/** lightning: layered soft bolt with branches (path is sampled from a seed; the caller changes the seed to flicker) */
export function bolt(c,x0,y0,x1,y1,wid,col,a,seed,branches=3) {
  a *= master;
  const n = 14, pts = [[x0,y0]], dx = x1-x0, dy = y1-y0, len = Math.hypot(dx,dy)||1, nx = -dy/len, ny = dx/len;
  for (let i=1;i<n;i++) {
    const t = i/n, off = (hash(i,seed)-.5)*wid*3.4*Math.sin(t*Math.PI)**.5;
    pts.push([x0+dx*t+nx*off,y0+dy*t+ny*off]);
  }
  pts.push([x1,y1]);
  const trace = list => { c.beginPath(); list.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py)); };
  c.lineCap = 'round'; c.lineJoin = 'round';
  const layers = [[6.5,.07,col],[3.4,.16,col],[1.7,.42,hotOf(col,.45)],[.7,1,'#ffffff']];
  const subs = [];
  for (let b=0;b<branches;b++) {
    const i = 2+Math.floor(hash(b,seed+4)*(n-6)), [sx,sy] = pts[i], side = hash(b,seed+8)>.5?1:-1, l = len*(.07+hash(b,seed+6)*.09);
    subs.push([[sx,sy],[sx+nx*side*l*.5+dx/len*l*.4,sy+ny*side*l*.5+dy/len*l*.4],[sx+nx*side*l*.9+dx/len*l*.9,sy+ny*side*l*.9+dy/len*l*.9]]);
  }
  for (const [m,al,ink] of layers) {
    c.strokeStyle = ink; c.lineWidth = wid*m; c.globalAlpha = a*al; trace(pts); c.stroke();
    c.lineWidth = wid*m*.55; c.globalAlpha = a*al*.8; for (const s of subs) { trace(s); c.stroke(); }
  }
  { const m = master; master = 1; glow(c,x1,y1,wid*1.7,col,a*.4); master = m; }
}
/**
 * Analytic ember field: no particle pool, every ember is a pure function of (i, t) so the draw callback can be replayed at any time.
 * o: x,y origin · t ms since start · n · seed · v [min,max] px/s · arc [a0,a1] radians (default full circle) · drag /s · g px/s² (down +)
 *    life [min,max] ms · size [start,end] px · col · spread px · delay ms window · streak (0 round .. 1 long motion streak) · a peak alpha
 */
export function embers(c,o) {
  const {x,y,t,n,seed=1,col,v=[120,420],arc=null,drag=2.2,g=160,life=[400,800],size=[16,4],spread=0,delay=0,streak=.6,a=1} = o;
  const gt = glowTex(col), tt = beamTex(col,'trail');
  for (let i=0;i<n;i++) {
    const age = t-hash(i,seed+31)*delay, lf = mixN(life[0],life[1],hash(i,seed+2));
    if (age<0 || age>lf) continue;
    const u = age/lf, s = age/1000;
    const ang = arc ? mixN(arc[0],arc[1],hash(i,seed+1)) : hash(i,seed+1)*TAU, v0 = mixN(v[0],v[1],hash(i,seed+3));
    const k = drag>0 ? (1-Math.exp(-drag*s))/drag : s, e = Math.exp(-drag*s);
    const px = x+(hash(i,seed+5)-.5)*2*spread+Math.cos(ang)*v0*k, py = y+(hash(i,seed+6)-.5)*2*spread+Math.sin(ang)*v0*k+.5*g*s*s;
    const vx = Math.cos(ang)*v0*e, vy = Math.sin(ang)*v0*e+g*s, sp = Math.hypot(vx,vy);
    const sz = mixN(size[0],size[1],u)*(.6+.8*hash(i,seed+7)), al = a*(1-u)**1.15*(.75+.25*Math.sin(age*.04+i));
    if (streak>.05 && sp>40) {
      const len = sz*(1.2+streak*sp*.014);
      stampFrom(c,tt,px-vx/sp*len,py-vy/sp*len,len,sz*.8,Math.atan2(vy,vx),al);
      stamp(c,gt,px,py,sz*1.1,sz*1.1,0,al*.9);
    } else stamp(c,gt,px,py,sz*1.6,sz*1.6,0,al);
  }
}
/** soft smoke column rising from the floor: source-over puffs, tone tinted by `col` */
export function smoke(c,o) {
  const {x,y,t,n,seed=1,col='#2a2030',r=40,rise=70,life=[600,1000],a=.4,spread=30,delay=200,grow=2.2} = o;
  const prev = c.globalCompositeOperation; c.globalCompositeOperation = 'source-over';
  for (let i=0;i<n;i++) {
    const age = t-hash(i,seed+11)*delay, lf = mixN(life[0],life[1],hash(i,seed+2));
    if (age<0 || age>lf) continue;
    const u = age/lf, e = 1-(1-u)**2;
    puff(c,x+(hash(i,seed+5)-.5)*2*spread+Math.sin(age*.004+i)*r*.2,y-rise*e*(.6+hash(i,seed+9)*.8),r*mixN(.5,grow,e)*(.7+hash(i,seed+4)*.6),col,a*Math.sin(u*Math.PI)**.8,i+u*1.3,i);
  }
  c.globalCompositeOperation = prev;
}
export const clampU = clamp;
export const TAU_ = TAU;

/** idle-time warm-up: textures a colour needs. kind 'full' = the colours of an element theme; 'lite' = single-use accent colours; 'puff' = smoke/mist tone */
export function warmColorTasks(col,kind='full') {
  if (kind==='puff') return [() => puffTex(col,0),() => puffTex(col,1)];
  if (kind==='lite') return [() => glowTex(col),() => washTex(col),() => flareTex(col),() => beamTex(col,'beam'),() => beamTex(col,'trail')];
  return [() => glowTex(col),() => washTex(col),() => flareTex(col),() => ringTex(col,0),() => ringTex(col,1),() => ringTex(col,2),
    () => beamTex(col,'beam'),() => beamTex(col,'trail'),() => beamTex(col,'ray')];
}
