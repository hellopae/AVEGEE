import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {wideStationRoom} from '../src/room-art-assets.js';
import {roomBackground} from '../src/zone-rooms.js';
import {mesh} from '../src/route-blockout/mesh.js';
import {roomCuts,cyberhellRooms} from '../src/route-blockout/rooms.js';
import {roomBlockout,roomFades} from '../src/route-blockout/room-floor.js';
import {roomFlames} from '../src/route-blockout/room-flames.js';
import {polygonContains,onRoomFloor} from './helpers/room-floor.mjs';
import {contacts,samples} from './helpers/iz4a-points.mjs';
import {roomExit} from '../src/proximity.js';

const preview=key=>roomBlockout('cyberhell',key,roomBackground('cyberhell',key),'?blockout=1');
for(const key of Object.keys(contacts)){
  const scene=cyberhellRooms[key],p=preview(key);
  const original=wideStationRoom('cyberhell',key);
  const room={image:roomBackground('cyberhell',key),exit:roomExit(key,'cyberhell',original),...original};
  const group='IZ4a ';
  const cuts=roomCuts(key,'cyberhell');
  const {width:w,height:h}=p;
  const at=(x,y)=>[(x+.5)/w,(y+.5)/h];

  test(group+key+' requires an explicit preview on the correct painting',()=>{
    assert.equal(p.lit,true);
    assert.equal(roomBlockout('cyberhell',key,room.image,'?blockout=1&light=0').lit,false);
    for(const q of ['','?light=1','?blockout=0','?blockout=2'])
      assert.equal(roomBlockout('cyberhell',key,room.image,q),null);
    for(const zone of ['asia','west','th']){
      const other=roomBlockout(zone,key,room.image,'?blockout=1');
      assert.equal(other,null);
    }
    assert.equal(roomBlockout('cyberhell',key,'other.webp','?blockout=1'),null);
  });

  test(group+key+' connected floor and clearance around the projected bases',t=>{
    const grid=new Uint8Array(w*h);
    let count=0,old=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const pt=at(x,y);
      if(onRoomFloor(room.walk,pt))old++;
      if(p.inside(...pt)){grid[y*w+x]=1;count++;}
    }
    t.diagnostic(old+' legacy, '+count+' preview');
    assert.ok(count>=old);
    const [rx,ry]=scene.foot;
    for(const obj of mesh(scene).solids)for(const base of obj.bases){
      const xs=base.map(a=>a[0]),ys=base.map(a=>a[1]);
      const right=Math.max(...xs),bottom=Math.max(...ys);
      for(let y=Math.min(...ys);y<bottom;y++)for(let x=Math.min(...xs);x<right;x++){
        if(!polygonContains(base,[x,y]))continue;
        for(let j=Math.max(0,y-ry);j<=Math.min(y+ry,h-1);j++)
          for(let i=Math.max(0,x-rx);i<=Math.min(x+rx,w-1);i++)
            if(grid[j*w+i])assert.fail(obj.id+' overlaps feet at '+[i,j]);
      }
    }
    const queue=[];
    function visit(i){if(grid[i]===1){grid[i]=2;queue.push(i);}}
    visit(Math.floor(room.me[1]*h)*w+Math.floor(room.me[0]*w));
    for(const i of queue){
      if(i%w)visit(i-1);
      if(i%w<w-1)visit(i+1);
      visit(i-w);visit(i+w);
    }
    assert.equal(queue.length,count);
  });

  test(group+key+' steps reach bases, stations, keeper, spirits and exit',()=>{
    let from=room.me;
    function walk(to){
      assert.ok(p.inside(...to),key+' '+to);
      for(const next of [...p.route(from,to),to]){
        assert.ok(p.clear(...from,...next),key+' '+from+' -> '+next);
        from=next;
      }
    }
    assert.ok(contacts[key].length>=10);
    for(const [x,y] of contacts[key]){
      walk(at(x,y));
      assert.ok(!p.inside(...at(x,y+1)),key+' edge '+[x,y]);
    }
    for(const pt of [room.crew,room.training,room.act,...room.souls])if(pt)walk(pt);
    if(key==='krata')walk([.42,.74]);
    if(['tarang','ngiw'].includes(key))walk([.41,.74]);
    walk([room.exit.x,room.exit.y]);
  });

  test(group+key+' original cut colors, open gaps and no opaque scenery under foreground feet',()=>{
    const depth=([name,src])=>name==='front'?p.frontDepth??Infinity:p.layerDepth({src});
    const layers=Object.entries(cuts).sort((a,b)=>depth(a)-depth(b));
    const depths=layers.map(depth);
    const order=Buffer.alloc(w*h),removed=Buffer.alloc(w*h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const [x,y]=at(i,j);
      if(!p.inside(x,y)){
        if(onRoomFloor(room.walk,[x,y]))removed[j*w+i]=255;
        continue;
      }
      const foot=p.heroDepth(x,y);
      order[j*w+i]=1+depths.filter(d=>d<=foot).length;
    }
    assert.deepEqual(Object.keys(samples[key]).sort(),Object.keys(cuts).sort());
    const bases=mesh(scene).solids.flatMap(obj=>obj.bases);
    const header=JSON.stringify({size:[w,h],image:scene.image,layers,samples:samples[key],bases})+'\n';
    execFileSync('python3',['tests/helpers/iz3a-cuts.py'],{
      cwd:new URL('../',import.meta.url),input:Buffer.concat([Buffer.from(header),order,removed]),
    });
  });
}

function checkFade(key,name,x,y,opacity){
  const p=preview(key),fade=roomFades(p),cuts=roomCuts(key,'cyberhell');
  const fail=()=>assert.fail('unexpected canvas readback');
  for(let i=0;i<32;i++){
    const u=i<16?x:500,v=i<16?y:360;
    assert.ok(p.inside(u/1000,v/535));
    const f=fade(i*20,{ox:0,oy:0,w:1000,h:535},u,v,55,p.heroDepth(u/1000,v/535),fail);
    for(const src of [cuts.front,cuts.desk,cuts.left,cuts.counter])if(src)assert.deepEqual(f.parts(src,fail),[]);
    const parts=f.parts(cuts[name],fail);
    if(i===15)assert.deepEqual(parts,[{opacity}]);
    if(i===31)assert.deepEqual(parts,[]);
  }
  // Even a paused clock must settle immediately under reduced motion.
  for(const [u,v,expected] of [[x,y,[{opacity}]],[500,360,[]]]){
    const f=fade(620,{ox:0,oy:0,w:1000,h:535},u,v,55,p.heroDepth(u/1000,v/535),fail,true);
    assert.deepEqual(f.parts(cuts[name],fail),expected);
  }
}

function fireFrame(key,time,y){
  const fx=roomFlames(preview(key)),acts=[],calls=[];
  const ctx={save(){},restore(){},fillRect(){},drawImage(img,u,v,w,h){
    if(img==='atlas' && w!==120){
      if(v)assert.equal(this.globalCompositeOperation,'destination-out');
      calls.push([v?'rim':'patch',u/w]);
    }else if(img==='atlas'||v===576||v===696)calls.push(['flame',u/120]);
  }};
  const box={ox:0,oy:0,w:1000,h:535};
  fx.backdrop(ctx,box,'sheet','atlas');
  fx.queue(acts,ctx,box,'sheet',time,'atlas',true);
  acts.push({y:y/535,fn:()=>calls.push(['hero'])});
  acts.sort((a,b)=>a.y-b.y).forEach(a=>a.fn());
  return calls;
}

function checkFire(key,y,count,front){
  const frame=fireFrame(key,0,y);
  assert.deepEqual(frame,fireFrame(key,0,y));
  assert.notDeepEqual(frame,fireFrame(key,213,y));
  assert.deepEqual(frame.slice(0,count),Array.from({length:count},(_,i)=>['patch',i]));
  const rims=calls=>calls.filter(([kind])=>kind==='rim').map(([,i])=>i).sort((a,b)=>a-b);
  assert.deepEqual(rims(frame),Array.from({length:count},(_,i)=>i));
  assert.deepEqual(rims(frame.slice(frame.findIndex(([kind])=>kind==='hero')+1)),front);
}

test('IZ4a sala demon fades and recovers independently of rails and tables',()=>{
  checkFade('sala','demons',383,449,.55);
  checkFire('sala',227,5,[1,2,3,4]);
  checkFire('sala',449,5,[3,4]);
});

test('IZ4a krata hearth follows the still and the three pots stay behind the actors',()=>{
  checkFade('krata','forge',783,312,.55);
  checkFire('krata',236,8,[3,4,5,6,7]);
  checkFire('krata',312,8,[3]);
  checkFire('krata',402,8,[]);
  assert.equal(fireFrame('krata',0,312).filter(([k])=>k==='flame').length,20);
});

test('IZ4a hearth patches replace luminous pixels only and preserve the painted rim',()=>{
  const plates=[];
  for(const key of Object.keys(contacts)){
    const fx=roomFlames(preview(key));
    if(!fx)continue;
    const tiles=[];
    fx.backdrop({drawImage(_,x,y,w,h,u,v){tiles.push([x,w,h,u,v]);}},
      {ox:0,oy:0,w:1000,h:535},'sheet','atlas');
    plates.push([cyberhellRooms[key].image,fx.patchSrc,tiles]);
  }
  execFileSync('python3',['-c',`
import json, sys
from PIL import Image
for name, path, tiles in json.load(sys.stdin):
    original = Image.open(name).convert("RGB")
    sheet = Image.open(path).convert("RGBA")
    for x, w, h, u, v in tiles:
        left, top = round(u * original.width / 1000), round(v * original.height / 535)
        patch = sheet.crop((x, 0, x+w, h)).getchannel("A")
        assert patch.getbbox(), (path, x)
        for j in range(h):
            for i in range(w):
                if not patch.getpixel((i,j)):
                    continue
                r, g, b = original.getpixel((left+i, top+j))
                warm = (r > 202 and r-b > 96 and g > 54) or (r > 244 and g > 160)
                cool = b > 194 and (g > 151 or (r > 135 and b-g > 40))
                assert warm or cool, (name, left+i, top+j, r, g, b)
                assert not sheet.getpixel((i+x, j+h))[3], (name, "rim", i, j)
`],{cwd:new URL('../',import.meta.url),input:JSON.stringify(plates)});
});

test('IZ4a tarang keeps the disc open and the escort and chained soul clear on all three paths',()=>{
  const p=preview('tarang');
  for(const [x,y] of wideStationRoom('cyberhell','tarang').souls){
    assert.ok(p.clear(x,y,.5,.96));
    const dx=x<.5 ? .035 : -.035;
    assert.ok(p.clear(x+dx,y-.025,.5+dx,.935));
  }
  assert.ok(p.clear(.79,.52,.79,.69));
  checkFade('tarang','beasts',576,433,.55);
  checkFire('tarang',380,31,[25,26,27,28,29,30]);
  checkFire('tarang',467,31,[27,28,29,30]);
});

test('IZ4a ngiw thorn tree and horn fades recover, braziers follow the front spires',()=>{
  const p=preview('ngiw');
  for(const x of [.4,.5,.6])assert.ok(!p.inside(x,235/535));
  assert.ok(!p.inside(.28,387/535));
  assert.ok(p.inside(.28,.74));
  checkFade('ngiw','thorns',760,276,.45);
  checkFade('ngiw','horns',567,467,.55);
  checkFire('ngiw',360,2,[0,1]);
  checkFire('ngiw',490,2,[]);
});

test('IZ4a lokan five separate ice sizes leave the training approach and rear aisle open',()=>{
  const p=preview('lokan');
  const ice=cyberhellRooms.lokan.posts.filter(o=>o.id.startsWith('ice-'));
  assert.equal(ice.length,5);
  for(const [i,x] of [693,722,756,800,858].entries()){
    if(i)assert.ok(ice[i].extrude>ice[i-1].extrude);
    assert.ok(!p.inside(x/1000,323/535));
    assert.ok(p.inside(x/1000,349/535));
    assert.ok(p.clear(x/1000,270/535,x/1000,293/535));
  }
  assert.ok(p.clear(.73,.74,.73,.65));
  checkFade('lokan','ice-5',859,295,.55);
  checkFade('lokan','horns',425,437,.55);
  checkFire('lokan',252,11,[4,5,6,7,8,9,10]);
  checkFire('lokan',437,11,[7,8,9,10]);
  checkFire('lokan',494,11,[9,10]);
});

test('IZ4a only the overlapping horn flame fades, then returns on the next clear frame',()=>{
  const p=preview('lokan'),fx=roomFlames(p),src=roomCuts('lokan','cyberhell').horns;
  const box={ox:0,oy:0,w:1000,h:535};
  const ctx={save(){},restore(){},drawImage(img,u,v,w){
    if(img==='atlas'&&w===120)opacity.push(this.globalAlpha);
  }};
  const opacity=[];
  for(const x of [425,575,null]){
    const acts=[];
    opacity.length=0;
    acts.push({y:p.layerDepth({src}),fn:()=>{if(x)fx.fade(src,.55,x,55);}});
    fx.queue(acts,ctx,box,'sheet',0,'atlas',true);
    acts.sort((a,b)=>a.y-b.y).forEach(a=>a.fn());
    assert.deepEqual(opacity.slice(-2),[x===425 ? .55 : 1,x===575 ? .55 : 1]);
  }
});
