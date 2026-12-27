import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setLang } from '../src/i18n.js';
import { tx } from '../src/story-en.js';
import { HARD_CASES, PRON, voice } from '../src/data.js';
import { revealOneIssue } from '../src/interrogation.js';
import { QUESTS, questDialogue } from '../src/side-quests.js';
import { fightScene } from '../src/quest-fights.js';
import { localizedTalkLines } from '../src/quest-panels.js';

test('testimony, western stories and healing captions resolve after pronoun substitution', async () => {
  const rows = ['testimony','west','nira-healing'].flatMap(key =>
    JSON.parse(readFileSync(new URL('../tools/en2/translations/en-'+key+'.json', import.meta.url))));
  for (const lang of ['en','th']) {
    await setLang(lang);
    for (const {th,en} of rows) for (const sex of Object.keys(PRON)) {
      const line = voice(th, sex);
      assert.equal(tx(line), lang === 'en' ? en : line);
    }
  }
});

test('a revealed fact in a difficult case translates with the local investigator', async () => {
  await setLang('en');
  for (const c of HARD_CASES) for (const zone of ['th','asia','west']) {
    const soul = {deeds:[{...c.hidden,known:false}]};
    const {text} = revealOneIssue(soul,zone);
    assert.doesNotMatch(tx(text), /[ก-๛]/);
    assert.ok(tx(text).includes(tx(c.hidden.t)));
    assert.equal(soul.deeds[0].t, c.hidden.t);
  }
});

test('both choices in the Western side cases and all Grace battle outcomes keep dialogue in English', async () => {
  await setLang('en');
  for (const id of ['sqPlerng','sqBoon']) {
    const q = QUESTS.find(row => row.id === id);
    for (const choice of [0,1]) {
      const stages = [0,1,2,3,4].map(step => questDialogue({sideQuests:{[id]:{step,choice}}},q));
      if (id === 'sqBoon') for (const outcome of ['pre','win','lose']) {
        stages.push(fightScene(id,{choice},outcome));
      }
      for (const rows of stages) {
        const lines = localizedTalkLines(rows,{zone:'west',lang:'en'},q.title);
        assert.ok(lines.length || !rows.length);
        for (const line of lines) assert.doesNotMatch([line.who,line.text].join(' '), /[ก-๛]/);
      }
    }
  }
});
