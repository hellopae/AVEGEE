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
    b=box(a,a['modes']['attack']['frames'][0]);h=box(a,a['modes']['hurt']['frames'][0]);ib=box(i,i['modes']['idle']['frames'][0]);ob=box(o,0)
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

test('FA2f: the reason - Van Helsing (crew:west:guard) shrank to 0.76 with the manifest numbers; the table repairs him on the enemy side only', () => {
  const g = 'crew:west:guard';
  assert.ok(px[g].attack0 / manifest[g].bodyHeight < .8, 'manifest 428 vs a 326 px figure');
  assert.ok(px[g].koW / manifest[`${g}:ko`].bodyHeight < 1.05, 'manifest 451 = lying only 1.01 x standing');
  assert.deepEqual({...FOE_SIDE_CREW_BODY_HEIGHT[g]}, {attack: 326, hurt: 326, ko: 397});
  assert.equal(manifest[g].bodyHeight, 428, 'the manifest (our side) is untouched');
  assert.equal(manifest[`${g}:ko`].bodyHeight, 451);
  assert.deepEqual(Object.keys(FOE_SIDE_CREW_BODY_HEIGHT).sort(), ['crew:th:plerng', 'crew:west:guard']);
});

test('FA2f: only the ENEMY entries carry the table (our own side draws with the manifest numbers)', () => {
  const ui = readFileSync(join(root, 'src/ui.js'), 'utf8'), cs = readFileSync(join(root, 'src/combat-sprites.js'), 'utf8');
  assert.equal((ui.match(/bodyHeights:FOE_SIDE_CREW_BODY_HEIGHT\[/g) || []).length, 2, 'the enemy ko entry and the enemy pose entry');
  const team = ui.split('\n').filter(l => /teamAtlasFace\(/.test(l) && /entries\.push/.test(l));
  assert.ok(team.length >= 1 && team.every(l => !/bodyHeights/.test(l)), 'our crew entries never get it');
  assert.match(cs, /a\.foot\.h\/\(a\.bodyHeights\?\.\[a\.mode\]\|\|rec\.bodyHeight\)/);
});
