import * as mirror from './training/mirror.js';
import * as breath from './training/breath.js';
import {t} from '../i18n.js';
import {runPanel} from './training/panel-host.js';

const BEAT=1.25, FIRST=1.5, WINDOW=.22, BEATS=10;
export function createExercise(kind){
  const lift=kind==='lan';
  let phase='pick';
  let time=0,height=0,lifts=0,hits=0,lastTap=-1,lastBeat=-1,jump=-1,done=false;
  const seconds=lift?22:FIRST+(BEATS-1)*BEAT+WINDOW;
  const completed=()=>lift?lifts===3:hits>=7;
  return {
    input(action){
      if(done||action!=='tap'||time-lastTap<.09)return;
      lastTap=time;
      if(lift){
        if(phase==='pick'){phase='lift';return;}
        if(phase==='place'){lifts++;height=0;phase='pick';done=completed();return;}
        height=Math.min(1,height+.14);
        if(height>=1)phase='place';
      }else{
        if(time-jump<.48)return;
        jump=time;
        const beat=Math.round((time-FIRST)/BEAT);
        if(beat>=0&&beat<BEATS&&beat!==lastBeat&&Math.abs(time-FIRST-beat*BEAT)<=WINDOW){hits++;lastBeat=beat;}
      }
    },
    step(dt){
      if(done||!(dt>0))return;
      time=Math.min(seconds,time+dt);
      if(lift&&phase==='lift')height=Math.max(0,height-dt*.15);
      done||=time>=seconds;
    },
    view:()=>({time,seconds,done,height,lifts,hits,jump,lift,phase}),
    completed,score:()=>Math.round(100*(lift?lifts/3:hits/BEATS))
  };
}
function exercisePanel(host,engine,ctx){
  const canvas=document.createElement('canvas'), status=document.createElement('p'), button=document.createElement('button');
  canvas.width=520;canvas.height=195;canvas.style.cssText='width:100%;max-width:520px;max-height:36vh;object-fit:contain;align-self:center';
  button.type='button';button.className='gold training-action';button.textContent=engine.view().lift?'ยกหิน / Lift':'กระโดด / Jump';
  host.replaceChildren(canvas,status,button);button.focus();
  ctx.listen(button,'click',()=>ctx.input('tap'));
  ctx.listen(host.parentElement,'keydown',e=>{
    if(e.code!=='Space'||e.target.closest('button')&&e.target!==button)return;
    e.preventDefault();if(!e.repeat)ctx.input('tap');
  });
  const g=canvas.getContext('2d'), sprites={};
  for(const [key,src] of Object.entries({...ctx.art,rock:'img/map-zone1/prop-rock-v1.webp'})){
    const image=new Image();image.src=src;sprites[key]=image;
  }
  function actor(key,x,foot,height){
    const image=sprites[key];
    if(!image?.naturalWidth)return;
    const width=height*image.naturalWidth/image.naturalHeight;
    g.drawImage(image,x-width/2,foot-height,width,height);
  }
  return {update(v,paused){
    g.clearRect(0,0,520,195);g.textAlign='center';
    if(v.lift){
      const x=v.phase==='place'?250:345;
      actor('hero',x,169,83);
      actor('rock',x+(v.phase==='pick'?52:0),v.phase==='pick'?173:113-v.height*35,44);
      for(let i=0;i<v.lifts;i++)actor('rock',135+44*i,160,40);
      g.fillStyle='#271822';g.fillRect(55,177,410,9);g.fillStyle='#edbe65';g.fillRect(55,177,410*v.height,9);
      button.textContent=v.phase==='pick'?'หยิบ / Pick up':v.phase==='place'?'วาง / Place':'กดเพื่อยก / Lift';
      status.textContent='ยกก้อนหิน / Lifts '+v.lifts+'/3';
    }else{
      const angle=(v.time-FIRST)*2*Math.PI/BEAT;
      const rise=v.jump<0?0:42*Math.sin(Math.PI*Math.min(1,(v.time-v.jump)/.46));
      actor('left',135,168,80);actor('right',385,168,80);
      const rope=()=>{g.strokeStyle='#ffe19a';g.lineWidth=4;g.beginPath();g.moveTo(148,130);
        g.quadraticCurveTo(260,91+122*Math.cos(angle),372,130);g.stroke();};
      if(Math.sin(angle)<0)rope();actor('hero',260,167-rise,80);if(Math.sin(angle)>=0)rope();
      const near=Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))<=WINDOW*2*Math.PI/BEAT && v.time>=FIRST-WINDOW;
      g.fillStyle=near?'#ffde79':'#d2c4cd';g.font='bold 20px sans-serif';g.strokeStyle='#261521';g.lineWidth=4;const cue=near?'กระโดด! / JUMP!':'เตรียม / READY';g.strokeText(cue,260,28);g.fillText(cue,260,28);
      status.textContent='โดดพร้อมกัน / In sync '+v.hits+'/7';
    }
    status.textContent+=' · '+Math.ceil(v.seconds-v.time)+' s';button.disabled=paused;
  }};
}
export const drills={
 krajok:{name:'จุดโคมวิหาร / Temple mirrors',tip:'หมุนกระจกทุกบานให้แสงต่อถึงโคม ค้าง 2 วินาที / Reflect the beam through every mirror into the lamp for 2 s.',seconds:45,create:seed=>mirror.create(seed,true),ui:mirror.mount},
 sawan:{get name(){return t('room.sawan.train');},tip:'กดค้างตอนหายใจเข้า ปล่อยตรงจังหวะหายใจออก ให้ได้ 6 จาก 8 รอบ / Hold on inhale and release on exhale, 6 of 8 rounds.',seconds:32,create:breath.create,ui:breath.mount},
 lan:{name:'ฝึกพละกำลัง / Stone lifts',tip:'หยิบหิน กดซ้ำเพื่อยก แล้ววางบนแท่น 3 ก้อนใน 22 วินาที / Tap rapidly to raise the stone three times in 22 s.',seconds:22,create:()=>createExercise('lan'),ui:exercisePanel},
 lokan:{name:'ฝึกความสามัคคี / Team rope jump',tip:'กดกระโดดหรือ Space ตอนเชือกถึงเท้า พร้อมกัน 7 จาก 10 จังหวะ / Jump together when the rope reaches your feet, 7 of 10 beats.',seconds:14,create:()=>createExercise('lokan'),ui:exercisePanel}
};
export function playDrill(host,key,alive,onResult,onAbandon,art={},paused=()=>false){
 const def=drills[key],seed=Math.floor(Math.random()*1000000);
 const panel={...def,ui:(host,engine,ctx)=>def.ui(host,engine,{...ctx,art})};
 return runPanel(host,panel,def.create(seed),{session:{id:seed},paused,alive,onResult,onAbandon});
}
