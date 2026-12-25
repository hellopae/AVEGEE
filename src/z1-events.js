import { DEDICATED_SPIRIT_ART } from './regional-spirits.js';
// Z1-EVENTS (owner spec 13 Nov 2026 · Output/Claudy/briefs/2026-11-13-avegee-z1-events-owner-spec.md)
// One table for the order of Zone 1's story beats, so the order can be read (and tested) in one place:
//
//   case  3  prison break            ZONE_EVENTS.th prisonBreak   atCases 3
//   case  5  ER nurse (existing)     story case 'nurse'           the 5th case
//   case  6  temple beggar -> deva   story case 'devaMonk'        the 6th case, then devaTest (atCases 6)
//   case  9  frontier breach         ZONE_EVENTS.th frontierBreach atCases 9 (3 waves + border boss, Guard joins)
//   case 12  Sita / Hanuman          story case 'sitaledger'      the 12th case, then sitaHanuman (atCases 12)
//   case 15  elder brother Yommathat ZONE_EVENTS.th thBorderBoss  atCases 15
//
// A "story case" is a named case that is put at the head of the queue when the count is reached (the same mechanism the temple beggar always used).
// `after` = cases already judged in Zone 1 when it becomes due (after:4 -> it is the 5th case).
import { SPOTS, STATIONS } from './data.js';
import { Z1_BUILD_PLAN } from './unlocks.js';
import { Z2_NOTICES, Z2_STORIES, Z2_STORY_CASES } from './z2-events.js';
import { SUMMONERS, LAMP_FIRST_SLOT_ON } from './lamp.js';
import { HARBOR_FLAME_NOTICE } from './z2b-harbor.js';
import { RYUJIN_TEXT, ART as RYUJIN_ART } from './z2b-ryujin.js';
import { MUSASHI_FLAME_NOTICE } from './z2b-cerberus.js';
import { LAMP_TEXT } from './lamp-text.js';
import { WANTHONG, WANTHONG_CASE, WANTHONG_STORIES, WANTHONG_NOTICES } from './z1-wanthong.js';
import { YOMATHAT_STORIES, YOMATHAT_NOTICES } from './z1-yomathat.js';
import { GATE_ALL_STORIES, GATE_NOTICES } from './z2-gate.js';
import { BOATMAN_STORIES, BOATMAN_NOTICES } from './boatman.js';
import { Z3_ARRIVE_STORIES, Z3_ARRIVE_NOTICES } from './z3c-arrival.js';   // T7/1
import { Z3_FRONTIER_STORIES, Z3_FRONTIER_NOTICES } from './z3c-frontier.js';   // T7/2
import { Z3_STORY_CASES, Z3_CASE_NOTICES, Z3_CASE_STORIES } from './z3d-cases.js';   // T7b/3
import { EIRLIN_NOTICES, EIRLIN_STORIES } from './z3e-eirlin.js';   // T7b/4
import { SEV_NOTICES, SEV_STORIES } from './z3f-severin.js';   // T7b-2/5
import { Z3_KIN_NOTICES } from './z3g-kin.js';   // T7c/6
import { Z4A_STORIES, Z4A_NOTICES } from './z4a-border.js';   // T8a
import { COL_NOTICES } from './z4b-colosseum.js';   // T8a/2
import { Z4_STORY_CASES, Z4C_CASE_NOTICES } from './z4c-cases.js';   // T8b
import { Z4T_STORIES, Z4T_NOTICES } from './z4d-trojan.js';   // T8b/2
import { Z4S_STORIES, Z4S_NOTICES } from './z4e-sala.js';   // T8b/5
import { Z4G_STORIES, Z4G_NOTICES } from './z4g-return.js';   // T8c
import { Z4H_STORIES } from './z4h-final.js';   // T8d (the opening scene, the free-from-control pages, the page after Archon-Zero, the ending coda)
import { Z4L_STORIES, Z4L_NOTICES } from './z4f-lupin.js';   // T8b/6

export const TH_STORY_CASES = Object.freeze([
  Object.freeze({ k:'nurse', after:4, needsGate:true }),
  Object.freeze({ k:'devaMonk', after:5, needsGate:true, needsCase:'nurse' }),
  Object.freeze({ k:'sitaledger', after:11, needsEvent:'frontierBreach' }),
  // T5'/1 (Rae R2 A 4.1): case 13 - Lady Wanthong, an ordinary case in the ordinary court; whatever is ruled, Khun Phaen comes (the event khunPhaen)
  Object.freeze({ k:'wanthong', after:12, needsEvent:'sitaHanuman', def:WANTHONG_CASE, notice:WANTHONG.arriveNotice }),
]);
export const TH_STORY_CASE_KEYS = Object.freeze(TH_STORY_CASES.map(c => c.k));
/** Zone 2 (Z2-EVENTS): the old ape (7th case) and Satori's father (13th case) - ordinary cases, heard in the ordinary court (z2-events.js). */
export const STORY_CASE_ROWS = Object.freeze({ th:TH_STORY_CASES, asia:Z2_STORY_CASES, west:Z3_STORY_CASES, cyberhell:Z4_STORY_CASES });
export const storyCaseRows = zone => STORY_CASE_ROWS[zone] || [];
export const storyCaseRow = (zone, k) => storyCaseRows(zone).find(c => c.k === k) || null;
export const isStoryCaseKey = (zone, k) => storyCaseRows(zone).some(c => c.k === k);
/** The Zone 1 event that follows a story case (opens only once that case is judged). */
export const EVENT_AFTER_CASE = Object.freeze({ devaTest:'devaMonk', sitaHanuman:'sitaledger', khunPhaen:'wanthong', asiaWukong:'apeelder', asiaOrochi:'orochiman' });

/** Has this story case been judged (or is the story already past it)? */
export function storyCaseDone(g, k, zone = g.zone) {
  if (g.storyCaseDone?.[k]) return true;
  const ev = g.zoneEvents?.[zone] || {};
  // Later beats prove earlier ones: an old save must not get a beat again once the story moved on.
  if (zone === 'asia') {
    if (k === 'orochiman') return g.orochi?.route === 'archive' || !!ev.asiaOrochi || ev.asiaRageBreach === 'cleared' || !!g.bossCleared?.asia;
    if (k === 'apeelder') return ev.asiaWukong === 'cleared' || !!g.bossCleared?.asia;
    if (k === 'guanyinfather') return !!g.bossCleared?.asia || !!g.storyCaseDone?.satorifather;   // T6/2: a save already past case 12 never gets her late
    if (k === 'satorifather') return !!g.bossCleared?.asia;
    return false;
  }
  if (k === 'devaMonk') return !!g.devaVisits?.th || !!ev.devaTest;
  if (k === 'nurse') return !!g.devaVisits?.th || !!ev.devaTest;
  if (k === 'sitaledger') return !!ev.sitaHanuman || !!g.bossCleared?.th;
  if (k === 'wanthong') return !!ev.khunPhaen || !!ev.thBorderBoss || !!g.bossCleared?.th;   // later beats prove it: a save that is already past case 13 never gets her late
  return false;
}
/** The story case that is due now (key), or null. Only one is ever due: they are strictly ordered. */
export function owedStoryCase(g) {
  const rows = storyCaseRows(g.zone);
  if (!rows.length) return null;
  const n = g.zoneCases?.[g.zone] || 0;
  for (const row of rows) {
    if (storyCaseDone(g, row.k, g.zone)) continue;
    if (n < row.after) return null;
    if (row.needsCase && !storyCaseDone(g, row.needsCase, g.zone)) return null;
    if (row.needsEvent && g.zoneEvents?.[g.zone]?.[row.needsEvent] !== 'cleared') return null;
    return row.k;
  }
  return null;
}

/** Guard (green giant): in Zone 1 he is the gate keeper of the border and joins the team only after the frontier breach (owner e2 / e3).
 *  Other zones keep their own rule. */
export const guardUnlocked = (g, zone = g.zone) =>
  zone === 'cyberhell' ? g.zoneEvents?.cyberhell?.cyberBreach === 'cleared' :   // T8b/2: WATSON-03 joins through the case-7 fight, not the hire desk
  zone === 'west' ? g.zoneEvents?.west?.westVampireBreach === 'cleared' :   // T7/2: Zone 3's Guard (Van Helsing) joins through the case-5 event, not the hire desk
  zone !== 'th' || g.zoneEvents?.th?.frontierBreach === 'cleared' || !!g.bossCleared?.th;

/** HP share of the border boss at which the story closes the fight with the new team move (owner: "ใช้เป็นท่าสุดท้ายเพื่อจบฉากต่อสู้บอสชายแดน"). */
export const BREACH_FINALE_AT = 0.3;

// ---------------------------------------------------------------------------------------------------------------------
// Case 12 · Sita / Hanuman / [PHANTOM-404]
// Text: Rae R1 part A (Output/Rae/2026-11-16-avegee-r1.md, A1-A6: owner feedback F10-F12 of 15 Nov) + R2 part A section 3 (the lamp). Reese checked both.
// R1 A replaces the 13 Nov text: no "suspicious" headline/tag, charge = "บัญชีผิดปกติ", four short claims in Sita's own voice, THREE verdicts
// (sentence / do not sentence / put on hold - Nira advises the last) and all three end with Hanuman coming down. Her pictures are Codex slots (e2 / e3 not drawn yet:
// the old Hanuman pictures stand in). Every string of the beat lives in this object.
export const SITA_CAMEO = false;
export const SITA = Object.freeze({
  caseKey:'sitaledger', eventKey:'sitaHanuman',
  caseTitle:'คดีที่ 12 · นางสีดา',
  art:Object.freeze({
    sprite:'img/z1-events/soul-sita-th.webp',            // map / court standee
    portrait:'img/z1-events/soul-sita-th-profile.webp',  // hearing card
    hanumanSprite:'img/z1-events/boss-hanuman-th.webp',
    hanumanPortrait:'img/z1-events/boss-hanuman-th-profile.webp',
    goldenLight:'img/z1-events/cut-sita-golden-light-th.webp',
    descend:'img/z1-events/cut-hanuman-descends-th.webp',
    yield:'img/z1-events/cut-hanuman-yields-th.webp',
    phantom:'img/z1-events/cut-sita-phantom-ledger-th.webp',
    lamp:'img/z1-events/cut-sita-lamp-th.webp',          // R2 A4: Codex slot - a copy of cut-hanuman-yields-th stands in until it is drawn
    return:'img/z1-events/cut-sita-return-th.webp',
  }),
  notices:Object.freeze({
    // A1 N1 (replaces the 13 Nov text, which gave the plot away)
    arrive:{ title:'วิญญาณนามสูงมาถึงแล้ว', text:'วิญญาณนางสีดามาถึงคิวพิจารณา แฟ้มระบุให้รับโทษเก้าวาระ', button:'เริ่มไต่สวน',
      en:{ title:'A Revered Soul Has Arrived', text:'Lady Sita has reached the queue. Her file orders nine terms of penance.', button:'Begin the hearing' } },
    // A5 N2: reads right whatever was ruled
    hanuman:{ title:'หนุมานลงมาแล้ว', text:'ทหารเอกของพระรามลงมารับพระนางกลับ ไม่ว่าท่านจะตัดสินอย่างไร เขาไม่ใช่ศัตรู แต่ต้องการเห็นว่าท่านปกป้องพระนางได้จริง', button:'รับมือ',
      en:{ title:'Hanuman Has Descended', text:'Rama\'s chief warrior has come to take her home, whatever you ruled. He is no enemy, but he wants to see that you can truly protect her.', button:'Face him' } },
    win:{ title:'หนุมานยอมรับ', text:'ท่านผ่านการทดสอบของหนุมาน พระนางยังปลอดภัย', button:'ต่อ' },
  }),
  journal:'PHANTOM-404: แฟ้มนางสีดาถูกแก้โดยผู้ไม่อยู่ในทะเบียนสาขาใด วิญญาณยังไม่ถึงกำหนดแต่ถูกเรียกลงมา นิราจะตรวจแฟ้มเก่าย้อนหลังต่อ',
  banner:'ศึกปกป้องพระนาง · ท่านหนุมาน',
  hearing:Object.freeze({
    name:'นางสีดา', who:'ชายาแห่งพระราม ผู้ถูกเรียกลงมาตามบัญชี',
    // FB3-EV1 (owner 26 Nov, picture Comment9): her hearing is the ordinary interrogation room. Rae's R1 A text is kept where the owner did not change it; the owner's own words win:
    //   · the card "สำนวนที่นิราอ่านให้ฟัง" = the charge line + Nira's orange remark - no face line, no merits, no tag (nothing that gives the plot away)
    //   · the four pressable statements are the four lines of Comment9 (the old opening line is now the first of them); the record starts with the old first claim
    //   · the owner's typos are corrected: "ของฟัง" -> "ขอฟัง", "ไม่เคยเคยทำ" -> "ไม่เคยทำ" (see the T3 report)
    charge:'แฟ้มสั่งให้รับโทษ 9 วาระ ไม่ระบุความผิด',
    niraNote:'(นิราอ่านแล้ว.. รู้สึกว่าบัญชีมีความไม่ปกติ)',
    line:'"หม่อมฉันไม่ทราบว่า แฟ้มเขียนความผิดว่าอะไรไว้เจ้าค่ะ ทราบเพียงแค่ถูกเรียกมา"',
    claims:Object.freeze([
      { kind:'solid', t:'หม่อมฉันมาตามที่บัญชีเรียกเจ้าค่ะ ท่านจะตัดสินอย่างไร หม่อมฉันขอฟัง' },
      { kind:'deny', t:'หม่อมฉันไม่เคยทำสิ่งใด ที่ต้องรับโทษ 9 วาระเจ้าค่ะ',
        reveal:'นิราเทียบกับแฟ้มต้นฉบับ หมึกในช่องผู้กระทำเข้มกว่าบรรทัดอื่นของหน้าเดียวกัน' },
      { kind:'solid', t:'หม่อมฉันไม่ขอให้ท่านเมตตา เพราะหม่อมฉันเป็นใครเจ้าค่ะ ขอเพียงให้ตัดสินจากความจริง' },
      { kind:'solid', t:'ถ้าท่านจะถามสิ่งใดอีก หม่อมฉันยินดีตอบเจ้าค่ะ' },
    ]),
    secret:'ส่องกระจกแล้ว ไม่พบเรื่องใดซ่อนอยู่ในใจพระนางเลย',   // Rae's text, kept - not used while the mirror is off for her (FB3-EV1)
    reward:'ยมบาทน้อยมองพระนางเดินกลับขึ้นไปพร้อมหนุมาน แล้วนิราก็ปิดแฟ้มเล่มนั้นลงช้า ๆ ด้วยสองมือ',
    // A3: Nira's advice (the "ช่วยเปิดความจริง" button) - puts the "Nira advises" tag on the hold verdict
    nira:Object.freeze({
      button:'ช่วยเปิดความจริง · นิรา', buttonEn:'Open the truth · Nira',
      say:'นิรา: "ท่านคะ ดิฉันอ่านแฟ้มเล่มนี้แล้วยังไม่สบายใจค่ะ ขอแนะนำให้พักคดีไว้ก่อนเพื่อตรวจสอบ ท่านไม่ต้องรีบตัดสินค่ะ"',
      sayEn:'Nira: "Sir, I am not easy about this file. I suggest putting the case on hold while it is checked. There is no need to rule in haste."',
      tag:'นิราแนะนำ', tagEn:'Nira advises',
    }),
    // A4: three verdicts, all end with Hanuman. `lines` = what is said when the verdict is pressed. `punish` first asks the usual three things (station / who guards / level) and
    // "ออกหมาย" - but Hanuman comes down BEFORE the writ reaches the guard, so no sentence is ever carried out and nothing is scored (Rae: the three paths score the same).
    choices:Object.freeze([
      { k:'punish', label:'ลงโทษ', labelEn:'Sentence her', hint:'เลือกที่ไหน · ใครคุม · ระดับทัณฑ์ แล้วกด "ออกหมาย"', hintEn:'Pick station, guard, level, then Issue the Writ',
        lines:['ยมบาทน้อย: "ผมออกหมายตามระดับที่เลือกครับ"', 'นางสีดา: "หม่อมฉันรับฟังเจ้าค่ะ"', 'บรรยาย: ตราหมายกดลงบนกระดาษ ผู้คุมยังไม่ทันก้าวเข้ามา แสงสีทองแหวกเมฆดำเหนือแท่นตัดสินลงมา'] },
      { k:'free', label:'ไม่ลงโทษ', labelEn:'Do not sentence her',
        lines:['ยมบาทน้อย: "ผมไม่ลงโทษครับ เชิญพระนางรอที่ประตูสวรรค์"', 'นางสีดา: "ขอบพระคุณเจ้าค่ะ"', 'บรรยาย: ประตูสวรรค์ยังไม่ทันเปิด แสงสีทองแหวกเมฆดำเหนือแท่นตัดสินลงมา'] },
      { k:'hold', label:'พักคดีไว้ก่อนเพื่อตรวจสอบ', labelEn:'Put the case on hold for checking', advised:true,
        lines:['ยมบาทน้อย: "ผมขอพักคดีนี้ไว้ก่อนครับ เพื่อตรวจสอบแฟ้ม"', 'นิรา: "รับทราบค่ะ ดิฉันจะเปิดแฟ้มต้นฉบับทันที"', 'นางสีดา: "ขอบพระคุณเจ้าค่ะ หม่อมฉันจะรอ"', 'บรรยาย: นิราเริ่มพลิกหน้าแฟ้ม แล้วแสงสีทองก็แหวกเมฆดำเหนือแท่นตัดสินลงมา'] },
    ]),
  }),
});
/** The verdict keys, in the order of the buttons. */
export const SITA_CHOICE_KEYS = Object.freeze(SITA.hearing.choices.map(c => c.k));

/** The soul that stands in the queue for case 12. Not part of cases.js: it is never drawn by chance and never sentenced (see game.js resolveSitaCase). */
export const SITA_CASE = Object.freeze({ k:'sitaledger', story:true, zone:'th', sex:'f', sp:'soul-sita-th', kind:'innocent', calm:true,
  name:SITA.hearing.name, who:SITA.hearing.who, face:SITA.hearing.charge, faceNote:SITA.hearing.niraNote,
  seen:[], hidden:[], merits:[],
  line:SITA.hearing.line, claims:SITA.hearing.claims.map(c => ({ ...c })), secret:null, reward:SITA.hearing.reward, fail:null });   // no `secret`: a secret would colour her name "concealing" (purple) - the owner's picture has her green

/** T4 (R2 A 2.6): the three lamp windows. NA-1 = the lamp arrives (its last sentence names Hanuman in the first slot - only when the first slot comes with the lamp, LAMP_FIRST_SLOT_ON) ·
 *  NA-2 = a new helper has accepted you (one per helper, `{name}` filled in) · NA-3 = the first time every flame is spent (after a fight). `openLamp` = the button opens the bag's lamp tab. */
function lampNotices() {
  const T = LAMP_TEXT, slot = LAMP_FIRST_SLOT_ON === 'receive';
  const out = {
    'lamp-received':{ title:T['notice.received.title'].th, text:T['notice.received.text'].th + (slot ? T['notice.received.slot'].th : ''), button:T['notice.received.button'].th, openLamp:true, building:'krajok', art:SUMMONERS.hanuman.art.icon,
      en:{ title:T['notice.received.title'].en, text:T['notice.received.text'].en + (slot ? T['notice.received.slot'].en : ''), button:T['notice.received.button'].en } },
    'lamp-tower-open':{ title:T['notice.tower.title'].th, text:T['notice.tower.text'].th, button:T['notice.tower.button'].th, building:'krajok',
      en:{ title:T['notice.tower.title'].en, text:T['notice.tower.text'].en, button:T['notice.tower.button'].en } },
    'lamp-low':{ title:T['notice.low.title'].th, text:T['notice.low.text'].th, button:T['notice.low.button'].th, art:SUMMONERS.hanuman.art.icon,
      en:{ title:T['notice.low.title'].en, text:T['notice.low.text'].en, button:T['notice.low.button'].en } },
  };
  for (const k of Object.keys(SUMMONERS)) out[`lamp-helper-${k}`] = { title:T['notice.helper.title'].th, text:T['notice.helper.text'].th.replace('{name}', SUMMONERS[k].name.th), button:T['notice.received.button'].th, openLamp:true,
    art:SUMMONERS[k].art?.icon || '',   // a helper that has no drawing yet shows the window without a picture (never another character's)
    en:{ title:T['notice.helper.title'].en, text:T['notice.helper.text'].en.replace('{name}', SUMMONERS[k].name.en), button:T['notice.received.button'].en } };
  return out;
}
/** Notice windows of Zone 1's story (game.js queueNotice / ackNotice · ui.js openStoryNotice). `detail` = shown when the button is pressed. */
/** FB3-MP6 (owner): "you can build X now" - one notice per newly unlocked punishment station. */
const BUILD_NAME_EN = { canteen:'the Canteen', dab:'the Sword Forest', sawan:'the Gate of Heaven', ngiw:'the Silk-Cotton Grove', lan:'the Toil Yard', lokan:'Lokantara Hell' };
function buildOpenNotices() {
  const out = {};
  for (const { k } of Z1_BUILD_PLAN) {
    const def = STATIONS.find(s => s.k === k); if (!def) continue;
    const en = BUILD_NAME_EN[k] || def.name;
    out[`build-open-${k}`] = { building:k, title:`สร้าง${def.name}ได้แล้ว`, text:`ตอนนี้สร้าง${def.name}ได้แล้ว เดินไปที่ป้ายก่อสร้างบนแผนที่แล้วกดสร้างได้เลย`, button:'รับทราบ',
      en:{ title:`You can build ${en} now`, text:`You can build ${en} now. Walk to its building spot on the map and press build.`, button:'Understood' } };
  }
  return out;
}
export const NOTICES = Object.freeze({
  ...buildOpenNotices(),
  // Case 5 — the owner's own sentence (spec 13 Nov 2026)
  'nurse-ledger':{ title:'คดีพยาบาลห้องฉุกเฉิน', text:'ลายมือในแฟ้มต้นทางที่สลับเลขเป็นของเพื่อนร่วมโต๊ะเดิมของนิรา', button:'รับทราบ', art:DEDICATED_SPIRIT_ART['soul-nurse'] },
  'sita-arrive':{ ...SITA.notices.arrive, art:SITA.art.portrait },
  ...lampNotices(),
  ...WANTHONG_NOTICES,
  ...YOMATHAT_NOTICES,
  ...GATE_NOTICES,
  ...BOATMAN_NOTICES,
  ...Z2_NOTICES,
  ...Z3_ARRIVE_NOTICES,   // T7/1
  ...Z3_FRONTIER_NOTICES,   // T7/2
  ...Z3_CASE_NOTICES,   // T7b/3
  ...EIRLIN_NOTICES,   // T7b/4 (N10-1, N10-4', NE-1)
  ...SEV_NOTICES,   // T7b-2/5 (N15-1, N15-4, NS-1, NH-1 / 3 / 4)
  ...Z3_KIN_NOTICES,   // T7c/6 (NK1-NK6 + Sibyl away / back)
  ...COL_NOTICES,   // T8a/2 (N-COL-1, NT-1, NL-1)
  ...Z4A_NOTICES,   // T8a/3 (NW-1, NZ-2, NH-5, NH-6)
  ...Z4C_CASE_NOTICES,   // T8b (NAS-1 ...)
  ...Z4T_NOTICES,   // T8b/2 (NV-W)
  ...Z4S_NOTICES,   // T8b/5 (NS-10)
  ...Z4L_NOTICES,   // T8b/6 (NQ-1 NQ-2 NU-1)
  ...Z4G_NOTICES,   // T8c (NR-1 per zone)
  'lamp-helper-ryujin':{ ...RYUJIN_TEXT.win, openLamp:true, art:RYUJIN_ART.icon },   // T6/5 (NR-3): the win window IS the unlock window
  'lamp-helper-musashi':MUSASHI_FLAME_NOTICE,   // T6/7 (NM-1)
  'lamp-helper-liangang':HARBOR_FLAME_NOTICE,   // T6/4 (NL-4): Lian Gang's own window instead of the generic one
});

const page = (image, title, line, en) => ({ image, title, line, fallback:'📜', ...(en && { en }) });
/** Story pages of the beat. Pictures are Codex slots (16:9); until they exist the comic shows its normal "no picture" fallback. */
/** A5: the Hanuman-descends scene exists in three versions, one per verdict - the first narration line and Yama's first line change, the rest is shared. */
const OPEN_BY_CHOICE = Object.freeze({
  punish:{ lead:'บรรยาย: พื้นแท่นตัดสินสั่นสะเทือน แสงสีทองแหวกเมฆดำลงมาก่อนหมายจะถึงมือผู้คุม วานรร่างขาวสง่าลงยืนขวางหน้านางสีดา มือหนึ่งถือจดหมายประทับตราพระราม',
    yama:'ยมบาทน้อย: "ท่านหนุมาน หมายนั้นผมยังไม่ได้บังคับใช้ครับ ขอผมตรวจแฟ้มก่อนได้ไหมครับ"' },
  free:{ lead:'บรรยาย: พื้นแท่นตัดสินสั่นสะเทือน แสงสีทองแหวกเมฆดำลงมาก่อนประตูสวรรค์จะเปิด วานรร่างขาวสง่าลงยืนขวางหน้านางสีดา มือหนึ่งถือจดหมายประทับตราพระราม',
    yama:'ยมบาทน้อย: "ท่านหนุมาน ผมเพิ่งตัดสินให้พระนางไม่ต้องรับโทษครับ ท่านไม่ต้องห่วง"' },
  hold:{ lead:'บรรยาย: พื้นแท่นตัดสินสั่นสะเทือน แสงสีทองแหวกเมฆดำลงมาขณะนิราพลิกแฟ้ม วานรร่างขาวสง่าลงยืนขวางหน้านางสีดา มือหนึ่งถือจดหมายประทับตราพระราม',
    yama:'ยมบาทน้อย: "ท่านหนุมาน ผมกำลังตรวจแฟ้มของพระนางอยู่พอดีครับ ขอเวลาอีกหน่อย"' },
});
const openStory = k => ({ title:'คำบัญชาจากพระราม', en:{title:'Rama’s Command'}, pages:[
  { ...page(SITA.art.descend, 'คำบัญชาจากพระราม',
    OPEN_BY_CHOICE[k].lead + '\n'
    + 'หนุมาน: "ข้าชื่อหนุมาน ทหารเอกของพระราม ท่านจะตัดสินพระนางอย่างไร ข้าไม่ได้มาฟังคำตัดสิน ข้ามาตามพระบัญชา ให้รับพระนางกลับไปให้พ้นจากที่แห่งนี้ พระรามเจ้าทรงรู้สึกว่ามีสิ่งผิดปกติ"'),
    en:{ title:'Rama’s Command', line:[
      'Narrator: The dais trembles. Golden light breaks through the dark clouds ' + {
        punish:'before the warrant reaches the guard.', free:'before the gates of Heaven open.', hold:'as Nira turns a page in the file.',
      }[k] + ' A white monkey warrior lands in front of Sita, holding a letter bearing Rama’s seal.',
      'Hanuman: "I am Hanuman, Rama’s chief warrior. Whatever your verdict, I have not come to hear it. Rama senses that something is wrong. He has ordered me to take her away from here."',
    ].join('\n') } },
  { ...page(SITA.art.descend, 'ข้ามาตามคำบัญชาของพระราม',
    OPEN_BY_CHOICE[k].yama + '\n'
    + 'หนุมาน: "ข้าไม่ได้มาเพื่อฟังคำของท่าน ข้ามาเพื่อปกป้องพระนางเท่านั้น ท่านจงเตรียมรับมือ"\n'
    + 'บรรยาย: หนุมานยกมือตั้งท่า เพื่อเตรียมต่อสู้เพื่อปกป้องนายของตน'),
    en:{ title:"I Come at Rama’s Command", line:[
      { punish:'Little Yama: "Hanuman, I haven’t enforced the warrant yet. May I check the file first?"',
        free:'Little Yama: "Hanuman, I’ve just ruled that she need not be punished. Please don’t worry."',
        hold:'Little Yama: "Hanuman, I’m reviewing her file right now. Please give me a little more time."' }[k],
      'Hanuman: "I did not come to hear what you have to say. I came only to protect her. Prepare yourself!"',
      'Narrator: Hanuman raises his hands and takes a fighting stance, ready to defend his master.',
    ].join('\n') } },
] });
/** `sita-return` (R1 A6): Sita's first line (page 1) and Yama's first line (page 2) follow the verdict; the rest is the 13 Nov text. */
const RETURN_BY_CHOICE = Object.freeze({
  punish:{ sita:'นางสีดา: "หม่อมฉันไม่ถือโทษท่านเจ้าค่ะ ท่านทำตามบัญชีที่ท่านได้รับ"', yama:'ยมบาทน้อย: "ผมต่างหากที่ต้องขออภัยพระนางครับ ที่เกือบออกหมายโดยไม่ตรวจก่อน"' },
  free:{ sita:'นางสีดา: "ขอบพระคุณที่ท่านไม่ตัดสินจากบัญชีเพียงอย่างเดียวเจ้าค่ะ"', yama:'ยมบาทน้อย: "ผมต่างหากที่ต้องขอบคุณครับ ที่พระนางใจเย็นพอให้ผมตรวจ"' },
  hold:{ sita:'นางสีดา: "ขอบพระคุณที่ท่านฟังหม่อมฉันก่อนอ่านบัญชีเจ้าค่ะ"', yama:'ยมบาทน้อย: "ผมต่างหากที่ต้องขอบคุณครับ ที่พระนางใจเย็นพอให้ผมตรวจ"' },
});
const returnStory = k => ({ title:'ส่งพระนางกลับ', pages:[
  page(SITA.art.return, 'คืนบัญชี',
    'บรรยาย: นิราประทับตรายกเลิกข้อหา แล้วเขียนกำกับท้ายแฟ้มว่า "ผู้ถูกเรียกก่อนกำหนด คืนอายุขัยเต็ม" ประตูสวรรค์เปิดออกช้า ๆ\n' + RETURN_BY_CHOICE[k].sita),
  page(SITA.art.return, 'ขอบคุณที่ไม่ตัดสินจากบัญชี',
    RETURN_BY_CHOICE[k].yama + '\n'
    + 'หนุมาน: "ข้าค้อมศีรษะให้ศาลแห่งนี้ ข้าขอพระนางกลับไปหาพระรามเจ้า เจ้านายของข้าคงรออยู่"\n'
    + 'บรรยาย: หนุมานประคองพระนางขึ้นไปตามแสงทอง ประตูสวรรค์ปิดลงเบา ๆ นิรายังยืนมองแฟ้มเล่มนั้นอยู่อีกครู่'),
] });
export const SITA_STORIES = {
  ...Object.fromEntries(SITA_CHOICE_KEYS.map(k => [`sita-hanuman-open-${k}`, openStory(k)])),
  // A6 · e2: Sita tells Hanuman to stop, he accepts and bows (the picture is a Codex slot: cut-hanuman-yields-th stands in)
  'sita-hanuman-win':{ title:'หนุมานยอมรับ', en:{ title:'Hanuman Yields' }, pages:[
    page(SITA.art.yield, 'พอเถิดหนุมาน',
      'บรรยาย: หนุมานตั้งท่าจะพุ่งเข้าใส่อีกครั้ง นางสีดาก้าวออกมายืนคั่นกลาง ยกมือขึ้นเบา ๆ\n'
      + 'นางสีดา: "พอเถิดหนุมาน ท่านทำเพื่อหม่อมฉันมาตลอด หม่อมฉันขอบใจเจ้าค่ะ แต่ผู้ที่ยืนอยู่ตรงหน้าท่านไม่ใช่ศัตรูของหม่อมฉัน โปรดหยุดมือเถิด"\n'
      + 'หนุมาน: "ข้าน้อมรับคำของพระนาง ข้าผิดเองที่ใจร้อน"',
      { title:'Enough, Hanuman', line:
        'Hanuman braces to charge again. Sita steps between them and gently raises a hand.\n'
        + 'Sita: "Enough, Hanuman. You have always stood by me, and I am grateful. But the man before you is no enemy of mine. Please stay your hand."\n'
        + 'Hanuman: "As you command, my lady. I was wrong to act in haste."' }),
    page(SITA.art.yield, 'ขออภัย',
      'บรรยาย: หนุมานลดมือลง ถอยหนึ่งก้าว แล้วก้มศีรษะต่ำ ประนมมือขอโทษยมบาทน้อยและทุกคนบนแท่นตัดสิน\n'
      + 'หนุมาน: "ขออภัยท่านยมบาทน้อย ที่ข้าล่วงเกินท่าน ข้าขอโทษ"',
      { title:'My Apologies', line:'Hanuman lowers his hands, steps back and bows deeply, pressing his palms together before Yama and everyone on the dais.\nHanuman: "Forgive me, Lord Yama, for wronging you. I am sorry."' }),
  ]},
  // R2 A 3.3 (G14): Sita gives the lamp. Page 1 may be cut by the owner if it repeats the thanks of `sita-return` (Rae 3.1). Picture = Codex slot (cut-hanuman-yields-th stands in).
  'sita-lamp':{ title:'ประทีปของพระนาง', en:{ title:'Sita’s Lamp' }, pages:[
    page(SITA.art.lamp, 'สิ่งเดียวที่หม่อมฉันมี',
      'บรรยาย: แสงสุดท้ายของเหตุการณ์เหนือแท่นตัดสินจางลง นางสีดาเดินมาหยุดตรงหน้าแท่น ในมือถือตะเกียงทองดวงเล็กที่ฐานเป็นกลีบบัว ไส้ตะเกียงยังไม่มีเปลว\n'
      + 'นางสีดา: "ท่านยมบาทน้อย หม่อมฉันไม่ได้นำสิ่งใดมาด้วยนอกจากประทีปดวงนี้ ท่านไม่ตัดสินจากบัญชีเพียงอย่างเดียว และยอมให้หม่อมฉันรอจนเห็นความจริง หม่อมฉันไม่มีสิ่งใดตอบแทนได้เท่าไร ขอท่านรับสิ่งนี้ไว้เจ้าค่ะ"',
      { title:'All I Have', line:
        'The last glow above the dais fades. Sita approaches with a small golden lamp cradled in her hands. Its base is shaped like lotus petals. The wick is unlit.\n'
        + 'Sita: "Lord Yama, I brought nothing with me but this lamp. You looked beyond the ledger and let me wait until the truth came to light. I have little to offer in return. Please accept this."' }),
    page(SITA.art.lamp, 'ไฟของผู้ที่ยอมรับ',
      'นางสีดา: "ประทีปดวงนี้หม่อมฉันจุดทุกค่ำตลอดวันที่หม่อมฉันรอคอย ไฟของมันไม่จุดด้วยไม้ขีดหรือน้ำมัน มันจุดติดเมื่อมีผู้ที่ยอมรับผู้ถือ ฝากไฟของเขาไว้ ท่านหนุมานเป็นผู้แรกที่ยอมรับท่านต่อหน้าหม่อมฉัน"\n'
      + 'หนุมาน: "พระนาง ข้ายินดี"\n'
      + 'บรรยาย: หนุมานคุกเข่าลงข้างหนึ่ง ประนมมือเหนือไส้ตะเกียง เปลวสีทองไหลจากระหว่างฝ่ามือลงมาจุดไส้ตะเกียงที่ว่างอยู่ เปลวสั่นครั้งเดียวแล้วนิ่ง',
      { title:'A Flame of Trust', line:
        'Sita: "I lit this lamp every evening as I waited. It needs neither a match nor oil. It burns when those who believe in its bearer entrust their flames to it. Hanuman was the first to acknowledge you before me."\n'
        + 'Hanuman: "My lady, I would be honored."\n'
        + 'Hanuman kneels on one knee and presses his palms together above the wick. A golden flame flows from between his hands and lights it. The flame flickers once, then steadies.' }),
    page(SITA.art.lamp, 'เรียกข้าเมื่อต้องการ',
      'หนุมาน: "ท่านยมบาทน้อย ที่ข้าล่วงเกินเมื่อครู่ แต่ท่านไม่ถือโทษ เมื่อใดที่ท่านจุดตะเกียงนี้แล้วเรียกชื่อข้า ข้าจะมาช่วยท่านปกป้องผู้ที่ท่านต้องปกป้อง แต่ไฟของข้ามีจำกัด จงใช้ให้คุ้ม"\n'
      + 'นางสีดา: "ไฟของใครที่ฝากไว้ จะดับเมื่อผู้ถือทิ้งสิ่งที่เขายอมรับ หม่อมฉันเชื่อว่าท่านไม่ทิ้งเจ้าค่ะ"\n'
      + 'ยมบาทน้อย: "ผมรับไว้ด้วยความเคารพครับ และจะใช้อย่างระวัง"\n'
      + 'บรรยาย: ยามารับตะเกียงจากสองมือของนางสีดา ไส้ตะเกียงอุ่นขึ้นเล็กน้อยในมือเขา เหมือนมีใครหายใจอยู่ข้างใน',
      { title:'Call Me When You Need Me', line:
        'Hanuman: "Lord Yama, I wronged you just now, yet you bear me no grudge. Whenever you light this lamp and call my name, I will help you protect those in your care. My flame is limited. Use it wisely."\n'
        + 'Sita: "Each flame entrusted to you will go out if you abandon what its giver saw in you. I trust you never will."\n'
        + 'Yama: "I accept it with respect. I will use it with care."\n'
        + 'Yama takes the lamp from Sita’s hands. The wick grows a little warmer, as if someone were breathing inside.' }),
  ]},
  // R2 A 2.5: Kan explains the lamp the first time Yama comes to the Mirror Tower after receiving it (ui.js openStation).
  'z1-kan-lamp':{ title:'แสงที่เติมได้', en:{ title:'A Light Restored' }, pages:[
    page('img/crew-kan-profile.webp', 'แสงจากกระจก',
      'บรรยาย: กานต์มองของวิเศษในมือยามาอยู่ครู่หนึ่ง\n'
      + 'กานต์: "หอส่องกรรมรับแสงมาจากสวรรค์มาเติมพลังให้ได้ครับ ไม่ใช่แค่กระจกวิเศษ ตะเกียงก็เติมได้ นาฬิกาก็เติมได้ถ้าท่านมี ถ้าไฟริบเมื่อไหร่ กลับมาที่นี่"\n'
      + 'นิรา: "ดิฉันจดไว้แล้วค่ะ ท่านคะ ไฟดับกลางศึกไม่ใช่ความผิดของใคร แต่ของวิเศษที่ไม่ได้เติมเป็นความผิดของคนถือ"',
      { title:'Light from the Mirror', line:
        'Narrator: Kan studies the magical items in Yama’s hands for a moment.\n'
        + 'Kan: "The Mirror Tower draws light from heaven to restore their power. It can recharge more than the Magic Mirror. It can recharge the lamp and even the clock if you have one. Come back here whenever the light dims."\n'
        + 'Nira: "I’ve made a note of it, my lord. If the light goes out in battle, no one is to blame. But failing to recharge a magical item is its owner’s fault."' }),
  ]},
  // R2 A 1.2 (G10): the green giant tells his name - once, right after he joins (case 9). Before this scene he is still "ยักษ์ทวารบาล" / "ยักษ์เขียว" in the case 9 scenes.
  'z1-guard-name':{ title:'ชื่อของผู้เฝ้าด่าน', pages:[
    page('img/z1-events/cut-guard-joins-th.webp', 'ข้าชื่อกุมภัณฑ์',
      'บรรยาย: ยักษ์ร่างเขียวคล้ำผู้เพิ่งก้าวออกมาช่วยสู้ ยกมือเกาท้ายทอย มืออีกข้างยังกำกระบองไว้แน่น\n'
      + 'ยักษ์เขียว: "เอ่อ ... ท่านยังไม่ทันถามชื่อข้าเลยนะ ข้าชื่อกุมภัณฑ์ (กระแอม) เพิ่งตามมาถึงด่านนี้ แต่ข้ายินดีช่วยท่านเต็มที่"\n'
      + 'นิรา: "บันทึกชื่อแล้วค่ะ กุมภัณฑ์ ผู้เฝ้าด่านสุวรรณภูมิ"\n'
      + 'กุมภัณฑ์: "ฮะ ฮะ ฟังแล้วเหมือนข้ามียศเลย"'),
  ]},
  'sita-hanuman-lose':{ title:'หนุมานหยุดมือ', pages:[
    page(SITA.art.yield, 'หนุมานหยุดกำปั้นไว้กลางอากาศ',
      'บรรยาย: ยมบาทน้อยทรุดลงบนแท่นตัดสิน เสียงนางสีดาเอ่ยห้าม หนุมานชะงักแล้วหันไปตามเสียง\n'
      + 'หนุมาน: "พระนาง..."'),
  ]},
  'sita-phantom':{ title:'รอยหมึกจากข้างนอก', pages:[
    page(SITA.art.phantom, 'แฟ้มเล่มนี้ไม่ถูกต้อง',
      'บรรยาย: ศึกสงบ ฝุ่นบนแท่นตัดสินยังไม่ทันตก นิราก้าวออกมากางแฟ้มต้นฉบับบนแท่น แล้วไล่นิ้วตามเลขกำกับทีละบรรทัด\n'
      + 'นิรา: "ท่านคะ ขออภัยที่ขัดจังหวะ แฟ้มเล่มนี้ไม่ถูกต้องค่ะ ช่องอายุขัยของพระนางระบุว่ายังไม่ถึงกำหนด ตามระเบียบ วิญญาณที่ยังไม่ถึงกำหนดไม่ต้องลงมาถึงสถานพิพากษาเลยค่ะ"'),
    page(SITA.art.phantom, 'ถูกแก้จากข้างนอก',
      'นิรา: "ช่อง ผู้กระทำ กับ ผู้ถูกกระทำ ถูกสลับกันด้วยหมึกที่ใหม่กว่าส่วนอื่นของแฟ้ม ไม่มีเลขรับรองจากฝ่ายคัดกรรมสักบรรทัด ดิฉันไล่รอยแก้ย้อนกลับไปทุกโต๊ะในสำนักแล้วค่ะ ไม่มีโต๊ะไหนเป็นผู้แก้ คนที่แก้ไม่ได้อยู่ในนี้ค่ะ เขาแก้จากข้างนอก"\n'
      + 'ยมบาทน้อย: "ใครจะแก้บัญชีของยมโลกจากข้างนอกได้ครับ"'),
    page(SITA.art.phantom, '[PHANTOM-404]',
      'นิรา: "ท้ายบรรทัดที่แก้ มีรหัสผู้แก้ติดอยู่ค่ะ [PHANTOM-404] ดิฉันค้นทะเบียนทุกสาขาแล้ว ไม่มีรหัสนี้ ในรหัสของสำนักคัดกรรม เลขท้ายสี่ศูนย์สี่ หมายถึง ไม่พบต้นทาง ค่ะ"\n'
      + 'นิรา: "คนที่เลือกแก้ชื่อพระนาง ไม่ได้เลือกเพราะบังเอิญนะคะ เขาเลือกชื่อที่รู้อยู่แล้วว่าต้องมีคนตามลงมาทวงถามแน่ ๆ ดิฉันขอเก็บแฟ้มเล่มนี้เป็นหลักฐาน และขอตรวจแฟ้มเก่าย้อนหลังต่อ เล่มนี้อาจไม่ใช่เล่มแรกค่ะ"'
      + (SITA_CAMEO ? '\nหนุมาน: "ผู้ใดเอาชื่อพระนางมาเป็นเหยื่อ ข้าจะตามไปคุยด้วยเอง ถ้าท่านต้องการกำลัง ส่งข่าวมาได้"' : '')),
  ]},
  ...Object.fromEntries(SITA_CHOICE_KEYS.map(k => [`sita-return-${k}`, returnStory(k)])),
};

// ---------------------------------------------------------------------------------------------------------------------
// Case 9 · cutscene slots around the border boss (pictures are Codex slots; text is functional, Rae may replace it).
// The owner's own words are used for the captions so nothing is invented here.
export const BREACH_ART = Object.freeze({
  // The owner's spec names "frontier-th-intro-v19". No v19 file exists on this machine (searched 13 Nov 2026) - v1 is the picture in the repo and is what plays
  // (narrative-cutscenes.js frontierIntroduction). When v19 arrives: save it over frontier-th-intro-v1.webp, or change the name there.
  intro:'img/frontier-th-intro-v1.webp',
  guardJoins:'img/z1-events/cut-guard-joins-th.webp',
  toDais:'img/z1-events/cut-frontier-boss-to-dais-th-bound.webp',
  punished:'img/z1-events/cut-frontier-boss-punished-th.webp',
  released:'img/z1-events/cut-frontier-boss-released-th.webp',
  caveInterior:{ th:'img/z1-events/bg-cave-th.webp', asia:'img/z1-events/bg-cave-asia.webp', west:'img/z1-events/bg-cave-west.webp' },
  flameCharge:['img/z1-events/skill-yama-fire-charge-cut-01.webp','img/z1-events/skill-yama-fire-charge-cut-02.webp'],
});
export const BREACH_STORIES = {
  'frontier-th-guard-joins':{ title:'กุมภัณฑ์เข้าช่วย', pages:[
    { ...page(BREACH_ART.guardJoins, 'กุมภัณฑ์เข้าช่วย', 'ข้าชื่อ "กุมภัณฑ์" เดี๋ยวข้าช่วยจัดการเจ้าพวกนี้เอง'), voice:'กุมภัณฑ์' } ]},
  'frontier-th-boss-to-dais':{ title:'พาไปแท่นตัดสิน', pages:[
    page(BREACH_ART.toDais, 'พาไปแท่นตัดสิน', 'พาบอสชายแดนไปที่แท่นตัดสิน') ]},
  'frontier-th-boss-punished':{ title:'ลงโทษเรียบร้อย', pages:[
    page(BREACH_ART.punished, 'ลงโทษเรียบร้อย', 'พาบอสชายแดนไปลงโทษเรียบร้อย') ]},
  'frontier-th-boss-released':{ title:'ปล่อยกลับชายแดน', pages:[
    page(BREACH_ART.released, 'ปล่อยกลับชายแดน', 'ปล่อยบอสชายแดนกลับไปที่ชายแดน · เขาไปยืนอยู่ในถ้ำ') ]},
};
/** Mid-fight window (case 9): Yama learns the team move while the border boss is nearly down, and closes the fight with it. Name/text come from ABILITY_REWARDS. */
export const TEAM_MOVE_UNLOCK = 'th-team-judgment-unlock';
/** Every cutscene of the event work packages (Zone 1 here, Zone 2 from z2-events.js): story.js storyOf() reads this one table. */
export const Z1_STORIES = { ...SITA_STORIES, ...BREACH_STORIES, ...WANTHONG_STORIES, ...YOMATHAT_STORIES, ...GATE_ALL_STORIES, ...BOATMAN_STORIES, ...Z2_STORIES, ...Z3_ARRIVE_STORIES, ...Z3_FRONTIER_STORIES, ...Z4T_STORIES, ...Z4S_STORIES, ...Z4L_STORIES, ...Z3_CASE_STORIES, ...EIRLIN_STORIES, ...SEV_STORIES, ...Z4A_STORIES, ...Z4G_STORIES, ...Z4H_STORIES };

/** Where the elder brother walks on the town map when case 15 opens: in through the lower border gate, up the stairs onto the judgement dais (owner EV20; it was the pier). */
export const bossWalkEnds = (frontier, spots = SPOTS) => ({ from:[frontier.x, frontier.y], to:[spots.daisFoe.x, spots.daisFoe.y] });
