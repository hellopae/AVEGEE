import {heldPicture} from './battle-bitmaps.js';
import { getGraphicsMode } from './graphics-setting.js';
import { BATTLE_FLOORS } from './battle-floor.js';
import { elements, ultimateStyles } from './battle-ultimate.js';
import { swordIdleFrame } from './yama-animation.js?v=20261015-live-v1';
import { scenes } from './battle-light-scenes.js';
import { heldArena, moveWhenShown } from './battle-hold.js';

// Color-dodge gains for the source, wide reflection and narrow reflection,
// followed by the actual colour of the character edge. Fire retains BL1.
const palette = {
  fire:   ['#5a3418','#4a2408', '#b8783a','#a8541c', '#a87a44','#945620', '#ffc861'],
  gold:   ['#574123','#442b0c', '#ad8042','#965b1c', '#a78650','#91652b', '#ffda83'],
  sun:    ['#514326','#413615', '#987943','#835d2d', '#947c52','#856336', '#ffe2a1'],
  ice:    ['#25405c','#132e49', '#4979a2','#28568e', '#537e99','#345987', '#a1dcff'],
  jade:   ['#135249','#083b39', '#27a497','#0e786f', '#45a29a','#216c70', '#70ffea'],
  blue:   ['#143962','#0b2249', '#2877b8','#154aa5', '#387aa9','#175294', '#63dbff'],
  violet: ['#47235f','#310d48', '#8545b7','#59219b', '#844aab','#5d2991', '#d294ff'],
};

const themes = {
  fire_s:'fire', fire_m:'fire', fire_l:'fire', fire_charge:'fire', burn:'fire', rage:'fire',
  ice:'frost', wind:'wind', hypno:'shadow', spear:'light', heal:'wind', shield:'light',
  clock:'light', mirror:'water', slash:'blade', slash_cross:'blade', slash_multi:'blade',
  club:'earth', club_big:'earth', bash_s:'earth', bash_m:'earth', bash_multi:'earth', foe_wail:'shadow', judgment:'light',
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

// posY = where the picture sits top to bottom inside its box (the interrogation page shows it at 42 %, a fight at 50 %).
function ambient(fire, steady, key, w, h, posY = .5) {
  const art = BATTLE_FLOORS[key], crop = art.crop;
  const cover = Math.max(w/art.w, h/art.h);
  const sx = crop ? w*crop.size/art.w : cover, sy = crop ? h*crop.size/art.h : cover;
  const left = (w-sx*art.w)*(crop ? 1 : art.roadFocusX ?? .5), top = (h-sy*art.h)*(crop ? crop.posY : posY);
  function layer(canvas) {
    if (!canvas) return;
    const c = surface(canvas,w,h);
    c.translate(left,top);
    c.scale(sx,sy);
    return c;
  }
  const live = layer(fire), fixed = layer(steady);
  for (const canvas of [fire,steady]) if (canvas) canvas.revision = (canvas.revision || 0) + 1;
  return scenes[key].points.map(({tone,x,y,r,fx,fy,rx,ry}) => {
    const c = tone === 'fire' ? live : fixed;
    const [core,halo,wide,edge,shine,tail,rim] = palette[tone];
    pool(c,x,y,r,r,core,halo,.6);
    pool(c,fx,fy,rx*1.15,ry*1.25,wide,edge,1);
    pool(c,fx,fy-20,rx*.34,ry*.9,shine,tail,.8);
    return { x:left+sx*x, y:top+sy*y, power:r*Math.sqrt(sx*sy), rim, flicker:tone==='fire' };
  });
}

// Keep the hue from the move, but convert bright FX colours to midtone gains.
const gainColor = hex => hex.replace(/[0-9a-f]{2}/gi, channel =>
  Math.round(parseInt(channel,16)*.67).toString(16).padStart(2,'0'));

function impact(canvas, hit, w, h, day) {
  const c = surface(canvas,w,h);
  canvas.revision = (canvas.revision || 0) + 1;
  // Keep the flash local. Limit the gain even where several targets overlap.
  const [base,hot] = hit.colors.slice(0,2).map(gainColor);
  const alpha = (hit.strong ? .56 : .45) * (day ? .6 : 1) / Math.sqrt(hit.points.length);
  for (const {x,feet,radius} of hit.points) {
    pool(c,x,feet,radius,radius*.44,hot,base,alpha);
    pool(c,x,feet-radius*.18,radius*.72,radius*.52,base,base,alpha*.52);
  }
}

function direction(lights, x, y) {
  // The nearest emitter colours the rim, including foreground lamps. Use
  // the back row as a single blended key for the cast on a ring-lit floor.
  let dx = 0, dy = 0, nearest, distance = Infinity;
  for (const f of lights) {
    const d2 = (x-f.x)**2 + (y-f.y)**2;
    if (d2 < distance) { nearest = f; distance = d2; }
    if (f.y > y) continue;
    const weight = (f.power*f.power / (d2 + (f.power*.55)**2)) ** 2;
    dx += (x-f.x)*weight;
    dy += (y-f.y)*weight;
  }
  const side = Math.round(16*dx / (Math.hypot(dx,dy) || 1))/16;
  return { side, nearest };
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
  m.drawImage(heldPicture(v.source),v.flip ? -v.left-v.width : v.left,v.top,v.width,v.height);
  m.restore();
  Object.assign(a,{ source:v.source, pose:v.pose, height:v.h, flip:v.flip, color:null,
    left:v.left,top:v.top,width:v.width,sourceHeight:v.height });
}

function paintActor(a, v, side, nearest, day) {
  const {mask,rim} = a, w = mask.width, h = mask.height;
  shadow(a.shade,mask,side,v.down,v.angle);

  // Subtract the shifted silhouette, keeping the lit edge inside the pose.
  const c = rim.getContext('2d');
  c.clearRect(0,0,w,h);
  c.save();
  c.drawImage(mask,0,0);
  c.globalCompositeOperation = 'destination-out';
  c.globalAlpha = .96;
  // Limit the inset in world pixels. A large attack cell used to make
  // thin blades and hair look like a second, detached luminous outline.
  const thin = Math.min(day ? .56 : 1, (day ? 1.3 : 2.2)/(v.h*.065));
  c.drawImage(mask,side*w*.026*thin,h*.02*thin);
  c.globalCompositeOperation = 'source-in';
  c.globalAlpha = 1;
  c.fillStyle = nearest.rim;
  c.fillRect(0,0,w,h);
  c.restore();
  a.side = side;
  a.tint = nearest.rim;
  a.angle = v.angle;
}

function node(parent, tag, name) {
  const el = document.createElement(tag);
  el.className = name;
  el.setAttribute('aria-hidden','true');
  parent.append(el);
  return el;
}

function actor(root, ground, day) {
  const img = root.querySelector(':scope > img:not(.fx)');
  if (img?.complete) heldPicture(img);
  const shade = node(ground,'canvas','bl-shadow');
  shade.width = day ? 64 : 128;
  shade.height = day ? 20 : 40;
  if (day) {
    shade.getContext('2d').scale(.5,.5);
    shade.style.opacity = '.52';
  }
  // The combat code reserves direct child canvases for poses and combo alignment.
  const layer = node(root,'span','bl-rim');
  const rim = node(layer,'canvas','bl-edge'), mask = node(layer,'canvas','bl-mask');
  rim.width = mask.width = 200;
  rim.height = mask.height = 128;
  // A new container can be painted before the first measurement.
  // Never expose a full-stage default mask in that interval.
  layer.hidden = shade.hidden = true;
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
    : source.dataset.drawing ?? source.dataset.frame ?? (source.dataset.animated ? swordIdleFrame(now) : img.currentSrc);
  return { source,pose,angle,h,ox,oy,x:x-origin.left,y:y-origin.top,
    flip:getComputedStyle(source).transform.startsWith('matrix(-'),
    down:root.dataset.poseMode==='ko' || !!angle || root.classList.contains('down'),
    fade:root.classList.contains('soul-out') ? Number(getComputedStyle(source).opacity) : 1,   // PX3: the rim and the ground shadow go with a body whose soul has left
    left:(angle ? source.offsetLeft-mid : s.left-cx)/h, top:(angle ? source.offsetTop-foot : s.top-b.b)/h,
    width:(angle ? source.offsetWidth : s.width)/h, height:(angle ? source.offsetHeight : s.height)/h };
}

function place(el, x, y, w, h) {
  el.style.transform = 'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px)';
  el.style.width = w.toFixed(2)+'px';
  el.style.height = h.toFixed(2)+'px';
}

function lightActor(a, v, lights, breath, pulse, hit, day) {
  if (a.visible !== !!v) {
    a.visible = !!v;
    a.layer.hidden = a.shade.hidden = !v;
    a.root.classList.toggle('bl-cast',!!v);
  }
  if (!v) return;
  const {x,y,h,ox,oy} = v;
  if (a.x !== x || a.y !== y || a.lights !== lights) {
    a.lights = lights;
    a.direction = direction(lights,x,y);
  }
  if (a.x !== x || a.y !== y || a.h !== h) place(a.shade,x-h*1.6,y-h*.15,h*3.2,h);
  if (a.ox !== ox || a.oy !== oy || a.h !== h) place(a.layer,ox-h*1.25,oy-h*1.4,h*2.5,h*1.6);
  a.x=x; a.y=y; a.h=h; a.ox=ox; a.oy=oy;
  if (a.fade !== v.fade) {
    a.fade = v.fade;
    const gone = v.fade < 1;
    a.layer.style.opacity = gone ? v.fade.toFixed(3) : '';
    a.shade.style.opacity = gone ? ((day ? .52 : 1) * v.fade).toFixed(3) : day ? '.52' : '';
  }
  let spill = 0;
  if (pulse) for (const p of hit.points)
    spill = Math.max(spill, clamp(1-Math.hypot(x-p.x,(y-p.feet)*1.35)/p.radius));
  const {side,nearest} = a.direction;
  const changed = a.pose !== v.pose || a.source !== v.source || a.flip !== v.flip || Math.abs(a.height-h) > .5 ||
    Math.abs(a.left-v.left)*h > .5 || Math.abs(a.top-v.top)*h > .5 ||
    Math.abs(a.width-v.width)*h > .5 || Math.abs(a.sourceHeight-v.height)*h > .5;
  if (changed) copyPose(a,v);
  if (changed || a.side !== side || a.angle !== v.angle || a.tint !== nearest.rim) paintActor(a,v,side,nearest,day);
  const strength = spill*pulse;
  const rim = Math.min(1,1.08*(nearest.flicker ? breath : .86)) * (day ? .62 : 1);
  const edgeAlpha = (rim*(1-.65*strength)).toFixed(3);
  const maskAlpha = (strength*(hit?.strong ? .34 : .22)).toFixed(3);
  if (a.edgeAlpha !== edgeAlpha) a.rim.style.setProperty('--light-alpha',a.edgeAlpha=edgeAlpha);
  if (a.maskAlpha !== maskAlpha) a.mask.style.setProperty('--light-alpha',a.maskAlpha=maskAlpha);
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

const LIGHT_CSS = `
  .cam-world .bl-ground,.cam-world .bl-ground canvas,.cam-world .bl-rim {
    position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;border-radius:0
  }
  .cam-world .bl-ground {z-index:0;overflow:hidden}
  .cam-world > .bl-fire,.cam-world > .bl-steady,.cam-world > .bl-impact {position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;border-radius:0;mix-blend-mode:color-dodge}
  .cam-world .bl-rim {z-index:4;contain:layout paint}
  .cam-world .bl-rim canvas {position:absolute;inset:0;width:100%;height:100%;opacity:var(--light-alpha,0)!important;pointer-events:none;border-radius:0}
  .cam-world .bl-ground [hidden],.cam-world .bl-rim[hidden] {display:none!important}
  .arena.combat-arena .formation-member.bl-cast::before {content:none}
  .cam-world .fig.bl-cast:where(:not(.is-target,.choose-target,.struck,.raging,.healing)) > img:not(.fx) {filter:none}
`;

/** BL2: the interrogation page lights the same paintings with the same pieces (court-light.js). */
export const lightKit = Object.freeze({ LIGHT_CSS, node, place, ambient, impact, actor, measure, lightActor });

// The painting stays the same across strike phases. Move the ambient
// layers to the replacement world, never the actor masks or impact flash.
function ambientLayers(previous, world, key, scene) {
  // FX2: "replaced" is also the arena held on screen during a repaint - building a second set of lights made the fight's light jump
  if (previous?.key === key && (!previous.world.isConnected || heldArena(previous.world))) {
    previous.world = world;
    for (const canvas of [previous.steady, previous.fire]) if (canvas) moveWhenShown(canvas, () => {
      const flash = previous.world.querySelector?.(':scope > .bl-impact');   // moved late: keep them under the flash, as when new
      if (flash) previous.world.insertBefore(canvas, flash); else previous.world.append(canvas);
    });
    return previous;
  }
  return {
    key, world,
    steady: scene.points.some(p => p.tone !== 'fire') ? node(world,'canvas','bl-steady') : null,
    fire: scene.points.some(p => p.tone === 'fire') ? node(world,'canvas','bl-fire') : null,
  };
}

export function mountBattleLight(stage, battle, rectOf, spriteRect, search = globalThis.location?.search) {
  const query = new URLSearchParams(search);
  if (query.getAll('battlelight').some(value => value !== '1') || query.getAll('light').includes('0')) return;
  const world = stage.querySelector(':scope > .cam-world');
  const key = world?.style.backgroundImage?.match(/img\/[^"')?#]+/)?.[0];
  const scene = scenes[key];
  if (!scene || stage._battleLight) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = fights.get(battle) || { last:-Infinity };
  fights.set(battle,state);
  const dialog = stage.closest('dialog');
  const ground = node(world,'div','bl-ground');
  // Combat hides older canvases when switching to an atlas. Keep the nested
  // mask visible, without changing the opacity or filter of any sprite or tag.
  // Replacing a combat arena should not invalidate the entire page's CSS.
  const head = stage.ownerDocument?.head;
  if (!head?.querySelector('style.bl-style')) node(head || ground,'style','bl-style').textContent = LIGHT_CSS;
  const background = state.ambient = ambientLayers(state.ambient, world, key, scene);
  const {steady, fire} = background;
  if (steady) steady.style.opacity = (.86*scene.gain).toFixed(3);
  const flash = node(world,'canvas','bl-impact');
  flash.revision = 0;   // FPS55: unpainted until the first hit - without a number the compositor uploaded it again on every frame
  const actors = [...world.querySelectorAll('.fig.you,.fig.helper,.battle-squad > [data-crew-pick],.fig.foe')]
    .map(root => actor(root,ground,scene.day));
  let w, h, lights, painted, frame;
  function hit(move, targets, ultimate = false) {
    const now = performance.now();
    if (motion.matches || !targets.length || now-state.last < 350) return;
    const style = ultimateStyles[move];
    const strongHit = ultimate || !!style || strong.has(move);
    state.last = now;
    state.hit = { colors:elements[style?.theme || themes[move] || 'impact'], strong:strongHit,
      points:targets.map(t => ({ x:t.x, feet:t.feet, radius:t.lightRadius ?? Math.max(64,t.h)*(strongHit ? 2.55 : 2.05) })) };
  }
  function dispose() {
    cancelAnimationFrame(frame);
    ground.remove(); flash.remove();
    if (background.world === world) {
      fire?.remove(); steady?.remove();
      if (state.ambient === background) state.ambient = null;
    }
    for (const a of actors) { a.layer.remove(); a.root.classList.remove('bl-cast'); }
    delete stage._battleLight;
  }
  function tick(now) {
    if (dialog && !dialog.open) return stop();
    if (!world.isConnected) return dispose();
    frame = requestAnimationFrame(tick);
    // Avoid rasterizing provisional silhouettes before the fighters fit.
    // The sprite loop calls syncPose with the actual atlas on the first cel.
    if (dialog?.classList?.contains('battle-staging')) {
      if (getGraphicsMode()==='performance') {
        // Prepare the static light pools under the cover. Never sample an
        // actor until the atlas has sized its actual pose.
        if (!lights) sizeLights(world.clientWidth,world.clientHeight);
        else if (stage._fitSize && stage.dataset.combatAtlasMounted==='true' && litCount<actors.length) paint(now,1);
        return;
      }
      if (!stage._fitSize) return;
    }
    if (globalThis.document?.hidden) return;
    paint(now);
  }
  // Only spread first-time silhouette creation. Once an actor is lit it
  // follows every pose, and an impact always lights everyone immediately.
  let litCount = state.mounted || getGraphicsMode() !== 'performance' ? actors.length : 0;
  function sizeLights(width,height) {
    if (!width || !height) return;
    if (width !== w || height !== h) {
      w = width; h = height;
      const size = background.size;
      lights = size && size.w === w && size.h === h ? size.lights : ambient(fire,steady,key,w,h);
      background.size = {w,h,lights};
      painted = null;
    }
  }
  function paint(now,batch=2){
    const width = world.clientWidth, height = world.clientHeight;
    if (!width || !height) return;
    sizeLights(width,height);
    const origin = rectOf(world);
    const age = now-state.last;
    if (motion.matches || age >= 540) state.hit = null;
    litCount = state.hit ? actors.length : Math.min(actors.length, litCount+batch);
    const views = [];
    for (let i=0;i<litCount;i++) views.push(measure(actors[i],origin,rectOf,spriteRect,now));
    const breath = !fire || motion.matches ? .86 : .86 + .10*Math.sin(now*.0019) + .035*Math.sin(now*.0037);
    if (fire) fire.style.opacity = (breath*scene.gain).toFixed(3);
    // The main fire cloud dies at 480 ms. Leave a visible tail through
    // that frame, then ease out to zero by the original 540 ms deadline.
    const fade = clamp((540-age)/460);
    const pulse = state.hit ? clamp(age/80)*fade*(1.9-.9*fade) : 0;
    if (state.hit && painted !== state.hit) {
      painted = state.hit;
      impact(flash,painted,w,h,scene.day);
    }
    flash.style.opacity = pulse.toFixed(3);
    for (let i=0;i<litCount;i++) lightActor(actors[i],views[i],lights,breath,pulse,state.hit,scene.day);
  }
  function stop() {
    fights.delete(battle);
    dispose();
  }
  // Once the atlas loop is live, paint the rim from the same cel in
  // that animation frame. An independent RAF can lag by one pose.
  stage._battleLight = { hit, stop, syncPose(){
    if (dialog?.classList?.contains('battle-staging') && getGraphicsMode()==='performance') return;
    if(frame!=null){cancelAnimationFrame(frame);frame=null;}
    if(dialog&&!dialog.open)return stop();
    if(world.isConnected)paint(performance.now());
  }};
  if(state.mounted && (state.hit || getGraphicsMode() !== 'performance'))tick(performance.now());
  else frame=requestAnimationFrame(tick);
  state.mounted=true;
  return stage._battleLight;
}
