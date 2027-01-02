import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {FOE_TIER, foeUnits, GIANT_FRAMES, giantLayout} from '../src/battle-foe-size.js';
import {fitBattleSprites} from '../src/battle-scale.js';
import {battleBoost} from '../src/character-scale.js';
import {planDash, limitBeastDash} from '../src/battle-dash.js';
import {chargeBurstSpot} from '../src/charge-fx.js';
import {planPlacement} from '../src/battle-menu-layout.js';
import {figureFor} from '../src/talk-stage.js';
import {figureSize} from '../src/talk-stage-view.js';
import {courtKeeper} from '../src/frontier.js';
import {assertModuleRelease, assertStylesheetRelease} from './helpers/release-imports.mjs';

const beasts = {'boss-ryujin-asia':3.2, 'boss-jormungandr-west':3.2,
  'boss-cerberus-west':2.6, 'boss-cerberus-gate-west':2.6, 'guard-cerberus-west':2.6};
const read = path => readFileSync(new URL('../'+path, import.meta.url),'utf8');
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-6, a+' != '+b);

// Independent alpha scan, using the renderer's threshold. The idle picture
// is a standee. Some variants borrow attack or stand still for missing modes.
const art = JSON.parse(execFileSync('python3',['-c',`
from PIL import Image
import json,sys
catalog=json.load(open('img/combat-animation-v1/manifest.json'))['sprites']
def alpha(path):
    return Image.open(path).convert('RGBA').getchannel('A').point(lambda x:255 if x>40 else 0)
out={}
for key in sys.argv[1:]:
    zone='asia' if key.endswith('asia') else 'west'
    folder='z2-events' if zone=='asia' else 'z3-events'
    if key.startswith('hero-'): folder=zone.title()
    if key.startswith('battle-'): folder='summon'
    pic=alpha('img/'+folder+'/'+key+'.webp')
    assert pic.size==(512,512)
    l,t,r,b=pic.getbbox()
    frames={'idle':[[.5*(r-l)/(b-t),1,.5*(r-l)/(b-t),0]]}
    for name,rec in catalog.items():
        if not name.startswith('foe:'+key+':'): continue
        mode=name.split(':')[-1]
        sheet=alpha(rec['src'])
        w,h,c=rec['frameWidth'],rec['frameHeight'],rec['cols']
        ax,ay=rec['anchor']
        frames[mode]=[]
        for i in rec['modes'][mode]['frames']:
            x,y=i%c*w,i//c*h
            x0,y0,x1,y1=sheet.crop((x,y,x+w,y+h)).getbbox()
            frames[mode].append([v/rec['bodyHeight'] for v in (ax-x0,ay-y0,x1-ax,y1-ay)])
    out[key]=dict(box=[l,t,r,b],frames=frames)
print(json.dumps(out))
`,...Object.keys(beasts),'hero-yama-asia','battle-ryujin','battle-jormungandr'],
{cwd:new URL('..',import.meta.url),encoding:'utf8'}));

test('GB1 sizes are per picture, including dialogue with its separate width limit',()=>{
  for(const [key,n] of Object.entries({...beasts,'col-s9':1.85,'col-s10':2,'zone-boss-west':2,
    'boss-orochi-asia':3.6,'boss-loki-west':1.65,'boss-wukong-asia':1.65,'mob-pop':1.1}))
    assert.equal(foeUnits('img/'+key+'.webp?v=gb1'),n);
  assert.equal(FOE_TIER.giant,2);
  assert.equal(FOE_TIER.boss,1.65);
  for(const [key,n] of Object.entries({ryujin:2.8,jormungandr:2.8,thor:1.78,lucifer:1.78,musashi:1}))
    assert.equal(battleBoost('summon-'+key),n);
  for(const [id,n] of Object.entries({ryujin:2.3,jormungandr:2.3,cerberus:2})) {
    const fig=figureFor(id), [l,t,r,b]=art[fig.url.split('/').pop().split('.')[0]].box;
    const rec={el:{naturalWidth:512,naturalHeight:512},box:{x0:l/512,x1:r/512,y0:t/512,y1:b/512}};
    near(figureSize(fig,rec,100).height,n*100);
  }
  assert.equal(figureFor('orochi').unit,1.8);
  const keeper=courtKeeper({zone:'west',cerberusGuarding:()=>true});
  near(keeper.tall*82,210);
  near(keeper.wide,1.8*210/150);
  near(keeper.deep,1.2*210/150);
  assert.match(read('src/scene.js'),/gh = 210 \* CHAR_SCALE_MAP/);
});

// Drive the real asynchronous fitter without a browser. Supply CSS-derived
// arena/slot rectangles and measured alpha extents to its canvas reader.
const element = rect => ({
  dataset:{},style:{setProperty(k,v){this[k]=v;}},
  classList:{contains:k=>k==='combat-arena',add(){},toggle(){}},
  getBoundingClientRect:()=>rect
});
function image(key,root,side=80) {
  return Object.assign(element({left:0,top:0,width:side,height:side}),{
    src:key+'.webp',complete:true,naturalWidth:512,naturalHeight:512,
    getAttribute:()=>key+'.webp', closest:()=>root,
    classList:{contains:cls=>cls==='face-native' ? key.startsWith('battle-') : cls==='face-flip' && key==='boss-ryujin-asia'},
    alpha:art[key]?.box || [140,0,372,512]
  });
}
function canvas(){
  let box;
  return {getContext:()=>({drawImage(im){box=im.alpha;},getImageData(){
    const [l,t,r,b]=box,data=new Uint8Array(512*512*4);
    for(const [x,y] of [[l,t],[r-1,b-1]])data[(y*512+x)*4+3]=255;
    return {data};
  }})};
}
async function fit(key,vw,vh,count,helper){
  const phone=vw<=700, width=vw*(phone?.98:.96)-2, height=vh*(phone?.96:.94)-2;
  const stage=element({width,height,left:0,top:0}), squad=element(), queue=phone?160:220;
  const hud=height-(phone?170:185), plate=phone?54:65;
  const groupW=width*(phone?.76:.42), slot=count===1?width*.24:(groupW-(count-1)*(phone?3:22))/count;
  const row=count>1 ? element({right:width*(phone?.98:.95),bottom:height*(phone?.54:.69)}) : null;
  if(row)row.querySelectorAll=()=>[element({height:plate})];
  const foes=Array.from({length:count},(_,i)=>{
    const root=element({width:slot});
    root.dataset.foeId=String(i+1);
    root.closest=()=>row;
    return image(i?['','crew-taan','crew-dam','crew-nira'][i]:key,root);
  });
  const member=(id,src=id,side)=>{
    const root=element();root.dataset.crewPick=id;
    return image(src,root,side);
  };
  const hero=member('you','hero-yama-asia',phone?width*.15:104);
  const crew=[member('taan'),member('nira'),helper?member('summon-'+helper,'battle-'+helper):member('kan')];
  squad.querySelectorAll=()=>crew;
  stage.isConnected=true;
  stage.querySelectorAll=()=>foes;
  stage.querySelector=sel=>({'.fig.you img:not(.fx)':hero,'.battle-squad':squad,'.foe-group':row,
    '.timeline-next':element({bottom:queue}),'.battle-timeline':element({bottom:queue+20}),
    '.battle-boss-hud':row?null:element({top:hud})})[sel];
  assert.equal(await fitBattleSprites(stage,null,0,{activeKey:'summon-'+helper}),true);
  const adult=parseFloat(crew[0].style.height);
  const layout=foes[0].closest()._giantLimits;
  const [l,t,r,b]=art[key].box;
  near(parseFloat(foes[0].style.height)*(b-t)/512,layout.height);
  for(const other of foes.slice(1)) {
    const im=other.closest();
    assert.ok(!im._giantLimits && parseFloat(other.style.width)>0);
    assert.ok(parseFloat(other.style.width)*232/512<=slot+.01);
  }
  return {adult,layout,queue,hud:row?row.getBoundingClientRect().bottom+parseFloat(row.style['margin-top'])-plate:hud,width,height,crew,hero};
}

for(const [vw,vh] of [[1792,958],[1440,900],[390,844]])test('GB1 every frame and rush at '+vw+'×'+vh,async t=>{
  globalThis.document={createElement:canvas};
  globalThis.getComputedStyle=()=>({transform:'none',bottom:vw===390?((vh*.96-2)*.42)+'px':'auto'});
  t.after(()=>{delete globalThis.document;delete globalThis.getComputedStyle;});
  for(const [key,n] of Object.entries(beasts)){
    const {frames}=art[key];
    if(key!=='guard-cerberus-west')assert.ok(frames.attack && frames.hurt && frames.ko);
    if(n===3.2 || key.includes('gate'))assert.ok(frames.group && frames.heavy);
    for(const count of [1,2,4]){
      const {layout,adult,width,height,hud,queue}=await fit(key,vw,vh,count);
      const {center,feet,height:h,bounds}=layout;
      if(vw===1792)near(h,n*adult);
      assert.ok(h>0 && h<=n*adult+.01);
      if(count===1)t.diagnostic(key+' '+h.toFixed(1)+'px');
      if(count===4 && vw===1792)assert.ok(bounds.r-bounds.l>width*.42/count);
      if(key==='guard-cerberus-west')assert.ok(feet+8<=hud,'fallback KO sinks 8px');
      const rush={x:-2*width,y:-height};
      limitBeastDash(rush,layout);
      for(const [mode,cells] of Object.entries(frames))for(const [left,above,right,below] of cells){
        for(const {x,y} of [{x:0,y:0},rush,{x:layout.maxX,y:layout.maxY}]){
          const label=key+' '+mode+' '+count;
          assert.ok(center+x-left*h>=0 && center+x+right*h<=width,label);
          assert.ok(feet+y-above*h>queue && feet+y+below*h<hud,label);
        }
      }
      const menu=planPlacement({size:{w:168,h:210},hard:[bounds],bounds:{l:6,t:6,r:width-6,b:height-12},
        candidates:[{x:width*.43,y:height*.45},{x:8,y:height*.45}]});
      assert.equal(menu.hardHit,0);
      const {size,x,y}=chargeBurstSpot(center+h*.12,feet-h*.5,feet,adult*.8,height,width);
      assert.ok(size>0 && x-.75*size>=-.01 && x+.75*size<=width+.01);
      assert.ok(y-.715*size>=-.01 && y+.585*size<=height+.01);
      const half=frames.idle[0][0]*h;
      const target={l:center-half,r:center+half,t:feet-h,b:feet};
      const source={l:0,r:adult*.5,t:feet-adult,b:feet};
      for(const kind of ['yama','taan','dam'])for(const falls of [false,true]){
        const delta=planDash(source,target,8,{kind,zone:'asia',targetSrc:key+'.webp',falls,swordStyle:kind==='yama'?'asia':null});
        limitBeastDash(delta,null,center,true);
        for(const [left] of (falls?frames.ko:frames.hurt) || frames.idle)
          assert.ok(source.r+delta.x<=center-left*h-7.99);
      }
    }
  }
  for(const helper of ['ryujin','jormungandr']){
    const key=helper==='ryujin'?'boss-ryujin-asia':'boss-jormungandr-west';
    const base=await fit(key,vw,vh,1), team=await fit(key,vw,vh,1,helper);
    near(team.adult,base.adult);
    assert.equal(team.hero.style.height,base.hero.style.height);
    const im=team.crew[2], root=im.closest(), [l,top,r,b]=im.alpha;
    const height=parseFloat(im.style.height)*(b-top)/512;
    const fitHeight=giantLayout(GIANT_FRAMES[key],team.adult*2.8,team.width*.16,team.height*.688,0,team.width*.46,team.queue+20,team.height).height;
    near(height,fitHeight);
    if(vw===1792)near(height,team.adult*2.8);
    assert.ok(+root.style['z-index']<+team.crew[1].closest().style['z-index']);
    assert.ok(+root.style['z-index']<+team.hero.closest().style['z-index']);
    const scale=parseFloat(im.style.height)/512;
    const cx=parseFloat(root.style.left)+(l+r)/2*scale;
    const feet=parseFloat(root.style.top)+b*scale;
    for(const cells of Object.values(art[key].frames))for(const [left,above,right] of cells){
      assert.ok(cx-right*height>0 && cx+left*height<team.width*.46);
      assert.ok(feet-above*height>team.queue+20);
    }
    t.diagnostic(helper+' helper '+height.toFixed(1)+'px');
  }
});

test('GB1 versioned entry, module aliases and stylesheet',()=>{
  for(const file of ['battle-foe-size','battle-scale','battle-camera','battle-dash','charge-fx','character-scale','frontier','scene','talk-stage','talk-stage-view','ui']){
    const url=assertModuleRelease('src/'+file+'.js',undefined,null,{entry:file==='ui'});
    assert.match(url,/-gb1(?:-|$)/);
    assert.doesNotMatch(url,/-fps\d+.*-gb1/);
  }
  assert.match(assertStylesheetRelease('src/battle-turns.css'),/-gb1/);
  const css=read('src/battle-turns.css');
  assert.match(css,/\.foe-group:has\(\.giant-beast\).*:not\(\.giant-beast\)\{z-index:1\}/);
  assert.match(css,/\.foe-group \.fig\.foe\.giant-beast\{order:1;z-index:0\}/);
});
