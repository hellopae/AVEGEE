import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.fetch = async () => ({ok:false});
globalThis.Image = class {
  get naturalWidth() { return this.path.includes('vertical') ? 896 : 1024; }
  get naturalHeight() { return this.path.includes('vertical') ? 400 : 256; }
  set src(path) { this.path = path; queueMicrotask(() => this.onload?.()); }
};
const {artUrl, bindZone, drawCrewWalk} = await import('../src/art.js');
const {actorWalkMotion} = await import('../src/scene.js');
const {workerRow, WORKER_ROW_V2} = await import('../src/workers.js');
const cast = ['taan','plerng','dam','kan','boon','guard','nira'];

test('city walking follows displacement and retains heading at exact diagonals', () => {
  const a = {x:0,y:0};
  assert.equal(actorWalkMotion(a, 0).moving, false);
  a.y += 8;
  assert.equal(actorWalkMotion(a, 8).direction, 'down');
  a.y -= 7;
  assert.equal(actorWalkMotion(a, 15).direction, 'up');
  a.x += 3; a.y += 3;
  assert.equal(actorWalkMotion(a, 24).direction, 'up');
  a.x -= 5;
  assert.equal(actorWalkMotion(a, 31).direction, 'left');
  a.x += 60;
  assert.equal(actorWalkMotion(a, 42).moving, false);
});

test('both vertical rows resolve for seven characters across four zones and draw each phase', async () => {
  const calls = [];
  const ctx = {beginPath(){}, ellipse(){}, fill(){}, save(){}, restore(){}, translate(){}, scale(){},
    drawImage(im,...args){ calls.push([im.path,...args]); }};
  for (const zone of ['th','asia','west','cyberhell']) {
    bindZone(() => zone);
    for (const who of cast) {
      const key = 'crew-' + who;
      const path = `img/crew-walk-vertical/${zone}/${who}.webp`;
      assert.equal(artUrl(key + '-walk-vertical'), path);
      drawCrewWalk(ctx, key, 50, 100, 50, 0, -1, 'up');
      await Promise.resolve();
      for (const [direction, top] of [['down',0], ['up',200]]) {
        for (let phase=0; phase<4; phase++) {
          assert.ok(drawCrewWalk(ctx, key, 50, 100, 50, phase * 14, -1, direction));
          assert.deepEqual(calls.at(-1), [path,phase*224,top,224,200,22,50,56,50]);
        }
      }
      drawCrewWalk(ctx, key, 50, 100, 50, 0, -1, 'left');
      await Promise.resolve();
      calls.length = 0;
      assert.ok(drawCrewWalk(ctx, key, 50, 100, 50, 0, -1, 'left'));
      assert.ok(calls.every(([src]) => !src.includes('vertical')));
    }
  }
});

test('workers already route vertical movement to dedicated rows', () => {
  for (const heading of ['down','up']) {
    assert.equal(workerRow({moving:true,heading}, true), WORKER_ROW_V2[heading]);
  }
});
