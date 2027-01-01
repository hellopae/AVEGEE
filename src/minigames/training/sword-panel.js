import { t as tr } from '../../i18n.js';
import { tx } from '../../story-en.js';
import { drawYamaSword, drawYamaSwordIdle, swordImage, SWORD_DURATION_MS } from '../../yama-sword.js';
import { warmForge } from '../../yama-forge.js';
import { sfx, unlock, AUDIO } from '../../sfx.js';
import { drawContactShadow } from '../../scene-style.js';
export const SWORD_THEMES={
  th:{edge:'#d6ab65',text:'#fff0cf',lanes:['#315244','#693b3a','#7a6239','#354c60','#70503b']},
  asia:{edge:'#c5a873',text:'#f7edda',lanes:['#324953','#703b37','#71613d','#355a54','#594258']},
  west:{edge:'#b9a284',text:'#edf1ee',lanes:['#3d5350','#593d50','#726148','#3c5169','#5b5264']},
  cyberhell:{edge:'#8e9ed0',text:'#e9ebff',lanes:['#405174','#613c66','#66594c','#345764','#52476d']}
};
const KEYS=['KeyD','KeyF','Space','KeyJ','KeyK'];
const LABELS=['D','F','SPACE','J','K'];
export function mount(host,engine,ctx) {
  let audio=null;
  try { if(engine.view().kind==='rhythm') audio=new (window.AudioContext||window.webkitAudioContext)(); } catch {}
  const swordBeat=beat=>{
    if(!audio||audio.state!=='running'||!AUDIO.on||AUDIO.sfxOn===false||AUDIO.sfx<=0)return;
    const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
    osc.type='triangle';osc.frequency.value=beat===0?660:440;
    gain.gain.setValueAtTime(Math.min(1,AUDIO.sfx)*.16,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.065);
    osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+.07);
  };
  const slicing=engine.view().kind==='slicing';
  host.classList.add('sword-practice');
  const hud=document.createElement('div');hud.className='sword-score';hud.setAttribute('aria-live','polite');
  const board=document.createElement('div');board.className='sword-board';
  const zone=['th','asia','west','cyberhell'].includes(ctx.zone)?ctx.zone:'th';
  const style=ctx.heroStyle || zone;
  swordImage(style,ctx.weapon?.());
  if(!ctx.weapon?.())warmForge(style,'guard');
  const theme=SWORD_THEMES[zone],COLORS=theme.lanes;
  host.style.setProperty('--sword-edge',theme.edge);host.style.setProperty('--sword-text',theme.text);
  const backdrop=new Image();backdrop.src=new URL(`../../../img/minigames/yard-${zone}.webp`,import.meta.url).href;
  board.style.backgroundImage=`linear-gradient(#190d1670,#190d1640),url("img/minigames/yard-${zone}.webp")`;
  const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=560;canvas.setAttribute('aria-label',slicing?tr('play.slice'):tr('play.lanes'));board.append(canvas);
  const controls=document.createElement('div');controls.className='sword-keys';
  const status=document.createElement('div');status.className='sword-feedback';status.setAttribute('role','status');
  host.append(hud,board,controls,status);
  const c=canvas.getContext('2d'),log=new Image();log.src='img/minigames/sword-log-v1.webp';
  let point=null,pointer=null,arcs=[],slashAt=-10,beat=-1,lastMessage='',held=new Set();
  // Process every cut/note in the engine, but let the current drawing reach
  // contact and recovery before starting the next swing.
  const swing=()=>{
    if(ctx.frozen())return;
    const now=engine.view().time;
    if((now-slashAt)*1000<SWORD_DURATION_MS)return;
    slashAt=now;ctx.onSword?.();sfx('hit');
  };
  function note(lane){if(ctx.frozen())return;ctx.input({type:'note',lane});swing();}
  if(!slicing)for(let lane=0;lane<5;lane++) {
    const b=document.createElement('button');b.type='button';b.style.setProperty('--lane',COLORS[lane]);b.textContent=LABELS[lane];b.setAttribute('aria-label',tr('play.lane', {n:lane+1, key:LABELS[lane]}));controls.append(b);
    ctx.listen(b,'pointerdown',e=>{if(e.button!==0)return;e.preventDefault();unlock();note(lane);});
    ctx.listen(b,'click',e=>{if(e.detail===0)note(lane);});
  }
  else {controls.textContent=tr('play.swipe');}
  const xy=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};};
  ctx.listen(canvas,'pointerdown',e=>{if(ctx.frozen()||e.button!==0||pointer!==null)return;
    if(!slicing){e.preventDefault();unlock();const p=xy(e),y=Math.max(30,Math.min(500,p.y*560));for(let lane=0;lane<5;lane++)if(p.x*1000>=laneX(lane,y)&&p.x*1000<laneX(lane+1,y)){note(lane);break;}return;}e.preventDefault();unlock();canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;point=xy(e);});
  ctx.listen(canvas,'pointermove',e=>{if(pointer!==e.pointerId||!point||ctx.frozen())return;const p=xy(e),now=engine.view().time;
    ctx.input({type:'slice',from:point,to:p});if(Math.hypot(p.x-point.x,p.y-point.y)>.014)arcs.push({a:point,b:p,time:now});if(Math.hypot(p.x-point.x,p.y-point.y)>.006)swing();point=p;
  });
  const release=()=>{point=null;pointer=null;held.clear();};
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])ctx.listen(canvas,ev,release);
  ctx.listen(window,'blur',release);
  ctx.listen(document,'keydown',e=>{if(slicing||e.repeat||ctx.frozen()||/SELECT|INPUT|TEXTAREA/.test(e.target.tagName))return;const lane=KEYS.indexOf(e.code);if(lane<0)return;e.preventDefault();if(held.has(e.code))return;held.add(e.code);unlock();note(lane);});
  ctx.listen(document,'keyup',e=>held.delete(e.code));
  function line(points,stroke,width=3){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  function laneX(edge,y){const depth=(y-30)/470;return 280+edge*88+(edge-2.5)*65*depth;}
  return {
    update(v,paused){
      if(paused)release();
      const rect=canvas.getBoundingClientRect(), aspect=rect.width?1000*rect.height/(560*rect.width):1;
      const score=tr('play.score', {hits:v.hits, miss:v.misses, sec:Math.ceil((slicing?30:34)-v.time)});
      if(hud.textContent!==score)hud.textContent=score;
      const msg=paused?tr('play.rest'):v.feedback;if(msg!==lastMessage){status.textContent=tx(msg);lastMessage=msg;}
      for(const b of controls.querySelectorAll('button'))if(b.disabled!==paused)b.disabled=paused;
      c.clearRect(0,0,1000,560);
      if(backdrop.complete&&backdrop.naturalWidth){
        const bw=backdrop.naturalWidth,bh=backdrop.naturalHeight,scale=Math.max(1000/bw,560/bh);
        c.drawImage(backdrop,(1000-bw*scale)/2,(560-bh*scale)/2,bw*scale,bh*scale);
      }
      c.fillStyle='#190d1640';c.fillRect(0,0,1000,560);
      if(!slicing){
        c.fillStyle='#150e2060';c.beginPath();c.moveTo(laneX(0,30),30);c.lineTo(laneX(5,30),30);c.lineTo(laneX(5,500),500);c.lineTo(laneX(0,500),500);c.closePath();c.fill();
        for(let i=0;i<=5;i++)line([[laneX(i,30),30],[laneX(i,500),500]],'#d5ae65aa',2);
        c.fillStyle='#ffe29a35';c.fillRect(laneX(0,470),421,laneX(5,470)-laneX(0,470),98);
        line([[laneX(0,470),470],[laneX(5,470),470]],'#fff3be',5);
        for(const n of v.notes){const progress=1-(n.at-v.time)/3.4;if(n.state!=='waiting'||progress<0||progress>1.15)continue;const y=30+progress*440,w=laneX(n.lane+1,y)-laneX(n.lane,y)-12;
          const x=laneX(n.lane,y)+6;
          c.save();c.shadowBlur=8;c.shadowColor=theme.edge;
          const metal=c.createLinearGradient(0,y-22,0,y+22);metal.addColorStop(0,COLORS[n.lane]);metal.addColorStop(.5,'#241c2a');metal.addColorStop(1,COLORS[n.lane]);
          c.fillStyle=metal;c.strokeStyle=theme.edge;c.lineWidth=2;
          c.beginPath();c.moveTo(x+10,y-22);c.lineTo(x+w-10,y-22);c.lineTo(x+w,y-12);c.lineTo(x+w,y+12);c.lineTo(x+w-10,y+22);c.lineTo(x+10,y+22);c.lineTo(x,y+12);c.lineTo(x,y-12);c.closePath();c.fill();c.stroke();c.shadowBlur=0;
          c.globalAlpha=.65;c.strokeRect(x+7,y-16,w-14,32);c.globalAlpha=1;
          for(const cx of [x+15,x+w-15]){c.fillStyle=theme.edge;c.beginPath();c.moveTo(cx,y-4);c.lineTo(cx+4,y);c.lineTo(cx,y+4);c.lineTo(cx-4,y);c.closePath();c.fill();}
          c.fillStyle=theme.text;c.font='700 19px Trirong, Georgia, serif';c.textAlign='center';c.fillText(LABELS[n.lane],x+w/2,y+5);c.restore();
        }
        const nextBeat=Math.floor(Math.max(0,v.time-.55)/1.05);if(!paused&&nextBeat!==beat){beat=nextBeat;swordBeat(beat%4);}
      }
      const elapsed=(v.time-slashAt)*1000;
      // The CSS board can be tall and narrow. Reserve room for both the
      // backswing and the tip without stretching or resizing between poses.
      const height=Math.min(slicing?230:185,(slicing?282:440)/aspect);
      c.save();c.translate(slicing?190:500,slicing?530:370);c.scale(aspect,1);
      drawContactShadow(c,0,0,height*.9);
      if(!slicing)c.globalAlpha=.85;
      const striking=elapsed>=0 && elapsed<SWORD_DURATION_MS;
      if(!striking || !drawYamaSword(c,style,0,0,height,elapsed,1,ctx.weapon?.())){
        if(!drawYamaSwordIdle(c,style,0,0,height,v.time*1000,1,ctx.weapon?.()))drawYamaSword(c,style,0,0,height,0,1,ctx.weapon?.());
      }
      c.restore();
      if(slicing)for(const p of v.logs){c.save();c.translate(p.x*1000,p.y*560);c.scale(aspect,1);c.rotate(p.angle+p.age*.55);const split=p.state==='hit',off=split?(v.time-p.hitAt)*160:0;c.globalAlpha=split?Math.max(0,1-(v.time-p.hitAt)/.4):1;
        if(log.complete&&log.naturalWidth){if(split){c.drawImage(log,0,0,log.width/2,log.height,-85-off,-50,85,100);c.drawImage(log,log.width/2,0,log.width/2,log.height,off,-50,85,100);}else c.drawImage(log,-85,-50,170,100);}
        else {c.fillStyle='#76482b';c.fillRect(-55,-24,110,48);c.fillStyle='#d5a96a';c.beginPath();c.ellipse(-55,0,12,24,0,0,Math.PI*2);c.fill();}c.restore();
      }
      // Each gesture leaves a tapered curved blade of light, rather than a straight bar.
      arcs=arcs.filter(a=>v.time-a.time<.28).slice(-9);
      for(const a of arcs){
        const age=(v.time-a.time)/.28, x=a.b.x*1000,y=a.b.y*560;
        c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(1-age)**2;c.lineCap='round';
        c.beginPath();c.moveTo(a.a.x*1000,a.a.y*560);c.lineTo(x,y);
        for(const [width,color] of [[20,'#45bbff35'],[9,'#ffe89c99'],[3,'#ffffed']]){
          c.lineWidth=width*(1-age);c.strokeStyle=color;c.stroke();
        }
        c.fillStyle='#ffde8f';
        for(let j=0;j<5;j++){
          const angle=j*2.4+x,r=age*(28+j*10);
          c.fillRect(x+r*Math.cos(angle),y+r*Math.sin(angle)+age*12,3,3);
        }
        c.restore();
      }
      if(paused){c.fillStyle='#100b18aa';c.fillRect(0,0,1000,560);c.fillStyle='#ffe7a1';c.font='700 36px Trirong, Georgia, serif';c.textAlign='center';c.fillText(tr('play.pause'),500,280);}
    },
    destroy(){release();audio?.close().catch(()=>{});host.classList.remove('sword-practice');}
  };
}
