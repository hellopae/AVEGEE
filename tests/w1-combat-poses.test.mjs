import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {imageMeta} from './helpers/image-meta.mjs';
import {castRecord, poseFrame, poseRecord} from '../src/combat-sprites.js';
import {foeCombatKeys, foeModeChain, resolveFoePose} from '../src/foe-combat.js';
import {summonIdle, summonAttack} from '../src/summon-motion.js';

const json = file => JSON.parse(readFileSync(new URL('../'+file,import.meta.url)));
const catalog = json('img/combat-animation-v1/manifest.json').sprites;
const reviews = Array.from({length:6}, (_,i)=>json(`docs/art-reviews/2026-12-17-an0${i+1}/records.json`));

test('W1 all 32 reviewed sheets have the actual WebP grid, cells, foot anchor and timing', () => {
  assert.deepEqual(reviews.map(r=>Object.keys(r).length),[5,6,4,6,6,5]);
  const records = Object.assign({},...reviews);
  assert.equal(Object.keys(records).length,32);
  for (const [id,ref] of Object.entries(records)) {
    const mode = id.split(':').at(-1), key = id.slice(0,-mode.length-1);
    const rec = poseRecord(catalog,key,mode);
    for (const prop of ['src','cols','rows','frameWidth','frameHeight','anchor','bodyHeight','face','modes'])
      assert.deepEqual(rec[prop],ref[prop],id+' '+prop);
    assert.deepEqual(imageMeta(new URL('../'+rec.src,import.meta.url)),{
      format:'webp',width:rec.cols*rec.frameWidth,height:rec.rows*rec.frameHeight,hasAlpha:true
    },id);
    const {frames,durations,loop,contact} = rec.modes[mode];
    assert.deepEqual(frames,mode==='idle'?[0,1,2,3]:[0,1,2,3,4,5],id);
    assert.equal(frames.length,rec.cols*rec.rows,id);
    assert.ok(durations.every(ms=>ms>0),id);
    const total = durations.reduce((a,b)=>a+b,0);
    assert.equal(poseFrame(total,frames,durations,loop),mode==='idle'?0:5,id);
    if (mode==='cast') assert.equal(contact,3,id);
    else if (key.startsWith('foe:')) {
      const keys = foeCombatKeys('img/'+key.slice(4)+'.webp','th');
      assert.equal(resolveFoePose(catalog,keys,foeModeChain()).rec,rec,id);
      assert.equal(resolveFoePose(catalog,keys,foeModeChain({attacking:true})).mode,'attack',id);
    }
  }
});

test('W1 Thai spells require the matching caster, outfit and command', () => {
  for (const [key,action] of [['yama:th','ice'],['crew:th:plerng','crew:plerng'],['crew:th:kan','crew:kan'],['crew:th:boon','crew:boon']]) {
    assert.equal(castRecord(catalog,key,action),catalog[key+':cast']);
    for (const other of ['atk','strike','fire','hypno','defend','crew:dam'])
      assert.equal(castRecord(catalog,key,other),null);
    assert.notEqual(castRecord(catalog,key.replace(':th',':asia'),action),catalog[key+':cast']);
  }
});

test('W1 boss heal and summon casts only play on use, including Signal', () => {
  for (const [id,{stem,skill}] of Object.entries(reviews[5])) {
    const keys = foeCombatKeys('img/'+stem+'.webp','th');
    const pick = (phase,action=skill)=>resolveFoePose(catalog,keys,foeModeChain({attacking:true,skill:{id:action,phase}}));
    assert.equal(pick('use').rec,catalog[id],id);
    assert.equal(pick('use').mode,'cast');
    assert.equal(pick('warn').mode,'attack');
    assert.equal(pick('use','other').mode,'attack');
  }
  assert.equal(resolveFoePose(catalog,['foe:sword-practice-dummy'],foeModeChain()),null);
});

test('W1 lamp helpers face the same way as their attack and keep the standee without idle art', () => {
  for (const key of ['hanuman','musashi','kumanthong','thor','lucifer']) {
    const pose = summonIdle(key), attack = summonAttack(key);
    assert.deepEqual(pose,{...attack,mode:'idle'});
    assert.ok(poseRecord(catalog,pose.sheet,'idle').modes.idle.loop);
  }
  assert.equal(summonIdle('unknown'),null);
});
