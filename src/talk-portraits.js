// talk-portraits.js — TK1: ทะเบียนรูปครึ่งตัวสำหรับกล่องคุย · ตรรกะล้วน ไม่แตะ DOM / ไม่ยิง request
//
// ไฟล์: img/talk/<key>-<zone>-<mood>.webp (640x960 RGBA) · key = yama · nira · taan · boon · plerng · kan · dam · guard · worker
//       zone = th | asia | west | cyberhell · mood = normal (ทุกตัว) + surprised (ยามา) + worried (นิรา)
// เพิ่มรูปใหม่ = วางไฟล์ในโฟลเดอร์ + เติมชื่อ (ไม่มีนามสกุล) ใน TALK_PORTRAIT_FILES ข้างล่าง · ห้ามประกาศไฟล์ที่ยังไม่มี
// (tests/tk1-talk.test.mjs เทียบรายการนี้กับไฟล์จริงทั้งสองทาง)
export const TALK_ZONES = Object.freeze(['th', 'asia', 'west', 'cyberhell']);
export const TALK_MOODS = Object.freeze(['normal', 'surprised', 'worried']);
export const TALK_PORTRAIT_FOLDER = 'img/talk/';

/** รูปที่มีอยู่จริงในโฟลเดอร์ img/talk/ (ชื่อไฟล์ไม่รวม .webp) */
export const TALK_PORTRAIT_FILES = Object.freeze(new Set([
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
 * ไฟล์ใหม่ต้องมีค่านี้ (tests/tk1-talk.test.mjs บังคับ) · ไม่ระบุ = ไม่กลับ · ค่าตามการดูรูปทุกไฟล์ของ Claudy 20 ธ.ค.
 */
const FACE_RIGHT = ['susanoo-asia', 'merchant-th', 'boatman-th', 'yama-*', 'nira-*', 'kan-asia', 'kan-cyberhell', 'plerng-th', 'plerng-asia', 'plerng-cyberhell',
  'dam-th', 'dam-cyberhell', 'dam-west', 'boon-west', 'worker-th', 'worker-asia', 'worker-cyberhell'];
const FACE_LEFT = ['kan-th', 'taan-*', 'guard-*', 'boon-th', 'boon-asia', 'boon-cyberhell', 'dam-asia', 'kan-west', 'plerng-west', 'worker-west'];
const faceOf = name => {
  // The Thai lamp scene uses the left-facing book and ledger drawings.
  if (name === 'yama-th-normal' || name === 'nira-th-normal') return 'L';
  const [key, zone] = name.split('-');
  const hit = list => list.includes(`${key}-${zone}`) || list.includes(`${key}-*`);
  return hit(FACE_RIGHT) ? 'R' : hit(FACE_LEFT) ? 'L' : undefined;
};
export const TALK_PORTRAIT_FACE = Object.freeze(Object.fromEntries([...TALK_PORTRAIT_FILES].map(n => [n, faceOf(n)])));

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
