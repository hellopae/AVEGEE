import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync,readFileSync} from 'node:fs';
import {drawYamaBook,drawYamaSwordIdle,drawYamaHurt,drawYamaTea,animationFrame,yamaAnimationSrc,yamaPoseSrc} from '../src/yama-animation.js';
import {YAMA_POSES} from '../src/yama-pose-assets.js';

globalThis.Image=class{complete=true;naturalWidth=2560;set src(v){this.srcValue=v;}};
const draws=[], moves=[];
const ctx={
 save(){},restore(){},translate(...a){moves.push(a)},scale(...a){moves.push(a)},rotate(){},
 beginPath(){},ellipse(){},fill(){},drawImage(...a){draws.push(a)},canvas:{dataset:{}}
};
const dirs=['down','left','right','up'];
const styles=['th','asia','west','cyberhell'];

test('all outfits use eight walk frames with the old stride and an unchanged feet origin',()=>{
 for(const style of styles){
  assert.ok(statSync(yamaPoseSrc(style,'book')).size>1000);
  for(const dir of dirs)for(let i=0;i<8;i++){
   draws.length=0;moves.length=0;
   assert.ok(drawYamaBook(ctx,style,40,80,64,i*7,dir,true,0));
   assert.equal(ctx.canvas.dataset.yamaFrame,String(i+1));
   assert.equal(ctx.canvas.dataset.yamaDirection,dir);
   assert.deepEqual(moves.slice(0,2),[[40,80],[64,64]]);
   assert.equal(draws.length,2);
   assert.deepEqual(draws[0].slice(1),YAMA_POSES[style].book.clips['walk-'+dir][i][0]);
  }
  drawYamaBook(ctx,style,40,80,64,56,'down',true,0);
  assert.equal(ctx.canvas.dataset.yamaFrame,'1');
 }
});
test('stopped hero uses the original blink timing and drawing origin',()=>{
 const frames=[];
 for(const t of [0,1000,1320,1420,1900]){
  draws.length=0;moves.length=0;
  assert.ok(drawYamaBook(ctx,'th',40,80,64,0,'up',false,t));
  frames.push(Number(ctx.canvas.dataset.yamaFrame));
  assert.deepEqual(moves.slice(0,2),[[40,80],[64,64]]);
 }
 assert.deepEqual(frames,[1,2,3,4,1]);
});
test('combat selects idle and hurt poses with their existing timings; the packed files replace old preloads',()=>{
 const catalog=JSON.parse(readFileSync('img/preload-catalog.json','utf8'));
 for(const z of styles){
  for(const kind of ['book','combat'])assert.ok(catalog.zones[z].includes(yamaPoseSrc(z,kind)));
  for(const mode of ['book-idle','book-walk','sword-idle','sword-hurt'])assert.ok(!catalog.zones[z].includes(yamaAnimationSrc(z,mode)));
  assert.ok(drawYamaSwordIdle(ctx,z,40,80,64,1860));
  assert.deepEqual(draws.at(-1).slice(1),YAMA_POSES[z].combat.clips.idle[5]);
  assert.ok(drawYamaHurt(ctx,z,40,80,64,9999));
  assert.deepEqual(draws.at(-1).slice(1),YAMA_POSES[z].combat.clips.hurt[3]);
 }
 assert.equal(animationFrame(2120,[1000,240,420,100,100,260]),0);
});
test('all tea rigs retain their seated and bed anchors, and settle after the hop and wake',()=>{
 for(const z of styles){
  const tea=YAMA_POSES[z].tea;
  for(const [mode,t,pose] of [['sit',1400,'sit'],['sleep',1400,'sleep'],['hop',280,'tuck'],
    ['hop',560,'stand'],['wake',120,'wake-seat'],['wake',400,'wake-rise'],['wake',860,'stand']]){
   moves.length=0;
   assert.ok(drawYamaTea(ctx,z,mode,40,80,64,t,-1));
   assert.deepEqual(draws.at(-1).slice(1),tea.parts[pose]);
   assert.ok(moves[1][0]<0);
   assert.equal(moves[0][0],40);
   assert.equal(moves[0][1],mode==='hop'&&t===280?80-64*tea.clips.hop.lift[8][1]:80);
  }
 }
});
