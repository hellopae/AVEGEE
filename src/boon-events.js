// BN1 (owner 26 Dec 2026 · Output/Rae/2026-12-26-avegee-boon-bio-v2.md section 6, AGAPAE Agent) - three talk scenes of Boon, Megumi and Buffer.
// Three children of the demon people, orphaned by a war and saved by Lady Guanyin, promise to press their palms together when all three meet again.
//   E1 Zone 1 'boon-e1'  after the frontier breach, Boon in the team
//   E2 Zone 2 'boon-e2'  after Guanyin's thanks, Megumi in the team, E1 seen
//   E3 Zone 4 'boon-e3'  after case 9 (kin9) and both of Boon's errands, Buffer in the team, E1 and E2 seen, Zones 1-2 not seized
// They add no case and move nothing: each waits until no other scene or event is under way (boonSceneBusy), and is read off the game state, so a save that is
// already past the point gets it too. Nothing new is saved: storySeen[key] is set when a choice is pressed, together with the reward (closing the window before
// that plays the scene again).
import { ZONE_EVENTS } from './data.js';
import { actorStanding } from './actor-recovery.js';
import { bossJusticePending } from './boss-justice.js';
import { zoneSeized } from './seized.js';

const page = (title, rows, more = {}) => ({ title:title[0], line:rows.map(r => r[0]).join('\n'), en:{ title:title[1], line:rows.map(r => r[1]).join('\n') }, fallback:'📜', ...more });
/** `left` = the reaper the scene is about (Rae: he takes the left side, Yama and the others the right). */
const story = (title, left, pages) => ({ title:title[0], en:{ title:title[1] }, talkSides:Object.freeze({ left:Object.freeze([left]) }), pages });
const n = (th, en) => [`บรรยาย: ${th}`, `Narration: ${en}`];
const who = (nameTh, nameEn) => (th, en) => [`${nameTh}: "${th}"`, `${nameEn}: "${en}"`];
const yama = who('ยมบาทน้อย', 'Yama'), nira = who('นิรา', 'Nira'), boon = who('บุญ', 'Boon'), megumi = who('เมกุมิ', 'Megumi'), buffer = who('บัฟเฟอร์', 'Buffer');

export const BOON_ART = Object.freeze({
  incense:'img/z1-events/cut-boon-incense-th.webp',
  bow:'img/z2-events/cut-megumi-bow-asia.webp',
  smile:'img/z2-events/cut-guanyin-smile-asia.webp',
  three:'img/z4-events/cut-buffer-three-cyberhell.webp',
});

const E1 = ['ธูปที่ดับไปแล้ว', 'The Incense That Burned Out'];
const E2 = ['ปลายลาน', 'The Far End of the Courtyard'];
const E3 = ['ครบสามคน', 'All Three'];
const s1 = rows => story(E1, 'boon-th', [page(E1, rows)]);
const s2 = rows => story(E2, 'boon-asia', [page(E2, rows)]);
const s3 = rows => story(E3, 'boon-cyberhell', [page(E3, rows)]);

export const BOON_STORIES = Object.freeze({
  // ---------------------------------------------------------------- E1
  'boon-e1':story(E1, 'boon-th', [page(E1, [
    n('เสียงอาวุธที่ชายแดนเงียบไปแล้ว แต่บุญยังพนมมือค้างอยู่ข้างแท่นตัดสิน', 'The weapons at the frontier have fallen silent, but Boon still stands beside the judgment dais, palms pressed together.'),
    yama('บุญครับ ศึกจบแล้ว ธูปในมือคุณก็ดับแล้วครับ', 'Boon, the fight is over. The incense in your hands has burned out too.'),
    boon('ขอโทษครับ เสียงแบบนั้นทำให้ผมนึกถึงตอนเด็ก ตอนที่สงครามทำให้ผมไม่เหลือใคร', 'I am sorry. That sound takes me back to when I was small, when a war left me with no one.'),
    boon('เจ้าแม่กวนอิมช่วยผมไว้ครับ พร้อมกับเด็กอีกสองคน', 'Lady Guanyin saved me, together with two other children.'),
    nira('ดิฉันเข้าใจมาตลอดว่าคุณเป็นเณรค่ะ', 'All this time I thought you were a novice monk.'),
    boon('ไม่ใช่ครับ ผมเป็นเผ่าปีศาจ บวชเป็นพระเป็นเณรไม่ได้ ผมจึงถือศีลปฏิบัติธรรมตามท่าน เพราะอยากตอบแทนบุญคุณ', 'No. I am of the demon people, and we cannot be ordained as monks or novices. So I keep the precepts and practise as she taught, to repay her kindness.'),
    boon('ก่อนแยกกันไปคนละสาขา เราสามคนสัญญาไว้ว่า ถ้าได้พบกันครบอีกครั้ง จะพนมมือพร้อมกันครับ', 'Before we went to separate branches, the three of us promised that if we ever met again, all of us, we would press our palms together at once.'),
  ], { image:BOON_ART.incense })]),
  'boon-e1-r0':s1([
    n('ยมบาทน้อยจุดธูปดอกใหม่ แล้วนั่งลงข้างบุญ', 'Yama lights a fresh stick and sits down beside Boon.'),
    boon('มีคนอยู่ข้าง ๆ เสียงในหัวก็เบาลงครับ', 'With someone next to me, the noise in my head grows quiet.'),
  ]),
  'boon-e1-r1':s1([
    yama('ถ้าผมไปถึงสาขาของเขา ผมจะแวะไปหาครับ', 'When I reach their branches, I will look in on them.'),
    boon('ขอบคุณครับ แค่รู้ว่าเขาสบายดีก็พอแล้วครับ', 'Thank you. Knowing they are well is enough.'),
  ]),

  // ---------------------------------------------------------------- E2: talk -> picture A (he bows) -> picture B (she turns and smiles) -> talk
  'boon-e2':story(E2, 'boon-asia', [
    page(E2, [
      n('ที่ปลายลานพิพากษา แสงขาวสว่างขึ้นอีกครั้ง เจ้าแม่กวนอิมกำลังจะจากไปในแสงนั้น เมกุมิยืนกอดดอกบัวอยู่ห่าง ๆ ไม่กล้าก้าวเข้าไป', 'At the far end of the judgment court, the white light brightens once more. Lady Guanyin is about to depart within it. Megumi stands some way off, holding his lotus close, not daring to step nearer.'),
      yama('เมกุมิ คุณรู้จักเจ้าแม่หรือครับ', 'Megumi, do you know Lady Guanyin?'),
      megumi('ครับ ตอนที่ผมไม่เหลือใคร ท่านช่วยผมไว้', 'Yes. When I had no one left, she saved me.'),
      megumi('ผมอยากกราบท่านสักครั้ง แต่พอได้เห็นจริง ๆ ขาก็ไม่ยอมก้าวครับ', 'I have wanted to bow to her, just once. But now that she is really here, my legs will not move.'),
      nira('ไม่ต้องเตรียมคำพูดหรอกค่ะ แค่กราบก็พอแล้ว', 'You need not prepare any words. To bow is enough.'),
      yama('ไปเถอะครับ ผมกับนิราจะรออยู่ตรงนี้', 'Go on. Nira and I will wait right here.'),
    ]),
    page(E2, [
      n('เมกุมิเดินเข้าไปช้า ๆ วางดอกบัวลงตรงหน้า คุกเข่า แล้วก้มกราบลงกับพื้น', 'Megumi walks forward slowly, lays the lotus down before him, kneels, and bows to the ground.'),
    ], { image:BOON_ART.bow }),
    page(E2, [
      n('เจ้าแม่กวนอิมหันกลับมา ทอดตามองเด็กน้อย แล้วยิ้มให้โดยไม่เอ่ยคำใด', 'Lady Guanyin turns back. She looks down at the child and smiles at him, without a word.'),
      n('เมกุมิเงยหน้าขึ้นประนมมือ ยิ้มทั้งน้ำตา กลีบบัวขาวลอยอยู่รอบตัว', 'Megumi raises his head and presses his palms together, smiling through his tears. White lotus petals drift around him.'),
      n('แสงขาวค่อย ๆ จางลง', 'Slowly, the white light fades.'),
    ], { image:BOON_ART.smile }),
    page(E2, [
      megumi('เจ้าแม่ยังจำผมได้ครับ', 'She still remembers me.'),
      yama('บุญเล่าให้ผมฟังแล้วครับ เรื่องที่พวกคุณสัญญากันไว้', 'Boon told me about the promise you made.'),
      megumi('บุญยังจำได้หรือครับ ... ผมก็จำได้ครับ เหลือบัฟเฟอร์อีกคน ก็จะได้พนมมือพร้อมกันครบสามคนครับ', 'Boon still remembers? ... So do I. There is only Buffer left, and then all three of us can press our palms together.'),
    ]),
  ]),
  'boon-e2-r0':s2([
    n('ยมบาทน้อยหยิบกลีบบัวขาวที่เก็บไว้ วางลงบนสองมือเล็ก ๆ', 'Yama takes out the white petal he has kept and places it in two small hands.'),
    megumi('หอมเหมือนเมื่อครู่เลยครับ ... ขอคืนท่านครับ กลีบนี้เป็นของคนที่ตั้งใจชั่งให้ตรง', 'It smells just as it did a moment ago ... I give it back to you. It belongs to the one who meant to weigh it true.'),
  ]),
  'boon-e2-r1':s2([
    n('ยมบาทน้อยกับนิรานั่งลงข้างเมกุมิกลางลาน ไม่มีใครเร่ง', 'Yama and Nira sit down beside Megumi in the courtyard. No one hurries him.'),
    megumi('ครั้งนี้มีคนรออยู่ข้างหลัง ผมเลยกล้าเดินเข้าไปครับ', 'This time someone was waiting behind me. That is why I dared to go.'),
  ]),

  // ---------------------------------------------------------------- E3: Boon and Megumi are on his screen - they do not stand on the dais (talk-stage.js)
  'boon-e3':story(E3, 'boon-cyberhell', [
    page(E3, [
      n('ข้างแท่นตัดสิน บัฟเฟอร์เปิดจอรับฟังของเขาขึ้นมา คืนนี้เขาไม่ได้เปิดรอคนแปลกหน้า', 'Beside the judgment dais, Buffer opens his listening screen. Tonight he is not waiting for a stranger.'),
      buffer('ลุงเคยถามผมผ่านจอครับ ว่า \'แล้วเรื่องของหนูเอง มีใครฟังบ้างไหม\' ตอนนั้นผมตอบไม่ได้', 'The man I call Uncle once asked me through the screen, \'And your own story? Does anyone listen to it?\' I had no answer then.'),
      buffer('ผมฟังคนอื่นได้ทุกคืน แต่ไม่เคยกล้าติดต่อบุญกับเมกุมิ กลัวว่าพอได้ยินเสียงแล้ว จะรู้ว่าตัวเองคิดถึงแค่ไหน', 'I can listen to others every night, but I never dared call Boon and Megumi. I was afraid that hearing them would show me how much I missed them.'),
      yama('คืนนี้ผมนั่งเป็นเพื่อนได้ครับ', 'I can sit with you tonight.'),
    ]),
    page(E3, [n('จอสว่างขึ้นสองช่อง', 'Two windows light up on the screen.')], { image:BOON_ART.three }),
    page(E3, [
      boon('บัฟเฟอร์ ได้พักบ้างหรือยัง', 'Buffer, have you been resting at all?'),
      megumi('กินข้าวหรือยัง ผมต้มข้าวต้มไว้หม้อหนึ่ง ส่งทางจอไม่ได้ ต้องมากินเองนะ', 'Have you eaten? I made a pot of porridge. It will not go through a screen, so you will have to come and eat it yourself.'),
      n('เด็กทั้งสามพนมมือขึ้นพร้อมกัน ท่าเดียวกันทุกคน', 'The three children raise their palms together, each in the very same way.'),
    ]),
  ]),
  'boon-e3-r0':s3([
    n('ธูปสั้นลงทีละนิด ไม่มีใครรีบปิดจอ', 'The incense grows shorter, and no one hurries to close the screen.'),
    buffer('คืนนี้ผมได้เป็นคนเล่าบ้างแล้วครับ', 'Tonight I finally got to be the one telling.'),
  ]),
  'boon-e3-r1':s3([
    buffer('ผมจะจดไว้ครับ ถึงเวลานั้นผมจะปิดรับเรื่อง แล้วเปิดให้สองคนนี้', 'I will note it down. When the time comes, I will close the listening room and open it for these two.'),
    boon('ครั้งนี้ผมจะไม่ให้เวลานั้นกับใครครับ', 'That is one hour I will not give away to anyone.'),
  ]),
});

const choice = (th, en, items) => Object.freeze({ th, en, items:Object.freeze(items) });
/** In order. `coin` and `exp` are the same for both choices of a scene. */
export const BOON_EVENTS = Object.freeze([
  Object.freeze({ key:'boon-e1', zone:'th', coin:40, exp:30, choices:Object.freeze([
    choice('อยู่จุดธูปเป็นเพื่อนบุญ', 'Stay and light incense with Boon', { tea:1 }),
    choice('รับปากจะแวะไปหาอีกสองคน', 'Promise to look in on the other two', { lotus:1 }),
  ]) }),
  Object.freeze({ key:'boon-e2', zone:'asia', coin:40, exp:30, choices:Object.freeze([
    choice('ให้เมกุมิถือกลีบบัวขาวสักครู่', 'Let Megumi hold the white petal', { lotus:1 }),
    choice('นั่งพักเป็นเพื่อนเมกุมิ', 'Sit a while with Megumi', { holyWater:1 }),
  ]) }),
  Object.freeze({ key:'boon-e3', zone:'cyberhell', coin:60, exp:30, choices:Object.freeze([
    choice('ให้คุยกันจนธูปหมดดอก', 'Let them talk until the incense burns down', { tea:2 }),
    choice('ให้นัดคุยกันอีกทุกสิบวาระ', 'Have them set a time every ten terms', { lotus:2 }),
  ]) }),
]);

const seen = (g, key) => !!g.storySeen?.[key];
/** The reaper stands in this zone's team and is on his feet (not knocked down, not at the tea house). */
const inTeam = (g, k) => (g.crew || []).some(c => c.k === k && actorStanding(c));
const niraCanCome = g => !g.niraRest && !(g.crew || []).some(c => c.k === 'nira' && !actorStanding(c));

/** Each scene's own condition (the script's), without the question of whether something else is going on. */
const CONDITION = Object.freeze({
  'boon-e1':g => inTeam(g, 'boon') && niraCanCome(g) && (g.zoneEvents?.th?.frontierBreach === 'cleared' || !!g.bossCleared?.th),
  'boon-e2':g => inTeam(g, 'boon') && niraCanCome(g) && seen(g, 'boon-e1') && (seen(g, 'z2-guanyin-thanks-ok') || seen(g, 'z2-guanyin-thanks-off')),
  'boon-e3':g => inTeam(g, 'boon') && seen(g, 'boon-e1') && seen(g, 'boon-e2') && !!g.storyCaseDone?.kin9   // case 9 of Zone 4 is a story case (z4c-cases.js)
    && !!g.sideQuests?.kinBoonGrand?.done && !!g.sideQuests?.kinBoonCousin?.done && !zoneSeized(g, 'th') && !zoneSeized(g, 'asia'),
});

/** A story event of this zone that is in progress or waiting to be fought. The optional fights the player starts himself (atCases 999: trials, caves,
 *  gates) only count while they run; the archived Orochi file is never fought. */
function zoneEventOpen(g) {
  const states = g.zoneEvents?.[g.zone] || {};
  return (ZONE_EVENTS[g.zone] || []).some(ev => states[ev.k] === 'active'
    || states[ev.k] === 'pending' && ev.atCases < 999 && !(ev.k === 'asiaOrochi' && g.orochi?.route === 'archive'));
}

/** Anything else is going on: a scene or window waiting to open, a fight, a court, an event between its steps. */
export function boonSceneBusy(g) {
  return !!(g.over || g.battle || g.dadFight || g.pendingZone || g.mapTravel || g.bossWalk || g.bossPending
    || g.pendingReward || g.pendingVerdict || g.pendingVerdictScene || g.pendingWarn || g.pendingRecovery || g.pendingDadPunish
    || g.pendingLevel || g.pendingZoneOpen || g.pendingOrderWarn || g.pendingKpi || g.pendingEvent
    || g.storyQueue?.length || g.notices?.length || g.discoveryQueue?.length
    || bossJusticePending(g, g.zone) || g.finalEventOnMap?.()
    || zoneEventOpen(g));   // a heavenly visit is its test event + its queued stories; devaVisits keeps its last phase ('fighting') after a won test
}

/** The scene that should play now, or null. */
export function boonEventDue(g) {
  const ev = BOON_EVENTS.find(e => e.zone === g.zone && !seen(g, e.key));
  if (!ev || zoneSeized(g, g.zone) || boonSceneBusy(g) || !CONDITION[ev.key](g)) return null;
  return ev;
}

/** A choice is pressed: the scene is done and its reward paid, once. -> { coin, exp, items } or null. */
export function resolveBoonEvent(g, key, i) {
  const ev = BOON_EVENTS.find(e => e.key === key), pick = ev?.choices[i];
  if (!pick || seen(g, key)) return null;
  g.storySeen[key] = true;   // the latch goes down before anything is given
  g.coin += ev.coin;
  for (const [k, count] of Object.entries(pick.items)) g.inventory[k] = (g.inventory[k] || 0) + count;
  g.gainExp(ev.exp, 'เรื่องราว');
  g.log(`✓ ${BOON_STORIES[key].title} · ${ev.coin} เบี้ยกรรม · EXP ${ev.exp}`, 'good');
  g.save();
  return { coin:ev.coin, exp:ev.exp, items:pick.items };
}
