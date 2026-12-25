import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { imageMeta } from './helpers/image-meta.mjs';
import { assertModuleRelease, readReleaseFile } from './helpers/release-imports.mjs';
import { revisedImageUrl, zoneTiers } from '../src/asset-preload.js';
import { actorOf } from '../src/talk-cast.js';
import { portraitNeedsFlip } from '../src/talk-box.js';
import { scriptLines, storySteps } from '../src/talk-script.js';
import { TALK_ZONES, talkPortrait, talkPortraitPath } from '../src/talk-portraits.js';
import { storyOf } from '../src/story.js';
import { getLang, setLang } from '../src/i18n.js';

const cast = [
  ['nexar-cyberhell-normal', 'L', ['เน็กซาร', 'Nexar']],
  ['trojan9-cyberhell-normal', 'R', ['โทรจัน-9', 'Trojan-9']],
  ['lumen-cyberhell-normal', 'L', ['ลูเมน-01', 'Lumen-01', 'ลูเมน', 'Lumen', 'ลูเมน-02', 'Lumen-02']],
  ['archon-cyberhell-normal', 'L', ['อาร์คอน-ศูนย์', 'Archon-Zero']],
  ['lupin-cyberhell-normal', 'L', ['แพตช์', 'Patch', 'ลูแปง', 'Lupin']],
  ['thor-cyberhell-normal', 'R', ['ธอร์', 'Thor']],
  ['lucifer-cyberhell-normal', 'R', ['ลูซิเฟอร์', 'Lucifer']],
  ['jormungandr-west-normal', 'R', ['ยอร์มุนกันดร์', 'Jormungandr']],
  ['khunphaen-th-normal', 'R', ['ขุนแผน', 'Khun Phaen']],
  ['arunadet-th-normal', 'L', ['อรุณเดช', 'Arunadet']],
  ['orochi-asia-normal', 'L', ['ยามาตะโนะโอโรจิ', 'Yamata no Orochi']],
  ['kumanthong-th-normal', 'R', ['กุมารทอง', 'Kuman Thong']],
];
const cloud = 'img/z2-events/char-guanyin-cloud-asia.webp';
const reserved = 'phantom404-cyberhell-normal';
const root = new URL('../', import.meta.url);
const catalog = JSON.parse(readFileSync(new URL('img/preload-catalog.json', root), 'utf8'));

test('PT3: WebP dimensions, budget and decoded alpha margins including the reserved portrait', () => {
  const paths = [cloud, ...[...cast.map(([name]) => name), reserved, 'halvar-west-normal'].map(talkPortraitPath)];
  const bounds = JSON.parse(execFileSync('python3', ['-c', `
import json, sys
from PIL import Image
def bounds(path):
    with Image.open(path) as im:
        a = im.getchannel("A")
        return [a.getbbox(), a.point(lambda v: 255 if v >= 200 else 0).getbbox()]
print(json.dumps([bounds(path) for path in sys.argv[1:]]))
`, ...paths], { cwd:root, encoding:'utf8' }));
  paths.forEach((path, i) => {
    const bytes = readFileSync(new URL(path, root));
    const [width, height] = path === cloud ? [512, 640] : [640, 960];
    assert.deepEqual(imageMeta(bytes), { format:'webp', width, height, hasAlpha:true }, path);
    assert.ok(bytes.length <= 160000, path);
    const [[left, top, right, bottom], solid] = bounds[i];
    assert.ok(left > 0 && right < width && top >= (path === cloud ? 1 : 12), path);
    if (path === cloud) assert.ok(bottom < height && solid[3] - solid[1] > 600, path);
    else assert.equal(solid[3], height, path);
  });
});

test('PT3: aliases resolve to the same home portrait and face inward on either side in every zone', () => {
  for (const [name, face, aliases] of cast) {
    const url = talkPortraitPath(name);
    assert.equal(revisedImageUrl(url), url + (name === 'orochi-asia-normal' ? '?v=fb5k1' : '?v=pt345'));
    for (const who of aliases) {
      assert.equal(actorOf(who), actorOf(aliases[0]), who);
      for (const zone of TALK_ZONES) {
        const [line] = scriptLines(who + ': "…"', { zone });
        assert.deepEqual(line.npc, { kind:'half', name, face, url }, who);
        assert.equal(portraitNeedsFlip(line.npc, 'npc'), face === 'R', who);
        assert.equal(portraitNeedsFlip(line.npc, 'hero'), face === 'L', who);
      }
    }
  }
});

// FB9-T4 (owner 24 Dec): the portrait is wired in now - and every picture of him is veiled black until the unmasking scene
test('PT3: the PHANTOM-404 portrait is used by both speaker names and veiled until the unmasking', () => {
  for (const zone of TALK_ZONES) {
    for (const who of ['PHANTOM-404', 'AI Scammer Robot']) {
      const [line] = scriptLines(who + ': "…"', { zone });
      assert.equal(line.npc.url, 'img/talk/phantom404-cyberhell-normal.webp');
    }
  }
  const css = readFileSync(new URL('../src/talk-box.css', import.meta.url), 'utf8');
  const rule = css.match(/body\.phantom-veiled img:is\(([^)]*)\)\s*{([^}]*)}/);
  for (const piece of ['boss-phantom404', 'phantom404-entry', 'phantom404-cyberhell']) assert.ok(rule[1].includes(piece), piece);
  assert.match(rule[2], /brightness\(0\)/);
});

test('PT3: actual localized scenes keep the worker disguise, then show Patch, Archon and Nexar', () => {
  const previous = getLang(), doc = globalThis.document;
  globalThis.document = { documentElement:{} };
  try {
    for (const [lang, worker, patch, archon, nexar] of [
      ['th', 'คนงาน', 'แพตช์', 'อาร์คอน-ศูนย์', 'เน็กซาร'],
      ['en', 'Worker', 'Patch', 'Archon-Zero', 'Nexar'],
    ]) {
      setLang(lang);
      const lines = id => storySteps(storyOf(id), { lang, zone:'cyberhell' });
      const caught = lines('z4-lupin-catch');
      assert.equal(caught.find(l => l.who === worker).npc.name, 'worker-cyberhell-normal');
      assert.deepEqual(caught.filter(l => l.who === patch).map(l => l.npc.name),
        ['lupin-cyberhell-normal', 'lupin-cyberhell-normal']);
      assert.equal(lines('z4-archon-creator').find(l => l.who === archon).npc.name, 'archon-cyberhell-normal');
      assert.equal(lines('z4-ruler-free-cyberhell').find(l => l.who === nexar).npc.name, 'nexar-cyberhell-normal');
    }
  } finally {
    setLang(previous);
    if (doc === undefined) delete globalThis.document;
    else globalThis.document = doc;
  }
});

test('PT3: the cloud sprite preloads in the Asia background tier only, portraits stay on demand', () => {
  for (const zone of TALK_ZONES) {
    const tiers = zoneTiers(catalog, zone);
    const matches = Object.keys(tiers).filter(tier => tiers[tier].includes(cloud));
    assert.deepEqual(matches, zone === 'asia' ? ['background'] : [], zone);
    assert.ok(!Object.values(tiers).flat().some(path => path.startsWith('img/talk/')));
  }
});

test('PT3: game and generated review insert fb9pt3 after the first two release components', () => {
  for (const entry of ['index.html', 'output/game-review/index.html']) {
    const html = readReleaseFile(entry);
    for (const [file, source] of [
      ['talk-portraits', 'talk-cast'], ['talk-cast', 'talk-script'],
      ['asset-preload', 'art'], ['z2-events', 'art'],
    ]) {
      const url = assertModuleRelease('src/' + file + '.js', html, 'src/' + source + '.js');
      assert.ok(new URL(url).searchParams.get('v').split('-').slice(2).includes('fb9pt3'), file);   // parallel merges put their own component in front of it
    }
  }
});
