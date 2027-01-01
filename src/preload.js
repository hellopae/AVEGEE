import { townStartupAssets, withTownStartupAssets, retainStartupImage, prepareTownSamples } from './town-startup.js';
import {preloadTownTerrainPreview,zoneGround,prepareZoneTerrain,zoneTerrainReady,prefetchTownGround,townGroundWaiting} from './town-terrain.js?v=k1d';
import {zoneRooms, prepareRooms, roomStats} from './zone-rooms.js';
import {readActiveSlot,readSaveSlot} from './save-slots.js';
import { activeTownZone, townSkinOf, isTownZone } from './zone-skin.js';
import { createAssetQueue, loadImage, warmImage, zoneTiers, fetchWithTimeout, useImageCacheVersion, moveUnusedStationsToLate } from './asset-preload.js?v=yama-live-20261015';
import { preloadBgm, warmBgmFile } from './sfx.js';
import { zoneBgm, nextBattleBgm } from './bgm-pick.js';   // MUS1
import { getLang } from './i18n.js';

// H1 (10 ต.ค. 2569) — หน้าโหลดรอเฉพาะ "ชั้น critical" (ดู zoneTiers ใน asset-preload.js)
// ที่เหลือของโซนโหลดเงียบๆ ตอนเครื่องว่างหลังเข้าเกม · ภาพที่ยังมาไม่ถึงไม่ทำให้เกม error
const readySet = new Set(), startupUrls = new Set();
const queue = createAssetQueue(async url => {
  if (url.startsWith('audio:')) return preloadBgm(url.slice(6));
  const image = await loadImage(url);
  if (startupUrls.has(url)) await prepareTownSamples(url,image);
  if (startupUrls.has(url)) retainStartupImage(url, image);   // P2: every picture of the blocking tier is kept (see tiersFor) - the renderer reuses it instead of asking the network a second time
}, 3, readySet);
// เบื้องหลัง: ดึงไฟล์ลงแคชโดยไม่ถอดรหัสภาพ · 2 เลนเพื่อไม่แย่งแบนด์วิดท์กับเกม
const bgQueue = createAssetQueue(url => url.startsWith('audio:') ? preloadBgm(url.slice(6)) : warmImage(url), 2);
const CATALOG_VERSION = '20261008-zone3-hypnosis-ui-mirror-charge-20261009-f2-merge-f3-f4-sala-books-mirror-art-book-art-g2-intro-cover-v2-g3ca-g2b-cover-v5-h1-g5-g3cb-h4-h5b-cane-trojan-zoom-intro-v3-sword-schools-skillatk-minigame-review-20261011-j2-layered-battle9-20261015-r1-yama-live-hell1-k1e-l4a-l4b-night-city-v1-map-polish-v1-border-nira-v2-boss-justice-workers-v1-r6-gifts-frontier-scale-terrain-repair-flames-upper-ground-webp-final-court-v2-z2-art-b3-z3-west-wft-art-atk2-leader-art-v2-grace-f-z1v5-fx3-z1-room-art-pages-20261122-yama-rig-v1-worker-rig-v1-tw1-20261211-tw2-tj2-sr1-dr1b1-sword-dr1b1-rigs-dr1b1-frames-dr1b1-icons-dr1b1-sala-dr1b2-f4c-sd5-sd7-pf1b-pf1c-fb5w1-fb5w2-fb5s1-fb5k1-fb6d4-fb6d2-fb13t3';
if (typeof window !== 'undefined') useImageCacheVersion(CATALOG_VERSION);
let catalogPromise, active = null;
const LABELS = { th:'สุวรรณภูมิ', asia:'บูรพา', west:'ปัจฉิม', cyberhell:'นรกเครือข่าย' };
const LABELS_EN = { th:'Suvarnabhumi', asia:'the Eastern Branch', west:'the Western Branch', cyberhell:'Cyberhell' };

// ข้อความหน้าโหลด — หมุนทุก ~2.5 วินาที (ชุดเดิมของ bdfa57b + ข้อความเรือข้ามฟากปัจจุบัน) · TH + EN
// อังกฤษเป็นร่างของ Dale รอ Rae ตรวจสำนวน
const NOTES = [
  zone => ({ th:`เรือข้ามฟากกำลังพาดวงวิญญาณมาสู่${LABELS[zone] || LABELS.th}…`, en:`The ferry is carrying souls to ${LABELS_EN[zone] || LABELS_EN.th}…` }),
  zone => ({ th:`กำลังเปิดประตูโซน${LABELS[zone] || LABELS.th}…`, en:`Opening the gates of ${LABELS_EN[zone] || LABELS_EN.th}…` }),
  () => ({ th:'เรือจ้างกำลังพาคนข้ามมา…', en:'The ferryman is bringing the souls across…' }),
  () => ({ th:'นิรากำลังเรียงสำนวนที่ค้างอยู่…', en:'Nira is sorting through the pending case files…' }),
  () => ({ th:'ก่อไฟใต้กระทะทองแดง…', en:'Lighting the fire beneath the copper cauldron…' }),
  () => ({ th:'ทัณฑ์ที่เกินกรรม มันไม่ได้หายไปไหน — มันมาอยู่ที่ผู้ตัดสิน', en:'Punishment beyond karma does not vanish — it falls upon the judge.' }),
];
const NOTE_MS = 2500, NOTE_FADE_MS = 400;
/** หมุนข้อความใน .note ทุก NOTE_MS แบบ fade · hold(text) แสดงข้อความ error ค้างไว้ · release() กลับมาหมุน */
function rotateNotes(el, zone) {
  const note = el.querySelector('.note');
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, held = false, swap = 0;
  const text = () => { const n = NOTES[i % NOTES.length](zone); return getLang() === 'en' ? n.en : n.th; };
  const show = () => { note.textContent = text(); note.style.opacity = 1; };
  show();
  const timer = setInterval(() => {
    if (held) return;
    i++;
    if (reduce) { show(); return; }
    note.style.opacity = 0;
    swap = setTimeout(() => { if (!held) show(); }, NOTE_FADE_MS);
  }, NOTE_MS);
  return {
    hold(message) { held = true; clearTimeout(swap); note.textContent = message; note.style.opacity = 1; },
    release() { held = false; show(); },
    stop() { clearInterval(timer); clearTimeout(swap); note.style.opacity = 1; },
  };
}

async function catalog() {
  if (!catalogPromise) catalogPromise = fetchWithTimeout(`img/preload-catalog.json?v=${CATALOG_VERSION}`, { cache:'no-cache' })
    .then(async ({response:r, release}) => {
      try { if (!r.ok) throw new Error('catalog unavailable'); return await r.json(); }
      finally { release(); }
    })
    .catch(error => { catalogPromise = null; throw error; });
  return catalogPromise;
}
function screen(boot) {
  if (boot) return boot;
  const el = document.createElement('dialog');
  el.className = 'asset-loading';
  el.innerHTML = `<h1 class="brand">${getLang()==='en'?'AVEGEE':'อเวจี'}</h1><div class="bar"><i></i></div><div class="pct">0%</div><p class="note"></p>`;
  el.addEventListener('cancel', e => e.preventDefault());
  document.body.append(el); el.showModal();
  return el;
}
function choose(el, text, notes) {
  notes.hold(text);
  const controls = document.createElement('div'); controls.className = 'row';
  controls.innerHTML = getLang()==='en'
    ? '<button class="gold" data-retry>Try again</button><button data-skip>Continue with available assets</button>'
    : '<button class="gold" data-retry>ลองโหลดใหม่</button><button data-skip>เข้าเกมเท่าที่โหลดได้</button>';
  el.append(controls);
  return new Promise(resolve => {
    controls.querySelector('[data-retry]').onclick = () => { controls.remove(); notes.release(); resolve(true); };
    controls.querySelector('[data-skip]').onclick = () => { controls.remove(); notes.release(); resolve(false); };
  });
}
function hasSave() {
  try { return !!localStorage.getItem('avegee.save.v2'); } catch { return false; }
}
/** ชั้น critical (กั้นหน้าโหลด) · ชั้นที่เหลือ (เพลงโซน/ศึกเป็นอันดับแรกของเบื้องหลัง) */
async function tiersFor(zone, outfit, opts) {
  const t = zoneTiers(await catalog(), zone, outfit, opts);
  // The renderer reads this exact file while sharp chunks stream in. Keep it in
  // the blocking tier even if a stale generated catalog accidentally omitted it.
  // M2: every painted-town zone keeps its own preview (and the sprites of its skin) in the blocking tier, whatever the
  // generated catalog says, so switching a zone's skin on is data only.
  const skin = townSkinOf(zone);
  if (skin && !t.critical.includes(skin.terrain.preview)) t.critical.unshift(skin.terrain.preview);
  // Resolve the same exterior URLs as the renderer, including revised facades
  // and fallback props absent from a stale generated catalog.
  for (const url of townStartupAssets(zone)) startupUrls.add(url);
  const startup = withTownStartupAssets(t, zone);
  // P2 (Q5): zone 1 draws the revised facades (-v2) of sala / sawan / krajok / tea; the first-generation stations of the same name (img/map-v5/st-*-th.webp, 5.4 MB) are fallbacks
  // that the renderer never reaches while the facade exists (map-art-v5.js mapReviewArt) - they moved from the blocking tier to the last tier.  Nothing else about the tiers changed.
  const tiersOut = skin ? moveUnusedStationsToLate(startup, townStartupAssets(zone)) : startup;   // P2 (Q5): see asset-preload.js
  Object.assign(startup, tiersOut);
  // P2: everything the blocking tier decodes is retained for the renderer (art.js / yama-animation.js ask startupImage(url) before they make their own request)
  for (const url of startup.critical) if (/^img\//.test(url)) startupUrls.add(url);
  const rooms = new Set(zoneRooms(zone).map(url=>url.split('?')[0]));
  for (const tier of ['critical','background','late']) {
    startup[tier] = startup[tier].filter(url=>!rooms.has(url.split('?')[0]));
  }
  // The terrain store owns its preview. Do not pin a second copy across visits.
  if (skin) startupUrls.delete(skin.terrain.preview);
  const background = [`audio:${zoneBgm(zone)}`, `img/food-art/canteen-${zone}.webp`, `img/workers/worker-${zone}-rest-v1.webp`, ...startup.background];
  background.splice(Math.min(25, background.length), 0, `audio:${nextBattleBgm()}`);   // MUS1: only this zone's song and the next fight song; the others load when they are about to play
  return { critical:startup.critical, background:[...new Set(background)].filter(u => !startup.critical.includes(u)), late:startup.late };
}

// ---------- โหลดเบื้องหลังตอนว่าง ----------
let bgToken = 0;
const idle = () => new Promise(resolve => typeof requestIdleCallback === 'function'
  ? requestIdleCallback(resolve, { timeout:2500 }) : setTimeout(resolve, 250));
/** ทยอยโหลดชั้น background แล้วชั้น late ทีละไฟล์ 2 เลน · หยุดเมื่อมีหน้าโหลดจริง (เปลี่ยนโซน) หรือมีคำสั่งรอบใหม่
 *  P2: (1) ชิ้นพื้นรอบจุดเกิด (มุมมองแรกของเมือง) มาก่อนทุกอย่าง · (2) ระหว่างที่ผู้เล่นอยู่ในเมืองแล้วเห็นพื้นเบลอรอชิ้นคม งานเบื้องหลังพักไว้ ไม่แย่งแบนด์วิดท์ */
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
/** P2: the opening video (img/intro-opening-v3.mp4, 5 MB) is no longer fetched while the loading page is up (index.html preload="none"); it streams when the opening plays.
 *  While it is playing with less than 4 s buffered ahead, the background downloads wait, so they cannot starve it on a slow line. */
function introVideoNeedsBandwidth() {
  if (typeof document === 'undefined') return false;
  const splash = document.getElementById('splash'), video = document.getElementById('splash-video');
  if (!splash || !video || splash.hidden || !splash.classList.contains('playing') || video.ended || !(video.duration > 0)) return false;
  const b = video.buffered;
  if (!b.length) return true;
  const end = b.end(b.length - 1);
  return end < video.duration - .5 && end - video.currentTime < 4;
}
// Resource fetches for the active scene use their own queues. Leave idle
// slots to them, even when a cache lookup started before the dialog opened.
function sceneOwnsBandwidth() {
  return !!globalThis.document?.querySelector?.('#dlg[open]:is(.rpg,.frontier-map-dialog,.dungeon-dialog)');
}
function warmRest(tiers, zone) {
  const token = ++bgToken;
  const saveData = typeof navigator !== 'undefined' && navigator.connection?.saveData;
  // Every local image is already installed. Warming the HTTP cache would read the
  // entire pack again while the player walks. Audio still uses its usual preloader.
  const assets = [...tiers.background, ...(saveData ? [] : tiers.late)];
  const todo = bgQueue.missing(globalThis.location?.protocol === 'avegee:'
    ? assets.filter(url=>url.startsWith('audio:')) : assets);
  let next = 0;
  const lane = async () => {
    while (token === bgToken && next < todo.length) {
      if (active) { await active.catch(() => {}); continue; }
      if (townGroundWaiting() || introVideoNeedsBandwidth()) { await sleep(300); continue; }   // P2: the sharp ground of the first view is still on its way / the opening video is still buffering
      if (sceneOwnsBandwidth()) { await sleep(350); continue; }
      await idle();
      if (token !== bgToken || next >= todo.length) return;
      if (active || sceneOwnsBandwidth()) continue;
      const url = todo[next++];
      try { await bgQueue.run([url]); } catch {}
    }
  };
  const ground = zone === activeTownZone() && isTownZone(zone) && !zoneTerrainReady(zone) ? prefetchTownGround(zone).catch(() => 0) : Promise.resolve();
  return ground.then(() => token === bgToken ? Promise.all([lane(), lane()]) : null).catch(() => {});
}

// Before commit the source town is still live. Warm compressed HTTP
// responses only. Lighting depends on the layout installed by moveZone.
let warming;
function warmGround(zone) {
  if (warming?.zone===zone) return warming.task;
  const queue = createAssetQueue(async url=>{
    const file=await fetchWithTimeout(url,{cache:'force-cache'},30000);
    try { await file.response.arrayBuffer(); } finally { file.release(); }
  },3);
  const task=queue.run(zoneGround(zone).map(tile=>tile.url));
  warming={zone,task};
  return task;
}

let lastLoad;
export const zoneLoadStats = () => ({...lastLoad, rooms:roomStats()});
function residentReady(zone) {
  const rooms=roomStats();
  return zoneTerrainReady(zone) && rooms.zone===zone && rooms.ready===zoneRooms(zone).length;
}

async function run(zone, outfit, boot, show = null) {
  const opts = { firstRun: !hasSave(), arrival: !boot };
  const shownAt = Date.now();
  let tiers;
  let prepare = isTownZone(zone) && activeTownZone()===zone;
  // FB6-T1 (EV31/EV33): a journey changes zone UNDER this page - `show.commit()` runs once the pictures of the destination are in, then the same page goes on with its ground and rooms
  let commit = show?.commit || null;
  const willPrepare = !!commit && isTownZone(zone);
  const enter = () => { if (!commit) return true; const go = commit; commit = null; const ok = go() !== false; prepare = ok && isTownZone(zone) && activeTownZone()===zone; return ok; };
  let degraded=false, terrainMs=0;
  try { tiers = await tiersFor(zone, outfit, opts); } catch {}
  // T3/4 (owner 16 Nov, "ได้ครับ"): after the ferry the loading page shows for a moment EVERY time (show.minMs), even when the pictures are already cached
  if (!show?.minMs && tiers && !queue.missing(tiers.critical).length) {
    if (!prepare || residentReady(zone)) {
      boot?.remove();
      if (prepare) warmRest(tiers,zone);
      return;
    }
  }
  const el = screen(boot);
  const notes = rotateNotes(el, zone);
  function progress(percent,label='') {
    el.querySelector('.bar i').style.width = `${percent}%`;
    el.querySelector('.pct').textContent = `${percent}% ${label}`;
  }
  const siblings = boot ? [...document.body.children].filter(n => n !== boot && !n.inert) : [];
  siblings.forEach(n => { n.inert = true; });
  try {
    while (true) {
      let failed;
      try {
        tiers ||= await tiersFor(zone, outfit, opts);
        failed = await queue.run(queue.missing(tiers.critical), ({done,total}) => {
          progress(Math.round((prepare||willPrepare?25:100)*done/(total||1)),`${done}/${total}`);
        });
        if (!failed.length && !enter()) return;
        if (!failed.length && prepare && activeTownZone()===zone) {
          const start=performance.now();
          await preloadTownTerrainPreview(30000,zone);
          const roomCount=zoneRooms(zone).length;
          let rooms=0, ground=0, tiles=zoneGround(zone).length;
          const english=getLang()==='en';
          const update=()=>progress(25+Math.round(74*(rooms+ground)/(tiles+roomCount)),english?`Terrain ${ground} · Rooms ${rooms}`:`พื้น ${ground} · ห้อง ${rooms}`);
          const [badRooms,badTiles]=await Promise.all([
            prepareRooms(zone,()=>{rooms=roomStats().ready;update();}),
            prepareZoneTerrain(zone,(done,total)=>{ground=done;tiles=total;update();})
          ]);
          terrainMs+=performance.now()-start;
          failed.push(...badRooms,...badTiles);
        }
      } catch { failed = ['assets']; }
      if (prepare && activeTownZone()!==zone) return;
      if (!failed.length) { progress(100); break; }
      if (!await choose(el, getLang()==='en' ? `Could not load ${failed.length} asset${failed.length===1?'':'s'}. Check your connection and try again.` : `ยังโหลดไม่สำเร็จ ${failed.length} รายการ ตรวจการเชื่อมต่อแล้วลองใหม่ได้ครับ`, notes)) {
        degraded=true;break;
      }
    }
    enter();   // "enter with what has loaded" still makes the journey
  } finally {
    if (show?.minMs) { const left = show.minMs - (Date.now() - shownAt); if (left > 0) await new Promise(r => setTimeout(r, left)); }
    notes.stop();
    siblings.forEach(n => { n.inert = false; });
    if (el.tagName === 'DIALOG') el.close();
    el.remove();
  }
  // เข้าเกมแล้ว: ที่เหลือของโซนทยอยโหลดตอนว่าง (ไม่รอ)
  if (prepare) {
    lastLoad={zone,ms:Date.now()-shownAt,terrainMs,degraded};
    warming=null;
  }
  if (tiers && prepare) setTimeout(() => warmRest(tiers, zone), 0);
}
/** F14: fetch the blocking tier quietly (no loading page) while the ferry animation plays; the gate afterwards finds it all cached and stays out of the way. */
async function warmCritical(zone, outfit) {
  try {
    const tiers = await tiersFor(zone, outfit, { firstRun: !hasSave(), arrival: true });
    await queue.run(queue.missing(tiers.critical));
    if (isTownZone(zone) && zone!==activeTownZone()) await warmGround(zone);
  } catch {}
}
/** Gate both new branches and returning branches; repeat visits reuse successful URLs. */
function gateZone(zone, outfit = zone, boot = null, show = null) {
  bgToken++;   // หน้าโหลดจริงมาก่อน — หยุดงานเบื้องหลังของโซนเดิม
  if (active) return active.then(() => gateZone(zone, outfit, boot, show));
  active = run(zone, outfit, boot, show).finally(() => { active = null; });
  return active;
}

// index.html โหลดไฟล์นี้ด้วย ?v=… ส่วน ui.js import แบบไม่มี query → เบราว์เซอร์ถือเป็นโมดูลคนละตัว
// (เดิมหน้าโหลดทำงานซ้อนสองชุด) · ตัวแรกเป็นเจ้าของ ตัวที่สองส่งต่อไปที่ตัวแรก
const owner = globalThis.__avegeePreload;
if (!owner) globalThis.__avegeePreload = { preloadZone: gateZone, prewarmZone: warmCritical };
/** FB6-T1 (EV3a): a screen that is already mounted stays behind the loading page until `load(progress)` has its ground and occluders decoded, so everything appears together.
 *  `progress(done, total)` fills the bar; a failed load offers the usual retry / enter-anyway choice. */
export async function coverScene(zone, load) {
  const el = screen(null), notes = rotateNotes(el, zone);
  const progress = (done, total) => {
    const percent = Math.round(100 * done / (total || 1));
    el.querySelector('.bar i').style.width = `${percent}%`;
    el.querySelector('.pct').textContent = `${percent}%`;
  };
  progress(0, 1);
  try {
    while (true) {
      try { await load(progress); progress(1, 1); break; }
      catch { if (!await choose(el, getLang()==='en' ? 'Could not load this scene. Check your connection and try again.' : 'ยังโหลดฉากไม่สำเร็จ ตรวจการเชื่อมต่อแล้วลองใหม่ได้ครับ', notes)) break; }
    }
  } finally {
    notes.stop();
    el.close(); el.remove();
  }
}
/** `show = { minMs }` keeps the loading page up for at least that long even when everything is cached (the ferry arrival) */
export function preloadZone(zone, outfit = zone, boot = null, show = null) {
  return (owner?.preloadZone || gateZone)(zone, outfit, boot, show);
}
export function prewarmZone(zone, outfit = zone) {
  return (owner?.prewarmZone || warmCritical)(zone, outfit);
}

const boot = globalThis.document?.getElementById('boot');
if (boot && !owner) {
  let saved;
  try { saved = readSaveSlot(readActiveSlot()).data || JSON.parse(localStorage.getItem('avegee.save.v2') || 'null'); } catch {}
  preloadZone(saved?.zone || 'th', saved?.outfit || saved?.zone || 'th', boot).then(() => {
    // MUS1: the title song (2.9 MB, was 1.1) no longer holds the loading page back. It buffers from here in the very element that plays it, and streams if tapped sooner.
    warmBgmFile('bgm-title');
    document.documentElement.dataset.bootReady = 'true';
    dispatchEvent(new Event('avegee:boot-ready'));
  });
}
