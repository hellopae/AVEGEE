// talk-portraits.js — TK1: ทะเบียนรูปครึ่งตัวสำหรับกล่องคุย · ตรรกะล้วน ไม่แตะ DOM / ไม่ยิง request
//
// ไฟล์: img/talk/<key>-<zone>-<mood>.webp (640x960 RGBA) · key = yama · nira · taan · boon · plerng · kan · dam · guard · worker
//       zone = th | asia | west | cyberhell · mood = normal (ทุกตัว) + surprised (ยามา) + worried (นิรา) + hurt (ทัณฑบดี)
// เพิ่มรูปใหม่ = วางไฟล์ในโฟลเดอร์ + เติมชื่อ (ไม่มีนามสกุล) ใน TALK_PORTRAIT_FILES ข้างล่าง · ห้ามประกาศไฟล์ที่ยังไม่มี
// (tests/tk1-talk.test.mjs เทียบรายการนี้กับไฟล์จริงทั้งสองทาง)
export const TALK_ZONES = Object.freeze(['th', 'asia', 'west', 'cyberhell']);
export const TALK_MOODS = Object.freeze(['normal', 'surprised', 'worried', 'hurt']);
export const TALK_PORTRAIT_FOLDER = 'img/talk/';

/** รูปที่มีอยู่จริงในโฟลเดอร์ img/talk/ (ชื่อไฟล์ไม่รวม .webp) */
export const TALK_PORTRAIT_FILES = Object.freeze(new Set([
  // FB9 PT3: PHANTOM-404 stays off the roster until the reveal rule is ready.
  'nexar-cyberhell-normal', 'trojan9-cyberhell-normal', 'lumen-cyberhell-normal', 'archon-cyberhell-normal',
  'lupin-cyberhell-normal', 'thor-cyberhell-normal', 'lucifer-cyberhell-normal', 'jormungandr-west-normal',
  'khunphaen-th-normal', 'arunadet-th-normal', 'orochi-asia-normal', 'kumanthong-th-normal',
  // FB9-T4: PHANTOM-404 - a black shadow on screen until he is unmasked (talk-box.css)
  'phantom404-cyberhell-normal',
  // FB8 PT2: story portraits
  'guanyin-asia-normal', 'yamaraja-th-normal', 'ryujin-asia-normal', 'musashi-asia-normal', 'home67-west-normal',
  'halvar-west-normal', 'valdric-west-normal', 'eirlin-west-normal', 'severin-west-normal', 'loki-west-normal',
  // FB8 PT1: story portraits
  'thanthabodi-th-normal', 'thanthabodi-th-hurt', 'tanthasura-th-normal', 'yomathat-th-normal', 'hanuman-th-normal',
  'zhaowen-asia-normal', 'liangang-asia-normal', 'akura-asia-normal', 'kuroha-asia-normal', 'wukong-asia-normal',
  // PT2 (19 ธ.ค.): ยามา/นิรา + ทีมโซน 1 + ยักษ์ทวารบาล ชุดโซน th
  'merchant-th-normal', 'boatman-th-normal',
  'susanoo-asia-normal', 'yama-th-normal', 'yama-th-surprised',
  'nira-th-normal', 'nira-th-worried',
  'taan-th-normal', 'boon-th-normal', 'plerng-th-normal', 'kan-th-normal', 'dam-th-normal', 'guard-th-normal',
  // PT3-5 (19 ธ.ค.): ครบทุกตัว × โซน asia / west / cyberhell + คนงาน (key 'worker' ทุกโซน) — ยามา มี surprised · นิรา มี worried
  ...['asia', 'west', 'cyberhell'].flatMap(z => [
    `yama-${z}-normal`, `yama-${z}-surprised`, `nira-${z}-normal`, `nira-${z}-worried`,
    ...['taan', 'boon', 'plerng', 'kan', 'dam', 'guard'].map(k => `${k}-${z}-normal`),
  ]),
  ...TALK_ZONES.map(z => `worker-${z}-normal`),
]));

/**
 * TK3b: ทิศที่หน้าหันในรูปต้นฉบับ (มุมมองผู้ชม) ต่อไฟล์ — 'R' = หันขวา · 'L' = หันซ้าย
 * ยามาอยู่ซ้ายจอต้องหันขวา · คู่สนทนาอยู่ขวาจอต้องหันซ้าย (เข้าหากลางจอ) → ถ้าทิศไม่ตรงฝั่ง talk-box.js กลับด้านด้วย scaleX(-1)
 * FB6 ตรวจทั้งสองสีหน้าของยามาไทยแล้ว หันซ้ายทั้งคู่ ต่างจากชุดอื่น
 */
const FACE_RIGHT = new Set([
  'trojan9-cyberhell-normal', 'thor-cyberhell-normal', 'lucifer-cyberhell-normal',
  'jormungandr-west-normal', 'khunphaen-th-normal', 'kumanthong-th-normal',
  'ryujin-asia-normal', 'musashi-asia-normal', 'home67-west-normal', 'severin-west-normal', 'loki-west-normal',
  'yomathat-th-normal', 'hanuman-th-normal', 'kuroha-asia-normal', 'wukong-asia-normal',
  'boatman-th-normal', 'merchant-th-normal', 'susanoo-asia-normal',
  'yama-asia-normal', 'yama-asia-surprised', 'yama-west-normal', 'yama-west-surprised',
  'yama-cyberhell-normal', 'yama-cyberhell-surprised',
]);
export const TALK_PORTRAIT_FACE = Object.freeze(Object.fromEntries(
  [...TALK_PORTRAIT_FILES].map(name => [name, FACE_RIGHT.has(name) ? 'R' : 'L'])
));

// The same case key can point to different drawings per zone. Match the resolved trial file.
const SOUL_FACE_RIGHT = new Set([
  'spirit7-v2', 'spirit-worker-th-v3', 'spirit-officer-th-v3',
  'spirit-cleric-th-v2', 'spirit-woman-th-v2', 'spirit-clerk-th-v3',
  'spirit-boy-th-v2', 'spirit-business-th-v2', 'spirit-elder-woman-th-v2',
  'spirit-worker-asia-v3', 'spirit-officer-asia-v3', 'spirit-cleric-asia-v3',
  'spirit-woman-asia-v2', 'spirit-clerk-asia-v3', 'spirit-boy-asia-v2',
  'spirit-business-asia-v2', 'spirit-elder-woman-asia-v2', 'spirit-worker-west-v3',
  'spirit-officer-west-v3', 'spirit-cleric-west-v3', 'spirit-woman-west-v2',
  'spirit-clerk-west-v3', 'spirit-boy-west-v2', 'spirit-girl-west-v2',
  'spirit-business-west-v2', 'spirit-elder-woman-west-v2', 'spirit-worker-cyberhell-v3',
  'spirit-officer-cyberhell-v3', 'spirit-boy-cyberhell-v2', 'spirit-girl-cyberhell-v2',
  'spirit-business-cyberhell-v2', 'spirit-elder-woman-cyberhell-v2', 'soul-sita-th',
  'soul-bandit-chief-asia', 'soul-cupdealer-asia', 'soul-deserter-asia',
  'soul-guanyin-father-asia', 'soul-orochi-man-asia', 'soul-granary-sister-asia', 'soul-carer-daughter-west',
  'soul-false-judge-west', 'soul-gate-sentry-west', 'soul-loki-priest-west',
  'soul-prophecy-client-west', 'soul-redhood-west', 'soul-soup-cook-west',
  'soul-witch-bread-west', 'soul-younger-brother-west', 'soul-aiscam-cyber',
]);
export function soulTalkPortrait(url) {
  const name = url.split('/').pop().split('.')[0];
  return { kind:'half', url, face:SOUL_FACE_RIGHT.has(name) ? 'R' : 'L' };
}

export const talkPortraitFile = (key, zone, mood) => `${key}-${zone}-${mood}`;
export const talkPortraitPath = name => `${TALK_PORTRAIT_FOLDER}${name}.webp`;

/** ลำดับค้นหา: (โซน,mood) → (โซน,normal) → (th,mood) → (th,normal) — ตัดตัวซ้ำออก */
export function talkPortraitChain(key, zone = 'th', mood = 'normal') {
  const zones = [...new Set([TALK_ZONES.includes(zone) ? zone : 'th', 'th'])];
  const moods = [...new Set([mood, 'normal'])];
  return zones.flatMap(z => moods.map(m => talkPortraitFile(key, z, m)));
}

/**
 * รูปที่ใช้กับตัวละครนี้ ตามลำดับสำรองของใบงาน TK1:
 *   รูปครึ่งตัวที่มีจริง → รูปโปรไฟล์เดิม (profile(key, zone) คืน URL หรือ null — ui.js ส่ง artUrl มา) → null (ไม่แสดงรูป)
 * @returns {{kind:'half'|'profile', url:string, name?:string, face?:'L'|'R'}|null}
 */
export function talkPortrait(key, zone = 'th', mood = 'normal', { files = TALK_PORTRAIT_FILES, profile = null } = {}) {
  if (!key) return null;
  for (const name of talkPortraitChain(key, zone, mood))
    if (files.has(name)) return { kind: 'half', url: talkPortraitPath(name), name, face: TALK_PORTRAIT_FACE[name] };
  const url = typeof profile === 'function' ? profile(key, zone) : null;
  return url ? { kind: 'profile', url } : null;
}

/** คีย์รูปของเป้าหมายคุย: crew → รหัสยมทูต · guard → 'guard' · worker → 'worker' (รูปคนงานร่วมกันทุกคน แยกตามโซน) · soul / อื่นๆ → null */
export function talkPortraitKey(target) {
  if (!target) return null;
  if (target.kind === 'crew') return target.key || null;
  if (target.kind === 'guard') return 'guard';
  if (['nira', 'merchant', 'boatman'].includes(target.kind)) return target.kind;
  if (target.kind === 'worker') return 'worker';
  return null;
}
