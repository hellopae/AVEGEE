// Lamp attack choreography. All coordinates come from the live combat stage.
// Combat resolution stays in game.js. A clone never creates a second damage event.
import {drawAnimatedSprite} from './combat-sprites.js?v=night-v1';

const sheets = {
  hanuman:'foe:boss-hanuman-th', wukong:'foe:boss-wukong-asia', musashi:'foe:char-musashi-asia'
};
const clamp = x => Math.min(1,Math.max(0,x));
export function summonMotion(stage, key, actor, targets, delay) {
  if (!stage || !actor || !sheets[key] || !targets.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
  const canvas = document.createElement('canvas');
  canvas.width = stage.clientWidth;
  canvas.height = stage.clientHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx || !canvas.width || !canvas.height) return 0;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:35';
  canvas.setAttribute('aria-hidden','true');
  stage.append(canvas);
  const start = performance.now()+delay;
  const flying = key === 'hanuman', clones = key === 'wukong';
  const count = clones ? 3 : 1, span = 1130+(count-1)*245;
  const oldVisibility = actor.style.visibility;
  function frame(now) {
    const t = now-start;
    if (!canvas.isConnected || t>=span || !actor.isConnected) {
      actor.style.visibility = oldVisibility;
      canvas.remove();
      return;
    }
    requestAnimationFrame(frame);
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const point = el => {
      const r = el.getBoundingClientRect();
      return [(r.left+r.width/2-box.left)*canvas.width/box.width, (r.bottom-box.top)*canvas.height/box.height];
    };
    const [ax,ay] = point(actor);
    const h = canvas.height*(flying ? .145 : .115);
    const ends = targets.map(point).sort((a,b)=>a[0]-b[0]);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (t<0) {
      drawAnimatedSprite(ctx,sheets[key],'attack',-2*h,0,h,0,-1);
      return;
    }
    for (let i=count-1;i>=0;i--) {
      const age = t-i*245, u = clamp(age/610);
      const [bx,by] = ends[flying ? ends.length-1 : 0];
      const run = u*u*(3-2*u);
      const x = ax+(bx-ax-h*(flying ? .12 : .48))*run;
      const y = ay+(by-ay)*run-Math.sin(u*Math.PI)*h*(flying?1.45:.45)+ (i-1)*(clones?1:0)*h*.53;
      ctx.save();
      ctx.globalAlpha = clamp((span-t)/200)*clamp((1060-age)/280)*(i ? .78 : 1);
      if (i) ctx.filter = 'drop-shadow(0px 0px 9px #ffbf49) saturate(1.45)';
      if (age>0 && age<850) {
        const trail = ctx.createLinearGradient(x-h*1.65,0,x,0);
        trail.addColorStop(0,'transparent');
        trail.addColorStop(1,clones?'#ffad42':'#a1f7ff');
        ctx.fillStyle = trail;
        for(let j=0;j<5;j++) ctx.fillRect(x-h*(1.6-j*.11),y-h*(.16+j*.17),h*(1.6-j*.11),h*.026);
      }
      const drawn = drawAnimatedSprite(ctx,sheets[key],'attack',x,y,h,Math.max(0,age-285),-1);
      if (drawn && !clones) actor.style.visibility = 'hidden';
      if (!clones && !flying && age>350 && age<910) {
        const q=(age-350)/560;
        ctx.globalAlpha = Math.sin(Math.PI*q);
        ctx.shadowBlur=18;
        ctx.shadowColor='#45deff';
        for(let j=0;j<3;j++) {
          ctx.beginPath();
          ctx.strokeStyle=['#36dfff','#a0faff','white'][j];
          ctx.lineWidth=h*[.17,.085,.044][j];
          ctx.arc(bx-h*(1.98-q*1.45),by-h*.56,h*1.46,-1.37,1.15);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }
  requestAnimationFrame(frame);
  return delay+span;
}
