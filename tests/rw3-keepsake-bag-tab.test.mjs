import test from 'node:test';
import assert from 'node:assert/strict';
import { keepsakeTab, keepsakeDetail } from '../src/keepsake-ui.js';
import { keepsakeIds } from '../src/keepsakes.js';
import { t } from '../src/i18n.js';

test('seven slots conceal unseen memories, show owned items and retain sold memories',()=>{
  const items={};
  let html=keepsakeTab(items);
  assert.match(html,/สะสมแล้ว 0\/7/);
  assert.equal(html.match(/>\?\?\?</g).length,7);
  for(const id of keepsakeIds){
    assert.ok(!html.includes(t('keepsake.'+id+'.name')));
    assert.equal(keepsakeDetail(items,id),'<p class="hint">'+t('keepsake.noteLocked')+'</p>');
  }
  items.colPrajiad='bag';
  html=keepsakeTab(items);
  assert.equal(html.match(/class="locked"/g).length,6);
  assert.match(html,/สะสมแล้ว 1\/7/);
  for(const id of keepsakeIds) items[id]='bag';
  items.colPrajiad='sold';
  html=keepsakeTab(items,'colPrajiad');
  assert.match(html,/สะสมแล้ว 7\/7/);
  assert.match(html,/ขายแล้ว — ซื้อคืนได้ที่พ่อค้านรก/);
  assert.match(html,/40 เบี้ยกรรม/);
  for(const key of ['giver','memory','journal']) assert.ok(html.includes(t('keepsake.colPrajiad.'+key)));
});
