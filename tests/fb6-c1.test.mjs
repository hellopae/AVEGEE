import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {roomFloors} from '../src/route-blockout/rooms-baked.js';
import {roomBlockout} from '../src/route-blockout/room-floor.js';
import {survey,roomFlames} from '../src/route-blockout/room-flames.js';
import {BRIDGE_RAILS,bridgeSurface} from '../src/town-bridge-rails.js';
import {railBandSlices,deckY} from '../src/town-bridge-rail-front.js';
import {paved} from '../src/route-blockout/town-floor.js';
import {townView} from '../src/route-blockout/town-view.js';
import {baked} from '../src/route-blockout/courtyard-asia-baked.js';
import {cuts} from '../src/route-blockout/town-asia-baked.js';
import * as sites from '../src/route-blockout/town-asia-bases.js';
import {housePlan,touchesBase} from '../src/route-blockout/town-bases.js';
import {asiaLight} from '../src/route-blockout/town-light-asia.js';
import {applyTownZoneLayout,TOWN_HOUSE_SITES,TOWN_DAIS,TOWN_CREW} from '../src/town-layout.js?v=k1d';
import {daisFloorAt} from '../src/town-dais-geometry.js';
import {mapActorHeight} from '../src/character-scale.js';

const plan=k=>roomBlockout('th',k,roomFloors[k].image,'?blockout=1');
const root=new URL('../',import.meta.url);
const probe=(code,data)=>execFileSync('python3',['-c',code],{cwd:root,input:JSON.stringify(data)});

test('ZA1 every reachable foot cell near the 60 fixtures clears the wall or sorts under the painted cup',()=>{
  const seen=new Set(),pedestals=[];
  for(const [key,list] of Object.entries(survey)){
    const p=plan(key);
    for(const [slot,x,y,w,h,base] of list){
      seen.add(slot);
      const wall=typeof base==='number';
      const layer=p.layers.find(l=>l.src.includes('-'+base+'-v'));
      const cut=base==='front'?p.frontDepth:layer?.y;
      const depth=wall?base:Math.round(cut*p.height);
      assert.ok(Number.isFinite(depth),key+' '+slot);
      if(base!=='front'&&layer&&depth>y)pedestals.push([slot,p.width,p.height,x,y,depth,layer.src]);
      const half=(slot===10?30:Math.ceil(w/2))+11;
      for(let j=y-h-2;j<=Math.max(y+50,depth+2);j++){
        for(let i=x-half;i<=x+half;i++){
          const u=(i+.5)/p.width,v=(j+.5)/p.height;
          if(!p.inside(u,v)||j+.5>depth)continue;
          const at=key+' #'+slot+' '+i+','+j;
          assert.ok(!wall,at);
          assert.ok(p.heroDepth(u,v)<cut,at);
          if(base==='front')assert.ok(j<y-7,at);
        }
      }
    }
  }
  assert.equal(seen.size,60);
  // Depth alone would also pass for a transparent cut. Check that the
  // painted stem is continuous from rim to foot, allowing a sloped centre.
  probe(`
import sys,json
from PIL import Image
for slot,w,h,x,y,d,path in json.load(sys.stdin):
    alpha=Image.open(path).getchannel('A').resize((w,h))
    for row in range(y,d-1):
        assert max(alpha.getpixel((x+i,row)) for i in range(-2,3))>=128,(slot,row)
`,pedestals);
});

test('ZA3 each source cell keeps its aspect at every frame and all three hearths clip multiple flames',()=>{
  for(const key of Object.keys(survey)){
    const fx=roomFlames(plan(key));
    for(let time=0;time<850;time+=43){
      const actions=[],groups=[];
      let frames=0,group=null;
      const ctx={save(){},restore(){group=null;},beginPath(){},fillRect(){},ellipse(){},clip(){groups.push(group=[]);},
        drawImage(_,x,y,w,h,l,t,dw,dh){
          if(y!==576&&y!==696)return;
          frames++;
          assert.ok(Math.abs(dw/dh/(w/h)-1)<=.15,key);
          if(group)group.push(x);
        }};
      fx.queue(actions,ctx,{w:1576,h:842,ox:10,oy:5},{},time);
      actions.forEach(a=>a.fn());
      assert.equal(frames,survey[key].length+(key==='krata'?10:0));
      assert.deepEqual(groups.map(g=>g.length),key==='krata'?[5,3,5]:[]);
      for(const g of groups)assert.ok(new Set(g).size>=3);
    }
  }
});

test('ZA4 no sub-body slivers in the eleven connected grids, including pillar and ice gaps',()=>{
  let total=0;
  assert.equal(Object.keys(roomFloors).length,11);
  for(const key in roomFloors){
    for(const row of plan(key).rows)for(let i=0;i<row.length;i+=2){
      const width=row[i+1]-row[i];
      assert.ok(width+10>=20,key);
      total+=width;
    }
  }
  for(const [x,y] of [[62,302],[66,332],[66,343],[70,355]])assert.ok(!plan('krata').inside(x/1000,y/535));
  assert.ok(!plan('dab').inside(.0775,310.5/535));
  assert.ok(total>=1820408*.97&&total<1820408,total);
});

test('ZA5 both feet on planks through the entire ice arch with no redraw or clipping',()=>{
  const [b]=BRIDGE_RAILS.th;
  assert.deepEqual(railBandSlices(b),[]);
  const view=townView({clip(){assert.fail('deck still masks actor');}},'th');
  for(let x=b.rect[0];x<=b.rect[2];x++){
    const y=deckY(b,x);
    assert.ok(paved(x,y));
    // The old-town fallback shares this painted deck but uses the segment strip.
    for(let j=b.rect[1]+.5;j<b.rect[3];j++)if(paved(x,j)||bridgeSurface('th',x,j)===1){
      view.clip(x,j,40,()=>{});
      for(const dx of [-4,4]){
        const px=(x+dx)*9830/3840-7378,py=j*6554/2560-1024;
        const back=.00079*(px-305)**2-6;
        assert.ok(py>=back&&py<=back+60,[x,j,dx,py-back].join());
      }
    }
  }
});

test('EV5 arrival, saved rail positions, photography and both walking gaps obey the current border mask',async()=>{
  globalThis.location={search:'?blockout=1'};
  globalThis.Image=class{async decode(){}};
  const d=await import('../src/dungeon-view.js?fb6c1');
  for(const id of ['th:asia','asia:west','west:cyberhell']){
    await d.prepareDungeonRoute(id);
    const nav=d.dungeonNavigation(id);
    const moved=[0,0];
    for(let i=0;i<=50;i++){
      const p=i/50,hero=nav.snap(d.dungeonPoint(p,id));
      const nira=d.dungeonFollowerRest(hero,id);
      const guide=d.dungeonGuideRest(hero,nira,[112.46/1672,214.59/941],id);
      for(const a of [guide,nira,d.dungeonCompanionPoint(p,id)]){
        assert.ok(nav.walkable(a),id+' '+p);
        assert.deepEqual(d.dungeonFollowStep(a,[],hero,.025,.001,id),a);
      }
      const next=nav.snap(d.dungeonPoint(Math.min(1,p+.08),id));
      const trail=[hero,nav.snap(d.dungeonPoint(Math.min(1,p+.04),id))];
      for(const [start,gap] of [[nira,.025],[guide,.055]]){
        const q=d.dungeonFollowStep(start,trail,next,gap,.002,id);
        if(q[0]!==start[0]||q[1]!==start[1])moved[start===nira?0:1]++;
        assert.ok(nav.walkable(q)&&nav.clear(start,q),id+' '+p);
      }
    }
    assert.ok(moved.every(n=>n>15),id+' '+moved);
  }
});

test('ZB2 all four Nira posts use the raised shadow pass and the idle pose has contact shade',()=>{
  for(const z of ['th','asia','west','cyberhell']){
    applyTownZoneLayout(z,undefined,true);
    assert.ok(daisFloorAt(...TOWN_CREW.nira,z,TOWN_DAIS),z);
  }
  const scene=readFileSync(new URL('src/scene.js',root),'utf8');
  assert.match(scene,/daisFloorAt\(ax,ay,g.zone,TOWN_DAIS\)[^}]*at\(daisDepthY\(g.zone\),\(\)=>cast\(ax,ay,ah\)\)/);
  assert.match(scene,/if\(idle\)drawContactShadow\(cx,c.x,c.y,crewHeight\);\s*const idleNira=idle&&drawAnimatedSprite/);
});

test('ZB6a actual doorway clears Yama, landing, contact and window follow the wider facade',()=>{
  applyTownZoneLayout('asia',undefined,true);
  const site=TOWN_HOUSE_SITES[0],house=housePlan(site,0,sites);
  assert.ok(site.w*.99>125&&site.w<135);
  assert.ok(site.h*.235>mapActorHeight('yama')*.6);
  assert.ok(touchesBase(house,1920,666)&&touchesBase(house,1998,676));
  assert.ok(!touchesBase(house,1945,690));
  asiaLight.windows((kind,x,y,r,base)=>{
    assert.equal(kind,'lamp');assert.equal(base,687);assert.equal(y,610);assert.equal(x,1951);
  },site,0);
});

test('ZB6b open kitchen remains the same size, has muted tiles and matches its neighbours',()=>{
  probe(`
from PIL import Image
def palette(path):
    im=Image.open(path).convert('RGBA')
    x,y,r,b=im.getchannel('A').point(lambda a:255 if a>=128 else 0).getbbox()
    roof=im.crop((x,y,r,y+(b-y)*4//10))
    samples=[max(rgb)-min(rgb) for *rgb,a in getattr(roof,"get_flattened_data",roof.getdata)() if a>220]
    return im.size,(r-x,b-y),sum(samples)/len(samples)
size,box,tone=palette('img/food-art/canteen-asia.webp')
assert size==(768,640) and 716<box[0]<740 and 570<box[1]<590
neighbours=[palette('img/town-district/house-'+key+'-asia-v3.webp')[2] for key in ['front-one','right-one']]
assert tone<35 and abs(tone-sum(neighbours)/2)<16,(tone,neighbours)
`,{});
});

test('EF2 four reachable court profiles and the under-beam opening',()=>{
  probe(`
import sys,json
from PIL import Image
p=json.load(sys.stdin)
a=Image.open(p['atlas']).getchannel('A')
for key,x,y in [('B-curve',1574,280),('C-low',190,626),('D-low',1461,624),('D-south',1118,833)]:
    l=next(l for l in p['layers'] if l['id']==key)
    u,v=l['source']
    col=a.crop((u+x-l['x'],v,u+x-l['x']+1,v+l['h']))
    assert col.getbbox()[1]+l['y']==y,key
l=next(l for l in p['layers'] if l['id']=='A-road-front')
u,v=l['source']
assert a.getpixel((u+10,v+2)) and not a.getpixel((u+10,v+8))
`,baked);
});

test('EF2 town cap follows painted coping in both the projected and composited pass',()=>{
  for(const [x,y] of [[1237,1106],[1009,657],[1042,687],[988,994],[1115,1050],[3234,1575]]){
    const edge=cuts.some(([d,[a,b]])=>Array.isArray(d)&&a[0]<=x&&x<=b[0]&&
      Math.abs(deckY({path:[a,b]},x)-y)<=1);
    assert.ok(edge,[x,y].join());
  }
  for(const [i,x,y] of [[1,1011,658],[2,986,989],[4,3233,1575]]){
    const s=railBandSlices(BRIDGE_RAILS.asia[i]).find(({rect:[l,,w]})=>x>=l&&x<=l+w);
    assert.ok(Math.abs(deckY({path:s.poly.slice(0,-7)},x)-y)<=1);
  }
});
