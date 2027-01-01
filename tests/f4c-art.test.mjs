import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame } from '../src/game.js';
import { artUrl } from '../src/art.js';
import { STORY_PROGRESS } from '../src/story-progression.js';
import { ARENA_STORIES, bossJusticeCase, bossJusticeActors, queueBossJustice, completeBossJusticeStory } from '../src/boss-justice.js';
import { finalCourtMarkup } from '../src/boss-court-view.js';
import { SITA, Z1_STORIES } from '../src/z1-events.js';
import { drawPlantedSwords } from '../src/asipatta-swords.js';
import { imageMeta } from './helpers/image-meta.mjs';
import { assertModuleRelease } from './helpers/release-imports.mjs';

const catalog = JSON.parse(readFileSync('img/preload-catalog.json'));
for (const [zone, stories] of Object.entries(ARENA_STORIES)) {
  test('F4C: same captive on dais and in court, dedicated arrival only in ' + zone, () => {
    const g = createGame(), sp = 'boss-frontier-' + zone;
    g.zone = zone;
    assert.ok(queueBossJustice(g, { zone, kind:zone === 'th' ? 'frontierBreach' : 'zoneEvent',
      over:'win', eventKey:STORY_PROGRESS[zone].frontier, foes:[{boss:true, sp, who:zone}] }));
    const arrival = Z1_STORIES[stories.toDais].pages[0].image;
    assert.ok(arrival.endsWith(zone + '-bound.webp'));
    assert.deepEqual(imageMeta(arrival), imageMeta(arrival.replace('-bound.webp', '.webp')));
    assert.ok(!Z1_STORIES[stories.released].pages[0].image.includes('-bound'));
    completeBossJusticeStory(g, stories.toDais);
    const c = bossJusticeCase(g), [actor] = bossJusticeActors(g);
    assert.equal(c.art, sp);
    assert.deepEqual([actor.x, actor.y], c.dais);
    const sprite = artUrl(actor.art, 'webp', zone);
    assert.equal(sprite, 'img/boss-justice/frontier-court-' + zone + '.webp');   // FB13-AR2: untied and empty-handed, same 512x512 canvas
    assert.deepEqual(imageMeta(sprite), imageMeta(artUrl(sp, 'webp', zone)));
    assert.ok(catalog.zones[zone].includes(sprite) && catalog.zones[zone].includes(arrival));
    const assets = { station:()=>'', crew:()=>'', foe:sp, hero:'', background:'' };
    assert.ok(finalCourtMarkup(g,{ assets }).includes('src="' + sprite + '"'));
  });
}

test('F4C: six blades per Thai slab, all tips inside the original pair', t => {
  const old = globalThis.Image;
  t.after(() => { if (old) globalThis.Image = old; else delete globalThis.Image; });
  globalThis.Image = class { complete = true; naturalWidth = 121; naturalHeight = 480; };
  const tips = [];
  drawPlantedSwords({ save(){}, restore(){}, rotate(){}, drawImage(){}, translate(x,y){ tips.push([x,y]); } }, 0, 0, 1000, 'th');
  assert.equal(tips.length, 6);
  assert.ok(tips.every(([x,y]) => Math.abs(x) <= 65 && y <= 5));
  for (const key of ['training','sword']) assert.ok(imageMeta(artUrl('asipatta-f4c/' + key)).hasAlpha);
});

test('F4C: Sita hold has its own illustrated page before the descent', () => {
  assert.deepEqual(imageMeta(SITA.art.goldenLight), imageMeta(SITA.art.phantom));
  assert.notEqual(SITA.art.goldenLight, SITA.art.descend);
  assert.equal(Z1_STORIES['sita-hanuman-open-hold'].pages[0].image, SITA.art.descend);
  const ui = readFileSync('src/ui.js','utf8');
  const fn = ui.slice(ui.indexOf('function showSitaVerdict('),ui.indexOf('\n}',ui.indexOf('function showSitaVerdict('))+2);
  const pages = [];
  const noop = () => {};
  const show = new Function('SITA','pauseForDlg','openDlg','renderStoryComic','dlg','onDlgClose','talkWindow','getLang',
    fn + ';return showSitaVerdict;')(SITA,noop,noop,(_,s)=>pages.push(...s.pages),{},noop,noop,()=>'th');   // FB8-T2: the two spoken verdicts are talk scenes, no longer small windows
  for (const choice of SITA.hearing.choices) show(choice.k);
  assert.equal(pages.length,1);
  assert.equal(pages[0].image,SITA.art.goldenLight);
  assert.equal(pages[0].line,SITA.hearing.choices.find(c=>c.k==='hold').lines.join('\n'));
});

test('F4C: cache aliases and entry scripts agree', () => {
  for (const name of ['preload','ui','room','scene','asipatta-swords','boss-justice','boss-court-view','z1-events','z2-events','z3c-frontier','z4d-trojan']) {
    assert.match(assertModuleRelease('src/'+name+'.js',undefined,name==='asipatta-swords'?'src/sword-school-props.js':null,{entry:['ui','preload'].includes(name)}),/-f4c(?:-|$)/);
  }
});
