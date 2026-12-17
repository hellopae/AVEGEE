import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {imageMeta} from './helpers/image-meta.mjs';
import {castRecord, poseFrame, poseRecord} from '../src/combat-sprites.js';
import {foeCombatKeys, foeModeChain, resolveFoePose} from '../src/foe-combat.js';
import {summonAttack, summonIdle} from '../src/summon-motion.js';
import {bossGuidePoseKey} from '../src/boss-guides.js';

const json = path => JSON.parse(readFileSync(new URL('../'+path,import.meta.url)));
const catalog = json('img/combat-animation-v1/manifest.json').sprites;
const counts = [5,6,6,6,6,4,6];
for (const [i,count] of counts.entries()) {
  const an = 'an'+String(i+7).padStart(2,'0');
  const cast = an==='an10' || an==='an11';
  const mode = cast ? 'cast' : 'idle';
  test('W2 '+an+' sheets match reviewed cells, timings and battle keys', () => {
    const refs = json('docs/art-reviews/2026-12-17-'+an+'/records.json');
    assert.equal(Object.keys(refs).length,count);
    for (const [id,ref] of Object.entries(refs)) {
      const key = id.slice(0,-mode.length-1);
      const rec = catalog[id];
      assert.equal(rec,poseRecord(catalog,key,mode),id);
      for (const prop of ['src','cols','rows','frameWidth','frameHeight','anchor','bodyHeight','face','modes'])
        assert.deepEqual(rec[prop],ref[prop],id+' '+prop);
      const grid = !cast ? [4,1] : an==='an11' ? [3,2] : [6,1];
      const cell = !cast ? [512,512] : key.startsWith('yama:') ? [640,640] : [384,512];
      assert.deepEqual([rec.cols,rec.rows],grid,id);
      assert.deepEqual([rec.frameWidth,rec.frameHeight],cell,id);
      assert.deepEqual(imageMeta(new URL('../'+rec.src,import.meta.url)),{
        format:'webp',width:grid[0]*cell[0],height:grid[1]*cell[1],hasAlpha:true
      },id);
      const {frames,durations,loop,contact} = rec.modes[mode];
      assert.deepEqual(frames,cast?[0,1,2,3,4,5]:[0,1,2,3],id);
      assert.equal(durations.length,frames.length,id);
      let elapsed = 0;
      for (const frame of frames) {
        assert.equal(poseFrame(elapsed,frames,durations,loop),frame,id);
        assert.ok(durations[frame]>0,id);
        elapsed += durations[frame];
      }
      assert.equal(poseFrame(elapsed,frames,durations,loop),cast?5:0,id);
      if (cast) {
        assert.equal(contact,3,id);
        const skill = key.startsWith('crew:') ? 'crew:'+key.split(':')[2] : key==='yama:asia' ? 'fire' : 'ice';
        for (const action of ['atk','fire','ice','hypno','crew:plerng','crew:kan','crew:boon'])
          assert.equal(castRecord(catalog,key,action),action===skill ? rec : null,id+' '+action);
      } else {
        const attack = poseRecord(catalog,key,'attack');
        assert.equal(rec.bodyHeight,attack.bodyHeight,id);
        assert.equal(rec.anchor[1],attack.anchor[1],id);
        assert.equal(rec.anchor[0]-rec.frameWidth/2,attack.anchor[0]-attack.frameWidth/2,id);
        if (key.startsWith('foe:')) {
          const keys = foeCombatKeys('img/'+key.slice(4)+'.webp','th');
          assert.equal(resolveFoePose(catalog,keys,foeModeChain()).rec,rec,id);
          assert.equal(resolveFoePose(catalog,keys,foeModeChain({attacking:true})).rec,attack,id);
        } else assert.equal(key,bossGuidePoseKey({guestGuide:true,homeZone:'west'}));
      }
    }
  });
}

test('W2 borrowed idle faces the same way as the lamp attack, missing sheets retain the standee', () => {
  for (const name of ['wukong','ryujin','jormungandr','lupin']) {
    const pose = summonIdle(name);
    assert.deepEqual(pose,{...summonAttack(name),mode:'idle',face:-1});
    assert.ok(poseRecord(catalog,pose.sheet,'idle').modes.idle.loop);
    const without = {...catalog};
    delete without[pose.sheet+':idle'];
    assert.equal(resolveFoePose(without,[pose.sheet],foeModeChain()),null);
    assert.equal(resolveFoePose(without,[pose.sheet],foeModeChain({attacking:true})).mode,'attack');
  }
});
