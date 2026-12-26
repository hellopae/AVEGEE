import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { imageMeta } from './helpers/image-meta.mjs';
import { readReleaseFile, assertModuleRelease } from './helpers/release-imports.mjs';
import { revisedImageUrl } from '../src/asset-preload.js';
import { actorOf, actorPortrait, NO_ART } from '../src/talk-cast.js';
import { portraitNeedsFlip } from '../src/talk-box.js';
import { scriptLines, storySteps } from '../src/talk-script.js';
import { storyOf } from '../src/story.js';
import { getLang, setLang } from '../src/i18n.js';

const speakers = [
  ['ทัณฑบดี', 'Thanthabodi', 'thanthabodi-th-normal', 'L'],
  ['ทัณฑสูร', 'Tanthasura', 'tanthasura-th-normal', 'L'],
  ['ยมทัต', 'Yomathat', 'yomathat-th-normal', 'R'],
  ['หนุมาน', 'Hanuman', 'hanuman-th-normal', 'R'],
  ['จ้าวเหวิน', 'Zhao Wen', 'zhaowen-asia-normal', 'L'],
  ['เหลียนกัง', 'Lian Gang', 'liangang-asia-normal', 'L'],
  ['อากุระ', 'Akura', 'akura-asia-normal', 'L'],
  ['คุโรฮะ', 'Kuroha', 'kuroha-asia-normal', 'R'],
  ['หงอคง', 'Wukong', 'wukong-asia-normal', 'R'],
];

function checkPortrait(p, name, face) {
  const url = `img/talk/${name}.webp`;
  assert.deepEqual(p, { kind:'half', name, face, url });
  assert.equal(portraitNeedsFlip(p, 'npc'), face === 'R');
  assert.equal(portraitNeedsFlip(p, 'hero'), face === 'L');
  assert.equal(revisedImageUrl(url), url + '?v=' + (name === 'yomathat-th-normal' ? 'sth26' : 'pt345'));
  const bytes = readFileSync(new URL('../' + url, import.meta.url));
  assert.ok(bytes.length <= 150 * 1024, name);
  assert.deepEqual(imageMeta(bytes), { format:'webp', width:640, height:960, hasAlpha:true });
}

test('PT1: Thai and English speakers use the same half portrait even away from home', () => {
  for (const [th, en, name, face] of speakers) {
    assert.equal(actorOf(th), actorOf(en));
    for (const who of [th, en]) {
      const [line] = scriptLines(`${who}: "…"`, { zone:'cyberhell' });
      assert.equal(line.who, who);
      checkPortrait(line.npc, name, face);
    }
  }
});

test('PT1: decoded portraits have clear space above the crown and touch the bottom edge', () => {
  const names = [...speakers.map(([, , name]) => name), 'thanthabodi-th-hurt'];
  const bounds = JSON.parse(execFileSync('python3', ['-c', `
import json, sys
from PIL import Image
print(json.dumps([Image.open('img/talk/' + name + '.webp').getchannel('A').getbbox() for name in sys.argv[1:]]))
`, ...names], { cwd:new URL('../', import.meta.url), encoding:'utf8' }));
  names.forEach((name, i) => {
    const [left, top, right, bottom] = bounds[i];
    assert.ok(top >= 12 && left > 0 && right < 640, name);
    assert.equal(bottom, 960, name);
  });
});

test('PT1: every return cave page uses hurt, then the cage still uses normal in both languages', () => {
  const lang = getLang(), doc = globalThis.document;
  globalThis.document = { documentElement:{} };
  try {
    for (const [locale, who] of [['th', 'ทัณฑบดี'], ['en', 'Thanthabodi']]) {
      setLang(locale);
      for (const [id, mood, count] of [['return-father-cave', 'hurt', 4], ['z1-frontier12-father', 'normal', 3]]) {
        const lines = storySteps(storyOf(id), { lang:locale }).filter(line => line.who === who);
        assert.equal(lines.length, count, id);
        for (const line of lines) checkPortrait(line.npc, 'thanthabodi-th-' + mood, 'L');
      }
    }
  } finally {
    setLang(lang);
    if (doc === undefined) delete globalThis.document;
    else globalThis.document = doc;
  }
});

test('PT1 → PT2: Guanyin keeps her name plate and own portrait even with a profile or previous speaker', () => {
  assert.deepEqual(NO_ART, []);
  for (const who of ['เจ้าแม่กวนอิม', 'Guanyin']) {
    const ctx = { profile:() => 'profile.webp' };
    checkPortrait(actorPortrait(actorOf(who), ctx), 'guanyin-asia-normal', 'L');
    const lines = scriptLines(`Yama: "…"\nWukong: "…"\n${who}: "…"`, ctx);
    assert.ok(lines[1].npc);
    assert.equal(lines[2].who, who);
    assert.equal(lines[2].speaker, 'npc');
    checkPortrait(lines[2].npc, 'guanyin-asia-normal', 'L');
  }
});

test('PT1: game and review import the portrait and scene changes with their own version component', () => {
  for (const entry of ['index.html', 'output/game-review/index.html']) {
    const html = readReleaseFile(entry);
    for (const [file, source] of [['talk-portraits', 'talk-cast'], ['talk-cast', 'talk-script'], ['talk-script', 'ui'], ['z4g-return', 'z1-events']]) {
      const url = assertModuleRelease(`src/${file}.js`, html, `src/${source}.js`);
      assert.ok(new URL(url).searchParams.get('v').split('-').slice(2).includes('fb8pt1'), file);   // later merges put their own component in front of it
    }
  }
});
