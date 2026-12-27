import test from 'node:test';
import assert from 'node:assert/strict';
import { courtPlaces, COURT_YAMA } from '../src/talk-stage-view.js';
import { layoutTownStage, drawStagePeople } from '../src/talk-stage-town.js';
import { figureFor } from '../src/talk-stage.js';
import { openAreasOf } from '../src/room-open-areas.js';
import { roomBackground } from '../src/zone-rooms.js';
import { roomBlockout } from '../src/route-blockout/room-floor.js';

test('TK1: same court proportions in every zone, only dais talks enlarge the town hero and shade', () => {
  for (const zone of ['th','asia','west','cyberhell']) {
    const {spot} = courtPlaces({width:1440,height:800});
    const ratio = spot('yama').unit * .8 * COURT_YAMA / (spot('nira').unit * figureFor('nira',{zone}).unit);
    assert.ok(Math.abs(ratio - .98 * .8 * .88 * 1.2 / (1.0028 * .95)) < 1e-9, zone);
    for (const place of ['dais','gate']) {
      const stage = {place,ids:[],absent:[]}, g = {zone};
      const town = stage.town = layoutTownStage(g,stage,()=>true);
      const shade = [];
      drawStagePeople({...town,stage}, {g, HERO_H:100, CREW_H:100, at:(_,draw)=>draw(),
        depth:()=>0, spot_(){}, overlay(){}, shade:(x,y,h)=>shade.push([x,y,h])});
      assert.deepEqual(shade[0],[town.hero.x,town.hero.y,place==='dais'?96:100]);
      assert.equal(shade[1][2],(place==='dais'?76:95)*.95);
    }
  }
});

test('RM1: all Asia pictures select lit plans and cloud silhouettes, leaving mountain views clear', () => {
  for (const key of ['dab','lan','krajok','sawan','tea','canteen','lokan','ngiw','tarang','krata','sala']) {
    const src = roomBackground('asia',key);
    assert.equal(roomBlockout('asia',key,src,'?blockout=1')?.lit,true,key);
    assert.ok(openAreasOf(src).cloud?.length,key);
  }
  for (const [key,views] of [['tea',[[350,105],[700,145],[840,184]]],['canteen',[[362,99]]]]) {
    const rings = openAreasOf(roomBackground('asia',key)).cloud;
    const inside = (x,y) => rings.flatMap(ring=>ring.filter(([u,v],i)=>{
      const [a,b] = ring[(i+1)%ring.length];
      return (v>y/535)!==(b>y/535) && x/1000 < u+(a-u)*(y/535-v)/(b-v);
    })).length % 2;
    for (const p of [[100,80],[100,420],[985,360],...views]) assert.equal(inside(...p),0,key+' '+p);
    for (const p of [[532,32],[500,335],[290,280]]) assert.equal(inside(...p),1,key+' '+p);
  }
});
