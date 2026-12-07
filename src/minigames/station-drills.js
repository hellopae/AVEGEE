import * as mirror from './training/mirror.js';
import * as breath from './training/breath.js';
import {runPanel} from './training/panel-host.js';

const BEAT=1.25, FIRST=1.5, WINDOW=.22, BEATS=10;
export function createExercise(kind){
  const lift=kind==='lan';
  let time=0,height=0,lifts=0,hits=0,lastTap=-1,lastBeat=-1,jump=-1,done=false;
  const seconds=lift?22:FIRST+(BEATS-1)*BEAT+WINDOW;
  const completed=()=>lift?lifts===3:hits>=7;
  return {
    input(action){
      if(done||action!=='tap'||time-lastTap<.09)return;
      lastTap=time;
      if(lift){
        height=Math.min(1,height+.14);
        if(height>=1){lifts++;height=0;done=completed();}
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
      if(lift)height=Math.max(0,height-dt*.15);
      done||=time>=seconds;
    },
    view:()=>({time,seconds,done,height,lifts,hits,jump,lift}),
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
  const g=canvas.getContext('2d');
  return {update(v,paused){
    g.clearRect(0,0,520,195);g.fillStyle='#211d2a';g.fillRect(0,0,520,195);
    g.fillStyle='#ad823d';g.fillRect(28,164,464,3);g.textAlign='center';g.font='48px sans-serif';
    if(v.lift){
      const y=148-85*v.height;g.fillText('🪨',260,y);
      g.fillStyle='#554a49';g.fillRect(55,177,410,7);g.fillStyle='#f0bd59';g.fillRect(55,177,410*v.height,7);
      status.textContent='ยกก้อนหิน / Lifts '+v.lifts+'/3';
    }else{
      const angle=(v.time-FIRST)*2*Math.PI/BEAT;
      const rise=v.jump<0?0:40*Math.sin(Math.PI*Math.min(1,(v.time-v.jump)/.46));
      g.fillStyle='#ffdbad';g.font='39px sans-serif';
      for(const [i,x] of [213,260,307].entries()){
        const foot=162-rise;
        g.lineCap='round';g.lineWidth=4;g.strokeStyle='#f8d7aa';g.fillStyle='#e6af87';
        g.beginPath();g.arc(x,foot-33,6,0,2*Math.PI);g.fill();
        g.beginPath();g.moveTo(x-10,foot-17-rise*.12);g.lineTo(x,foot-24);g.lineTo(x+10,foot-17-rise*.12);
        g.moveTo(x-6,foot);g.lineTo(x,foot-13);g.lineTo(x+7,foot-rise*.1);g.stroke();
        g.strokeStyle=['#ca5853','#69a89c','#a18bc9'][i];g.lineWidth=9;
        g.beginPath();g.moveTo(x,foot-23);g.lineTo(x,foot-14);g.stroke();
      }
      g.strokeStyle='#e6b66b';g.lineWidth=5;g.beginPath();g.moveTo(114,93);g.quadraticCurveTo(260,93+142*Math.cos(angle),406,93);g.stroke();
      const near=Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))<=WINDOW*2*Math.PI/BEAT && v.time>=FIRST-WINDOW;
      g.fillStyle=near?'#ffde79':'#d2c4cd';g.font='bold 20px sans-serif';g.fillText(near?'กระโดด! / JUMP!':'เตรียม / READY',260,28);
      status.textContent='โดดพร้อมกัน / In sync '+v.hits+'/7';
    }
    status.textContent+=' · '+Math.ceil(v.seconds-v.time)+' s';button.disabled=paused;
  }};
}
export const drills={
 krajok:{name:'จุดโคมวิหาร / Temple mirrors',tip:'หมุนกระจกทุกบานให้แสงต่อถึงโคม ค้าง 2 วินาที / Reflect the beam through every mirror into the lamp for 2 s.',seconds:45,create:seed=>mirror.create(seed,true),ui:mirror.mount},
 sawan:{name:'สมาธิลมหายใจ / Breath meditation',tip:'กดค้างตอนหายใจเข้า ปล่อยตรงจังหวะหายใจออก ให้ได้ 6 จาก 8 รอบ / Hold on inhale and release on exhale, 6 of 8 rounds.',seconds:32,create:breath.create,ui:breath.mount},
 lan:{name:'ยกศิลาฝึกกำลัง / Stone lifts',tip:'กดปุ่มยกหรือ Space ซ้ำให้หินขึ้นสุด 3 ครั้งใน 22 วินาที / Tap rapidly to raise the stone three times in 22 s.',seconds:22,create:()=>createExercise('lan'),ui:exercisePanel},
 lokan:{name:'กระโดดเชือกประสานใจ / Team rope jump',tip:'กดกระโดดหรือ Space ตอนเชือกถึงเท้า พร้อมกัน 7 จาก 10 จังหวะ / Jump together when the rope reaches your feet, 7 of 10 beats.',seconds:14,create:()=>createExercise('lokan'),ui:exercisePanel}
};
export function playDrill(host,key,alive,onResult,onAbandon){
 const def=drills[key],seed=Math.floor(Math.random()*1000000);
 return runPanel(host,def,def.create(seed),{session:{id:seed},paused:()=>false,alive,onResult,onAbandon});
}
