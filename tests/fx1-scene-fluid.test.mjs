import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {SCENE_FX,sceneFxFile} from '../src/scene-fluid-fx.js';
import {SCENE_FX_SCENES} from '../src/scene-fx-index.js';
import {makeRoomFx} from '../src/room-fx.js';
import {mountSceneAtmosphere,sceneGroundRect} from '../src/scene-atmosphere.js';
import {setGraphicsMode} from '../src/graphics-setting.js';
import {roomImageBox} from '../src/tea-recovery.js';

const root = fileURLToPath(new URL('../',import.meta.url));
const read = path => readFileSync(root+path,'utf8');
const sceneFile = id => JSON.parse(read(SCENE_FX.scenes+id+'.json'));
const pilotFiles = ['arena-asia','th-krata','tea-asia'].map(sceneFile);
const layout = {...pilotFiles[0], scenes: Object.assign({}, ...pilotFiles.map(f=>f.scenes))};
const tea = 'img/tea-asia-recovery.webp', pot = 'img/rooms-wide/th-krata-v2.webp', arena = 'img/theme-v4/arena-asia.webp';

test('FX1 masks are inside both versions of the art, exclude foreground cuts and sample only fluid colours', () => {
  execFileSync('python3',['-c',`
import json, numpy as np
from pathlib import Path
from PIL import Image
files = [json.load(open('img/scene-fx/scenes/'+n+'.json')) for n in ('arena-asia','th-krata','tea-asia')]
layout = files[0]
for key, scene in [(k,v) for f in files for k,v in f['scenes'].items()]:
    im = Image.open(key)
    assert list(im.size) == scene['size']
    rgb = np.asarray(im.convert('RGB'), dtype=int)
    union = np.zeros(rgb.shape[:2], bool)
    blends = {}
    for p in scene['pieces']:
        x,y,w,h = p['rect']
        assert x >= 0 and y >= 0 and x+w <= im.width and y+h <= im.height
        mask = Image.open(layout['masksDir']+p['mask']+'.webp')
        assert mask.size == (w,h)
        a = np.array(mask.getchannel('A')) > 0
        assert a.sum() > 40
        r,g,b = rgb[y:y+h,x:x+w][a].T
        if 'krata' in key:
            assert ((r >= 222) & (g > 32) & (b < 135) & (g > b)).all(), p['id']
        else:
            assert ((b > 148) & (b > r+16) & (g > r+5)).all(), p['id']
        union[y:y+h,x:x+w] |= a
        same = blends.setdefault(p['blend'],np.zeros_like(union))[y:y+h,x:x+w]
        assert not (same & a).any(), p['id']
        same |= a
        sheet = Image.open(layout['sheetsDir']+p['sheet'])
        assert sheet.size == (p['frameW']*p['frames'],p['frameH'])
    cuts = []
    if 'tea' in key:
        cuts = Path('img/rooms-wide').glob('asia-tea-*-v1.webp')
    if 'krata' in key:
        cuts = ['img/rooms-wide/th-krata-'+s+'.webp' for s in ('front-v5','jars-v3','forge-v4','shed-v4')]
    for path in cuts:
        assert not np.asarray(Image.open(path).getchannel('A'))[union].any(), path
`],{cwd:root});
  assert.deepEqual(layout.scenes[pot], layout.scenes[pot.replace('-v2','')]);
  assert.deepEqual(Object.keys(JSON.parse(read(SCENE_FX.layout)).scenes).sort(), [
    'img/map-zone1/arena-v1.webp', 'img/map-zone1/battle-volcano-v1.webp',
    'img/map-zone1/battle-forest-v1.webp', 'img/map-zone1/battle-ice-v1.webp',
    'img/frontier-route/battle-border-v1.webp', 'img/frontier-route/battle-cave-v1.webp',
    'img/frontier-route/battle-border-23-v1.webp', 'img/frontier-route/battle-border-34-v1.webp',
  ].sort());
});

const zoneRooms = ['sala','krata','dab','lokan-ice-v2','ngiw','lan','krajok','sawan','tarang'];
const expected = [
  ...['th','asia','west','cyberhell'].flatMap(z=>zoneRooms.map(r=>`img/rooms-wide/${z}-${r}`)),
  'img/tea-th-recovery-v2','img/tea-asia-recovery','img/tea-cyberhell-recovery',
                'img/frontier-route/zone1-2-v8/rest-pavilion-interior-three','img/frontier-route/zone2-3-v5/rest-interior','img/frontier-route/zone3-4-v3/rest-interior',
                ...['arena-west','arena-cyberhell','frontier-asia','frontier-th','frontier-cyberhell'].map(n=>`img/theme-v4/${n}`),'img/food-art/interior-th','img/food-art/interior-asia-v1','img/food-art/interior',
];

test('FX2 every room with painted water or lava has masks that keep its own colour and stay off the cut-outs',()=>{
  for(const stem of expected){
    const found=Object.keys(SCENE_FX_SCENES).filter(k=>[stem+'.webp',stem+'-v2.webp'].includes(k));
    assert.ok(found.length,stem);
  }
  execFileSync('python3',['-c',`
import json, subprocess, numpy as np
from PIL import Image
index = json.loads('''${JSON.stringify(SCENE_FX_SCENES)}''')
cuts_of = json.loads(subprocess.run(['node','scripts/room-cutouts.mjs'],capture_output=True,text=True,check=True).stdout)
def union(files, shape):
    u = np.zeros(shape, bool)
    for f in files:
        u |= np.asarray(Image.open(f).getchannel('A')) > 24
    return u
bad = []
for sid in sorted(set(index.values()) - {'arena-asia','th-krata','tea-asia'}):
    data = json.load(open(f'img/scene-fx/scenes/{sid}.json'))
    for key, scene in data['scenes'].items():
        assert index[key] == sid
        im = Image.open(key); assert list(im.size) == scene['size'], key
        rgb = np.asarray(im.convert('RGB'), dtype=int); shape = rgb.shape[:2]
        layers = union(cuts_of.get(key,{}).get('layers',[]), shape)
        front = union(cuts_of.get(key,{}).get('front',[]), shape)
        assert scene['pieces'], sid
        blends = {}
        for p in scene['pieces']:
            x,y,w,h = p['rect']
            assert x >= 0 and y >= 0 and x+w <= im.width and y+h <= im.height, p['id']
            mask = Image.open(data['masksDir']+p['mask']+'.webp'); assert mask.size == (w,h), p['id']
            a = np.asarray(mask.getchannel('A')) > 0
            assert a.sum() >= 30, p['id']
            r,g,b = rgb[y:y+h,x:x+w][a].T
            if p['sheet'].startswith('lava'):
                # the pink channels under the Zone 4 ice room are lava too; neon purple and cyan never pass either test
                ok = (r >= 150) & (r > g) & (r-b >= (35 if sid in ('cyberhell-lokan', 'frontier-cyberhell') else 70))
            else:
                ok = (b > 70) & (b > r+12) & (g >= r-4)
            if ok.mean() < .999: bad.append((p['id'],'colour',round(float(ok.mean()),3)))
            full = np.zeros(shape, bool); full[y:y+h,x:x+w] = a
            if (full & layers).sum(): bad.append((p['id'],'layer cut-out',int((full&layers).sum())))
            if sid.startswith('th-'):
                off = full & (~front if p.get('over') else front)
                if off.sum(): bad.append((p['id'],'front',int(off.sum())))
            else:
                assert not p.get('over'), p['id']
            same = blends.setdefault((p['blend'],bool(p.get('over'))), np.zeros(shape,bool))
            if (same & full).any(): bad.append((p['id'],'overlaps a piece of its blend'))
            same |= full
            sheet = Image.open(data['sheetsDir']+p['sheet']); assert sheet.size == (p['frameW']*p['frames'],p['frameH'])
assert not bad, bad
`],{cwd:root});
});

const noop=()=>{}, flush=()=>new Promise(resolve=>setImmediate(resolve));
const requests=[], canvases=[], frames=new Map();
let reduced=false, seq=0, reads=0;
function canvas(){
  const c={style:{setProperty(k,v){this[k]=v;}},dataset:{},setAttribute:noop,remove(){this.removed=true;},
    width:0,height:0,draws:0,getBoundingClientRect:()=>({left:0,top:0,width:1716,height:917})};
  const ctx=new Proxy({canvas:c,drawImage(){c.draws++;},fillRect(){c.draws++;},createPattern:()=>({}),
    createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
    getImageData(){reads++;assert.fail('fluid must not read pixels');},getTransform:()=>({a:1,d:1,b:0,c:0,e:0,f:0})},
    {get:(t,k)=>t[k]??noop});
  c.getContext=()=>ctx;
  canvases.push(c);return c;
}
Object.assign(globalThis,{
  document:{createElement:canvas,head:{append:noop},hidden:false},
  location:{search:''}, matchMedia:()=>({get matches(){return reduced;}}),
  requestAnimationFrame(fn){frames.set(++seq,fn);return seq;},cancelAnimationFrame:id=>frames.delete(id),
  getComputedStyle:()=>({backgroundImage:'url("'+arena+'")',backgroundPosition:'50% 50%'}),
  fetch:async url=>{requests.push(url);return {ok:true,json:()=>JSON.parse(read(url))};},
  Image:class {
    set src(url){
      requests.push(url);this.url=url;this.complete=true;
      [this.naturalWidth,this.naturalHeight]=layout.scenes[url]?.size??[100,100];
      queueMicrotask(()=>this.onload?.());
    }
    get src(){return this.url;}
  },
});
function room(key, suppressLampGlow=true){
  const [w,h]=layout.scenes[key].size, layers=[];
  const backdrop={width:w,height:h,after(c){layers.unshift(c);}};
  const fx=makeRoomFx({zone:key===tea?'asia':'th',bgSrc:key,room:{suppressLampGlow},reduced:()=>reduced});
  const bg={naturalWidth:w,naturalHeight:h};
  const tick=t=>fx.update(roomImageBox(backdrop.width,backdrop.height,w,h,true),t,{backdrop,bg});
  return {fx,backdrop,tick,live:()=>layers.filter(c=>!c.removed)};
}
function field(context,battle=null){
  const figure={},children=[figure];
  const world={clientWidth:1716,clientHeight:917,isConnected:true,classList:{remove:noop,toggle:noop},
    append:c=>children.push(c),prepend:c=>children.unshift(c),querySelectorAll:()=>[]};
  const state=mountSceneAtmosphere({querySelector:()=>world,closest:()=>null},{zone:'asia',context,battle});
  return {world,state,children,figure,tick(t){for(const [id,fn] of [...frames]){frames.delete(id);fn(t);}}};
}

test('FX1 off keeps the old ground and room commands, no pilot load or layer',async()=>{
  // Warm the existing weather sprite cache once before comparing two mounts.
  location.search='?scenefx=0';
  const warm=room(tea);
  warm.tick(0);warm.tick(100);warm.fx.destroy();
  const totals=[];
  for(const search of ['?scenefx=0', '?x=1&scenefx=0']){
    location.search=search;
    const start=canvases.length, r=room(tea);
    r.tick(0);r.tick(100);
    assert.equal(r.fx.fluid,null);assert.equal(r.live().length,0);
    totals.push(canvases.slice(start).reduce((n,c)=>n+c.draws,0));r.fx.destroy();
    const old=room(pot);assert.equal(old.fx.fluid,null);old.fx.destroy();
    const {state}=field('battle');assert.ok(state.ground);assert.equal(state.groups.size,0);state.destroy();
    await flush();
  }
  assert.equal(totals[0],totals[1]);
  assert.ok(!requests.some(s=>s.startsWith(SCENE_FX.scenes)||s.startsWith(layout.masksDir)||s.startsWith(layout.sheetsDir)));
});

test('FX2 moving water and lava are on by default and only ?scenefx=0 switches them off',()=>{
  for(const search of ['', '?blockout=1', '?scenefx=1']){location.search=search;assert.equal(sceneFxFile(pot+'?v=9'),SCENE_FX.scenes+'th-krata.json');}
  location.search='?scenefx=0';assert.equal(sceneFxFile(pot),null);
  location.search='';assert.equal(sceneFxFile('img/rooms-wide/no-such-room.webp'),null);
});

for(const key of [tea,pot])test('FX1 room depth, motion cap, crop, performance, reduced motion and teardown '+key,async()=>{
  location.search='?scenefx=1';setGraphicsMode('high');
  const before=reads;
  const {fx,backdrop,tick,live}=room(key,key===pot);
  for(let t=0;t<1200;t+=40){tick(t);await flush();}
  const layers=live();
  assert.equal(layers.length,layout.scenes[key].pieces.length);
  assert.equal(fx.layers().lava,null);
  for(const c of layers){
    assert.equal(c.style.zIndex,'0');assert.equal(c.style.pointerEvents,'none');
    assert.ok(c.width<backdrop.width/4&&c.height<backdrop.height/4);
  }
  assert.equal(fx.fluid.tail,layers.at(-1));
  const source=read('src/room.js');
  assert.match(source,/cv.style.zIndex = '1'/);
  assert.match(source,/\(roomFx.fluid\?\.tail \|\| backdrop\).after\(weather\)/);
  const count=canvases.length, fullWidth=layers[0].width;
  let updates=0;
  for(let t=1200;t<2200;t+=5){
    const n=layers[0].draws;tick(t);if(layers[0].draws!==n)updates++;
  }
  assert.ok(updates>20&&updates<=30);assert.equal(canvases.length,count);
  setGraphicsMode('performance');
  for(let t=2200;t<3500;t+=60){tick(t);await flush();}
  assert.equal(live().length,layers.length);
  assert.ok(live()[0].width<fullWidth);
  const first=live()[0];
  let lowUpdates=0;
  for(let t=3500;t<4500;t+=5){
    const n=first.draws;tick(t);if(first.draws!==n)lowUpdates++;
  }
  assert.ok(lowUpdates>0&&lowUpdates<updates);
  backdrop.width=400;
  for(let t=4500;t<5600;t+=60){tick(t);await flush();}
  assert.ok(live().length<layers.length);
  for(const c of live()){
    assert.ok(parseFloat(c.style.left)>=-0.001);
    assert.ok(parseFloat(c.style.left)+parseFloat(c.style.width)<=100.001);
  }
  reduced=true;tick(5700);assert.equal(live().length,0);
  const at=canvases.length;tick(6000);assert.equal(canvases.length,at);
  reduced=false;backdrop.width=layout.scenes[key].size[0];
  for(let t=6100;t<7200;t+=60){tick(t);await flush();}
  const mounted=live();assert.equal(mounted.length,layers.length);
  fx.destroy();assert.equal(live().length,0);
  assert.ok(mounted.every(c=>c.width===1&&c.height===1));
  assert.ok(reads-before<=1,'only the lamp scan every room already does on entry (findLights), never the fluid');
});

for(const context of ['battle','trial'])test('FX1 arena '+context+' stays under figures and releases both blends',async()=>{
  location.search='?scenefx=1';setGraphicsMode('high');
  const before=reads;
  const {state,children,figure,tick}=field(context);
  assert.equal(state.ground,null);
  for(let t=0;t<1200;t+=40){tick(t);await flush();}
  assert.equal(state.stats().fluid.drawn,layout.scenes[arena].pieces.length);
  assert.equal(state.groups.size,2);
  const surfaces=[];
  for(const [blend,{canvas:c}] of state.groups){
    surfaces.push(c);
    assert.ok(children.indexOf(c)<children.indexOf(figure));
    assert.match(c.className,/scene-atmosphere-ground/);
    assert.deepEqual([c.width,c.height],sceneGroundRect(layout.scenes[arena],blend).slice(2));
  }
  const paints=state.stats().fluid.composites;
  reduced=true;tick(1300);tick(1500);assert.equal(state.stats().fluid.composites,paints);
  reduced=false;
  // FX2 (owner: interrogation scenes flow too; performance mode lowers the rate, it does not stop the water): the light trial redraws at 10 a second
  if(context==='trial'){setGraphicsMode('performance');tick(1700);const slow=state.stats().fluid.composites;assert.ok(slow>paints);
    assert.ok([...state.groups.values()].every(g=>!g.canvas.hidden));tick(1750);assert.equal(state.stats().fluid.composites,slow);}
  state.destroy();assert.equal(state.stats().fluid,null);
  assert.ok(surfaces.every(c=>c.removed&&c.width===1));assert.equal(frames.size,0);
  assert.equal(reads,before);
});

test('FX1 reduced on entry, off-screen banks and closing while assets load',async()=>{
  location.search='?scenefx=1';setGraphicsMode('high');
  const start=requests.length;
  reduced=true;
  const r=room(tea);
  r.tick(0);await flush();r.tick(60);
  assert.equal(requests.length,start);
  reduced=false;
  r.backdrop.width=360;
  for(let t=100;t<850;t+=40){r.tick(t);await flush();}
  assert.ok(requests.slice(start).every(url=>!url.includes('tea-asia--')), 'all tea water is beyond the narrow centre crop');
  r.backdrop.width=1672;
  r.tick(900);
  assert.ok(requests.length>start);
  r.fx.destroy();
  await flush();assert.equal(r.live().length,0);
});

test('FX1 a replacement battle world reuses the masked sheets until the last world closes',async()=>{
  location.search='?scenefx=1';setGraphicsMode('high');
  const old=field('battle');
  for(let t=0;t<1000;t+=40){old.tick(t);await flush();}
  const next=field('battle'), at=requests.length;
  old.state.destroy();
  next.tick(1100);
  assert.equal(next.state.stats().fluid.drawn,layout.scenes[arena].pieces.length);
  assert.equal(requests.length,at);
  next.state.destroy();
  assert.equal(frames.size,0);
});

test('FX2: the boss cave and the pavilion keep their lamps when the dialog they replaced closes late; water falls keep the painted colour', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
  const ui = read('../src/ui.js');
  const mounts = ui.match(/mountInteriorFx\([^;]+?,\s*shown\s*=\s*dlgGen;/g) || [];
  assert.equal(mounts.length, 2);
  assert.doesNotMatch(ui, /addEventListener\('close',\s*\(\)\s*=>\s*fx\.destroy\(\),\s*\{\s*once:\s*true\s*\}\)/);
  // the two FX1 pilots (owner-approved look) keep their overlay
  for (const file of readdirSync(new URL('../img/scene-fx/scenes/', import.meta.url)).filter(f => !['arena-asia.json', 'tea-asia.json'].includes(f)))
    for (const scene of Object.values(JSON.parse(read('../img/scene-fx/scenes/' + file)).scenes))
      for (const piece of scene.pieces.filter(p => p.group === 'waterfall')) assert.notEqual(piece.blend, 'overlay', piece.id);
});

test('Changing targets in one fight reuses the visible layers and exactly one animation loop',async()=>{
  location.search='';
  const battle={};
  const old=field('battle',battle);
  for(let t=0;t<1200;t+=40){old.tick(t);await flush();}
  const surfaces=[...old.state.groups.values()].map(g=>g.canvas);
  assert.ok(surfaces.length);
  old.world.isConnected=false;
  const next=field('battle',battle);
  assert.equal(next.state,old.state);
  assert.ok(surfaces.every(c=>next.children.includes(c)));
  assert.equal(frames.size,1);
  next.tick(1300);
  assert.equal(next.state.stats().disposed,false);
  next.world.isConnected=false;
  const other=field('battle',{});
  assert.notEqual(other.state,next.state);
  other.tick(1400);
  assert.equal(next.state.stats().disposed,true);
  other.state.destroy();
  assert.equal(frames.size,0);
});
