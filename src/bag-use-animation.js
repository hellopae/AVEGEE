import { yamaAnimationStyle } from './yama-animation.js?v=20261015-live-v1';
import {drawForge,forgePose,warmForge} from './yama-forge.js';
import {gpuLossEpoch} from './gpu-budget.js';

const rice = { image:'rice', frames:[[0,200],[1,140],[2,210],[3,260]], still:2 };
const tea = { image:'drinks', frames:[[0,180],[1,420],[0,220]], still:1 };
const water = { image:'drinks', frames:[[2,180],[3,420],[2,220]], still:3 };
const medicine = { image:'medicine', frames:[[0,190],[1,190],[2,230],[3,230]], still:2 };
const largeWater = { ...tea, image:'water-large', columns:2 };
const largeMedicine = { ...medicine, image:'medicine-large' };
const animations = new Map([
  ['food', rice], ['tea', tea], ['holyWater', water], ['holyWaterLarge', largeWater],
  ['health', medicine], ['healthLarge', largeMedicine],
]);

export function showBagUseAnimation(item, title, closeLabel, fallback, outfit) {
  const animation = animations.get(item);
  if (!animation) return;
  const zone=yamaAnimationStyle(outfit);
  const action=({food:'rice',tea:'tea',holyWater:'water',holyWaterLarge:'largeWater',health:'medicine',healthLarge:'largeMedicine'})[item];
  const reduced=globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) warmForge(zone,action);

  const dialog = document.createElement('dialog');
  dialog.className = 'bag-use-animation';
  dialog.setAttribute('aria-labelledby', 'bag-use-animation-title');
  dialog.innerHTML = `<h2 id="bag-use-animation-title"></h2>
    <button type="button" class="bag-use-close" autofocus>×</button>
    <div class="bag-use-stage"><img class="bag-use-fallback" alt=""><img class="bag-use-sprite" alt="" hidden></div>`;
  dialog.querySelector('h2').textContent = title;
  const close = dialog.querySelector('button');
  close.setAttribute('aria-label', closeLabel);
  close.onclick = () => dialog.close();
  const stillImage = dialog.querySelector('.bag-use-fallback');
  const sprite = dialog.querySelector('.bag-use-sprite');
  const columns = animation.columns ?? 4;
  sprite.style.width = `${columns * 100}%`;
  stillImage.src = fallback;
  sprite.src = `img/yama-consumables/yama-${yamaAnimationStyle(outfit)}-${animation.image}-v1.webp`;

  let timeout, frameRequest;
  dialog.addEventListener('close', () => {
    clearTimeout(timeout);
    if(frameRequest!=null)cancelAnimationFrame(frameRequest);
    dialog.remove();
  }, { once:true });
  document.body.append(dialog);
  dialog.showModal();

  function showFrame(frame) {
    sprite.style.transform = `translateX(${-frame * 100 / columns}%)`;
  }
  function nextFrame(index) {
    const [frame, duration] = animation.frames[index];
    showFrame(frame);
    timeout = index < animation.frames.length - 1
      ? setTimeout(() => nextFrame(index + 1), duration)
      : setTimeout(() => dialog.close(), duration + 360);
  }

  function animateForge() {
    const canvas=document.createElement('canvas');
    canvas.width=220;canvas.height=320;canvas.style.width='100%';
    const ctx=canvas.getContext('2d');
    if(!ctx)return nextFrame(0);
    const epoch=gpuLossEpoch(),start=performance.now(),ms=animation.frames.reduce((n,p)=>n+p[1],0);
    let previous=-1;
    function paint(now){
      if(!dialog.open)return;
      if(epoch!==gpuLossEpoch()){
        canvas.remove();
        sprite.hidden=false;
        return;
      }
      const current=forgePose(zone,action,'down',now-start);
      if(current && current.frame!==previous){
        if(previous<0){sprite.hidden=true;sprite.parentElement.append(canvas);}
        ctx.clearRect(0,0,220,320);
        drawForge(ctx,current,110,309,291);
        previous=current.frame;
      }
      if(now-start<ms+360)frameRequest=requestAnimationFrame(paint);
    }
    nextFrame(0); // The old strip stays visible until the Forge atlas is decoded.
    paint(start);
  }
  // A slow or unavailable texture still leaves a short, dismissible confirmation.
  timeout = setTimeout(() => dialog.close(), 2200);
  sprite.decode().then(() => {
    if (!dialog.open) return;
    clearTimeout(timeout);
    sprite.hidden = false;
    stillImage.hidden = true;
    if (reduced) {
      showFrame(animation.still);
      timeout = setTimeout(() => dialog.close(), 1200);
    } else animateForge();
  }, () => {});
}
