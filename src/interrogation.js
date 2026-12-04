/** Pure courtroom rules. Trait colors describe behavior, never guilt or sentence severity. */
const traits=Object.freeze({
  concealing:Object.freeze({key:'concealing',icon:'🔮',label:'ปิดบังความจริง',color:'#b78ae5',keeper:'kan'}),
  resisting:Object.freeze({key:'resisting',icon:'🔥',label:'ดื้อและต่อต้าน',color:'#ef7777',keeper:'plerng'}),
  accepting:Object.freeze({key:'accepting',icon:'🍃',label:'ยอมรับและพร้อมแก้ไข',color:'#83ca96',keeper:'boon'}),
});
/** Which colour a keeper is suited to (taan / dam are deliberately not tied to a colour). */
export const traitForKeeper=k=>Object.values(traits).find(t=>t.keeper===(k==='pleng'?'plerng':k))||null;
/** Plerng burns 2 food per warrant — below that he cannot take one (FB2-v3: the team page now says so too). */
export const PLERNG_WARRANT_FOOD=2;
export const KAN_SUPPORT=Object.freeze({mpCost:4,moraleCost:4,cooldownMs:30_000});
const roles=Object.freeze({
  taan:Object.freeze({key:'taan',name:'ทัณฑ์ · คุมงานเป็นระเบียบ',
    benefit:'หากตัดสินถูกและงานลงทัณฑ์จบ ระเบียบเมือง +2',
    cost:'ต้องคุมจนจบ จึงไม่ว่างไปสร้างหรือซ่อมอาคาร'}),
  boon:Object.freeze({key:'boon',name:'บุญ · ช่วยลดกรรม',
    benefit:'หากตัดสินถูกและงานลงทัณฑ์จบ กรรมของยามา −1',
    cost:'ใช้เวลาลงทัณฑ์เพิ่ม 20% และไม่ว่างช่วยพักฟื้น'}),
  plerng:Object.freeze({key:'plerng',name:'เพลิง · ปราบความดื้อ',
    benefit:'คุมวิญญาณต่อต้านโดยไม่เสียเวลาจากการขัดขืน หากตัดสินถูกจะเข็ด แต่ไม่รับรองว่าสำนึก',
    cost:'ใช้เสบียงเพิ่ม 2 ห่อต่อหมาย ไม่มีการสุ่มบวกโทษหรือกรรม'}),
  dam:Object.freeze({key:'dam',name:'ดำ · คุมงานหมู่',
    benefit:'เมื่อมีคนงานช่วยถึงสถานีจริงและมีวิญญาณอย่างน้อย 2 ดวง งานคุมของดำเร็วขึ้นอีก 25%',
    cost:'ต้องมีคนงานมาช่วยจริง คนงานคนนั้นจะไม่ว่างเก็บวัสดุหรือซ่อมอาคาร'}),
  kan:Object.freeze({key:'kan',name:'กานต์ · เปิดความจริง',
    benefit:'ก่อนออกหมาย ช่วยเปิดข้อเท็จจริง 1 ประเด็น รวมเหตุบรรเทาโทษ หากคุมทัณฑ์ถูกต้องจนจบ เตรียมเบาะแสได้ 1 ครั้ง สะสมสูงสุด 3 ครั้ง',
    cost:'การขอเบาะแสใช้พลังเวท 4 และกำลังใจ 4 พักพลัง 30 วินาที ใช้เบาะแสที่เตรียมไว้แทนพลังเวทได้ แต่ยังเสียกำลังใจและพักพลัง',...KAN_SUPPORT}),
});
const keyOf=k=>k==='pleng'?'plerng':typeof k==='string'&&k?k:'ordinary';
const ordinary=Object.freeze({key:'ordinary',name:'ผู้คุม · คุมงานตามปกติ',benefit:'คุมงานได้ตามปกติ',cost:'ใช้กำลังใจและเสบียงตามปกติ'});
export function keeperRole(k){return roles[keyOf(k)]||ordinary;}

/** Internal identifiers only. Never pass this list to a public role/impact preview. */
export function hiddenIssues(soul){
  const issues=[];
  for(const [index,d]of (Array.isArray(soul?.deeds)?soul.deeds:[]).entries())
    if(d&&(d.known!==true||d.visible===false))issues.push({kind:'deed',index});
  for(const [index,m]of (Array.isArray(soul?.merits)?soul.merits:[]).entries())
    if(m?.fake===true&&m.exposed!==true)issues.push({kind:'merit',index});
  if(typeof soul?.secret==='string'&&soul.secret.trim()&&soul.secretSeen!==true)issues.push({kind:'secret'});
  return issues;
}

/** Mutates only the single selected issue. The caller records/announces the returned line. */
export function revealOneIssue(soul){
  const issue=hiddenIssues(soul)[0];if(!issue)return null;
  let text;
  if(issue.kind==='deed'){
    const d=soul.deeds[issue.index];d.known=true;d.visible=true;
    text=`🔮 กานต์เปิดข้อเท็จจริงหนึ่งประเด็น — ${d.t||'ข้อเท็จจริงในสำนวน'}`;
  }else if(issue.kind==='merit'){
    const m=soul.merits[issue.index];m.exposed=true;
    text=`🔮 กานต์ตรวจคำอ้างหนึ่งประเด็น — “${m.t||'บุญที่อ้าง'}” เป็นเรื่องแต่งขึ้น`;
  }else{
    soul.secretSeen=true;text=`🔮 กานต์เปิดข้อเท็จจริงหนึ่งประเด็น — ${soul.secret}`;
  }
  return {kind:'truth',text};
}

// Owner-reviewed Eastern cases explicitly use these testimony styles.
const reviewedTestimony = Object.freeze({ A10:'concealing', A15:'resisting', A16:'concealing' });

/** Trait distribution rule (P2). Everything is read from the case data a soul carries on entering court —
 *  never from evidence the player has since uncovered — so the colour is the same before and after questioning.
 *  Priority: ดื้อ (แดง) → ปิดบัง (ม่วง) → ปฏิเสธเสียงแข็ง (แดง) → ยอมรับ (เขียว). */
export const TRAIT_RULE=Object.freeze({heavyHidden:5,hardDenial:5});
export const TRAIT_KEYS=Object.freeze(Object.keys(traits));
const heavyHiddenOf=(deeds,hiddenFlag)=>(Array.isArray(deeds)?deeds:[]).filter(hiddenFlag).reduce((m,d)=>Math.max(m,Number(d?.w)||0),0);
/** `def` = the hand-written case definition (cases.js) when the soul came from one; it is the only source that still
 *  remembers which deeds were hidden once the player has opened them (old saves). */
export function traitKeyFor(soul,def=null){
  const s=soul||{},kind=def?.kind??s.kind;
  const hiddenDeeds=def?(def.hidden||[]):(s.deeds||[]).filter(d=>d&&d.known===false);
  const merits=def?(def.merits||[]):(s.merits||[]);
  const secret=def?def.secret:s.secret;
  const resist=def?def.resist:s.resist,calm=def?def.calm:s.calm;
  const pure=def?(kind==='innocent'||kind==='deva'):s.pure;
  const denies=def?(Array.isArray(def.claims)&&def.claims.some(l=>l?.kind==='deny')):false;
  if(resist&&!calm&&!pure)return 'resisting';
  if(def && reviewedTestimony[def.k])return reviewedTestimony[def.k];
  if(merits.some(m=>m?.fake===true)||(typeof secret==='string'&&secret.trim())||heavyHiddenOf(hiddenDeeds,()=>true)>=TRAIT_RULE.heavyHidden)return 'concealing';
  const deniesNow=denies||(Array.isArray(s.lines)&&s.lines.some(l=>l?.kind==='deny'));
  const seenDeeds=def?(def.seen||[]):(s.deeds||[]).filter(d=>d&&d.known!==false);
  const heaviestSeen=seenDeeds.reduce((m,d)=>Math.max(m,Number(d?.w)||0),0);
  if(kind==='twist'&&deniesNow&&heaviestSeen>=TRAIT_RULE.hardDenial)return 'resisting';   // hand-written cases: a hard denial of the heaviest charge
  if(!kind&&!pure&&!s.hard&&!!s.denied)return 'resisting';   // generated cases: denied the heaviest charge on entry
  return 'accepting';
}
/** Keep saved colours and apply the owner's revised styles to the three Eastern cases. */
export function lockSoulTrait(soul,def=null){
  if (!soul || typeof soul !== 'object') return soul;
  if ((def && reviewedTestimony[def.k]) || !(soul.traitKey in traits)) soul.traitKey=traitKeyFor(soul,def);
  return soul;
}
/** Locked at court entry (`soul.traitKey`); a soul that was never locked reads the same rule without storing it. */
export function spiritTrait(soul){
  return traits[soul?.traitKey]||traits[traitKeyFor(soul)];
}

const resistingLines = [
  'ข้าจะพูดให้ชัด ข้าไม่รับข้อกล่าวหาของท่าน',
  'จะถามอีกกี่ครั้งก็เหมือนเดิม เรื่องนี้ไม่ใช่ฝีมือข้า',
  'ข้าไม่กลัวตราของศาล ใครกล่าวหาก็ให้มาพูดต่อหน้าข้า',
  'ถ้าท่านคิดว่ารู้เรื่องทั้งหมด ก็เอาหลักฐานออกมา',
];
const concealingLines = [
  'มีคนจำผิดแล้ว เรื่องในสำนวนไม่เกี่ยวกับข้า',
  'เรื่องนั้นข้าเพิ่งได้ยินจากท่านเหมือนกัน',
  'ท่านถามผิดคนแล้ว ข้าไม่มีส่วนกับเรื่องที่เขาเล่า',
  'คำให้การเดิมของข้าตรงทุกอย่าง ข้าไม่มีอะไรจะเพิ่ม',
];
const confession = deed => `ข้ายอมรับว่าข้า${deed.t}`;
const knownWrongdoing = soul => (soul.deeds || []).filter(deed => deed.known && Number(deed.w) > 0);

export function soulTestimonyLine(soul, line) {
  if (soul.pure || soul.storyHearing || (reviewedTestimony[soul.case] && !soul.back)) return line.t;
  const trait = spiritTrait(soul).key;
  if (trait !== 'accepting') {
    if (line.kind === 'deny' || line.kind === 'boast') return line.t;
    const lines = trait === 'resisting' ? resistingLines : concealingLines;
    return lines[(line.i || 0) % lines.length];
  }
  if (line.kind === 'plea') return line.t;
  const linked = soul.deeds?.[line.deedIndex];
  if (linked && !linked.known) return 'ข้ายังมีเรื่องที่ต้องรับผิดอีก ขอให้ท่านฟังข้าให้จบ';
  const known = knownWrongdoing(soul);
  const deed = linked || known.find(entry => line.t.includes(entry.t));
  if (deed && Number(deed.w) > 0) return confession(deed);
  if (line.kind === 'deny') return known[0] ? confession(known[0]) : 'ข้าจะเล่าตามที่เกิดขึ้นทุกอย่าง';
  const truthful = [
    'เรื่องที่เกิดขึ้นเป็นความรับผิดของข้า',
    'ถ้าคำให้การยังมีส่วนที่ไม่ครบ ข้าจะตอบให้หมด',
    'ข้าเสียใจกับสิ่งที่ทำและพร้อมรับคำตัดสิน',
    'ข้าพร้อมให้ท่านตรวจทั้งสิ่งที่ข้าทำและผลที่เกิดขึ้น',
  ];
  return truthful[(line.i || 0) % truthful.length];
}

export function soulTestimonyLog(soul) {
  const log = soul.said || [];
  if (soul.pure || soul.storyHearing || !soul.lines?.length) return log;
  const trait = spiritTrait(soul).key;
  const existing = log[0];
  if (existing?.kind === 'deny' || existing?.kind === 'confess') {
    const deed = knownWrongdoing(soul)[0];
    const text = trait === 'accepting' ? deed ? confession(deed) : 'ข้าพร้อมเล่าเรื่องทั้งหมดตามจริง'
      : trait === 'resisting' ? 'ข้าไม่กลัวคำถามของท่าน ข้าไม่ยอมรับข้อกล่าวหาพวกนี้'
      : 'เรื่องที่กล่าวหามาไม่เกี่ยวกับข้า มีคนจำผิดแน่';
    return [{ kind:trait === 'accepting' ? 'confess' : 'deny',text }, ...log.slice(1)];
  }
  return log;
}

/** Operational bonuses cannot turn a wrong destination or excessive/short sentence into justice. */
export function justiceCorrect(verdict){
  if(!verdict||typeof verdict!=='object')return false;
  if(verdict.heaven===true)return verdict.right===true;
  const destination=typeof verdict.destinationCorrect==='boolean'?verdict.destinationCorrect:verdict.tham===100;
  return destination&&verdict.short===0&&verdict.over===0;
}

/** A JSON-safe immutable assignment snapshot, with no hidden crime, answer, count or verdict. */
export function keeperWorkPlan(soul,keeperK){
  const keeper=keyOf(keeperK),trait=spiritTrait(soul).key,punishment=soul?.pure!==true;
  return Object.freeze({version:1,keeper,trait,
    speedMultiplier:keeper==='boon'?1/1.2:1,
    foodCost:keeper==='plerng'?2:0,
    completionOrder:keeper==='taan'&&punishment?2:0,
    completionKarma:keeper==='boon'&&punishment?-1:0,
    requiresJustice:true,
    resistanceControl:keeper==='plerng'&&trait==='resisting'&&punishment,
    crowdSupport:keeper==='dam',
  });
}
