import test from 'node:test';
import assert from 'node:assert/strict';
import {roomBlockout} from '../src/route-blockout/room-floor.js';
import {roomFloors} from '../src/route-blockout/rooms-baked.js';
import {WIDE_ROOM_ART} from '../src/room-art-assets.js';
import {MIRROR_FOOT,mirrorObstacle,nearMirror} from '../src/mirror-charge.js';

const live=(key,search='')=>roomBlockout('th',key,roomFloors[key].image,search);
test('ZA9 all zone 1 rooms use the new floor by default, ?blockout=0 brings the old ones back',()=>{
  assert.equal(Object.keys(roomFloors).length,11);
  for(const key of Object.keys(roomFloors)){
    assert.ok(live(key)?.lit,key);
    assert.equal(live(key,'?light=0').lit,false,key);
    assert.equal(live(key,'?blockout=0'),null,key);
  }
});
test('ZA9 a click on the training prop walks up to it and stays on the floor',()=>{
  for(const key of ['dab','krajok','sawan','lokan','sala','ngiw']){
    const [x,y]=WIDE_ROOM_ART.th[key].trainingProp,p=live(key),[u,v]=p.snap(x,y);
    assert.ok(p.inside(u,v),key);
    assert.ok(Math.hypot(u-x,v-y)<.1,key+' '+[u,v]);
  }
});
test('ZA9 Yama walks around the mirror stand, never through it, and can use it from both sides',()=>{
  const p=live('krajok');let from=p.snap(.60,MIRROR_FOOT[1]);
  const to=p.snap(.80,MIRROR_FOOT[1]);
  assert.ok(from[0]<MIRROR_FOOT[0]&&to[0]>MIRROR_FOOT[0]);
  const bends=p.route(from,to);
  assert.ok(bends.length,'the straight line goes through the stand');
  for(const step of [...bends,to]){
    for(let i=0;i<=200;i++){
      const u=from[0]+(step[0]-from[0])*i/200,v=from[1]+(step[1]-from[1])*i/200;
      assert.equal(mirrorObstacle(u,v),false);
    }
    from=step;
  }
  assert.ok(nearMirror(p.snap(MIRROR_FOOT[0]-.05,MIRROR_FOOT[1]))&&nearMirror(p.snap(MIRROR_FOOT[0]+.05,MIRROR_FOOT[1])));
});
