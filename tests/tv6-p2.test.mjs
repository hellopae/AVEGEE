import test from 'node:test';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { foeAtlasFace } from '../src/battle-facing.js';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { planCastX, planDash, dashTiming, dashPosition } from '../src/battle-dash.js';
import { assertModuleRelease } from './helpers/release-imports.mjs';

const body = { l:200, r:260, t:400, b:500 };
const boss = { rect:{ l:800, r:1000, t:300, b:640 }, targetSrc:'img/West/zone-boss-west-v2.webp?v=1' };
const far = { rect:{ l:1200, r:1400, t:400, b:600 }, targetSrc:'mob.webp' };

test('A mid-stage Severin bounds the entire cast and dash, even when listed after a distant foe', () => {
  const left = 900 - 154; // left edge of the mirrored idle cell
  const timing = dashTiming({travel:240, contact:220, pose:620});
  for (const zone of ['th','asia','west','cyberhell']) {
    for (const kind of ['dam','guard','taan','plerng','kan','boon','nira']) {
      const ally = { zone, kind };
      const origin = { x:planCastX(body,960,[far,boss],ally), y:20 };
      const delta = planDash(body,boss.rect,8,{...ally,targetSrc:boss.targetSrc});
      assert.ok(origin.x > 0 && origin.x < delta.x);
      assert.equal(origin.x,planCastX(body,960,[boss,far],ally));
      assert.ok(960 + (body.r-body.l)/2 > left);
      for (let t=0; t<=timing.end; t+=4) {
        const {x} = dashPosition(t,delta,timing,origin);
        assert.ok(body.r + x <= left - 8);
        assert.ok(x <= delta.x + 1e-6);
      }
      assert.equal(timing.hit,520);
    }
  }
});

test('Cast uses visible edges, allows a nearer minion, and preserves open centre and crowded slots', () => {
  const ally = {zone:'west',kind:'dam'};
  const cast = (...foes) => planCastX(body,960,foes,ally);
  assert.equal(cast(far),730);
  assert.equal(cast({rect:null}),730);
  const minion = {rect:{...far.rect,l:550,r:610},targetSrc:'mob.webp'};
  assert.ok(cast(boss,minion) < cast(boss));
  assert.ok(cast(boss,minion)+230+44.2 <= 550-8);
  assert.equal(cast({rect:{...far.rect,l:300}}),0);
  assert.ok(cast({rect:{...far.rect,l:260}})<0);
});

test('TV6-P2 versions the stage and its geometry together', () => {
  for (const name of ['ui','battle-dash'])
    assert.match(assertModuleRelease('src/'+name+'.js',undefined,null,{entry:name==='ui'}),name==='ui' ? /-tv6p2-tv6r3-sd5-sd7(?:-fb5b1)?(?:-sf1)?(?:-cb1)?(?:-[a-z0-9]+)*$/ : /-tv6p2-sd5(?:-[a-z0-9]+)*$/);
});

test('An immediate cast takes over the unfinished turn step once and respects a lethal replay target', async () => {
  const ui = readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
  const walk = ui.slice(ui.indexOf('  const placeCaster ='),ui.indexOf('  const stageStrike ='));
  for (const step of [257,0]) {
    // The boss is already at zero HP in combat but still visible to the caster.
    const target = { ...boss.rect, l:1000, r:1200 };
    let x = -step, now = 0;
    const positions = [];
    const root = {classList:{add(){}}, style:{setProperty(name,value) {
      if (name === 'translate') { x = parseFloat(value); positions.push(700+x); }
    }}};
    const img = {closest:()=>root};
    const measure = () => ({l:670+x,r:730+x,t:400,b:500});
    const stage = {isConnected:true,clientWidth:1920,clientHeight:1080};
    const context = {
      dlg:{querySelector:()=>stage}, dash:null, planCastX, allyImg:()=>img, fxRectSync:measure,
      g:{zone:'west',battle:{foes:[{id:'boss',hp:0}]}},
      skillView:{foes:[{id:'down',hp:0},{id:'far',hp:1},{id:'boss',hp:1}]},
      foeImg:id=>{assert.notEqual(id,'down');return {id,getAttribute:()=>id==='boss'?boss.targetSrc:far.targetSrc};},
      fxRect:async el=>el===img?measure():el.id==='boss'?target:far.rect,
      performance:{now:()=>now}, requestAnimationFrame:fn=>fn(now+=16)
    };
    const walkToCentre = vm.runInNewContext(walk+'\nwalkToCentre',context);
    await walkToCentre('dam',{k:'dam',homeZone:'west'});
    assert.equal(now,480);
    assert.equal(positions[1],700-step);
    assert.ok(positions.every(cx=>cx+44.2<=1100-233-8));
    assert.equal(positions.at(-1),1100-233-8-44.2-100);
  }
});

test('Four zone bosses leave the full gap through idle, recoil and a lethal fall', () => {
  const sprites = JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json',import.meta.url))).sprites;
  const cells = [];
  for (const zone of ['th','asia','west','cyberhell']) {
    const key = 'boss:'+zone+':zone-boss';
    for (const mode of ['idle','hurt','ko']) {
      const rec = sprites[key+':'+mode] || sprites[key];
      for (const frame of rec.modes[mode].frames) {
        cells.push({zone,mode,frame,rec,mirror:foeAtlasFace(key,mode,frame)===-1});
      }
    }
  }
  const script = `
import sys,json
from PIL import Image
images={}
edges=[]
for cell in json.load(sys.stdin):
    r=cell['rec']
    if r['src'] not in images:
        images[r['src']]=Image.open(r['src']).convert('RGBA').getchannel('A').point(lambda v:255 if v>40 else 0)
    w,h,c,i=r['frameWidth'],r['frameHeight'],r['cols'],cell['frame']
    l,_,right,_=images[r['src']].crop((i%c*w,i//c*h,i%c*w+w,i//c*h+h)).getbbox()
    edges.append(w-right if cell['mirror'] else l)
print(json.dumps(edges))`;
  const edges = JSON.parse(execFileSync('python3',['-I','-c',script],{
    cwd:new URL('../',import.meta.url),input:JSON.stringify(cells)
  }));
  cells.forEach(({zone,mode,frame,rec},i)=>{
    const targetSrc = zone==='th' ? 'zone-boss.webp' : 'zone-boss-'+zone+'.webp';
    const rect = {l:880,r:920,t:0,b:rec.bodyHeight};
    const ally = {kind:'dam',zone,targetSrc,falls:mode==='ko'};
    const stop = planDash(body,rect,8,ally);
    const edge = 900 - rec.anchor[0] + edges[i];
    assert.ok(edge-body.r-stop.x>=8,zone+' '+mode+' '+frame);
  });
});
