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
import * as first from './helpers/iz4a-points.mjs';
import {roomExit} from '../src/proximity.js';

import * as second from './helpers/iz4b-points.mjs';
import {mirrorHeroSortY,mirrorObstacle,LENS_HOLE} from '../src/mirror-charge.js';
import {TEA_ENTRY,TEA_SEAT_COUNT,teaSeatPoint} from '../src/tea-staff-rest.js';
import {cyberhellTeaPoint,WEST_CANTEEN_ROOM,westServerPoint} from '../src/room.js';
import {teaRoom,niraRunPose,RECOVERY_NIRA_RUN_MS} from '../src/tea-recovery.js';

const contacts={...first.contacts,...second.contacts};
const samples={...first.samples,...second.samples};
const preview=key=>roomBlockout('cyberhell',key,roomBackground('cyberhell',key),'?blockout=1');
for(const key of Object.keys(contacts)){
  const scene=cyberhellRooms[key],p=preview(key);
  const original=wideStationRoom('cyberhell',key)??(key==='tea'?teaRoom('cyberhell'):
    {souls:[],me:[.5,.9],walk:[.2,.65,.8,.94],act:[.5,.7]});
  const room={image:roomBackground('cyberhell',key),exit:roomExit(key,'cyberhell',original),...original};
  const group=key in first.contacts?'IZ4a ':'IZ4b ';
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
      if(key==='canteen' && zone==='west'){
        assert.equal(other.zone,zone);
        assert.deepEqual(other.layers,p.layers);
        assert.equal(other.front,p.front);
        assert.deepEqual(other.rows,p.rows);
        assert.equal(roomFlames(other).patchSrc,roomFlames(p).patchSrc);
      }else assert.equal(other,null);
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
    for(const pt of [room.crew,room.training,room.practice?.approach,room.wake,room.item,
      key==='tea'?p.snap(...room.act):room.act,...room.souls])if(pt)walk(pt);
    if(key==='krata')walk([.42,.74]);
    if(['tarang','ngiw','dab','sawan'].includes(key))walk([.41,.74]);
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
      if(key==='krajok'&&(mirrorObstacle(x,y)||polygonContains(LENS_HOLE,[x,y])))
        assert.fail('walkable lens or mirror at '+[i,j]);
      const foot=key==='krajok'?mirrorHeroSortY(x,y):p.heroDepth(x,y);
      order[j*w+i]=1+depths.filter(d=>d<=foot).length;
    }
    assert.deepEqual(Object.keys(samples[key]).sort(),Object.keys(cuts).sort());
    const bases=mesh(scene).solids.flatMap(obj=>obj.bases);
    const header=JSON.stringify({size:[w,h],image:scene.image.split('?')[0],layers,samples:samples[key],bases})+'\n';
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
    for(const src of [cuts.front,cuts.desk,cuts.left,cuts.counter,cuts.table])if(src)assert.deepEqual(f.parts(src,fail),[]);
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
    original = Image.open(name.split("?")[0]).convert("RGB")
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
                if name == 'img/food-art/interior.webp':
                    # Same red stove as IZ3b, including the orange-red edge of its firebox.
                    assert path == 'img/rooms-wide/west-canteen-hearths-v1.webp'
                    assert (r > 210 and r-b > 80 and g > 50) or (r > 245 and g > 205)
                else:
                    assert warm or cool, (name, left+i, top+j, r, g, b)
                    assert not sheet.getpixel((i+x, j+h))[3], (name, "rim", i, j)
        if name == 'img/food-art/interior.webp':
            # One ember in the shared IZ3b plate also belongs to the lower lip.
            rim = sheet.crop((x,h,x+w,2*h)).getchannel("A")
            assert [(i,j) for j in range(h) for i in range(w)
                    if patch.getpixel((i,j)) and rim.getpixel((i,j))] == [(42,56)]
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

test('IZ4b dab keeps the rune ring clear around the dummy and sorts electric braziers',()=>{
  const p=preview('dab');
  assert.ok(p.clear(.68,.68,.85,.68));
  assert.ok(p.clear(.76,.57,.76,.73));
  assert.ok(!p.inside(.806,.63));
  checkFade('dab','flags',63,300,.55);
  checkFade('dab','dummy',806,309,.55);
  const rack=p.layerDepth({src:roomCuts('dab','cyberhell').rack});
  assert.ok(p.heroDepth(.859,311/535)>=rack);
  assert.ok(p.heroDepth(.887,280/535)<rack);
  checkFade('dab','horns',620,453,.55);
  checkFire('dab',310,8,[4,5,6,7]);
  checkFire('dab',453,8,[6,7]);
});

test('IZ4b lan admits crossings through the stone circle, never through a cradle',()=>{
  const p=preview('lan');
  const at=(x,y)=>[x/1000,y/535];
  for(const [a,b] of [[[610,319],[789,319]],[[788,276],[788,367]],[[781,334],[925,334]]])
    assert.ok(p.clear(...at(...a),...at(...b)),a+' to '+b);
  for(const [x,y] of [[750,290],[691,338],[752,382],[810,390],[860,384],[886,356],
    [680,306],[830,305],[865,318],[647,347],[690,370]])assert.ok(!p.inside(...at(x,y)));
  checkFire('lan',319,19,[13,14,15,16,17,18]);
  checkFire('lan',375,19,[15,16,17,18]);
  checkFire('lan',431,19,[17,18]);
});

test('IZ4b krajok reaches the lit threshold and both sides of the mirror and lens',()=>{
  const p=preview('krajok');
  for(const [x,y] of [[850,171],[766,220],[735,309],[735,355],[769,289],[795,325]])
    assert.ok(p.inside(x/1000,y/535),[x,y].join(','));
  assert.ok(p.clear(.85,171/535,.85,232/535));
  checkFade('krajok','gateposts',766,220,.55);
  checkFire('krajok',235,2,[0,1]);
  checkFire('krajok',360,2,[]);
});

test('IZ4b sawan keeps the approach open and the meditation cushion above the floor',()=>{
  const p=preview('sawan');
  assert.ok(p.inside(.78,.72));
  assert.ok(!p.inside(.855,.576));
  assert.equal(roomFlames(p),null); // enclosed lanterns
  checkFade('sawan','trees',977,376,.45);
  checkFade('sawan','lotus',859,288,.55);
});

test('IZ4b tea routes each guest through the opening in both directions and lets Nira reach the bed',()=>{
  const p=preview('tea'),room=teaRoom('cyberhell');
  assert.equal(roomFlames(p),null);
  assert.ok(!p.inside(...room.act)&&!p.inside(...room.bed));
  for(const point of [room.act,room.bed]){
    const target=p.snap(...point);
    assert.ok(p.clear(...TEA_ENTRY,...target));
    assert.ok(Math.hypot(target[0]-point[0],target[1]-point[1])<.17);
  }
  const seen=new Set();
  for(let seat=0;seat<TEA_SEAT_COUNT;seat++){
    const target=cyberhellTeaPoint(seat);
    assert.deepEqual(target,seat===0?[.27,.57]:seat===12?[.27,.68]:teaSeatPoint(seat));
    assert.ok(Math.hypot(target[0]-room.act[0],target[1]-room.act[1])>.06);
    seen.add(target.join(','));
    let last=TEA_ENTRY;
    for(let i=0;i<=1000;i++){
      const point=cyberhellTeaPoint(seat,1-Math.abs(500-i)/500);
      assert.ok(p.clear(...last,...point),'blocked seat '+seat);
      last=point;
    }
    assert.deepEqual(last,TEA_ENTRY);
  }
  assert.equal(seen.size,TEA_SEAT_COUNT);
  for(let ms=0;ms<=RECOVERY_NIRA_RUN_MS;ms+=10)
    assert.ok(p.inside(...niraRunPose(ms,room).point));
});

test('IZ4b canteen keeps cooks behind the counter and the queue clear of both serving lanes',()=>{
  const p=preview('canteen'),cuts=roomCuts('canteen','cyberhell');
  const counter=p.layerDepth({src:cuts.counter});
  assert.deepEqual(cuts,roomCuts('canteen','west'));
  for(const [x,y] of WEST_CANTEEN_ROOM.cooks){
    assert.ok(!p.inside(x,y));
    assert.ok(p.heroDepth(x,y)<counter);
  }
  for(const lane of [0,1]){
    const pickup=westServerPoint(24,lane);
    for(const point of WEST_CANTEEN_ROOM.spots)assert.ok(p.clear(...point,...pickup));
    assert.ok(p.clear(...pickup,...westServerPoint(110,lane)));
    for(let d=0;d<=110;d++)assert.ok(p.inside(...westServerPoint(d,lane)));
  }
  const acts=[];
  roomFlames(p).queue(acts,{save(){},restore(){},drawImage(){}},{ox:0,oy:0,w:1000,h:535},'sheet',0,'patch',true);
  assert.equal(acts.length,1);
  assert.equal(acts[0].y,p.layerDepth({src:cuts.kitchen}));
  assert.ok(acts[0].y<counter);
  checkFire('canteen',375,1,[]);
  checkFade('canteen','posts',337,425,.55);
});
