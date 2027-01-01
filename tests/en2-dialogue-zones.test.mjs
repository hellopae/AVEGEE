import test from 'node:test';
import assert from 'node:assert/strict';
import { getLang, setLang } from '../src/i18n.js';
import { storyOf, STORY, WEAPON_STORY } from '../src/story.js';
import { Z2_STORIES } from '../src/z2-events.js';
import { Z1_STORIES, TEAM_MOVE_UNLOCK } from '../src/z1-events.js';
import { SIGNAL_STORIES, MERCHANT_STORIES } from '../src/e1-content.js';
import { BOON_STORIES } from '../src/boon-events.js';
import { BOSS_GUIDE_ZONES } from '../src/boss-guides.js';
import { parseScript, storySteps } from '../src/talk-script.js';

const keys = new Set([
  ...[STORY, Z1_STORIES, Z2_STORIES, WEAPON_STORY, BOON_STORIES, SIGNAL_STORIES].flatMap(Object.keys),
  ...Object.keys(MERCHANT_STORIES).map(zone => 'mrun-' + zone),
  ...BOSS_GUIDE_ZONES.flatMap(zone => ['praise', 'welcome', 'farewell'].map(beat => 'boss-guide-' + zone + '-' + beat)),
  TEAM_MOVE_UNLOCK, 'asia-big-fire-unlock'
]);

// Snapshot while each language is active. Some story pages have live getters.
function snapshot(key, lang) {
  const story = storyOf(key);
  const cast = story.pages.map(({ line = '', title = '', badge = '' }) => {
    if (lang === 'en') {
      assert.doesNotMatch([story.title, title, line, badge].join(' '), /[ก-๛]|\bundefined\b|Liang Gang/, key);
      for (const row of line.split('\n')) {
        assert.equal((row.match(/"/g) || []).length % 2, 0, key + ' ' + row);
        assert.equal(row.split('“').length, row.split('”').length, key + ' ' + row);
      }
    }
    return parseScript(line).filter(b => b.kind === 'say').map(b => {
      assert.ok(b.actor?.id, key + ' ' + b.who);
      return b.actor.id;
    });
  });
  const portraits = (storySteps(story, { lang, zone:'th' }) || []).filter(step => step.who).map(step => {
    const url = step[step.speaker]?.url;
    assert.ok(url, key + ' ' + step.who);
    return [step.page, step.speaker, url];
  });
  return { cast, portraits };
}

test('English stories preserve the speakers and active portraits on every Thai story branch', async () => {
  const original = getLang();
  try {
    await setLang('th');
    const thai = new Map([...keys].map(key => [key, snapshot(key, 'th')]));
    await setLang('en');
    for (const key of keys) assert.deepEqual(snapshot(key, 'en'), thai.get(key), key);
  } finally {
    await setLang(original);
  }
});
