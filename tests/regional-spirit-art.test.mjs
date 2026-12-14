import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { regionalSpiritAliases, SPIRIT_ARCHETYPES } from '../src/regional-spirits.js';
import { regionalCrewCutscene, zoneIntroduction } from '../src/zone-introductions.js';
import { NOTICES } from '../src/z1-events.js';
import { soulCardForScare, soulPoseAssets, soulPoseForPress, soulPoseForScare } from '../src/soul-poses.js';
import { zoneAssets } from '../src/asset-preload.js';
import { foeNeedsMirror, trialSoulNeedsMirror } from '../src/battle-facing.js';
const manifest = JSON.parse(readFileSync(new URL('../img/manifest.json', import.meta.url)));
const available = path => existsSync(new URL(`../img/${path}`, import.meta.url));
test('every semantic soul portrait resolves to a registered regional asset', () => {
  for (const zone of ['th','asia','west','cyberhell']) {
    const aliases = regionalSpiritAliases(zone);
    for (const type of SPIRIT_ARCHETYPES) {
      const path = aliases[`spirit-${type}-${zone}`];
      assert.ok(manifest.zones[zone].includes(path), `${zone}/${type} absent from manifest`);
      assert.ok(available(path), `${path} absent from checkout`);
    }
    assert.ok(aliases[`soul-girl-${zone}`].includes('spirit-girl-'));
    assert.ok(aliases[`soul-boy-${zone}`].includes('spirit-boy-'));
  }
});
test('refreshed portraits preload their own matching reactions for each existing slot', () => {
  const catalog = JSON.parse(readFileSync(new URL('../img/preload-catalog.json', import.meta.url)));
  for (const zone of ['th','asia','west','cyberhell']) {
    const aliases = regionalSpiritAliases(zone);
    for (const type of SPIRIT_ARCHETYPES) {
      const current = `img/${aliases[`spirit-${type}-${zone}`]}`;
      if (!current.endsWith('-v3.webp')) continue;
      const old = current.replace('-v3.webp', '-v2.webp');
      const originalReactions = soulPoseAssets(old);
      assert.ok(originalReactions.length > 0, old);
      const expected = originalReactions.map(path => path.replace(/-v[12](?=-scared\.webp|\.webp)/, '-v3'));
      const actual = soulPoseAssets(current);
      assert.deepEqual(actual, expected, current);
      const ready = zoneAssets(catalog, zone);
      assert.ok(ready.includes(current), current);
      for (const path of expected) {
        assert.ok(ready.includes(path), path);
        assert.ok(available(path.slice(4)), path);
      }
    }
  }
});
test('redrawn sprites and their field poses face the player in battle and at trial', () => {
  for (const [zone, type, mirror] of [
    ['west', 'worker', true], ['west', 'officer', true], ['cyberhell', 'clerk', false],
  ]) {
    const portrait = `img/${regionalSpiritAliases(zone)[`spirit-${type}-${zone}`]}`;
    assert.ok(portrait.endsWith('-v3.webp'));
    for (const path of [portrait, ...soulPoseAssets(portrait).filter(p => p.includes('/soul-poses/'))]) {
      assert.equal(foeNeedsMirror(path), mirror, path);
      assert.equal(trialSoulNeedsMirror(path), mirror, path);
    }
    assert.equal(foeNeedsMirror(portrait.replace('-v3.webp', '-v2.webp')), !mirror);
  }
});
test('regional welcome and all six crew powers ship with their PNG assets', () => {
  for (const zone of ['asia','west','cyberhell']) {
    const files = [zoneIntroduction(zone).image, ...['taan','plerng','dam','kan','boon','guard'].map(k => regionalCrewCutscene(k,zone).src)];
    for (const src of files) {
      assert.ok(available(src.slice(4)), src);
      assert.ok(manifest.zones[zone].includes(src.slice(4)), src);
    }
  }
});

test('case-aware keys resolve to the matching image in every zone, including legacy Thai saves', async () => {
  const previousFetch = globalThis.fetch, previousImage = globalThis.Image;
  globalThis.fetch = async () => ({ ok:true, json:async () => manifest });
  globalThis.Image = class { set src(value) { this.url = value; } };
  try {
    const { artUrl, bindZone } = await import('../src/art.js?regional-test');
    const { soulPortrait } = await import('../src/soul-portraits.js');
    await new Promise(resolve => setImmediate(resolve));
    for (const zone of ['th','asia','west','cyberhell']) {
      bindZone(() => zone);
      for (const [soul,type] of [
        [{who:'นักเรียนหญิง',sex:'g',sp:10},'girl'],
        [{case:'sister',sex:'f',sp:4},'clerk'],
        [{case:'scapegoat',sp:1},'worker'],
        [{case:'A7'},'cleric'], [{case:'A3'},'officer'], [{case:'A13'},'officer'],
        [{who:'หญิงวัยเกษียณ',sex:'f'},'elder-woman'],
        [{who:'เจ้าของกิจการ',sex:'m'},'business'],
      ]) {
        const key = soulPortrait(soul,zone);
        assert.equal(key,`spirit-${type}`);
        assert.equal(artUrl(key),`img/${regionalSpiritAliases(zone)[`${key}-${zone}`]}`);
      }
    }
  } finally { globalThis.fetch=previousFetch; globalThis.Image=previousImage; }
});

test('semantic portraits retain a valid path even if the async manifest cannot load', async () => {
  const previousFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok:false });
  try {
    const { artUrl, bindZone } = await import('../src/art.js?missing-manifest-test');
    for (const zone of ['th','asia','west','cyberhell']) {
      bindZone(() => zone);
      for (const type of SPIRIT_ARCHETYPES) {
        assert.equal(artUrl(`spirit-${type}`),`img/${regionalSpiritAliases(zone)[`spirit-${type}-${zone}`]}`);
        assert.equal(artUrl(`spirit-${type}-profile`),null);
      }
    }
  } finally { globalThis.fetch=previousFetch; }
});

test('dedicated portraits and legacy aliases use their shipped art with or without the manifest', async () => {
  const previousFetch = globalThis.fetch;
  const previousImage = globalThis.Image;
  let resolveManifest;
  globalThis.fetch = () => new Promise(resolve => { resolveManifest = resolve; });
  globalThis.Image = class {};
  const dedicated = {
    'soul-nurse': 'img/soul-nurse-v2.webp',
    'soul-deva': 'img/soul-deva-v2.webp',
    spirit7: 'img/spirit7-v2.webp',
  };
  const cases = Object.fromEntries(['pol','gen','lord','star','monk','nun']
    .map(key => [key, `img/souls-named/soul-${key}-v2.webp`]));
  cases.recruit = 'img/Thai/spirit-recruit-th-v3.webp';
  try {
    const { artUrl, bindZone, soulKey } = await import('../src/art.js?legacy-spirit-loading-test');
    const { soulPortrait } = await import('../src/soul-portraits.js');
    const check = () => {
      for (const zone of ['th','asia','west','cyberhell']) {
        bindZone(() => zone);
        const aliases = regionalSpiritAliases(zone);
        for (const [alias, regional] of Object.entries(aliases)) {
          const key = alias.slice(0, -zone.length - 1);
          const expected = dedicated[key] || 'img/' + regional;
          assert.equal(artUrl(key), expected, `${zone}/${key}`);
          assert.equal(artUrl(key, 'webp', zone), expected);
          assert.equal(artUrl(alias), expected);
          assert.ok(available(expected.slice(4)), expected);
        }
        assert.equal(artUrl(soulKey(7)), dedicated.spirit7);
        assert.equal(artUrl(soulPortrait({ caseK:'nurse' }, zone)), dedicated['soul-nurse']);
        assert.equal(artUrl(soulPortrait({ case:'devaMonk' }, zone)), dedicated['soul-deva']);
        for (const [key, path] of Object.entries(dedicated)) {
          assert.equal(artUrl(key + '-profile'), null);
          assert.deepEqual(soulPoseAssets(path), key === 'spirit7' ? [] : ['scared','cry'].map(p => `img/soul-poses/${key}-${p}-v2.webp`));
        }
        for (const [key, base] of Object.entries(cases)) {
          const legacy = `soul-${key}`;
          const portrait = soulPortrait({ case:key, sp:legacy }, zone);
          assert.equal(artUrl(legacy), base);
          assert.equal(artUrl(portrait), base);
          assert.equal(artUrl(portrait + '-profile'), null);
          assert.ok(available(base.slice(4)), base);
        }
      }
    };
    check();
    resolveManifest({ ok:true, json:async () => manifest });
    await new Promise(resolve => setImmediate(resolve));
    check();
    assert.equal(NOTICES['nurse-ledger'].art, dedicated['soul-nurse']);
  } finally {
    globalThis.fetch = previousFetch;
    globalThis.Image = previousImage;
  }
});

test('named cases keep their identity in interrogation reactions and battle cards', () => {
  for (const key of ['pol','gen','lord','star','monk','nun','recruit']) {
    const recruit = key === 'recruit';
    const base = recruit ? 'img/Thai/spirit-recruit-th-v3.webp' : `img/souls-named/soul-${key}-v2.webp`;
    const scared = recruit ? 'img/soul-card-scared/spirit-recruit-th-v3-scared.webp' : `img/soul-poses/soul-${key}-scared-v2.webp`;
    const pressed = recruit ? 'img/soul-poses/recruit-th-necessity-v1.webp' : scared;
    const soul = { case:key, presses:2, merits:[{ t:'merit', fake:true }] };
    const game = { pressDeeds:() => [{ w:-2, known:false }] };
    assert.equal(soulPoseForPress(game, soul, { kind:recruit ? 'plea' : 'deny' }, base), pressed, key);
    if (!recruit) assert.equal(soulPoseForPress(game, soul, { kind:'boast', merit:'merit' }, base), pressed, key);
    assert.equal(soulPoseForScare(soul, base), scared, key);
    assert.equal(soulCardForScare(soul, base), scared, key);
    assert.deepEqual(new Set(soulPoseAssets(base)), new Set(recruit ? [scared,pressed] : [scared,`img/soul-poses/soul-${key}-cry-v2.webp`]), key);
    for (const path of [scared,pressed]) assert.ok(available(path.slice(4)), path);
  }
});
