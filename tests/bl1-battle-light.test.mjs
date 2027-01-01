import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mountBattleLight } from '../src/battle-light.js';
import { scenes } from '../src/battle-light-scenes.js';
import { BATTLE_FLOORS } from '../src/battle-floor.js';
import { elements } from '../src/battle-ultimate.js';
import { assertModuleRelease } from './helpers/release-imports.mjs';

const volcano = 'img/map-zone1/battle-volcano-v1.webp';
const target = {x:950,feet:490,h:140};

// A command-recording 2D context. No readback API: an accidental pixel scan fails.
function arena(t, { search='?battlelight=1', picture=volcano, reduced=false }={}) {
  const queue = new Map(), calls = [], nodes = [], motion = {matches:reduced};
  let time=1000, id=0;
  function make(tag) {
    const classes = new Set();
    const el = {
      tag, style:{getPropertyValue:()=>'',setProperty(k,v){this[k]=v;}}, dataset:{}, children:[], isConnected:true,
      classList:{ contains:key=>classes.has(key), toggle:(key,on)=>on?classes.add(key):classes.delete(key), remove:key=>classes.delete(key) },
      setAttribute(){}, matches:()=>false,
      append(child){ this.children.push(child); child.parent=this; },
      remove(){ this.parent.children.splice(this.parent.children.indexOf(this),1); this.isConnected=false; },
    };
    if (tag==='canvas') {
      const ctx = {};
      for (const command of ['clearRect','fillRect','drawImage','translate','scale','rotate','transform','save','restore','createRadialGradient','createLinearGradient'])
        ctx[command]=(...args)=>{
          calls.push({el,command,args,fill:ctx.fillStyle,alpha:ctx.globalAlpha,blend:ctx.globalCompositeOperation});
          return {addColorStop(){}};
        };
      el.getContext=()=>ctx;
    }
    nodes.push(el);
    return el;
  }
  const globals = {
    document:{createElement:make}, location:{search}, performance:{now:()=>time}, matchMedia:()=>motion,
    getComputedStyle:()=>({transform:'none'}), requestAnimationFrame:fn=>{queue.set(++id,fn);return id;},
    cancelAnimationFrame:id=>queue.delete(id),
  };
  for (const [key,value] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>old ? Object.defineProperty(globalThis,key,old) : delete globalThis[key]);
  }
  const world=make('world'), dialog={open:true}, battle={};
  world.style.backgroundImage='url("'+picture+'?v=test")';
  Object.assign(world,{left:25,top:18,clientWidth:1440,clientHeight:900});
  const stage={querySelector:q=>q===':scope > .cam-world'?world:null,closest:()=>dialog};
  const actors=['.fig.you',...Array(3).fill('.battle-squad > [data-crew-pick]'),...Array(3).fill('.fig.foe')].map((role,i)=>{
    const root=make('actor'), img=make('img');
    Object.assign(root,{role,img,left:305+i*134,top:368,width:100,height:140});
    Object.assign(img,{currentSrc:'standing',root});
    root.querySelector=q=>q.includes('img') ? img : q.endsWith('canvas.combat-pose-atlas') ? root.pose : null;
    return root;
  });
  world.querySelectorAll=q=>actors.filter(a=>q.split(',').includes(a.role));
  const sprite=({root:r})=>({l:r.left,r:r.left+r.width,t:r.top,b:r.top+r.height});
  const mount=(target=stage)=>mountBattleLight(target,battle,el=>el.root||el,sprite);
  const tick=ms=>{ time=ms; const callbacks=[...queue.values()];queue.clear();callbacks.forEach(fn=>fn(time)); };
  const find=cls=>nodes.filter(n=>n.className===cls && n.isConnected);
  const light=mount();
  return {light,mount,tick,find,world,stage,actors,dialog,motion,nodes,calls,queue};
}

for (const [name,config] of [['explicit off',{search:'?battlelight=0'}],
  ['master off',{search:'?light=0'}],['duplicate off',{search:'?battlelight=1&battlelight=0'}],['wrong value',{search:'?battlelight=true'}],
  ['master veto',{search:'?battlelight=1&light=1&light=0'}],['unlisted scene',{picture:'img/map-zone1/battle-unknown.webp',search:''}]]) {
  test('BL1 '+name+' issues zero draw commands and adds no nodes or frames', t=>{
    const a=arena(t,config);
    assert.equal(a.light,undefined);
    assert.equal(a.queue.size,0);
    assert.equal(a.world.children.length,0);
    assert.equal(a.nodes.filter(n=>n.tag==='canvas').length,0);
    assert.equal(a.calls.length,0);
  });
}

test('BL1 seven fighters share the world, one cast replaces each foot shadow and follows the live pose', t=>{
  const a=arena(t);
  a.mount(); a.tick(1000);
  assert.equal(a.find('bl-shadow').length,7);
  assert.equal(a.find('bl-rim').length,7);
  assert.match(a.find('bl-style')[0].textContent,/formation-member\.bl-cast::before\s*\{content:none/);
  for (const [i,actor] of a.actors.entries()) {
    assert.ok(actor.classList.contains('bl-cast'));
    const mask=a.find('bl-mask')[i], shade=a.find('bl-shadow')[i];
    assert.equal(shade.parent.parent,a.world);
    assert.equal(mask.parent.parent,actor);
    assert.equal(a.calls.filter(c=>c.el===shade && c.command==='drawImage' && c.args[0]===mask).length,1);
    assert.ok(a.calls.some(c=>c.el===mask && c.command==='drawImage' && c.args[0]===actor.img));
    assert.ok(a.calls.some(c=>c.el===a.find('bl-edge')[i] && c.command==='drawImage' && c.args[0]===mask && c.blend==='destination-out'));
  }
  const count=a.nodes.length, runner=a.actors[0], shadow=a.find('bl-shadow')[0];
  const pos=()=>shadow.style.transform.match(/-?[\d.]+/g).map(Number);
  const [x,y]=pos();
  runner.left+=315; runner.top-=61; a.tick(1016);
  assert.deepEqual(pos(),[x+315,y-61]);
  runner.pose={root:runner,style:{},dataset:{}};
  Object.assign(runner.dataset,{poseMode:'ko',poseFrame:'4'});
  a.tick(1032);
  assert.ok(a.calls.some(c=>c.command==='drawImage' && c.args[0]===runner.pose));
  assert.equal(a.nodes.length,count);
  assert.equal(a.queue.size,1);
});

test('BL1 stable reduced light, no impact, redraw or breathing on a held pose', t=>{
  const a=arena(t,{reduced:true});
  a.tick(1000);
  const size=a.calls.length, fire=a.find('bl-fire')[0], alpha=fire.style.opacity;
  a.light.hit('thor',[target]);
  for(const n of [1080,1200,1777,5000]) {
    a.tick(n);
    assert.equal(fire.style.opacity,alpha);
    assert.equal(a.find('bl-impact')[0].style.opacity,'0.000');
  }
  assert.equal(a.calls.length,size);
});

test('BL1 fallback tilt leaves the ground projection on the original foot pivot',t=>{
  const a=arena(t), actor=a.actors[0];
  const shadow=a.find('bl-shadow')[0];
  a.tick(1000);
  const initial=shadow.style.transform;
  // A 100 x 140 box rotates anticlockwise around (50,140). Its bounding
  // rectangle moves, but the world-space foot at (355,508) stays still.
  const angle=84*Math.PI/180;
  actor.matches=()=>true;
  actor.offsetWidth=100;
  actor.left=355-50*Math.cos(angle)-140*Math.sin(angle);
  actor.top=508-140*Math.cos(angle)-50*Math.sin(angle);
  actor.style.getPropertyValue=k=>({'--formation-foot':'140px','--formation-head':'0px','--formation-mid':'50px'})[k];
  Object.assign(actor.img,{offsetLeft:0,offsetTop:0,offsetWidth:100,offsetHeight:140});
  Object.defineProperty(globalThis,'getComputedStyle',{configurable:true,value:()=>({rotate:'-84deg',transform:'none'})});
  a.tick(1100);
  assert.equal(shadow.style.transform,initial);
  assert.ok(a.calls.some(c=>c.el===shadow && c.command==='rotate' && c.args[0]===-angle));
});

test('BL1 local elemental spill, stronger ultimate, rate limit survives repaint, smooth recovery by 540 ms', t=>{
  const a=arena(t), masks=a.find('bl-mask'), fire=a.find('bl-fire')[0];
  a.tick(1000);
  const initial=fire.style.opacity;
  a.light.hit('fire_m',[target]); a.tick(1080);
  const fills=(mask,color)=>a.calls.filter(c=>c.el===mask && c.command==='fillRect' && c.fill===color);
  assert.ok(fills(masks[5],elements.fire[0]).length);
  assert.equal(fills(masks[0],elements.fire[0]).length,0);
  const normal=+masks[5].style['--light-alpha'];
  assert.ok(normal>0);
  a.world.isConnected=false; a.tick(1090); a.world.isConnected=true;
  const next=a.mount();
  next.hit('ice',[target]); a.tick(1100);
  const mask=a.find('bl-mask').at(-2), impact=a.find('bl-impact').at(-1);
  assert.equal(fills(mask,elements.frost[0]).length,0);
  const peak=+impact.style.opacity;
  a.tick(1350);
  assert.ok(+impact.style.opacity>0 && +impact.style.opacity<peak);
  a.tick(1540);
  assert.equal(+impact.style.opacity,0);
  assert.notEqual(a.find('bl-fire').at(-1).style.opacity,initial);
  next.hit('thor',[target]); a.tick(1620);
  assert.ok(fills(mask,elements.lightning[0]).length);
  assert.ok(+mask.style['--light-alpha']>normal);
  a.motion.matches=true; a.tick(1640);
  assert.equal(+impact.style.opacity,0);
});

test('BL1 a burst of hits yields at most three peaks in one second, stop also forgets the pulse',t=>{
  const a=arena(t), flash=a.find('bl-impact')[0];
  let peaks=0;
  for(let i=0;i<100;i++) {
    a.tick(1000+i*10);
    if (+flash.style.opacity===1) peaks++;
    a.light.hit('ice',[target]);
  }
  assert.equal(peaks,3);
  a.light.stop(); assert.equal(a.queue.size,0);
  a.mount(); a.tick(2000);
  assert.equal(+a.find('bl-impact').at(-1).style.opacity,0);
});

test('BL1 cover crop tracks the same lavafall on a narrow viewport',t=>{
  const a=arena(t);
  for (const [w,h] of [[1440,900],[390,844],[1600,700]]) {
    const start=a.calls.length;
    a.world.clientWidth=w; a.world.clientHeight=h;
    a.tick(1000+start);
    const draws=a.calls.slice(start).filter(c=>c.el===a.find('bl-fire')[0]);
    const origin=draws.findIndex(c=>c.command==='translate');
    const scale=Math.max(w/1672,h/941);
    assert.deepEqual(draws[origin].args,[(w-1672*scale)/2,(h-941*scale)/2]);
    assert.deepEqual(draws[origin+1].args,[scale,scale]);
    assert.ok(draws.some(c=>c.command==='translate' && c.args[0]===657 && c.args[1]===296));
  }
});

test('BL1 releases frame, ground, rims and old-shadow suppression on dialog close or replacement',t=>{
  const a=arena(t); a.tick(1000); a.dialog.open=false; a.tick(1020);
  const clean=()=>{
    assert.equal(a.stage._battleLight,undefined);
    assert.equal(a.world.children.length,0);
    assert.equal(a.queue.size,0);
    assert.ok(a.actors.every(r=>!r.children.length && !r.classList.contains('bl-cast')));
  };
  clean();
  a.dialog.open=true; a.mount(); a.world.isConnected=false; a.tick(1050); clean();
});

test('BL1 release aliases resolve to one version and the module never reads pixels',()=>{
  const html=readFileSync('index.html','utf8');
  assertModuleRelease('src/ui.js',html,null,{entry:true});
  for (const file of ['battle-fx','battle-light']) assertModuleRelease('src/'+file+'.js',html,'src/ui.js');
  assertModuleRelease('src/battle-light-scenes.js',html,'src/battle-light.js');
  assert.doesNotMatch(readFileSync('src/battle-light.js','utf8'),/getImageData/);
});

test('BL3 every battle floor has bounded sources and reflections in original image pixels',()=>{
  assert.deepEqual(Object.keys(scenes).sort(),Object.keys(BATTLE_FLOORS).sort());
  for (const [key,{w,h}] of Object.entries(BATTLE_FLOORS)) {
    const {points,gain,day}=scenes[key];
    assert.ok(points.length && gain>0 && gain<=(day ? .45 : 1),key);
    for (const {x,y,r,fx,fy,rx,ry} of points) {
      assert.ok(x>=0 && x<w && y>=0 && y<h && r>0,key);
      assert.ok(fx>=0 && fx<w && fy>=0 && fy<h && rx>0 && ry>0,key);
    }
  }
});

for (const picture of Object.keys(BATTLE_FLOORS)) {
  test('BL3 default on, one shadow per actor, stationary reduced motion and full cleanup '+picture,t=>{
    const a=arena(t,{search:'',picture,reduced:true});
    a.tick(1000);
    const layers=[...a.find('bl-fire'),...a.find('bl-steady')];
    assert.match(a.find('bl-style')[0].textContent,/mix-blend-mode:color-dodge/);
    assert.equal(layers.length,new Set(scenes[picture].points.map(p=>p.tone==='fire')).size);
    assert.ok(layers.every(el=>el.parent===a.world));
    const centers=a.calls.filter(c=>layers.includes(c.el) && c.command==='translate');
    for (const p of scenes[picture].points)
      assert.ok(centers.some(c=>c.args[0]===p.x && c.args[1]===p.y &&
        c.el.className===(p.tone==='fire'?'bl-fire':'bl-steady')));
    assert.equal(a.find('bl-shadow').length,a.actors.length);
    for (const shade of a.find('bl-shadow')) {
      assert.equal(a.calls.filter(c=>c.el===shade && c.command==='drawImage').length,1);
      assert.equal(shade.width,scenes[picture].day ? 64 : 128);
    }
    const opacity=()=>a.nodes.map(n=>[n.style.opacity,n.style['--light-alpha']]);
    const before=opacity(), draws=a.calls.length;
    a.light.hit('ice',[target]);
    a.tick(1080); a.tick(2222);
    assert.deepEqual(opacity(),before);
    assert.equal(a.calls.length,draws);
    a.light.stop();
    assert.equal(a.queue.size,0);
    assert.equal(a.world.children.length,0);
    assert.ok(a.actors.every(r=>!r.children.length && !r.classList.contains('bl-cast')));
  });
}

test('BL3 colosseum torch tracks right 51% and independent 210% axes through resize',t=>{
  const a=arena(t,{picture:'img/z4-events/cut-col-gate.webp'});
  for (const [w,h] of [[1440,900],[390,844],[1600,700]]) {
    const start=a.calls.length;
    Object.assign(a.world,{clientWidth:w,clientHeight:h});
    a.tick(1000+start);
    for (const el of [...a.find('bl-fire'),...a.find('bl-steady')]) {
      const draws=a.calls.slice(start).filter(c=>c.el===el);
      const i=draws.findIndex(c=>c.command==='translate');
      const [x,y]=draws[i].args, [sx,sy]=draws[i+1].args;
      assert.ok(Math.abs(x+1.1*w)<1e-6 && Math.abs(y+.51*1.1*h)<1e-6);
      assert.ok(Math.abs(sx*1672-2.1*w)<1e-6 && Math.abs(sy*941-2.1*h)<1e-6);
      if (el.className==='bl-fire') {
        assert.ok(draws.some(c=>c.command==='translate' && c.args[0]===891 && c.args[1]===451));
        assert.ok(Math.abs((x+sx*891)/w-.019)<.001 && Math.abs((y+sy*451)/h-.445)<.001);
      }
    }
  }
});

test('BL3 a runner crosses from lava to mist, changing tint without a pose change or a second cast',t=>{
  const a=arena(t,{picture:'img/frontier-route/battle-border-v1.webp'});
  const edge=a.find('bl-edge')[0], mask=a.find('bl-mask')[0];
  const tint=()=>a.calls.filter(c=>c.el===edge && c.command==='fillRect').at(-1).fill;
  const fire=a.find('bl-fire')[0], steady=a.find('bl-steady')[0];
  a.tick(1000);
  const hot=fire.style.opacity, cool=steady.style.opacity;
  assert.equal(tint(),'#ffc861');
  a.actors[0].left+=721; a.tick(1666);
  assert.equal(tint(),'#a1dcff');
  assert.equal(a.calls.filter(c=>c.el===mask && c.command==='drawImage').length,1);
  const opacity=edge.style['--light-alpha'];
  a.tick(2077);
  assert.equal(edge.style['--light-alpha'],opacity);
  assert.equal(steady.style.opacity,cool);
  assert.notEqual(fire.style.opacity,hot);
  assert.equal(a.find('bl-shadow').length,7);
});

test('BL3 foreground lights colour the edge but a single rear key projects the shadow forward',t=>{
  const a=arena(t,{picture:'img/z1-events/bg-cave-asia.webp'});
  Object.assign(a.world,{clientWidth:1536,clientHeight:864});
  // Feet at (195,620), near the bottom-left lamp. Rear crystal and paper lamp are to its left and right.
  Object.assign(a.actors[0],{left:170,top:498});
  a.tick(1000);
  const shade=a.find('bl-shadow')[0], edge=a.find('bl-edge')[0];
  const casts=a.calls.filter(c=>c.el===shade && c.command==='transform');
  assert.equal(casts.length,1);
  assert.ok(casts[0].args[3]<0 && casts[0].args[2]>0);
  assert.ok(a.calls.some(c=>c.el===edge && c.fill==='#ffda83'));
});

test('BL3 fire spill reaches beyond the ring, survives the 480 ms cloud and fades without repaint',t=>{
  const a=arena(t), flash=a.find('bl-impact')[0];
  const ring=790*.8;
  a.tick(1000); a.light.hit('fire_m',[{...target,lightRadius:430*.8}]);
  a.tick(1080);
  const widths=a.calls.filter(c=>c.el===flash && c.command==='scale').map(c=>2*c.args[0]);
  assert.ok(widths.some(w=>w>ring && w<ring*1.15));
  const calls=a.calls.length;
  a.tick(1490);
  assert.ok(+flash.style.opacity>.15 && +flash.style.opacity<.3);
  a.tick(1540);
  assert.equal(+flash.style.opacity,0);
  assert.equal(a.calls.length,calls);
});

test('FPS46 ambient light survives strike repaint and rebuilds on resize', t=>{
  const a=arena(t);
  a.tick(1000);
  const fire=a.find('bl-fire')[0];
  const draws=()=>a.calls.filter(c=>c.el===fire && c.command==='createRadialGradient').length;
  const initial=draws();
  assert.ok(initial>0);
  a.world.isConnected=false;
  const replacement={...a.world,children:[],isConnected:true};
  const stage={querySelector:()=>replacement,closest:()=>a.dialog};
  a.mount(stage);
  a.tick(1100);
  assert.ok(replacement.children.includes(fire) && fire.isConnected);
  assert.equal(draws(),initial);
  replacement.clientWidth=980;
  a.tick(1200);
  assert.ok(draws()>initial);
  stage._battleLight.stop();
  assert.equal(replacement.children.length,0);
});
