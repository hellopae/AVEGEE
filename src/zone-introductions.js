import { authorityOf } from './data.js';

const AREAS = {
  asia: { folder:'Asia', welcome:'ที่นี่คือบูรพา ศาลท่ามกลางถ้ำหินและโคมแดง แต่ละสำนวนต้องตรวจทั้งคำให้การและหลักฐานก่อนตัดสิน', guidance:'ข้ายินดีต้อนรับยมบาทน้อยจากสุวรรณภูมิ ข้าจะช่วยให้คำแนะนำท่านพิจารณาคดีของบูรพา จัดสถานีและทีมยมทูตให้พร้อม แล้วเริ่มงานได้เลย' },
  west: { folder:'West', welcome:'ปัจฉิมเป็นดินแดนหิมะและศาลหิน วิญญาณของที่นี่มีชีวิตและภูมิหลังต่างจากสาขาก่อน เราต้องฟังเรื่องของพวกเขาให้ครบ', guidance:'ยินดีต้อนรับสู่ปัจฉิม ข้าดูแลศาลแห่งนี้และจะช่วยท่านชั่งน้ำหนักความผิดกับความดี เตรียมทีมให้พร้อมรับคดีแรก' },
  cyberhell: { folder:'CyberHell', welcome:'นรกเครือข่ายเต็มไปด้วยข้อมูลและเครื่องจักร แม้หลักฐานจะอยู่ในระบบ เราก็ต้องตรวจให้แน่ใจว่าเป็นความจริง', guidance:'ข้าคือผู้ดูแลบัลลังก์นรกเครือข่าย ข้าจะช่วยท่านพิจารณาคดีของสาขานี้ อย่าสับสนข้ากับผู้ตรวจการที่คุกคามดินแดนของเรา' },
};

const EN_AREAS = {
  asia: {speaker:'Zhao Wen', welcome:'Welcome to the East. Here, in a court of stone caves and red lanterns, weigh both testimony and evidence before passing judgment.', guidance:'Welcome, Little Yama of Suvarnabhumi. I’ll help you judge the cases of the East. Set up your stations, assemble your reapers and we can begin.'},
  west: {speaker:'Halvar', welcome:'The West is a land of snow and stone courts. The souls here have led very different lives from those we’ve met. We must hear their stories in full.', guidance:'Welcome to the West. I oversee this court and will help you weigh wrongdoing against good deeds. Prepare your team for its first case.'},
  cyberhell: {speaker:'Nexar', welcome:'Cyberhell is a world of data and machines. Even when evidence comes straight from the system, we must check that it is genuine.', guidance:'I guard the throne of Cyberhell. I’ll help you judge cases here. Don’t mistake me for the inspector threatening our realm.'},
};

export function zoneIntroduction(zone, lang='th') {
  const area = AREAS[zone];
  if (!area) return null;
  return { image:`img/${area.folder}/intro-head-${zone}-v2.webp`, speaker:authorityOf(zone).full,
    welcome:area.welcome, guidance:area.guidance, ...(lang==='en'?EN_AREAS[zone]:{}) };
}

/** Crew belong to the current branch; Yama's chosen outfit is independent. */
export function regionalCrewCutscene(key, zone) {
  const area = AREAS[zone];
  if (zone === 'west' && key === 'boon') return { src:'img/West/crew-boon-west-cutscene-f.webp', regional:true };
  return area ? { src:`img/${area.folder}/crew-${key}-${zone}-cutscene.webp`, regional:true }
    : { src:`img/crew-${key}-cutscene.webp`, regional:false };
}

/** Arc length follows the image's aspect ratio, so turns do not change speed. */
export function travelPath(route, aspect = 1.78) {
  const distances = [0];
  for (let i = 1; i < route.length; i++) {
    distances.push(distances[i - 1] + Math.hypot((route[i][0] - route[i - 1][0]) * aspect, route[i][1] - route[i - 1][1]));
  }
  const total = distances.at(-1);
  return { total, at(distance) {
    if (route.length < 2) return route[0];
    const done = Math.max(0, Math.min(total, distance));
    let i = 1;
    while (i < distances.length - 1 && distances[i] < done) i++;
    const span = distances[i] - distances[i - 1];
    const t = span ? (done - distances[i - 1]) / span : 0;
    return route[i - 1].map((value, axis) => value + (route[i][axis] - value) * t);
  } };
}
