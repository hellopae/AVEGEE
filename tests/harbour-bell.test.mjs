import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.location = {search:'?blockout=1'};
globalThis.Image = class {};
const {createGame} = await import('../src/game.js');
const {syncSceneZone} = await import('../src/data.js');
const {prepareTown} = await import('../src/route-blockout/town-floor.js');
const {resetWalk} = await import('../src/walk.js?v=k1d');
const {HARBOUR_BELLS,bellHook,bellApproach} = await import('../src/boatman.js');

for (const [zone,bell] of Object.entries(HARBOUR_BELLS)) {
  test(zone + ' pier leads to the bell within arm’s reach', async () => {
    const g = createGame();
    await prepareTown(zone);
    g.zone = zone;
    syncSceneZone(zone);
    resetWalk();
    g.syncBlocks(true);
    g.zoneTravel.ports[zone] = g.zoneTravel.visited[zone] = true;
    Object.assign(g.player,g.harbourPoint());
    const [x,y] = bellHook(bell);
    assert.ok(g.walkTo(...bellApproach(bell)));
    g.paused = false;
    for (let i=0; i<100 && g.player.tx!=null; i++) g.stepWorld(32);
    assert.equal(g.player.tx,null);
    assert.ok(g.atHarbour());
    assert.ok(Math.abs(x-g.player.x-16)<5);
    assert.ok(Math.abs(y+29-g.player.y+20)<8);
  });
}

const {bellArmPose,drawBellChime} = await import('../src/yama-bell.js');

test('the pier uses just the original bell artwork for its cord and weight',()=>{
  const image={},draws=[];
  const ctx={save(){},restore(){},translate(){},rotate(){},drawImage(...args){draws.push(args);}};
  for(const bell of Object.values(HARBOUR_BELLS)){
    const [x,y]=bellApproach(bell);
    for(const phase of [-1,0,110,335,460,461]){
      draws.length=0;
      drawBellChime(ctx,image,bell,.16,{x,y},phase,false);
      assert.ok(draws.every(d=>d[0]===image && d.slice(1).every(Number.isFinite)));
      if(phase<0 || phase>460)assert.equal(draws.length,1);
      else {
        assert.equal(draws.length,3);
        let row=0;
        for(const [,left,top,width,height] of draws){
          assert.equal(left,0);assert.equal(width,256);assert.equal(top,row);
          row+=height;
        }
        assert.equal(row,256);
      }
    }
  }
});

test('bell arm keeps book-arm proportions through both pulls and release', () => {
  for (const reduced of [false,true]) {
    for (let phase=-310; phase<=720; phase++) {
      const swing = reduced || phase<0 ? 0 : Math.sin(phase/72)*.27*(1-phase/900);
      const reach = Math.min(1,(phase+310)/310,(720-phase)/260);
      const {sx,sy,ex,ey,hx,hy} = bellArmPose(phase,swing,reduced,reach*reach*(3-2*reach));
      assert.ok(Math.abs(Math.hypot(ex-sx,ey-sy)-41)<1e-6);
      assert.ok(Math.abs(Math.hypot(hx-ex,hy-ey)-60)<1e-6);
    }
  }
});

test('first pull tucks the elbow beside the ledger as in the painted guide', () => {
  const {ex,ey,hx,hy} = bellArmPose(107,.237,false,1);
  assert.ok(Math.hypot(ex-79,ey+138)<2);
  assert.ok(Math.hypot(hx-123,hy+179)<2);
});
