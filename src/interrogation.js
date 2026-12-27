import { voice } from './data.js';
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

/** The file examiner's post carries another name in each zone (กานต์ / ซาโตริ / ซิบิล / ไซเฟอร์). */
export const CLUE_HOLDER=Object.freeze({th:['กานต์','Kan'],asia:['ซาโตริ','Satori'],west:['ซิบิล','Sibyl'],cyberhell:['ไซเฟอร์','Cipher']});
/** A clue line of the record under this zone's name - also for lines an older save wrote with the Zone 1 name. */
export function clueText(text,zone='th'){
  const [th,en]=CLUE_HOLDER[zone]||CLUE_HOLDER.th;
  return String(text).replace(/^(🔮 )กานต์/,`$1${th}`).replace(/^(🔮 )Kan\b/,`$1${en}`);
}

// Shared with the display lookup. The log itself always stores the Thai wording.
export const clueFact='🔮 {name}เปิดข้อเท็จจริงหนึ่งประเด็น — {fact}';
export const clueMerit='🔮 {name}ตรวจคำอ้างหนึ่งประเด็น — “{merit}” เป็นเรื่องแต่งขึ้น';

/** Mutates only the single selected issue. The caller records/announces the returned line. */
export function revealOneIssue(soul,zone='th'){
  const issue=hiddenIssues(soul)[0];if(!issue)return null;
  const name=(CLUE_HOLDER[zone]||CLUE_HOLDER.th)[0];
  const factLine=fact=>clueFact.replace('{name}',name).replace('{fact}',()=>fact);
  let text;
  if(issue.kind==='deed'){
    const d=soul.deeds[issue.index];d.known=true;d.visible=true;
    text=factLine(d.t||'ข้อเท็จจริงในสำนวน');
  }else if(issue.kind==='merit'){
    const m=soul.merits[issue.index];m.exposed=true;
    text=clueMerit.replace('{name}',name).replace('{merit}',()=>m.t||'บุญที่อ้าง');
  }else{
    soul.secretSeen=true;text=factLine(soul.secret);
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
  'จะจดก็จดไป แต่เว้นที่ไว้ให้คำของ{i}ด้วย',
  'ใครเป็นคนเล่าเรื่องนี้ให้ท่านฟัง ขอให้เขามายืนตรงนี้ด้วย',
  'อ่านช้า ๆ ทีละข้อสิท่าน รีบอ่านอย่างนั้นจะให้ทักตรงไหนทัน',
  'คำเดียวที่{i}ทัก ทำไมคนจดถึงข้ามไปเสียล่ะ',
  'นิราวางสำนวนลงก่อนเถอะ {i}พูดกับท่านอยู่',
  'รู้ไหมว่า{i}รอฟังอะไรอยู่ คำของคนที่อยู่ตรงนั้นจริง ๆ',
  'ถ้า{i}พยักหน้าแค่เพราะอยากกลับ ท่านจะเอาไปนับว่าจริงหรือ',
  'ท่านถามมาสองเรื่องในคำเดียว จะให้ตอบเรื่องไหนก่อน',
  'เดี๋ยวก่อน ใครพูดว่า “ตั้งใจ” คำนั้นไม่ได้ออกจากปาก{i}',
  'ขออ่านบรรทัดเมื่อกี้อีกที {i}ติดใจอยู่คำหนึ่ง',
  'ตราศาลประทับได้บนกระดาษ จะให้ประทับลงบนปาก{i}ด้วยหรือ',
  'ฟังจนจบก่อนสิท่าน ปลายปากกาของนิราจ่ออยู่แล้ว',
];
const concealingLines = [
  'คราวนั้นหรือ… ท่านหมายถึงคราวไหนนะ{i}กลัวจะเล่าคนละเรื่อง',
  'ที่จำได้แม่นคือหลังจากนั้น ส่วนก่อนหน้านั้นมันเลือน ๆ',
  'คำที่นิราอ่านฟังดูคุ้นอยู่ จะให้ยืนยันตอนนี้ก็เร็วไป',
  'ขอให้อ่านท่อนท้ายก่อน เผื่อ{i}จะนึกต้นเรื่องออก',
  'มีเรื่องอื่นในเล่มด้วยนี่ท่าน จะถามแต่หน้านี้หรือ',
  'ถ้าถามว่ารู้จักไหม ก็รู้จัก แต่รู้จักกับรู้เห็นมันคนละอย่าง',
  'ตอนนั้นใคร ๆ ก็เล่ากันอย่างนี้ {i}แยกไม่ออกแล้วว่าฟังมาจากใคร',
  'ขอตอบเฉพาะที่ท่านถามดีกว่า เดี๋ยวจะพาคนอื่นเดือดร้อน',
  'ที่เล่าไปเมื่อครู่เป็นส่วนที่{i}จำได้ ส่วนที่เหลือ… ขอคิดก่อน',
  'นิราลองอ่านวันให้ฟังอีกทีสิ บางที{i}อาจจำสลับกัน',
  'ฟังจากปาก{i}คงได้เท่าที่ท่านจดไว้แล้วล่ะ',
  'ถ้าจะจดชื่อใครเพิ่ม ขอให้เว้นชื่อ{i}ไว้ก่อนจนกว่าจะถามคนอื่น',
];
// A procedural witness can react to the subject already visible in the dossier.
const subjectReplies = {
  kong: ['ท่านปิดชื่อในบัญชีไว้ก่อน แล้วให้คนกล่าวหาชี้เองว่าเงินถึงมือใคร', 'ตัวเลขพวกนี้{i}จำไม่แม่น ให้พูดคร่าว ๆ จะได้ไหม'],
  kam: ['เรื่องในบ้าน ถ้าจะฟังเขาก็ต้องฟัง{i}จนจบเหมือนกัน', 'ตอนนั้นเราคุยกันไว้ยังไงหรือ… เรื่องนี้ให้เจ้าตัวเล่าเองดีกว่า'],
  kha: ['เอาคำคนที่เห็นกับตามาอ่าน คนที่ได้ยินทีหลังจะไปรู้อะไร', 'จำได้ว่าตกใจกันหมด ใครยืนตรงไหนบ้าง{i}เรียงให้ท่านฟังไม่ถูกแล้ว'],
  pak: ['อ่านทั้งประโยคสิท่าน ตัดมาแค่ครึ่งเดียวใครก็เสียคน', 'คำมันผ่านมาหลายปากแล้วนะท่าน {i}เองยังจำถ้อยคำเป๊ะ ๆ ไม่ได้'],
  mao: ['กลิ่นเหล้าอย่างเดียวบอกได้ด้วยหรือว่าใครทำอะไร', 'จำช่วงหัวค่ำได้ดีทีเดียว ท่านเริ่มถามจากตรงนั้นก่อนได้ไหม'],
  bian: ['เรื่องของใครก็ให้คนนั้นมาพูด อย่าเอาคำคนอื่นมาแทนเขา', 'ตอนนั้น{i}นึกว่าเขาไม่ถือสา เขาเล่าให้ท่านฟังอีกอย่างหรือ'],
  akata: ['คนในบ้านยังพูดกันไม่จบ คนนอกชิงเขียนสำนวนเสียแล้ว', 'ถ้าถามเรื่องที่บ้าน {i}จำแต่วันที่เรายังคุยกันดี ๆ ได้ชัด'],
};
const admissionLines = [
  '{i}ยอมรับ เรื่อง{d}เป็นฝีมือ{i}เอง',
  'เรื่อง{d} จดตามนั้นได้เลย{p} คราวนี้{i}จะไม่หลบตาแล้ว',
  'ตอนทำ{i}หาเหตุผลเข้าข้างตัวเองได้สารพัด พอมาฟังคำว่า “{d}” ถึงรู้ว่ามันฟังยังไง',
  'นิราอ่านถูกแล้ว{p} เรื่อง{d}ไม่ต้องแก้สักคำ',
  'ถ้าจะให้เล่าตรง ๆ {i}เป็นคนทำเอง{p} เรื่อง{d}',
  'ตอนมีคนถามเรื่อง{d} {i}เคยเดินหนี วันนี้จะนั่งตอบตรงนี้',
  'เรื่อง{d}นี่แหละที่{i}อยากพูดก่อน มันค้างอยู่ในใจมานาน',
  'ขอให้ลงชื่อ{i}กำกับไว้ตรงเรื่อง{d} คนอื่นไม่ต้องรับแทน',
];
function testimony(soul, pool, slot = 0, deed, format) {
  const offset = 5 * Math.abs(Number(soul.id) || 0) + (soul.case || '').length;
  const template=pool[(offset + slot) % pool.length];
  if (deed && format) return format(voice(template,soul.sex),voice(deed.t||'',soul.sex));
  return voice(template.replace('{d}', () => deed?.t || ''), soul.sex);
}
const knownWrongdoing = soul => (soul.deeds || []).filter(deed => deed.known && Number(deed.w) > 0);

export function soulTestimonyLine(soul, line, format) {
  if (soul.pure || soul.storyHearing || (soul.case && !soul.back) || line.kind === 'plea') return line.t;
  const trait = spiritTrait(soul).key;
  if (trait !== 'accepting') {
    if (line.kind !== 'solid') return line.t;
    const firstSolid = soul.lines?.find(entry => entry.kind === 'solid');
    const subject = soul.deeds?.find(d => d.known && d.visible !== false && subjectReplies[d.s]);
    if (subject && firstSolid?.i === line.i) return voice(subjectReplies[subject.s][trait === 'resisting' ? 0 : 1], soul.sex);
    return testimony(soul, trait === 'resisting' ? resistingLines : concealingLines, line.i || 0);
  }
  if (line.kind !== 'deny') return line.t;
  const linked = soul.deeds?.[line.deedIndex];
  if (linked && !linked.known) return voice('{i}ยังเล่าไม่หมด ขอเวลารวบรวมใจก่อน{p}', soul.sex);
  const deed = linked || knownWrongdoing(soul)[0];
  return deed ? testimony(soul, admissionLines, line.i || 0, deed, format) : voice('{i}จะเล่าตามที่เกิดขึ้นทุกอย่าง{p}', soul.sex);
}

export function soulTestimonyLog(soul, format) {
  const log = soul.said || [];
  if (soul.pure || soul.storyHearing || !soul.lines?.length || (soul.case && !soul.back)) return log;
  const trait = spiritTrait(soul).key;
  if (log[0]?.kind === 'deny' || log[0]?.kind === 'confess') {
    if (trait !== 'accepting' && log[0].kind === 'deny') return log;
    const deed = knownWrongdoing(soul)[0];
    const text = trait === 'accepting' ? deed ? testimony(soul, admissionLines, 4, deed, format) : voice('{i}พร้อมเล่าตามจริง{p}', soul.sex)
      : testimony(soul, trait === 'resisting' ? resistingLines : concealingLines, 5);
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

// Shared with the pose preloader, which must not initialize the UI language.
export function pressReaction(game,soul,line){
 if(!line||line.used||line.kind==='solid'||soul.presses<=0)return null;
 const revealed=(game.pressDeeds(soul,line)||[]).filter(d=>!d.known);
 return revealed.some(d=>d.w<0)&&!revealed.some(d=>d.w>0)?'relief':'fear';
}
