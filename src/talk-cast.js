// FB8-T2 (EV3 / EV4 / EV6, owner 23 Dec: "every event where characters talk is the big talk scene") - who is who.
// One table: the name a script writes before the colon -> the picture that character already has. Pure data + logic, no DOM.
// Nothing here draws or edits art. A speaker with no picture in the game (NO_ART) keeps the name plate and shows nobody.
import { talkPortrait, soulTalkPortrait } from './talk-portraits.js';
import { speakerName } from './talk-box.js';

const Z1 = 'img/z1-events/', Z2 = 'img/z2-events/', Z3 = 'img/z3-events/', Z4 = 'img/z4-events/';

/** Standing figures (not half portraits): file -> the way the face looks in the drawing. */
export const FIGURE_FACE = Object.freeze({
  'img/zone-boss-guide-v2.webp':'R', 'img/hero-boss.webp':'L', 'img/Asia/hero-boss-asia.webp':'L', 'img/West/hero-boss-west.webp':'L', 'img/CyberHell/hero-boss-cyberhell.webp':'L',
  'img/boss-frontier-th.webp':'L', 'img/Asia/boss-frontier-asia.webp':'L', 'img/West/boss-frontier-west.webp':'L', 'img/CyberHell/boss-frontier-cyberhell.webp':'R',
  'img/boss-tester-th.webp':'L', 'img/Asia/boss-tester-asia.webp':'L', 'img/West/boss-tester-west.webp':'L', 'img/CyberHell/boss-tester-cyberhell.webp':'L',
  'img/Asia/Boss Zone2-asia.webp':'L', 'img/West/Boss Zone3-west.webp':'L', 'img/CyberHell/Boss Zone4-cyberhell.webp':'L',
  [Z1+'boss-hanuman-th.webp']:'R', [Z1+'boss-khunphaen-th.webp']:'R', [Z1+'soul-wanthong-th.webp']:'L',
  [Z2+'boss-wukong-asia.webp']:'R', [Z2+'boss-ryujin-asia.webp']:'R', [Z2+'char-musashi-asia.webp']:'R', [Z2+'boss-orochi-asia.webp']:'L', [Z2+'boss-guanyu-asia.webp']:'R',
  [Z3+'boss-loki-west.webp']:'R', [Z3+'boss-jormungandr-west.webp']:'R', [Z3+'boss-cerberus-gate-west.webp']:'L', [Z3+'char-home67.webp']:'R',
  [Z4+'boss-phantom404-cyberhell.webp']:'L', [Z4+'char-lupin.webp']:'R', [Z4+'char-worker-lupin.webp']:'R', [Z4+'col-s9.webp']:'R', [Z4+'col-s10.webp']:'R',
  'img/summon/kuman-thong.webp':'R', 'img/soul-deva-v2.webp':'L',
  'img/mob-q-debtor.webp':'L', 'img/mob-q-collector.webp':'L', 'img/mob-q-gauze.webp':'L', 'img/mob-q-tale.webp':'L',
});

/** FB11-C5: souls repainted with a very large SD head are drawn a little smaller here, so their face is the size of the one they talk to. */
const FIGURE_SIZE = Object.freeze({ [Z2+'soul-satori-father-long.webp']:.74, [Z2+'soul-cupdealer-asia.webp']:.82 });
/** A whole standing figure for the talk scene. Soul drawings keep their own facing table (talk-portraits.js). */
export function figurePortrait(url) {
  if (!url) return null;
  if (FIGURE_FACE[url]) return { kind:'half', whole:'high', url, face:FIGURE_FACE[url] };
  return { ...soulTalkPortrait(url), whole:'high', ...(FIGURE_SIZE[url] ? { size:FIGURE_SIZE[url] } : null) };
}

/** A profile picture path (notices, stories) -> the standing drawing it was cut from. */
export const standingOf = url => url ? String(url).replace(/-profile(-f)?\.webp.*$/, '.webp') : '';

// ---------------------------------------------------------------- names
const table = new Map();
const add = (names, actor) => { for (const name of names) table.set(name, Object.freeze(actor)); };

add(['ยามา', 'ยมบาทน้อย', 'Yama', 'yama', 'Little Yama'], { id:'yama' });
add(['นิรา', 'Nira'], { id:'nira', crew:'nira' });
for (const [key, names] of Object.entries({
  taan:{ th:['ทัณฑ์', 'Taan'], asia:['โกคุ', 'Goku'], west:['โพเอน่า', 'Poena'], cyberhell:['ซิสอ็อป', 'Sysop'] },
  plerng:{ th:['เพลิง', 'Plerng', 'Pleng'], asia:['โฮมุระ', 'Homura'], west:['อ็อกเนียน', 'Ognien'], cyberhell:['เทอร์โบ', 'Turbo'] },
  kan:{ th:['กานต์', 'Kan'], asia:['ซาโตริ', 'Satori'], west:['ซิบิล', 'Sibyl'], cyberhell:['ไซเฟอร์', 'Cipher'] },
  boon:{ th:['บุญ', 'Boon'], asia:['เมกุมิ', 'Megumi'], west:['เกรซ', 'Grace'], cyberhell:['บัฟเฟอร์', 'Buffer'] },
  dam:{ th:['ดำ', 'Dam'], asia:['คุโร', 'Kuro'], west:['นัวร์', 'Noir'], cyberhell:['ดาร์กเน็ต', 'Darknet'] },
})) for (const [zone, names2] of Object.entries(names)) add(names2, { id:`${key}-${zone}`, crew:key, zone });

add(['กุมภัณฑ์', 'Kumphan', 'ยักษ์เขียว', 'ยักษ์'], { id:'guard-th', crew:'guard', zone:'th' });
add(['กวนอู', 'Guan Yu'], { id:'guard-asia', crew:'guard', zone:'asia' });
add(['แวน เฮลซิง', 'Van Helsing'], { id:'guard-west', crew:'guard', zone:'west' });
add(['WATSON-03'], { id:'guard-cyberhell', crew:'guard', zone:'cyberhell' });
add(['ยักษ์ทวารบาล', 'Gate Guard'], { id:'guard', crew:'guard' });
add(['ซูซาโนโอะ', 'Susanoo'], { id:'susanoo', crew:'susanoo', zone:'asia' });
add(['ลุงแจว', 'Lung Chaew'], { id:'boatman', crew:'boatman', zone:'th' });
add(['พ่อค้าควันทอง', 'Smoke-Gold Merchant', 'พ่อค้า', 'พ่อค้านรก', 'Hell Merchant', 'Merchant'], { id:'merchant', crew:'merchant', zone:'th' });

// Story speakers keep their home costume even in a different zone.
for (const [names, id, zone, portrait = id] of [
  [['ทัณฑบดี', 'Thanthabodi'], 'thanthabodi', 'th'],
  [['ทัณฑสูร', 'Tanthasura'], 'tanthasura', 'th'],
  [['ยมทัต', 'Yomathat'], 'yomathat', 'th'],
  [['หนุมาน', 'Hanuman'], 'hanuman', 'th'],
  [['จ้าวเหวิน', 'Zhao Wen'], 'ruler-asia', 'asia', 'zhaowen'],
  [['เหลียนกัง', 'เหลียงกัง', 'Lian Gang', 'Liang Gang'], 'liangang', 'asia'],
  [['อากุระ', 'Akura'], 'akura', 'asia'],
  [['คุโรฮะ', 'Kuroha'], 'kuroha', 'asia'],
  [['หงอคง', 'Wukong'], 'wukong', 'asia'],
  [['เจ้าแม่กวนอิม', 'Guanyin'], 'guanyin', 'asia'],
  [['พญายมบาท', 'พญายม', 'Lord Yama', 'Yamabat'], 'ruler-th', 'th', 'yamaraja'],
  [['ริวจิน', 'Ryujin'], 'ryujin', 'asia'],
  [['มูซาชิ', 'Musashi'], 'musashi', 'asia'],
  [['HOME-67'], 'home67', 'west'],
  [['ฮาลวาร์', 'Halvar'], 'ruler-west', 'west', 'halvar'],
  [['วาลดริก', 'Valdric'], 'valdric', 'west'],
  [['เอียร์ลิน', 'Eirlin', 'วาลคีรี', 'Valkyrie'], 'eirlin', 'west'],
  [['เซเวอริน', 'Severin'], 'severin', 'west'],
  [['โลกิ', 'Loki'], 'loki', 'west'],
  [['เน็กซาร', 'Nexar'], 'ruler-cyberhell', 'cyberhell', 'nexar'],
  [['โทรจัน-9', 'Trojan-9'], 'trojan', 'cyberhell', 'trojan9'],
  [['ลูเมน-01', 'Lumen-01', 'ลูเมน', 'Lumen', 'ลูเมน-02', 'Lumen-02'], 'lumen', 'cyberhell'],
  [['อาร์คอน-ศูนย์', 'Archon-Zero'], 'archon', 'cyberhell'],
  [['แพตช์', 'Patch', 'ลูแปง', 'Lupin'], 'lupin', 'cyberhell'],
  [['ธอร์', 'Thor'], 'thor', 'cyberhell'],
  [['ลูซิเฟอร์', 'Lucifer'], 'lucifer', 'cyberhell'],
  [['ยอร์มุนกันดร์', 'Jörmungandr', 'Jormungandr'], 'jormungandr', 'west'],
  [['ขุนแผน', 'Khun Phaen'], 'khunphaen', 'th'],
  [['อรุณเดช', 'Arunadet'], 'arunadet', 'th'],
  [['ยามาตะโนะโอโรจิ', 'Yamata no Orochi'], 'orochi', 'asia'],
  [['กุมารทอง', 'Kuman Thong'], 'kumanthong', 'th'],
  [['PHANTOM-404', 'AI Scammer Robot'], 'phantom404', 'cyberhell'],   // shown as a black shadow until the unmasking (talk-box.css .phantom-veiled)
]) add(names, { id, zone, portrait });

for (const [names, url, id] of [
  [['นางสีดา', 'Sita'], Z1+'soul-sita-th.webp', 'sita'],
  [['นางวันทอง', 'Wanthong'], Z1+'soul-wanthong-th.webp', 'wanthong'],
  [['ผู้เฝ้าท่า', 'The Ferryman'], Z2+'soul-orochi-man-asia.webp', 'ferryman'],
  [['บิดา', 'Satori’s Father'], Z2+'soul-satori-father-long.webp', 'satori-father'],
  [['พระบิดา', 'The Father'], Z2+'soul-guanyin-father-asia.webp', 'guanyin-father'],
  [['ลิงเฒ่า', 'Old Ape'], Z2+'soul-ape-elder-asia.webp', 'ape-elder'],
  [['ขอทาน', 'Beggar'], 'img/soul-deva-v2.webp', 'beggar'],   // the temple beggar of case 6: the soul's own drawing
  [['เงาเจ้าหนี้'], 'img/mob-q-debtor.webp', 'shadow-debtor'],
  [['เงาแค้น'], 'img/mob-q-collector.webp', 'shadow-grudge'],
  [['เงาผ้าก๊อซ'], 'img/mob-q-gauze.webp', 'shadow-gauze'],
  [['เงาเซ่น', 'Ash-smoke'], 'img/mob-q-tale.webp', 'shadow-ash'],
]) add(names, { id, url });

/** Names a script uses for the soul in front of the judge (or the relative the scene is about): the picture is that soul's own. */
add(['ชายชรา', 'หญิงเฒ่า', 'หัวหน้าตระกูล', 'พี่สาว', 'น้องชาย', 'ลูกสาว', 'ทหารเก่า', 'จอมโจร', 'ยามที่ถูกสะกด', 'แม่ครัว', 'ผู้พิพากษา', 'ผู้ดูแลระบบ', 'เจ้าของยุ้ง', 'Granary keeper',
  'Head of house', 'Brother', 'Daughter', 'Old comrade', 'Sentry', 'Cook', 'Judge', 'Administrator'], { id:'soul', soul:true });
/** The worker: the man in front of Yama when the scene is about one, else the worker portrait of the zone. */
add(['คนงาน', 'Worker'], { id:'worker', soul:true, crew:'worker' });
/** Characters the game has no standing picture of. Name plate only until one is drawn (asset list in the FB8-T2 report). */
export const NO_ART = Object.freeze([]);
for (const name of NO_ART) add([name], { id:`noart:${name}`, none:true });

const LETTER = /^(?:จดหมาย|Letter)\s*\((.+)\)$/;
/** The actor behind a name as a script writes it (stage directions ignored; "จดหมาย (โกคุ)" is โกคุ's letter). null = not a known speaker. */
export function actorOf(name) {
  const clean = speakerName(name);
  const letter = clean.match(LETTER);
  return table.get(letter ? letter[1].trim() : clean) || null;
}
export const CAST_NAMES = Object.freeze([...table.keys()]);

/**
 * The picture of an actor in a scene.
 * ctx = { zone, heroZone, talkMoods (by actor id), soul (url of the soul the scene is about), profile(key, zone) }
 */
export function actorPortrait(actor, ctx = {}) {
  if (!actor || actor.none) return null;
  const zone = ctx.zone || 'th';
  if (actor.id === 'yama') return talkPortrait('yama', ctx.heroZone || zone, 'normal', { profile:ctx.profile });
  if (actor.soul && ctx.soul) return figurePortrait(ctx.soul);
  if (actor.url) return figurePortrait(actor.url);
  if (actor.portrait) return talkPortrait(actor.portrait, actor.zone, ctx.talkMoods?.[actor.id]);
  if (actor.crew) return talkPortrait(actor.crew, actor.zone || zone, 'normal', { profile:ctx.profile });
  return null;
}
