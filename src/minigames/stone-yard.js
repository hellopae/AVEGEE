import { t as tr } from '../i18n.js';
import { makePowerControl } from './lan-controls.js';
import { drawContactShadow } from '../scene-style.js';

const STEPS = 6, STRIDE = .57, LIFT = 1.36, LOWER = 1.60, SECONDS = 30;
export function stoneYard() {
  let time = 0, placed = 0, steps = 0, phase = 'pick', elapsed = 0;
  return {
    input(action) {
      if (action !== 'tap' || time >= SECONDS || placed === 3) return;
      if (phase === 'pick') phase = 'lifting';
      else if (phase === 'hold') { steps++; phase = 'walking'; }
      else if (phase === 'place') phase = 'lowering';
      else return;
      elapsed = 0;
    },
    step(dt) {
      if (!(dt > 0) || time >= SECONDS || placed === 3) return;
      elapsed += Math.min(dt, SECONDS-time);
      time = Math.min(SECONDS,time+dt);
      if (phase === 'lifting' && elapsed >= LIFT) phase = 'hold';
      if (phase === 'walking' && elapsed >= STRIDE) phase = steps === STEPS ? 'place' : 'hold';
      if (phase === 'lowering' && elapsed >= LOWER) { placed++; steps=0; phase='pick'; }
    },
    view() {
      const walking = phase === 'walking', p = Math.min(1, elapsed/STRIDE);
      return {time,seconds:SECONDS,done:placed===3 || time>=SECONDS,phase,placed,steps,
        stride:walking ? p : 0,
        distance:(walking ? steps-1+p : steps)/STEPS,
        handling:Math.min(1,elapsed/(phase==='lowering' ? LOWER : LIFT))};
    },
    completed:()=>placed===3, score:()=>Math.round(100*placed/3)
  };
}

const CELL_WIDTH = 224, CELL_HEIGHT = 256;
function pose(v) {
  if (v.phase==='pick') return 0;
  if (v.phase!=='walking' || v.stride<.10 || v.stride>=.90) return 3;
  return (v.steps%2 ? 4 : 6) + Number(v.stride>=.50);
}

export function stonePanel(host,engine,ctx) {
  const canvas=document.createElement('canvas'),status=document.createElement('p');
  const power=makePowerControl(tr('play.walk'));
  const {button}=power;
  canvas.className='lan-carry-canvas';
  canvas.setAttribute('aria-hidden','true');
  const hero=new Image();hero.src='img/minigames/lan-yama-carry.webp';
  const custom=ctx.art?.trainee || (ctx.art?.zone && ctx.art.zone!=='th' && 'img/minigames/carry-'+ctx.art.zone+'.webp');
  const figure=new Image(), idle=new Image();
  if(custom){figure.src=custom;idle.src=ctx.art.trainee||ctx.art.hero;}
  const handling=new Image();handling.src='img/minigames/lan-yama-lift.webp';
  const dropMarker=new Image();dropMarker.src='img/minigames/lan-gold-drop.webp';
  const rock=new Image();rock.src='img/minigames/lan-placed-rock.webp';
  host.replaceChildren(canvas,status,power.element);
  ctx.listen(button,'click',()=>ctx.input('tap'));
  ctx.listen(button,'keydown',e=>{if(e.repeat && ['Enter',' '].includes(e.key))e.preventDefault();});
  button.focus();
  const g=canvas.getContext('2d');
  return {update(v,paused){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(width && height){
      const ratio=Math.min(2,window.devicePixelRatio || 1);
      const pixelWidth=Math.round(width*ratio),pixelHeight=Math.round(height*ratio);
      if(canvas.width!==pixelWidth || canvas.height!==pixelHeight){
        canvas.width=pixelWidth;canvas.height=pixelHeight;
      }
      g.setTransform(ratio,0,0,ratio,0,0);
      g.clearRect(0,0,width,height);
      const roomHeight=Math.max(height,width*917/1715);
      const roomWidth=roomHeight*1715/917;
      const screenX=fraction=>Math.max(width*.13,Math.min(width*.86,width/2+(fraction-.5)*roomWidth));
      const screenY=fraction=>height/2+(fraction-.5)*roomHeight;
      const size=Math.min(height*.14,roomHeight*.13),rockSize=size*.226;
      const dropCenter=screenX(.264);
      // Cluster the three rocks on the open floor left of the soul platforms.
      const dropSpots=[-.27,0,.27].map(offset=>dropCenter+offset*size);
      const floorEnd=screenY(.665),floorStart=screenY(.704);
      const rockOffset=size*.225;
      const start=screenX(.724),end=(dropSpots[v.placed] ?? dropSpots[2])+rockOffset;
      // FB12-MG1: the yard's lamps throw a shadow under Yama and every rock, as in the station room
      const under=(x,ground,tall)=>{
        ctx.art?.light?.shadow(g,{ox:(width-roomWidth)/2,oy:(height-roomHeight)/2,w:roomWidth,h:roomHeight},x,ground,tall);
        drawContactShadow(g,x,ground,tall*1.15);   // this yard's floor is the brightest of the drills: a second pass to be seen
      };
      const drawRock=(x,ground)=>{
        if(rock.naturalWidth){ under(x,ground-rockSize*.12,rockSize*1.1); g.drawImage(rock,x-rockSize/2,ground-rockSize,rockSize,rockSize); }
      };
      if(dropMarker.naturalWidth){
        const markerWidth=size*1.04,markerHeight=markerWidth*dropMarker.naturalHeight/dropMarker.naturalWidth;
        g.drawImage(dropMarker,dropCenter-markerWidth/2,floorEnd-markerHeight*.53,markerWidth,markerHeight);
        const labelY=floorEnd+markerHeight*.56;
        g.save();
        g.font=`700 ${Math.max(12,Math.round(size*.19))}px Trirong, Georgia, serif`;   // FB12-MG2: the game's title face
        g.textAlign='center';g.textBaseline='top';
        g.lineWidth=3;g.lineJoin='round';g.strokeStyle='#23140e';g.fillStyle='#ffe2a7';
        g.strokeText(tr('play.drop'),dropCenter,labelY);
        g.fillText(tr('play.drop'),dropCenter,labelY);
        g.restore();
      }
      for(let i=0;i<v.placed;i++) drawRock(dropSpots[i],floorEnd);
      if(v.phase==='pick' && !v.done) drawRock(start-rockOffset,floorStart);
      const movingRock=v.phase==='lifting' || v.phase==='lowering';
      const sheet=movingRock ? handling : hero;
      if(sheet.naturalWidth && v.placed<3){
        // Both actions share the planted-foot pose sequence. On the way down
        // the last frames open the hands and stand up next to the placed rock.
        const step=Math.min(7,Math.floor(v.handling*8));
        const frame=movingRock ? (v.phase==='lifting' ? step : 7-step) : pose(v);
        const x=start+(end-start)*v.distance,y=floorStart+(floorEnd-floorStart)*v.distance;
        const drawnWidth=size*CELL_WIDTH/CELL_HEIGHT;
        under(x,y-size*4/CELL_HEIGHT,size*.9);
        const load=movingRock?(v.phase==='lifting'?v.handling:1-v.handling):v.phase==='pick'?0:1;
        const model=load<.5?idle:figure;
        if(custom && model.naturalWidth){
          const stride=v.phase==='walking'?Math.sin(v.time*20):0;
          const h=size*(1-.14*Math.sin(load*Math.PI)), w=h*model.naturalWidth/model.naturalHeight;
          g.save();g.translate(x,y-size*.035*Math.abs(stride));g.rotate(.055*stride);
          g.drawImage(model,-w/2,-h,w,h);g.restore();
          if(load && (ctx.art.trainee||load<.5))drawRock(x-rockOffset*(1-load),y-h*.32*load);
        }else g.drawImage(sheet,frame*CELL_WIDTH,0,CELL_WIDTH,CELL_HEIGHT,
          x-drawnWidth/2,y-size*250/CELL_HEIGHT,drawnWidth,size);
      }
    }
    power.update(v.placed===3 ? 100 : v.distance*100);
    status.textContent=tr('play.stones', {n:v.placed, sec:Math.ceil(v.seconds-v.time)});
    button.textContent=({pick:tr('play.pick'),lifting:tr('play.lifting'),hold:tr('play.step'),walking:tr('play.walking'),place:tr('play.place'),lowering:tr('play.lower')})[v.phase];
    button.setAttribute('aria-disabled',String(paused||['lifting','walking','lowering'].includes(v.phase)));
  }};
}
