import { t as tr } from '../i18n.js';
import {stoneYard,stonePanel} from './stone-yard.js';
import * as mirror from './training/mirror.js';
import * as breath from './training/breath.js';
import {runPanel} from './training/panel-host.js';
import { tx } from '../story-en.js';

const BEAT=1.25, FIRST=1.5, WINDOW=.22, BEATS=10;
export function createExercise(kind){
  if(kind==='lan')return stoneYard();

  let time=0, hits=0, jump=-Infinity, stumble=-Infinity, nextBeat=0, done=false;
  const cleared = new Set();
  const landing = .48, recovery = .48;
  const seconds=FIRST+(BEATS-1)*BEAT+WINDOW+recovery;
  return {
    input(action){
      if(done || action!=='tap' || time-jump<landing || time-stumble<recovery) return;
      jump=time;
      const beat=Math.round((time-FIRST)/BEAT);
      if(beat>=nextBeat && beat<BEATS && !cleared.has(beat) && Math.abs(time-FIRST-beat*BEAT)<=WINDOW){
        cleared.add(beat);
        hits++;
      }
    },
    step(dt){
      if(done || !(dt>0)) return;
      time=Math.min(seconds,time+dt);
      while(nextBeat<BEATS && time>FIRST+nextBeat*BEAT+WINDOW){
        if(!cleared.has(nextBeat)) stumble=FIRST+nextBeat*BEAT+WINDOW;
        nextBeat++;
      }
      done=time>=seconds;
    },
    view:()=>({time,seconds,done,hits,jump,stumble}),
    completed:()=>hits>=7,
    score:()=>Math.round(100*hits/BEATS)
  };
}
// Gold-tipped handles are painted in the cels. These are the cord joints in each cel.
const ROPE_JOINTS = [[[194.0, 150.5], [207.0, 124.0], [205.5, 79.0]], [[66.0, 151.5], [51.0, 129.0], [54.0, 74.0]]];

function drawJumpRope(g, left, right, middleY) {
  const [start, startY] = left, [end, endY] = right;
  const span = end - start;
  const controlY = 2 * middleY - (startY + endY) / 2;
  g.save();
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(start, startY);
  g.quadraticCurveTo((start + end) / 2, controlY, end, endY);
  for (const [width, color] of [[6, '#23141b'], [4.6, '#94663b'], [2.7, '#edbb78']]) {
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
  }
  // Braid grooves wrap around the curve, inheriting its local tangent.
  g.beginPath();
  for (let i = 1; i < 48; i++) {
    const t = i / 48, rest = 1 - t;
    const x = start + span * t;
    const y = rest * rest * startY + 2 * rest * t * controlY + t * t * endY;
    const slope = 2 * (rest * (controlY - startY) + t * (endY - controlY)) / span;
    const unit = 1 / Math.hypot(1, slope);
    const dx = (1.1 + 1.65 * slope) * unit, dy = (1.1 * slope - 1.65) * unit;
    g.moveTo(x - dx, y - dy);
    g.quadraticCurveTo(x + unit, y + slope * unit, x + dx, y + dy);
  }
  g.strokeStyle = '#704225';
  g.lineWidth = 1.15;
  g.stroke();
  g.restore();
}

function exercisePanel(host,engine,ctx){
  const canvas=document.createElement('canvas'), status=document.createElement('p'), button=document.createElement('button');
  const cue=document.createElement('p'); cue.className='mg-cue';   // FB12-MG2: words in the page, not painted on the canvas
  canvas.width=1040;canvas.height=390;canvas.style.cssText='width:100%;max-width:520px;max-height:36vh;object-fit:contain;align-self:center';
  button.type='button';button.className='gold training-action';button.textContent=tx('กระโดด / Jump');
  host.replaceChildren(cue,canvas,status,button);button.focus();
  ctx.listen(button,'click',()=>ctx.input('tap'));
  ctx.listen(host.parentElement,'keydown',e=>{
    if(e.code!=='Space'||e.target.closest('button')&&e.target!==button)return;
    e.preventDefault();if(!e.repeat)ctx.input('tap');
  });
  const g=canvas.getContext('2d');
  const thai = ctx.art?.zone ? ctx.art.zone==='th' : !ctx.art?.hero || /(?:^|\/)hero-yama\.(?:png|webp)(?:[?#]|$)/.test(ctx.art.hero);
  g.scale(2,2);
  const yama = new Image();
  if (thai) yama.src = 'img/minigames/lokan-yama-jump.webp';
  const cast = new Image();
  if (thai) cast.src = 'img/minigames/lokan-rope-cast.webp';
  const leap=new Image();
  if(!thai)leap.src='img/minigames/jump-'+ctx.art.zone+'.webp';
  const sprites = {};
  for (const key of thai ? [] : ['hero','left','right']) {
    const image = new Image();if (ctx.art[key]) image.src = ctx.art[key];sprites[key] = image;
  }
  function actor(key,x,foot,height,frame) {
    if (thai) {
      if (key==='hero') {
        if (yama.naturalWidth) g.drawImage(yama,frame*256,0,256,256,x-height/2,foot-height,height,height);
        return;
      }
      if (!cast.naturalWidth) return;
      const column = {left:0,hero:1,right:2}[key];
      const width = height * 256 / 220;
      g.drawImage(cast,column*256,frame*220,256,220,x-width/2,foot-height,width,height);
      return;
    }
    const image = key==='hero' && frame>0 && leap.naturalWidth ? leap : sprites[key];
    if (!image?.naturalWidth) return;
    const width = height * image.naturalWidth / image.naturalHeight;
    g.drawImage(image,x-width/2,foot-height,width,height);
  }
  return {update(v,paused){
    g.clearRect(0,0,520,195);
    const turns=(v.time-FIRST)/BEAT;
    const angle = turns * 2 * Math.PI;
    const swing = Math.cos(angle);
    const turn = Math.round(1 - swing);
    const jump = Math.min(1,(v.time-v.jump)/.48);
    const recoil = v.time-v.stumble;
    const stumbling = recoil<.48;
    const frame = stumbling ? (recoil<.23 ? 6 : 7)
      : jump<.13 ? 1 : jump<.28 ? 2 : jump<.62 ? 3 : jump<.82 ? 4 : jump<.95 ? 5 : 0;
    const room = host.parentElement.getBoundingClientRect(), box = canvas.getBoundingClientRect();
    const drawScale = Math.min(box.width/520,box.height/195) || 1;
    // Match the visible 300/320 of the Heaven Gate sprite on the same wide room art.
    const coveredRoomHeight = Math.max(room.height, room.width * 917 / 1716);
    const visibleHeight = Math.min(room.height * .13, coveredRoomHeight * .117) * (300 / 320) / drawScale;
    const holderHeight = thai ? visibleHeight * 220 / 188 : visibleHeight;
    const heroHeight = thai ? visibleHeight * 256 / 217 : visibleHeight;
    const canvasTop = box.top + (box.height - 195 * drawScale) / 2;
    const foot = Math.min(185, (room.top + room.height * .636 - canvasTop) / drawScale);
    const holderSpots = [180, 340];
    const airtime = Math.max(0,Math.min(1,(jump-.13)/.69));
    const rise = stumbling ? 0 : holderHeight*.40*Math.sin(Math.PI*airtime);
    const stumbleX = stumbling ? 8*Math.sin(Math.PI*recoil/.48) : 0;
    // FB12-MG1: each one's shadow on the room's floor; the jumper's stays down, small and faint
    const light = ctx.art?.light, scene = light?.box(), left0 = box.left + (box.width - 520 * drawScale) / 2;
    const under = scene && { ox:(scene.ox - left0) / drawScale, oy:(scene.oy - canvasTop) / drawScale, w:scene.w / drawScale, h:scene.h / drawScale };
    for (const [x, lift] of [[holderSpots[0],0],[holderSpots[1],0],[260+stumbleX, rise / (holderHeight*.40)]]) light?.shadow(g, under, x, foot - (thai ? holderHeight*.035 : 0), visibleHeight, lift);   // the cels keep a few empty rows under the soles
    actor('left',holderSpots[0],foot,holderHeight,turn);
    actor('right',holderSpots[1],foot,holderHeight,turn);
    const scale = holderHeight / 220;
    const [left, right] = ROPE_JOINTS.map((poses, i) => {
      const [x,y] = poses[turn];
      const grip=[holderSpots[i]+(x-128)*scale, foot-holderHeight+y*scale];
      if(!thai){
        const side=i?-1:1,h=holderHeight;
        grip[0]=holderSpots[i]+side*h*(.31+.075*Math.sin(angle));
        grip[1]=foot-h*(.50-.18*swing);
        g.save();g.lineCap='round';
        for(const [width,color] of [[.105,'#321b30'],[.077,i?'#ae6eb5':'#477698']]){
          g.beginPath();g.moveTo(holderSpots[i]+side*h*.125,foot-h*.46);
          g.lineTo(...grip);g.lineWidth=h*width;g.strokeStyle=color;g.stroke();
        }
        g.beginPath();g.arc(...grip,.043*h,0,Math.PI*2);g.fillStyle='#ffd8a0';g.fill();g.restore();
      }
      return grip;
    });
    const caught = stumbling && recoil<.19;
    const rope = () => drawJumpRope(g,left,right,caught ? foot-5 : foot-1-(1-swing)*holderHeight*.78);
    if(!caught && Math.sin(angle)<0) rope();
    actor('hero',260+stumbleX,foot-rise,heroHeight,frame);
    if(caught || Math.sin(angle)>=0) rope();
      const near=Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))<=WINDOW*2*Math.PI/BEAT && v.time>=FIRST-WINDOW;
      const words=tx(stumbling?'เชือกเกี่ยวเท้า! / TRIPPED':near?'กระโดด! / JUMP!':'เตรียม / READY'), mood=stumbling?'tripped':near?'jump':'ready';
      if(cue.textContent!==words){cue.textContent=words;cue.dataset.cue=mood;}
      status.textContent=tr('play.sync', {n:Math.min(v.hits,7)});   // FB12B-X2: 7 passes; beats landed after that do not count past the target
    status.textContent+=' · '+Math.ceil(v.seconds-v.time)+' s';button.disabled=paused;
  }};
}
export const drills={
 krajok:{name:'หมุนกระจก / Temple mirrors',tip:'เลื่อนองศาให้แสงสะท้อนผ่านกระจกทุกบานไปตกบนของวิเศษ ค้าง 2 วินาที / Reflect the beam through every mirror onto the treasure for 2 s.',seconds:45,create:seed=>mirror.create(seed,true),ui:mirror.mount},
 sawan:{name:'กำหนดลมหายใจ',tip:'กดพุทโธค้างขณะหายใจเข้า แล้วปล่อยเมื่อวงสีขาวทับวงสีทอง ให้ได้ 5 รอบ',seconds:32,create:breath.meditation,ui:breath.mountMeditation},
 lan:{name:'ฝึกพละกำลัง',tip:'หยิบหิน กดก้าวครั้งละหนึ่งก้าว แล้ววางที่พื้นลานฝั่งซ้ายให้ครบ 3 ก้อนใน 30 วินาที',seconds:30,create:stoneYard,ui:stonePanel},
 lokan:{name:'ฝึกความสามัคคี / Team rope jump',tip:'กดกระโดดหรือ Space ตอนเชือกถึงเท้า พร้อมกัน 7 จาก 10 จังหวะ / Jump together when the rope reaches your feet, 7 of 10 beats.',seconds:14,create:()=>createExercise('lokan'),ui:exercisePanel}
};
export function playDrill(host,key,alive,onResult,onAbandon,art={},paused=()=>false){
 const def=drills[key],seed=Math.floor(Math.random()*1000000);
 const panel={...def,ui:(host,engine,ctx)=>def.ui(host,engine,{...ctx,art})};
 return runPanel(host,panel,def.create(seed),{session:{id:seed},paused,alive,onResult,onAbandon});
}
