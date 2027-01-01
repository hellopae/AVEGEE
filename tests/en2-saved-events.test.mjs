import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../src/game.js';
import {getLang,setLang,t} from '../src/i18n.js';
import {englishEvent} from '../src/gameplay-messages.js';
import {MOB, ZONES, guardName} from '../src/data.js';
import {BOAT_LINES} from '../src/boatman.js';
import {GUARD_LINES} from '../src/z2b-cerberus.js';

globalThis.Image ??= class {};
const english = line => assert.doesNotMatch(line, /[ก-๛]|undefined|\{guard\}/);

test('Thai save history reads in English without overwriting the original words',async()=>{
  const previous=getLang();
  try {
    await setLang('th');
    const old=createGame();
    old.log('พญายม: "โซนนี้เละมาสามร้อยปีแล้ว นี่เบี้ยกรรม 785 ไปสร้างที่ลงทัณฑ์กับหาคนเอาเอง"','boss');
    const data=JSON.parse(JSON.stringify(old.snapshot()));
    await setLang('en');
    for (const v of [2,3,4]) {
      const game=createGame();
      game.save=()=>true;
      game.onChange=()=>{};
      assert.ok(game.restore({...structuredClone(data),v}));
      const before=game.logs.map(row=>row.text);
      const translated=before.map(englishEvent);
      translated.forEach(english);
      assert.ok(translated.some(line=>line.includes('785 Karma coins')));
      assert.deepEqual(game.logs.map(row=>row.text),before);
    }
  } finally {await setLang(previous);}
});

test('old travel, outfit, dialogue and river alerts use the English names and amounts',async()=>{
  const previous=getLang();
  try {
    await setLang('th');
    const alerts=[];
    for(const {k} of ZONES)for(const mob of MOB.kinds)for(const guarded of [false,true]){
      const name=mob.nameKey?t(mob.nameKey):mob.name;
      alerts.push('👹 '+name+t(guarded?'mob.spawnRiverGuard':'mob.spawnRiver',{guard:guardName(k)}));
    }
    await setLang('en');
    for(const line of alerts)english(englishEvent(line));
    for(const [icon,rows] of [['🚣',Object.values(BOAT_LINES).flat()],['🐕',GUARD_LINES]]){
      for(const row of rows)assert.equal(englishEvent(icon+' '+row.th),icon+' '+row.en);
    }
    for(const z of ZONES){
      const area=z.name+(z.sub?' — '+z.sub:'');
      const outfit=z.name.replace(/^โซน/,'');
      const move=englishEvent('🗺️ ย้ายมา'+area+' · งบตั้งต้น +750 เบี้ยกรรม · ยังไม่มียมทูตประจำสาขา ต้องจ้างใหม่');
      english(move);
      assert.match(move,/750 Karma coins/);
      english(englishEvent('🗺️ กลับมาที่'+area+' · สถานีและยมทูตที่ทิ้งไว้ยังอยู่ครบ'));
      english(englishEvent('👘 ซื้อชุด'+outfit+'จากพ่อค้านรกแล้ว'));
      english(englishEvent('👘 เปลี่ยนชุด Yama เป็นชุด'+outfit+'แล้ว'));
    }
  } finally {await setLang(previous);}
});
