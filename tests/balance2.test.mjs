import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createGame} from '../src/game.js';
import {questOwnerButtonHtml} from '../src/quest-panels.js';
import {CREW, GUARD, BATTLE, ZONES, TUTOR} from '../src/data.js';
import {COMBAT_SKILLS} from '../src/combat-skills.js';
import {teamManageHtml} from '../src/team-hud.js';
import {recommendedHire, hireRank} from '../src/unlocks.js';
import {ABILITY_REWARDS} from '../src/story.js';
import {ENCOUNTER_BALANCE} from '../src/encounter-balance.js';
import {scaleEncounter} from '../src/party-balance.js';
import {assertModuleRelease,assertStylesheetRelease} from './helpers/release-imports.mjs';
const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
const noOp=()=>{};
function functionSource(name) {
  const start=ui.indexOf(`function ${name}(`),end=ui.indexOf('\n}\n',start)+2;
  assert.ok(start>=0&&end>start);return ui.slice(start,end);
}
test('BALANCE-2 team-management buttons remove and restore taan+nira without moving map actors',()=>{
 const g=createGame();g.save=()=>true;g.onChange=noOp;
 assert.deepEqual(g.party.members,['taan','nira']);const positions=g.crew.map(({id,x,y,follow})=>({id,x,y,follow}));
 for(const kind of ['taan','nira']){
  assert.match(teamManageHtml(g,()=>''),new RegExp('data-team-party="'+kind+'" aria-pressed="true"'));
  assert.equal(g.toggleParty(kind),true);assert.equal(g.party.members.includes(kind),false);
  assert.match(teamManageHtml(g,()=>''),new RegExp('data-team-party="'+kind+'" aria-pressed="false"'));
  assert.equal(g.toggleParty(kind),true);assert.equal(g.party.members.includes(kind),true);
 }
 assert.deepEqual(g.crew.map(({id,x,y,follow})=>({id,x,y,follow})),positions);assert.equal(g.crewOf('nira').follow,true);assert.ok(!g.crewOf('taan').follow);
});
test('BALANCE-2 tutor keeps the exact approved sentence; intro and help disclose back-line support',()=>{
  assert.equal(TUTOR.find(t=>t.k==='read').text,'"ทางซ้ายมือเจ้าคือนิรา หน้าที่ของเธอคืออ่านสำนวนให้เจ้าฟัง และคอยช่วยอยู่ด้านหลังเวลาออกศึก เธอไม่ลงทัณฑ์ให้ใครทั้งนั้น ส่วนทัณฑ์ที่ยืนอยู่ตรงกระทะนั่นคือคนเดียวที่รับเวรได้ตอนนี้ — เจ้ามีคนสองคน จำไว้"');
  assert.match(functionSource('openIntro'),/นิราจะอ่านสำนวนให้ท่าน และแค่คอยช่วยอยู่ด้านหลัง/);
  assert.match(functionSource('openHelp'),/นิรา<\/b> จะอ่านสำนวนให้ท่าน และแค่คอยช่วยอยู่ด้านหลัง/);
});
test('BALANCE-2 every new move renders an unclipped-name row, ultimate chip short name and full tooltip/manual',()=>{
  const start=ui.indexOf('    const battleChoice = '),end=ui.indexOf('    const battleItem = ',start);
  const choice=vm.runInNewContext(ui.slice(start,end)+'\nbattleChoice;',{COMBAT_SKILLS,b:{},yamaSkillRemaining:()=>0,esc:String});
  for(const [key,def] of Object.entries(COMBAT_SKILLS)) {
    const html=choice(key,'img/icon.webp',def.name,true,'ready');
    assert.match(html,/class="orb-choice combat-skill-choice"/);
    const text=html.match(/<b>(.*?)<\/b>/)[1].replace(/<[^>]+>/g,'');
    assert.equal(text,def.shortName||def.name);assert.equal(def.chipParts.join(''),text);
    assert.ok(html.includes('<wbr>'));
    // Q3: combat skills expose the full name via aria-label, not a native title tooltip (the tooltip covered the power list)
    assert.ok(html.includes(`aria-label="${def.name} · ready"`));assert.doesNotMatch(html,/ title=/);assert.doesNotMatch(html.match(/<b>(.*?)<\/b>/)[1],/…|\.\.\./);
  }
  assert.equal(COMBAT_SKILLS.teamJudgment.shortName,'ประสานพิพากษา');
  assert.equal(ABILITY_REWARDS.teamJudgment.name,COMBAT_SKILLS.teamJudgment.name);
  const css=readFileSync(new URL('../src/battle-turns.css',import.meta.url),'utf8');
  // Source contracts only: no browser/font layout is available in this sandbox.
  // The final, high-specificity rules override the earlier 1280px and <=700px rows.
  for(const selector of ['.orb-choice.combat-skill-choice{','.orb-choice.combat-skill-choice b{','.orb-choice.combat-skill-choice i{'])assert.ok(css.includes(selector));
  const overrides=css.slice(css.indexOf('/* BALANCE-2:'));
  assert.match(overrides,/height:auto!important/);assert.match(overrides,/grid-template-rows:auto auto/);
  assert.match(overrides,/b\{[^}]*white-space:normal;overflow:visible;text-overflow:clip;word-break:normal;overflow-wrap:normal/);
  assert.match(overrides,/i\{[^}]*grid-row:2;max-width:none;white-space:normal/);
});
test('BALANCE-2 enemy scaling freezes the initial party count and does not rescale an ongoing/restored wave',()=>{
  for(const [key,sizes] of Object.entries(ENCOUNTER_BALANCE))for(const [size,tuning] of Object.entries(sizes)) {
    assert.ok(tuning.hp>0&&tuning.atk>0,key);
    const [zone,...parts]=key.split(':'),kind=parts.join(':');
    const b={zone,kind:kind==='frontier'?'frontier':'zoneBoss',wave:1,foes:[{id:'boss',boss:true,hp:100,maxHp:100,atk:[10,20]}]};
    if(!['boss','frontier','breach'].includes(kind))b.encounter=kind;
    if(kind==='breach')b.kind='frontierBreach';
    scaleEncounter(b,Number(size));const copy=structuredClone(b);scaleEncounter(b,3);assert.deepEqual(b,copy);
    const restored=structuredClone(b);scaleEncounter(restored,7);assert.deepEqual(restored,copy);
  }
});
test('BALANCE-2 changed runtime modules share release identities; stylesheet is versioned',()=>{
  for(const file of ['data','ui','combat-skills','party-balance','encounter-balance'])assertModuleRelease(`src/${file}.js`);
  assertStylesheetRelease('src/battle-turns.css');
  assertModuleRelease('src/encounter-balance.js',undefined,'src/party-balance.js');
});

test('BALANCE-2 Western hypnosis uses the initial party size for its solo-Yama enemy group',()=>{
  const g=createGame();g.battle={zone:'west',kind:'zoneEvent',eventKey:'westVampireBreach',wave:4,
    balance:{wave:3,partySize:6},foes:[{id:'hypnotized',hp:91,maxHp:91,atk:[12,18],boss:false}]};
  g.battleActors=()=>[{id:'you'}];g.prepareEncounter();
  const tuning=ENCOUNTER_BALANCE['west:hypnosis'][6];
  assert.equal(g.battle.balance.partySize,6);assert.equal(g.battle.foes.length,1);
  assert.equal(g.battle.foes[0].hp,Math.round(91*tuning.hp));
  assert.deepEqual(g.battle.foes[0].atk,[12,18].map(v=>Math.max(1,Math.round(v*tuning.atk))));
  const approach={zone:'west',kind:'zoneEvent',eventKey:'westVampireBreach',wave:3,
    foes:[{id:'approach',hp:91,maxHp:91,atk:[12,18],boss:false}]};
  scaleEncounter(approach,6);
  assert.deepEqual([approach.foes[0].hp,approach.foes[0].atk],[91,[12,18]]);
});

test('Western breach simulation distinguishes a scripted guest from a selected guard', async () => {
  const {setup}=await import('../scripts/sim-balance2.mjs');
  const build = size => setup({zone:'west',kind:'breach',fullBreach:true,moves:true,size});
  const invited = build(3);
  assert.equal(invited.guard.breachGuest,true);
  assert.equal(invited.battleActors().length,4);
  const selected = build(4);
  assert.ok(!selected.guard.breachGuest);
  assert.equal(selected.battleActors().length,4);
});

test('BALANCE-2 historical evidence retains its original input hashes; W4 progression requires its own balance run',async()=>{
  const {createHash}=await import('node:crypto');
  const {scenarios,simulate,outDir}=await import('../scripts/sim-balance2.mjs');
  const before=JSON.parse(readFileSync(outDir+'before.json')),after=JSON.parse(readFileSync(outDir+'after.json'));
  const id=r=>`${r.zone}/${r.size}/${r.kind}/${r.encounter||''}/${r.moves}`;
  const expected=scenarios().flatMap(s=>[id({...s,moves:false}),id({...s,moves:true})]).sort();
  for(const report of [before,after]){
    assert.equal(report.count,200);assert.deepEqual(report.rows.map(id).sort(),expected);
    for(const r of report.rows)assert.equal(r.samples,200);
  }
  for(const r of after.rows){
    assert.ok(r.winRate>0&&r.winRate<100,id(r));assert.equal(r.timeouts,0,id(r));
    if(r.kind==='frontier'||r.encounter?.startsWith('minion:'))assert.ok(r.winRate>=70&&r.winRate<=90,id(r));
    else assert.ok(r.winBossRounds>=4&&r.winBossRounds<=7,id(r));
  }
  // Z4-TOWN-A changes only map positions/skin-save migration in these shared
  // modules. Undo the exact reviewed snippets before authenticating the original
  // simulation input. Every other byte (including all combat code) stays hashed;
  // do not relabel or overwrite the 32,000-trial BALANCE-2 evidence as a new run.
  const mapOnly=JSON.parse(readFileSync(new URL('./fixtures/z4-town-a-map-only-changes.json',import.meta.url)));
  const saveOnly=JSON.parse(readFileSync(new URL('./fixtures/home-save-slots-runtime-changes.json',import.meta.url)));
  const recoveryOnly=JSON.parse(readFileSync(new URL('./fixtures/recovery-120-runtime-changes.json',import.meta.url)));
  const sentenceOnly=JSON.parse(readFileSync(new URL('./fixtures/punishment-noncombat-changes.json',import.meta.url)));
  // W4 changes only unlock sources/reward timing here, not damage math. Authenticate
  // historical inputs after undoing these exact reviewed snippets; BALANCE-W4 remains pending.
  const storyOnly=JSON.parse(readFileSync(new URL('./fixtures/w4-story-progression-changes.json',import.meta.url)));
  const daisOnly=JSON.parse(readFileSync(new URL('./fixtures/dais-navigation-noncombat-changes.json',import.meta.url)));
  // KO-CREW (6 Nov): only WHEN a fallen teammate's tea-house rest starts (battle end instead of the fall); no damage / HP / morale / cooldown number is touched.
  const koOnly=JSON.parse(readFileSync(new URL('./fixtures/ko-crew-runtime-changes.json',import.meta.url)));
  // FB-UI (10 Nov): zone-1 tea pavilion drawn mirrored (STATION_FLIP table entry, render orientation only).
  const flipOnly=JSON.parse(readFileSync(new URL('./fixtures/fb-ui-1110-noncombat-changes.json',import.meta.url)));
  // BATTLE-FX (10 Nov): the zone boss's cutscene move comes every 2nd attack (data.js, game.js), the boss rows of encounter-balance.js get a bossHp/addsHp/ATK correction
  // (re-fitted to the same win rates, output/coordination/2026-11-10-battle-fx/) and a border fight rolls 1-3 demons.  This IS a deliberate combat change, so the
  // exact reversible snippets are kept in a fixture and the 32,000-trial evidence above stays untouched; the new numbers live in the battle-fx folder.
  const fxOnly=JSON.parse(readFileSync(new URL('./fixtures/battle-fx-runtime-changes.json',import.meta.url)));
  // QUEST-REWARDS (10 Nov): three end-of-quest fights (own battle kind 'questFight', foes of its own), three roster-bound quest moves, rope/gauze/taunt.  None of it is reachable from the fights the
  // 32,000 trials measured (ordinary kinds never set `aim` / `seal` / `taunt`; no random draw was added to them) — the new fights have their own simulation: scripts/sim-quest-fights.mjs,
  // output/coordination/2026-11-10-quest-rewards/.  Reversible snippets, same method as above.
  const questOnly=JSON.parse(readFileSync(new URL('./fixtures/quest-rewards-runtime-changes.json',import.meta.url)));
  // FOOD-SYSTEM changes only map food/rest/save plumbing, with separate regression tests.
  const foodOnly=JSON.parse(readFileSync(new URL('./fixtures/food-system-runtime-changes.json',import.meta.url)));
  // WEBP (12 Nov): PNG/JPEG art shipped as WebP to shrink the deploy; only the file-extension of image paths in data.js / game.js changed. Reversible snippets, same method.
  const webpOnly=JSON.parse(readFileSync(new URL('./fixtures/webp-1112-asset-ext-changes.json',import.meta.url)));
  // FB2-A (13 Nov): the central-stock eating rate per working reaper (BAL.foodEatRate 0.5 -> 0.17); economy only, no damage / HP / cooldown number is touched. Reversible snippet, same method.
  const fb2Only=JSON.parse(readFileSync(new URL('./fixtures/fb2-a-noncombat-changes.json',import.meta.url)));
  // FB2-B (13 Nov): the warrant picker's Plerng food rule moved into one shared constant (PLERNG_WARRANT_FOOD, same value 2) so the team page can show it; text/label only. Reversible snippets, same method.
  const fb2bOnly=JSON.parse(readFileSync(new URL('./fixtures/fb2-b-noncombat-changes.json',import.meta.url)));
  // Z1-EVENTS (13 Nov, owner's Zone 1 story order): WHEN the story beats happen (case 3 / 5 / 6 / 9 / 12 / 15), the frontier breach as 3 waves + the border boss with the
  // team move as its closing blow, the Guard joining through that event, the new Sita / Hanuman test fight. The breach and Hanuman rows are NEW encounters (not among the
  // 32,000 measured trials) and have no balance run yet — see Output/Toby/2026-11-13-avegee-z1-events.md. Reversible snippets, same method (scripts/build-z1-events-hash-fixture.py).
  const z1Only=JSON.parse(readFileSync(new URL('./fixtures/z1-events-runtime-changes.json',import.meta.url)));
  // RETURN-GUARDS (21 Nov, codex/summon-command-icon-20261121): the Guard duel at each seized city's gate on the walk back (RETURN_GUARD_EVENTS - NEW encounters, not among the 32,000
  // measured trials, no balance run yet), Sword Grove practice (kind 'practice', a copy of the team that is thrown away), English boss names / arrival lines; no existing damage / HP / cooldown number changed. Reversible snippets, same method.
  const returnOnly=JSON.parse(readFileSync(new URL('./fixtures/return-guards-1121-runtime-changes.json',import.meta.url)));
  // FB3-T1 (26 Nov): the Flee command is gone from every fight (game.js) and the team move ประสานพิพากษา hits harder, with a 60% boss cap (combat-skills.js) - the owner asked for it ("ยมทูตแต่ละคนโจมตีเบาจัง").
  // A deliberate combat change, so reversible snippets (scripts/build-fb3-t1-hash-fixture.py); the 32,000-trial evidence is not relabelled - the balance run for the new numbers is T11.
  const fb3Only=JSON.parse(readFileSync(new URL('./fixtures/fb3-t1-runtime-changes.json',import.meta.url)));
  // FB3-T3 (26 Nov): the interrogation room - Sita's hearing is the ordinary room (assignBlock / press / mkCaseSoul / ensureStoryCase), the admitting statement no longer contradicts a denial (mkLines, same random draws), one statement text (MERIT_SOLID). No damage / HP / cooldown / balance number is touched. Reversible snippets (scripts/build-fb3-t3-hash-fixture.py).
  const fb3t3Only=JSON.parse(readFileSync(new URL('./fixtures/fb3-t3-runtime-changes.json',import.meta.url)));
  // FB3-T4 (26 Nov): summon system v2 - a helper called from the lamp stands in the team as one more member for 3 acts (game.js: the call, 'helper:move' / 'helper:attack', battleActors / summonedActor; the foes' hits and the team-size maths skip it;
  // combat-skills.js: the team combo skips it). The call no longer hits; the acts split the old one-hit number (lamp.js). None of it is reachable from the fights the 32,000 trials measured (they never call a helper); the balance run is T11. Reversible snippets, same method (scripts/build-fb3-t4-hash-fixture.py).
  const fb3t4Only=JSON.parse(readFileSync(new URL('./fixtures/fb3-t4-runtime-changes.json',import.meta.url)));
  // FB3-T5 (26 Nov): comments (the elder brother walks to the dais), the lamp window of the Mirror Tower (giveLamp / restore queue one more notice) - no combat, damage, HP or balance number. Reversible snippets (scripts/build-fb3-t5-hash-fixture.py).
  const fb3t5Only=JSON.parse(readFileSync(new URL('./fixtures/fb3-t5-runtime-changes.json',import.meta.url)));
  // FB3-T-LIB (26 Nov): the Guard of a seized zone fights beside Yama and Nira in the lord's fight (one more flag on the battle: guardGuest), the final battle opens at 15 cases (data.js atCases) - no damage / HP / cooldown number. Reversible snippets (scripts/build-fb3-tlib-hash-fixture.py).
  const fb3tlibOnly=JSON.parse(readFileSync(new URL('./fixtures/fb3-tlib-runtime-changes.json',import.meta.url)));
  // FB3-T6 (26 Nov): game.js queues a 'build-open-<k>' notice at a level-up that opens a building (no number touched). Reversible snippets (scripts/build-fb3-t6-hash-fixture.py).
  const fb3t6Only=JSON.parse(readFileSync(new URL('./fixtures/fb3-t6-runtime-changes.json',import.meta.url)));
  // FB3-T8 (27 Nov): Rae's R2 wording in game.js / data.js (the boast note, seven merit lines, the station and guard-title words) - text only, no number touched. Reversible snippets (scripts/build-fb3-t8-hash-fixture.py).
  const fb3t8Only=JSON.parse(readFileSync(new URL('./fixtures/fb3-t8-runtime-changes.json',import.meta.url)));
  // Blade Scrap changes item text and artwork. Keep the original balance evidence authenticated.
  const scrapOnly=JSON.parse(readFileSync(new URL('./fixtures/blade-scrap-presentation-changes.json',import.meta.url)));
  // Keep historical calibration inputs separate from the R2 event prerequisite and reward.
  const necklaceOnly=JSON.parse(readFileSync(new URL('./fixtures/r2-necklace-runtime-changes.json',import.meta.url)));
  for(const [name,hash]of Object.entries(after.runtimeHashes)){
    let source=readFileSync(new URL(`../src/${name}.js`,import.meta.url),'utf8');
    for(const change of [...(fb2Only[name]||[]),...(webpOnly[name]||[]),...(mapOnly[name]||[]),...(saveOnly[name]||[]),...(sentenceOnly[name]||[]),...(recoveryOnly[name]||[]),...(storyOnly[name]||[]),...(daisOnly[name]||[]),...(koOnly[name]||[]),...(flipOnly[name]||[]),...(fxOnly[name]||[]),...(questOnly[name]||[]),...(foodOnly[name]||[]),...(fb2bOnly[name]||[]),...(z1Only[name]||[]),...(returnOnly[name]||[]),...(fb3Only[name]||[]),...(fb3t3Only[name]||[]),...(fb3t4Only[name]||[]),...(fb3t5Only[name]||[]),...(fb3tlibOnly[name]||[]),...(fb3t6Only[name]||[]),...(fb3t8Only[name]||[]),...(scrapOnly[name]||[]),...(necklaceOnly[name]||[])].reverse()){
      assert.ok(change.after.length>0,name+': explicit map snippet');
      assert.equal(source.split(change.after).length,2,name+': map snippet occurs exactly once');
      source=source.replace(change.after,()=>change.before);
    }
    assert.equal(createHash('sha256').update(source).digest('hex'),hash,name);
  }
  // Re-run the original failing small-team scenario with production commands.  BATTLE-FX changed the boss's move rhythm on purpose, so the number of wins is no
  // longer the historical one: it has to stay within 15 percentage points of it (the fitted rows land within about 10), and the run must still be deterministic.
  const scenario={zone:'th',size:3,kind:'boss',moves:true};
  const fresh=Array.from({length:200},(_,i)=>simulate({...scenario,seed:30000+i}));
  const again=Array.from({length:20},(_,i)=>simulate({...scenario,seed:30000+i}));
  const row=after.rows.find(r=>id(r)===id(scenario));
  // FB3-T1 (26 Nov): ประสานพิพากษา hits harder on purpose, so a fight that used it can only be won MORE often than in the 32,000 trials; the lower bound stays (a fixture or a rule that made it
  // harder would still be caught), the upper bound is lifted until the new balance run (T11).
  assert.ok(fresh.filter(r=>r.result==='win').length>=row.wins-30,`wins ${fresh.filter(r=>r.result==='win').length} vs historical ${row.wins}`);
  assert.deepEqual(again.map(r=>r.result),fresh.slice(0,20).map(r=>r.result));
});
