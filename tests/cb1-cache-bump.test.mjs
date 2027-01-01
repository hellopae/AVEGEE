// CB1: one cache-id bump for everything that changed since the last Pages deploy that went live
// (430dd00e, run PG-S2, 14 Dec 2026) and still carried its old id.  Pages deploy is paused; this keeps the
// next one from serving a mix of old cached and new JS/CSS.  The older release tests accept an optional
// "-cb1" tail; THIS test is the one that fails if any of these ids is forgotten or rolled back.
// Next bump: change the tag below (and the optional tail in those tests), do not delete this file.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assertModuleRelease,assertStylesheetRelease,importMap,readReleaseFile} from './helpers/release-imports.mjs';

const TAG='-cb1';
const MODULES=['battle-camera','battle-fx-map','battle-fx-tex','battle-fx','battle-turn-step','cases','data','diagnosis-ui','i18n','lamp',
  'minigames/lan','minigames/lokan','minigames/training/host','minigames/training/mirror','minigames/training/targets','quest-cases','sfx','team-hud','weapons','yama-sword','ui'];
const STYLES=['battle-turns'];

test('CB1: every module changed since the live deploy carries the bump tag on all of its aliases',()=>{
  const html=readReleaseFile('index.html'),map=importMap(html);
  for(const name of MODULES){
    const file=`src/${name}.js`;
    const aliases=Object.entries(map).filter(([k])=>k.replace(/\?.*$/,'')===`./${file}`);
    assert.ok(aliases.length>=1,`${file} has an import-map entry`);
    for(const [key,value] of aliases){
      assert.ok(value.split('-').includes(TAG.slice(1)),`${key} -> ...${value.slice(-50)} includes ${TAG}`);
      assert.equal(value,aliases[0][1],`${key} shares one release id for ${file}`);
    }
    if(name==='ui')assertModuleRelease(file,html,null,{entry:true});   // entry script == import map, checked by the shared helper
  }
  const entry=html.match(/<script type="module" src="(src\/ui\.js\?v=[^"]+)"/)?.[1];
  assert.ok(entry&&entry.split('-').includes(TAG.slice(1)),'the ui.js entry script carries the bump tag');
});

test('CB1: stylesheets changed since the live deploy carry the bump tag',()=>{
  for(const name of STYLES){
    const url=assertStylesheetRelease(`src/${name}.css`);
    assert.ok(url.endsWith(TAG),`src/${name}.css ends with ${TAG}`);
  }
});

test('CB1: the image manifest fetched by art.js is re-requested (its file changed after the live deploy)',()=>{
  assert.match(readFileSync('src/art.js','utf8'),/fetch\('img\/manifest\.json\?v=[^']*-cb1'/);
});

test('CB1: the bump is only the id: every other import-map value keeps a nonempty release id',()=>{
  const map=importMap(readReleaseFile('index.html'));
  for(const [key,value] of Object.entries(map))assert.match(value,/\?v=[^"?]+$/,`${key} keeps a release id`);
});
