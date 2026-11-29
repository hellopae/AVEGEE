import { yamaAnimationStyle } from './yama-animation.js?v=20261015-live-v1';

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

  let timeout;
  dialog.addEventListener('close', () => {
    clearTimeout(timeout);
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

  // A slow or unavailable texture still leaves a short, dismissible confirmation.
  timeout = setTimeout(() => dialog.close(), 2200);
  sprite.decode().then(() => {
    if (!dialog.open) return;
    clearTimeout(timeout);
    sprite.hidden = false;
    stillImage.hidden = true;
    if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      showFrame(animation.still);
      timeout = setTimeout(() => dialog.close(), 1200);
    } else nextFrame(0);
  }, () => {});
}
