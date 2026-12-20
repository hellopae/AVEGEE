import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {revisedImageUrl} from '../src/asset-preload.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

// Dimensions and SHA-256 prefixes of the decoded alpha planes at 4c7ddaaa.
// Identical alpha fixes the silhouette, every frame bbox and the foot line.
const originals = [
  ['img/mob-tanee.webp', 512, 512, '0ae29a16cbd7af0d1ff9f9bb'],
  ['img/ko-pose-v1/foes/mob-tanee.webp', 512, 122, '6cf42de83ee69b6832a43e88'],
  ['img/foe-combat-v1/mob-tanee/attack.webp', 2048, 1024, '1cc530577b6f63a1a21bd260'],
  ['img/foe-combat-v1/mob-tanee/group.webp', 2048, 1024, '8fd9509b27b68748df670e3a'],
  ['img/foe-combat-v1/mob-tanee/heavy.webp', 1536, 1024, '83a901c3f3026c853f86b011'],
  ['img/foe-combat-v1/mob-tanee/ko.webp', 2560, 512, '97fde9f518fbf2210864d41c'],
  ['img/enemy-walk-vertical/mob-tanee.webp', 896, 400, '99c5e1f2e36d2475d22292cb'],
  ['img/mob-krahang.webp', 512, 512, '7dd137a2c0d7fcf045722c48'],
  ['img/ko-pose-v1/foes/mob-krahang.webp', 512, 156, '3df9f4e596514991b6bf176c'],
  ['img/foe-combat-v1/mob-krahang/attack.webp', 2304, 1024, 'd2d7404186b44b72f66ac274'],
  ['img/foe-combat-v1/mob-krahang/group.webp', 2304, 1024, '5e7e07461dc9394b86974f5c'],
  ['img/foe-combat-v1/mob-krahang/heavy.webp', 1728, 1024, '92963fdd191d1710968a2197'],
  ['img/foe-combat-v1/mob-krahang/ko.webp', 2880, 512, '12a193fc12109c0a382b63c5'],
  ['img/enemy-walk-vertical/mob-krahang.webp', 896, 400, 'd0e7ba2486b5f81877f5f895'],
  ['img/mob-pop.webp', 512, 512, '25608c36e658f1a9bc2708a4'],
  ['img/ko-pose-v1/foes/mob-pop.webp', 512, 131, '9271a138fc8f42ebdb521120'],
  ['img/foe-combat-v1/mob-pop/attack.webp', 2048, 1024, '5d9090f03a97e56e80f7bd34'],
  ['img/foe-combat-v1/mob-pop/group.webp', 2048, 1024, '122e5b4d0d22e11ebd7ed0c8'],
  ['img/foe-combat-v1/mob-pop/heavy.webp', 1536, 1024, '1b039d143515c65ffdda8896'],
  ['img/foe-combat-v1/mob-pop/ko.webp', 2560, 512, '076ea324627486ea175ee05e'],
  ['img/CyberHell/zone-boss-cyberhell.webp', 512, 512, '0a960787102fe41703160b86'],
  ['img/CyberHell/Boss Zone4-cyberhell.webp', 512, 512, '0a960787102fe41703160b86'],
];

test('MP1c every cleaned sprite keeps dimensions, frame alpha and bounding boxes', () => {
  execFileSync('python3', ['-I', '-c', `
import json, sys, hashlib
from PIL import Image, ImageFilter, ImageChops
for path, w, h, digest in json.load(sys.stdin):
    im = Image.open(path).convert('RGBA')
    assert im.size == (w,h), path
    alpha = im.getchannel('A')
    assert hashlib.sha256(alpha.tobytes()).hexdigest().startswith(digest), path
    if path.startswith('img/mob-'):
        expected = {'img/mob-tanee.webp':(135,0,376,512), 'img/mob-krahang.webp':(0,138,512,512),
                    'img/mob-pop.webp':(11, 0, 500, 512)}
        assert alpha.getbbox() == expected[path], path
        # A pale, near-neutral outline on the original zone 1 standees.
        mask = alpha.point(lambda a: 255 if a > 80 else 0)
        ring = ImageChops.subtract(mask,mask.filter(ImageFilter.MinFilter(7)))
        rgb = im.convert('RGB').load()
        pixels = [rgb[i % w, i // w] for i,edge in enumerate(ring.tobytes()) if edge]
        pale = sum(min(rgb)>135 and max(rgb)-min(rgb)<58 for rgb in pixels)
        assert pale/len(pixels) < (.27 if path.endswith("tanee.webp") else .08), (path,pale,len(pixels))
`], {input:JSON.stringify(originals)});
});

test('MP1c cache revisions apply to the reviewed files and both import aliases', () => {
  assert.match(assertModuleRelease('src/asset-preload.js'), /-fb5c5\b/);
  for (const [path] of originals) assert.equal(revisedImageUrl(path), path+'?v=fb5c5');
  for (const path of ['img/mob-tanee-walk.webp','img/enemy-walk-vertical/mob-pop.webp',
                      'img/foe-combat-v1/mob-pret/attack.webp'])
    assert.doesNotMatch(revisedImageUrl(path), /fb5c5/);
});
