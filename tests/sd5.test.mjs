import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {revisedImageUrl} from '../src/asset-preload.js';
import {foeUnits, FOE_TIER} from '../src/battle-foe-size.js';
import {fitBattleSprites, battleSpriteRect} from '../src/battle-scale.js';
import {planDash, dashPosition, dashTiming} from '../src/battle-dash.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path,root));
const targetSrc = 'img/West/boss-tester-west.webp?v=sd5';
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-6, a+' vs '+b);

test('SD5 ships the 25 selected sprites and just the gift illustration under revised URLs',()=>{
  for (const dir of ['sd1','sd-illus']) {
    const prefix = 'art-src/'+dir+'/';
    const paths = readdirSync(new URL(prefix+'img/',root),{recursive:true}).filter(p=>p.endsWith('.webp'));
    if (dir === 'sd1') assert.equal(paths.length,25);
    else assert.ok(paths.includes('z1-events/cut-khunphaen-gift-th.webp'));
    for (const p of paths) {
      const path = 'img/'+p;
      const selected = dir === 'sd1' || p === 'z1-events/cut-khunphaen-gift-th.webp';
      assert.equal(read(path).equals(read(prefix+path)),selected,path);
      assert.equal(revisedImageUrl(path) === path+'?v=sd5',selected,path);
    }
  }
  for (const name of ['art','crew-walk-assets','asset-preload','battle-foe-size','battle-scale','battle-dash','ui','preload'])
    assert.match(assertModuleRelease('src/'+name+'.js',undefined,null,{entry:['ui','preload'].includes(name)}),/-sd5$/);
});

test('SD5 Eirlin matches the fitted summon with a lone hero, normal crew, a guard and a narrow foe slot',async t=>{
  for (const boss of [true,false]) assert.equal(foeUnits(targetSrc,{boss}),FOE_TIER.human);
  for (const zone of ['th','asia','cyberhell']) assert.equal(foeUnits('boss-tester-'+zone+'.webp'),FOE_TIER.bigBoss);
  const pixels = new Uint8ClampedArray(10*10*4).fill(255);
  globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:pixels})})})};
  globalThis.getComputedStyle=()=>({objectPosition:'50% 50%',transform:'none'});
  t.after(()=>{delete globalThis.document;delete globalThis.getComputedStyle;});
  const style=()=>({setProperty(k,v){this[k]=v;}});
  async function fit(keys,width,height) {
    function make(key) {
      const src=key==='foe'?targetSrc:key;
      const el={style:style(),dataset:{crewPick:key},classList:{contains:()=>false,add(){},toggle(){}},
        closest:()=>({}),getBoundingClientRect:()=>({width:18})};
      const im={src,style:style(),naturalWidth:7,naturalHeight:10,complete:true,closest:()=>el,
        classList:{contains:()=>true},getAttribute:()=>src,getBoundingClientRect:()=>({left:0,top:0,
          width:parseFloat(im.style.width)||height*.12,height:parseFloat(im.style.height)||height*.12})};
      return im;
    }
    const crew=keys.map(make), hero=make('you'), foe=make('foe');
    const squad={style:style(),querySelectorAll:()=>crew};
    const stage={isConnected:true,dataset:{},classList:{contains:k=>k==='combat-arena'},
      getBoundingClientRect:()=>({left:0,top:0,width,height}),querySelectorAll:()=>[foe],
      querySelector:s=>s.includes('.fig.you')?hero:s==='.battle-squad'?squad:null};
    assert.ok(await fitBattleSprites(stage));
    return Promise.all([foe,...crew].map(async im=>{const r=await battleSpriteRect(im);return r.b-r.t;}));
  }
  for (const [w,h] of [[1366,768],[390,844],[844,390]]) for (const crew of [[],['kan'],['kan','guard']]) {
    const [enemy]=await fit(crew,w,h);
    const withHelper=await fit([...crew,'summon-eirlin'],w,h);
    near(enemy,withHelper.at(-1));
    near(withHelper[0],withHelper.at(-1));
    if (crew.length) near(enemy,withHelper[1]);
  }
});

test('SD5 dash leaves the intended gap against measured recoil and fall edges, including the sword overlay',()=>{
  const sprites=JSON.parse(read('img/combat-animation-v1/manifest.json')).sprites;
  const keys=['boss:west:boss-tester','boss:asia:zone-boss','foe:char-lupin'];
  const records=keys.map(key=>['idle','hurt','ko'].map(mode=>[mode,sprites[key+':'+mode]||sprites[key]]));
  const edges=JSON.parse(execFileSync('python3',['-I','-c',`
import sys,json
from PIL import Image
def reach(mode,r):
    if not r: return 0
    a=Image.open(r['src']).getchannel('A').point(lambda v:255 if v>40 else 0)
    w,h,c=r['frameWidth'],r['frameHeight'],r['cols']
    def left(i):
        x,y=i%c*w,i//c*h
        return a.crop((x,y,x+w,y+h)).getbbox()[0]
    return (r['anchor'][0]-min(map(left,r['modes'][mode]['frames'])))/r['bodyHeight']
print(json.dumps([[reach(*entry) for entry in row] for row in json.load(sys.stdin)]))
`],{cwd:root,input:JSON.stringify(records)}));
  const source={l:180,r:220,t:300,b:380},target={l:770,r:830,t:310,b:410};
  for (const [i,path] of [targetSrc,'zone-boss-asia.webp','char-lupin.webp'].entries()) {
    const [idle,hurt,ko]=edges[i];
    for (const falls of [false,true]) {
      const left=800-100*(falls?ko:Math.max(idle,hurt));
      const stop=planDash(source,target,8,{targetSrc:path,falls,summonKey:'eirlin'});
      near(left-(200+80*.503+stop.x),8);
      near(source.b+stop.y,target.b);
    }
  }
  const timing=dashTiming({contact:260});
  for (const [swordStyle,normal,trojan] of [['th',335/355,348/355],['asia',327/352,337/352],['west',293/346,310/346],['cyberhell',332/320,337/320]]) {
    for (const weapon of [null,'trojan']) {
      const delta=planDash(source,target,8,{targetSrc,swordStyle,weapon});
      const hit=dashPosition(timing.hit,delta,timing);
      near(800-100*edges[0][1]-(200+hit.x+80*(weapon?trojan:normal)),8);
      assert.deepEqual(dashPosition(timing.end,delta,timing),{x:0,y:0});
    }
  }
});
