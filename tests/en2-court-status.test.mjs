import test from 'node:test';
import assert from 'node:assert/strict';
import {setLang} from '../src/i18n.js';
import {tx,txf,txName} from '../src/story-en.js';
import {CREW,GUARD,guardName,crewName} from '../src/data.js';
import {englishEvent} from '../src/gameplay-messages.js';
import {CLUE_HOLDER} from '../src/interrogation.js';
import {kanOrbHtml,refreshClueButton,keeperSuitText} from '../src/interrogation-ui.js';

test('clue countdown updates the button, hover tip, reason and accessible label in all zones', async()=>{
  await setLang('en');
  for(const [zone,[th,en]] of Object.entries(CLUE_HOLDER)){
    const note={},tip={},orb={classList:{toggle(){}},querySelector:s=>s==='#kan-orb-tip'?tip:note};
    const button={closest:()=>orb,setAttribute(k,v){this[k]=v;}};
    let reason=th+'พักพลัง · รออีก 13 วินาที';
    const game={zone,kanClueWhy:()=>reason};
    assert.match(kanOrbHtml(game,{},'','','en'),/Cooldown 13s/);
    refreshClueButton(button,game,{},'en');
    for(const value of [button.title,button['aria-label'],note.textContent,tip.innerHTML]){
      assert.ok(value.includes(en));
      assert.match(value,/Cooldown 13s/);
      assert.doesNotMatch(value,/[ก-๛]/);
    }
    reason='';refreshClueButton(button,game,{},'en');
    assert.equal(button.disabled,false);
    assert.ok(note.hidden);
    assert.doesNotMatch(button.title+button['aria-label']+tip.innerHTML,/13s/);
  }
  await setLang('th');
  assert.equal(tx('กานต์พักพลัง · รออีก 13 วินาที'),'กานต์พักพลัง · รออีก 13 วินาที');
});
test('profiles, hiring and investigator costs use localized names and preserve amounts',async()=>{
  await setLang('en');
  for(const [zone,[name,en]] of Object.entries(CLUE_HOLDER)){
    for(const c of CREW){
      const who=crewName(c,zone);
      assert.doesNotMatch(keeperSuitText(c),/[ก-๛]/);
      assert.equal(txf('คุยกับ{name}',{name:txName(who)}),'Talk to '+txName(who));
      assert.doesNotMatch(englishEvent('🤝 '+who+' เข้าประจำการ '+c.line),/[ก-๛]/);
    }
    assert.doesNotMatch(englishEvent('🛡️ จ้าง'+guardName(zone)+'แล้ว '+GUARD.line),/[ก-๛]/);
    const log=englishEvent(name+'เปิดข้อเท็จจริง 1 ประเด็น · พลังเวท −4 · กำลังใจ'+name+' −3 · พักพลัง 30 วินาที');
    assert.match(log,/MP −4 .*morale −3 .*30s/);
    assert.ok(log.includes(en));
    assert.doesNotMatch(log,/[ก-๛]/);
  }
  assert.equal(txf('สำนวน #{id} · {state}',{id:'007',state:tx('กำลังกลับคิว')}),'Case #007 · Returning to the queue');
  await setLang('th');
});
