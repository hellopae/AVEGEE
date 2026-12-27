import { trainee, handle, drawTrainee } from './training-actors.js';
import { t as tr } from '../i18n.js';
import {stoneYard,stonePanel} from './stone-yard.js';
import * as mirror from './training/mirror.js';
import * as breath from './training/breath.js';
import {runPanel} from './training/panel-host.js';
import { tx } from '../story-en.js';

const RECOVERY=.48, LANDING=.48;
const BEAT=1.25, FIRST=1.5, WINDOW=.22, BEATS=10;
export function createExercise(kind){
  if(kind==='lan')return stoneYard();

  let time=0, hits=0, jump=-Infinity, stumble=-Infinity, nextBeat=0, done=false;
  const cleared = new Set();
  const seconds=FIRST+(BEATS-1)*BEAT+WINDOW+RECOVERY;
  return {
    input(action){
      if(done || action!=='tap' || time-jump<LANDING || time-stumble<RECOVERY) return;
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
  g.scale(2,2);
  const cast=['kan','nira','yama'].map(k=>trainee(ctx.art?.zone,k));
  return {update(v,paused){
    g.clearRect(0,0,520,195);
    const beatTime=v.time-FIRST;
    const beat=Math.round(beatTime/BEAT);
    const phase=beatTime-beat*BEAT;
    // Hands keep turning during the timing window. Keep slack in the rope
    // until the jumper clears it or the missed beat catches a foot.
    const angle=beatTime*2*Math.PI/BEAT;
    const tap=v.jump-(FIRST+Math.floor(beatTime/BEAT)*BEAT);
    const release=Math.abs(tap)<=WINDOW+1e-9?Math.max(0,tap+.08):WINDOW+.20;
    const elapsed=beatTime-Math.floor(beatTime/BEAT)*BEAT;
    const u=Math.max(0,Math.min(1,(elapsed-release)/.37));
    const slack=beatTime<0?1:u*u*(3-2*u);
    const miss=Math.min(1,(v.time-v.stumble)/RECOVERY),stumbling=miss<1;
    const jump=stumbling?1:Math.min(1,(v.time-v.jump)/LANDING);
    const t=Math.max(0,Math.min(1,(jump-.12)/.7)),air=4*t*(1-t);
    const bend=jump<.12?14*Math.sin(Math.PI*jump/.12):jump>.82?13*Math.sin(Math.PI*(jump-.82)/.18):0;
    const box=canvas.getBoundingClientRect(),scale=Math.min(box.width/520,box.height/195)||1;
    const light=ctx.art?.light,scene=light?.box();
    const under=scene&&{ox:260+(scene.ox-box.left-box.width/2)/scale,oy:97.5+(scene.oy-box.top-box.height/2)/scale,w:scene.w/scale,h:scene.h/scale};
    const foot=174,height=112,rise=air*46;
    for(const x of [118,402,260])light?.shadow(g,under,x,foot,height,x===260?air:0);
    const [dx,dy]=handle(angle).map(n=>n*height/160);
    drawTrainee(g,cast[0],118,foot,height,{flip:true,angle});
    drawTrainee(g,cast[1],402,foot,height,{angle});
    const mid=foot-1-(1-Math.cos(angle))*height*.71*slack-6*Math.sin(Math.PI*miss);
    const rope=()=>drawJumpRope(g,[118-dx+6,foot+dy],[402+dx-6,foot+dy],mid);
    const behind=Math.sin(angle)<0 && slack===1;
    if(behind)rope();
    drawTrainee(g,cast[2],260,foot-rise,height,{air,bend,miss});
    if(!behind)rope();
      const near=Math.abs(phase)<=WINDOW && v.time>=FIRST-WINDOW;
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
