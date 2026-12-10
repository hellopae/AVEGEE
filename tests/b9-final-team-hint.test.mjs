import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { CREW } from '../src/data.js';
import { needsFinalTeamHint } from '../src/final-event.js';
import { t } from '../src/i18n.js';
import { actorFromLegacy } from '../src/roster.js';
import { finalGame } from './final-event-helpers.mjs';

const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
const hintSource = ui.slice(ui.indexOf('function openFinalPreparationWithHint('),
  ui.indexOf('function openFinalPreparation('));

function fixture() {
  const g = finalGame();
  g.crew = CREW.map(def => actorFromLegacy(def, g.zone));
  const reserve = actorFromLegacy({ k:'taan' }, 'th');
  g.roster = { [reserve.id]:reserve };
  const candidates = g.finalTeamCandidates();
  g.party.finalMembers = candidates.slice(0, g.teamLimits.finalTeamMax).map(c => c.id);

  const preparations = [];
  let hint, closeHint;
  const open = runInNewContext(hintSource + '\nopenFinalPreparationWithHint;', {
    g, t, esc:String, needsFinalTeamHint,
    modal:html => { hint = html; },
    onDlgClose:callback => { closeHint = callback; },
    openFinalPreparation:id => preparations.push(id),
  });
  return { g, candidates, open, preparations, get hint() { return hint; }, close:() => closeHint() };
}

test('B9: a recovering selection leaves room for a usable reserve; closing the hint opens preparation', () => {
  const view = fixture();
  view.candidates[0].recoverUntil = Date.now() + 60_000;
  view.open('minion:1');
  assert.match(view.hint, /<h2>ทีมยังไม่ครบ<\/h2>/);
  assert.match(view.hint, /ไปหานิราเพื่อจัดทีมได้สูงสุด 6 คน/);
  assert.deepEqual(view.hint.match(/<button[^>]*>[^<]*<\/button>/g), [
    '<button class="gold" data-close>รับทราบ</button>',
  ]);
  assert.deepEqual(view.preparations, []);
  view.close();
  assert.deepEqual(view.preparations, ['minion:1']);
});

test('B9: six usable selections open preparation directly even when a reserve exists', () => {
  const view = fixture();
  assert.equal(view.candidates.length, 7);
  view.open('ruler:th');
  assert.equal(view.hint, undefined);
  assert.deepEqual(view.preparations, ['ruler:th']);
});

test('B9: a short team skips the hint if the unselected reapers are exhausted or recovering', () => {
  const view = fixture();
  view.g.party.finalMembers.pop();
  view.candidates[5].morale = 0;
  view.candidates[6].recoverUntil = Date.now() + 60_000;
  view.open();
  assert.equal(view.hint, undefined);
  assert.deepEqual(view.preparations, [null]);
});
