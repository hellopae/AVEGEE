// B3 Dale: battle/team cards must describe the actual actor (zone + training), not the first crew of the same kind.
// Found in review: cross-zone final team showed one taan value (69) on all four taan cards while real damage was 35/47/57/69.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
test('B3 battle helper buttons, cooldown title and final-team cards pass the actor object to crewAbility', () => {
  // B6 selects one actor before showing their special; retain identity and description checks.
  assert.match(ui, /const special = actor\.k === 'guard' \? 'guard' : `crew:\$\{crewBattleKey\(actor\)\}`/);
  const specialChoice = ui.match(/const specialChoice = ([^\n]+)/)?.[1];
  assert.ok(specialChoice, 'selected special belongs to the current actor');
  assert.match(specialChoice, /battleChoice\(special, crewArt\(actor, '-profile'\)/);
  assert.match(specialChoice, /actor\.k === 'nira' \? .*g\.allyStats\(actor\)\.heal.* : crewAbility\(actor\)/,
    'Nira healing and ordinary helper descriptions both use the actual actor');
  assert.match(ui, /updateSpecial\(button,g\.crewHelpWhy\(c\),c\)/);
  assert.match(ui, /button\.title=why\?tx\(why\):crewAbility\(actor\);/);
  assert.match(ui, /tx\('ท่าสู้'\)\}: <b>\$\{crewAbility\(c\)\}<\/b> · \$\{esc\(t\('power\.cooldownLine',\{n:BATTLE\.crewCd\}\)\)\}/);
  assert.doesNotMatch(ui, /crewAbility\(c\.k\)\}<\/small>`;\s*\n\s*\}\)\.join/);
});
