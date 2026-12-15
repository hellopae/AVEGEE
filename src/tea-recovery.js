// Shared rules for all four tea pavilions and all four wearable outfits.
export const TEA_SLEEP_MS = 5000;
export const TEA_BLACKOUT_MS = 0;
export const TEA_WAKE_MS = 600;
export const TEA_REST_TOTAL_MS = TEA_SLEEP_MS + TEA_BLACKOUT_MS + TEA_WAKE_MS;
// T5'/0 (owner 19 Nov): after a LOST fight Yama wakes on the tea-house bed like this - lies a moment (RECOVERY_LIE_MS), Nira runs in (RECOVERY_NIRA_RUN_MS) and
// says one line (RECOVERY_NIRA_SAY_MS), then Yama stands (TEA_WAKE_MS). The departure animation runs independently afterwards. The ordinary nap on the bed keeps TEA_SLEEP_MS.
export const RECOVERY_LIE_MS = 1800;
export const RECOVERY_NIRA_RUN_MS = 1300;
export const RECOVERY_NIRA_SAY_MS = 2000;
export const RECOVERY_SLEEP_MS = RECOVERY_LIE_MS + RECOVERY_NIRA_RUN_MS + RECOVERY_NIRA_SAY_MS;   // "sleep" span of the defeat wake-up = Yama still lying
export const RECOVERY_TOTAL_MS = RECOVERY_SLEEP_MS + TEA_WAKE_MS;
export const teaSleepPhase = (elapsed, sleepMs = TEA_SLEEP_MS) => elapsed < sleepMs ? 'sleep'
  : elapsed < sleepMs + TEA_WAKE_MS ? 'wake' : 'done';
export const teaRecoveredHp = (start, max, elapsed, sleepMs = TEA_SLEEP_MS) => Math.min(max, Math.round(start + (max-start) * Math.min(1, Math.max(0,elapsed) / sleepMs)));
/** The defeat wake-up in five beats: 'lie' (Yama alone) -> 'run' (Nira runs in) -> 'say' (Nira's line) -> 'wake' (everyone stands up) -> 'done'. */
export const recoveryPhase = elapsed => elapsed < RECOVERY_LIE_MS ? 'lie'
  : elapsed < RECOVERY_LIE_MS + RECOVERY_NIRA_RUN_MS ? 'run'
  : elapsed < RECOVERY_SLEEP_MS ? 'say'
  : elapsed < RECOVERY_TOTAL_MS ? 'wake' : 'done';
/** Where Nira stands beside the bed while she wakes Yama (fractions of the room picture), and the door she runs in from. */
export const NIRA_DOOR = [0.50, 0.86];
export const niraBedside = room => [room.wake[0] - 0.05, room.wake[1] + 0.09];
/** Nira's pose at `elapsed` ms after the lie phase ended: running in a straight line from the door to the bedside, then standing facing the bed. `distance` feeds the walk-cycle. */
export function niraRunPose(elapsed, room) {
  const to = niraBedside(room), f = Math.min(1, Math.max(0, elapsed) / RECOVERY_NIRA_RUN_MS);
  const point = [NIRA_DOOR[0] + (to[0] - NIRA_DOOR[0]) * f, NIRA_DOOR[1] + (to[1] - NIRA_DOOR[1]) * f];
  return { point, face: room.bed[0] < point[0] ? -1 : 1, running: f < 1,
    distance: Math.hypot(point[0] - NIRA_DOOR[0], point[1] - NIRA_DOOR[1]) };
}
// Presentation only. The original HP and morale clocks finish before this walk.
const RISE_MS = 520, WALK_MS = 1900, STAGGER_MS = 720;
export function teaDeparturePose(from, elapsed, index, nira = false) {
  const t = elapsed - index * STAGGER_MS;
  const rise = nira ? 1 : Math.max(0, Math.min(1, t / RISE_MS));
  const walk = Math.max(0, Math.min(1, (t - RISE_MS) / WALK_MS));
  const phase = walk >= 1 ? 'gone' : t >= RISE_MS ? 'walking' : nira ? 'standing' : t > 0 ? 'rising' : 'seated';
  // Reach the centre of the threshold, then walk straight through it.
  const x = from[0] + (NIRA_DOOR[0] - from[0]) * Math.min(1, walk / .76);
  const y = from[1] + (1.08 - from[1]) * walk;
  return { phase, point:[x,y], rise:rise*rise*(3-2*rise), face:from[0] < NIRA_DOOR[0] ? 1 : -1,
    distance:Math.hypot(x-from[0],y-from[1]), alpha:Math.min(1, (1-walk)*5) };
}

/** Nira's one line (owner 19 Nov); wording by Rae, EN corrected by Reese (T9) */
export const NIRA_WAKE_LINE = Object.freeze({
  th: 'นิรา: ท่านคะ ตื่นได้แล้วค่ะ ดิฉันอยู่ตรงนี้ ทุกคนลุกได้แล้วนะคะ',
  en: 'Nira: Sir, it is time to wake. I am right here. Everyone, you may rise now.',
});
export const DEFEAT_SCENE_MS = 1600;
export const yamaDownImage = outfit => `img/hero-yama-${outfit || 'th'}-unconscious.webp`;
export const teaBackground = (zone = 'th') => !zone || zone === 'th'
  ? 'img/tea-th-recovery-v2.webp'
  : `img/tea-${zone}-recovery.webp`;
export function teaRoom(zone = 'th') {
  // H2 (10 ต.ค. 2569) คุณเป้: "yama นั่งไม่ตรงเบาะ" / "นอนจะตกเตียง ขยับเข้าไปหน่อย"
  // seats = ก้นของยมบาทวางบนเบาะรองนั่งหน้าโต๊ะชา (ฝั่งซ้ายล่างของโต๊ะ) · beds = กึ่งกลางฟูก ไม่ใช่ขอบหน้าเตียง
  // วัดจากตารางพิกัดบนภาพ img/tea-<zone>-recovery.png จริง (สัดส่วน 0-1 ของภาพ) แล้วเทียบภาพจริงในเบราว์เซอร์ทั้ง 4 โซน
  const seats={th:[0.228,0.50],asia:[0.274,0.51],west:[0.236,0.495],cyberhell:[0.353,0.535]};
  const beds={th:[0.736,0.418],asia:[0.664,0.37],west:[0.678,0.343],cyberhell:[0.678,0.334]};
  // I1-A (คุณเป้ 10 ต.ค. 2569): "ตื่นแล้วไปยืนบนขอบเตียง" — wakes = พื้นไม้หน้าเตียงที่เท้าพ้นขอบหน้าเตียงแล้ว (อ่านจากภาพ tea-<zone>-recovery.png
  // ขอบหน้าเตียงต่ำสุดราว th .50 · asia .49 · west .53 · cyberhell .50 → จุดตื่นอยู่ต่ำกว่าอีก ~.04-.06) ทุกจุดอยู่ในพื้นที่เดินได้ของห้อง
  const wakes={th:[0.736,0.56],asia:[0.664,0.54],west:[0.678,0.575],cyberhell:[0.678,0.56]};
  return { crop:null, mirror:false, bright:1, light:null, noCup:true,
    souls:[], crew:null, me:[0.50,0.86], act:seats[zone] || seats.th, bed:beds[zone] || beds.th, wake:wakes[zone] || wakes.th,
    item:[0.40,0.59], actions:[[0.30,0.27],[0.69,0.23]],
    // SL1: owner markup registered to the room image, with the walk edge at the rail and bed bases.
    walk:zone === 'th' ? [{poly:[
      [.0550,.5147],[.1498,.4550],[.2681,.3880],[.3059,.3686],[.3386,.3507],
      [.3428,.3641],[.3637,.3686],[.4124,.3194],[.4091,.3745],[.4342,.3865],
      [.4552,.3716],[.4527,.3402],[.4837,.3179],[.5156,.3447],[.5123,.3671],
      [.5425,.3790],[.5702,.3522],[.5718,.4178],[.5936,.4327],[.7858,.5579],
      [.8663,.5042],[.8672,.5549],[.8882,.5713],[.9192,.5549],[.9645,.5803],
      [.9956,.6026],[.9838,.6429],[.8638,.7487],[.7480,.8397],[.6482,.8874],
      [.6230,.8725],[.6280,.9724],[.3864,.9724],[.3940,.8456],[.3763,.8352],
      [.2891,.7428],[.1674,.6071],[.0768,.5162],
    ], holes:[[
      // Feet at the base of the table and cushions, with clearance along the near edge.
      [.185,.448],[.216,.425],[.273,.408],[.298,.390],[.329,.396],[.350,.425],
      [.376,.435],[.385,.458],[.365,.476],[.367,.506],[.338,.522],[.299,.516],
      [.275,.514],[.252,.522],[.221,.531],[.189,.512],[.192,.478],[.183,.466],
    ]]}] : [0.21,0.49,0.83,0.91] };
}
export function roomImageBox(W, H, sw, sh, cover = false) {
  const s = (cover ? Math.max : Math.min)(W / sw, H / sh);
  return { ox:(W-sw*s)/2, oy:(H-sh*s)/2, w:sw*s, h:sh*s };
}

/** I1-A (คุณเป้ 10 ต.ค. 2569): "ท่านอนตัวใหญ่กว่าท่ายืน" — ภาพท่านอน (hero-yama-<ชุด>-unconscious.png) ถูกวาดกว้าง 0.24U ตายตัว
 *  ขณะที่ท่ายืนสูง HERO_H×U (กรอบจัตุรัส 512) ตัวนอนจึงใหญ่กว่าตัวยืนราว 1.37 เท่า (วัดจากพื้นที่ซิลูเอตต์จริง alpha>200)
 *  แก้: ปรับความกว้างท่านอนให้ "พื้นที่ซิลูเอตต์ของตัว" เท่ากับท่ายืน — วัดจากพิกเซลของสไปรต์ทั้งสองใบตอนรันไทม์ (ไม่กะด้วยตา)
 *  ภาพนอนใหม่ที่วาดทับจะถูกวัดใหม่เอง ไม่ต้องแก้โค้ด
 *  standFrac/lieFrac = สัดส่วนพิกเซลทึบของภาพ (0-1 ของพื้นที่ภาพทั้งใบ) · lieAspect = สูง÷กว้างของภาพนอน · heroH = HERO_H */
export function sleepSpriteWidth(standFrac, lieFrac, lieAspect, heroH = 0.15) {
  if (!(standFrac > 0 && lieFrac > 0 && lieAspect > 0)) return null;
  return heroH * Math.sqrt(standFrac / (lieFrac * lieAspect));
}
