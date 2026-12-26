// HIT1 task 0 (owner 26 Dec "take it out, Fast Travel is by the ferry now"): the four-zone map window and its button are gone; the boat alone moves between cities.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { TRAVEL_ZONES, initializeZoneTravel, harbourDestinations, canTravelZone, finishZoneArrival } from '../src/zone-travel.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
/** a save whose world is free (nothing seized), with the four cities visited and every port open */
const world = (zone, ports = TRAVEL_ZONES) => {
  const g = { zone, bossCleared:{ th:true, asia:true, west:true, cyberhell:true }, zoneEvents:{}, zoneSave:{}, storySeen:{} };
  initializeZoneTravel(g, { version:1, visited:Object.fromEntries(TRAVEL_ZONES.map(k => [k, true])), ports:Object.fromEntries(ports.map(k => [k, true])) });
  return g;
};

test('HIT1: from every city the boat reaches every other visited city with an open port', () => {
  for (const from of TRAVEL_ZONES) {
    const g = world(from), others = TRAVEL_ZONES.filter(k => k !== from);
    assert.deepEqual(harbourDestinations(g), others, from);
    for (const to of others) {
      assert.equal(canTravelZone(g, to, 'boat'), true, `${from} -> ${to}`);
      const arrived = world(from); arrived.zone = to;
      assert.equal(finishZoneArrival(arrived, from, to, 'boat'), true, `arrive ${from} -> ${to}`);
    }
  }
});

test('HIT1: a city whose port was never opened is still not a destination', () => {
  assert.deepEqual(harbourDestinations(world('th', ['th', 'west'])), ['west']);
});

test('HIT1: the four-zone map window, its button and its files are gone, and no text tells the player to press it', () => {
  const ui = read('src/ui.js'), html = read('index.html');
  for (const gone of ['openZone()', 'function openZone(', "$('#zone')", 'zone-map.js', 'zone-world-map', 'data-zone-menu']) assert.ok(!ui.includes(gone), gone);
  for (const gone of ['id="zone"', 'zone-map.js', 'zonepick', 'world-map']) assert.ok(!html.includes(gone), gone);
  for (const f of ['src/zone-map.js', 'img/zone-world-map.webp']) assert.equal(existsSync(new URL(`../${f}`, import.meta.url)), false, f);
  for (const f of ['img/preload-catalog.json', 'img/manifest.json']) assert.ok(!read(f).includes('zone-world-map'), f);
  for (const f of ['src/ui.js', 'src/data.js']) assert.doesNotMatch(read(f), /กดปุ่ม 🗺️ ย้ายโซน|ใช้ย้ายโซน/, f);
  // the boatman's own "sail" choice and the boss rematch at the pier stay
  assert.match(ui, /data-harbour-sail/);
  assert.match(ui, /data-rematch/);
});
