import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { COL_EVENTS } from '../src/z4b-colosseum.js';
import { foeAtlasFace } from '../src/battle-facing.js';
import { scaleEncounter } from '../src/party-balance.js';
import { foeCardPoseStart,foeCardTurnMs,foeContactMs } from '../src/foe-combat.js';
import { createFrontierNavigation } from '../src/dungeon-navigation.js';
import { characterScale,battleTrim } from '../src/character-scale.js';
const {sprites}=JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json',import.meta.url)));
test('Arena move portraits and attack poses match the six featured opponents',()=>{
  for (const n of [4,5,7,8,9,10]) {
    const f=COL_EVENTS.find(e=>e.colBout===n).foe,sk=f.skills[0];
    const mode=[5,7,9].includes(n)?'group':'heavy';
    assert.equal(sk.kind,mode+'Hit');
    assert.equal(sk.image,'img/z4-events/cut-col-s'+n+'.webp');
    assert.ok(existsSync(new URL('../'+sk.image,import.meta.url)));
    const rec=sprites['foe:'+f.sp+':'+mode];
    assert.ok(rec.modes[mode]);
    const start=foeCardPoseStart(rec,mode,1144);
    assert.ok(start+foeContactMs(rec,mode)<foeCardTurnMs(rec,mode,1144,1420));
  }
});
test('Severin only mirrors the idle atlas and Nira is within 8% above Yama',()=>{
  assert.equal(foeAtlasFace('boss:west:zone-boss','idle'),-1);
  assert.equal(foeAtlasFace('boss:west:zone-boss','attack'),1);
  const ratio=characterScale('nira')*battleTrim('nira')/characterScale('yama');
  assert.ok(ratio>1 && ratio<=1.08);
});
test('Extra attendants on large-team rematches do not duplicate the lord',()=>{
  for(const zone of ['th','cyberhell']){
    const battle={zone,kind:'zoneBoss',foes:[{sp:'zone-boss',boss:true,who:'lord',hp:300,maxHp:300,skills:[{id:'lord'}]}]};
    scaleEncounter(battle,7);
    assert.equal(battle.foes.length,3);
    assert.equal(battle.foes.filter(f=>f.sp==='zone-boss').length,1);
    assert.ok(battle.foes.slice(1).every(f=>!f.boss&&!f.skills.length&&f.sp.startsWith('mob-')));
  }
});
test('A tap around a fence takes the inside line and the narrowest bridge stays reachable',()=>{
  const cols=33,rows=19,pt=(x,y)=>[(x+.5)/cols,(y+.5)/rows];
  const ends=[pt(5,8),pt(27,8)];
  function make(height) {
    const runs=[0];let on=false;
    for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
      const road=x!==16 || y>=height;
      if(road!==on){runs.push(0);on=road;}
      runs[runs.length-1]++;
    }
    return createFrontierNavigation({cols,rows,runs},ends,2);
  }
  const nav=make(10),route=nav.path(...ends);
  assert.ok(route.some(p=>p[1]*rows>=11));
  assert.deepEqual(route.at(-1),ends[1]);
  assert.deepEqual(nav.path(ends[0],pt(16,8)),[]);
  assert.deepEqual(make(18).path(...ends).at(-1),ends[1]);
});
test('Reaction sheets and summon attack sheets are present',()=>{
  for(const key of ['spirit-executive-th','spirit-business-th','char-musashi-asia','boss-wukong-asia','boss-hanuman-th']){
    const mode=key.startsWith('spirit')?'hurt':'attack';
    const rec=sprites['foe:'+key+':'+mode];
    assert.ok(rec.modes[mode].frames.length>=2);
    assert.ok(existsSync(new URL('../'+rec.src,import.meta.url)));
  }
});
test('Thai krata/lokan rooms with a spirit draw progress under the name, retain the training ring and omit the countdown',()=>{
  const room=readFileSync(new URL('../src/room.js',import.meta.url),'utf8');
  // the staged spirit block must not end the actor early (that dropped the label/bar) and must not hide the ring
  const staged=room.slice(room.indexOf('const staged = '),room.indexOf('chains(x,y);',room.indexOf('const staged = ')));
  assert.ok(staged.length>500);
  assert.doesNotMatch(staged,/\breturn;\s*\n\s*\}/,'staged block returns before the label and bar');
  assert.match(room,/if \(room\.training && !\['sala','ngiw','dab','sawan'\]\.includes\(def\.k\)\) \{/);
  const after=room.slice(room.indexOf('chains(x,y);',room.indexOf('const staged = ')));
  const tail=after.slice(0,after.indexOf('} });'));
  assert.match(tail,/const p = Math\.min\(1, sl\.progress \/ sl\.need\);/);
  assert.doesNotMatch(staged+tail,/punishmentRemaining|punishmentLevel\(sl\.intensity\)\.name| วิ/);
  assert.match(staged,/barX = mx;/);
  assert.match(staged,/barY = my \+ U \* \.062/);
  assert.match(tail,/barY = labelY \+/);
  assert.match(tail,/rr\(ctx, barX - bw \/ 2, barY, bw \* p,/);
  assert.doesNotMatch(tail,/staged\s*\)?\s*(?:&&|\?)[^\n]*(?:progress|seconds)/,'label/bar must not be gated on staged');
});
