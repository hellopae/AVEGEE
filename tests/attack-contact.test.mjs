import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {prepareAttacks,poseRecord,poseFrame} from '../src/combat-sprites.js';
import {poseContactMs,recipeFor} from '../src/battle-fx-map.js';
import {impactSound,BATTLE_SOUNDS} from '../src/battle-sound.js';
import {ultimateStyles} from '../src/battle-ultimate.js';
import {summonContacts} from '../src/summon-motion.js';
import {SFX_NAMES} from '../src/sfx.js';

const source = JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json',import.meta.url))).sprites;
const catalog = prepareAttacks(structuredClone(source));

test('Every crew and boss attack keeps the original six beats, feet and contact clock',()=>{
  for(const [key,base] of Object.entries(source)){
    if(!/^(crew|boss):/.test(key)||!base.modes.attack) continue;
    const rec=poseRecord(catalog,key,'attack'), a=rec.modes.attack;
    assert.ok(existsSync(new URL('../'+rec.src,import.meta.url)),key);
    assert.deepEqual(a.durations,base.modes.attack.durations,key);
    assert.equal(a.frames.length,a.durations.length,key);
    assert.ok(a.frames.every(f=>f>=0 && f<rec.rows*rec.cols),key);
    assert.equal(rec.anchor[0],rec.frameWidth/2,key);
    assert.equal(poseContactMs(a.durations,a.contact),poseContactMs(base.modes.attack.durations),key);
    assert.deepEqual(poseRecord(catalog,key,'hurt').modes.hurt,base.modes.hurt,key);
  }
});
test('Kuro faces right holding the log and hits on the restored wide pose',()=>{
  const rec=poseRecord(catalog,'crew:asia:dam','attack'),a=rec.modes.attack;
  assert.equal(rec.frameWidth,640);
  assert.equal(poseFrame(290,a.frames,a.durations),3);
  assert.ok(!a.frames.includes(2));
  assert.deepEqual(poseRecord(catalog,'crew:asia:dam','idle').modes.idle.frames,[0]);
});
test('Offensive ultimates have a contact sound with a real fallback',()=>{
  for(const [move,style] of Object.entries(ultimateStyles)){
    const sound=impactSound({move});
    if(!['restore','aegis'].includes(style.motif)) assert.ok(BATTLE_SOUNDS[sound.fx],move);
    assert.ok(SFX_NAMES.includes(sound.synth),move);
  }
  assert.equal(impactSound({action:'crew:plerng',recipe:recipeFor('crew:plerng')}).fx,'burst');
  assert.equal(impactSound({move:'wukong'}).fx,'club');
  assert.deepEqual(summonContacts('wukong',[1,2,3,4]),[590,645,700,755]);
  assert.equal(impactSound({recipe:'heal'}).fx,null);
});

test('Multi-hit contacts use the actual beats of the log, short replay and fire volley',async()=>{
  const {recipeContacts}=await import('../src/battle-fx.js');
  assert.deepEqual(recipeContacts('bash_multi',415),[130,270,415]);
  assert.deepEqual(recipeContacts('slash_multi',415,{weapon:'lokishade'}),[130,225]);
  assert.deepEqual(recipeContacts('fire_l',490,{},3),[490,530,570]);
});
