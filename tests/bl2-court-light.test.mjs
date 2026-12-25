// BL2 (owner 24 Dec): the light of the interrogation page (all four zones), plus the small jobs of the same brief.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { COURT_SCENES, courtLightOn, courtMood, mountCourtLight, revealDue, revealedCount } from '../src/court-light.js';
import { scenes } from '../src/battle-light-scenes.js';
import { testimonyScene } from '../src/talk-script.js';
import { openStage } from '../src/talk-stage.js';
import { createGame } from '../src/game.js';
import { CREW_POWER, GUARD_MOVE_NAMES, TUTOR, ZONE_EVENTS, guardName } from '../src/data.js';
import { GUARD_RECIPE, RECIPE_IDS, recipeFor } from '../src/battle-fx-map.js';
import { crewAbility } from '../src/command-wheel.js';
import { kanButtonCopy, kanOrbHtml } from '../src/interrogation-ui.js';
import { CLUE_HOLDER } from '../src/interrogation.js';
import { setLang, t } from '../src/i18n.js';
import { waitingEvents } from '../src/npc-stand.js';
import { artUrl } from '../src/art.js';
import { assertModuleRelease } from './helpers/release-imports.mjs';

globalThis.document = { documentElement:{} };
globalThis.Image ||= class { set src(value) {} };
const court = 'img/map-zone1/arena-v1.webp';
const zones = ['th', 'asia', 'west', 'cyberhell'];

const originals = new Map();

// A court page made of plain objects: figures, the talk layer, and a clock the test turns by hand.
function page(t, { search='?courtlight=1', picture=court, reduced=false, soul={ said:[] }, talk=()=>null, held=()=>false }={}) {
  const queue = new Map(), nodes = [], motion = { matches:reduced };
  let time = 1000, id = 0;
  function make(tag) {
    const classes = new Set();
    const el = {
      tag, className:'', textContent:'', style:{ getPropertyValue:() => '', setProperty(k, v) { this[k] = v; } }, dataset:{}, children:[], isConnected:true,
      classList:{ add:(...k) => k.forEach(x => classes.add(x)), remove:(...k) => k.forEach(x => classes.delete(x)), contains:k => classes.has(k),
        toggle:(k, on) => on ? classes.add(k) : classes.delete(k) },
      setAttribute() {}, matches:() => false, closest() { return this; },
      append(child) { this.children.push(child); child.parent = this; },
      insertBefore(child, ref) { const from = this.children.indexOf(child); if (from >= 0) this.children.splice(from, 1);
        this.children.splice(this.children.indexOf(ref), 0, child); child.parent = this; },
      remove() { this.parent.children.splice(this.parent.children.indexOf(this), 1); this.isConnected = false; },
    };
    if (tag === 'canvas') {
      const ctx = {};
      for (const c of ['clearRect','fillRect','drawImage','translate','scale','rotate','transform','save','restore','createRadialGradient','createLinearGradient'])
        ctx[c] = () => ({ addColorStop() {} });
      el.getContext = () => ctx;
    }
    nodes.push(el);
    return el;
  }
  const globals = {
    document:{ createElement:make }, matchMedia:() => motion,
    getComputedStyle:() => ({ transform:'none', backgroundPositionY:'42%', scale:'none' }),
    requestAnimationFrame:fn => { queue.set(++id, fn); return id; }, cancelAnimationFrame:i => queue.delete(i),
  };
  for (const [key, value] of Object.entries(globals)) {
    // one test may open several pages: always hand back what was there before the first
    if (!originals.has(key)) originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    const old = originals.get(key);
    Object.defineProperty(globalThis, key, { configurable:true, writable:true, value });
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : delete globalThis[key]);
  }
  const world = make('world'), box = make('box'), dialog = { open:true };
  world.append(box);
  world.style.backgroundImage = 'url("' + picture + '?v=test")';
  Object.assign(world, { left:0, top:0, clientWidth:1440, clientHeight:900 });
  const figure = (cls, left) => {
    const root = make('figure'), img = make('img');
    root.className = cls; root.classList.add(...cls.split(' '));
    Object.assign(root, { left, top:420, width:240, height:240, img });
    Object.assign(img, { currentSrc:cls + '.webp', root });
    root.append(img);
    root.querySelector = q => q.includes('img:not') ? img : null;
    return root;
  };
  const you = figure('fig you', 100), foe = figure('fig foe', 700), nira = figure('tk-standee', 420);
  const people = [];
  world.querySelector = q => q === ':scope > .cam-stage-box' ? box : null;
  world.querySelectorAll = () => [you, foe];
  dialog.querySelectorAll = () => people;
  dialog.querySelector = () => [...people].find(p => 'speaking' in p.dataset) || null;
  world.querySelector = q => q === ':scope > .cam-stage-box' ? box : q === '[data-stage-speaking]' ? [you, foe].find(f => f.speaking) || null : null;
  const hud = { querySelector:q => q === ':scope > .cam-world' ? world : null, closest:() => dialog, classList:{ contains:() => false } };
  const rect = el => { const r = el.root || el; return { left:r.left || 0, top:r.top || 0, width:r.width || 1440, height:r.height || 900 }; };
  const ui = { rectOf:rect, spriteRect:img => ({ l:img.root.left, r:img.root.left + 240, t:img.root.top, b:img.root.top + 240 }), warm() {}, talk, held, search };
  const mount = () => mountCourtLight(hud, soul, ui);
  const tick = ms => { time = ms; const run = [...queue.values()]; queue.clear(); run.forEach(fn => fn(time)); };
  const find = cls => nodes.filter(n => n.className === cls && n.isConnected);
  /** Everything a player could see of the light. */
  const look = () => ({
    fire:find('bl-fire')[0]?.style.opacity, flash:find('bl-impact')[0]?.style.opacity,
    moods:[you, foe, ...people].map(f => f.dataset.courtLight),
    rims:nodes.filter(n => n.className === 'bl-edge' || n.className === 'bl-mask').map(n => n.style['--light-alpha']),
    pools:find('court-pool').map(n => 'on' in n.dataset),
    shades:find('bl-shadow').map(n => n.style.transform),
  });
  return { mount, tick, find, look, world, box, you, foe, nira, people, dialog, nodes, queue, soul, hud };
}

test('BL2 switch: on without a word, off with ?courtlight=0 or ?light=0', () => {
  for (const on of ['', undefined, '?courtlight=1', '?courtlight=1&light=1', '?battlelight=0', '?blockout=1'])
    assert.equal(courtLightOn(on), true, String(on));
  for (const off of ['?courtlight=0', '?courtlight=true', '?courtlight', '?courtlight=1&courtlight=0', '?courtlight=1&light=0', '?light=0'])
    assert.equal(courtLightOn(off), false, String(off));
});

test('BL2 switch off = the page as it was: no node, no frame, the hearing is not even read', t => {
  const unread = new Proxy({}, { get(_, key) { throw new Error('read ' + String(key)); } });
  for (const config of [{ search:'?courtlight=0' }, { search:'?courtlight=1&light=0' }, { picture:'img/theme-v4/no-such-court.webp' }]) {
    const a = page(t, { ...config, soul:unread });
    assert.equal(a.mount(), null);
    assert.deepEqual(a.world.children, [a.box]);
    assert.equal(a.queue.size, 0);
    assert.equal(a.you.dataset.courtLight, undefined);
    assert.equal(a.you.classList.contains('court-lit'), false);
  }
});

test('BL2 the lamps are the battle picture\'s own data; every zone\'s court is lit', () => {
  for (const key of Object.keys(COURT_SCENES)) assert.ok(scenes[key], key);
  assert.deepEqual(Object.keys(COURT_SCENES), [court, ...zones.slice(1).map(zone => `img/theme-v4/arena-${zone}.webp`)]);
  const source = readFileSync(new URL('../src/court-light.js', import.meta.url), 'utf8');
  assert.match(source, /from '\.\/battle-light\.js'/);
  assert.match(source, /from '\.\/battle-light-scenes\.js'/);
  assert.doesNotMatch(source, /tone:\s*'fire'|createRadialGradient/, 'no second copy of the lamps or the pool painter');
});

test('BL2 no hint: before anything is opened, every hidden truth gives the same light', t => {
  // the light may read the record's row kinds and nothing else: anything else throws
  const sealed = kinds => new Proxy({ said:kinds.map(kind => new Proxy({ kind }, { get(o, k) { if (k !== 'kind') throw new Error('row.' + String(k)); return o.kind; } })) },
    { get(o, key) { if (key !== 'said') throw new Error('read soul.' + String(key)); return o.said; } });
  const states = [[], ['deny'], ['claim'], ['deny', 'claim', 'claim'], ['deny', 'kin'], ['deny', 'hint'], ['solid'], ['boast', 'plea']];
  let first;
  for (const kinds of states) {
    const a = page(t, { soul:sealed(kinds) });
    a.mount();
    const seen = [1000, 1100, 1400, 2500].map(ms => { a.tick(ms); return a.look(); });
    assert.ok(seen.every(s => s.flash === '0' || s.flash === '0.000'), kinds.join());
    first ||= seen;
    assert.deepEqual(seen, first, kinds.join());
  }
  // and a repaint of a desk whose facts were opened earlier does not light them again
  for (const soul of [{ said:[] }, { said:[{ kind:'truth' }], pure:true }, { said:[{ kind:'confess' }], pure:false }]) {
    const a = page(t, { soul });
    a.mount(); a.tick(1000); a.tick(1100);
    assert.equal(+a.find('bl-impact')[0].style.opacity, 0);
  }
});

test('BL2 reveal: one gold flash after the press has played out, never twice', t => {
  let held = true;
  const soul = { said:[{ kind:'deny' }] };
  const a = page(t, { soul, held:() => held });
  a.mount(); a.tick(1000);
  soul.said.push({ kind:'truth' });
  a.tick(1100); a.tick(1200);
  assert.equal(+a.find('bl-impact')[0].style.opacity, 0, 'the spirit is still reacting');
  held = false;
  a.tick(1300); a.tick(1380);
  assert.ok(+a.find('bl-impact')[0].style.opacity > .9);
  a.tick(1900);
  assert.equal(+a.find('bl-impact')[0].style.opacity, 0, 'short');
  a.mount(); a.tick(2000); a.tick(2080);
  assert.equal(+a.find('bl-impact')[0].style.opacity, 0, 'mounting the same page again does nothing');
  const again = page(t, { soul });
  again.mount(); again.tick(2100); again.tick(2180);
  assert.equal(+again.find('bl-impact')[0].style.opacity, 0, 'a repainted desk remembers');
});

test('BL2 reveal under a talk scene waits for the line that tells the fact', t => {
  const stage = { reveal:false };
  const soul = { said:[{ kind:'deny' }] };
  const a = page(t, { soul, talk:() => stage });
  a.mount(); a.tick(1000);
  soul.said.push({ kind:'truth' });
  a.tick(1100); a.tick(1200);
  assert.equal(+a.find('bl-impact')[0].style.opacity, 0, 'the spirit is still on an earlier line');
  stage.reveal = true;
  a.tick(1300); a.tick(1380);
  assert.ok(+a.find('bl-impact')[0].style.opacity > .9);
  assert.equal(revealDue(1, 1, stage, false), false);
  assert.equal(revealedCount({ said:[{ kind:'truth' }, { kind:'deny' }, { kind:'confess' }] }), 2);
});

test('BL2 reduced motion: still lamps, no flash, no fade', t => {
  const soul = { said:[] };
  const a = page(t, { reduced:true, soul });
  a.mount(); a.tick(1000);
  const before = a.look();
  soul.said.push({ kind:'truth' });
  for (const ms of [1080, 1900, 3300]) {
    a.tick(ms);
    assert.equal(a.look().fire, before.fire);
    assert.equal(+a.look().flash, 0);
  }
  const css = a.find('bl-style')[0].textContent;
  assert.match(css, /prefers-reduced-motion: reduce\)\s*\{[^}]*transition:none!important/);
});

test('BL2 speaker: whoever talks is marked, the others dim, nobody talking = everybody as before', t => {
  const stage = {};
  let talking = stage;
  const a = page(t, { talk:() => talking });
  a.people.push(a.nira);
  a.mount(); a.tick(1000);
  assert.deepEqual(a.look().moods, ['idle', 'idle', 'idle']);
  a.foe.speaking = true; a.tick(1100);
  assert.deepEqual(a.look().moods, ['other', 'speaker', 'other']);
  assert.deepEqual(a.look().pools, [false, true, false]);
  a.foe.speaking = false; a.nira.dataset.speaking = ''; a.tick(1200);
  assert.deepEqual(a.look().moods, ['other', 'other', 'speaker']);
  talking = null; a.tick(1300);
  assert.deepEqual(a.look().moods, ['idle', 'idle', 'idle']);
  assert.deepEqual(a.look().pools, [false, false, false]);
  assert.equal(courtMood(1, null), 'idle');
  const css = a.find('bl-style')[0].textContent;
  assert.match(css, /data-court-light=speaker\][^{]*\{filter:brightness\(1\.\d+\)/);
  assert.match(css, /transition:filter \.45s ease/);
});

test('BL2 the light leaves with the page', t => {
  const a = page(t);
  a.mount(); a.tick(1000);
  assert.equal(a.find('bl-shadow').length, 2);
  a.dialog.open = false; a.tick(1100);
  assert.equal(a.queue.size, 0);
  assert.deepEqual(a.world.children, [a.box]);
  assert.equal(a.you.dataset.courtLight, undefined);
});

test('BL2 only the rows that tell an opened fact carry the reveal mark to the talk stage', () => {
  const rows = [{ kind:'deny', text:'"ผมไม่ได้ทำครับ"' }, { kind:'truth', text:'📂 นิราเปิดรายการกรรม — เรื่องหนึ่ง' }, { kind:'confess', text:'"ผมทำเองครับ"' }, { kind:'claim', text:'"ผมสร้างวัดครับ"' }];
  const lines = testimonyScene(rows, { name:'ผู้ตาย', case:'pol' }, { zone:'th', lang:'th' });
  assert.deepEqual(lines.map(l => !!l.reveal), [false, true, true, false]);
  assert.ok(lines.every(l => l.reveal === true || !('reveal' in l)));
  const handle = openStage({ where:'court', zone:'th' });
  assert.equal(handle.stage.reveal ?? false, false);
  handle.speak('soul', true); assert.equal(handle.stage.reveal, true);
  handle.speak('nira'); assert.equal(handle.stage.reveal, false);
  handle.close?.();
});

test('BL2 the orb names the examiner of the zone, Thai and English', () => {
  for (const zone of zones) {
    const [th, en] = CLUE_HOLDER[zone];
    for (const [lang, who] of [['th', th], ['en', en]]) {
      const copy = kanButtonCopy(zone, lang);
      for (const key of ['ariaLabel', 'tipLine1', 'tipPriceMp', 'tipPriceInsight']) assert.ok(copy[key].includes(who), `${zone} ${lang} ${key}`);
      assert.doesNotMatch(Object.values(copy).join(), /\{who\}/);
      const html = kanOrbHtml({ zone, kanClueWhy:() => '', crewOf:() => ({}), kanClueCost:() => ({ mp:4, morale:4, cooldownSeconds:30 }) }, {}, 'x', '', lang);
      assert.ok(html.includes(who), `${zone} ${lang}`);
      if (zone !== 'th') assert.doesNotMatch(html, /กานต์|\bKan's|\bKan opens/);
    }
    const g = createGame(); g.zone = zone;
    const soul = { id:1, lines:[] };
    g.queue = [soul]; g.caseReady = () => true;
    assert.ok(g.kanClueWhy(soul).startsWith(`${th}ยังไม่พร้อม`), g.kanClueWhy(soul));
  }
});

test('BL2 the Guard of each zone: his own name, move and effect - the same numbers', () => {
  const club = /^club/;
  assert.equal(recipeFor('guard'), 'club_big');
  for (const zone of zones) {
    for (const action of ['guard', 'crew:guard']) {
      const recipe = recipeFor(action, { zone });
      assert.equal(recipe, GUARD_RECIPE[zone]);
      assert.ok(RECIPE_IDS.includes(recipe));
      assert.equal(club.test(recipe), zone === 'th', 'the club is Zone 1 only');
    }
    const g = createGame(); g.zone = zone; g.coin = 99999; g.guardTestNeeded = () => false;
    g.zoneEvents = { th:{ frontierBreach:'cleared' }, asia:{ asiaGuardTest:'cleared' }, west:{ westVampireBreach:'cleared' }, cyberhell:{ cyberBreach:'cleared' } };
    g.party.members = [];
    g.startBattle({ id:1, who:'t', name:'t', sp:1, sex:'m', deserved:10 });
    assert.equal(g.hireGuard(), true);
    assert.equal(g.battleAct('guard'), true);
    const said = g.battle.log.join('\n');
    assert.ok(said.includes(`${guardName(zone)}ใช้${GUARD_MOVE_NAMES[zone].th} — `), said);
    assert.doesNotMatch(said, /ยักษ์|ฟาด/);
    for (const lang of ['th', 'en']) {
      setLang(lang);
      assert.match(crewAbility('guard', zone), lang === 'en' ? /^Heavy strike \d+$/ : /^โจมตีหนัก \d+$/);
      assert.ok(t('mob.spawnRiverGuard', { guard:guardName(zone, lang) }).includes(guardName(zone, lang)));
    }
    setLang('th');
  }
  assert.equal(CREW_POWER.guard.dmg, 60);
  assert.ok(TUTOR.find(s => s.k === 'pret').hint.includes('{guard}'));
  for (const file of ['ui.js', 'game.js', 'data.js', 'i18n.js']) {
    const left = readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8').split('\n')
      .filter(line => !/^\s*(\/\/|\*|\/\*)/.test(line)).map(line => line.replace(/\/\/.*$/, ''))
      .filter(line => line.includes('ยักษ์ทวารบาล'));
    // what is left is the fallback name and Zone 2's own proving-fight story (its text is not this task's to change)
    assert.ok(left.every(line => /name:'ยักษ์ทวารบาล'/.test(line)), `${file}: ${left.join(' | ')}`);
  }
});

test('BL2 every challenger waiting on a map asks for a picture that exists', () => {
  let seen = 0;
  for (const zone of zones) {
    const g = { zone, zoneEventStatus:() => 'pending', devaTestStatus:() => 'pending', eventMapClosed:new Proxy({}, { get:() => true }) };
    for (const ev of waitingEvents(g)) {
      const url = artUrl(ev.art, 'png', zone);
      assert.ok(url && existsSync(new URL(`../${url.split('?')[0]}`, import.meta.url)), `${zone} ${ev.key} ${ev.art} -> ${url}`);
      seen++;
    }
  }
  assert.ok(seen >= 12, String(seen));
  for (const art of ['boss-phantom404-cyberhell', 'boss-loki-west'])
    assert.ok(Object.values(ZONE_EVENTS).flat().some(e => e.foe?.sp === art), art);
  const scene = readFileSync(new URL('../src/scene.js', import.meta.url), 'utf8');
  assert.match(scene, /ev\.art === 'boss-phantom404-cyberhell' && !g\.storySeen\?\.\['z4-reveal'\]/, 'a black shape until the mask comes off');
});

test('BL2 release: every changed module has one versioned identity', () => {
  assertModuleRelease('src/court-light.js', undefined, 'src/ui.js');
  for (const file of ['src/battle-light.js', 'src/battle-fx-map.js', 'src/command-wheel.js', 'src/data.js', 'src/game.js', 'src/i18n.js',
    'src/interrogation-ui.js', 'src/npc-stand.js', 'src/scene.js', 'src/talk-script.js', 'src/talk-stage.js']) assertModuleRelease(file);
});
