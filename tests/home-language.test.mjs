import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getLang,preloadLanguage,setLang} from '../src/i18n.js';

test('Home exposes two language buttons and keeps Settings free of the old switch',()=>{
 const html=readFileSync('index.html','utf8');
 const home=html.slice(html.indexOf('<div id="title">'),html.indexOf('<div class="wrap">'));
 assert.deepEqual([...home.matchAll(/data-home-lang="(.*?)"/g)].map(m=>m[1]),['th','en']);
 assert.match(home,/<dialog id="home-language-load"/);
 assert.doesNotMatch(readFileSync('src/ui.js','utf8'),/s-lang-toggle|s-lang-img/);
});
test('Preparing either language or rejecting an unsupported one never changes the active language',async()=>{
 const initial=getLang();
 try{
  await setLang('th');
  await preloadLanguage('en');
  assert.equal(getLang(),'th');
  await setLang('en');
  await preloadLanguage('th');
  await assert.rejects(preloadLanguage('zz'));
  assert.equal(getLang(),'en');
 }finally{await setLang(initial);}
});
