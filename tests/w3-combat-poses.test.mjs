import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {imageMeta} from './helpers/image-meta.mjs';
import {castRecord, poseFrame, poseRecord} from '../src/combat-sprites.js';
import {foeCombatKeys, foeModeChain, resolveFoePose} from '../src/foe-combat.js';
import {teamAtlasFace, teamPoseKey} from '../src/battle-facing.js';
import {poseContactMs} from '../src/battle-fx-map.js';
import {skillForActor} from '../src/combat-skills.js';

const json = path => JSON.parse(readFileSync(new URL('../'+path,import.meta.url)));
const catalog = json('img/combat-animation-v1/manifest.json').sprites;
const counts = [2,5,1,6,6,6,6,6,4,6,6];
const seen = new Set();
for (const [i,count] of counts.entries()) {
  const an = i+14, cast = an>=23, mode = cast ? 'cast' : 'idle';
  const refs = json('docs/art-reviews/2026-12-17-an'+an+'/records.json');
  // AN16 supplied one flat record with grid and cell pairs.
  const entries = an===16 ? refs.map(r=>[r.key,r]) : Object.entries(refs);
  assert.equal(entries.length,count);
  for (const [id,ref] of entries) {
    assert.ok(!seen.has(id),id);
    seen.add(id);
    test('W3 AN'+an+' '+id+' matches reviewed art and battle selection', () => {
      const key = id.slice(0,-mode.length-1);
      const rec = catalog[id];
      assert.ok(rec);
      assert.equal(poseRecord(catalog,key,mode),rec);
      assert.equal(rec.src,ref.src ?? ref.path);
      const grid = cast ? [3,2] : [4,1];
      const width = !cast ? 512 : key==='crew:asia:guard' ? 640 : key==='crew:cyberhell:guard' ? 448 : 384;
      assert.deepEqual([rec.cols,rec.rows],grid);
      assert.deepEqual([rec.frameWidth,rec.frameHeight],[width,512]);
      assert.deepEqual([rec.cols,rec.rows],ref.grid ?? [ref.cols,ref.rows]);
      assert.deepEqual([rec.frameWidth,rec.frameHeight],ref.cell ?? [ref.frameWidth,ref.frameHeight]);
      assert.deepEqual(imageMeta(new URL('../'+rec.src,import.meta.url)),{
        format:'webp',width:grid[0]*width,height:grid[1]*512,hasAlpha:true
      });
      assert.deepEqual(rec.anchor,[width/2,484]);
      for (const prop of ['anchor','bodyHeight','face']) assert.deepEqual(rec[prop],ref[prop]);
      const anim = rec.modes[mode];
      assert.deepEqual(anim,ref.modes?.[mode] ?? {frames:ref.frames,durations:ref.durations,loop:ref.loop});
      const {frames,durations,loop,contact} = anim;
      assert.deepEqual(frames,cast ? [0,1,2,3,4,5] : [0,1,2,3]);
      assert.equal(durations.length,frames.length);
      assert.equal(!!loop,!cast);
      let elapsed = 0;
      for (const frame of frames) {
        assert.equal(poseFrame(elapsed,frames,durations,loop),frame);
        assert.ok(durations[frame]>0);
        elapsed += durations[frame];
      }
      assert.equal(poseFrame(elapsed,frames,durations,loop),cast ? 5 : 0);
      if (cast) {
        const skill = skillForActor({k:key.split(':')[2]});
        assert.equal(teamAtlasFace(teamPoseKey(key,mode),mode),1);
        assert.equal(contact,3);
        assert.equal(poseContactMs(durations,contact),an===23 ? 290 : 390);
        for (const action of ['laborJudgment','shadowCleaver','abyssGatebreaker','strike','atk','defend','teamJudgment','gatekeeperStand'])
          assert.equal(castRecord(catalog,key,action),action===skill ? rec : null,action);
      } else {
        const keys = foeCombatKeys(ref.standing ?? 'img/'+key.slice(4)+'.webp','th');
        assert.equal(resolveFoePose(catalog,keys,foeModeChain()).rec,rec);
        const attack = poseRecord(catalog,key,'attack');
        assert.equal(resolveFoePose(catalog,keys,foeModeChain({attacking:true})).rec,attack);
        assert.equal(rec.bodyHeight,attack.bodyHeight);
        assert.equal(rec.anchor[1],attack.anchor[1]);
        assert.equal(attack.anchor[0],attack.frameWidth/2);
      }
    });
  }
}

test('W3 a quest foe without an idle keeps its standing picture and can still attack', () => {
  const keys = foeCombatKeys('img/mob-q-ashsmoke.webp','th');
  assert.equal(resolveFoePose(catalog,keys,foeModeChain()),null);
  assert.equal(resolveFoePose(catalog,keys,foeModeChain({attacking:true})).mode,'attack');
});
