// sfx.js — เสียงทั้งเกม
//
// กติกาที่ตัดสินไว้ใน AUDIO.md:
//   · เสียง action = สังเคราะห์ด้วย WebAudio ในโค้ด → 0 ไฟล์ 0 ไบต์ ไม่มีดีเลย์
//   · เพลง = ไฟล์จริงจาก Suno ที่ audio/<key>.ogg → ไม่มีไฟล์ก็เงียบ ไม่พัง ไม่ error
// เบราว์เซอร์ห้ามเล่นเสียงก่อนผู้ใช้แตะจอ — ทุกอย่างจึงเริ่มที่ unlock() ตอนกดปุ่มแรก

import { fetchWithTimeout } from './asset-preload.js';
import { BATTLE_SOUNDS } from './battle-sound.js';
const LS = 'avegee.audio';
// bgm 0.22 ตั้งแต่ 8 ก.ย. 2569 — เดิม 0.40 เจ้าของบอกว่าดังเกิน
// เพลงเป็นฉากหลังของการอ่านสำนวน ต้องเบากว่าที่คิดไว้มาก · ปรับเพิ่มได้ที่หน้าตั้งค่า
export const AUDIO = { sfx: 0.55, bgm: 0.22, on: true,
  sfxOn: true, bgmOn: true };   // F2 ข้อ 7: ปิดเสียงเอฟเฟกต์/เพลงแยกกันได้ (หน้าตั้งค่า) · เซฟเก่าไม่มีคีย์นี้ = เปิด
try { Object.assign(AUDIO, JSON.parse(localStorage.getItem(LS) || '{}')); } catch {}
// el.volume ขว้าง RangeError ถ้าเกิน 0..1 — ค่าใน localStorage แก้มือ/พังได้ จึงบีบเข้าช่วงก่อนใช้ทุกครั้ง
/** เสียงเอฟเฟกต์/เพลง เปิดอยู่ไหม — ต้องเปิดทั้งสวิตช์รวม (on) และสวิตช์ของตัวเอง */
const sfxEnabled = () => AUDIO.on && AUDIO.sfxOn !== false;
const bgmEnabled = () => AUDIO.on && AUDIO.bgmOn !== false;
const clamp01 = v => Math.min(1, Math.max(0, Number.isFinite(+v) ? +v : 0));
export function saveAudio() { try { localStorage.setItem(LS, JSON.stringify(AUDIO)); } catch {} }

let AC = null, unlocked = false;
export function unlock() {
  if (unlocked) return;
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); unlocked = true; } catch {}
  if (AC && AC.state === 'suspended') AC.resume();
  if (pendingBgm) bgm(pendingBgm);
}

// FB6 BA2: a whole sound can be booked ahead of time on the audio clock (sfx(name, lead) / playUltimate(k, lead)). The audio thread keeps that time even
// while the page is busy drawing, so a blow sound is no longer as late as the frame that would have asked for it.
let lead = 0;
const leadOf = s => Number.isFinite(s) && s > 0 ? s : 0;
/** เสียงพื้นฐานหนึ่งชั้น — ใช้ประกอบกันเป็นเสียงจริงข้างล่าง */
function tone({ f = 220, f2, t = 0.18, type = 'sine', vol = 0.5, delay = 0, attack = 0.008 }) {
  if (!AC || !sfxEnabled() || AUDIO.sfx <= 0) return;
  const t0 = AC.currentTime + lead + delay;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + t);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * AUDIO.sfx), t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + t);
  o.connect(g).connect(AC.destination);
  o.start(t0); o.stop(t0 + t + 0.02);
}

/** เสียงซ่า — ใช้ทำเสียงฟาด เสียงตรา เสียงกระจกร้าว */
function noise({ t = 0.12, vol = 0.4, hp = 800, delay = 0 }) {
  if (!AC || !sfxEnabled() || AUDIO.sfx <= 0) return;
  const t0 = AC.currentTime + lead + delay;
  const n = Math.floor(AC.sampleRate * t);
  const buf = AC.createBuffer(1, n, AC.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = AC.createBufferSource(); src.buffer = buf;
  const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
  const g = AC.createGain(); g.gain.value = vol * AUDIO.sfx;
  src.connect(f).connect(g).connect(AC.destination);
  src.start(t0);
}

/** ตารางเสียงทั้งหมด — ชื่อตรงกับ AUDIO.md */
const BANK = {
  coin: () => [1568, 2093].forEach((f,i) => tone({f,t:.18,vol:.20,delay:i*.065})),
  harbourBell: () => {
    // Two clapper strikes, with the higher partials fading first.
    for (const [delay, gain] of [[0,1],[.225,.66]]) {
      for (const [f,t,vol] of [[1046,1.55,.19],[1050,1.2,.075],[2638,.75,.08],[4340,.32,.038]]) {
        tone({f,t,vol:vol*gain,delay,attack:.003});
      }
    }
  },
  gong:   () => { tone({ f:78,  f2:62,  t:2.4, type:'sine',     vol:0.55 });
                  tone({ f:156, f2:130, t:1.6, type:'triangle', vol:0.22 }); },
  stamp:  () => { noise({ t:0.06, vol:0.5, hp:1400 });
                  tone({ f:120, f2:60, t:0.16, type:'square', vol:0.35 }); },
  hit:    () => { noise({ t:0.09, vol:0.45, hp:900 });
                  tone({ f:180, f2:70, t:0.14, type:'sawtooth', vol:0.3 }); },
  fire:   () => { tone({ f:640, f2:110, t:0.34, type:'sawtooth', vol:0.32 });
                  noise({ t:0.24, vol:0.22, hp:500 }); },
  crack:  () => { noise({ t:0.07, vol:0.3, hp:3200 });
                  tone({ f:1400, f2:600, t:0.18, type:'triangle', vol:0.2 }); },
  deny:   () => tone({ f:150, f2:120, t:0.16, type:'square', vol:0.22 }),
  item: () => { [784,1047,1568].forEach((f,i) => tone({f,t:.28,type:'sine',vol:.25,delay:i*.10})); },
  levelup: () => { [523,659,784,1047,1319].forEach((f,i) => tone({f,t:.42,type:'triangle',vol:.27,delay:i*.12})); },
  // FB3-BT5: "power-up" for every restoring move of ours (Boon, Nira, food / tea / medicine / holy water / feather, healing skills):
  // a pad that climbs while four sine notes sparkle upward - nothing like the noise burst of 'hit'. 0.5 s, stacked volume 0.72.
  restore: () => { tone({ f:330, f2:990, t:0.5, type:'triangle', vol:0.12, attack:0.05 });
                   [659, 880, 1175, 1568].forEach((f, i) => tone({ f, t:0.3, type:'sine', vol:0.15, delay:0.05 + i * 0.07 })); },
  star:   () => { [880, 1108, 1318].forEach((f, i) =>
                    tone({ f, t:0.5, type:'sine', vol:0.28, delay:i * 0.09 })); },
  hurt:   () => { tone({ f:200, f2:52, t:0.5, type:'sawtooth', vol:0.34 });
                  noise({ t:0.16, vol:0.2, hp:300 }); },
  // H4: original WebAudio sine tones, no sampled or licensed audio files.
  gateScan: () => [1568,2093].forEach((f,i)=>tone({f,t:.45,vol:.10,delay:i*.13})),
  gateReborn: () => [784,1046,1568].forEach((f,i)=>tone({f,f2:f*.5,t:.75,vol:.12,delay:i*.12})),
  gateSky: () => [1046,1318,1568,2093].forEach((f,i)=>tone({f,t:.9,vol:.10,delay:i*.12,attack:.06})),
  heaven: () => { [1046, 1568].forEach((f, i) =>
                    tone({ f, t:1.5, type:'sine', vol:0.26, delay:i * 0.16 })); },
  win:    () => { [523, 659, 784, 1046].forEach((f, i) =>
                    tone({ f, t:0.4, type:'triangle', vol:0.26, delay:i * 0.08 })); },
  lose:   () => { tone({ f:160, f2:44, t:1.2, type:'sawtooth', vol:0.36 }); },

  // ---- ท่าไม้ตาย / พลังพิเศษ (28C, 2 ต.ค. 2569) ----
  // สังเคราะห์ในโค้ดเหมือนเสียงอื่น 0 ไฟล์ · แต่ละเสียงสั้น (<= ~0.9 วิ) ผลรวม vol ของชั้นที่ดังพร้อมกัน <= ~0.75
  // (คูณ AUDIO.sfx อีกชั้น) เพื่อไม่ให้กลบเพลงและไม่ล้น 1.0 แม้เลื่อนสไลเดอร์เสียงสุด
  bigfire: () => { tone({ f:96,  f2:42,  t:0.55, type:'sawtooth', vol:0.30 });          // ตูมต่ำ
                   tone({ f:520, f2:90,  t:0.50, type:'sawtooth', vol:0.20 });          // ลมพุ่ง
                   noise({ t:0.45, vol:0.22, hp:350 }); },
  charge: () => { tone({ f:120, f2:540, t:0.42, type:'sawtooth', vol:0.24 });           // พุ่งขึ้น
                  noise({ t:0.40, vol:0.18, hp:450 });
                  noise({ t:0.08, vol:0.32, hp:700,  delay:0.44 });                     // กระแทก
                  tone({ f:150, f2:55, t:0.2, type:'square', vol:0.28, delay:0.44 }); },
  wind:   () => { noise({ t:0.62, vol:0.26, hp:1200 });
                  noise({ t:0.50, vol:0.18, hp:2400, delay:0.10 });
                  tone({ f:420, f2:1250, t:0.5, type:'triangle', vol:0.10 }); },
  rage:   () => { tone({ f:72,  f2:48,  t:0.75, type:'sawtooth', vol:0.28 });           // คำราม
                  tone({ f:140, f2:96,  t:0.55, type:'square',   vol:0.12 });
                  tone({ f:110, f2:240, t:0.50, type:'sawtooth', vol:0.14, delay:0.05 });
                  noise({ t:0.5, vol:0.18, hp:220 }); },
  spear:  () => { tone({ f:1800, f2:520, t:0.22, type:'triangle', vol:0.20 });          // ปา
                  noise({ t:0.10, vol:0.22, hp:3500 });
                  tone({ f:210, f2:80, t:0.18, type:'square', vol:0.28, delay:0.24 }); // ปัก
                  noise({ t:0.07, vol:0.30, hp:1200, delay:0.24 }); },
  clock:  () => { [1600, 1200, 1600, 1200].forEach((f, i) =>                            // ติ๊กต่อก ย้อนกลับ
                    tone({ f: f - i * 120, t:0.06, type:'sine', vol:0.20, delay:i * 0.11 }));
                  tone({ f:1046, t:0.55, type:'sine', vol:0.18, delay:0.48 });
                  tone({ f:1568, t:0.45, type:'sine', vol:0.12, delay:0.52 }); },
  ice:    () => { noise({ t:0.10, vol:0.28, hp:4500 });
                  tone({ f:2400, f2:1800, t:0.35, type:'sine', vol:0.14 });
                  tone({ f:3000, f2:2200, t:0.30, type:'sine', vol:0.11, delay:0.07 });
                  tone({ f:1800, t:0.40, type:'triangle', vol:0.10, delay:0.14 }); },
  hypno:  () => { tone({ f:440, f2:330, t:0.9, type:'sine',     vol:0.20 });           // สองโน้ตเหลื่อมกันเป็นคลื่นหวือ
                  tone({ f:447, f2:337, t:0.9, type:'sine',     vol:0.18 });
                  tone({ f:660, f2:220, t:0.8, type:'triangle', vol:0.10, delay:0.10 }); },
  roar:   () => { tone({ f:120, f2:60, t:0.55, type:'sawtooth', vol:0.28 });            // ตวาดข่มขู่ (ไต่สวน)
                  noise({ t:0.40, vol:0.18, hp:250 }); },
  mirror: () => { [1568, 2093, 2637].forEach((f, i) =>                                  // กระจกวิเศษ แวววับ
                    tone({ f, t:0.35, type:'sine', vol:0.14, delay:0.05 + i * 0.07 }));
                  noise({ t:0.06, vol:0.14, hp:5000 }); },
};

/** ชื่อเสียงทั้งหมดที่มีในตาราง — ให้เทสต์ตรวจว่าท่าทุกท่าชี้ไปหาเสียงที่มีจริง */
export const SFX_NAMES = Object.keys(BANK);

/** ท่าไม้ตาย/ไอเท็มในฉากต่อสู้และวงไต่สวน → ชื่อเสียงใน BANK
 *  k = คีย์ที่ปุ่มส่งมา (data-act / data-pw) · abilities = g.abilities (ใช้แยกลูกไฟธรรมดา/ลูกไฟใหญ่)
 *  ท่าที่ไม่รู้จัก (โจมตีธรรมดา, ยมทูตช่วย, ยักษ์) = 'hit' เหมือนเดิม */
export function powerSfx(k, abilities = {}) {
  switch (k) {
    case 'fire':          return abilities?.bigFire ? 'bigfire' : 'fire';
    case 'flameCharge':   return 'charge';
    case 'windFan':       return 'wind';
    case 'rage':          return 'rage';
    case 'valkyrieSpear': return 'spear';
    case 'cooldownClock': return 'clock';
    case 'ice':           return 'ice';
    case 'hypno':         return 'hypno';
    case 'roar':          return 'roar';
    case 'mirror':        return 'mirror';
    case 'health': case 'tea': case 'holyWater': case 'healthLarge': case 'holyWaterLarge': case 'food': case 'phoenixFeather':
    case 'crew:boon': case 'crew:nira': return 'restore';   // FB3-BT5: Boon / Nira used to fall through to 'hit' (the same noise burst as a blow landing)
    default:              return 'hit';
  }
}

// ---------- เสียงท่าไม้ตาย (F2 ข้อ 6, คุณเป้ 9 ต.ค. 2569) ----------
// ชาร์จพลังสั้น ๆ → ระเบิด/กระแทกหนัก → ก้องหาย รวม ~1.3 วิ ตรงกับคัตซีน ACTION_CUT_MS (ui.js)
// สังเคราะห์ในโค้ดเหมือนเสียงอื่น (0 ไฟล์) · ผลรวม vol ตอนกระแทก ≈ 0.76 (คูณ AUDIO.sfx อีกชั้น) · ปิดเสียง = เงียบหมด (tone/noise เช็ก sfxEnabled เอง)
// pitch ต่างกันตามท่า: ไฟ/ลมกลาง · น้ำแข็งแหลม · คำรามต่ำ — โครงเสียงเดียวกัน
export const ULTIMATE_POWERS = Object.freeze({
  flameCharge:1, windFan:1.25, rage:0.7, valkyrieSpear:1.15, ice:1.6, hypno:1.1,
  boss:0.55,   // BATTLE-FX: the boss's cutscene move — same charge-and-boom as the player's, pitched low (played by playActionCutscene)
});
export const isUltimatePower = k => Object.prototype.hasOwnProperty.call(ULTIMATE_POWERS, k);
/** เสียงพากย์ ("ย๊าก"/ชื่อท่า) — เพิ่มทีหลังได้โดยไม่แตะโค้ดอื่น: วางไฟล์ในโฟลเดอร์ audio/voice/ แล้วเติมหนึ่งบรรทัดที่นี่
 *  เช่น  flameCharge: 'audio/voice/flame-charge.mp3'  · ไม่มีรายการ = ไม่เล่นอะไร (ไม่ยิงขอไฟล์ จึงไม่มี 404) */
export const VOICE_LINES = {};
function playVoice(k) {
  const url = VOICE_LINES[k];
  if (!url || !sfxEnabled() || AUDIO.sfx <= 0 || typeof Audio === 'undefined') return;
  try { const a = new Audio(url); a.volume = clamp01(AUDIO.sfx); a.play()?.catch?.(() => {}); } catch {}
}

// ---------- เสียงพากย์ยามา VO1 (ศึก + หน้าสอบสวน) ----------
// ไฟล์: audio/voice/yama-<ภาษา>-<เทค>.mp3 · event หนึ่งมีหลายเทค (A/B) สุ่มไม่ซ้ำติดกัน
// event ที่ภาษานั้นยังไม่มี = ถอยไปใช้เสียงไทย
// ไม่มีรายการ/ปิดเสียง = ไม่สร้าง Audio ไม่ยิง request · ไม่ preload ตอนเริ่มเกม (warmYamaVoice เรียกตอนเข้าศึก/เปิดหน้าสอบสวนครั้งแรก)
export const VOICE_DIR = 'audio/voice/';
const BATTLE_TAKES = Object.freeze({
  fire:Object.freeze(['fire-A', 'fire-B']),             // อัคคีพิพากษา (ลูกไฟ)
  ice:Object.freeze(['ice-A', 'ice-B']),                // ผนึกน้ำแข็ง
  // FB5-BV1b: 'team-name' = Yama says the move's name "ประสานพิพากษา" (owner's recording, played before 'team-start'; team-start waits for it to end - VOICE_RULES.after)
  'team-name':Object.freeze(['team-name-A']),
  'team-start':Object.freeze(['team-start-A', 'team-start-B']),     // ประสานพิพากษา เริ่มท่า ("พร้อมกันนะ")
  'team-finish':Object.freeze(['team-finish-A', 'team-finish-B']),  // ประสานพิพากษา ยามาฟันปิดท้าย
  // VO5 (owner, 22 Dec): the other five powers say their names; takes C-F are four more shouts of each kind
  flameCharge:Object.freeze(['flameCharge']), windFan:Object.freeze(['windFan']), rage:Object.freeze(['rage']),
  valkyrieSpear:Object.freeze(['valkyrieSpear']), hypno:Object.freeze(['hypno']),
  // VO8 (owner, 25 Dec): three more of his cards - Magic Mirror, "Confess!" on the Intimidating Roar card, Magic Clock
  mirror:Object.freeze(['mirror']), roar:Object.freeze(['roar']), cooldownClock:Object.freeze(['cooldownClock']),
  attack:Object.freeze(['attack-A', 'attack-B', 'attack-C', 'attack-D', 'attack-E', 'attack-F']),   // ฟันดาบธรรมดา
  hurt:Object.freeze(['hurt-A', 'hurt-B', 'hurt-C', 'hurt-D', 'hurt-E', 'hurt-F']),                 // ยามาโดนโจมตี
  win:Object.freeze(['win-A', 'win-B']),
  lose:Object.freeze(['lose-A', 'lose-B']),
});
const TH_TAKES = Object.freeze({
  ...BATTLE_TAKES,
  'verdict-punish':Object.freeze(['verdict-punish']),   // หน้าสอบสวน: ออกหมายลงทัณฑ์
  'verdict-sawan':Object.freeze(['verdict-sawan']),     // ประตูสวรรค์
  'verdict-skip':Object.freeze(['verdict-skip']),       // พักคดี
  'verdict-hold':Object.freeze(['verdict-hold']),       // ขังไว้ก่อน / ตะราง
});
// Both recordings use the same take IDs for battle. English has one verdict line so far (TF2, owner 27 Dec: "to punishment");
// the other three verdicts still resolve to Thai.
const EN_TAKES = Object.freeze({ ...BATTLE_TAKES, 'verdict-punish':TH_TAKES['verdict-punish'] });
export const YAMA_VOICE = { th:TH_TAKES, en:EN_TAKES };

// Only recorded skills may request audio. Add a language to an entry when its file exists.
const bilingual = ['th', 'en'];
const SKILL_VOICE = new Map([
  'laborJudgment', 'copperInferno', 'karmaFracture', 'lotusSanctuary', 'shadowCleaver', 'abyssGatebreaker',
  'hanuman', 'kumanthong', 'yomathat', 'wukong', 'liangang', 'ryujin', 'musashi', 'jormungandr', 'thor', 'lucifer', 'lupin',
  // VO4 (owner, 22 Dec): women. 'lotusSanctuary-west' = Grace's own take of the shared move; 'boss-<skill id>' = a boss says the name of its move
  'mercySeal', 'letterDelivered', 'lotusSanctuary-west', 'eirlin', 'boss-spearRain', 'boss-chosenSpear', 'boss-colMove5',
  // VO5 (owner, 22 Dec): the four zone bosses and the four frontier bosses
  'boss-blazeBlade', 'boss-sealedWeight', 'boss-blueFlameClose', 'boss-revokeBolt', 'boss-armyCharge', 'boss-thornStorm', 'boss-batStorm', 'boss-gateRush',
  // VO8 (owner, 25 Dec): the other bosses' moves and five arena bouts
  'boss-karmaMirror', 'boss-skyDash', 'boss-greenDragonSweep', 'boss-wrathTide', 'boss-simoCharge', 'boss-noMoreHolding', 'boss-ledgerTide', 'boss-featherGale',
  'boss-serpentDeluge', 'boss-eightFang', 'boss-eightTailSweep', 'boss-staffSweep', 'boss-sealPress', 'boss-threeShadows', 'boss-triHowl', 'boss-tailTide',
  'boss-lanternNight', 'boss-scanBeam', 'boss-phishingFlood', 'boss-deleteRow', 'boss-logSweep',
  'boss-colMove4', 'boss-colMove7', 'boss-colMove8', 'boss-colMove9', 'boss-colMove10',
  // VO8: the move on a teammate's card (crewMoveVoiceId) and two quest moves
  'crew-taan', 'crew-plerng', 'crew-dam', 'crew-kan', 'crew-boon', 'crew-boon-west', 'crew-nira',
  'guard-th', 'guard-asia', 'guard-west', 'guard-cyberhell', 'eyeAwaitingPermission', 'gatekeeperStand',
].map(id => [id, bilingual]));
/** every move id with a recording (the tests check that each has its two files) */
export const SKILL_VOICE_IDS = Object.freeze([...SKILL_VOICE.keys()]);
/** VO8: the recording for the move on a teammate's card - every branch shares it, except Grace (the West's "boon", her own take) and the Guards (each zone's
 *  Guard has a move of his own: pass the Guard's home zone) */
export const crewMoveVoiceId = (kind, zone) => kind === 'guard' ? `guard-${zone}` : kind === 'boon' && zone === 'west' ? 'crew-boon-west' : `crew-${kind}`;
/** VO8: Yama's cards that speak as the card goes up (his other powers speak from the command itself) */
export const YAMA_CARD_VOICE = Object.freeze(['mirror', 'roar', 'cooldownClock']);
function skillVoiceUrl(id, lang) {
  const langs = SKILL_VOICE.get(id);
  if (!langs) return null;
  const use = langs.includes(lang) ? lang : 'th';
  return langs.includes(use) ? `${VOICE_DIR}skill-${use}-${id}.mp3` : null;
}
/** prio 2 = ตัดเสียงพากย์ที่กำลังเล่นอยู่ได้ · prio 1 (attack/hurt) = เล่นเฉพาะตอนไม่มีเสียงพากย์อื่นอยู่ + สุ่มความน่าจะเป็น + cooldown
 *  after = ถ้าเสียงของ event นั้นกำลังเล่นอยู่ รอให้จบก่อนค่อยเล่น (team-start รอ team-name ไม่ตัดกลางคำ) · ถ้า event นั้นไม่มีเสียง = เล่นทันที
 *  delay = หน่วงหลังจังหวะที่เรียก (ms) — fire 0 ให้คำพูด ~1.2 วิ จบในกรอบคัตซีน 1.3 วิ · verdict หลังเสียง stamp นิดเดียว */
export const VOICE_RULES = Object.freeze({
  skill:{ delay:0, prio:2 },
  fire:{ delay:0, prio:2 }, ice:{ delay:250, prio:2 },
  flameCharge:{ delay:0, prio:2 }, windFan:{ delay:0, prio:2 }, rage:{ delay:0, prio:2 }, valkyrieSpear:{ delay:0, prio:2 }, hypno:{ delay:0, prio:2 },
  mirror:{ delay:0, prio:2 }, roar:{ delay:0, prio:2 }, cooldownClock:{ delay:0, prio:2 },
  'team-name':{ delay:0, prio:2 }, 'team-start':{ delay:0, prio:2, after:'team-name' }, 'team-finish':{ delay:0, prio:2 },
  // FB5-BV1a (owner 20 Dec: "attack / hit voices are hardly heard"): was chance 1/3 + cooldown 4 s = about one shout per 3 rounds. Now most swings / blows shout, at most one per 1.8 s
  // FB5-SF1 (owner 21 Dec, "almost every time"): .7 -> .9. Real frontier fights at .7 gave about 55 % of Yama's blows a hurt shout (rolls failed, plus a shout still playing) - the voice was there but too easy to miss
  // SFX2 (owner 25 Dec, "fewer cries, more effects", "40% is fine"): .9 -> .4 and 1.8 s -> 3 s. Yama, the team and speaking bosses share these two rules; the slash / blow effects do not pass through them and sound every time
  attack:{ delay:150, prio:1, chance:.4, cooldown:3000 }, hurt:{ delay:0, prio:1, chance:.4, cooldown:3000 },
  // FB6 BA1 (owner 23 Dec, a move name was cut by "เย้ ไปกันต่อ"): the closing lines wait for whatever is being said (queueVoice)
  win:{ delay:350, prio:2, waits:true }, lose:{ delay:500, prio:2, waits:true },
  'verdict-punish':{ delay:120, prio:2 }, 'verdict-sawan':{ delay:120, prio:2 }, 'verdict-skip':{ delay:120, prio:2 }, 'verdict-hold':{ delay:120, prio:2 },
});
export const VOICE_GROUPS = Object.freeze({
  battle:Object.freeze(['fire', 'ice', 'flameCharge', 'windFan', 'rage', 'valkyrieSpear', 'hypno', 'cooldownClock', 'team-name', 'team-start', 'team-finish', 'attack', 'hurt', 'win', 'lose']),
  verdict:Object.freeze(['verdict-punish', 'verdict-sawan', 'verdict-skip', 'verdict-hold']),
  trial:Object.freeze(['mirror', 'roar']),   // VO8: the two card lines of the interrogation page / the mirror court (both languages)
});
/** เลือกเทคแบบสุ่มไม่ซ้ำเทคที่เล่นล่าสุด (เทคเดียว = เทคนั้น) */
export function pickTake(takes, last = null, rand = Math.random) {
  if (!takes?.length) return null;
  const pool = takes.length > 1 ? takes.filter(t => t !== last) : takes;
  return pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
}
/** ภาษาที่ event นี้มีเสียงจริง (ถอยไปไทยถ้าภาษาที่ขอยังไม่มีชุด) + รายการเทค — ไม่มี = null */
export function resolveVoice(event, lang = 'th') {
  const use = YAMA_VOICE[lang]?.[event] ? lang : 'th';
  const takes = YAMA_VOICE[use]?.[event];
  return takes ? { lang:use, takes } : null;
}
export const voiceUrl = (lang, take) => `${VOICE_DIR}yama-${lang}-${take}.mp3`;
/** cache id of the voice files — bump when any audio/voice/*.mp3 is re-cut (VO1b 20 Dec: team-start-B, hurt-A, hurt-B · FB5-B1 21 Dec: team-name-A added · VO8 25 Dec: women's th hurt-A is the owner's own cry
 *  · SFX2 B2 25 Dec: robot / alien versions of seven move names, scripts/sfx2-robot-voices.py) so browsers do not reuse the old take */
export const VOICE_VER = 'sfx2';
export const voiceSrc = (url) => `${url}?v=${VOICE_VER}`;
const voiceEls = new Map();      // url → <audio> (สร้างเมื่อต้องใช้/warm ครั้งแรก แล้วใช้ซ้ำ)
const voiceLast = {}, voiceAt = {}, voiceTry = {};
const VOICE_ROLL_GAP_MS = 1200, VOICE_AFTER_MAX_MS = 2500;
let voiceCur = null, voiceCurEvent = null, voiceTimer = 0, voicePending = 0, voiceWaitOff = null;
// FB5-SF1: a file that fails to load (404, network, decode) leaves its <audio> at paused:false / ended:false for ever (measured in Chromium + Chrome),
// so the old test "!paused && !ended" kept the voice channel busy and every attack / hurt shout (prio 1) was dropped until another prio-2 line replaced it.
// A line now counts as playing only while it has no error, and never longer than its own length + 1.5 s (3 s when the length is not known yet).
const VOICE_STALE_MS = 1500, VOICE_STALE_UNKNOWN_MS = 3000;
export const VOICE_FAILS = [];   // { url, why } of every voice file that failed to load / play - also one console.warn each, so a silent session leaves a trace in DevTools
function voiceFail(url, why) {
  if (VOICE_FAILS.some(f => f.url === url && f.why === why)) return;
  VOICE_FAILS.push({ url, why });
  try { console.warn('[voice] ' + url + ' - ' + why); } catch {}
}
const voicePlaying = el => {
  if (!el || el.paused || el.ended || el.error) return false;
  const limit = Number.isFinite(el.duration) && el.duration > 0 ? el.duration * 1000 + VOICE_STALE_MS : VOICE_STALE_UNKNOWN_MS;
  return !(el.__voiceAt && Date.now() - el.__voiceAt > limit);
};
const voiceBusy = () => !!voicePending || !!voiceQueue.length || voicePlaying(voiceCur);
function voiceEl(url) {
  let el = voiceEls.get(url);
  if (!el) {
    el = new Audio(voiceSrc(url)); try { el.preload = 'auto'; } catch {}
    try { el.addEventListener('error', () => { voiceFail(url, 'load error ' + (el.error?.code ?? '?')); if (voiceCur === el) { voiceCur = null; voiceCurEvent = null; } }); } catch {}
    voiceEls.set(url, el);
  }
  return el;
}
const voiceOn = () => sfxEnabled() && AUDIO.sfx > 0 && typeof Audio !== 'undefined';
/** โหลดเสียงพากย์กลุ่มหนึ่งล่วงหน้า ('battle' | 'verdict') — เรียกตอนเข้าศึก/เปิดหน้าสอบสวนครั้งแรก ไม่ใช่ตอนเริ่มเกม */
export function warmYamaVoice(group, lang = 'th', enqueue) {
  if (!voiceOn()) return 0;
  let n = 0;
  for (const ev of VOICE_GROUPS[group] || []) {
    const v = resolveVoice(ev, lang); if (!v) continue;
    for (const take of v.takes) {
      const url=voiceUrl(v.lang,take);
      if (enqueue) {
        enqueue(() => {
          if (!voiceOn()) return;
          try { voiceEl(url); } catch { /* Playback can retry on demand. */ }
        });
        n++;
      } else try { voiceEl(url); n++; } catch {}
    }
  }
  return n;
}
export function warmSkillVoice(id, lang = 'th') {
  const url = skillVoiceUrl(id, lang);
  if (!url || !voiceOn()) return false;
  try { voiceEl(url); return true; } catch { return false; }
}

// ---------- VO4: attack / hurt shouts of the team and of speaking bosses ----------
// Files: audio/voice/crew-<group>-<lang>-<attack|hurt>-<A..D>.mp3. A group without recordings is absent here = silent, no request.
// VO6 (22 Dec): 'male' = grown men, 'giant' = the same recordings pitched down for the big ones. 
// VO7 (owner, 22 Dec): 'young' = Plerng, Kan, Boon and Kuman Thong shout with Yama's own takes, in the language of the game - no files of their own.
export const CREW_VOICE = Object.freeze({ female:Object.freeze({ th:4, en:4 }), male:Object.freeze({ th:4, en:4 }), giant:Object.freeze({ th:4, en:4 }) });
const HELPER_VOICE = Object.freeze({ eirlin:'female', yomathat:'male', wukong:'male', liangang:'male', musashi:'male', lucifer:'male', lupin:'male',
  hanuman:'giant', thor:'male', ryujin:'giant', kumanthong:'young' });
/** which recorded group a team member shouts with: by roster (Grace is the west branch's "boon"), never by kind alone */
export function crewVoiceGroup(actor) {
  if (!actor) return null;
  if (actor.summonKey) return HELPER_VOICE[actor.summonKey] || null;
  const kind = actor.kind || actor.k;
  if (kind === 'nira' || (kind === 'boon' && actor.homeZone === 'west')) return 'female';
  // owner 23 Dec: the ones who look like people have a man's voice - Guan Yu, Van Helsing, WATSON-03 and Poena; Kumphan and the other Taans stay giants
  if (kind === 'guard' && ['asia', 'west', 'cyberhell'].includes(actor.homeZone)) return 'male';
  if (kind === 'taan' && actor.homeZone === 'west') return 'male';
  if (kind === 'taan' || kind === 'guard') return 'giant';
  // Dam in every branch, Sybil (the west's Kan) and the guests: Yomathat, Musashi, HOME-67
  if (kind === 'dam' || kind === 'guide' || (kind === 'kan' && actor.homeZone === 'west')) return 'male';
  return ['plerng', 'kan', 'boon'].includes(kind) ? 'young' : null;
}
/** bosses who speak: by picture; the three who share the 'zone-boss' picture name (Yomathat, Lian Gang, Severin) by the move only they have. Beasts, robots and small demons keep their growls. */
const FOE_VOICE = Object.freeze([
  ['female', /(^|\/)(boss-tester-west|col-s5)(\.|$)/],                                                        // Eirlin's test, Medusa (arena bout 5)
  ['male', /(^|\/)(char-musashi-asia|boss-wukong-asia|boss-khunphaen-th|boss-guanyu-asia|boss-frontier-west(-signal)?)(\.|$)/],   // ... Valdric
  ['giant', /(^|\/)(boss-frontier-(th|asia)(-signal)?|boss-akura-asia|boss-hanuman-th|boss-ryujin-asia)(\.|$)/],   // Tanthasura, Akura ...
]);
const SPEAKING_MOVES = new Set(['blazeBlade', 'sealedWeight', 'blueFlameClose']);
export function foeVoiceGroup(foe, zone) {
  const sp = String(foe?.sp || ''), colleague = sp.match(/^crew-(nira|taan|plerng|kan|boon|dam|guard)(?:-(asia|west|cyberhell))?$/);
  if (colleague) return crewVoiceGroup({ k:colleague[1], homeZone:colleague[2] || zone });      // under the spell or as a gate test: the voice he has in the team
  if (sp === 'zone-boss' && foe.skills?.some(m => SPEAKING_MOVES.has(m.id))) return 'male';
  return FOE_VOICE.find(([, match]) => match.test(sp))?.[0] || null;
}
/** VO8 (owner, 25 Dec): takes that were taken out (the AI "เฮียะ!"): never asked for */
const DROPPED_TAKES = new Set(['female-th-attack-A']);
const crewVoiceTakes = (kind, group, lang) => {
  if (group === 'young') { const own = resolveVoice(kind, lang); return own.takes.map(take => voiceUrl(own.lang, take)); }
  const set = CREW_VOICE[group], use = set?.[lang] ? lang : 'th', n = set?.[use] || 0;
  return ['A', 'B', 'C', 'D'].slice(0, n).filter(take => !DROPPED_TAKES.has(`${group}-${use}-${kind}-${take}`)).map(take => `${VOICE_DIR}crew-${group}-${use}-${kind}-${take}.mp3`);
};
export function warmCrewVoice(groups, lang = 'th') {
  if (!voiceOn()) return 0;
  let n = 0;
  for (const group of new Set(groups)) for (const kind of ['attack', 'hurt'])
    for (const url of crewVoiceTakes(kind, group, lang)) { try { voiceEl(url); n++; } catch {} }
  return n;
}
/** same rules as Yama's own attack / hurt (chance, cooldown, never over another voice), counted per group */
export function playCrewVoice(kind, group, lang = 'th', { rand = Math.random, now = () => Date.now() } = {}) {
  const rule = VOICE_RULES[kind], takes = rule && rule.prio < 2 ? crewVoiceTakes(kind, group, lang) : [], key = `${group}-${kind}`;
  if (!takes.length || !voiceOn() || voiceBusy()) return false;
  if (now() - (voiceAt[key] ?? -Infinity) < rule.cooldown || now() - (voiceTry[key] ?? -Infinity) < VOICE_ROLL_GAP_MS) return false;
  voiceTry[key] = now();
  if (rand() >= rule.chance) return false;
  voiceAt[key] = now();
  return scheduleVoice(kind, rule, voiceLast[key] = pickTake(takes, voiceLast[key], rand));
}

// Same channel as Yama. A cast can replace a grunt, but never a playing or
// scheduled priority-2 line. Skip a busy cue so it cannot trail its cutscene.
export function playSkillVoice(id, lang = 'th') {
  const url = skillVoiceUrl(id, lang);
  const skillRule = VOICE_RULES.skill;
  if (!url || !voiceOn() || voicePending >= skillRule.prio) return false;
  if (voiceQueue.length || voicePlaying(voiceCur) && VOICE_RULES[voiceCurEvent].prio >= skillRule.prio) return false;
  return scheduleVoice('skill', skillRule, url);
}

/** เล่นเสียงพากย์ยามาของ event หนึ่ง · คืน true ถ้ากำหนดเล่นแล้ว (ยังไม่รับประกันว่าเบราว์เซอร์ยอมเล่น) */
export function playYamaVoice(event, lang = 'th', { rand = Math.random, now = () => Date.now(), scene = null } = {}) {
  const rule = VOICE_RULES[event], v = resolveVoice(event, lang);
  if (!rule || !v || !voiceOn()) return false;
  if (rule.prio < 2 && voiceBusy()) return false;                    // attack/hurt ไม่ซ้อนเสียงพากย์อื่น
  if (rule.cooldown && now() - (voiceAt[event] ?? -Infinity) < rule.cooldown) return false;
  if (rule.chance != null) {
    // one roll per beat: two hooks firing for the same blow (or a quick double swing) must not get two chances
    if (now() - (voiceTry[event] ?? -Infinity) < VOICE_ROLL_GAP_MS) return false;
    voiceTry[event] = now();
    if (rand() >= rule.chance) return false;
  }
  voiceAt[event] = now();
  const take = pickTake(v.takes, voiceLast[event], rand);
  voiceLast[event] = take;
  // A mounted scene supplies its own timing and owns playback until dismissed.
  return scheduleVoice(event, scene ? { ...rule, delay:0 } : rule, voiceUrl(v.lang, take), scene);
}

// ---------- FB6 BA1: lines that wait their turn ----------
const voiceQueue = [];
let voiceQueueTimer = 0, voiceQueueOff = null;
/** drop every line still waiting (the page it belongs to is closed) */
export function dropWaitingVoice() {
  clearTimeout(voiceQueueTimer); if (voiceQueueOff) voiceQueueOff(); voiceQueueOff = null; voiceQueue.length = 0;
}
/** call `then` when the line being said is over: its own 'ended' / 'error', or the stall limit (a browser that never fires either) */
function afterSpoken(then, skip = null) {
  const prev = voiceCur;
  if (prev === skip || !voicePlaying(prev) || !((VOICE_RULES[voiceCurEvent]?.prio ?? 0) >= 2)) return then();
  let fired = false, safety = 0;
  const off = () => { fired = true; clearTimeout(safety); for (const e of ['ended', 'error']) try { prev.removeEventListener(e, go); } catch {} };
  const go = () => { if (fired) return; off(); voiceQueueOff = null; afterSpoken(then, prev); };
  for (const e of ['ended', 'error']) try { prev.addEventListener(e, go); } catch {}
  safety = setTimeout(go, Number.isFinite(prev.duration) && prev.duration > 0 ? (prev.duration - (prev.currentTime || 0)) * 1000 + VOICE_STALE_MS : VOICE_STALE_UNKNOWN_MS);
  voiceQueueOff = off;
}
function nextQueued() {
  if (!voiceQueue.length) return;
  afterSpoken(() => {
    const item = voiceQueue.shift(); if (!item) return;
    scheduleVoice(item.event, { ...item.rule, delay:0, waits:false }, item.url, null, true);
    nextQueued();
  });
}

function scheduleVoice(event, rule, url, scene = null, fromQueue = false) {
  if (rule.waits && !scene) {
    voiceQueue.push({ event, rule, url });
    if (voiceQueue.length === 1) { if (rule.delay > 0) voiceQueueTimer = setTimeout(nextQueued, rule.delay); else nextQueued(); }
    return true;
  }
  if (!fromQueue && rule.prio >= 2) dropWaitingVoice();   // a newer move / scene line makes the waiting one stale
  const go = () => {
    voicePending = 0;
    if (!voiceOn()) return;
    if (rule.prio < 2 && voiceBusy()) return;
    try {
      if (voiceCur && !voiceCur.paused) voiceCur.pause();              // เสียงสำคัญตัดเสียงที่ค้างอยู่ ไม่ให้ซ้อนกัน
      const el = voiceEl(url);
      try { el.currentTime = 0; } catch {}
      el.volume = clamp01(AUDIO.sfx);
      voiceCur = el; voiceCurEvent = event; el.__voiceAt = Date.now();
      if (scene) {
        const { signal, onEnd } = scene;
        el.addEventListener('ended', onEnd, { signal });
        el.addEventListener('error', onEnd, { signal });
        signal.addEventListener('abort', () => {
          if (voiceCur === el && !el.paused) el.pause();
        }, { once:true });
      }
      if (rule.prio >= 2) duckBattleFx(el);   // SFX2: the name stays heard over the effects
      el.play()?.catch?.(e => {
        voiceFail(url, 'play() rejected: ' + (e?.name || e));
        if (voiceCur === el) { voiceCur = null; voiceCurEvent = null; }
        scene?.onEnd();
      });
    } catch { scene?.onEnd(); }
  };
  const start = () => {
    // FB5-BV1b: the move's name is still being said -> this line follows it (ended event; the timer is only a safety net if the browser never fires it)
    if (rule.after && voiceCurEvent === rule.after && voicePlaying(voiceCur)) {
      const prev = voiceCur; let fired = false, safety = 0;
      const resume = () => { if (fired) return; fired = true; clearTimeout(safety); voiceWaitOff = null; try { prev.removeEventListener('ended', resume); } catch {} go(); };
      voicePending = rule.prio; voiceWaitOff = () => { fired = true; clearTimeout(safety); try { prev.removeEventListener('ended', resume); } catch {} };
      try { prev.addEventListener('ended', resume); } catch {}
      safety = setTimeout(resume, VOICE_AFTER_MAX_MS);
      return;
    }
    go();
  };
  clearTimeout(voiceTimer); if (voiceWaitOff) { voiceWaitOff(); voiceWaitOff = null; voicePending = 0; }
  if (rule.delay > 0) { voicePending = rule.prio; voiceTimer = setTimeout(start, rule.delay); } else start();
  return true;
}
/** ล้างสถานะ (ใช้ในเทสต์) */
export function resetYamaVoice() {
  clearTimeout(voiceTimer); if (voiceWaitOff) voiceWaitOff(); voiceWaitOff = null; voicePending = 0; voiceCur = null; voiceCurEvent = null; voiceEls.clear(); dropWaitingVoice();
  for (const k of Object.keys(voiceLast)) delete voiceLast[k];
  for (const k of Object.keys(voiceAt)) delete voiceAt[k];
  for (const k of Object.keys(voiceTry)) delete voiceTry[k];
}

// ---------- FB5-SF2: monster attack / hurt sounds (owner 21 Dec: "the border demons make no sound") ----------
// Files: audio/sfx/foe-<group>-<attack|hurt>-<A|B>.mp3 - CC0 recordings, sources + licences in audio/sfx/CREDITS.md. Two takes per kind, never the same one twice in a row.
// Quieter than Yama's voice (-24 dBFS RMS against about -20) and it never talks over him: a priority-2 line of his playing or waiting silences the monsters for that moment.
// Several monsters striking together = one sound (FOE_SFX_GAP_MS per kind). Muted / sfx 0 = no request.
export const FOE_SFX_DIR = 'audio/sfx/';
export const FOE_SFX_GROUPS = Object.freeze(['ghost', 'demon', 'beast', 'cyber', 'boss']);
export const FOE_SFX_KINDS = Object.freeze(['attack', 'hurt']);
export const FOE_SFX_TAKES = Object.freeze(['A', 'B']);
/** cache id of audio/sfx/*.mp3 - bump when a file is re-cut */
export const FOE_SFX_VER = 'sf2';
export const foeSfxUrl = (group, kind, take) => `${FOE_SFX_DIR}foe-${group}-${kind}-${take}.mp3`;
/** which sound family a battle foe belongs to, from its sprite key (src/data.js MOB.kinds img, boss / soul / quest keys) - anything unknown = demon */
export function foeSoundGroup(foe) {
  const sp = String(foe?.sp || '');
  if (foe?.boss || /^(boss-|zone-boss|hero-boss)/.test(sp)) return 'boss';
  if (/^mob-(werewolf|wolf|dog|hound)/.test(sp) || /cerberus/.test(sp)) return 'beast';
  if (/^mob-(bot|bug|worm)$/.test(sp)) return 'cyber';
  if (/^mob-cyber-/.test(sp)) return 'demon';
  if (/^(soul-|spirit|leader-|mob-q-)/.test(sp) || /^mob-(pret|pret2|gaki|kasha|nukekubi|hitodama|pop|tanee|krahang|skeleton)$/.test(sp)) return 'ghost';
  return 'demon';
}
const FOE_SFX_GAP_MS = 450;
const foeSfxEls = new Map(), foeSfxLast = {}, foeSfxAt = {};
let foeSfxCur = null;
function foeSfxEl(url) {
  let el = foeSfxEls.get(url);
  if (!el) {
    el = new Audio(`${url}?v=${FOE_SFX_VER}`); try { el.preload = 'auto'; } catch {}
    try { el.addEventListener('error', () => voiceFail(url, 'load error ' + (el.error?.code ?? '?'))); } catch {}
    foeSfxEls.set(url, el);
  }
  return el;
}
/** fetch the monster sounds of the given groups before the first blow (called when a battle opens with the groups of its foes) */
export function warmFoeSfx(groups) {
  if (!voiceOn()) return 0;
  let n = 0;
  for (const group of new Set(groups || [])) {
    if (!FOE_SFX_GROUPS.includes(group)) continue;
    for (const kind of FOE_SFX_KINDS) for (const take of FOE_SFX_TAKES) { try { foeSfxEl(foeSfxUrl(group, kind, take)); n++; } catch {} }
  }
  return n;
}
/** play one monster sound ('attack' when it starts to strike, 'hurt' when a blow lands on it) · true = scheduled */
export function playFoeSfx(kind, group, { rand = Math.random, now = () => Date.now() } = {}) {
  if (!FOE_SFX_KINDS.includes(kind) || !FOE_SFX_GROUPS.includes(group) || !voiceOn()) return false;
  if (voicePending >= 2 || voiceQueue.length || (voicePlaying(voiceCur) && (VOICE_RULES[voiceCurEvent]?.prio ?? 2) >= 2)) return false;   // never over Yama's own priority line
  if (now() - (foeSfxAt[kind] ?? -Infinity) < FOE_SFX_GAP_MS) return false;
  if (voicePlaying(foeSfxCur)) return false;
  foeSfxAt[kind] = now();
  const key = group + '-' + kind, take = pickTake(FOE_SFX_TAKES, foeSfxLast[key], rand);
  foeSfxLast[key] = take;
  const url = foeSfxUrl(group, kind, take);
  try {
    const el = foeSfxEl(url);
    try { el.currentTime = 0; } catch {}
    el.volume = clamp01(AUDIO.sfx);
    foeSfxCur = el; el.__voiceAt = Date.now();
    el.play()?.catch?.(e => { voiceFail(url, 'play() rejected: ' + (e?.name || e)); if (foeSfxCur === el) foeSfxCur = null; });
    return true;
  } catch { return false; }
}
export function resetFoeSfx() {
  foeSfxEls.clear(); foeSfxCur = null;
  for (const k of Object.keys(foeSfxLast)) delete foeSfxLast[k];
  for (const k of Object.keys(foeSfxAt)) delete foeSfxAt[k];
}

// ---------- SFX2 B1: recorded battle effects ----------
// Files: audio/sfx/fx-<code>.mp3 (audio/sfx/CREDITS.md), fetched when a battle opens. Which blow gets which = src/battle-sound.js. Played as WebAudio buffers booked on the
// audio clock for the moment of the blow. A file that is not there (yet) = playBattleSound() says false and the caller plays the synthesised sound it had.
// Mute / the effects slider are read at every booking, like the synthesised sounds; while a move's name is being said the effects step back (duckBattleFx).
export const BATTLE_FX_VER = 'sfx2';
/** where each file's blow is (seconds from its start): the whoosh / charge before it is played ahead of the blow */
export const BATTLE_FX_HIT = Object.freeze({ s1:.218, s2:.271, s3:.386, b1:0, b2:0, b3:.351, l1:.241, l3:.015, t1:0, t2:0, metal:0 });
export const battleFxUrl = f => `audio/sfx/fx-${f}.mp3?v=${BATTLE_FX_VER}`;
export const BATTLE_FX_GAIN = .9, BATTLE_FX_UNDER_VOICE = .55;
// Wukong lands 55 ms apart. Coalesce only near-simultaneous targets.
const FX_TOGETHER_S = .025, FX_TAIL_UNDER_NEXT = .35;
const fxBuf = new Map(), fxAsked = new Set();
let fxBus = null, fxRinging = [], fxLastHit = -9, slashTurn = 0, fxDuckSeq = 0;
function fxOut() {
  if (!AC?.createGain || !AC.createBufferSource) return null;
  if (!fxBus) { fxBus = AC.createGain(); fxBus.connect(AC.destination); }
  return fxBus;
}
/** fetch + decode the effect files (idempotent; a file that failed is asked for again next battle). Returns how many were asked for. */
export function warmBattleFx() {
  if (!AC?.decodeAudioData || !sfxEnabled() || AUDIO.sfx <= 0 || typeof fetch !== 'function') return 0;
  let n = 0;
  for (const f of Object.keys(BATTLE_FX_HIT)) {
    if (fxBuf.has(f) || fxAsked.has(f)) continue;
    fxAsked.add(f); n++;
    fetchWithTimeout(battleFxUrl(f))
      .then(async ({ response, release }) => { try { if (!response.ok) throw new Error('HTTP ' + response.status); return await response.arrayBuffer(); } finally { release(); } })
      .then(data => new Promise((ok, no) => { AC.decodeAudioData(data, ok, no)?.catch?.(() => {}); }))
      .then(buf => { fxBuf.set(f, buf); })
      .catch(e => console.warn('battle effect not loaded, the synthesised sound plays', f, e?.message || e))
      .finally(() => fxAsked.delete(f));
  }
  return n;
}
/** how long before its blow a sound of this kind has to be booked, seconds (the longest of the three cuts for a slash) */
export const battleSoundLead = kind => Math.max(0, ...(BATTLE_SOUNDS[kind] || []).map(l =>
  (l.f === 'slash' ? BATTLE_FX_HIT.s3 : BATTLE_FX_HIT[l.f]) - (l.at || 0)));
/** book the sound of one blow `inSeconds` from now. true = taken care of · false = the files are not there (or effects are off): play the old sound instead */
export function playBattleSound(kind, inSeconds = 0) {
  const layers = BATTLE_SOUNDS[kind];
  if (!layers || !sfxEnabled() || AUDIO.sfx <= 0) return false;
  const files = layers.map(l => l.f === 'slash' ? 's' + (slashTurn % 3 + 1) : l.f);
  if (files.some(f => !fxBuf.has(f))) { warmBattleFx(); return false; }
  const bus = fxOut();
  if (!bus) return false;
  const now = AC.currentTime, hitAt = now + leadOf(inSeconds);
  if (Math.abs(hitAt - fxLastHit) < FX_TOGETHER_S) return true;   // several struck together = one sound
  fxLastHit = hitAt;
  if (layers.some(l => l.f === 'slash')) slashTurn++;   // s1, s2, s3 in turn: never the same cut twice running
  fxRinging = fxRinging.filter(r => r.end > now);
  for (const r of fxRinging) if (r.end > hitAt) r.gain.setTargetAtTime(r.level * FX_TAIL_UNDER_NEXT, hitAt, .05);   // the last blow's tail makes room
  layers.forEach((l, i) => {
    const f = files[i], buf = fxBuf.get(f);
    let start = hitAt + (l.at || 0) - BATTLE_FX_HIT[f], skip = 0;
    if (start < now) { skip = now - start; start = now; }   // booked late: cut into the file so that its blow is still on time
    const length = (l.len || buf.duration) - skip;
    if (length <= 0) return;
    const src = AC.createBufferSource(), g = AC.createGain(), level = AUDIO.sfx * BATTLE_FX_GAIN * 10 ** ((l.db || 0) / 20);
    src.buffer = buf; g.gain.value = level;
    if (l.len) { g.gain.setValueAtTime(level, start + Math.max(0, length - .04)); g.gain.linearRampToValueAtTime(0, start + length); }
    src.connect(g).connect(bus);
    src.start(start, skip);
    if (l.len) src.stop(start + length + .01);
    fxRinging.push({ gain:g.gain, level, end:start + length });
  });
  return true;
}
/** a move's name (or another line that matters) is being said: the effects step back until it is over */
function duckBattleFx(el) {
  const bus = fxOut();
  if (!bus) return;
  const seq = ++fxDuckSeq;
  bus.gain.setTargetAtTime(BATTLE_FX_UNDER_VOICE, AC.currentTime, .02);
  const up = () => { if (seq !== fxDuckSeq) return; fxDuckSeq++; bus.gain.setTargetAtTime(1, AC.currentTime, .12); };
  try {
    for (const e of ['ended', 'error']) el.addEventListener(e, up, { once:true });
    el.addEventListener('pause', () => { if (el.paused !== false) up(); }, { once:true });
  } catch {}
  setTimeout(up, (Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 2.5) * 1000 + 300);
}
export function resetBattleFx() { fxBuf.clear(); fxAsked.clear(); fxBus = null; fxRinging = []; fxLastHit = -9; slashTurn = 0; fxDuckSeq = 0; }

/** when the boom of an ultimate lands, seconds after the call (the charge before it rises for this long) */
export const ULTIMATE_BOOM_S = 0.55;
export function playUltimate(k, inSeconds = 0) {
  if (!isUltimatePower(k)) return;
  if (AC && sfxEnabled() && AUDIO.sfx > 0) {
    const p = ULTIMATE_POWERS[k];
    lead = leadOf(inSeconds);
    // 0.00–0.55 ชาร์จ: เสียงไต่ขึ้น + ลมซ่าไต่ขึ้น + ก้นหนักบวมขึ้น
    tone({ f:70*p,  f2:430*p, t:0.55, type:'sawtooth', vol:0.20, attack:0.35 });
    tone({ f:46,    f2:60,    t:0.58, type:'sine',     vol:0.22, attack:0.40 });
    noise({ t:0.55, vol:0.14, hp:Math.round(500*p) });
    // 0.55 ระเบิด/กระแทก
    noise({ t:0.40, vol:0.28, hp:Math.round(180*p), delay:0.55 });
    tone({ f:120*p, f2:34, t:0.75, type:'sine',   vol:0.30, delay:0.55 });
    tone({ f:210*p, f2:60, t:0.30, type:'square', vol:0.18, delay:0.55 });
    // 0.7–1.3 ก้องหาย
    noise({ t:0.60, vol:0.10, hp:Math.round(900*p), delay:0.70 });
    lead = 0;
  }
  setTimeout(() => playVoice(k), 560 + leadOf(inSeconds) * 1000);        // เสียงพากย์ (ถ้ามี) ตามหลังจังหวะกระแทกนิดเดียว
}

export function sfx(name, inSeconds = 0) {
  if (!sfxEnabled() || !AC) return;
  const fn = BANK[name];
  if (!fn) return;
  lead = leadOf(inSeconds);
  try { fn(); } catch {} finally { lead = 0; }
}

// ---------- เพลง ----------
// รายการไฟล์เพลงที่จัดส่งพร้อมเกม; เพลงอื่นใช้ fallback โดยไม่ขอไฟล์ที่ไม่มี
// MUS1: which of them plays when is in bgm-pick.js. ?v= = the release of the music itself (title and zone kept their names with new sound).
export const BGM_FILES = Object.freeze(Object.fromEntries(['bgm-title', 'bgm-zone', 'bgm-zone-asia', 'bgm-zone-west', 'bgm-zone-cyberhell',
  'bgm-battle1', 'bgm-battle2', 'bgm-boss1', 'bgm-boss2', 'bgm-trial', 'bgm-story'].map(k => [k, `audio/${k}.mp3?v=mus1`])));
let cur = null, pendingBgm = null;   // cur = key เพลงที่ขอล่าสุด
// เพลงทุกเพลงมี <audio> ของตัวเอง "สร้างครั้งเดียว ตั้ง src ครั้งเดียว" (url → track) แล้วสลับด้วยการ fade
// ไม่สลับ src บน element เดียวอีก — ดูสาเหตุเสียงแตกที่ 28C ในคอมเมนต์เหนือ switchTo()
const tracks = new Map();          // url → { el, lvl (0..1 ระดับ fade ตอนนี้), goal (0|1) }
let curUrl = null;                 // url ของเพลงที่ควรดังอยู่ตอนนี้
const zonePlace = new Map();      // url → วินาทีที่เพลงโซนค้างไว้ตอนถูกคืนหน่วยความจำ (MUS1)
const mediaSources = new Map();  // complete downloaded music, including on iOS which ignores preload=auto

/** ถามหาไฟล์ล่วงหน้าตั้งแต่หน้าเว็บโหลด — **นี่คือหัวใจที่ทำให้เพลงเล่นติด**
 *
 *  เบราว์เซอร์ยอมให้ play() ก็ต่อเมื่อมันถูกเรียก "ในจังหวะเดียวกับที่ผู้ใช้กด" เท่านั้น
 *  ของเดิมเรียก play() หลัง await fetch คือหลุดจังหวะไปแล้วหนึ่งรอบ
 *  Chrome ปล่อยผ่านเพราะนับ sticky activation แต่ **Brave ไม่ปล่อย** — เพลงเลยไม่มาเลย
 *  (เจ้าของเจอ 8 ก.ย. 2569: Chrome ได้ยินเพลงโซน แต่ Brave เงียบสนิท)
 *
 *  รู้ path ไว้ก่อนตั้งแต่ยังไม่มีใครกด → พอถึงจังหวะกดจริง bgm() สั่ง play() ได้ทันที ไม่ต้องรออะไร
 *  MUS1: รายการไฟล์อยู่ใน BGM_FILES แล้ว bgm() จึงรู้ path ทันทีเสมอ · ฟังก์ชันนี้เหลือไว้ให้หน้าปกรอจังหวะเดียวเหมือนเดิม */
export function primeAudio(keys = ['bgm-title']) {
  return Promise.resolve(keys.map(k => BGM_FILES[k] || null));
}

/** Fetch the whole file before releasing the loading screen. No play() until a user gesture. */
const fetchingBgm = new Map();   // url → the download under way, so the background tier and bgm() never fetch one song twice
export async function preloadBgm(key) {
  const url = BGM_FILES[key];
  if (!url) throw new Error('music unavailable');
  if (mediaSources.has(url)) return;
  if (!fetchingBgm.has(url)) fetchingBgm.set(url, takeWhole(url).finally(() => fetchingBgm.delete(url)));
  return fetchingBgm.get(url);
}
async function takeWhole(url) {
  const { response, release } = await fetchWithTimeout(url, { cache:'force-cache' }, 45000);
  let blob;
  try {
    if (!response.ok) throw new Error('music download failed');
    blob = await response.blob();
  } finally { release(); }
  if (!blob.size) throw new Error('empty music');
  const source = URL.createObjectURL(blob);
  mediaSources.set(url, source);
  // An idle warmer may have created the track already. Never interrupt a playing track.
  const existing = tracks.get(url);
  if (existing && existing.el.paused && existing.goal === 0 && !(existing.el.currentTime > 0)) existing.el.src = source;   // a song stopped half way keeps its place
  getTrack(url);
}

/** อุ่นเพลงล่วงหน้าแบบ priority ต่ำ — คนละเรื่องกับ primeAudio ข้างบน
 *  primeAudio ไม่โหลดอะไร ส่วนฟังก์ชันนี้สร้าง <audio> ของเพลงนั้นไว้ (preload='auto')
 *  ให้เบราว์เซอร์โหลดเนื้อไฟล์ไว้ก่อน จะได้ไม่ต้องโหลด 2.6MB กลางจังหวะเข้าฉากต่อสู้ครั้งแรก (คุณเป้เจอ 29 ก.ย. 2569:
 *  เพลงต่อสู้มาช้า/ไม่มาเลยบน Brave เพราะ knownSrc() ยังไม่รู้จัก ต้อง await findSrc() หลุดจังหวะ
 *  user-gesture ไปแล้ว) ใช้ requestIdleCallback รอจังหวะที่ว่างจริง ๆ จะได้ไม่แย่ง bandwidth กับของที่ต้องมาก่อน
 *  (28C: เดิมใช้ fetch อุ่น HTTP cache แต่เซิร์ฟเวอร์ dev สั่ง no-store จึงไม่เคยช่วย และ <audio> ตัวเดียวสลับ src
 *  ก็ต้องโหลดใหม่อยู่ดี — ตอนนี้ element ของเพลงนั้นถูกใช้เล่นจริง ที่โหลดไว้จึงเป็นของที่เล่นต่อได้เลย) */
export function warmBgmFile(key) {
  const ric = (typeof window !== 'undefined' && window.requestIdleCallback) || (fn => setTimeout(fn, 1200));
  ric(() => {
    const url = BGM_FILES[key];
    if (!url) return;
    // สร้าง <audio> ของเพลงนี้ไว้ล่วงหน้า (preload='auto') — พอผู้เล่นเข้าฉากต่อสู้ เพลงโหลด/ถอดรหัสไว้แล้ว
    // สั่ง play() ได้เลยโดยไม่ต้องโหลดไฟล์ 2.6MB ทับจังหวะที่หน้าจอกำลังวาดฉากต่อสู้
    try { getTrack(url); } catch { /* ไม่มี Audio (เทสต์/เบราว์เซอร์แปลก) ก็ข้าม */ }
  });
}

/** เพลงที่ใช้แทนได้ถ้าเพลงที่ขอยังไม่มีไฟล์ หรือโหลดไม่ได้
 *  ทำให้ "มีเพลงเดียวก็ฟังได้ทั้งเกม" แล้วพอเติมไฟล์ทีละเพลง เกมจะเปลี่ยนไปใช้ของจริงเอง
 *  โดยไม่ต้องแก้โค้ดสักบรรทัด — ตรงกับวิธีที่ทำกับรูปทั้งเกม */
const FALLBACK = ['bgm-zone', 'bgm-title'];

/** ไฟล์ของเพลงที่ขอ (หรือเพลงแทน) — รู้ทันทีโดยไม่ต้อง await */
function knownSrc(key, failed) {
  for (const k of [key, ...FALLBACK]) {
    const u = BGM_FILES[k];
    if (u && !failed?.has(u)) return u;
  }
  return null;
}

/** MUS1: a file that cannot be loaded or decoded - drop its element (the next time the song is asked for it is tried again) and play the stand-in */
function loadFailed(url, el, failed) {
  if (tracks.get(url)?.el !== el) return;           // released or already replaced
  tracks.delete(url);
  el.pause();
  if (curUrl !== url) return;
  failed.add(url);
  const other = knownSrc(cur, failed);
  if (other) switchTo(other, failed);
}

/** ถูกเบราว์เซอร์ปฏิเสธ — รอกดครั้งถัดไปแล้วลองใหม่ ไม่ปล่อยให้เงียบไปตลอดกาล */
let retryArmed = false;
function armRetry() {
  if (retryArmed) return;
  retryArmed = true;
  const again = () => {
    document.removeEventListener('pointerdown', again, true);
    document.removeEventListener('keydown', again, true);
    retryArmed = false;
    const t = curUrl && tracks.get(curUrl);
    if (t && t.el.paused && AUDIO.on && !bgmHeld) t.el.play().catch(onPlayFail);
  };
  document.addEventListener('pointerdown', again, true);
  document.addEventListener('keydown', again, true);
}
/** play() ล้มเพราะนโยบายเบราว์เซอร์ = รอกดแล้วลองใหม่ · ล้มเพราะเราเองสั่ง pause() ทับ (AbortError) = ปกติ ไม่ต้องทำอะไร */
function onPlayFail(e) { if (!e || (e.name !== 'AbortError' && e.name !== 'NotSupportedError')) armRetry(); return false; }

// ---------- สลับเพลงด้วย fade (28C, 2 ต.ค. 2569) ----------
const FADE_MS = 700;
// เพลงพวกนี้เล่นต่อจากจุดเดิมตอนกลับมา (เพลงโซนไม่เด้งกลับไปต้นเพลงทุกครั้งที่สู้จบ) · เพลงอื่นเริ่มใหม่จากต้นทุกครั้ง
const KEEP_POSITION = /\/bgm-zone[-.]/;
const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function getTrack(url, failed = new Set()) {
  let t = tracks.get(url);
  if (!t) {
    const el = new Audio();
    el.loop = true; el.preload = 'auto'; el.volume = 0;
    el.src = mediaSources.get(url) || url;
    if (zonePlace.has(url)) el.currentTime = zonePlace.get(url);   // MUS1: back in a zone whose song was released - go on from where it was
    el.onerror = () => loadFailed(url, el, failed);
    t = { el, lvl: 0, goal: 0 };
    tracks.set(url, t);
  }
  return t;
}

/** MUS1: only the song of the zone Yama is in keeps an <audio>. A zone song that has gone quiet while another zone's song plays lets its element go;
 *  where it stopped is remembered. HIT2: its downloaded file (1-3 MB) is kept - a blob can be sought on any server, so going back carries on from that
 *  place even where the server has no Range support (without it the song started again from the top). */
function releaseOldZones() {
  if (!curUrl || !KEEP_POSITION.test(curUrl)) return;
  for (const [url, t] of tracks) {
    if (url === curUrl || !KEEP_POSITION.test(url) || t.goal !== 0 || !t.el.paused) continue;
    if (t.el.currentTime > 0) zonePlace.set(url, t.el.currentTime);
    tracks.delete(url);
    t.el.removeAttribute?.('src'); t.el.load?.();
  }
}

/** ตั้งความดังจริงของทุก element จากระดับ fade — ผลรวมความดังของเพลงที่ซ้อนกันอยู่ไม่เกิน AUDIO.bgm (ไม่เกิน 1.0)
 *  ตอน crossfade ปกติ lvl ขาออก + lvl ขาเข้า = 1 อยู่แล้ว · ถ้าสลับรัว ๆ จนซ้อนเกินสองเพลง หารลงให้ผลรวมยังเป็น 1 */
function applyVolumes() {
  let sum = 0;
  for (const t of tracks.values()) sum += t.lvl;
  const k = Math.max(1, sum);
  for (const t of tracks.values())
    t.el.volume = bgmEnabled() ? clamp01(clamp01(AUDIO.bgm) * t.lvl * duck / k) : 0;
}

let ticker = 0, lastT = 0;
function step() {
  const now = clock(), dt = Math.max(0, now - lastT); lastT = now;
  let moving = false;
  if (duck !== duckGoal) {
    duck = duck < duckGoal ? Math.min(duckGoal, duck + dt / FADE_MS) : Math.max(duckGoal, duck - dt / FADE_MS);
    if (duck !== duckGoal) moving = true;
  }
  for (const [url, t] of tracks) {
    if (t.lvl < t.goal) t.lvl = Math.min(t.goal, t.lvl + dt / FADE_MS);
    else if (t.lvl > t.goal) t.lvl = Math.max(t.goal, t.lvl - dt / FADE_MS);
    if (t.lvl !== t.goal) moving = true;
    else if (t.goal === 0 && !t.el.paused) {         // จางหมดแล้ว → หยุดจริง (ไม่กินเครื่องเงียบ ๆ เบื้องหลัง)
      t.el.pause();
      if (!KEEP_POSITION.test(url) && !bgmHeld) { try { t.el.currentTime = 0; } catch {} }   // BS1: a held song goes on from where it was
    }
  }
  applyVolumes();
  if (!moving) { clearInterval(ticker); ticker = 0; releaseOldZones(); }
}
function ensureTicker() {
  if (ticker) return;
  lastT = clock();
  ticker = setInterval(step, 40);
}

/** สลับไปเพลง url ด้วย crossfade — สั่ง play() ทันที (อยู่ในจังหวะที่ผู้ใช้กด) แล้วค่อย ๆ ดันความดังขึ้น
 *
 *  สาเหตุที่เสียงแตกตอนเข้า/ออกฉากต่อสู้ (วัดจริงด้วย Chromium + ดัก event ของ <audio> ตอนสลับ 10 รอบ):
 *  โค้ดเดิมใช้ <audio> ตัวเดียว แล้วเปลี่ยน `el.src` ทุกครั้งที่เปลี่ยนเพลง ผลคือทุกครั้ง
 *    1) เบราว์เซอร์รื้อ pipeline เดิมทิ้ง (abort → emptied) แล้วโหลดไฟล์ใหม่ทั้งไฟล์ (loadstart → waiting → canplay)
 *       ตรง ๆ ในจังหวะเดียวกับที่หน้าจอกำลังวาดฉากต่อสู้ (รูปใหญ่ + คัตซีน) · เซิร์ฟเวอร์ dev ไม่รองรับ Range และสั่ง no-store
 *       ด้วย จึงดึง 2.6 MB ใหม่ทุกรอบ ("อุ่นไฟล์" ด้วย fetch ไม่ช่วย) → เล่นสะดุด/ขาดช่วง = เสียงแตก
 *    2) ตัดเพลงเก่าทิ้งกลางคลื่นแล้วเริ่มเพลงใหม่ที่ความดังเต็มทันที ไม่มี fade → คลิก/ป๊อปที่รอยต่อ
 *    3) เพลงโซนเด้งกลับไปเริ่มจาก 0:00 ทุกครั้งที่สู้จบ
 *  ไม่ใช่เสียงซ้อนหรือ AudioContext ซ้ำ (เช็คแล้ว: มี <audio> 1 ตัว + AudioContext 1 ตัวตลอด) · ไฟล์เพลงเองไม่แตก
 *  (peak −2.9 dB ไม่มี flat/clip ทั้ง 3 ไฟล์) · ผลรวมความดังเพลง+เอฟเฟกต์สูงสุด ~0.6 ไม่ถึง clipping
 *  แก้: <audio> ต่อเพลง สร้างครั้งเดียว src ตั้งครั้งเดียว สลับด้วย fade ขาออก/ขาเข้า (FADE_MS) ผลรวมไม่เกิน AUDIO.bgm */
function switchTo(url, failed) {
  const t = getTrack(url, failed);
  curUrl = url;
  for (const o of tracks.values()) if (o !== t) o.goal = 0;
  if (bgmHeld) { t.goal = 0; ensureTicker(); return Promise.resolve(false); }   // BS1: only remembered; releasing the hold starts it
  t.goal = 1;
  releaseOldZones();
  ensureTicker();
  if (!t.el.paused) { applyVolumes(); return Promise.resolve(true); }
  applyVolumes();                                   // เริ่มที่ volume ปัจจุบัน (ปกติ 0) แล้วให้ ticker ดันขึ้น
  return t.el.play().then(() => true, onPlayFail);
}

export function bgm(key) {
  if (!key) return stopBgm();
  if (!unlocked) { pendingBgm = key; return Promise.resolve(false); }
  pendingBgm = null;
  const playing = curUrl && tracks.get(curUrl);
  if (cur === key && playing && !playing.el.paused) return Promise.resolve(true);
  cur = key;

  const url = knownSrc(key);                       // สั่งเล่นทันทีในจังหวะที่ผู้ใช้กด
  if (!url) return Promise.resolve(false);
  const started = switchTo(url);
  if (KEEP_POSITION.test(url)) preloadBgm(key).catch(() => {});   // HIT2: the zone song is also taken whole, behind the game, for the way back (see releaseOldZones)
  return started;
}

/** เพลงที่ขอล่าสุด (null = ไม่มี) · ก่อนแตะจอครั้งแรก = เพลงที่รออยู่ */
export const currentBgm = () => cur || pendingBgm;

export function stopBgm() {
  cur = null; curUrl = null;
  for (const t of tracks.values()) t.goal = 0;     // จางออกแล้วหยุดเอง (step)
  if (tracks.size) ensureTicker();
}
export function syncBgm() { applyVolumes(); for (const el of songs) el.volume = songVolume(); }

// ---------- BS1: a sung piece over the game (the boat song, one verse of a harbour poem, the hum) ----------
// The music is held (stopped, keeping its place) under the whole boat song, or turned down under a verse or the hum. The pieces use the player's music setting.
let bgmHeld = 0, duck = 1, duckGoal = 1, ducks = 0;
const songs = new Set();
export const SONG_VER = 'bs1';
const songVolume = () => bgmEnabled() ? clamp01(AUDIO.bgm) : 0;
/** Stop the music until the returned function is called (once counts). `now` = no fade: a song is about to start in this very gesture. */
export function holdBgm({ now = false } = {}) {
  bgmHeld++;
  for (const t of tracks.values()) {
    t.goal = 0;
    if (now) { t.lvl = 0; if (!t.el.paused) t.el.pause(); }
  }
  applyVolumes(); ensureTicker();
  let released = false;
  return () => {
    if (released) return; released = true;
    if (--bgmHeld || !curUrl) return;
    switchTo(curUrl);
  };
}
/** Turn the music down to `level` of the player's volume until the returned function is called. */
export function duckBgm(level = 0.2) {
  ducks++; duckGoal = level; ensureTicker();
  let restored = false;
  return () => { if (restored) return; restored = true; if (--ducks) return; duckGoal = 1; ensureTicker(); };
}
/** A new <audio> for one sung piece - loaded only when asked for. null = music is switched off (the words still run on their own clock). */
export function songAudio(url) {
  if (!bgmEnabled() || typeof Audio === 'undefined') return null;
  const el = new Audio();
  el.preload = 'auto'; el.volume = songVolume();
  el.src = `${url}?v=${SONG_VER}`;
  songs.add(el);
  return el;
}
export function dropSong(el) {
  if (!el) return;
  songs.delete(el);
  el.pause(); el.removeAttribute?.('src'); el.load?.();
}

// ---------- ออกจากเกม = เงียบ ----------
// บนมือถือกับ iPad ปิดแท็บหรือสลับไปแอปอื่นแล้วเพลงยังเล่นต่อ (เจ้าของเจอ 8 ก.ย. 2569)
// <audio> ไม่หยุดเองเวลาหน้าเว็บถูกพักไว้เบื้องหลัง — iOS ยิ่งเลี้ยงไว้เป็นเสียงพื้นหลังให้ด้วย
// ต้องสั่ง pause() เองตอนหน้าเว็บซ่อน แล้วค่อยเล่นต่อตอนกลับมา (เฉพาะเพลงที่กำลังเล่นค้างไว้)
let resumeOnReturn = false, songsOnReturn = [];
function pauseAll() {
  for (const t of tracks.values()) if (!t.el.paused) t.el.pause();
  for (const el of songs) if (!el.paused) el.pause();
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    const t = curUrl && tracks.get(curUrl);
    resumeOnReturn = !!(t && !t.el.paused);
    songsOnReturn = [...songs].filter(el => !el.paused);
    pauseAll();
    for (const o of tracks.values()) if (o.goal === 0) o.lvl = 0;   // เพลงที่กำลังจางออก ไม่ต้องกลับมา
    if (AC && AC.state === 'running') AC.suspend();      // เสียงเอฟเฟกต์ที่ค้างอยู่ก็หยุดตาม
  } else {
    if (AC && AC.state === 'suspended') AC.resume();
    const t = curUrl && tracks.get(curUrl);
    if (resumeOnReturn && AUDIO.on && t && !bgmHeld) { t.el.play().catch(onPlayFail); ensureTicker(); }
    for (const el of songsOnReturn) if (AUDIO.on && songs.has(el)) el.play().catch(() => {});
    resumeOnReturn = false; songsOnReturn = [];
  }
});

// ปิดแท็บ/กดย้อนกลับ — visibilitychange ไม่ยิงเสมอบน Safari มือถือ ต้องดัก pagehide ด้วย
if (typeof addEventListener === 'function') addEventListener('pagehide', pauseAll);
