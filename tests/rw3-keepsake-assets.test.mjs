import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { imageMeta } from './helpers/image-meta.mjs';
import { KEEPSAKES } from '../src/keepsakes.js';
import { revisedImageUrl } from '../src/asset-preload.js';

test('seven unique 512px transparent WebP icons are registered for every zone',()=>{
  const {shared}=JSON.parse(readFileSync('img/preload-catalog.json'));
  const icons=new Set(Object.values(KEEPSAKES).map(k=>k.icon));
  assert.equal(icons.size,7);
  for(const icon of icons){
    assert.deepEqual(imageMeta(icon),{format:'webp',width:512,height:512,hasAlpha:true});
    assert.equal(shared.filter(p=>p===icon).length,1);
    assert.equal(revisedImageUrl(icon),icon+'?v=fb5s1');
  }
});
