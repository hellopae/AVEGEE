// Visual sizes only. Navigation radii, combat stats and authored feet stay unchanged.
export const CHARACTER_SCALE = Object.freeze({yama:.80, adult:1, nira:.95, guard:1.25, worker:1});
// PG-S2: one standing height for the dash, casts and clones, independent of the art.
export const SUMMON_GROUPS = Object.freeze({
  adult: Object.freeze(['eirlin', 'musashi', 'lupin']),
  hanuman: Object.freeze(['hanuman', 'wukong', 'yomathat', 'liangang', 'thor', 'lucifer']),
  yama: Object.freeze(['kumanthong']),
  giant: Object.freeze(['ryujin', 'jormungandr']),
});
// Fit children and adults first. Enlarging anyone here would shrink the whole party.
export const SUMMON_SCALE = Object.freeze(Object.fromEntries(SUMMON_GROUPS.yama.map(k=>[k, CHARACTER_SCALE.yama])));
const actorKind = (key='adult') => key.replace(/^.*:/,'').replace(/^crew-/,'');
export function characterScale(key='adult') {
  const kind=actorKind(key);
  if(kind.startsWith('summon-'))return SUMMON_SCALE[kind.slice(7)] ?? CHARACTER_SCALE.adult;
  return CHARACTER_SCALE[kind] ?? CHARACTER_SCALE.adult;
}
// Multipliers relative to each renderer's town-sized adult reference.
export const ROUTE_CHARACTER_SCALE = Object.freeze({'th:asia':.80,'asia:west':.80,'west:cyberhell':.75});
export const routeCharacterScale = route => ROUTE_CHARACTER_SCALE[route] ?? .80;
export const mapActorHeight = (key, adultHeight=82) => adultHeight*characterScale(key);
/** Q3: คนงานบนแผนที่ต้องสูง (ที่ตามองเห็น) เท่ายามา — ภาพคนงานเต็มช่อง ~95% ของความสูงช่อง (วัดจาก alpha ของ sheet ทั้ง 4 โซน)
 *  ส่วนยามาถูก fit ให้ความสูงที่เห็น = ความสูงที่วาดพอดี · CHARACTER_SCALE.worker ไม่แตะ (ใช้ลำดับขนาดของทีม/ห้อง) */
export const WORKER_MAP_FILL = .95;
/** Pae 10 Nov: the worker's height WITHOUT the hat should equal Yama's height without the crown, or else 90% of Yama.  The hat + horns cover the whole head in all four
 *  worker sheets, so the head line cannot be measured: the allowed fallback is used, worker visible height = 90% of Yama's visible height (all 4 zones). */
export const WORKER_HEIGHT_VS_YAMA = .90;
export const mapWorkerHeight = (adultHeight=82) => mapActorHeight('yama', adultHeight)*WORKER_HEIGHT_VS_YAMA/WORKER_MAP_FILL;

/** FB3-BT7 (owner 26 Nov: "Boon looks a little too big, make him smaller"): a battle-only trim on top of CHARACTER_SCALE, so the map / rooms / cutscenes keep Boon's size.
 *  Boon's drawing is the widest of the team (lotus, robe, horns), so at the same visible height he reads bigger than Plerng / Kan: 7 % shorter on the battle stage. */
export const BATTLE_TRIM = Object.freeze({ boon:.93, nira:.9 });
export const battleTrim = (key='adult') => BATTLE_TRIM[actorKind(key)] ?? 1;

/** B1-BT6 (owner 3 Dec, outlines drawn on b1 / b2 / b4: "make Yomathat and Hanuman bigger like the picture"): a battle-only enlargement applied AFTER the team fit below, on top of CHARACTER_SCALE.
 *  It must not go into the fit's `.96 / characterScale` term (a teammate over 1.04 shrinks EVERYBODY, as the Guard's 1.25 does) - so the rest of the team keeps its size and only these two grow.
 *  Measured from the outlines against the picture they surround: Yomathat ~1.3x, Hanuman ~1.78x. Key = the squad member's crew key (`guide`, `summon-<helper>`). */
const groupBoost = (keys, boost) => Object.fromEntries(keys.map(k=>['summon-'+k, boost]));
export const BATTLE_BOOST = Object.freeze({
  guide:1.3,
  ...groupBoost(SUMMON_GROUPS.adult, 1),
  ...groupBoost(SUMMON_GROUPS.hanuman, 1.78),
  ...groupBoost(SUMMON_GROUPS.yama, 1),
  ...groupBoost(SUMMON_GROUPS.giant, 2.8),
});
export function battleBoost(key='adult') {
  const kind = actorKind(key);
  return BATTLE_BOOST[kind] ?? (kind.startsWith('summon-') ? BATTLE_BOOST['summon-hanuman'] : 1);
}

/** One uniform fit preserves hierarchy and the existing perspective formation's envelope.
 * The previous largest companion was .96 of the hero reference. Never enlarge that
 * footprint: shrinking to the horizontal slot gap would make phone parties unreadable.
 */
export function fitAllySizes(referenceHeight, actors, slots, bounds) {
  // FB2-v2 (Pae 13 Nov: "บุญตัวใหญ่ไปนิด ปรับลงให้เท่าเพลิง"): the perspective slots gave the teammate nearer the camera +3 % (.94 -> 1.0 over the
  // row), so two same-size crew looked different. Every teammate now uses the smallest teammate slot scale; Yama keeps his own slot.
  const crewScale=Math.min(...slots.filter((_,i)=>actors[i]?.key!=='yama').map(s=>s.scale));
  const slotScale=i=>actors[i].key==='yama'||!Number.isFinite(crewScale)?slots[i].scale:crewScale;
  const sizes=actors.map((a,i)=>{
    const h=referenceHeight*characterScale(a.key)*battleTrim(a.key)*slotScale(i)/a.box.h;
    return {h,w:h*a.aspect};
  });
  let fit=Math.min(1,...actors.map(a=>.96/characterScale(a.key)));
  sizes.forEach((s,i)=>{
    const box=actors[i].box,slot=slots[i];
    fit=Math.min(fit,(slot.y-bounds.height*.08)/(box.h*s.h),(bounds.width-slot.x-4)/(box.w*s.w));
  });
  fit=Math.max(.01,Math.min(1,fit));
  // Yama has a different perspective scale. Match his visible body after the
  // shared fit, keeping each summon in its own slot with its own aspect ratio.
  const hero=actors.findIndex(a=>a.key==='yama');
  return sizes.map((s,i)=>{
    const {key,box,aspect}=actors[i];
    const kind=actorKind(key);
    if(hero>=0 && kind.startsWith('summon-') && SUMMON_GROUPS.yama.includes(kind.slice(7))){
      const h=sizes[hero].h*actors[hero].box.h*fit/box.h;
      return {h,w:h*aspect};
    }
    const boost=battleBoost(kind);
    return {h:s.h*fit*boost,w:s.w*fit*boost};
  });
}
