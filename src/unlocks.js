import { stationAllowed, isDemo } from './build-target.js';
import { ZONE_EVENTS } from './data.js';
import { getLang, t } from './i18n.js';

/** ตารางปลดล็อก เรียงตามลำดับที่แนะนำให้สร้าง
 *  ev/cases = เงื่อนไขในโซน 1 · lv = ขั้นสำรองสำหรับสถานีลงทัณฑ์ */
export const BUILD_PLAN = Object.freeze([
  { k:'krata',  lv:1 },   // โซน 1 มีให้ตั้งแต่เริ่ม · โซนอื่นสร้างเป็นที่ลงทัณฑ์แห่งแรก
  { k:'tea',    lv:1 },   // ศาลาน้ำชา — ที่นอนพัก (ไม่ต้องซื้อเตียงแยกแล้ว)
  { k:'dab',    lv:2, ev:'prisonBreak' },   // ป่าดาบ — ฆ่า/ทำร้าย + วจีทุจริต
  { k:'sawan',  lv:3, ev:'devaTest' },   // ประตูสวรรค์ — ปิดวงจรคดี ดวงบริสุทธิ์/สำนึกแล้ว
  { k:'ngiw',   lv:4, ev:'frontierBreach' },   // ดงต้นงิ้ว — ผิดกาม
  { k:'lan',    lv:4, ev:'frontierBreach' },   // ลานตรากตรำ — เบียดเบียน
  { k:'lokan',  lv:5, cases:11 },   // โลกันตนรก — อกตัญญู
  { k:'krajok', lv:5 },   // หอส่องกรรม — เติมกระจกวิเศษ
  { k:'canteen',lv:1, ev:'frontierBreach' },   // โรงอาหาร — สั่งข้าวปั้นที่เคาน์เตอร์
]);

const PLAN_BY_KEY = Object.fromEntries(BUILD_PLAN.map(p => [p.k, p]));
export const Z1_BUILD_PLAN = Object.freeze(BUILD_PLAN.filter(p => p.ev || p.cases));

/** FB3-T5: the Mirror Tower opens with Sita's lamp, including in saves that already hold it. */
export const EVENT_UNLOCKS = Object.freeze({ krajok:g => !!g.magic?.lamp?.owned });

export const lockedByEvent = k => !!(EVENT_UNLOCKS[k] || PLAN_BY_KEY[k]?.ev);
export const buildUnlockLv = k => PLAN_BY_KEY[k]?.lv ?? 1;

/** ล็อกเฉพาะการสั่งสร้าง อาคารที่มีอยู่แล้วใช้ได้เสมอ */
export function buildLocked(g, k) {
  if (!stationAllowed(k)) return true;
  if (g.stations.some(s => s.def.k === k)) return false;
  if(k==='canteen'&&!(g.zoneEvents?.th?.frontierBreach==='cleared'||g.bossCleared?.th))return true;
  if (EVENT_UNLOCKS[k]) return !EVENT_UNLOCKS[k](g);
  const plan = PLAN_BY_KEY[k];
  if ((g.level || 1) >= buildUnlockLv(k)) return false;
  if (plan?.ev || plan?.cases) {
    const events = g.zoneEvents?.th;
    if (g.bossCleared?.th || events?.thBorderBoss === 'cleared') return false;
    if (plan.ev) return events?.[plan.ev] !== 'cleared';
    return (g.zoneCases?.th || 0) < plan.cases;
  }
  return true;
}

/** ชื่อสองภาษาของเหตุการณ์ที่ต้องผ่านก่อนสร้างสถานี */
export function waitingBuildEvent(g, k) {
  const key = PLAN_BY_KEY[k]?.ev;
  return key && buildLocked(g, k) ? ZONE_EVENTS.th.find(e => e.k === key) : undefined;
}

export function buildLockLabel(g, k) {
  const event = waitingBuildEvent(g, k);
  if (event) return t('unlock.afterEvent', { ev:event.title[getLang()] });
  const cases = PLAN_BY_KEY[k]?.cases;
  if (cases) return t('unlock.afterCases', { n:cases, done:g.zoneCases?.th || 0 });
  if (EVENT_UNLOCKS[k]) return t('unlock.towerEvent');
  return t('unlock.lockedAt', { n:buildUnlockLv(k) });
}

/** แนะนำตามลำดับตาราง ข้ามสถานีที่รอเนื้อเรื่องหรือจำนวนคดี */
export function recommendedBuild(g) {
  for (const p of BUILD_PLAN) {
    if (g.stations.some(s => s.def.k === p.k)) continue;
    if (!buildLocked(g, p.k)) return p.k;
    if (!lockedByEvent(p.k) && !p.cases) return null;
  }
  return null;
}

// ---------- ลำดับแนะนำจ้าง ----------
// ผูกกับลำดับอาคารด้านบน — ดูเหตุผลเต็มในรายงาน Output/Toby/2026-10-22-avegee-p1-early-game.md
//   1 ดำ        ช่างคนที่สอง: ทัณฑ์ต้องคุมกระทะจนจบ ไม่ว่างสร้าง → สร้างศาลา/ป่าดาบต้องมีดำ (ถูกสุด 120)
//   2 คนงาน     อสูรผู้ช่วย: เร่งผู้คุม 20% + นำวิญญาณจากท่าเรือไปส่ง · เปิดโบนัสของดำ
//   3 เพลิง     ป่าดาบ (Lv.2) เปิดคดีฆ่า/ทำร้าย วิญญาณดื้อ/ต่อต้านเยอะ — เพลิงคุมความดื้อโดยตรง
//   4 ยักษ์     เปรตเริ่มบุกทุก 5 คดี — ยักษ์ปราบเอง/ช่วยรบอัตโนมัติ แต่แพง 420 + ค่าแรงสูงสุด จึงมาหลังสามอย่างแรก
//   5 บุญ       ประตูสวรรค์ (Lv.3) — ผู้คุมสายสำนึก ลดกรรมยมบาท
//   6 กานต์     เปิดข้อเท็จจริงที่ซ่อน — มีประโยชน์เต็มที่เมื่อมีหลายสถานี และยืนประจำหอส่องกรรม (Lv.5)
export const HIRE_PLAN = Object.freeze([
  { id:'dam',    kind:'crew',   k:'dam' },
  { id:'worker', kind:'worker' },
  { id:'plerng', kind:'crew',   k:'plerng' },
  { id:'guard',  kind:'guard' },
  { id:'boon',   kind:'crew',   k:'boon' },
  { id:'kan',    kind:'crew',   k:'kan' },
]);

/** เลขลำดับ (1-based) ของผู้ถูกจ้าง — 0 = ไม่อยู่ในลำดับ (ทัณฑ์/นิรา มีให้ตั้งแต่เริ่ม) */
export const hireRank = id => HIRE_PLAN.findIndex(p => p.id === id) + 1;

/** จ้างแล้วหรือยัง — คนงานนับว่าจ้างแล้วเมื่อมีอย่างน้อย 1 คนในโซนนี้ */
export function hireDone(g, plan) {
  if (plan.kind === 'crew') return g.crew.some(c => c.k === plan.k);
  // Z1-EVENTS: in Zone 1 the Guard joins through the frontier event - before it he is not a hire to recommend
  if (plan.kind === 'guard') return !!g.guard || (g.zone === 'th' && g.zoneEvents?.th?.frontierBreach !== 'cleared' && !g.bossCleared?.th);
  return (g.workerState?.workers || []).some(w => w.homeZone === g.zone);
}

/** ตัวถัดไปที่แนะนำให้จ้าง (id) หรือ null เมื่อจ้างครบลำดับแล้ว */
export function recommendedHire(g) {
  if (isDemo) return null;
  return HIRE_PLAN.find(p => !hireDone(g, p) && (p.id!=='worker'||g.zoneEvents?.th?.frontierBreach==='cleared'||g.bossCleared?.th))?.id ?? null;
}
