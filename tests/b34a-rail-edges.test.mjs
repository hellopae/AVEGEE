import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {routeRow} from '../src/route-geometry.js';
import {dungeonNavigation} from '../src/dungeon-view.js';
import {mesh} from '../src/route-blockout/mesh.js';
import {westCyberhell as area} from '../src/route-blockout/west-cyberhell.js';
import {baked} from '../src/route-blockout/west-cyberhell-baked.js';
import {prepareCyberhell} from '../src/route-blockout/west-cyberhell-view.js';

const {layers,scale:k}=baked,byId=new Map(layers.map(p=>[p.id,p]));
const {solids}=mesh(area);
const pixels=execFileSync('python3',['-c',`
from PIL import Image
import sys
sys.stdout.buffer.write(Image.open(sys.argv[1]).getchannel('A').tobytes())
`,baked.atlas],{maxBuffer:12_000_000});
function alpha(p,x,y){
  const u=Math.round((x-p.x)*k),v=Math.round((y-p.y)*k);
  if(u<0||v<0||u>=p.w*k||v>=p.h*k)return 0;
  return pixels[(p.source[1]*k+v)*baked.bounds[2]*k+p.source[0]*k+u];
}
function first(p,x){
  for(let i=0;i<p.h*k;i++)if(alpha(p,x,p.y+i/k)>=128)return p.y+i/k;
  return Infinity;
}
function at(line,x){
  const i=line.findIndex(([u])=>u>=x);
  if(i<=0)return line[i===0?0:line.length-1][1];
  const [a,b]=line[i-1],[c,d]=line[i];
  return b+(x-a)*(d-b)/(c-a);
}

// Absolute map readings of exposed coping between the columns on zone3-4-v3.
// Keep these separate from the base, model profiles and generated atlas.
const lips={
  'castle-bank':[[261,163],[271,166],[311,190],[320,192],[341,198],[351,201],[371,207],[418,227]],
  'bend-bank':[[446,255],[456,257],[477,260],[487,262],[508,270],[516,275]],
  'basin-bank':[[560,329],[585,341],[617,356],[640,361],[669,364],[692,363],[720,359],
    [748,352],[760,348],[782,335],[800,322],[832,306],[862,299],[883,296],[914,295],[948,297]],
  'castle-front':[[158,211],[166,214],[181,218],[214,226],[252,239],[267,244],[305,256],[319,261]],
  'road-front':[[310,326],[334,332],[353,336],[366,338],[390,343],[405,346],[432,354],[444,359],
    [475,372],[488,378],[500,383],[525,394],[540,400],[571,411],[606,422],[641,428]],
  'river-front':[[665,430],[677,431],[695,431],[726,428],[755,423],[797,411],[857,377],[917,355],[938,351],[956,349]],
  'pavilion-arcade':[[216,296],[239,296],[252,295],[273,292],[284,290],[300,287],[319,280],[325,276]],
  'bridge-lip':[[196,311],[209,313],[221,313],[237,313],[250,313],[270,311],[286,309]],
  'bridge-arcade':[[306,307],[320,304],[332,301],[345,296],[352,293]],
  'ring-north':[[853,130],[867,123],[885,118],[909,117],[919,119],[941,123],[952,128]],
  'ring-south':[[840,173],[861,183],[872,186],[881,188],[902,191],[920,192]],
  'stair-outside':[[979,181],[988,186],[1006,195],[1014,200],[1025,207],[1046,224]],
  'stair-inside':[[946,199],[953,206],[958,208],[976,217],[985,221],[993,225],[1011,237]],
  'stair-west':[[996,269],[1005,262],[1011,257]],
  'stair-east':[[1040,275],[1045,270],[1050,265]],
  'stair-landing':[[1041,308],[1053,311],[1060,314]]
};
test('B34a native WebP follows surveyed rail tops within one unit and preserves open bays',()=>{
  assert.equal(readFileSync(baked.atlas).toString('ascii',12,16),'VP8L');
  assert.deepEqual(Object.keys(lips).sort(),layers.filter(p=>p.stripDepth).map(p=>p.id).sort());
  const misses=[];
  for(const [id,points] of Object.entries(lips))for(const [x,y] of points){
    const top=first(byId.get(id),x);
    if(Math.abs(top-y)>1)misses.push([id,x,y,top]);
  }
  assert.deepEqual(misses,[]);
  assert.equal(alpha(byId.get('river-medallion'),685,435),255);
  assert.equal(alpha(byId.get('river-front'),949,353),0);
  assert.equal(alpha(byId.get('river-front'),949,358),255);
  for(const [id,x,bar,gap,shoe] of [
    ['castle-front',257,241,246,251],['road-front',487,378,383,389],
    ['bridge-arcade',318,306,311,317],['river-front',675,432,436,440],
    ['ring-south',902,192,198,201],['stair-inside',982,221,227,231]
  ])assert.deepEqual([bar,gap,shoe].map(y=>alpha(byId.get(id),x,y)),[255,0,255],id);
});

function projects(face,x,y){
  let hit=false;
  for(let i=0;i<face.length;i++){
    const [u,v,h]=face[i],[a,b,z]=face[(i+1)%face.length];
    const t=v-h,s=b-z,dx=a-u,dy=s-t;
    if((t>y)!==(s>y)&&x<u+dx*(y-t)/dy)hit=!hit;
    const f=Math.max(0,Math.min(1,((x-u)*dx+(y-t)*dy)/(dx*dx+dy*dy||1)));
    if(Math.hypot(x-u-f*dx,y-t-f*dy)<.7)return true;
  }
  return hit;
}

test('B34a every four units across all solids: projection, open floor, base and sorted depth',()=>{
  assert.deepEqual(layers.map(p=>p.id),solids.map(s=>s.id));
  let faces=0,depths=0;
  for(const [i,p] of layers.entries()){
    const solid=solids[i];
    if(!p.stripDepth)assert.equal(p.depth,solid.depth);
    for(let x=p.x;x<p.x+p.w;x+=4){
      if(solid.line){
        const {unit,depths:ds}=p.stripDepth;
        const depth=ds[Math.floor((x-p.x)/unit)],base=at(solid.line,x);
        assert.ok(Math.abs(depth-base)<=2,p.id);
        const lip=first(p,x);
        assert.ok(Math.abs(lip-at(solid.faces[0].slice(0,solid.line.length).map(([u,v,h])=>[u,v-h]),x))<=1,p.id);
        assert.ok(lip<=base,p.id);
        for(const d of [-8,-4,4,8])assert.equal(depth>=base+d,d<0);
        depths++;
      }
      if(p.tree&&p.id.endsWith('-only'))continue; // original sprite alpha
      for(let y=p.y;y<p.y+p.h;y+=4){
        if(!alpha(p,x,y))continue;
        assert.ok(solid.faces.some(face=>projects(face,x,y)),[p.id,x,y].join());
        faces++;
      }
    }
  }
  assert.ok(faces>3000&&depths>500);
  for(const [x,y] of [[174,151],[181,162],[143,188],[173,198],[221,204],[264,223],
    [307,232],[331,244],[361,278],[394,278],[185,297],[194,302],[219,310],[250,309],
    [279,306],[322,298],[458,305],[473,344],[516,370],[598,397],[662,406],[712,391],
    [790,370],[832,339],[860,344],[903,164],[923,175],[951,189],[978,210],[995,217],
    [1025,237],[1032,256],[1012,284],[1007,303],[967,329],[990,345]]){
    assert.deepEqual(layers.filter(p=>alpha(p,x,y)).map(p=>p.id),[],[x,y].join());
  }
});

const row=routeRow('west:cyberhell');
test('B34a open pavers and stair treads have no projected pixels at four-unit intervals',()=>{
  let checked=0;
  for(const [l,t,r,b] of [
    [168,152,188,179],[161,182,183,211],[225,186,275,201],
    [313,219,351,246],[362,246,398,272],[188,298,199,305],[225,308,251,311],
    [305,299,318,302],[342,288,351,291],[441,279,485,322],
    [472,330,504,363],[535,349,553,374],[603,383,697,400],
    [704,382,758,412],[783,356,808,382],[856,325,877,344],
    [862,153,952,173],[893,181,926,187],[950,186,957,197],
    [972,198,980,211],[985,207,993,215],[1005,218,1017,223],
    [1018,235,1030,244],[1020,246,1046,261],[1011,276,1026,287],
    [994,294,1017,310],[960,323,1010,340],[295,206,304,241],[373,263,400,279],[456,324,471,339],[631,405,721,420]
  ])for(let x=l;x<=r;x+=4)for(let y=t;y<=b;y+=4){
    checked++;
    assert.deepEqual(layers.filter(p=>alpha(p,x,y)).map(p=>p.id),[],[x,y].join());
  }
  assert.ok(checked>900);
});

test('B34a the six wind masks match the source trees, including branch openings',()=>{
  const trees=layers.filter(p=>p.tree&&p.id.endsWith('-only'));
  assert.equal(trees.length,6);
  execFileSync('python3',['-c',`
from PIL import Image
import sys, json
atlas = Image.open(sys.argv[1]).getchannel('A')
for p, sprite in json.load(sys.stdin):
    x, y, w, h = (p[k]*3 for k in 'xywh')
    u, v = (n*3 for n in p['source'])
    image = Image.open(sprite['src']).getchannel('A').resize((sprite['w'],sprite['h']),Image.Resampling.BOX)
    l, t = x-sprite['x'], y-sprite['y']
    assert atlas.crop((u,v,u+w,v+h)).tobytes()==image.crop((l,t,l+w,t+h)).tobytes(), p['id']
    a,b,c,d = image.getbbox()
    assert l<=a and t<=b and l+w>=c and t+h>=d
`,baked.atlas],{input:JSON.stringify(trees.map(p=>[p,row.scenery.layers.find(q=>q.src.endsWith('/'+p.id+'.webp'))]))});
});

const oldImage=globalThis.Image;
globalThis.Image=class {async decode(){}};
const {layout}=await prepareCyberhell(row,dungeonNavigation(row.id));
if(oldImage===undefined)delete globalThis.Image;else globalThis.Image=oldImage;
const {clip}=layout.actorMasks();
function commands(x,y,kind='yama'){
  const map={x:-100,y:-200,w:3344,h:1882},calls=[];
  let painted=0;
  const ctx={save(){},restore(){},resetTransform(){},getTransform:()=>({a:2,d:2,e:-11,f:-27}),
    beginPath(){},fill(){},ellipse(x,y,rx,ry){
      assert.equal(kind,'outline');
      assert.ok(rx>0&&ry>0&&rx>ry);
      assert.equal(this.globalCompositeOperation,'destination-out');
    },
    drawImage(image,u,v,w,h,...dest){
      assert.equal(this.globalCompositeOperation,'destination-out');
      assert.equal(image.src,baked.atlas);
      const p=layers.find(q=>q.source[1]*k===v&&q.source[0]*k<=u&&u<(q.source[0]+q.w)*k);
      assert.ok(p);
      const left=p.x+u/k-p.source[0];
      const expected=[4*left-211,4*p.y-427,4*w/k,4*h/k];
      assert.ok(dest.every((value,i)=>Math.abs(value-expected[i])<1e-6),p.id);
      calls.push({id:p.id,opacity:this.globalAlpha,h:h/k,left,right:left+w/k});
    }};
  const draw=()=>painted++;
  (clip([x/1672,y/941],70,draw,map,true,0,null,kind)??draw)(ctx);
  assert.equal(painted,1);
  return calls;
}

test('B34a no cutout of the west road or camp erases a flame, including the hero outline',()=>{
  const fires=area.posts.filter(p=>p.flame);
  assert.equal(fires.length,34);
  for(const [x,y] of row.ambient.torches){
    if(x*1672>1062||y*941>450)continue;
    assert.ok(fires.some(p=>Math.abs(p.at[0]-x*1672)<4&&Math.abs(p.at[1]-p.flame-y*941)<10),[x,y].join());
  }
  for(const {at:[x,y],flame,id,rings} of fires){
    const bowl=y-flame,p=byId.get(id);
    assert.ok(rings.every(([h],i)=>!i||h>=rings[i-1][0]),id);
    assert.ok(p.flameHeight>=9,id);
    for(let j=0;j<p.flameHeight*k;j++){
      const v=p.y+j/k;
      assert.equal(alpha(p,x,v),255,id+' at '+v);
    }
    let core=0;
    for(let dx=-5;dx<5;dx++)for(let dy=-21;dy< -3;dy++){
      const a=x+dx/k,b=bowl+dy/k;
      if(alpha(p,a,b))core++;
      for(const q of layers){
        if(q===p||q.depth<=y)continue;
        assert.ok(!alpha(q,a,b),id+' under '+q.id);
      }
    }
    assert.ok(core>=108,id);
    for(const [u,v] of [[x,y-6],[x+9,y],[x,y+4]]){
      for(const kind of ['yama','outline']){
        const calls=commands(u,v,kind);
        const draw=calls.find(c=>c.id===id);
        assert.equal(!!draw,v<=y,id);
        if(draw){
          assert.equal(draw.opacity,1);
          assert.equal(draw.h,kind==='outline'?p.flameHeight:p.h);
        }
        if(kind==='outline')assert.ok(calls.every(c=>byId.get(c.id).flameHeight));
      }
    }
  }
});

test('B34a the actual renderer crosses the rail at its local depth, only foliage over Yama fades',()=>{
  for(const p of layers.filter(q=>q.stripDepth)){
    for(let x=p.x+1;x<p.x+p.w-1;x+=4){
      const base=at(area.rails.find(r=>r.id===p.id).line,x);
      for(const delta of [-4,4]){
        const draws=commands(x,base+delta).filter(c=>c.id===p.id&&c.left<=x&&x<c.right);
        assert.equal(draws.length,delta<0?1:0,[p.id,x,base,delta].join());
      }
    }
  }
  for(const [x,y] of [[135,206],[198,220],[288,258],[382,328],[424,329],[588,419],[620,432],[782,423],[827,399],[901,358]]){
    const calls=commands(x,y);
    assert.ok(calls.some(c=>byId.get(c.id).tree&&c.opacity===.4),[x,y].join());
    assert.ok(calls.every(c=>c.opacity===1||byId.get(c.id).tree));
    assert.ok(commands(x,y,'nira').every(c=>c.opacity===1));
  }
});
