import { t } from './i18n.js';
import { createMirrorBeamFx } from './mirror-beam-fx.js';
import { LATE_ART, isDrawn } from './late-art.js';
// Optical reflection in image coordinates: the mirror angle is its surface line.
export const MIRROR_LAYOUT = { source:[.85,.61], pivot:[.735,.52], target:[.50,.27] };
export const MIRROR_HOLD_MS = 1800;
const rad = deg => deg * Math.PI / 180;
export function mirrorBeam(angle, aspect = 16/9, layout = MIRROR_LAYOUT) {
  const [sx,sy] = layout.source, [px,py] = layout.pivot, [tx,ty] = layout.target;
  const incoming = Math.atan2(py-sy,(px-sx)*aspect);
  const outgoing = 2*rad(angle)-incoming;
  const dx = Math.cos(outgoing), dy = Math.sin(outgoing);
  const vx = (tx-px)*aspect, vy = ty-py;
  const along = vx*dx+vy*dy, distance = Math.abs(vx*dy-vy*dx);
  const hit = along > 0 && distance < .025;
  let length = Infinity;
  if(dx > 1e-8) length=Math.min(length,(1-px)*aspect/dx);
  if(dx < -1e-8) length=Math.min(length,-px*aspect/dx);
  if(dy > 1e-8) length=Math.min(length,(1-py)/dy);
  if(dy < -1e-8) length=Math.min(length,-py/dy);
  // Snap a successful aim to the glass centre, including rounded slider angles.
  return {hit, end:hit ? [tx,ty] : [px+dx*length/aspect,py+dy*length], incoming, outgoing};
}
export function mirrorSolution(aspect = 16/9, layout = MIRROR_LAYOUT) {
  const [sx,sy]=layout.source,[px,py]=layout.pivot,[tx,ty]=layout.target;
  return ((Math.atan2(py-sy,(px-sx)*aspect)+Math.atan2(ty-py,(tx-px)*aspect))*90/Math.PI+360)%180;
}
// These centres follow the newly painted optical apparatus. The room preview
// keeps its existing anchors; the illustrated board has its own measured layout.
export const MIRROR_ART_LAYOUT = { source:[.89,.553], pivot:[.71,.477], target:[.532,.189] };
export function mirrorChargeAngle(angle, aspect) {
  const delta=((angle-mirrorSolution(aspect,MIRROR_ART_LAYOUT)+270)%180)-90;
  const length = (layout,a) => Math.hypot((layout.target[0]-layout.pivot[0])*a,layout.target[1]-layout.pivot[1]);
  const distanceRatio=length(MIRROR_ART_LAYOUT,aspect)/length(MIRROR_LAYOUT,16/9);
  const mapped=Math.asin(Math.max(-1,Math.min(1,Math.sin(2*rad(delta))*distanceRatio)))*90/Math.PI;
  return ((mirrorSolution()+mapped)%180+180)%180;
}
// The lens centre is the source of the focused ray. Its foot alone blocks walking.
export const MIRROR_ROOM_LAYOUT = { door:[.842,.205], source:[.795,.398], pivot:[.735,.56], target:[.50,.219] };
export const MIRROR_FOCUS_Y = .55; // glass centre inside the transparent 512px artwork
export const LENS_FOOT = [MIRROR_ROOM_LAYOUT.source[0],.56];
export const LENS_HOLE = Array.from({length:24},(_,i)=>{
  const a=i*Math.PI/12;
  return [LENS_FOOT[0]+.019*Math.cos(a),LENS_FOOT[1]+.014*Math.sin(a)];
});

// FB11 KJ2: each zone's mirror tower has its own painted lens; a zone whose lens is not drawn yet keeps the line drawing.
const LENS_ART = Object.freeze({ th:'img/rooms-wide/th-krajok-lens-v1.webp', asia:LATE_ART.lensAsia, west:LATE_ART.lensWest, cyberhell:LATE_ART.lensCyberhell });
const lenses = new Map();
export function towerLensImage(zone) {
  const src = LENS_ART[zone];
  if (!src || (zone !== 'th' && !isDrawn(src))) return null;
  if (!lenses.has(zone)) { const image = new Image(); image.src = src; lenses.set(zone, image); }
  return lenses.get(zone);
}

// Shared by the depth-sorted room and the stationary mini-game backdrop.
// Scale uniformly in lens radii so the rim stays round even on a narrower board.
export function drawTowerLens(ctx, door, centre, footY, radius, lit, art) {
  ctx.save();
  ctx.translate(...centre);
  ctx.scale(radius,radius);
  const h=(footY-centre[1])/radius;
  const oval=(x,y,rx,ry,fill)=>{
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);ctx.fillStyle=fill;ctx.fill();
  };
  if(lit){
    ctx.save();
    const dx=(door[0]-centre[0])/radius,dy=(door[1]-centre[1])/radius;
    const length=Math.hypot(dx,dy);
    ctx.rotate(Math.atan2(dy,dx)+Math.PI/2);
    const wash=ctx.createLinearGradient(0,-length,0,0);
    wash.addColorStop(0,'#fff8c500');wash.addColorStop(.22,'#fff4b2a0');wash.addColorStop(1,'#ffcf5780');
    ctx.fillStyle=wash;
    ctx.globalAlpha=.105;
    for(let i=0;i<12;i++){
      const w=.76+i*.064;
      ctx.beginPath();ctx.moveTo(-w,-length);ctx.lineTo(w,-length);
      ctx.lineTo(w*.56,0);ctx.lineTo(-w*.56,0);ctx.fill();
    }
    ctx.restore();
  }
  oval(0,h+.06,1,.28,'#200c0a88');
  if (art?.naturalWidth) {
    // 120 px per radius. Lens (144,156), foot (144,636). Overlap on the
    // straight shaft so fractional scales leave no gap on the shorter drill board.
    ctx.imageSmoothingEnabled = true;
    const postY = Math.min(1.5, h - 1);
    ctx.drawImage(art, 0,336,288,336, -1.2,postY,2.4,(h-postY)*336/300);
    ctx.drawImage(art, 0,0,288,348, -1.2,-1.3,2.4,2.9);
    if (lit) {
      const focus = ctx.createRadialGradient(0,0,0,0,0,.78);
      focus.addColorStop(0,'#fffde9');
      focus.addColorStop(1,'#fff3ac00');
      oval(0,0,.78,.78,focus);
    }
    ctx.restore();
    return;
  }
  const gold=ctx.createLinearGradient(-1,0,1,0);
  ['#7e3914','#ffce56','#ad5415','#fff4a3','#bc6417','#ffdb68','#71300f'].forEach((c,i)=>gold.addColorStop(i/6,c));
  ctx.fillStyle='#612309';ctx.fillRect(-.16,.9,.32,h-.9);
  ctx.fillStyle=gold;ctx.fillRect(-.11,.9,.22,h-.9);
  for(const y of [1.27,h-.58]){
    oval(0,y,.21,.15,'#702c0d');oval(0,y-.04,.21,.12,gold);
  }
  oval(0,h,.83,.23,'#632609');oval(0,h-.07,.82,.21,gold);
  oval(0,h-.22,.56,.17,gold);oval(0,h-.38,.31,.15,gold);
  oval(0,1,.32,.24,gold);
  ctx.beginPath();ctx.arc(0,0,.975,0,2*Math.PI);
  ctx.strokeStyle='#662809';ctx.lineWidth=.23;ctx.stroke();
  ctx.strokeStyle=gold;ctx.lineWidth=.15;ctx.stroke();
  const glass=ctx.createRadialGradient(-.1,-.1,0,0,0,.9);
  glass.addColorStop(0,lit?'#fffde9':'#dffaff99');
  glass.addColorStop(.55,'#84cced66');glass.addColorStop(.88,'#75c1e7b0');glass.addColorStop(1,'#fff7c9');
  oval(0,0,.88,.88,glass);
  ctx.strokeStyle='#ffffef';ctx.lineWidth=.07;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(0,0,.72,3.5,4.42);ctx.stroke();
  for(const x of [-1,1]){
    oval(x,0,.15,.2,'#76320f');oval(x,0,.12,.16,gold);
    oval(x,0,.055,.075,'#a83812');
  }
  oval(0,-1.06,.14,.19,gold);
  oval(0,-1.06,.062,.09,'#a83812');
  ctx.restore();
}
export const MIRROR_FOOT = [.735,.615];
// I1-A: เส้นพื้นของฐานกระจก = ก้นรีของพื้นที่กันเดิน (รัศมี y .032) — ยมบาทที่เท้าอยู่ต่ำกว่านี้ยืน "หน้า" แท่น วาดทับฐาน; สูงกว่านี้ยืน "หลัง" แท่น ถูกฐานบัง
export const MIRROR_SORT_Y = MIRROR_FOOT[1] + .032;
/** คีย์เรียงลึกของยมบาท (ตามแกน y ของเท้า) เมื่อมีแท่นกระจกในห้อง — ครึ่งหน้าของแท่น (เท้าต่ำกว่าจุดวางแท่นภายในความกว้างฐาน) ถือว่าอยู่หน้าแท่นเสมอ
 *  ไม่ให้มีช่วงเฉียงขอบวงรีที่ยมบาทอยู่หน้าฐานแต่ถูกวาดไว้ข้างหลัง */
export const mirrorHeroSortY = (x,y) => y > MIRROR_FOOT[1] && Math.abs(x-MIRROR_FOOT[0]) < .0375 + .01 ? Math.max(y, MIRROR_SORT_Y + 1e-4) : y;
// Only the footprint is solid; the actor can walk behind the raised mirror.
export const mirrorObstacle = (x,y) => ((x-MIRROR_FOOT[0])/.0375)**2 + ((y-MIRROR_FOOT[1])/.032)**2 < 1;
export function mirrorClearPosition(x,y) {
  if(!mirrorObstacle(x,y))return [x,y];
  const dx=(x-MIRROR_FOOT[0])/.0375, dy=(y-MIRROR_FOOT[1])/.032;
  const angle = dx || dy ? Math.atan2(dy,dx) : Math.PI/2;
  return [MIRROR_FOOT[0]+Math.cos(angle)*.038, MIRROR_FOOT[1]+Math.sin(angle)*.0325];
}
export const nearMirror = ([x,y]) => Math.hypot(x-MIRROR_FOOT[0],(y-MIRROR_FOOT[1])*.7) <= .105;
export function mountMirrorCharge(roomEl, { anchor, canPlace, canCharge, canAdjust = () => true, onCharge, onState = () => {}, alive, paused = () => false }) {
  const layer=document.createElement('div');layer.className='mirror-room-layer';roomEl.append(layer);
  layer.innerHTML=`<canvas class="mirror-light" data-ray data-ray-glow aria-hidden="true"></canvas><img class="mirror-charge-treasure" alt="" hidden><img class="mirror-charge-base" src="img/mirror-charge-base.webp" alt=""><img class="mirror-charge-pane" src="img/mirror-charge-pane.webp" alt="${t('mirror.reflector')}" draggable="false">`;
  const panel=document.createElement('section');panel.className='mirror-room-controls';panel.setAttribute('aria-label',t('room.krajok.adjust'));roomEl.append(panel);
  panel.innerHTML=`<div class="mirror-puzzle-footer"><label>${t('mirror.angle')} <output>0°</output><input aria-label="${t('room.krajok.adjust')}" type="range" min="0" max="179" step="1" value="0"></label><div class="mirror-charge-stepper"><button type="button" data-turn="-1">↶ −1°</button><button type="button" data-turn="1">↷ +1°</button><button type="button" data-remove>${t('mirror.remove')}</button><button type="button" data-mirror-close>${t('room.close')}</button></div><progress max="1800" value="0" aria-label="${t('mirror.progress')}"></progress><small class="mirror-status" role="status"></small></div>`;
  const ray=layer.querySelector('[data-ray]'),glow=layer.querySelector('[data-ray-glow]');
  const light=createMirrorBeamFx(layer.querySelector('.mirror-light'));
  const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  let lightClock=0;
  const base=layer.querySelector('.mirror-charge-base'),pane=layer.querySelector('.mirror-charge-pane'),range=panel.querySelector('input'),output=panel.querySelector('output'),progress=panel.querySelector('progress'),status=panel.querySelector('.mirror-status');
  const treasure=layer.querySelector('.mirror-charge-treasure');
  let item=null,placed=false,angle=0,held=0,charged=false,frame=0,last=performance.now(),stopped=false,drag=null;
  const turn=v=>{if(paused() || charged || !canAdjust())return;angle=((Number(v)%180)+180)%180;range.value=angle;output.value=`${angle}°`;held=0;};
  range.oninput=()=>turn(range.value);
  panel.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>turn(angle+Number(b.dataset.turn)));
  const close=()=>{drag=null;panel.hidden=true;onState();};
  panel.querySelector('[data-mirror-close]').onclick=close;   // I1-A: เดิมใช้ data-close ซึ่งตัวจับกลางใน ui.js ปิดทั้งห้องไปด้วย — ปิดแผงต้องปิดแค่แผง
  const remove=()=>{if(!placed||stopped)return;item=null;placed=false;charged=false;held=0;treasure.hidden=true;layer.hidden=true;close();};
  panel.querySelector('[data-remove]').onclick=remove;
  const pointerAngle=e=>{const rect=pane.getBoundingClientRect();return Math.atan2(e.clientY-rect.top-rect.height/2,e.clientX-rect.left-rect.width/2)*180/Math.PI;};
  pane.onpointerdown=e=>{if(!placed || !canAdjust() || paused() || charged)return;e.preventDefault();drag={id:e.pointerId,start:pointerAngle(e),angle};pane.setPointerCapture(e.pointerId);panel.hidden=false;onState();};
  pane.onpointermove=e=>{if(drag?.id===e.pointerId)turn(drag.angle+pointerAngle(e)-drag.start);};
  pane.onpointerup=pane.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null;};
  const point=(el,p)=>{el.style.left=`${p[0]}%`;el.style.top=`${p[1]}%`;};
  const xy=p=>p.join(',');
  const draw=now=>{
    if(stopped || !alive()){destroy();return;}
    const dt=Math.min(100,Math.max(0,now-last));last=now;
    if(placed){
      const layout=MIRROR_ROOM_LAYOUT,sp=anchor(...layout.source),pp=anchor(...layout.pivot),tp=anchor(...layout.target);
      // Recover the image aspect from its projected axes, including cover/contain.
      const origin=anchor(0,0),xaxis=anchor(1,0),yaxis=anchor(0,1);
      const aspect=(xaxis[0]-origin[0])*roomEl.clientWidth/Math.max(1,(yaxis[1]-origin[1])*roomEl.clientHeight);
      const beam=mirrorBeam(angle,aspect,layout),end=anchor(...beam.end);
      if(!charged && !paused() && beam.hit && canCharge(item))held+=dt;else if(!charged && !paused())held=0;
      if(held>=MIRROR_HOLD_MS && !charged){
        // Existing reward validation remains calibrated in its original coordinates.
        const delta=((angle-mirrorSolution(aspect,layout)+270)%180)-90;
        const distance=Math.hypot((layout.target[0]-layout.pivot[0])*aspect,layout.target[1]-layout.pivot[1]);
        const oldDistance=Math.hypot((MIRROR_LAYOUT.target[0]-MIRROR_LAYOUT.pivot[0])*16/9,MIRROR_LAYOUT.target[1]-MIRROR_LAYOUT.pivot[1]);
        const mapped=Math.asin(Math.max(-1,Math.min(1,Math.sin(2*rad(delta))*distance/oldDistance)))*90/Math.PI;
        charged=!!onCharge((mirrorSolution()+mapped+180)%180,16/9,item);held=charged?MIRROR_HOLD_MS:0;
      }
      point(base,anchor(...MIRROR_FOOT));point(pane,pp);
      if (item) point(treasure,tp);
      const width=Math.abs(xaxis[0]-origin[0])*.075; base.style.width=pane.style.width=`${width}%`;
      pane.style.transform=`translate(-50%,-50%) rotate(${angle}deg)`;
      const path=`M${xy(sp)} L${xy(pp)} L${xy(end)}`;ray.setAttribute('d',path);glow.setAttribute('d',path);   // beam geometry in room percent
      layer.classList.toggle('mirror-hit',beam.hit);
      // R10b: the light itself. Picture only - the aim, hit test and hold time above are untouched.
      if(!paused())lightClock+=dt;
      const drop=MIRROR_FOOT[1]-layout.pivot[1];   // the pivot's height over the floor, for the spill under the beam
      light.draw({width:roomEl.clientWidth,height:roomEl.clientHeight,points:[sp,pp,end],target:tp,
        floor:[anchor(...LENS_FOOT),anchor(...MIRROR_FOOT),anchor(beam.end[0],beam.end[1]+drop)],
        hit:beam.hit,time:lightClock,reduced:!!still?.matches});
      progress.value=held;range.disabled=charged || paused() || !canAdjust();
      panel.querySelectorAll('[data-turn]').forEach(b=>b.disabled=range.disabled);
      status.textContent=charged?t('mirror.success'):paused()?t('mirror.paused'):!canAdjust()?t('h4.mirrorNear'):!canCharge(item)?t('mirror.wait'):beam.hit?t('mirror.hold'):t('mirror.aim');
    }
    frame=requestAnimationFrame(draw);
  };
  const destroy=()=>{if(stopped)return;stopped=true;cancelAnimationFrame(frame);layer.remove();panel.remove();onState();};
  layer.hidden=true;panel.hidden=true;frame=requestAnimationFrame(draw);
  return {placedItem:()=>item?.id,angle:()=>angle,panelOpen:()=>placed && !panel.hidden,place(selected = null){
    if(stopped || !canPlace(selected))return false;
    item=selected; placed=true; held=0; charged=false; last=performance.now(); layer.hidden=false;
    treasure.hidden=!item || item.id==='mirror';
    if (item) { treasure.src=item.src; treasure.alt=item.name; }
    onState(); return true;
  },adjust(){if(stopped || !placed || !canAdjust())return false;panel.hidden=false;charged=false;held=0;last=performance.now();onState();return true;},remove,placed:()=>placed,playing:()=>false,destroy};
}
