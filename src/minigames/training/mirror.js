import { MAGIC_MIRROR_URL } from '../../asset-preload.js';
// B8 krajok → กานต์ — Mirror training. Rotate mirrors in 15° steps so the light reaches the exit and stays on it 2 s.
// Field is 0..100 in both axes. Every level is built FROM a solution (so it is always solvable) and then scrambled;
// tests/b8-training.test.mjs re-solves every seed by brute force.
import { MIRROR_ART_LAYOUT } from '../../mirror-charge.js';
import { heroWalkSheet } from '../../hero-walk-assets.js';
import { rng, clamp, el, clockText } from './kit.js';

export const MIRROR_STEP = 15, MIRROR_STATES = 12, MIRROR_HALF = 9, EXIT_R = 6.5, HOLD_SECONDS = 2, SECONDS = 45, MAX_BOUNCES = 8;
const rad = deg => deg * Math.PI / 180, norm = a => ((a % 180) + 180) % 180;

/** Follows the beam. Returns { path:[[x,y]…], hit, order:[mirror indices in hit order] }. */
export function trace(level, angles) {
  const { source, mirrors, exit } = level;
  let x = source.x, y = source.y, dx = Math.cos(rad(source.dir)), dy = Math.sin(rad(source.dir)), last = -1;
  const path = [[x, y]], order = [];
  for (let bounce = 0; bounce <= MAX_BOUNCES; bounce++) {
    let best = Infinity, which = -1;
    mirrors.forEach((m, i) => {
      if (i === last) return;
      const mx = Math.cos(rad(angles[i])), my = Math.sin(rad(angles[i]));
      const den = dx * my - dy * mx;
      if (Math.abs(den) < 1e-9) return;
      const cx = m.x - x, cy = m.y - y;
      const t = (cx * my - cy * mx) / den, s = (cx * dy - cy * dx) / den;
      if (t > 1e-6 && Math.abs(s) <= MIRROR_HALF && t < best) { best = t; which = i; }
    });
    let edge = Infinity;
    if (dx > 1e-9) edge = Math.min(edge, (100 - x) / dx); else if (dx < -1e-9) edge = Math.min(edge, -x / dx);
    if (dy > 1e-9) edge = Math.min(edge, (100 - y) / dy); else if (dy < -1e-9) edge = Math.min(edge, -y / dy);
    for(const wall of level.walls || []){
      const vertical = wall.x1 === wall.x2;
      const speed = vertical ? dx : dy;
      if(Math.abs(speed) < 1e-9) continue;
      const distance = vertical ? (wall.x1-x)/dx : (wall.y1-y)/dy;
      const cross = vertical ? y+dy*distance : x+dx*distance;
      if(distance > 1e-6 && cross >= (vertical ? wall.y1 : wall.x1) && cross <= (vertical ? wall.y2 : wall.x2)) edge = Math.min(edge,distance);
    }
    const len = Math.min(best, edge);
    // closest approach of the exit disc to this segment (the beam ends inside the disc)
    const ex = exit.x - x, ey = exit.y - y, along = clamp(ex * dx + ey * dy, 0, len);
    const off = Math.hypot(ex - along * dx, ey - along * dy);
    if (off <= (level.exitRadius ?? EXIT_R)) {
      const reach = clamp(along, 0, len);
      path.push([x + dx * reach, y + dy * reach]);
      return { path, hit: true, order };
    }
    x += dx * len; y += dy * len; path.push([x, y]);
    if (which < 0) return { path, hit: false, order };
    order.push(which); last = which;
    const mx = Math.cos(rad(angles[which])), my = Math.sin(rad(angles[which])), dot = dx * mx + dy * my;
    dx = 2 * dot * mx - dx; dy = 2 * dot * my - dy;
  }
  return { path, hit: false, order };
}

/** Deterministic level for a seed: { source, mirrors, exit, solution, start }. */
export function makeLevel(seed) {
  const r = rng(seed * 7919 + 13), inField = (x, y, m) => x >= m && x <= 100 - m && y >= m && y <= 100 - m;
  for (let attempt = 0; attempt < 500; attempt++) {
    const n = r() < .5 ? 2 : 3;
    const source = { x: 0, y: 22 + r() * 56, dir: (Math.floor(r() * 5) - 2) * 15 };
    let px = source.x, py = source.y, dx = Math.cos(rad(source.dir)), dy = Math.sin(rad(source.dir));
    const mirrors = [], solution = [];
    let ok = true;
    for (let i = 0; i < n && ok; i++) {
      const dist = 24 + r() * 18, cx = px + dx * dist, cy = py + dy * dist;
      if (!inField(cx, cy, 14) || mirrors.some(m => Math.hypot(m.x - cx, m.y - cy) < 24)) { ok = false; break; }
      // incidence between 30° and 75° off the mirror line → the beam turns 60°…150°, never straight back
      const incidence = (30 + Math.floor(r() * 4) * 15) * (r() < .5 ? 1 : -1);
      const heading = Math.atan2(dy, dx) * 180 / Math.PI;
      const a = norm(Math.round((heading + incidence) / MIRROR_STEP) * MIRROR_STEP);
      const mx = Math.cos(rad(a)), my = Math.sin(rad(a)), dot = dx * mx + dy * my;
      dx = 2 * dot * mx - dx; dy = 2 * dot * my - dy; px = cx; py = cy;
      mirrors.push({ x: Math.round(cx * 10) / 10, y: Math.round(cy * 10) / 10 }); solution.push(a);
    }
    if (!ok) continue;
    const reach = 20 + r() * 12, ex = px + dx * reach, ey = py + dy * reach;
    if (!inField(ex, ey, 9) || mirrors.some(m => Math.hypot(m.x - ex, m.y - ey) < 16)) continue;
    const level = { source, mirrors, exit: { x: Math.round(ex * 10) / 10, y: Math.round(ey * 10) / 10 }, solution };
    // recomputed (rounded) positions must still hit the exit through every mirror in order
    const check = trace(level, solution);
    if (!check.hit || check.order.length !== n || check.order.some((m, i) => m !== i)) continue;
    for (let tries = 0; tries < 20; tries++) {
      const start = solution.map(a => norm(a + MIRROR_STEP * (1 + Math.floor(r() * (MIRROR_STATES - 1)))));
      if (!trace(level, start).hit) return { ...level, start };
    }
  }
  // unreachable in practice (tests sweep seeds); keep a known-good hand layout so the game never hangs
  const level = { source: { x: 0, y: 50, dir: 0 }, mirrors: [{ x: 50, y: 50 }, { x: 50, y: 20 }], exit: { x: 80, y: 20 }, solution: [135, 135] };
  return { ...level, start: [0, 0] };
}

// Construct the four reflection points along a solvable path, starting from the right.
function templeLevel(seed){
  const random = rng(seed + 1);
  const near = {x:76+random()*9, y:49+random()*9};
  const offset = 12+random()*4;
  const low = {x:near.x-offset, y:near.y+Math.sqrt(3)*offset};
  const left = {x:16+random()*9,y:low.y};
  const exit={x:MIRROR_ART_LAYOUT.target[0]*100,y:MIRROR_ART_LAYOUT.target[1]*100};
  // The last ray leaves at -30 degrees. Move its reflector, never the altar.
  const high={x:left.x,y:exit.y+(exit.x-left.x)/Math.sqrt(3)};
  const solution = [150,150,45,120];
  const walls = [
    {x1:47,y1:41,x2:76,y2:41},
    {x1:32,y1:56,x2:44,y2:56},
    {x1:44,y1:56,x2:44,y2:66}
  ];
  return {source:{x:100,y:near.y,dir:180}, mirrors:[near,low,left,high],
    exit, exitRadius:1, walls, solution,
    start:solution.map(angle=>norm(angle+15*(1+Math.floor(random()*11))))};
}

export function create(seed = 1, temple = false) {
  const level = temple ? templeLevel(seed) : makeLevel(seed), angles = [...level.start];
  level.temple = temple;
  const lightPath = () => {
    const beam = trace(level, angles);
    if (temple) beam.hit &&= new Set(beam.order).size === level.mirrors.length;
    return beam;
  };
  let time = 0, hold = 0, selected = 0, solvedAt = null, done = false, beam = lightPath();
  return {
    level,
    step(dt) {
      if (done || !Number.isFinite(dt) || dt <= 0) return;
      dt = Math.min(dt, SECONDS - time); time += dt;
      beam = lightPath();
      if (beam.hit) { hold += dt; if (hold >= HOLD_SECONDS) { solvedAt = time; done = true; } } else hold = 0;
      if (time >= SECONDS) done = true;
    },
    input(a) {
      if (done || !a || typeof a !== 'object') return;
      const i = a.index ?? selected;
      if (!Number.isInteger(i) || i < 0 || i >= angles.length) return;
      if (a.type === 'select') selected = i;
      else if (a.type === 'rotate' && Number.isFinite(a.delta)) { selected = i; angles[i] = norm(angles[i] + Math.round(a.delta / MIRROR_STEP) * MIRROR_STEP); }
      else if (a.type === 'set' && Number.isFinite(a.angle)) { selected = i; angles[i] = norm(Math.round(a.angle / MIRROR_STEP) * MIRROR_STEP); }
      beam = lightPath();
      if (!beam.hit) hold = 0;
    },
    view() { return { kind: 'mirror', time, seconds: SECONDS, angles: [...angles], selected, beam, hold, solved: solvedAt != null, done }; },
    score() { return solvedAt == null ? 0 : clamp(Math.round(100 - Math.max(0, solvedAt - 15) * (40 / 30)), 60, 100); },
    completed() { return solvedAt != null; },
  };
}

export function mount(host, engine, ctx) {
  if(engine.level.temple) return mountTemple(host,engine,ctx);
  const level = engine.level, svg = (tag, props = {}, ...kids) => el(tag, { svg: true, ...props }, ...kids);
  const info = el('p', { cls: 'tr-info', attrs: { 'aria-live': 'off' } });
  const bar = el('progress', { max: HOLD_SECONDS, value: 0, attrs: { 'aria-label': 'ค้างแสง / Hold the light' } });
  const beam = svg('polyline', { cls: 'tr-beam', attrs: { points: '' } });
  const exitRing = svg('circle', { cls: 'tr-exit', attrs: { cx: level.exit.x, cy: level.exit.y, r: EXIT_R } });
  const exitLabel = svg('text', { cls: 'tr-exit-label', text: level.temple ? '🏮' : '⛩', attrs: { x: level.exit.x, y: level.exit.y + 2.6, 'text-anchor': 'middle' } });
  const mirrors = level.mirrors.map((m, i) => {
    const line = svg('line', { cls: 'tr-mirror', attrs: { x1: m.x - MIRROR_HALF, y1: m.y, x2: m.x + MIRROR_HALF, y2: m.y } });
    const hit = svg('circle', { cls: 'tr-hit', attrs: { cx: m.x, cy: m.y, r: 10 } });
    const num = svg('text', { cls: 'tr-num', text: String(i + 1), attrs: { x: m.x, y: m.y - 11.5, 'text-anchor': 'middle' } });
    const g = svg('g', { cls: 'tr-mirror-g', attrs: { 'data-mirror': i } }, ...(level.temple?[svg('image',{attrs:{href:MAGIC_MIRROR_URL,x:m.x-8,y:m.y-8,width:16,height:16}})]:[]), line, hit, num);
    return { g, line, hit, num, m };
  });
  const board = svg('svg', { cls: 'tr-board', attrs: { viewBox: '0 0 100 100', role: 'img', 'aria-label': 'กระจกและลำแสง / Mirrors and light beam' } },
    svg('rect', { attrs: { x: 0, y: 0, width: 100, height: 100, class: 'tr-bg' } }),
    svg('circle', { cls: 'tr-source', attrs: { cx: level.source.x + 2, cy: level.source.y, r: 3 } }),
    beam, exitRing, exitLabel, ...mirrors.map(x => x.g));
  board.style.touchAction = 'none';
  const label = el('p', { cls: 'tr-label' });
  const left = el('button', { type: 'button', cls: 'tr-btn', text: '↺ −15°' });
  const right = el('button', { type: 'button', cls: 'tr-btn', text: '↻ +15°' });
  const selectors = mirrors.map((x, i) => el('button', { type: 'button', cls: 'tr-btn tr-pick', text: `🔮${i + 1}` }));
  const row = el('div', { cls: 'tr-row' }, left, ...selectors, right);
  host.replaceChildren(info, board, bar, label, row);
  let view = engine.view();
  ctx.listen(left, 'click', () => ctx.input({ type: 'rotate', delta: -15 }));
  ctx.listen(right, 'click', () => ctx.input({ type: 'rotate', delta: 15 }));
  selectors.forEach((b, i) => ctx.listen(b, 'click', () => ctx.input({ type: 'select', index: i })));
  ctx.listen(board, 'keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); ctx.input({ type: 'rotate', delta: -15 }); }
    if (e.key === 'ArrowRight') { e.preventDefault(); ctx.input({ type: 'rotate', delta: 15 }); }
  });
  // tap a mirror to select it; drag around it to turn it (relative, so a tap never changes the angle)
  const point = e => { const b = board.getBoundingClientRect(); return { x: (e.clientX - b.left) / (b.width || 1) * 100, y: (e.clientY - b.top) / (b.height || 1) * 100, px: e.clientX, py: e.clientY }; };
  let drag = null;
  mirrors.forEach((x, i) => {
    ctx.listen(x.hit, 'pointerdown', e => {
      e.preventDefault(); ctx.input({ type: 'select', index: i });
      const p = point(e); drag = { i, a0: Math.atan2(p.y - x.m.y, p.x - x.m.x) * 180 / Math.PI, base: view.angles[i], px: p.px, py: p.py, moved: false };
      e.target.setPointerCapture?.(e.pointerId);
    });
  });
  ctx.listen(board, 'pointermove', e => {
    if (!drag) return;
    const p = point(e), m = level.mirrors[drag.i];
    if (!drag.moved && Math.hypot(p.px - drag.px, p.py - drag.py) < 10) return;
    drag.moved = true;
    const now = Math.atan2(p.y - m.y, p.x - m.x) * 180 / Math.PI;
    ctx.input({ type: 'set', index: drag.i, angle: drag.base + (now - drag.a0) });
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) ctx.listen(board, name, () => { drag = null; });
  return {
    update(v, pause) {
      view = v;
      beam.setAttribute('points', v.beam.path.map(p => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' '));
      beam.setAttribute('class', v.beam.hit ? 'tr-beam lit' : 'tr-beam');
      exitRing.setAttribute('class', v.beam.hit ? 'tr-exit lit' : 'tr-exit');
      mirrors.forEach((x, i) => {
        x.g.setAttribute('class', `tr-mirror-g${i === v.selected ? ' sel' : ''}`);
        x.line.setAttribute('transform', `rotate(${v.angles[i]} ${x.m.x} ${x.m.y})`);
      });
      selectors.forEach((b, i) => b.setAttribute('aria-pressed', String(i === v.selected)));
      bar.value = v.hold;
      info.textContent = pause ? 'หยุดพัก / Paused'
        : clockText(v.beam.hit ? `ค้างแสง / Hold ${v.hold.toFixed(1)}/${HOLD_SECONDS}s` : (level.temple ? 'ส่องแสงถึงโคม / Light the lamp' : 'ส่องแสงไปที่ทางออก ⛩ / Light the exit ⛩'), v.seconds, v.time);
      label.textContent = `กระจก / Mirror ${v.selected + 1}/${v.angles.length} · ${v.angles[v.selected]}°`;
      for (const b of [left, right, ...selectors]) b.disabled = pause;
    },
  };
}

function mountTemple(host,engine,ctx){
  const {source,mirrors,exit,walls} = engine.level;
  const board = el('div',{cls:'temple-board'});
  const svg = (tag,attrs) => el(tag,{svg:true,attrs});
  const overlay = svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true'});
  // A fixed optical plane keeps the bloom round at each reflection.
  const light=svg('svg',{width:100,height:100,viewBox:'0 0 1600 900',preserveAspectRatio:'none'});
  const shafts=svg('g',{}), contacts=svg('g',{});light.append(shafts,contacts);
  let lastPath='';
  function drawLight(path,seconds){
    const key=path.map(p=>p.join(',')).join(' ');
    if(key!==lastPath){
      lastPath=key;shafts.replaceChildren();contacts.replaceChildren();
      const points=path.map(([x,y])=>[16*x,9*y]);
      points.forEach(([x,y],i)=>{
        const size=i===0?112:i===points.length-1?68:100;
        contacts.append(svg('image',{href:'img/minigames/mirror-light-glint.png',
          x:x-size/2,y:y-size/2,width:size,height:size}));
        if(!i)return;
        const [sx,sy]=points[i-1], dx=x-sx, dy=y-sy;
        shafts.append(svg('image',{href:'img/minigames/mirror-light-shaft.png',x:0,y:-19,
          width:Math.hypot(dx,dy),height:38,preserveAspectRatio:'none',
          transform:'translate('+sx+' '+sy+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')'}));
      });
    }
    contacts.setAttribute('opacity',String(.91+.09*Math.cos(seconds*3.2)));
  }
  const masonry=svg('svg',{width:100,height:100,viewBox:'0 0 1600 900',preserveAspectRatio:'none'});
  // Use the optical collision segments as the centerlines of the painted panels.
  for(const {x1,y1,x2,y2} of walls){
    const dx=(x2-x1)*16,dy=(y2-y1)*9;
    const length=Math.hypot(dx,dy),height=29;
    const run=svg('g',{transform:'translate('+x1*16+' '+y1*9+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')'});
    const count=Math.max(1,Math.round(length/155));
    for(let i=0;i<count;i++){
      run.append(svg('image',{href:'img/minigames/mirror-lacquer-wall.webp',
        x:i*length/count,y:-height/2,width:length/count+.35,height,preserveAspectRatio:'none'}));
    }
    masonry.append(run);
  }
  overlay.append(masonry);
  overlay.append(light);
  board.append(overlay);
  function position(node,x,y){node.style.left=x+'%';node.style.top=y+'%';board.append(node);}
  const treasures={
    mirror:{name:'กระจกวิเศษ',src:MAGIC_MIRROR_URL,focusY:50},
    lamp:{name:'ตะเกียงวิเศษ',src:'img/ui/item-magic-lamp-lit.webp',focusY:58},
    luciferEye:{name:'สร้อยคอวิเศษ',src:'img/item-lucifer-eye.webp',focusY:67},
    clock:{name:'นาฬิกาวิเศษ',src:'img/item-magic-clock.webp',focusY:56}
  };
  const goal=el('img',{cls:'temple-goal',draggable:false});
  position(goal,exit.x,exit.y);
  const select=el('select',{attrs:{'aria-label':'ของวิเศษบนแท่น'}});
  for(const [id,item] of Object.entries(treasures))select.append(el('option',{value:id,text:item.name}));
  select.value=Object.hasOwn(treasures,ctx.art?.treasure)?ctx.art.treasure:'mirror';
  function placeTreasure(){
    const item=treasures[select.value];
    goal.src=item.src;goal.alt=item.name;
    goal.style.transform='translate(-50%, -'+item.focusY+'%)';
  }
  placeTreasure();ctx.listen(select,'change',placeTreasure);
  const choice=el('label',{cls:'temple-treasure-choice'},'ของวิเศษบนแท่น ',select);
  position(el('span',{cls:'temple-source'}),source.x,source.y);
  const keeper=el('span',{cls:'temple-keeper',attrs:{'aria-hidden':'true'}});
  let x=9,y=68,lastTime=0,distanceWalked=0,turnTime=0;
  position(keeper,x,y);
  const actor=svg('svg',{viewBox:'0 0 144 176'});
  keeper.append(actor);
  const walkSheet=heroWalkSheet('th');
  // Frame bounds are crown to sole; both sheets share the same on-screen height and foot anchor.
  const poseBox={x:0,y:13,width:144,height:150,preserveAspectRatio:'xMidYMax meet',overflow:'hidden'};
  const walk=svg('svg',poseBox);
  walk.append(svg('image',{href:walkSheet.src,width:1254,height:1254}));
  const working=svg('svg',{...poseBox,viewBox:'0 9 320 370'});
  working.append(svg('image',{href:'img/minigames/yama-mirror-reach.webp',width:1280,height:400}));
  actor.append(walk,working);
  const orders=[];
  const wanted=engine.view().angles.slice();
  function request(index,angle=wanted[index]){
    if(ctx.frozen() || engine.view().done)return;
    wanted[index]=angle;
    if(!orders.includes(index))orders.push(index);
  }
  let resident=null;
  const pieces=mirrors.map((m,index)=>{
    const plate=el('img',{cls:'temple-plate',src:'img/minigames/mirror-plate-v1.webp',alt:''});
    position(plate,m.x,m.y);
    const slider=el('input',{cls:'temple-angle',type:'range',min:0,max:165,step:15,
      attrs:{'aria-label':'มุมกระจกบานที่ '+(index+1)}});
    position(slider,m.x,Math.min(97,m.y+14));
    ctx.listen(plate,'click',()=>{slider.focus();request(index);});
    ctx.listen(slider,'focus',()=>request(index));
    ctx.listen(slider,'pointerdown',()=>request(index));
    ctx.listen(slider,'input',()=>request(index,Number(slider.value)));
    return {plate,slider};
  });
  const status=el('p',{cls:'tr-info'});
  host.replaceChildren(board,choice,status);
  return {update(v,paused){
    select.disabled=paused;
    const dt=paused ? 0 : Math.max(0,v.time-lastTime);
    lastTime=v.time;
    const index=orders[0] ?? resident;
    let walking=false;
    if(index!==null){
      const m=mirrors[index], dx=m.x-2.6-x, dy=m.y-2.8-y;
      const aspect=board.clientHeight/(board.clientWidth || 1);
      const distance=Math.hypot(dx,dy*aspect);
      const stride=Math.min(distance,dt*64);
      if(distance>.001){
        walking=true;
        x+=dx*stride/distance;y+=dy*stride/distance;distanceWalked+=stride;
        const dir=Math.abs(dx)>Math.abs(dy*aspect) ? (dx<0?'left':'right') : (dy<0?'up':'down');
        const f=walkSheet.directions[dir][Math.floor(distanceWalked/2.2)%4];
        walk.setAttribute('viewBox',[f.x,f.y,f.w,f.h].join(' '));
        turnTime=0;
      }else if(orders.length && !paused){
        resident=index;
        turnTime+=dt;
        const delta=wanted[index]-v.angles[index];
        if(!delta)orders.shift();
        else if(turnTime>=.09){
          turnTime=0;
          ctx.input({type:'set',index,angle:v.angles[index]+Math.sign(delta)*MIRROR_STEP});
          v=engine.view();
        }
      }
    }
    keeper.style.left=x+'%';keeper.style.top=y+'%';
    walk.style.display=walking?'':'none';working.style.display=walking?'none':'';
    const gripFrame=resident===null ? 0 : Math.round(v.angles[resident]/165*3);
    working.setAttribute('viewBox',(gripFrame*320)+' 9 320 370');
    drawLight(v.beam.path,v.time);
    pieces.forEach(({plate,slider},i)=>{
      const angle = v.angles[i]*Math.PI/180;
      const displayAngle=Math.atan2(Math.sin(angle)*board.clientHeight,Math.cos(angle)*board.clientWidth);
      plate.style.transform='translate(-50%,-50%) rotate('+displayAngle+'rad)';
      slider.value=String(wanted[i]);slider.setAttribute('aria-valuetext',wanted[i]+'°');slider.disabled=paused;
    });
    status.textContent=paused?'หยุดพัก':clockText((index===null?'':'กระจก '+(index+1)+' · '+v.angles[index]+'° / '+wanted[index]+'° · ')+'สะท้อนผ่าน '+(new Set(v.beam.order).size+Number(v.beam.hit))+'/5 · ค้างแสง '+v.hold.toFixed(1)+'/2 s',v.seconds,v.time);
  }};
}
