import { soulPoseAssets } from './soul-poses.js';
// Shared bounded queue. Successful URLs are remembered; failures remain retryable.
export async function fetchWithTimeout(url, options = {}, timeoutMs = 30000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal:controller.signal });
    // Keep the timeout active while consuming the body, not just until headers arrive.
    return { response, release:() => clearTimeout(timer) };
  } catch (error) { clearTimeout(timer); throw error; }
}

export function zoneAssets(catalog, zone = 'th', outfit = zone) {
  const own = catalog.zones[zone] || catalog.zones.th || [];
  const hero = (catalog.zones[outfit] || []).filter(p => /\/hero-|\/yama-/.test(p));
  // Thai portraits are used as fallbacks in all branches.
  const fallback = zone === 'th' ? [] : (catalog.zones.th || []).filter(p => !/BG-|scene|intro|cutscene|rooms-wide|tea-/.test(p) && !p.startsWith('img/map-zone1/'));
  const firstFrame = p => /scene|\/st-|profile|walk/.test(p) ? 1 : 0;
  // Warm map/sprites last, so small mobile image caches retain the first visible scene.
  return [...new Set([...catalog.shared, ...own, ...[...catalog.shared, ...own, ...fallback].flatMap(soulPoseAssets), ...hero, ...fallback])]
    .sort((a,b) => firstFrame(a) - firstFrame(b));
}

// H1 (10 ต.ค. 2569) — แบ่งภาพของโซนเป็น 3 ชั้น เพื่อให้หน้าโหลดแรกรอเฉพาะของที่เห็นบนจอแรก
//   0 = critical   กั้นหน้าโหลดไว้จนครบ (ฉาก พื้น สถานีบนแผนที่ ยมบาท/ทีม วิญญาณที่เดิน UI หลัก ปกหน้า)
//   1 = background โหลดเงียบๆ หลังเข้าเกม (ห้องในสถานที่ ศึก เอฟเฟกต์ โปรไฟล์ มินิเกม)
//   2 = late       โหลดท้ายสุด/เมื่อว่าง (คัตซีนใหญ่ ฉากจบ intro/ปกสำรอง ฉากสลบ) — ไม่ได้ยกเลิก แค่ไม่แย่งแบนด์วิดท์
// ภาพที่ยังมาไม่ถึงไม่ทำให้เกม error: art.js วาด placeholder ส่วน <img> ใน modal โหลดเองตามปกติ
const SPLIT_RULES = [
  [0, 0, /^img\/map-zone1\/prop-rock-v1\.webp$/],
  [0, 0, /^img\/map-zone1\/v[2-9]r?(?:-partial)?\/zone1-terrain-v[2-9]-preview\.webp$/],
  // K1d: the 20 sharp ground chunks (img/map-zone1/v2/r*-c*.webp) are fetched lazily by town-terrain.js, never preloaded.
  [0, 0, /^img\/map-zone1\/mainland-v\d+\.webp$/],
  [1, 1, /^img\/map-zone1\/(arena|battle-)/],
  [1, 4, /^img\/map-zone1\/dungeon-/],
  [0, 0, /^img\/town-district\/house-(front-one|right-one|left-two|right-two)-v1\.webp$/],
  // [tier, rank, regex] — ข้อแรกที่ตรงชนะ · rank ใช้เรียงลำดับในชั้น 1/2 (น้อย = ก่อน)
  [0, 0, /^img\/cover-v4\.webp$/],  // ปกหน้าปัจจุบัน (อินโทร v3 จบที่ cover-v4 · cover-v5 และรุ่นเก่ากว่าเป็นแค่ fallback → ชั้นท้าย)
  [0, 0, /^img\/(scene|tile-|tex-)/],
  [0, 0, /^img\/map-v5\//],
  [0, 0, /^img\/theme-v4\/(map-|st-)/],
  [0, 0, /^img\/yama-rig-v1\/[^/]+-book\.webp$/],
  [1, 0, /^img\/yama-rig-v1\//],
  [0, 0, /^img\/yama-animation-v1\/[^/]+\/book-/],
  [1, 0, /^img\/yama-animation-v1\//],
  [0, 0, /^img\/hero-yama(-atk(-[LR])?|-sit(-sip)?|-cry|-walk|-walk-4dir-v2|-profile)?\.(png|webp)$/],
  [0, 0, /^img\/(Asia|West|CyberHell)\/hero-yama-(asia|west|cyberhell)-atk(?:-v\d+)?\.webp$/],
  [0, 0, /^img\/hero-boss\.webp$/],
  // พบจากการรันจริงด้วยแคตตาล็อกว่าง (10 ต.ค.): จอแรกขอภาพเหล่านี้ทันที — แถวโปรไฟล์ยมบาท/บอส และสไปรต์วิญญาณประจำโซนในคิว
  [0, 0, /^img\/(\w+\/)?hero-(yama|boss)(-(th|asia|west|cyberhell))?-profile\.(png|webp)$/],
  [0, 0, /^img\/icon-(fang|sword)\.webp$/],
  [0, 0, /^img\/\w+\/spirit-[a-z-]+-(th|asia|west|cyberhell)-v\d\.webp$/],
  [0, 0, /^img\/(\w+\/)?crew-[a-z]+(-(build-work|work|walk-v2))?(-v2)?\.webp$/],
  [0, 0, /^img\/ui\/(?!Button\d)/],
  [0, 0, /^img\/(merchant|prop-boat|prop-lantern|prop-throne-platform)\.webp$/],
  [0, 0, /^img\/(soul-[a-z]+|spirit\d+)(?:-v2)?\.webp$/],
  [0, 0, /^img\/(item-[a-z-]+|icon-force-\d|icon-lock|icon-skip)\.webp$/],
  // G5 (10 ต.ค.): ภาพมินิเกมห้องกระทะทองแดง (close-up + ลูกไฟ) — โหลดเบื้องหลัง ไม่กั้นหน้าโหลด · ต้องอยู่ก่อนกฎ cutscene ด้านล่าง
  [1, 4, /^img\/krata-minigame\//],
  // H5b: มาสก์เอฟเฟกต์หน้าปก (เล็ก ~16KB รวม) — โหลดเบื้องหลัง ถ้ายังไม่มา cover-fx-h5b.js ดึงเองตอนปกนิ่ง · ต้องอยู่ก่อนกฎ cover ชั้นท้าย
  [1, 4, /^img\/cover-fx\//],
  // ชั้นท้าย: ใหญ่และเปิดเมื่อมีเหตุการณ์เท่านั้น
  [2, 1, /cutscene|story-ending|story-.*-\d|story-.*reinforce/],
  [2, 2, /deva-intro|frontier-.*-(intro|hypnosis)|tea-.*recovery|unconscious|roar/],
  [2, 3, /^img\/(Intro-|intro-panel|cover)/],
  [2, 3, /^img\/st-[a-z]+\.webp$/],       // อาคารเดิม — map-v5/theme-v4 แทนแล้ว เหลือไว้เป็น fallback
  // ชั้นเบื้องหลัง เรียงตามโอกาสที่ผู้เล่นเจอเร็ว
  [1, 1, /rooms-wide|^img\/BG-|theme-v4\/(arena|frontier)/],
  [1, 2, /^img\/ui\/Button/],
  [1, 3, /profile|^img\/(fx|mob|boss)-|\/boss-|^img\/(icon|book)-|zone-/],
  [1, 4, /minigames|mirror-charge|yama-sword/],
];
/** firstRun = ยังไม่มีเซฟ → บทนำ 5 ภาพต้องพร้อมก่อนกด "เริ่มใหม่" · arrival = ย้ายโซน → บทนำโซนต้องพร้อมก่อนเปิดฉากต้อนรับ */
export function assetTier(path, { firstRun = false, arrival = false } = {}) {
  // แผงแรกของบทนำพร้อมเสมอ (กด "เริ่มใหม่" ซ้ำได้) · แผง 2-5 กั้นเฉพาะครั้งแรก ไม่งั้นโหลดเบื้องหลังก่อนของใหญ่
  if (/^img\/intro-panel-01-v2\.webp$/.test(path) || firstRun && /^img\/intro-panel-0\d-v2\.webp$/.test(path)) return { tier:0, rank:0 };
  if (/^img\/intro-panel-0\d-v2\.webp$/.test(path)) return { tier:1, rank:4 };
  if (arrival && /intro-head-|intro-zone|crew-[a-z]+-cutscene/.test(path)) return { tier:0, rank:0 };
  // ย้ายโซน: ผู้เล่นอ่านบทนำโซนก่อน ระหว่างนั้นสไปรต์วิญญาณโหลดเป็นอันดับแรกของเบื้องหลัง ไม่ต้องกั้นหน้าโหลด
  if (arrival && /^img\/\w+\/spirit-[a-z-]+-(th|asia|west|cyberhell)-v\d\.webp$/.test(path)) return { tier:1, rank:0 };
  for (const [tier, rank, re] of SPLIT_RULES) if (re.test(path)) return { tier, rank };
  return { tier:1, rank:3 };
}
export function zoneTiers(catalog, zone = 'th', outfit = zone, opts = {}) {
  const out = { critical:[], background:[], late:[] };
  // โซนอื่นไม่ใช้แผนที่/อาคารของโซนไทย (ติดมาใน fallback ของ zoneAssets) → ชั้นท้ายสุด
  const tierOf = url => zone !== 'th' && /^img\/(map-v5|theme-v4)\/.*-th\.webp$/.test(url) ? { tier:2, rank:4 } : assetTier(url, opts);
  const rows = zoneAssets(catalog, zone, outfit).map((url, i) => ({ url, i, ...tierOf(url) }));
  for (const r of rows.sort((a, b) => a.rank - b.rank || a.i - b.i)) {
    (r.tier === 0 ? out.critical : r.tier === 1 ? out.background : out.late).push(r.url);
  }
  return out;
}

/** P2 (Q5): zone 1 draws the revised facades (-v2) of sala / sawan / krajok / tea (map-art-v5.js mapReviewArt), so the first-generation stations of the same names (img/map-v5/st-*-th.webp, ~5.4 MB)
 *  are fallbacks the renderer never reaches: they leave the blocking tier for the last one.  `own` = the exterior URLs the renderer resolves for the zone (town-startup.js townStartupAssets). */
export function moveUnusedStationsToLate(tiers, own) {
  const keep = new Set(own), unused = url => /^img\/(map-v5|theme-v4)\/st-[a-z]+-th\.webp$/.test(url) && !keep.has(url);
  return { critical:tiers.critical.filter(url => !unused(url)), background:tiers.background, late:[...tiers.late, ...tiers.critical.filter(unused)] };
}

export function createAssetQueue(load, lanes = 3, ready = new Set()) {
  const pending = new Map();
  async function one(url) {
    if (ready.has(url)) return;
    if (pending.has(url)) return pending.get(url);
    const task = (async () => {
      for (let attempt = 0; ; attempt++) {
        try { await load(url); ready.add(url); return; }
        catch (err) { if (attempt >= 1) throw err; }
      }
    })();
    pending.set(url, task);
    try { await task; } finally { pending.delete(url); }
  }
  return { missing: urls => [...new Set(urls)].filter(url => !ready.has(url)),
    async run(urls, progress = () => {}) {
    const list = [...new Set(urls)], failed = [];
    let next = 0, done = 0;
    progress({ done, total:list.length, failed:0 });
    await Promise.all(Array.from({ length:Math.min(lanes, list.length) }, async () => {
      while (next < list.length) {
        const url = list[next++];
        try { await one(url); } catch { failed.push(url); }
        progress({ done:++done, total:list.length, failed:failed.length });
      }
    }));
    return failed;
  } };
}

// Keep logical asset paths in resolvers and use the same HTTP URL for preloads and direct image requests.
const IMAGE_REVISIONS = [
  // FB13-AR1: border lords without ropes, chains or weapons - repainted under their old names
  [/^img\/z[1-4]-events\/cut-frontier-boss-(?:to-dais-(?:th|west|cyberhell|asia)-bound|released-(?:th|west)|punished-cyberhell)\.webp$/, 'fb13ar'],
  // 26 Dec: no leftover hand under the book when Yama scratches his head (zone 3), clean waist (zone 2)
  [/^img\/yama-animation-v1\/(?:asia|west)\/trial-scratch\.webp$/, 'ysc26'],
  // FB11-C5/C6: tall zone 2 souls repainted in SD proportions under their old names
  [/^img\/(?:z2-events|soul-poses)\/soul-(?:cupdealer|granary-sister)-asia(?:-profile|-cry-v1|-scared-v1)?\.webp$/, 'fb11c5'],
  [/^img\/soul-poses\/soul-satori-father-long-(?:cry|scared)-v1\.webp$/, 'sf1f'],
  // FB11: zone 2 scenes repainted under their old names (open court, no roof)
  [/^img\/z2-events\/cut-(?:ape-phantom-ledger|wukong-(?:arrives|flame|returns|yields)|satori-(?:ask|farewell)|guanyin-(?:descends|father))-asia\.webp$/, 'fb11'],
  [/^img\/talk\/halvar-west-normal\.webp$/, 'fb9pt3'],
  [/^img\/(?:West\/crew-boon-west-walk-v2|crew-combat-v1\/asia\/kan)\.webp$/, 'fb8c3'],
  [/^img\/crew-combat-v1\/(?:(?:asia|cyberhell)\/(?:plerng|kan)-idle|west\/(?:taan-idle|plerng-idle|boon)|th\/taan-idle)\.webp$/, 'fb8c2'],
  [/^img\/(?:zone-boss-cutscene|map-zone1\/v7r\/(?:r[12]-c8|zone1-terrain-v7-preview))\.webp$/, 'fb6c2'],
  [/^img\/(?:food-art\/canteen-asia|town-district\/house-left-two-asia-v3|frontier-courtyards\/asia\/zg2)\.webp$/, 'fb6c1'],
  [/^img\/verdict\/(?:th|asia|west|cyberhell)-(?:judge|hold)\.webp$/, 'fb5vc1'],
  [/^img\/(?:event-walk\/[^/]+|talk\/(?:merchant|boatman)-th-normal)\.webp$/, 'fb5a4'],
  [/cut-(?:orochi-(?:maul|reveal)|susanoo-descends|kusanagi-gift)-asia\.webp$/, 'fb6d4'],
  [/(?:orochi|susanoo|kusanagi).*\.webp$/, 'fb5k1'],
  [/^img\/z[234]-events\/icon-(?:ryujin-dew|cerberus-seal|jorm-coil|col-prajiad|col-medusa-mirror|immutable-record|patch-spare-key)\.webp$/, 'fb5s1'],
  [/^img\/(?:z1-events\/cut-sita-phantom-ledger-th|story-th-04)\.webp$/, 'fb5c6'],
  [/^img\/(?:ko-pose-v1\/foes\/)?mob-(?:tanee|krahang|pop)\.webp$/, 'fb5c5'],
  [/^img\/foe-combat-v1\/mob-(?:tanee|krahang|pop)\/(?:attack|group|heavy|ko)\.webp$/, 'fb5c5'],
  [/^img\/enemy-walk-vertical\/mob-(?:tanee|krahang)\.webp$/, 'fb5c5'],
  [/^img\/CyberHell\/(?:zone-boss|Boss Zone4)-cyberhell\.webp$/, 'fb5c5'],
  [/^img\/krajok-magic-mirror\.webp$/, 'fb5c2'],
  [/^img\/(?:boss-combat-v1\/th\/boss-tester|foe-combat-v1\/mob-pret2?\/idle)\.webp$/, 'f4b'],
  [/^img\/(?:summon\/(?:cut-kuman-golden-aegis|kuman-thong-icon)|guide\/guide-summon)\.webp$/, 'sd7'],
  [/^img\/(?:Asia\/(?:Boss Zone2-asia|zone-boss-asia(?:-walk-v1)?)|crew-walk-vertical\/asia\/zone-boss|West\/boss-tester-west)\.webp$/, 'sd5'],
  [/^img\/z1-events\/cut-khunphaen-gift-th\.webp$/, 'fb5-ev9c'],
  [/^img\/(?:z4-events\/char-(?:worker-)?lupin|summon\/(?:battle-(?:liangang|eirlin|lupin)|kuman-thong(?:-battle)?))\.webp$/, 'sd5'],
  [/^img\/boss-combat-v1\/(?:asia\/zone-boss|west\/boss-tester)(?:-group|-heavy|-ko)?\.webp$/, 'sd5'],
  [/^img\/(?:foe-combat-v1\/char-lupin\/(?:attack|heavy|ko)|summon-combat-v1\/kumanthong\/(?:attack|guard))\.webp$/, 'sd5'],
  [/^img\/team-combat-v1\/cyberhell\/(?:kan|boon)-ko\.webp$/, 'pg9'],
  [/^img\/team-combat-v1\/cyberhell\/(?:guard|taan|dam|plerng)-ko\.webp$/, 'pg8'],
  [/^img\/team-combat-v1\/west\/(?:plerng|kan|boon|dam)-ko\.webp$/, 'pg7'],
  [/^img\/team-combat-v1\/(?:asia\/(?:kan|boon)|west\/(?:guard|taan))-ko\.webp$/, 'pg6'],
  [/^img\/team-combat-v1\/(?:th\/kan|asia\/(?:taan|dam|plerng))-ko\.webp$/, 'pg5'],
  [/^img\/team-combat-v1\/th\/(?:taan|dam|plerng|boon)-ko\.webp$/, 'pg4'],
  [/^img\/team-combat-v1\/(?:west|cyberhell)\/(?:yama|nira)-ko\.webp$/, 'pg3'],
  [/^img\/team-combat-v1\/(?:asia\/(?:yama|nira|guard)|th\/(?:nira|guard))-ko\.webp$/, 'pg2'],
  [/^img\/(?:team|guide|summon)-combat-v1\/.+\.webp$/, 'pgc'],
  [/^img\/crew-combat-v1\/(?:asia\/taan(?:-idle)?|th\/guard|cyberhell\/(?:plerng|dam))\.webp$/, 'tv5r2'],
  [/^img\/skills-v1\/(?:asia|west|cyberhell)\/[^/]+-cut-01\.webp$/, 'tv5r2'],
  [/^img\/soul-poses\/(?:soul-[a-z-]+|(?:boy|girl)-[a-z]+)-(?:cry|scared)-v[12]\.webp$/, 'tv5r2'],
  [/^img\/(?:workers\/worker-(?:th-side-walk-v3|west-walk-meal-v4|(?:th|west)-sheet-v2)|worker-rig-v1\/(?:th|west)-walk)\.webp$/, 'tw3efix'],
  [/^img\/(?:workers\/worker-(?:asia|cyberhell)-(?:walk-meal-v4|sheet-v2)|worker-rig-v1\/(?:asia|cyberhell)-walk)\.webp$/, 'tw3d'],
  [/^img\/(?:yama-sword-weapons|yama-sword-v[34])\/[^/]+\.webp$/, 'dr1b1-sword'],
  [/^img\/(?:yama-(?:sword-)?rig-v1\/[^/]+|nira-rig-v1\/[^/]+\/[^/]+-hybrid)\.webp$/, 'dr1b1-rigs'],
  [/^img\/yama-animation-v1\/[^/]+\/(?:book-walk|sword-idle)\.webp$/, 'dr1b1-frames'],
  [/^img\/(?:ui|skills-v1\/icons)\/[^/]+\.webp$/, 'dr1b1-icons'],
  [/^img\/minigames\/sala-books-v2\.webp$/, 'dr1b1-sala'],
  [/^img\/map-v5\/st-[^/]+\.webp$/, 'dr1b2'],
  [/^img\/foe-combat-v1\/boss-hanuman-th\/(?:attack|heavy)\.webp$/, 'fa6afix'],
  [/^img\/(?:boss-combat-v1|foe-combat-v1|crew-combat-v1|ko-pose-v1|nira-idle-v1|soul-poses|soul-card-scared)\/.+\.webp$/, 'dr1b2'],
  [/^img\/yama-animation-v1\/[^/]+\/sword-hurt\.webp$/, 'dr1b2'],
  [/^img\/talk\/[^/]+\.webp$/, 'pt345'],   // TK1/PT2/PT3-5 (pt345: zones 2-4 + workers + west files re-compressed): half-body talk portraits - a drawing that overwrites a placeholder changes this id (tk1 -> pt2: PT2 replaced the 4 yama/nira test pictures) (not in the preload catalog; loaded when a talk opens)
  [/^img\/(?:Asia|West|CyberHell)\/(?:crew-guard-[^/]+|boss-(?:frontier|tester)-[^/]+)-cutscene(?:-[^/]+)?\.webp$/, 'dr1b2'],
  [/^img\/(?:CyberHell\/hero-yama-cyberhell-[^/]+-cutscene|hero-yama-cyberhell-[^/]+-cutscene-v[234])\.webp$/, 'dr1b2'],
  [/^img\/(?:z3-events\/cut-(?:cerberus-howl|jormungandr-tide)-west|z4-events\/cut-(?:phantom404-delete|scammer-phishing)-cyberhell)\.webp$/, 'dr1b2'],
];
export function revisedImageUrl(path) {
  if (/^img\/z2-events\/soul-satori-father-asia(?:-profile)?\.webp$/.test(path)) return 'img/z2-events/soul-satori-father-long.webp';
  const fatherPose = /^img\/(?:z2-events|soul-poses)\/soul-satori-father-asia-(cry|scared)-v1\.webp$/.exec(path);
  if (fatherPose) path = `img/soul-poses/soul-satori-father-long-${fatherPose[1]}-v1.webp`;
  if (/^img\/z2-events\/soul-guanyin-father-asia(?:-profile)?\.webp$/.test(path)) return 'img/z2-events/soul-guanyin-father-asia.webp?v=spirit27';
  const revision = IMAGE_REVISIONS.find(([pattern]) => pattern.test(path));
  return revision ? `${path}?v=${revision[1]}` : path;
}
export const MAGIC_MIRROR_URL = revisedImageUrl('img/krajok-magic-mirror.webp');

// Cache name follows the catalog version, so a bumped version never serves overwritten files from an old cache.
const IMAGE_CACHE_PREFIX = 'avegee-images-';
let IMAGE_CACHE = IMAGE_CACHE_PREFIX + 'unversioned';
export function useImageCacheVersion(version) {
  IMAGE_CACHE = IMAGE_CACHE_PREFIX + version;
  if (!globalThis.caches) return Promise.resolve();
  // Drop every older avegee-images-* cache; failures are harmless (storage is only an optimisation).
  return caches.keys().then(keys => Promise.all(keys
    .filter(k => k.startsWith(IMAGE_CACHE_PREFIX) && k !== IMAGE_CACHE).map(k => caches.delete(k)))).catch(() => {});
}
/** โหลดเบื้องหลัง: ดึงไฟล์ลง HTTP cache + Cache Storage โดยไม่ถอดรหัสภาพ (ไม่กินเฟรม) — ภาพจะถอดรหัสตอนถูกใช้จริง */
export async function warmImage(url, timeoutMs = 45000) {
  if (typeof window === 'undefined' || !globalThis.caches || !/^img\//.test(url)) return loadImage(url, timeoutMs);
  url = revisedImageUrl(url);
  let cache;
  try { cache = await caches.open(IMAGE_CACHE); if (await cache.match(url)) return; } catch { cache = null; }
  const fetched = await fetchWithTimeout(url, {}, timeoutMs);
  try {
    if (!fetched.response.ok) throw new Error('image unavailable');
    const copy = fetched.response.clone();
    await fetched.response.arrayBuffer();     // อ่านจนจบ ให้ HTTP cache ได้ไฟล์ครบ
    try { await cache?.put(url, copy); } catch {}
  } finally { fetched.release(); }
}
const fileOf = new Map();   // blob: address -> the picture file it was made from
/** The bytes of the file behind a loaded <img>, or null. loadImage gives its pictures a blob: address and takes it back once they are decoded, so that
 *  address cannot be fetched: the file is read from the image cache (or over HTTP) by its own name. */
export async function imageBytes(image) {
  const src = image.currentSrc || image.src, file = fileOf.get(src) || src;
  if (typeof fetch !== 'function' || (file === src && src.startsWith('blob:'))) return null;
  try {
    const kept = file !== src && globalThis.caches ? await (await caches.open(IMAGE_CACHE)).match(file) : null;
    const response = kept || await fetch(file);
    return response.ok ? await response.blob() : null;
  } catch { return null; }
}
export async function loadImage(url, timeoutMs = 30000, onLoaded = null) {
  if (globalThis.location?.protocol === 'avegee:' && /^img\//.test(url)) {
    return decodeImage(url, timeoutMs, onLoaded);
  }
  url = revisedImageUrl(url);
  let cachedUrl, cache;
  // Unsupported/disabled storage falls back to normal HTTP image caching.
  if (typeof window !== 'undefined' && globalThis.caches && /^img\//.test(url)) {
    try {
      cache = await caches.open(IMAGE_CACHE);
      let response = await cache.match(url);
      if (!response) {
        const fetched = await fetchWithTimeout(url, {}, timeoutMs);
        try {
          if (!fetched.response.ok) throw new Error('image unavailable');
          response = new Response(await fetched.response.blob(), {headers:fetched.response.headers});
          try { await cache.put(url,response.clone()); } catch {}
        } finally { fetched.release(); }
      }
      cachedUrl = URL.createObjectURL(await response.blob());
      fileOf.set(cachedUrl, url);
    } catch { cache = null; }
  }
  try { return await decodeImage(cachedUrl || url, timeoutMs, onLoaded); }
  catch (error) {
    // A truncated response can survive both the HTTP cache and Cache Storage.
    // Evict it, then make one real network request with a cache-busting query and
    // decode that response before giving up. This keeps the town from opening on
    // a black canvas after an interrupted deploy/download.
    try { await cache?.delete(url); } catch {}
    if (cachedUrl && /^img\//.test(url)) {
      const retry = `${url}${url.includes('?') ? '&' : '?'}recover=${Date.now()}`;
      return decodeImage(retry, timeoutMs, onLoaded);
    }
    throw error;
  }
  finally { if (cachedUrl) URL.revokeObjectURL(cachedUrl); }
}
function decodeImage(url, timeoutMs, onLoaded) {
  return new Promise((resolve, reject) => {
    const im = new Image();
    const timer = setTimeout(() => finish(new Error('image timeout')), timeoutMs);
    let ended = false;
    function finish(error) {
      if (ended) return;
      ended = true; clearTimeout(timer); im.onload = im.onerror = null;
      if (error) { im.src = ''; reject(error); } else resolve(im);
    }
    im.onerror = () => finish(new Error('image unavailable'));
    im.onload = async () => {
      try { onLoaded?.(); if (im.decode) await im.decode(); finish(); }
      catch (error) { finish(error); }
    };
    im.src = url;
  });
}
