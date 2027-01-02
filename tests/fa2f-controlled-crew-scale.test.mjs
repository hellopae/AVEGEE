import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {FOE_SIDE_CREW_BODY_HEIGHT} from '../src/foe-combat.js';

// FA2f: a controlled teammate drawn on the ENEMY side is as tall as his standing picture (+-5 %), his lying picture is as long as everybody else's (1.08-1.26 x standing height).
// The sizes are checked on the real sheets: the first frame of the attack sheet is a ready pose = the standing figure in that sheet's pixels, so (frame height) / (bodyHeight used) is the
// on-screen height of the pose relative to the standing picture (mountCombatSprites scales by foot.h / bodyHeight).
const root = new URL('..', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, 'img/combat-animation-v1/manifest.json'), 'utf8')).sprites;
const KEYS = ['th', 'asia', 'west'].flatMap(z => ['taan', 'plerng', 'kan', 'boon', 'dam', 'guard'].map(k => `crew:${z}:${k}`));
const probe = `
import json,sys
from PIL import Image
m=json.load(open('img/combat-animation-v1/manifest.json'))['sprites']
def box(rec,f):
    im=Image.open(rec['src'].split('?')[0]).convert('RGBA');fw,fh,c=rec['frameWidth'],rec['frameHeight'],rec['cols']
    return im.crop(((f%c)*fw,(f//c)*fh,(f%c)*fw+fw,(f//c)*fh+fh)).getchannel('A').point(lambda a:255 if a>40 else 0).getbbox()
out={}
for k in json.loads(sys.argv[1]):
    a=m[k];i=m[k+':idle'];o=m[k+':ko']
    b=box(a,a['modes']['attack']['frames'][0]);h=box(a,a['modes']['hurt']['frames'][0]);ib=box(i,i['modes']['idle']['frames'][0])
    ob=box(o,o['modes']['ko']['frames'][-1])  # The held pose follows the fall on multi-frame sheets.
    out[k]={'attack0':b[3]-b[1],'hurt0':h[3]-h[1],'idle0':ib[3]-ib[1],'koW':ob[2]-ob[0]}
print(json.dumps(out))`;
const run = spawnSync('python3', ['-I', '-c', probe, JSON.stringify(KEYS)], {cwd: root, encoding: 'utf8'});
const px = run.status === 0 ? JSON.parse(run.stdout) : null;
const body = (key, mode) => FOE_SIDE_CREW_BODY_HEIGHT[key]?.[mode] ?? manifest[mode === 'ko' || mode === 'idle' ? `${key}:${mode}` : key].bodyHeight;

test('FA2f: the sheets can be measured (python3 + PIL)', () => assert.equal(run.status, 0, run.stderr));

test('FA2f: every controlled teammate\'s attack and hurt pose is as tall as his standing picture on the enemy side (+-5 %)', () => {
  for (const key of KEYS) {
    const a = px[key].attack0 / body(key, 'attack');
    assert.ok(Math.abs(a - 1) <= .05, `${key} attack ${a.toFixed(2)}`);
    const h = px[key].hurt0 / body(key, 'hurt');
    assert.ok(h >= .88 && h <= 1.15, `${key} hurt ${h.toFixed(2)}`);   // hurt is a flinch, not a stand: it may lean / duck a little
  }
});

test('FA2f: the idle sheet is as tall as the standing picture (+-5 %) and the lying picture is 1.08-1.26 x the standing height long, for every controlled teammate', () => {
  for (const key of KEYS) {
    const i = px[key].idle0 / body(key, 'idle');
    assert.ok(Math.abs(i - 1) <= .05, `${key} idle ${i.toFixed(2)}`);
    const k = px[key].koW / body(key, 'ko');
    assert.ok(k >= 1.08 && k <= 1.26, `${key} ko length ${k.toFixed(2)}`);
  }
});

test('FA2f: Van Helsing keeps both calibrated KO lengths after the PG6 sheet replaces the single pose', () => {
  const g = 'crew:west:guard';
  assert.equal(manifest[g].bodyHeight, 326, 'round 8: fixed at the source = the first frame of the attack / hurt sheet');
  assert.ok(Math.abs(px[g].attack0 / manifest[g].bodyHeight - 1) <= .05, 'attack pose = standing height with the manifest number alone');
  assert.equal(manifest[`${g}:ko`].bodyHeight, manifest[g].bodyHeight);
  assert.ok(Math.abs(px[g].koW / manifest[`${g}:ko`].bodyHeight - 456 / 451) < .005, 'BT2 team length');
  assert.deepEqual({...FOE_SIDE_CREW_BODY_HEIGHT[g]}, {ko: 287});
  assert.ok(Math.abs(px[g].koW / body(g, 'ko') - 456 / 397) < .005, 'FA2f controlled length');
  assert.deepEqual(Object.keys(FOE_SIDE_CREW_BODY_HEIGHT).sort(), ['crew:th:plerng', 'crew:west:guard']);
  assert.deepEqual({...FOE_SIDE_CREW_BODY_HEIGHT['crew:th:plerng']}, {idle: 293});
});

test('FA2f: only the ENEMY entries carry the table (our own side draws with the manifest numbers)', () => {
  const ui = readFileSync(join(root, 'src/ui.js'), 'utf8'), cs = readFileSync(join(root, 'src/combat-sprites.js'), 'utf8');
  const entries = ui.split('\n').filter(l => l.includes('bodyHeights:FOE_SIDE_CREW_BODY_HEIGHT['));
  assert.equal(entries.length, 3, 'enemy hurt replay, ko and pose');
  assert.ok(entries.every(l => l.includes('face:foePoseFace(pick,foeAtlasFace)')));
  assert.match(ui, /_playPose\(image,\{key:pick\.key,mode,startedAt:dead\?koSince\(b,since\):phaseAt,settle:null,memo:undefined,\s+face:foePoseFace\(pick,foeAtlasFace\),bodyHeights:FOE_SIDE_CREW_BODY_HEIGHT\[pick\.key\]/);
  const team = ui.split('\n').filter(l => /teamAtlasFace\(/.test(l) && /entries\.push/.test(l));
  assert.ok(team.length >= 1 && team.every(l => !/FOE_SIDE_CREW_BODY_HEIGHT/.test(l)), 'our crew entries never get it');
  assert.match(cs, /a\.foot\.h\/\(a\.frameHeights\?\.\[atlasFrame\]\|\|rec\.frameHeights\?\.\[atlasFrame\]\|\|a\.bodyHeights\?\.\[a\.mode\]\|\|rec\.bodyHeight\)/);
});
