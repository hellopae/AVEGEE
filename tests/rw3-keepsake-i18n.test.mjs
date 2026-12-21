import test from 'node:test';
import assert from 'node:assert/strict';
import { keepsakeIds, KEEPSAKES } from '../src/keepsakes.js';
import { keepsakeTab, keepsakeNotice } from '../src/keepsake-ui.js';
import { setLang, t } from '../src/i18n.js';
import { storyOf } from '../src/story.js';
import { COL_EVENTS } from '../src/z4b-colosseum.js';
globalThis.document={documentElement:{}};
for(const lang of ['th','en']) test(lang+' receipts, captions, journal, permanent ownership',()=>{
  setLang(lang);
  const items=Object.fromEntries(keepsakeIds.map(id=>[id,'bag']));
  for(const id of keepsakeIds){
    const n=keepsakeNotice('keepsake-'+id+'-received');
    assert.equal(n.art,KEEPSAKES[id].icon);
    assert.equal(n.text.includes(t('keepsake.evidence')),!!KEEPSAKES[id].evidence);
    const html=keepsakeTab(items,id);
    assert.ok(html.includes(t('keepsake.state.bag')));
    for(const key of ['name','journal','memory','giver']) assert.ok(html.includes(t('keepsake.'+id+'.'+key)));
    const text=n.text+html+keepsakeNotice('keepsake-legacy-7').text;
    assert.doesNotMatch(text,/ขายแล้ว|ขายให้|การขาย|ซื้อคืน|พ่อค้า|sell|sold|buy.back|merchant/i);
    assert.doesNotMatch(text,/keepsake\.\w|\{\w+\}|ศาลาน้ำชา|shelf|tea pavilion/);
    if(lang==='en') assert.doesNotMatch(text,/[ก-๙]/);
  }
  assert.doesNotMatch(storyOf('z3gate-cerberus-win').pages[2].line,/^(Cerberus|เซอร์เบอรัส):/m);
  assert.equal(storyOf('z4-lupin-win').pages.length,2);
  assert.match(COL_EVENTS[4].win.text,/ข้าให้ท่าน/);
  assert.match(COL_EVENTS[2].win.en.text,/with both hands/);
});
