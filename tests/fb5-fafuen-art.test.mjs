import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { imageMeta } from './helpers/image-meta.mjs';
import { revisedImageUrl, zoneAssets } from '../src/asset-preload.js';
import { drawYamaSwordIdle, drawYamaHurt, yamaPoseSrc } from '../src/yama-animation.js';
import { SWORD_FRAME_MS, weaponSheetFor } from '../src/yama-sword.js';
import { YAMA_POSES } from '../src/yama-pose-assets.js';
import * as cast from '../src/yama-cast-fire.js';
import { NOTICES } from '../src/z1-events.js';
import { createGame } from '../src/game.js';

const json = path => JSON.parse(readFileSync(path));
const catalog = json('img/preload-catalog.json');
const meta = json(cast.CAST_FIRE_JSON);
const gift = 'img/z1-events/cut-khunphaen-gift-th.webp';
const ui = readFileSync('src/ui.js','utf8');
const sword = 'weapon-fafuen-received', helper = 'lamp-helper-kumanthong';
function check(path,width,height) {
  assert.deepEqual(imageMeta(path),{format:'webp',width,height,hasAlpha:true},path);
}
test('EV9c replaces SD5 and EV10 shares the new icon with the bag',()=>{
  assert.equal(revisedImageUrl(gift),gift+'?v=fb5-ev9c');
  assert.ok(zoneAssets(catalog).includes(gift));
  const {width,height}=imageMeta(gift);
  assert.deepEqual([width,height],[1672,941]);
  check(NOTICES[sword].art,512,512);
  assert.ok(catalog.shared.includes(NOTICES[sword].art));
});
test('all 96 poses use the selected skin, matching the base geometry and timing', async () => {
  const requests=[];
  globalThis.Image=class {
    set src(url) { this.url=url.split('?')[0]; requests.push(this.url); this.naturalWidth=1; this.complete=true; }
  };
  cast.castFireTest.setMeta(meta);
  assert.deepEqual(SWORD_FRAME_MS,[85,80,60,35,40,80,100,100]);
  for(const z of cast.CAST_FIRE_STYLES) {
    const sheet=weaponSheetFor(z,'fafuen');
    assert.match(sheet.src,/-sword-fafuen\.webp$/);
    check(sheet.src,5120,640);
    assert.equal(sheet.frames,8);
    assert.deepEqual(sheet.anchor,{x:240,y:570});
    assert.notEqual(weaponSheetFor(z,null).src,sheet.src);
    const combat=yamaPoseSrc(z,'combat','fafuen');
    const base=imageMeta(yamaPoseSrc(z,'combat'));
    check(combat,base.width,base.height);
    const {idle,hurt}=YAMA_POSES[z].combat.clips;
    assert.deepEqual([idle.length,hurt.length],[6,4]);
    const draws=[];
    const ctx={save(){},restore(){},translate(){},scale(){},drawImage(im){draws.push(im.url);}};
    for(const draw of [drawYamaSwordIdle,drawYamaHurt]) {
      draw(ctx,z,0,0,300,0,1,'fafuen');
      draw(ctx,z,0,0,300,0,-1,'fang');
      assert.deepEqual(draws.splice(0),[combat,yamaPoseSrc(z,'combat')]);
    }
    const src=cast.castFireSrc(z,'fafuen');
    assert.match(src,/-cast-fire-fafuen\.webp$/);
    check(src,3840,640);
    const before=requests.length;
    cast.prepareCastFire(z,'fafuen'); cast.prepareCastFire(z,'fafuen');
    await Promise.resolve();
    assert.deepEqual(requests.slice(before),[src]);
    assert.ok(cast.castFireReady(z,'fafuen'));
    assert.ok(!cast.castFireReady(z,null));
    assert.equal(cast.castFireFrame(300,meta[z]),3);
    assert.ok(cast.castFirePalmOf(z).release);
    assert.equal(cast.castFireTotal(meta[z]),710);
    for(const url of [combat,sheet.src,src]) assert.ok(!zoneAssets(catalog,z).includes(url));
  }
});
test('missing special sheets fall back to base combat, slash and normal spell handling',async()=>{
  globalThis.Image=class {
    set src(url) {
      this.url=url.split('?')[0]; this.complete=true;
      if(url.includes('fafuen')) this.onerror();
      else this.naturalWidth=1;
    }
  };
  const anim=await import('../src/yama-animation.js?fallback');
  const slash=await import('../src/yama-sword.js?fallback');
  const ctx={save(){},restore(){},translate(){},scale(){},drawImage(im){assert.equal(im.url,yamaPoseSrc('th','combat'));}};
  assert.ok(anim.drawYamaSwordIdle(ctx,'th',0,0,300,0,1,'fafuen'));
  assert.equal(slash.weaponSheetFor('th','fafuen').src,slash.swordSheet('th').src);
  cast.castFireTest.reset(); cast.castFireTest.setMeta(meta);
  cast.prepareCastFire('th','fafuen');
  await Promise.resolve();
  assert.ok(!cast.castFireReady('th','fafuen'));
});

function dialog(lang) {
  const g=createGame(), timers=[], opened=[];
  const dlg=new EventTarget();
  dlg.close=()=>{dlg.open=false;};
  dlg.querySelector=()=>dlg.button;
  const env={dlg,g,NOTICES,BOATMAN:{},CLOSE_IMG:'X',getLang:()=>lang,esc:String,t:()=>lang==='th'?'ปิด':'Close',
    revisedImageUrl,pauseForDlg(){},dlgGen:0,bagSection:'items',lampPickSlot:0,
    setTimeout(fn){timers.push(fn);},
    modal(html,bind){env.dlgGen++;dlg.open=true;dlg.html=html;dlg.button={};bind(dlg);},
    openBag(){opened.push(env.bagSection);}};
  const extract = name => ui.slice(ui.indexOf('function '+name+'('),ui.indexOf('\n}',ui.indexOf('function '+name+'('))+2);
  const show=runInNewContext(extract('onDlgClose')+'\n'+extract('openStoryNotice')+'\nopenStoryNotice',env);
  g.onChange=()=>{if(!dlg.open && g.notices.length)show(g.notices[0]);};
  function flush(){dlg.dispatchEvent(new Event('close'));while(timers.length)timers.shift()();}
  return {g,dlg,show,opened,flush};
}
for(const lang of ['th','en']) test('EV10 follows Kuman Thong and opens only Weapons after close / '+lang,()=>{
  const {g,dlg,opened,flush}=dialog(lang);
  g.queueNotice(helper);g.grantFaFuen();g.onChange();
  assert.match(dlg.html,lang==='th'?/ถัดไป/:/Next/);
  const next=dlg.button.onclick;
  next();next();flush();
  assert.deepEqual(g.notices,[sword]);
  assert.match(dlg.html,lang==='th'?/ดูอาวุธ/:/View Weapons/);
  next();
  assert.ok(dlg.open);
  const view=dlg.button.onclick;
  view();view();
  assert.deepEqual(opened,[]);
  assert.deepEqual(g.notices,[]);
  flush();
  assert.deepEqual(opened,['weapons']);
  assert.equal(g.weapons.equipped,null);
});
test('X / Escape acknowledge EV10 without opening the bag, a replaced dialog ignores stale actions',()=>{
  const {g,dlg,opened,show,flush}=dialog('th');
  g.grantFaFuen();show(sword);
  assert.match(dlg.html,/modal-corner-close" data-close/);
  const stale=dlg.button.onclick;
  dlg.close();flush();
  assert.ok(g.storySeen['notice:'+sword]);
  assert.deepEqual(opened,[]);
  show(helper);stale();
  assert.ok(dlg.open);
  dlg.button.onclick();flush();
  assert.deepEqual(opened,['lamp']);
});
