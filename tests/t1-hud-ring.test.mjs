// T1 (17 Dec 2026) - town HUD: HP is a green ring round the picture (Yama card + team slots), MP / hunger bars sit under it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame } from '../src/game.js';
import { teamHudHtml, teamManageHtml } from '../src/team-hud.js';
globalThis.document = { documentElement:{}, createElement:() => ({ width:0, height:0, getContext:() => null }) };
globalThis.Image = class { set src(value) {} };
globalThis.devicePixelRatio ??= 1;
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const game = () => { const g = createGame(); g.save = () => true; g.onChange = () => {}; return g; };

test('T1: each team slot has an HP ring bound to the real morale and ONE gold hunger bar (no HP bar) under the picture', () => {
  const g = game(); const [kan] = g.crew.filter(a => !a.self); kan.morale = 37; kan.hunger = 64;
  const html = teamHudHtml(g, () => 'img/x.webp');
  assert.match(html, /<span class="hp-ring" style="--hp:37">/);
  assert.equal((html.match(/class="team-meter hunger"/g) || []).length, g.crew.filter(a => !a.self).length + (g.guard ? 1 : 0), 'one hunger bar per member');
  assert.ok(!/team-meter hp/.test(html), 'the HP bar of the slot is gone');
  assert.match(html, /title="[^"]*HP 37\/100[^"]*ความอิ่ม 64\/100/, 'numbers appear on hover');
  kan.morale = 12; assert.match(teamHudHtml(g, () => 'img/x.webp'), /--hp:12/, 'follows the value');
});

test('T1: the manage dialog keeps both bars (only the town HUD changed)', () => {
  const g = game(); const html = teamManageHtml(g, () => 'img/x.webp');
  assert.match(html, /team-meter hp/); assert.match(html, /team-meter hunger/);
});

test('T1: Yama card - ring bound to g.hp, MP bar kept, numbers in the title, battle HUD untouched', () => {
  const ui = src('src/ui.js'), html = src('index.html');
  assert.match(ui, /\$\('#hud-hp-ring'\)[^\n]*setProperty\('--hp', hpPct\)/);
  assert.match(ui, /card\.title = `HP \$\{Math\.round\(g\.hp\)\} \/ \$\{g\.hpMax\} · MP/);
  assert.match(html, /<span class="hp-ring" id="hud-hp-ring">/);
  assert.ok(!/id="hud-hp-fill"/.test(html), 'the old HP bar of the town card is gone');
  assert.match(html, /id="hud-mp-fill"/);
  assert.match(ui, /id="st-hud-hp"/, 'the battle HUD is not part of this change');
  assert.match(html, /#hud-avatar \.hp-ring\{width:calc\(clamp\(76px,9\.4vw,106px\) - 10px\)\}/, 'ring = card width - 10 px (96 px max vs 84 px picture)');
});
