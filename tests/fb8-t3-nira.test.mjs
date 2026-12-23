// FB8 MN2: Nira's portrait follows the zone on screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

// art.js learns the zone folders from the manifest it fetches on load
const manifest = readFileSync(new URL('../img/manifest.json', import.meta.url), 'utf8');
globalThis.fetch = async () => ({ ok:true, json:async () => JSON.parse(manifest) });
const { artUrl, bindZone } = await import('../src/art.js');
await new Promise(done => setTimeout(done, 50));

const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
const source = ui.slice(ui.indexOf('const crewArt ='), ui.indexOf('\nfunction battleTurnOrderHtml'));

test('MN2: an actor of every zone wears the outfit of the zone on screen', () => {
  let zone = 'th';
  bindZone(() => zone);
  const crewArt = new Function('artUrl', 'LAMP', 'summonIconUrl', source + ';return crewArt')(artUrl, {}, () => '');
  for (const [z, file] of [['th', 'img/crew-nira-profile.webp'], ['asia', 'img/Asia/crew-nira-asia-profile.webp'],
    ['west', 'img/West/crew-nira-west-profile.webp'], ['cyberhell', 'img/CyberHell/crew-nira-cyberhell-profile.webp']]) {
    zone = z;
    const got = crewArt({ k: 'nira', homeZone: 'global' }, '-profile');
    assert.ok(existsSync(new URL('../' + got, import.meta.url)), got);
    assert.equal(got, file);
  }
  bindZone(() => 'th');
});
