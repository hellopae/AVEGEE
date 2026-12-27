// Z2-EVENTS (owner spec 14 Nov 2026 · Output/Claudy/briefs/2026-11-14-avegee-z234-events-owner-spec.md, Rae's script Output/Rae/2026-11-14-avegee-z2-events.md)
// One table for the order of Zone 2's story beats, so the order can be read (and tested) in one place:
//
//   case  3  prison fire             ZONE_EVENTS.asia asiaPrisonFire  atCases 3 (the deva Kuroha descends after ONE spirit fell and helps with the other two)
//            Kuroha waits, test      ZONE_EVENTS.asia asiaDevaTest    atCases 3 (reward windFan - the existing deva-asia)
//   case  7  old ape -> Wukong       story case 'apeelder' (the 7th case), then asiaWukong (atCases 7) -> PHANTOM-404 -> Wukong goes back
//   case  9  ferryman -> Orochi -> Susanoo gives Kusanagi
//   case 11  frontier breach         ZONE_EVENTS.asia asiaRageBreach  atCases 11 (3 waves + Akura, closing move "ลูกไฟใหญ่", dais with the answer locked, cave)
//   case 13  Satori's father         story case 'satorifather' (always happens, hired or not; Satori's clue button is off in this case)
//   case 15  Lian Gang               the existing zone-boss flow (boss-guide afterwards), now at 15 cases (data.js ZONE_BOSS_AT)
//   kin      relatives of crew       hired first: the Guard's trial fight + 5 relatives' cases (Z2_KIN)
//
// A "story case" is a named case that is put at the head of the queue when the count is reached (the same mechanism as Zone 1, z1-events.js).
// This module is data only: it imports nothing from the game, so z1-events.js / story.js / data.js can all read it without a cycle.
import { Z2_STORIES_RAW, WUKONG_CAMEO, CASE_APEELDER, CASE_AKURA, CASE_SATORIFATHER, CASE_DESERTER, CASE_CHAINCMD, CASE_FAKECUP, CASE_A2, CASE_GRANARYSISTER } from './z2-events-text.js';
import { OROCHI_CASE, OROCHI_NOTICES, OROCHI_STORIES } from './z2b-orochi.js';
import { LATE_ART, lateArt } from './late-art.js';   // FB11: pictures still being drawn
import { GUANYIN, GUANYIN_CASE, GUANYIN_NOTICES, GUANYIN_STORIES } from './z2b-guanyin.js';   // T6/2: case 12
import { WUKONG_STORIES, WUKONG_FLAME } from './z2b-wukong.js';   // T6/3: the flame in the lamp
import { HARBOR_NOTICES, HARBOR_STORIES, LIAN_WIN_OLD_LAST, LIAN_WIN_NEW_LAST } from './z2b-harbor.js';   // T6/4: Lian Gang at the harbor
import { RYUJIN, RYUJIN_TEXT, RYUJIN_STORIES } from './z2b-ryujin.js';   // T6/5: the water cave
import { CERBERUS, CERBERUS_TEXT, CERBERUS_STORIES } from './z2b-cerberus.js';   // T6/6-7: the western gate
export { WUKONG_CAMEO };

const A = name => `img/z2-events/${name}.webp`;
const DEVA_INTRO = 'img/deva-intro/deva-intro-asia-v1.webp';
const BREACH_INTRO = 'img/frontier-asia-intro-v1.webp';
const LIAN_INTRO = 'img/Asia/Intro-Boss-Zone2-asia.webp';

/** Where the art lives: every picture is its own file under a stable name - a real drawing saved over a placeholder needs no code change. */
export const Z2_ART = Object.freeze({
  wukongArrives:A('cut-wukong-arrives-asia'), wukongYields:A('cut-wukong-yields-asia'), apePhantom:A('cut-ape-phantom-ledger-asia'), wukongReturns:A('cut-wukong-returns-asia'),
  toDais:A('cut-frontier-boss-to-dais-asia-bound'), punished:A('cut-frontier-boss-punished-asia'), released:A('cut-frontier-boss-released-asia'),
  satoriAsk:A('cut-satori-ask-asia'), satoriFarewell:A('cut-satori-farewell-asia'), guardTest:A('cut-guard-test-asia'),
  wukongSweep:A('cut-wukong-sweep-asia'), wukongClone:'boss-wukong-clone-asia',
  shacklePair:A('prop-shackle-pair-asia'), cupFlame:A('prop-cup-flame-asia'), emptyGranary:A('prop-empty-granary-asia'),
  breachIntro:BREACH_INTRO, devaIntro:DEVA_INTRO, lianIntro:LIAN_INTRO,
});
/** Own drawings of the story souls / the Wukong boss (soul-portraits.js · art.js read these keys). */
export const Z2_SOUL_SPRITE = Object.freeze({
  orochiman:OROCHI_CASE.sp, apeelder:'soul-ape-elder-asia', satorifather:'soul-satori-father-asia', guanyinfather:'soul-guanyin-father-asia', deserter:'soul-deserter-asia', chaincmd:'soul-commander-asia',
  fakecup:'soul-cupdealer-asia', granarysister:'soul-granary-sister-asia',
  A2:'soul-bandit-chief-asia',      // the old bandit case (Kuro's relative): his own drawing wherever A2 stands (Z2-ART-C)
});
export const Z2_ART_KEY = /^char-guanyin-cloud-asia$|^(boss-orochi-asia|char-susanoo-asia|soul-(orochi-man|ape-elder|satori-father|guanyin-father|deserter|commander|cupdealer|granary-sister|bandit-chief)-asia|boss-wukong-asia|boss-wukong-clone-asia|boss-guanyu-asia|boss-ryujin-asia|char-musashi-asia|boss-cerberus-west|boss-cerberus-gate-west|guard-cerberus-west)(-profile|-guard)?$/;

// ---------------------------------------------------------------------------------------------------------------------
// Story pages. Rae's text is copied verbatim (z2-events-text.js); here only the pictures are attached - one picture per page, the last one repeats.
const IMAGES = {
  'z2-kuroha-wait':[DEVA_INTRO], 'z2-kuroha-lose':[DEVA_INTRO],
  'z2-kuroha-win':[() => lateArt(LATE_ART.kurohaYields, DEVA_INTRO), () => lateArt(LATE_ART.kurohaFanGift, DEVA_INTRO)],   // FB11 KH4 / KH5
  'z2-wukong-open':[Z2_ART.wukongArrives], 'z2-wukong-open-b':[Z2_ART.wukongArrives],
  'z2-wukong-win':[Z2_ART.wukongYields], 'z2-wukong-lose':[Z2_ART.wukongYields],
  'z2-ape-phantom':[Z2_ART.apePhantom], 'z2-wukong-return':[Z2_ART.wukongReturns],
  'z2-breach-intro':[BREACH_INTRO], 'z2-akura-open':[BREACH_INTRO], 'z2-akura-down':[BREACH_INTRO],
  'frontier-asia-boss-to-dais':[Z2_ART.toDais], 'frontier-asia-boss-punished':[Z2_ART.punished], 'frontier-asia-boss-released':[Z2_ART.released],
  'z2-satori-ask':[Z2_ART.satoriAsk], 'z2-satori-ask-b':[Z2_ART.satoriAsk], 'z2-satori-farewell':[Z2_ART.satoriFarewell], 'z2-satori-farewell-b':[Z2_ART.satoriFarewell],
  'z2-lian-open':[LIAN_INTRO], 'z2-lian-win':[LIAN_INTRO], 'z2-lian-lose':[LIAN_INTRO],
  'z2-guard-test-open':[Z2_ART.guardTest], 'z2-guard-test-win':[Z2_ART.guardTest], 'z2-guard-test-lose':[Z2_ART.guardTest],
};
// T6/3 (Rae R2 B 3.1): the flame scene goes between "ผมสัญญาครับ" and the golden-cloud narration of z2-wukong-return -> that scene keeps page 1 + page 2 up to his promise, the cloud line becomes z2-wukong-leave
const RETURN_RAW = Z2_STORIES_RAW['z2-wukong-return'], RETURN_LINES = RETURN_RAW.pages[1].line.split('\n'), CLOUD_LINE = RETURN_LINES.pop();
const RETURN_LINES_EN = RETURN_RAW.pages[1].en.line.split('\n'), CLOUD_LINE_EN = RETURN_LINES_EN.pop();
IMAGES[WUKONG_FLAME.leaveStory] = [Z2_ART.wukongReturns];
const dress = (key, raw) => ({ title:raw.title, ...(raw.en ? { en:raw.en } : {}), pages:raw.pages.map((p, i) => {
  const art = IMAGES[key][Math.min(i, IMAGES[key].length - 1)], page = { title:p.title, line:p.line, fallback:'📜' };
  for (const field of ['badge', 'cardRows', 'talkOnly', 'en']) if (p[field] !== undefined) page[field] = p[field];
  // read when the scene opens: a picture that is still being drawn (late-art.js) shows its older one until then
  return Object.defineProperty(page, 'image', { enumerable:true, get:typeof art === 'function' ? art : () => art });
}) });
const lianArrival = {title:'เหลียงกังมาถึงแล้ว',en:{title:'Liang Gang Arrives'},pages:[{
  image:LIAN_INTRO,title:'เหลียงกังมาถึงแล้ว',
  line:'บรรยาย: เสียงเกราะกระทบกันเป็นจังหวะ ชายสูงวัยในชุดเกราะเหล็กเข้มหยุดตรงหน้าท่าน ไม่มีอาวุธอื่นใดนอกจากตรวนเหล็กหนักที่เอว\nเหลียงกัง: "ข้าชื่อเหลียงกัง แม่ทัพตรวนบูรพา ข้าเฝ้าแผ่นดินนี้มาก่อนเจ้าจะเกิด ผู้ที่จะถือบัญชีที่นี่ ต้องให้ข้ายอมรับเสียก่อนว่าเจ้าจะดูแลแผ่นดินนี้ได้ไหม"\nเหลียงกัง: "ตรวนที่เจ้าเห็นที่เอวข้า ไม่เคยล่ามผู้ใดโดยไม่มีหมาย ตรวนนี้คือสิ่งที่กันคนอ่อนแอจากคนพาล"\nยมบาทน้อย: "ผมเข้าใจครับ ผมมาดูแลบัญชีให้ถูกต้อง ไม่ได้มาแย่งอะไรจากท่าน"\nเหลียงกัง: "ลานนี้กว้างพอ ข้าจะพยายามไม่ให้ใครบาดเจ็บ ลงมือเถิด"',
  en:{title:'Liang Gang Arrives',line:'Narration: Armour clatters in measured rhythm. An older man in dark armour halts before you. A heavy chain at his waist is his only weapon.\nLiang Gang: "I am Liang Gang, Eastern General of the Chain. I have guarded this land since before you were born. Before you take charge of the ledger, you must convince me you can protect this land."\nLiang Gang: "This chain has never bound anyone without a warrant. It shields the weak from bullies."\nYama: "I understand. I came to keep the ledger in order, not to take anything from you."\nLiang Gang: "There is room here. I’ll try to keep everyone safe. Begin."'}
}]};

// Wukong's first scene has two second pages in Rae's file (version A: the old ape was sent to heaven · version B: he was punished). Two stories, one per version.
const WUKONG_PAGES = Z2_STORIES_RAW['z2-wukong-open'].pages;   // [p1, A, B, p3]
const wukongOpen = second => ({ title:Z2_STORIES_RAW['z2-wukong-open'].title, en:Z2_STORIES_RAW['z2-wukong-open'].en, pages:[WUKONG_PAGES[0], second, WUKONG_PAGES[3]] });
// Satori: version A (hired) / B (not hired) differ in one narration line at the start of page 1, and B adds a line at the end of the farewell (Rae's comments, copied here).
const SATORI_B_OPEN = 'บรรยาย: ชายหนุ่มผู้ถือสมุดบันทึกเดินเข้ามาในลานพิพากษา นิราเอ่ยเบา ๆ ว่า "ท่านคะ นี่คือซาโตริ ผู้อ่านสำนวนประจำบูรพา ดิฉันรู้จักเขามานานแล้วค่ะ"\n';
const SATORI_A_OPEN = 'บรรยาย: ซาโตริเดินมาหยุดหน้าโต๊ะของท่านโดยไม่เหลือบมองแฟ้มบนแท่นเลยแม้แต่ครั้งเดียว\n';
const SATORI_B_END = '\nซาโตริ: "ถ้าวันหน้าท่านต้องการคนอ่านสำนวน ข้ายังอยู่ที่บูรพาครับ"';
const satoriAskB = () => { const r = Z2_STORIES_RAW['z2-satori-ask'];
  return { title:r.title, pages:r.pages.map((p, i) => i ? p : { ...p, line:p.line.replace(SATORI_A_OPEN, SATORI_B_OPEN) }) }; };
const satoriFarewellB = () => { const r = Z2_STORIES_RAW['z2-satori-farewell'];
  return { title:r.title, pages:r.pages.map((p, i, all) => i === all.length - 1 ? { ...p, line:p.line + SATORI_B_END } : p) }; };

export const Z2_STORIES = Object.freeze({
  ...Object.fromEntries(Object.entries(Z2_STORIES_RAW).filter(([k]) => IMAGES[k]).map(([k, raw]) => [k, dress(k, raw)])),
  'z2-lian-open':lianArrival,
  'z2-wukong-open':dress('z2-wukong-open', wukongOpen(WUKONG_PAGES[1])),
  'z2-wukong-open-b':dress('z2-wukong-open-b', wukongOpen(WUKONG_PAGES[2])),
  'z2-satori-ask-b':dress('z2-satori-ask-b', satoriAskB()),
  'z2-satori-farewell-b':dress('z2-satori-farewell-b', satoriFarewellB()),
  ...OROCHI_STORIES,
  ...GUANYIN_STORIES,   // T6/2
  ...WUKONG_STORIES,    // T6/3
  ...HARBOR_STORIES,    // T6/4
  ...RYUJIN_STORIES,    // T6/5
  ...CERBERUS_STORIES,  // T6/6-7
  // T6/4 (Rae R2 B 4.2): the last line of z2-lian-win - he stands at the harbor, not at the frontier gate
  'z2-lian-win':{title:'แม่ทัพยอมรับ',en:{title:'The General Yields'},pages:[{
    image:'img/z2-events/lian-salute.webp',title:'ข้ายอมรับในฝีมือของเจ้าแล้ว',
    line:'เหลียงกัง: "ข้ายอมรับ เมื่อเจ้ามีสิ่งที่ต้องปกป้อง เจ้าจะเข้มแข็งขึ้นทันที ข้าแพ้แล้ว"\nบรรยาย: เหลียงกังม้วนตรวนเก็บเข้าเข็มขัด ยืนตรง แล้วโค้งให้ยมบาทน้อยหนึ่งครั้ง\nเหลียงกัง: "แต่ยังมีดินแดนอื่นนอกจากที่นี่ ข้าจะยืนอยู่ที่ท่าเรือนี้ เมื่อเจ้าพร้อม มาหาข้า"',
    en:{title:'You have earned my respect',line:'Liang Gang: "I concede. The moment you have someone to protect, you grow stronger. You’ve beaten me."\nNarration: Liang Gang winds his chain around his belt, stands and bows to Yama.\nLiang Gang: "There are other lands beyond this one. I will be at the pier. Come to me when you are ready."'}
  }]},
  'z2-wukong-return':dress('z2-wukong-return', { ...RETURN_RAW, pages:[RETURN_RAW.pages[0],
    { ...RETURN_RAW.pages[1], line:RETURN_LINES.join('\n'), en:{ ...RETURN_RAW.pages[1].en, line:RETURN_LINES_EN.join('\n') } }] }),
  [WUKONG_FLAME.leaveStory]:dress(WUKONG_FLAME.leaveStory, { ...RETURN_RAW, pages:[{ title:'เมฆสีทอง', line:CLOUD_LINE, en:{ title:'The Golden Cloud', line:CLOUD_LINE_EN } }] }),
});
// The raw scenes that are NOT played, and why (kept honest in the report, not silently dropped):
//  · z2-kuroha-descends - the existing 'deva-asia' scene (picture + video of the deva coming down) IS this moment; the owner decided "same scene, no second one". It carries the new deva.asia.arrival text.
//  · z2-breach-intro / z2-akura-open / z2-akura-down are used (ui.js openFrontier + the boss fight windows).

// ---------------------------------------------------------------------------------------------------------------------
// Notice windows (Rae N3-1 ... N15-1) - game.js queueNotice / ackNotice · ui.js openStoryNotice. `detail` = shown when the button is pressed.
const BASE_NOTICES = {
  'z2-kuroha-wait':{ title:'เทวดาผู้ตรวจรอท่านอยู่', text:'คุโรฮะ ผู้ตรวจแห่งวายุ รออยู่ที่ลานหน้าศาลเพื่อทดสอบท่าน เตรียมทีมให้พร้อมแล้วเดินไปคุยกับเขา', button:'รับทราบ', art:DEVA_INTRO },
  'z2-ape-arrive':{ title:'วิญญาณจากเขาฮวยก๊วย', text:'วิญญาณลิงเฒ่าจากเขาฮวยก๊วยมาถึงคิวพิจารณา ตามบัญชีระบุว่าต้องรับโทษ แต่รอยหมึกในแฟ้มดูไม่น่าไว้ใจ โปรดไต่สวนอย่างรอบคอบ', button:'เริ่มไต่สวน', art:A('soul-ape-elder-asia-profile') },
  'z2-ape-phantom':{ title:'พบรหัสผู้แก้ที่ไม่มีในทะเบียนอีกครั้ง', text:'นิราพบว่าแฟ้มฝูงลิงเขาฮวยก๊วยถูกแก้ด้วยรหัสเดียวกับแฟ้มนางสีดา คือ [PHANTOM-404] เพิ่มบันทึกลงสมุดแล้ว', button:'ดูบันทึก',
    detail:'PHANTOM-404 (ครั้งที่ 2): ช่องวันตายในแฟ้มฝูงลิงเขาฮวยก๊วยถูกแก้ด้วยมือเดียวกับแฟ้มนางสีดา วิญญาณยังไม่ถึงกำหนด นิราแก้บัญชีคืนแล้วและจะตรวจแฟ้มอื่นต่อ', art:Z2_ART.apePhantom, talkPartner:'PHANTOM-404' },   // FB9-T4: a black shadow on the right until he is unmasked
  'z2-satori-arrive':{ title:'วิญญาณจากตระกูลของซาโตริ', text:'วิญญาณที่ถึงคิวคือบิดาของซาโตริ ขุนนางผู้ถูกกล่าวหาว่าโกงกินบ้านเมือง ซาโตริขอพบท่านก่อนเริ่มคดี', button:'ฟังซาโตริ', art:A('soul-satori-father-asia-profile') },
  // Rae N11-5 / N11-6: the window after Akura has fallen (leads to the dais) and the one after his sentence (he is back in the cave, can be talked to)
  'z2-akura-to-dais':{ title:'อากุระยอมเดินไปแท่น', text:'อากุระพ่ายแล้ว เขาไม่ขอให้ใครล่าม และเลือกเดินไปที่แท่นตัดสินด้วยตัวเอง', button:'ไปที่แท่น', art:'img/Asia/boss-frontier-asia.webp' },
  'z2-lian-arrive':{ title:'แม่ทัพแห่งบูรพามาถึงแล้ว', text:'เหลียงกัง แม่ทัพตรวนบูรพา เดินมาจากประตูชายแดนด้านล่าง', button:'รับทราบ', art:'img/talk/liangang-asia-normal.webp', en:{title:'The eastern general has arrived',text:'Liang Gang, Eastern General of the Chain, approaches from the southern border gate.',button:'Continue'} },
};
/** Texts of the zone 2 events that live inside the generic event windows (data.js ZONE_EVENTS.asia reads these). */
export const Z2_TEXT = Object.freeze({
  prisonFire:{ title:{ th:'วิญญาณแหกคุก', en:'Prison break' },
    alert:{ th:'วิญญาณสามดวงหลุดจากตะรางรอวาระและจุดไฟเผาอาคารบนแผนที่ ไฟยังลามอยู่ รีบไปปราบ', en:'Three spirits slipped out of the waiting cells and set a building on fire. The fire is still spreading - go and put them down.' },
    go:{ th:'ไปปราบ', en:'Go' }, banner:{ th:'วิญญาณแหกคุก · เผาอาคาร', en:'Prison break · the fire' } },
  devaTest:{ title:{ th:'เทวดาทดสอบแห่งบูรพา', en:'The deva of the East tests you' },
    alert:{ th:'คุโรฮะ ผู้ตรวจแห่งวายุ ขอทดสอบท่านกลางสายลม เขาไม่ใช่ศัตรู แต่ต้องการเห็นว่าท่านตั้งสติได้', en:'Kuroha, the inspector of the wind, asks to test you in the gale. He is no enemy; he wants to see that you keep your head.' },
    go:{ th:'รับการทดสอบ', en:'Take the test' }, retry:{ th:'ทดสอบอีกครั้ง', en:'Test again' }, banner:{ th:'ศึกทดสอบแห่งวายุ · คุโรฮะ', en:'Wind test · Kuroha' },
    win:{ title:'ผ่านการทดสอบของคุโรฮะ', text:'ท่านผ่านการทดสอบของคุโรฮะ ลมสงบลงแล้ว' }, lose:{ title:'ลมสงบชั่วคราว', text:'คุโรฮะเก็บพัดไว้ก่อน ท่านตั้งหลักแล้วลองอีกครั้งได้' } },
  wukong:{ title:{ th:'หงอคงบุกลงมาแล้ว', en:'Wukong has come down' },
    alert:{ th:'เจ้าแห่งเขาฮวยก๊วยลงมาทวงบัญชีของฝูงลิง เขาไม่ใช่ศัตรูของยมโลก แต่โกรธแทนพวกพ้อง และจะไม่ฟังจนกว่าจะเห็นฝีมือท่าน', en:'The lord of the Mountain of Flowers and Fruit has come for his troop\'s ledger. He is no enemy of the underworld, only angry for his own - and he will not listen until he sees your skill.' },
    go:{ th:'รับมือ', en:'Face him' }, retry:{ th:'สู้อีกครั้ง', en:'Fight again' }, banner:{ th:'ศึกรักษาบัญชี · หงอคง', en:'Keeping the ledger · Wukong' },
    lines:{ start:'หงอคง: "ลงมือเลย ข้าไม่อยากให้เจ้าบอกทีหลังว่าข้ายังไม่ได้ใช้แรง"', half:'หงอคง: "มือเจ้าไม่เบา! ข้ายังไม่เคยเจอผู้ถือบัญชีที่ยืนได้นานเท่านี้"' },
    win:{ title:'หงอคงหยุดมือ', text:'หงอคงวางไม้เท้าลงแล้ว เขายอมฟังนิราอ่านบัญชีของฝูงลิงต่อหน้า' }, lose:{ title:'หงอคงรอท่านอยู่', text:'หงอคงหยุดไม้เท้าไว้ก่อน ท่านตั้งหลักแล้วลองอีกครั้งได้' } },
  breach:{ title:{ th:'ปีศาจบุกชายแดนบูรพา', en:'Demons at the Eastern frontier' },
    alert:{ th:'ปีศาจกำลังฝ่าชายแดนบูรพา ให้เดินลงไปตรวจที่ชายแดนด้านล่าง', en:'Demons are breaking through the Eastern frontier. Walk down to the lower border and look.' },
    banner:{ th:'ศึกชายแดนบูรพา · อากุระ', en:'Eastern frontier · Akura' },
    afterWave1:'นิรา: "ระลอกที่หนึ่งผ่านแล้วค่ะ เหลืออีกสองระลอก ท่านคะ ปีศาจพวกนี้ถูกต้อนมาข้างหน้าอย่างมีทิศทาง ไม่ได้ตั้งแถวเอง"',
    afterWave2:'นิรา: "อีกระลอกเดียวค่ะ เสียงกลองหยุดแล้ว ผู้นำอยู่ใกล้"',
    lines:{ start:'อากุระ: "ข้าไม่ออมแรง เพราะข้าไม่อยากให้ใครออมแรงให้ข้า"', half:'อากุระ: "ดี! ข้าฟาดไปสามทีแล้ว เจ้ายังไม่ปล่อยมือ เจ้าไม่ใช่ผู้ล่ามแน่ แต่ข้ายังไม่เชื่อ"' } },
  lian:{ lines:{ start:'เหลียนกัง: "ข้าไม่ได้จะล่ามเจ้า ข้าจะดูว่าเจ้าหลุดจากตรวนข้าได้หรือไม่"', half:'เหลียนกัง: "ท่านยังยืน! ข้ายังเหลือหนึ่งท่าไว้ใช้ตอนที่ใครคิดว่าชนะแล้ว"' },
    retry:{ th:'สู้อีกครั้ง', en:'Fight again' }, lose:{ title:'เหลียนกังรอท่านอยู่', text:'เหลียนกังม้วนตรวนเก็บไว้ก่อน ท่านตั้งหลักแล้วสู้อีกครั้งได้' } },
  guard:{ title:{ th:'ยักษ์ทวารบาลขอทดสอบ', en:'The gate guardian asks to test you' },
    alert:{ th:'ก่อนรับท่านเป็นนาย ยักษ์ทวารบาลแห่งบูรพาขอทดสอบว่าท่านเหมาะกับตำแหน่งนี้หรือไม่ เขาไม่ใช่ศัตรู แต่จะไม่ออมแรง', en:'Before he takes you as his master, the gate guardian of the East wants to see whether you suit the post. He is no enemy, but he will not hold back.' },
    go:{ th:'รับมือ', en:'Face him' }, retry:{ th:'ทดสอบอีกครั้ง', en:'Test again' }, banner:{ th:'ศึกพิสูจน์นาย · ยักษ์ทวารบาล', en:'Proving the master · gate guardian' },
    win:{ title:'ยักษ์ทวารบาลยอมรับ', text:'ท่านผ่านการทดสอบ ยักษ์ทวารบาลพร้อมเข้าร่วมทีม' }, lose:{ title:'ยักษ์ทวารบาลรอท่านอยู่', text:'ยักษ์ทวารบาลหยุดมือไว้ก่อน ท่านตั้งหลักแล้วลองอีกครั้งได้' } },
  satori:{ blocked:'ซาโตริ: "ข้าขอไม่ร่วมในคดีนี้ครับ ข้ารับปากท่านไว้แล้วว่าจะไม่ป้อนคำตอบ"' },
});
/** Journal line for the second PHANTOM-404 sighting (Rae N7-7). */
export const Z2_JOURNAL = Object.freeze({ phantom2:BASE_NOTICES['z2-ape-phantom'].detail });

/** New deva.asia.arrival (Rae 1.10) - the owner's order: the deva comes down after ONE spirit has fallen. i18n.js reads these two. */
export const DEVA_ASIA_ARRIVAL = Object.freeze({
  th:'ท่านปราบไปหนึ่งตนแล้ว อีกสองตนข้าจัดการให้แล้ว เมื่อไฟสงบ หากท่านพร้อม โปรดมาพบข้าเพื่อทดสอบฝีมือ',
  en:'You have subdued one spirit. I have dealt with the other two. Once the fire has settled, come and find me when you are ready for a test of skill.',
});

// ---------------------------------------------------------------------------------------------------------------------
// Story cases of Zone 2: normal cases (heard and judged in the ordinary court), put at the head of the queue at their number.
// `after` = cases already judged in Zone 2 when it becomes due (after:6 -> it is the 7th case).
const caseDef = (def, extra = {}) => { const { quest, ...rest } = def; return { ...rest, story:true, z2:true, zone:'asia', ...extra }; };
export const APE_CASE = caseDef(CASE_APEELDER);
/** BN1 (26 Dec): the granary keeper is not a relative of Megumi any more. A save made before carries her old words inside the soul and the ledger; this swaps them
 *  for today's (the answers already given and the lines already pressed stay as they are). */
const GRANARY_OLD_WHO = 'พี่สาวของเมกุมิ ผู้ให้ยืมข้าวโดยไม่เคยปฏิเสธใคร';
export function refreshGranaryText(g) {
  const { who, claims } = CASE_GRANARYSISTER;
  for (const soul of [...(g.queue || []), ...(g.held || [])]) {
    if (soul?.case !== 'granarysister' || soul.who !== GRANARY_OLD_WHO) continue;
    soul.who = who;
    soul.lines = (soul.lines || []).map(l => claims[l.i] ? { ...l, t:claims[l.i].t, ...(claims[l.i].reveal ? { reveal:claims[l.i].reveal } : {}) } : l);
  }
  for (const row of g.ledger || []) {
    if (row?.who === GRANARY_OLD_WHO) row.who = who;
    if (row?.archiveSoul?.who === GRANARY_OLD_WHO) row.archiveSoul.who = who;
  }
}
export const SATORI_CASE = caseDef(CASE_SATORIFATHER, { noKanSupport:true });
export const GUANYIN_FATHER_CASE = caseDef(GUANYIN_CASE);   // T6/2 (Rae R2 B 2): case 12
export const Z2_STORY_CASES = Object.freeze([
  Object.freeze({ k:'apeelder', after:6, needsEvent:'asiaDevaTest', def:APE_CASE, notice:'z2-ape-arrive' }),
  Object.freeze({ k:'orochiman', after:8, needsEvent:'asiaWukong', def:OROCHI_CASE, notice:'z2-orochi-arrive' }),
  // T6/2 (Rae R2 B 2.1): case 12, between Akura (11, the breach) and Satori's father (13). Rae writes `after:12` but means "the 12th case" = after:11 here (after:6 is the 7th).
  Object.freeze({ k:'guanyinfather', after:11, needsEvent:'asiaRageBreach', def:GUANYIN_FATHER_CASE, notice:GUANYIN.arriveNotice }),
  Object.freeze({ k:'satorifather', after:12, needsEvent:'asiaRageBreach', def:SATORI_CASE, notice:'z2-satori-arrive' }),
]);

// ---------------------------------------------------------------------------------------------------------------------
// Relatives of the crew (hired first). The Guard also has to be beaten once before he joins (Z2_TEXT.guard).
// `before` = said when the soul arrives (the window after the notice) · `during` = said in the interrogation log at the first question
// `after` = said after the verdict, with the choice · each choice has its own lines.
export const Z2_KIN = Object.freeze([
  // T5'/6 (Rae R2 A 9): the Guard of Zone 2 is Guan Yu - the case `deserter` is kept (face / seen / hidden / merits / claims), only its `line` and the speaker change; the talk that accepts the request (9.2) opens
  // the window, the closing talk (9.5) and the reward follow the choice. The reward is of the `hard` tier of the quest table (the story badge is not an inventory item: Rae allows coins instead).
  { k:'deserter', crew:'guard', def:caseDef(CASE_DESERTER), image:Z2_ART.guardTest,
    notice:{ title:'ทหารเก่าของกวนอู', text:'วิญญาณดวงหนึ่งในคิวคืออดีตทหารร่วมกองของกวนอู เขาหนีทัพในคืนสุดท้ายของศึก กวนอูจำเขาได้และขอพบท่านก่อนเริ่มคดี', button:'ฟังกวนอู',
      en:{ title:"Guan Yu's Old Comrade", text:'One soul in the queue is a former comrade of Guan Yu\'s, who deserted on the last night before the final battle. Guan Yu recognises him and asks to speak with you before the hearing.', button:'Hear Guan Yu' } },
    before:[
      'กวนอู: "ท่านผู้ถือบัญชี ข้ามีเรื่องจะขอ ข้าไม่ชอบขอ แต่เรื่องนี้ข้าขอ"',
      'กวนอู: "ข้าเคยมีทหารร่วมกองคนหนึ่งที่หายไปในคืนก่อนศึกสุดท้าย ข้าโกรธเขามายี่สิบปี ข้าบอกตัวเองว่านั่นคือการทรยศ เท่ากับเปิดประตูให้ข้าศึก"',
      'กวนอู: "คนที่กำลังจะขึ้นแท่นเคยนอนข้างข้าในค่ายสามปี เขาเป็นคนที่ข้าไว้ใจให้ถือกุญแจประตูหลังค่าย"',
      'กวนอู: "ข้าไม่ขอให้ท่านตัดสินเพื่อข้า ขอให้ตัดสินตามความถูกต้องก็พอ ข้าจะคอยดูอยู่เงียบ ๆ ก็พอ"'],
    beforeEn:[
      'Guan Yu: "Keeper of the ledger, I have a request. I dislike making requests, but I make this one."',
      'Guan Yu: "I once had a comrade in my unit who vanished the night before the final battle. I have been angry at him for twenty years. I told myself it was betrayal, the same as opening the gate to the enemy."',
      'Guan Yu: "The man about to take the dais slept beside me in camp for three years. He was the one I trusted with the key to the back gate of the camp."',
      'Guan Yu: "I ask for no ruling in my favor. Judge according to what is right. I will watch in silence."'],
    during:[
      'กวนอู: "เสบียงเช้าวันนั้นหายไปจริง ข้ากับเพื่อนอีกสามคนกินน้ำเปล่ากับรากไม้เฝ้าประตูหน้า ข้าไม่ได้พูดเพื่อให้ท่านหนักมือ ข้าพูดเพราะข้าไม่อยากโกหกตัวเอง"',
      'กวนอู: "เรื่องลูกสาวเขา ข้าไม่เคยถาม เพราะข้ากลัวคำตอบ ถ้าเขามาบอกข้าคืนนั้น ข้าอาจเปิดประตูหลังให้เขาเองก็ได้"'],
    after:['กวนอู: "ท่านตัดสินแล้ว ข้าขอยืนหน้าเขาสักครู่ได้ไหม ข้าขอพูดแค่ชื่อของเพื่อนสามคนที่ไม่ได้กลับมา"'],
    afterEn:['Guan Yu: "You have ruled. May I stand before him for a moment? I want to speak only the names of the three comrades who did not come back."'],
    choices:[
      { label:'ให้กวนอูเอ่ยชื่อเพื่อนสามคนให้เขาฟัง', labelEn:'Let Guan Yu speak the three names', lines:[
        'บรรยาย: กวนอูเอ่ยสามชื่อช้า ๆ ชายผู้หนีทัพหลับตา', 'ทหารเก่า: "ข้าจำได้ทุกชื่อ"',
        'กวนอู: "ข้ารู้ว่าเจ้าจำได้ ข้าไม่ยกโทษให้เจ้าวันนี้ แต่ข้าไม่ลืมที่เจ้าส่งเงินให้บ้านพวกเขา ข้าเห็นหมด"'],
        linesEn:['Narration: Guan Yu speaks the three names slowly. The deserter closes his eyes.', 'Old comrade: "I remember every name."', 'Guan Yu: "I know you do. I do not forgive you today, but I do not forget that you sent money to their homes. I saw it all."'] },
      { label:'ให้กวนอูยืนเงียบจนเขาผ่านประตูไป', labelEn:'Let Guan Yu stand silent until he passes the gate', lines:[
        'บรรยาย: ชายผู้หนีทัพก้มศีรษะต่ำที่สุดเท่าที่เคยก้ม', 'กวนอู: "ข้าไม่มีคำพูดให้เขาวันนี้ แต่ข้ายืนอยู่ตรงนี้ เขารู้ว่าข้ายังอยู่"'],
        linesEn:['Narration: The deserter bows lower than he has ever bowed.', 'Guan Yu: "I have no words for him today. But I stand here. He knows I am still here."'] }],
    // 9.5 the closing talk with Guan Yu, said after either choice; then the reward (`hard` tier: coins + two medicines, no new move)
    closing:[
      'กวนอู: "ท่านอ่านบรรทัดสุดท้ายจริง ข้าเพิ่งเข้าใจว่าข้าเหมารวมผู้ที่ทิ้งด่านทุกคนไว้ในกล่องเดียวกับผู้ที่เปิดประตูให้ข้าศึก ทั้งที่คนที่หนีเพราะลูกป่วยกับคนที่เปิดประตูเพราะผลประโยชน์ไม่ใช่คนเดียวกัน"',
      'กวนอู: "ข้าไม่สาบานว่าจะไม่โกรธอีก ข้าสาบานว่าจะถามก่อนโกรธ ท่านถือคำสัตย์ของท่าน ข้าถือคำสัตย์ของข้า"'],
    closingEn:[
      'Guan Yu: "You did read the last line. I only now understand that I put everyone who left a post in the same box as the one who opens the gate to the enemy. A man who runs because his child is ill and a man who opens the gate for profit are not the same."',
      'Guan Yu: "I do not swear that I will never be angry again. I swear that I will ask before I am angry. You keep your sworn word. I keep mine."'],
    reward:{ coin:60, items:{ health:2, holyWater:2 }, badge:{ th:'ตราประจำกองของกวนอู · ตราไม้เก่าประจำกองของกวนอู เขามอบให้เพื่อขอบคุณที่ท่านอ่านจนถึงบรรทัดสุดท้าย', en:"Guan Yu's Unit Badge · An old wooden badge from Guan Yu's unit, given in thanks for reading to the last line." } } },
  { k:'chaincmd', crew:'taan', def:caseDef(CASE_CHAINCMD), image:Z2_ART.shacklePair,
    notice:{ title:'ผู้สั่งล่ามอากุระมาถึงแท่น', text:'วิญญาณอดีตผู้บังคับการด่านบูรพามาถึงคิว เขาเคยสั่งล่ามนักรบอากุระ โกคุจำตรวนที่เขาถือติดตัวมาได้ และขอพบท่านก่อนเริ่มคดี', button:'ฟังโกคุ' },
    before:[
      'บรรยาย: โกคุเดินมาพร้อมตรวนเหล็กขาดคู่เดียวกับที่ผู้บังคับการถือ ปลายนิ้วลูบรอยค้อนที่ข้างห่วงด้านซ้าย',
      'โกคุ: "ท่าน ข้ารู้จักตรวนอันนี้ ข้าตีมันเอง ข้าจำรอยค้อนของข้าได้ รอยที่ข้างห่วงซ้ายนี่ ผู้ที่ถือมันมาถึงแท่นคือคนที่สั่งให้ข้าตีมัน"',
      'โกคุ: "ข้าตีตรวนตามหมายสามสิบปีไม่เคยถามชื่อ เพิ่งมารู้ว่า มันถูกใส่ที่ข้อมือนักรบชื่ออากุระสามปี"'],
    during:['โกคุ: "ท่านจะตัดสินข้าด้วยก็ได้ ข้ารับ แต่ขอให้ท่านเรียงลำดับให้ถูก คนสั่ง คนตี คนใส่ สามชั้น ไม่ใช่ก้อนเดียวกัน"'],
    after:['โกคุ: "ท่านตัดสินแล้ว ข้าขอถามข้อเดียว ตรวนคู่นี้ควรหลอมใหม่เป็นอะไร หรือควรเก็บไว้ให้คนเห็นว่ามันเคยล่ามคนที่ไม่ผิด"'],
    choices:[
      { label:'ให้โกคุหลอมตรวนคู่นั้นเป็นตะปูซ่อมประตูชายแดน', lines:[
        'โกคุ: "ตะปูซ่อมประตูที่อากุระเคยพัง ... ดีแล้ว ข้ารู้ว่าเขาไม่ชอบเสียงค้อนข้า แต่ข้าจะตีให้เบาที่สุดเท่าที่ข้าตีเป็น"'] },
      { label:'ให้โกคุเก็บตรวนไว้ที่หอทะเบียนเป็นหลักฐาน', lines:[
        'โกคุ: "ข้าจะเขียนป้ายแขวนไว้เอง \'ตรวนคู่นี้ล่ามคนที่ไม่ผิดสามปี\' ข้าเขียนหนังสือไม่เก่ง แต่ป้ายนี้ข้าจะเขียนเอง"'] }],
    // Rae's optional follow-up (7.3): Akura in the cave says two more lines once this case is closed
    followUp:['อากุระ: "ได้ยินว่าคนที่สั่งล่ามข้าถูกตัดสินแล้ว ข้าไม่ดีใจ ข้าไม่เสียใจ ข้าแค่รู้สึกข้อมือเบาขึ้นอีกนิด"', 'อากุระ: "บอกช่างตรวนคนนั้นว่า ข้าไม่เคยโกรธมือที่ตี ข้าโกรธมือที่สั่ง"'] },
  { k:'fakecup', crew:'plerng', def:caseDef(CASE_FAKECUP, { assist:{ by:'โฮมุระ', label:'ให้โฮมุระดูลายถ้วยและเฉลยเอง', reveals:0, karma:0, lines:[
      'โฮมุระ: "ขอผมดูใต้ก้นถ้วยหน่อยครับ ... ใช่ครับ ลายเปลวไฟสามเส้นที่ผมแกะตอนเตาร้าว เส้นที่สามผมแกะไม่จบเพราะหมดความอดทน ถ้วยใบนี้เป็นของผม เป็นของเสียที่ผมทิ้งเอง"',
      'โฮมุระ: "ถ้วยทุกใบในกล่องนี้มาจากกองเศษเตาผม เคลือบทับรอยร้าวแล้วขายเป็นของเก่า คนซื้อไม่ผิดครับ คนที่ปล่อยให้ของเสียรั่วออกไปก็มีส่วนผิดด้วย"'] } }), image:Z2_ART.cupFlame,
    notice:{ title:'พ่อค้าถ้วยโบราณปลอม', text:'วิญญาณพ่อค้าถ้วยโบราณถึงคิว ถ้วยที่เขาขายล้วนมาจากเตาร้าวของโฮมุระ โฮมุระขอพบท่านก่อนเริ่มคดี', button:'ฟังโฮมุระ' },
    before:[
      'โฮมุระ: "ท่านครับ ผมเห็นถ้วยในกล่องของเขาแล้ว ลายเปลวไฟเล็ก ๆ ใต้ก้นถ้วย ผมจำได้ เพราะเป็นลายที่ผมแกะตอนเตาร้าว ของเสียที่ผมตั้งใจทุบทิ้ง แต่ทุบไม่หมด"',
      'โฮมุระ: "ผมใจร้อนครับ ทุบไม่หมดก็ปล่อยให้เด็กเก็บขยะเอาไป"'],
    during:['โฮมุระ: "ผมช่วยได้ครับ ถ้าท่านอยากรู้ว่าถ้วยพวกนี้ใช่ของผมไหม ผมดูลายแล้วเฉลยให้ได้ ไม่ต้องใช้พลังสะกดจิตของท่านเลย แต่ถ้าผมเฉลย ผมต้องยอมรับว่าผมเป็นต้นทางของของปลอมพวกนี้"'],
    after:['โฮมุระ: "ท่านครับ ผมอยากเขียนขอโทษผู้ซื้อถ้วยสักฉบับ แต่ผมเขียนไม่เคยจบ ท่านช่วยเลือกให้ผมที"'],
    choices:[
      { label:'ให้โฮมุระเขียนขอโทษบรรทัดเดียวถึงผู้ซื้อ', lines:[
        'โฮมุระ: "บรรทัดเดียวพอเหรอครับ ... ผมจะลองเขียนว่า \'ถ้วยนั้นเป็นของเสียของผม ขออภัยครับ\' แล้วส่งก่อนจะคิดซ้ำ"'] },
      { label:'ให้โฮมุระเผาถ้วยร้าวที่เหลือในเตาให้หมดต่อหน้าท่าน', lines:[
        'บรรยาย: โฮมุระโยนถ้วยร้าวที่เหลือเข้าเตาทีละใบ ไฟลุกสีส้มอ่อนก่อนกลายเป็นขาว', 'โฮมุระ: "ครั้งนี้ผมไม่ทุบไม่หมดแล้วครับ ... ไม่ใช่ล้อเล่นนะครับ"'] }] },
  { k:'A2', crew:'dam', existing:true, def:null, image:Z2_ART.cupFlame,
    notice:{ title:'จอมโจรแห่งตลาดเก่า', text:'จอมโจรแห่งตลาดเก่ามาถึงคิวพิจารณา ครอบครัวของคุโรเคยรอดหนาวด้วยข้าวที่แก๊งของเขาแบ่งให้ คุโรขอพบท่านก่อนเริ่มคดี', button:'ฟังคุโร' },
    before:[
      'คุโร: "ท่านครับ ผมไม่ได้หลับสนิทมาหลายคืน เพราะลุงที่กำลังจะขึ้นแท่นคนนี้ ผมก็รู้ว่าไม่ควรลำเอียง แต่…"',
      'คุโร: "ตอนผมเด็ก หน้าหนาวปีที่พ่อป่วย ข้าวสารหมดบ้าน มีคนวางถุงข้าวกับฟืนไว้หน้าประตูทุกเช้า ผมนึกว่าเทวดา เพิ่งรู้ว่าเป็นแก๊งโจร ของพวกนั้นมาจากคฤหาสน์ที่เขาปล้นมา"'],
    during:['คุโร: "ชาวบ้านเล่าว่าเขาแบ่งให้คนจนทั้งเมือง ผมอยู่ในกลุ่มที่ได้จริงครับ แต่ผมรู้ว่าไม่ได้ทั้งเมือง มีแค่บ้านของลูกน้องเขา ผมไม่ได้บอกเพราะอยากให้ท่านเบาหรอกครับ ผมบอกเพราะข้อมูลที่ถูกต้อง"'],
    after:['คุโร: "ท่านตัดสินแล้ว ผมขอถามข้อเดียวครับ ผมขอบคุณเขาได้ไหม ทั้งที่ข้าวที่ผมกินมาจากบ้านของคนที่ถูกปล้น"'],
    choices:[
      { label:'ให้คุโรขอบคุณเรื่องฤดูหนาวต่อหน้า โดยไม่พูดถึงเรื่องปล้น', lines:[
        'คุโร: "ขอบคุณที่ให้ข้าวผมกินครับ ... (เงียบ) ผมไม่ได้บอกว่ามันถูกนะครับ ผมแค่ไม่อยากเป็นคนเนรคุณ"',
        'จอมโจร: "เด็กน้อยที่ไม่ยอมหลับ ... ข้าจำเจ้าได้ เจ้าตัวเล็กที่ยืนหลบหลังประตู ข้าแค่วางข้าวแล้วไป"'] },
      { label:'ให้คุโรจุดธูปให้เจ้าของคฤหาสน์ที่ถูกปล้นก่อน แล้วค่อยขอบคุณ', lines:[
        'คุโร: "ผมจุดธูปให้เจ้าของบ้านที่ถูกปล้นก่อนครับ แล้วถึงขอบคุณ ผมอยากให้ทั้งสองอย่างมีที่ของมันเอง"',
        'จอมโจร: "ข้าเกิดมาไม่เคยมีใครแยกสองอย่างนี้ให้ข้าดู ... เจ้าทำถูกแล้ว"'] }] },
  { k:'granarysister', crew:'boon', def:caseDef(CASE_GRANARYSISTER), image:Z2_ART.emptyGranary,
    notice:{ title:'ข้าวต้มที่ศาลเจ้าแม่', text:'วิญญาณเจ้าของยุ้งข้าวหมู่บ้านถึงคิว เธอให้ยืมข้าวทุกคนที่ขอโดยไม่เคยปฏิเสธ และวางข้าวต้มที่ศาลเจ้าแม่กวนอิมทุกปี เมกุมิผู้ดูแลศาลนั้นขอพบท่านก่อนเริ่มคดี', button:'ฟังเมกุมิ' },
    before:[
      'เมกุมิ: "ท่านครับ ผมขอพูดสั้น ๆ คนที่กำลังจะขึ้นแท่นวางข้าวต้มที่ศาลเจ้าแม่กวนอิมท้ายหมู่บ้านทุกปี ผมดูแลศาลนั้นอยู่ เลยได้ยินคำขอของเธอมาหลายปีครับ"',
      'เมกุมิ: "ใคร ๆ ในสามภพเรียกผมว่าใจดีเกินไป ผมไม่เคยบอกใครเลยว่าผมเอาแบบมาจากใคร"',
      'เมกุมิ: "แต่ถึงผมจะได้ยินเสียงเธอมานานแค่ไหน ผมก็ไม่ขอให้ท่านเห็นแก่ผม อยากให้ตัดสินตามความถูกต้องได้เลยครับ ผิดก็ว่าไปตามผิด ถ้ามีความดีความชอบก็ตัดสินไปตามนั้นครับ"'],
    during:[
      'เมกุมิ: "เย็นวันหนึ่งตอนเธอมาวางถ้วย ผมออกไปให้เธอเห็นตัว แล้วบอกว่าปฏิเสธได้ ไม่ใช่ความใจร้าย เธอพยักหน้ารับปากผมเลย แล้วคืนนั้นก็ยังเปิดยุ้งให้คนเดิม ผมไม่ได้บอกเพื่อให้ท่านหนักมือ ผมบอกเพราะมันเป็นความจริง"',
      'เมกุมิ: "เธอไม่ได้อ่อนแอครับ เธอแค่ไม่รู้ว่าความใจดีมีที่สิ้นสุด ผมเองก็เพิ่งเรียนรู้เรื่องนี้ ... ช้ากว่าที่ควรมาก"'],
    after:['เมกุมิ: "ท่านตัดสินแล้ว ผมขอถามข้อเดียวครับ ก่อนเธอไปผมควรพูดอะไรกับเธอ คำสอน หรือคำขอบคุณ"'],
    choices:[
      { label:'ให้เมกุมิบอกเธอว่า "ผมเรียนที่จะปฏิเสธจากเรื่องของคุณ"', lines:[
        'เมกุมิ: "คุณครับ ผมเรียนที่จะปฏิเสธจากเรื่องของคุณ ผมจะยังให้ข้าวต่อ แต่ผมจะถามตัวเองก่อนทุกครั้งว่า ให้เพราะเขาหิว หรือให้เพราะผมไม่กล้าพูดว่าไม่"',
        'เจ้าของยุ้ง: "เจ้าพูดคำว่าไม่ได้แล้วหรือ ... ข้าฝึกมาสี่สิบปียังไม่เคยพูดสำเร็จ เจ้าพูดได้ก็ดีแล้ว"'] },
      { label:'ให้เมกุมิเงียบ แล้วต้มข้าวต้มหนึ่งหม้อส่งเธอไปที่ประตู', lines:[
        'บรรยาย: เมกุมิจุดเตาข้างประตู ต้มข้าวต้มใสหนึ่งหม้อโดยไม่พูดสักคำ แล้วยกถ้วยส่งให้เธอด้วยสองมือ',
        'เจ้าของยุ้ง: "ข้าวต้มใสถ้วยนี้ ... เหมือนถ้วยที่ข้าวางไว้ที่ศาลทุกปีเลย"', 'เมกุมิ: "ครับ ผมจำมาจากถ้วยของคุณ ผมพูดไม่เก่งเท่าข้าวต้มหม้อนี้หรอกครับ"'] }] },
]);
/** TEMPORARY wording (Toby, 14 Nov - Rae has no line for this yet, see Output/Toby/2026-11-14-avegee-z2-fixup.md): said when the old bandit case A2 comes back as Kuro's relative
 *  after the same soul was already judged once. Rae to replace; the game reads only this constant. */
export const Z2_KIN_REPEAT_LINE = 'บรรยาย: วิญญาณดวงนี้เคยขึ้นแท่นของท่านมาแล้วครั้งหนึ่ง วันนี้เขากลับมาที่คิวอีกครั้งเพราะคุโรขอให้ท่านฟังเรื่องของเขาอีกด้าน';
/** Every hand-written case of this package that the court can hold (cases.js ALL_CASES / the Zone 2 pool; `story` keeps them out of the random draw). */
export const Z2_CASES = Object.freeze([APE_CASE, OROCHI_CASE, GUANYIN_FATHER_CASE, SATORI_CASE, ...Z2_KIN.filter(k => k.def).map(k => k.def)]);
export const Z2_KIN_BY_KEY = Object.freeze(Object.fromEntries(Z2_KIN.map(k => [k.k, k])));
/** The old A2 (existing case) with Rae's rewrite: the soul keeps the case key 'A2', only the wording changes (cases-asia.js uses this). */
export const A2_REWRITE = Object.freeze({ ...CASE_A2 });
/** The Akura trial: what Nira reads and what the verdict says (Rae 3.8). The arena shows these instead of the generic Zone 1 lines. */
export const AKURA_TRIAL = Object.freeze({
  name:CASE_AKURA.name, face:CASE_AKURA.face, who:CASE_AKURA.who,
  reading:'ความผิดของอากุระ คือฝ่าด่านและพังประตูไม้กับหอสัญญาณบูรพา ทำให้ผู้เฝ้าด่านบาดเจ็บหลายนาย แม้ไม่มีผู้ใดถึงชีวิต ความดีที่นำมาหักได้ คือไม่ล่ามผู้ที่ล้มลง ไม่แตะหมู่บ้านข้างด่าน และหามผู้บาดเจ็บส่งศาลาหมอทุกคนค่ะ',
  verdict:['ยมบาทน้อย: "ผมสั่งทัณฑ์ระดับปานกลางที่ลานตรากตรำครับ ให้แบกหินซ่อมประตูไม้ที่พังด้วยมือเขาเอง ไม่ใช้ตรวน"', 'อากุระ: "แบกหินซ่อมของที่ข้าพัง ข้ารับ นี่เป็นโทษที่ข้ามองหน้าตัวเองได้"'],
  line:CASE_AKURA.line,
  /** The locked answer (owner 14 Nov): the exercise yard (ลานตรากตรำ, station key `lan`), middle strength (3 of 5). */
  station:'lan', intensity:3,
});

/** The notice that introduces each relative: the window (N7K-x) and, behind its button, what the crew member says before the bench. */
const KIN_NOTICES = Object.fromEntries(Z2_KIN.map(r => [`kin-${r.k}`, { title:r.notice.title, text:r.notice.text, button:r.notice.button, detail:r.before.join('\n'), ...(r.notice.en ? { en:{ ...r.notice.en, detail:(r.beforeEn || r.before).join('\n') } } : {}),
  art:Z2_SOUL_SPRITE[r.k] ? A(`${Z2_SOUL_SPRITE[r.k]}-profile`) : 'img/Asia/spirit-worker-asia-v3.webp' }]));
/** Notice windows (Rae N3-4, N7-1, N7-6, N13-1, N15-1 and the relatives'): game.js queueNotice / ackNotice · ui.js openStoryNotice. */
export const Z2_NOTICES = Object.freeze({ ...BASE_NOTICES, ...OROCHI_NOTICES, ...KIN_NOTICES, ...GUANYIN_NOTICES, ...HARBOR_NOTICES, [RYUJIN.arriveNotice]:RYUJIN_TEXT.arrive, [CERBERUS.arriveNotice]:CERBERUS_TEXT.arrive, [CERBERUS.winNotice]:CERBERUS_TEXT.win });

/** Rae's three-page opening of the zone boss (5.3) as the lines of the arrival scene (data.js ZONES.asia.bossArrive): one line per page, the speaker before the colon. */
export const LIAN_ARRIVE_LINES = Object.freeze(lianArrival.pages.flatMap(p => p.line.split('\n')).filter(Boolean));
export const LIAN_ARRIVE_LINES_EN = Object.freeze(lianArrival.pages.flatMap(p => p.en.line.split('\n')));
