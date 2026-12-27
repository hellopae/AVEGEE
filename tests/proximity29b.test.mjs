import test from 'node:test';
import assert from 'node:assert/strict';
import { INTERACTION_REACH, nearestInteraction, mapInteractions, ROOM_EXITS, roomExit, nearRoomExit } from '../src/proximity.js';
globalThis.Image = class { set src(v) {} };
const { createGame, loadSave } = await import('../src/game.js');
const { ROOMS, ZONES, STATIONS, MERCHANT } = await import('../src/data.js');
const { teaRoom } = await import('../src/tea-recovery.js');

test('nearest action uses one inclusive radius, disappears out of range and handles ties', () => {
  const origin = {x:0, y:0};
  const a = {id:'nira', x:INTERACTION_REACH, y:0};
  const b = {id:'merchant', x:20, y:0};
  const c = {id:'station', x:0, y:10};
  assert.equal(nearestInteraction(origin, [a]), a);
  assert.equal(nearestInteraction({x:-.01,y:0}, [a]), null);
  assert.equal(nearestInteraction(origin, [a,b,c]), c);
  assert.equal(nearestInteraction(origin, [b, {...b,id:'tie'}]), b);
  assert.equal(nearestInteraction(origin, []), null);
});

test('every room/zone gets a reachable entrance exit; config overrides distance', () => {
  for (const [key, base] of Object.entries(ROOMS)) for (const zone of ZONES) {
    // ศาลาน้ำชาใช้ห้องกลางจาก teaRoom() ทุกโซน (ui.js roomFor) ไม่ใช่ค่าใน ROOMS
    const room = key === 'tea' ? teaRoom(zone.k)
      : zone.k === 'th' && base.ui4 ? {...base,...base.ui4} : {...base,...base.zones?.[zone.k]};
    const exit = roomExit(key, zone.k, room);
    // 29M: ฉากที่ 29D วาดใหม่ตั้งทางออกที่บันไดผ่าน ROOM_EXITS (จุดเกิดไม่ต้องอยู่ติดทางออก)
    // → ต้องมีทางออกนั้นอยู่ในพื้นที่เดินจริง; ฉากอื่นยังต้องเกิดที่ทางเข้าเหมือนเดิม
    if (ROOM_EXITS[key]?.[zone.k]) {
      const walks = typeof room.walk?.[0] === 'number' ? [room.walk] : (room.walk || []);   // teaRoom ใช้สี่เหลี่ยมเดี่ยว [x0,y0,x1,y1]
      const rects = walks.filter(Array.isArray);
      const polys = walks.map(w => Array.isArray(w) ? { poly:[[w[0],w[1]],[w[2],w[1]],[w[2],w[3]],[w[0],w[3]]] } : w);
      // ขอบสี่เหลี่ยมนับว่าอยู่ในพื้นที่เดิน (ทางออกศาลาน้ำชาอยู่ที่ขอบล่างของพื้นที่เดินพอดี)
      assert.ok(rects.some(w => exit.x >= w[0] && exit.x <= w[2] && exit.y >= w[1] && exit.y <= w[3]) || polys.some(({ poly }) => {
        let hit = false;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
          const a = poly[i], b = poly[j];
          if ((a[1] > exit.y) !== (b[1] > exit.y) && exit.x < (b[0] - a[0]) * (exit.y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
        }
        return hit;
      }), `${key}/${zone.k}: exit inside walk area`);
    } else assert.ok(nearRoomExit(room.me, exit), `${key}/${zone.k}: entrance`);
    assert.ok(!nearRoomExit([exit.x,exit.y-.2],exit), `${key}/${zone.k}: away`);
  }
  ROOM_EXITS.ngiw = {asia:{x:.2,y:.9,reach:.05}};
  const exit = roomExit('ngiw','asia',ROOMS.ngiw);
  assert.ok(nearRoomExit([.23,.9],exit));
  assert.ok(!nearRoomExit([.26,.9],exit));
  delete ROOM_EXITS.ngiw;
});

test('repair targets cover zones, call actual builder and preserve special station actions', () => {
  for (const zone of ZONES) {
    const g = createGame(); g.zone = zone.k;
    const def = STATIONS.find(s => s.k === 'ngiw');
    g.stations = [{def,fire:1,build:null,repair:null}];
    g.mobs = []; g.availableBuilder = () => ({name:'ทัณฑ์'});
    const target = mapInteractions(g,MERCHANT).find(t => t.key === 'ngiw');
    assert.equal(target.kind,'repair');
    assert.equal(nearestInteraction({x:def.x,y:def.y},[target]),target);
    assert.equal(nearestInteraction({x:def.x+101,y:def.y},[target]),null);
    assert.ok(g.repairStation('ngiw'));
    assert.ok(g.stations[0].repairWait);
    assert.equal(mapInteractions(g,MERCHANT).find(t=>t.key==='ngiw').kind,'burning');   // FB13-BD1: no going in while the fire is being repaired
    for (const key of ['tarang','sawan']) {
      g.stations = [{def:STATIONS.find(s=>s.k===key),fire:1}];
      // 29M: ตะราง/ประตูสวรรค์ซ่อมจากแผนที่ได้เหมือนสถานที่อื่น (ปุ่มซ่อมในห้องถูกถอดแล้ว)
      assert.equal(mapInteractions(g,MERCHANT).find(t=>t.key===key).kind,'repair');
    }
  }
});

test('old saved crew training survives load', () => {
  const g = createGame(); g.crew[0].upLv = 3;
  const storage = new Map();
  globalThis.localStorage = {setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k),removeItem:k=>storage.delete(k)};
  g.save();
  const restored = loadSave();
  assert.ok(restored); assert.equal(restored.crew[0].upLv,3);
});

test('all three map actions share the radius and follow moving Nira', () => {
  const nira = {x:10,y:20};
  const g = {crewOf:()=>nira,zoneCaptivesFree:()=>true,stations:[
    {def:{k:'tea',x:400,y:20,bx:400,by:20,bw:80},fire:0}],availableBuilder:()=>null};
  const merchant = {x:220,y:20};
  const targets = mapInteractions(g,merchant);
  assert.deepEqual(targets.map(t=>t.kind),['nira','merchant','station']);
  for (const target of targets) {
    assert.equal(nearestInteraction({x:target.x+100,y:target.y},[target]),target);
    assert.equal(nearestInteraction({x:target.x+100.1,y:target.y},[target]),null);
  }
  nira.x = 700;
  assert.equal(mapInteractions(g,merchant)[0].x,700);
  g.zoneCaptivesFree = () => false;
  assert.ok(!mapInteractions(g,merchant).some(t=>t.kind==='merchant'));
});
