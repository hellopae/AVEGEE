import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { imageMeta } from './helpers/image-meta.mjs';
import { assertModuleRelease, readReleaseFile } from './helpers/release-imports.mjs';
import { revisedImageUrl } from '../src/asset-preload.js';
import { actorOf } from '../src/talk-cast.js';
import { portraitNeedsFlip } from '../src/talk-box.js';
import { scriptLines, storySteps } from '../src/talk-script.js';
import { TALK_ZONES } from '../src/talk-portraits.js';
import { storyOf } from '../src/story.js';
import { getLang, setLang } from '../src/i18n.js';

const cast = [
  ['guanyin-asia-normal', 'L', ['เจ้าแม่กวนอิม', 'Guanyin']],
  ['yamaraja-th-normal', 'L', ['พญายมบาท', 'พญายม', 'Lord Yama', 'Yamabat']],
  ['ryujin-asia-normal', 'R', ['ริวจิน', 'Ryujin']],
  ['musashi-asia-normal', 'R', ['มูซาชิ', 'Musashi']],
  ['home67-west-normal', 'R', ['HOME-67']],
  ['halvar-west-normal', 'L', ['ฮาลวาร์', 'Halvar']],
  ['valdric-west-normal', 'L', ['วาลดริก', 'Valdric']],
  ['eirlin-west-normal', 'L', ['เอียร์ลิน', 'Eirlin', 'วาลคีรี', 'Valkyrie']],
  ['severin-west-normal', 'R', ['เซเวอริน', 'Severin']],
  ['loki-west-normal', 'R', ['โลกิ', 'Loki']],
];

test('PT2: all speaker names use their own existing half portrait in every zone and face inward', () => {
  for (const [name, face, names] of cast) {
    const url = `img/talk/${name}.webp`;
    const bytes = readFileSync(new URL('../' + url, import.meta.url));
    assert.deepEqual(imageMeta(bytes), { format:'webp', width:640, height:960, hasAlpha:true }, name);
    assert.ok(bytes.length <= 150 * 1024, name);
    assert.equal(revisedImageUrl(url), url + (name === 'halvar-west-normal' ? '?v=fb9pt3' : '?v=pt345'));
    for (const who of names) {
      assert.equal(actorOf(who), actorOf(names[0]), who);
      for (const zone of TALK_ZONES) {
        const [line] = scriptLines(`${who}: "…"`, { zone });
        assert.deepEqual(line.npc, { kind:'half', name, face, url }, who);
        assert.equal(portraitNeedsFlip(line.npc, 'npc'), face === 'R', who);
        assert.equal(portraitNeedsFlip(line.npc, 'hero'), face === 'L', who);
      }
    }
  }
});

test('PT2: decoded alpha leaves room above and on both sides, with the figure flush at the bottom', () => {
  const names = cast.map(([name]) => name);
  const bounds = JSON.parse(execFileSync('python3', ['-c', `
import json, sys
from PIL import Image
print(json.dumps([Image.open('img/talk/' + name + '.webp').getchannel('A').getbbox() for name in sys.argv[1:]]))
`, ...names], { cwd:new URL('../', import.meta.url), encoding:'utf8' }));
  names.forEach((name, i) => {
    const [left, top, right, bottom] = bounds[i];
    assert.ok(left > 0 && top >= 12 && right < 640, name);
    assert.equal(bottom, 960, name);
  });
});

test('PT2: both verdicts show Guanyin on all three pages, and localized aliases resolve in actual stories', () => {
  const lang = getLang(), doc = globalThis.document;
  globalThis.document = { documentElement:{} };
  try {
    for (const [locale, goddess, king, knight] of [['th', 'เจ้าแม่กวนอิม', 'พญายมบาท', 'วาลคีรี'], ['en', 'Guanyin', 'Yamabat', 'Valkyrie']]) {
      setLang(locale);
      const spoken = (id, who) => storySteps(storyOf(id), { lang:locale, zone:'cyberhell' }).filter(l => l.who === who);
      const verdicts = [];
      for (const result of ['ok', 'off']) {
        const lines = spoken('z2-guanyin-thanks-' + result, goddess);
        assert.deepEqual(lines.map(l => l.page), [0, 1, 1, 1, 2, 2]);
        for (const line of lines) {
          assert.equal(line.speaker, 'npc');
          assert.equal(line.npc.url, 'img/talk/guanyin-asia-normal.webp');
          assert.equal(portraitNeedsFlip(line.npc, 'npc'), false);
        }
        verdicts.push(lines[1].text);
      }
      assert.notEqual(verdicts[0], verdicts[1]);
      assert.equal(spoken('z4-ruler-free-th', king)[0].npc.name, 'yamaraja-th-normal');
      assert.equal(spoken('deva-west', knight)[0].npc.name, 'eirlin-west-normal');
    }
  } finally {
    setLang(lang);
    if (doc === undefined) delete globalThis.document;
    else globalThis.document = doc;
  }
});

test('PT2: game and review retain fb8pt2 and fb8pt1 after the PT3 revision', () => {
  for (const entry of ['index.html', 'output/game-review/index.html']) {
    const html = readReleaseFile(entry);
    for (const [file, source, prefix] of [['talk-portraits', 'talk-cast', '20261220-fb6d1'], ['talk-cast', 'talk-script', '20261223-fb8t2']]) {
      const url = assertModuleRelease(`src/${file}.js`, html, `src/${source}.js`);
      const v = new URL(url).searchParams.get('v').split('-');
      assert.equal(v.slice(0, 2).join('-'), prefix);
      assert.deepEqual(v.slice(2).filter(t => ['fb9pt3', 'fb8pt2', 'fb8pt1'].includes(t)), ['fb9pt3', 'fb8pt2', 'fb8pt1'], file);   // parallel merges add their own components between them
    }
  }
});
