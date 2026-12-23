// BL1. Picture pixels, measured against the lava and torch masks in scene-fx-layout.
// Each source has a hot centre and a wider reflection on the polished floor.
import { BATTLE_FLOORS } from './battle-floor.js';
import { elements, ultimateStyles } from './battle-ultimate.js';
import { swordIdleFrame } from './yama-animation.js?v=20261015-live-v1';

const scenes = {
  'img/map-zone1/battle-volcano-v1.webp': [
    // x, y, radius, reflection x, y, radius x, y
    [28,260,150, 116,471,315,280],
    [425,289,138, 309,455,332,302],
    [657,296,155, 647,462,315,325],
    [886,324,92, 886,414,225,168],
    [1250,320,172, 1397,473,420,346],
    [1638,294,145, 1618,460,260,253],
  ],
};

const themes = {
  fire_s:'fire', fire_m:'fire', fire_l:'fire', fire_charge:'fire', burn:'fire', rage:'fire',
  ice:'frost', wind:'wind', hypno:'shadow', spear:'light', heal:'wind', shield:'light',
  clock:'light', mirror:'water', slash:'blade', slash_cross:'blade', slash_multi:'blade',
  club:'earth', club_big:'earth', foe_wail:'shadow', judgment:'light',
  mercySeal:'light', lotusSanctuary:'wind', letterDelivered:'light',
  eyeAwaitingPermission:'shadow', gatekeeperStand:'earth', abyssGatebreaker:'earth',
};
const strong = new Set(['fire_charge','wind','ice','hypno','spear','rage','foe_ult',
  'eyeAwaitingPermission','letterDelivered','gatekeeperStand','abyssGatebreaker']);
const fights = new WeakMap(); // a repaint replaces every node, even during the same hit
const clamp = x => Math.max(0, Math.min(1, x));

function pool(c, x, y, rx, ry, core, glow, alpha) {
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0,0,0, 0,0,1);
  g.addColorStop(0, core);
  g.addColorStop(.29, glow + 'a0');
  g.addColorStop(.66, glow + '36');
  g.addColorStop(1, glow + '00');
  c.globalAlpha = alpha;
  c.fillStyle = g;
  c.fillRect(-1,-1,2,2);
  c.restore();
}

// Low resolution, repainted only on resize or a new hit. The fade costs one opacity change.
function surface(canvas, w, h) {
  const k = Math.min(.5, 480 / Math.max(w,h));
  canvas.width = Math.ceil(w*k);
  canvas.height = Math.ceil(h*k);
  const c = canvas.getContext('2d');
  c.scale(canvas.width/w, canvas.height/h);
  return c;
}

function ambient(canvas, key, w, h) {
  const c = surface(canvas,w,h), art = BATTLE_FLOORS[key];
  const s = Math.max(w/art.w, h/art.h), left = (w-s*art.w)/2, top = (h-s*art.h)/2;
  c.translate(left,top);
  c.scale(s,s);
  return scenes[key].map(([x,y,r,fx,fy,rx,ry]) => {
    // colour-dodge multiplies the painting (stone texture and black joints stay): these are gains, not colours. The lava is bright already.
    pool(c,x,y,r,r,'#5a3418','#4a2408',.6);
    pool(c,fx,fy,rx*1.15,ry*1.25,'#b8783a','#a8541c',1);
    pool(c,fx,fy-20,rx*.34,ry*.9,'#a87a44','#945620',.8);
    return { x:left+s*x, y:top+s*y, power:r*s };
  });
}

function impact(canvas, hit, w, h) {
  const c = surface(canvas,w,h);
  c.fillStyle = hit.strong ? '#10091830' : '#1009181c';
  c.fillRect(0,0,w,h);
  const [base,hot] = hit.colors;
  for (const {x,feet,radius} of hit.points) {
    pool(c,x,feet,radius,radius*.47,hot,base,hit.strong ? .83 : .61);
    pool(c,x,feet-radius*.24,radius*.7,radius*.79,base,base,hit.strong ? .45 : .29);
  }
}

function direction(lights, x, y) {
  // Blend near the boundary between two fires so a runner's shadow never flips.
  let dx = 0, dy = 0;
  for (const f of lights) {
    const weight = (f.power / Math.hypot(x-f.x, y-f.y, f.power*.55)) ** 4;
    dx += (x-f.x)*weight;
    dy += (y-f.y)*weight;
  }
  return Math.round(16*dx / (Math.hypot(dx,dy) || 1))/16;
}

// A single projected silhouette with a dense foot taper. Draw from the same alpha
// as the rim, before colouring it. Low sampling density softens the penumbra.
function shadow(canvas, mask, side, down, angle) {
  const c = canvas.getContext('2d');
  c.clearRect(0,0,128,40);
  c.save();
  c.translate(64,6);
  c.transform(38,0,-side*34,-(down ? 12 : 25),0,0);
  c.rotate(angle);
  c.drawImage(mask,-1.25,-1.4,2.5,1.6);
  c.restore();
  const shade = c.createLinearGradient(0,6,0,34);
  shade.addColorStop(0,'#070310e6');
  shade.addColorStop(1,'#09041400');
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = shade;
  c.fillRect(0,0,128,40);
  c.globalCompositeOperation = 'source-over';
  pool(c,64,6,down ? 27 : 17,3.1,'#080313e8','#080313',.91);
}

// Cache one silhouette per pose. Both the shadow and the rim use this small
// copy, so an elemental fade never resamples the large animation atlas.
function copyPose(a, v) {
  const {mask} = a;
  const m = mask.getContext('2d');
  m.clearRect(0,0,mask.width,mask.height);
  m.save();
  m.scale(mask.width/2.5,mask.height/1.6);
  m.translate(1.25,1.4);
  if (v.flip) m.scale(-1,1);
  m.drawImage(v.source,v.flip ? -v.left-v.width : v.left,v.top,v.width,v.height);
  m.restore();
  Object.assign(a,{ source:v.source, pose:v.pose, height:v.h, flip:v.flip, color:null });
}

function paintActor(a, v, side) {
  const {mask,rim} = a, w = mask.width, h = mask.height;
  shadow(a.shade,mask,side,v.down,v.angle);

  // Subtract the silhouette shifted away from the fire. Only the fire-facing
  // inside edge and a little reflected gold on the clothing remain.
  const c = rim.getContext('2d');
  c.clearRect(0,0,w,h);
  c.save();
  c.drawImage(mask,0,0);
  c.globalCompositeOperation = 'destination-out';
  c.globalAlpha = .96;
  c.drawImage(mask,side*w*.026,h*.02);
  c.globalCompositeOperation = 'source-in';
  c.globalAlpha = 1;
  c.fillStyle = '#ffc861';
  c.fillRect(0,0,w,h);
  c.restore();
  a.side = side;
  a.angle = v.angle;
}

function node(parent, tag, name) {
  const el = document.createElement(tag);
  el.className = name;
  el.setAttribute('aria-hidden','true');
  parent.append(el);
  return el;
}

function actor(root, ground) {
  const img = root.querySelector(':scope > img:not(.fx)');
  const shade = node(ground,'canvas','bl-shadow');
  shade.width = 128; shade.height = 40;
  // The combat code reserves direct child canvases for poses and combo alignment.
  const layer = node(root,'span','bl-rim');
  const rim = node(layer,'canvas','bl-edge'), mask = node(layer,'canvas','bl-mask');
  rim.width = mask.width = 200;
  rim.height = mask.height = 128;
  return { root,img,shade,layer,rim,mask };
}

function measure({root,img}, origin, rectOf, spriteRect, now) {
  const b = spriteRect(img);
  if (!b) return null;
  const atlas = root.querySelector(':scope > canvas.combat-pose-atlas');
  const source = atlas && root.dataset.poseFrame != null && atlas.style.display !== 'none' ? atlas
    : root.querySelector(':scope > canvas:not(.combat-pose-atlas)') || img;
  if (source.style.visibility === 'hidden' || source.style.opacity === '0') return null;
  const r = rectOf(root), s = rectOf(source);
  const angle = root.matches('.ko-fall,.ko-down,.ko-rise') ? (parseFloat(getComputedStyle(root).rotate)||0)*Math.PI/180 : 0;
  // The fallback KO rotates the entire root around the formation foot. Undo the
  // bounding box expansion for the rim, which is already inside that rotation.
  const foot = angle && parseFloat(root.style.getPropertyValue('--formation-foot'));
  const mid = angle && parseFloat(root.style.getPropertyValue('--formation-mid'));
  const h = angle ? foot-parseFloat(root.style.getPropertyValue('--formation-head')) : b.b-b.t;
  if (!(h>3 && s.width>0 && s.height>0)) return null;
  const cx = (b.l+b.r)/2, ox = angle ? mid : cx-r.left, oy = angle ? foot : b.b-r.top;
  const x = angle ? r.left+mid*Math.cos(angle)+foot*Math.abs(Math.sin(angle)) : cx;
  const y = angle ? r.top+foot*Math.cos(angle)+(root.offsetWidth-mid)*Math.abs(Math.sin(angle)) : b.b;
  const pose = source === atlas ? root.dataset.poseMode + root.dataset.poseFrame
    : source.dataset.frame ?? (source.dataset.animated ? swordIdleFrame(now) : img.currentSrc);
  return { source,pose,angle,h,ox,oy,x:x-origin.left,y:y-origin.top,
    flip:getComputedStyle(source).transform.startsWith('matrix(-'),
    down:root.dataset.poseMode==='ko' || !!angle || root.classList.contains('down'),
    left:(angle ? source.offsetLeft-mid : s.left-cx)/h, top:(angle ? source.offsetTop-foot : s.top-b.b)/h,
    width:(angle ? source.offsetWidth : s.width)/h, height:(angle ? source.offsetHeight : s.height)/h };
}

function place(el, x, y, w, h) {
  el.style.transform = 'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px)';
  el.style.width = w.toFixed(2)+'px';
  el.style.height = h.toFixed(2)+'px';
}

function lightActor(a, v, lights, breath, pulse, hit) {
  if (a.visible !== !!v) {
    a.visible = !!v;
    a.layer.hidden = a.shade.hidden = !v;
    a.root.classList.toggle('bl-cast',!!v);
  }
  if (!v) return;
  const {x,y,h,ox,oy} = v;
  if (a.x !== x || a.y !== y || a.h !== h) place(a.shade,x-h*1.6,y-h*.15,h*3.2,h);
  if (a.ox !== ox || a.oy !== oy || a.h !== h) place(a.layer,ox-h*1.25,oy-h*1.4,h*2.5,h*1.6);
  a.x=x; a.y=y; a.h=h; a.ox=ox; a.oy=oy;
  let spill = 0;
  if (pulse) for (const p of hit.points)
    spill = Math.max(spill, clamp(1-Math.hypot(x-p.x,(y-p.feet)*1.35)/p.radius));
  const side = direction(lights,x,y);
  const changed = a.pose !== v.pose || a.source !== v.source || a.flip !== v.flip || Math.abs(a.height-h) > .5;
  if (changed) copyPose(a,v);
  if (changed || a.side !== side || a.angle !== v.angle) paintActor(a,v,side);
  const strength = spill*pulse;
  a.rim.style.setProperty('--light-alpha',(Math.min(1,1.08*breath)*(1-.65*strength)).toFixed(3));
  a.mask.style.setProperty('--light-alpha',(strength*(hit?.strong ? .34 : .22)).toFixed(3));
  if (strength && a.color !== hit.colors[0]) {
    const c = a.mask.getContext('2d');
    c.save();
    c.globalCompositeOperation = 'source-in';
    a.color = hit.colors[0];
    c.fillStyle = a.color;
    c.fillRect(0,0,a.mask.width,a.mask.height);
    c.restore();
  }
}

export function mountBattleLight(stage, battle, rectOf, spriteRect, search = globalThis.location?.search) {
  const query = new URLSearchParams(search);
  if (query.get('battlelight') !== '1' || query.getAll('light').includes('0')) return;
  const world = stage.querySelector(':scope > .cam-world');
  const key = world?.style.backgroundImage.match(/img\/[^"')?#]+/)?.[0];
  if (!scenes[key] || stage._battleLight) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = fights.get(battle) || { last:-Infinity };
  fights.set(battle,state);
  const dialog = stage.closest('dialog');
  const ground = node(world,'div','bl-ground');
  // Combat hides older canvases when switching to an atlas. Keep the nested
  // mask visible, without changing the opacity or filter of any sprite or tag.
  node(ground,'style','bl-style').textContent = `
    .cam-world .bl-ground,.cam-world .bl-ground canvas,.cam-world .bl-rim {
      position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;border-radius:0
    }
    .cam-world .bl-ground {z-index:0;overflow:hidden}
    .cam-world > .bl-fire {position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;border-radius:0;mix-blend-mode:color-dodge}
    .cam-world .bl-rim {z-index:3}
    .cam-world .bl-rim canvas {position:absolute;inset:0;width:100%;height:100%;opacity:var(--light-alpha,0)!important;pointer-events:none;border-radius:0}
    .cam-world .bl-ground [hidden],.cam-world .bl-rim[hidden] {display:none!important}
    .arena.combat-arena .formation-member.bl-cast::before {content:none}
    .cam-world .fig.bl-cast:where(:not(.is-target,.choose-target,.struck,.raging,.healing)) > img:not(.fx) {filter:none}
  `;
  const fire = node(world,'canvas','bl-fire'), flash = node(ground,'canvas','bl-impact');
  const actors = [...world.querySelectorAll('.fig.you,.fig.helper,.battle-squad > [data-crew-pick],.fig.foe')]
    .map(root => actor(root,ground));
  let w, h, lights, painted, frame;
  function hit(move, targets, ultimate = false) {
    const now = performance.now();
    if (motion.matches || now-state.last < 350) return;
    const style = ultimateStyles[move];
    const strongHit = ultimate || !!style || strong.has(move);
    state.last = now;
    state.hit = { colors:elements[style?.theme || themes[move] || 'impact'], strong:strongHit,
      points:targets.map(t => ({ x:t.x, feet:t.feet, radius:Math.max(64,t.h)*(strongHit ? 2.35 : 1.85) })) };
  }
  function dispose() {
    cancelAnimationFrame(frame);
    ground.remove(); fire.remove();
    for (const a of actors) { a.layer.remove(); a.root.classList.remove('bl-cast'); }
    delete stage._battleLight;
  }
  function tick(now) {
    if (!world.isConnected || (dialog && !dialog.open)) return dispose();
    frame = requestAnimationFrame(tick);
    const width = world.clientWidth, height = world.clientHeight;
    if (!width || !height) return;
    const origin = rectOf(world);
    const views = actors.map(a => measure(a,origin,rectOf,spriteRect,now));
    if (width !== w || height !== h) {
      w = width; h = height;
      lights = ambient(fire,key,w,h);
      painted = null;
    }
    const breath = motion.matches ? .86 : .86 + .10*Math.sin(now*.0019) + .035*Math.sin(now*.0037);
    fire.style.opacity = breath.toFixed(3);
    const age = now-state.last;
    if (motion.matches || age >= 540) state.hit = null;
    const pulse = state.hit ? clamp(age/80)*clamp((540-age)/460)**2 : 0;
    if (state.hit && painted !== state.hit) {
      painted = state.hit;
      impact(flash,painted,w,h);
    }
    flash.style.opacity = pulse.toFixed(3);
    actors.forEach((a,i) => lightActor(a,views[i],lights,breath,pulse,state.hit));
  }
  stage._battleLight = { hit, stop() { fights.delete(battle); dispose(); } };
  frame = requestAnimationFrame(tick);
  return stage._battleLight;
}
