import {tx,txName} from './story-en.js';
// Shared by the upper handbook and the first interrogation lesson.
import { getLang } from './i18n.js';
import { sentenceColorGuide, SENTENCE_COLORS, ZERO_SENTENCE_COLOR } from './sentence-colors.js';
/** P2 — texts by Rae (Output/Rae/2026-10-22-avegee-p2-copy.md). The three "สัญญาณ" lines follow the real lock rule in interrogation.js. */
const renderSoulTraitGuide = text => `<h3>${text('สีของวิญญาณ กับการเลือกผู้คุม')}</h3>
<p data-handbook-duplicate>${text('ชื่อของวิญญาณมีไอคอนและสีนำหน้า บอกว่าเขาวางตัวแบบไหนตอนอยู่ในศาล สีถูกกำหนดครั้งเดียวตอนเข้าศาลและไม่เปลี่ยนหลังสอบสวน เลือกผู้คุมจากสีได้ตั้งแต่ต้น')}</p>
<article class="guide-trait" data-trait="concealing" data-handbook-duplicate><h4 style="color:#b78ae5">${text('🔮 สีม่วง · ปิดบังความจริง')}</h4>
<p><b>${text('สัญญาณ')}</b> ${text('พูดไม่หมด มีบุญที่แต่งขึ้น มีความลับของตัวเอง หรือซ่อนกรรมหนักไว้ในสำนวน')}</p>
<p><b>${text('ผู้คุมที่เหมาะ')}</b> ${text('กานต์')}</p>
<p><b>${text('เพราะ')}</b> ${text('กานต์เปิดข้อเท็จจริงที่ซ่อนอยู่ให้ 1 ประเด็นก่อนออกหมาย รวมถึงเหตุบรรเทาโทษ')}</p></article>
<article class="guide-trait" data-trait="resisting"><h4 style="color:#ef7777">${text('🔥 สีแดง · ดื้อและต่อต้าน')}</h4>
<p><b>${text('สัญญาณ')}</b> ${text('ขัดขืนไม่ยอมเดินเอง หรือปฏิเสธเสียงแข็งในข้อหาที่หนักที่สุด')}</p>
<p><b>${text('ผู้คุมที่เหมาะ')}</b> ${text('เพลิง')}</p>
<p><b>${text('เพราะ')}</b> ${text('เพลิงคุมวิญญาณต่อต้านได้โดยไม่เสียเวลาจากการขัดขืน แลกกับเสบียงเพิ่ม 2 ห่อต่อหมาย')}</p></article>
<article class="guide-trait" data-trait="accepting"><h4 style="color:#83ca96">${text('🍃 สีเขียว · ยอมรับและพร้อมแก้ไข')}</h4>
<p><b>${text('สัญญาณ')}</b> ${text('ตอบตรง ยอมรับสิ่งที่ทำ ไม่ขัดขืน')}</p>
<p><b>${text('ผู้คุมที่เหมาะ')}</b> ${text('บุญ')}</p>
<p><b>${text('เพราะ')}</b> ${text('วิญญาณร่วมมือดี เหมาะกับผู้คุมที่ช่วยลดกรรมของยามา ถ้าตัดสินถูกและงานลงทัณฑ์จบ กรรมของยามา −1 แลกกับใช้เวลาลงทัณฑ์เพิ่ม 20%')}</p></article>
<h4>${text('ผู้คุมที่ไม่ผูกกับสี')}</h4>
<p><b>${text('ทัณฑ์')}</b> ${text('เลือกเมื่ออยากได้ระเบียบเมือง +2 และไม่ต้องใช้คนไปสร้างหรือซ่อมอาคารระหว่างนั้น')}</p>
<p><b>${text('ดำ')}</b> ${text('เลือกเมื่อมีคนงานช่วยถึงสถานีเดียวกันจริงและมีวิญญาณอย่างน้อย 2 ดวงในสถานีเดียวกัน คนงานช่วยดูแลงานสถานีโดยไม่ลดเวลาทัณฑ์ที่เลือก')}</p>
<h4>${text('จำไว้')}</h4>
<p>${text('สีบอก')}<b>${text('พฤติกรรม')}</b> ${text('ไม่ได้บอกว่าผิดมากหรือน้อย วิญญาณสีเขียวอาจมีกรรมหนักมาก วิญญาณสีม่วงอาจเบากว่าที่คิด ยังต้องไต่สวนและเลือกสถานที่ให้ตรงกรรมเสมอ')}</p>
<p>${text('ถ้ามีทั้งเรื่องซ่อนและขัดขืนไม่ยอมเดิน ชื่อจะเป็นสีแดงก่อน แต่ถ้าซ่อนแล้วแค่ปฏิเสธเสียงแข็ง จะเป็นสีม่วง สีนี้กำหนดตอนเข้าศาล เปิดความจริงจนครบแล้วก็ไม่เปลี่ยน และไม่ใช่สีตัวเลขในสำนวน ดูหน้า "อ่านค่าสีในสำนวน" แยกต่างหาก')}</p>`;

const renderKeeperTeamGuide = text => `<h3>${text('ผลของทีมดูแลคดี')}</h3>
<p>${text('สถานที่และข้อเท็จจริงเป็นตัวตัดสินความยุติธรรม ผู้คุมช่วยให้งานดำเนินต่างกัน โบนัสของทัณฑ์ บุญ และกานต์นับเมื่อตัดสินถูก คือสถานที่ตรงกรรม โบนัสนับเฉพาะงานลงทัณฑ์ ไม่นับการส่งตัวขึ้นประตูสวรรค์ และผู้คุมต้องเป็นคนเดิมจนจบงาน')}</p>
<article class="guide-keeper" data-keeper-guide="taan"><div data-profile-slot="taan"></div><h4>${text('ทัณฑ์ · คุมงานเป็นระเบียบ')}</h4>
<p><b>${text('ผลดี')}</b> ${text('ถ้าตัดสินถูกและงานลงทัณฑ์จบ ระเบียบเมือง +2')}</p>
<p><b>${text('ต้นทุน')}</b> ${text('ต้องคุมจนจบ จึงไม่ว่างไปสร้างหรือซ่อมอาคาร')}</p></article>
<article class="guide-keeper" data-keeper-guide="boon"><div data-profile-slot="boon"></div><h4>${text('บุญ · ช่วยลดกรรม')}</h4>
<p><b>${text('ผลดี')}</b> ${text('ถ้าตัดสินถูกและงานลงทัณฑ์จบ กรรมของยามา −1')}</p>
<p><b>${text('ต้นทุน')}</b> ${text('คุมจนจบตามเวลาที่เลือกและไม่ว่างช่วยพักฟื้น')}</p>
<p><b>${text('เหมาะกับ')}</b> ${text('🍃 สีเขียว')}</p></article>
<article class="guide-keeper" data-keeper-guide="plerng"><div data-profile-slot="plerng"></div><h4>${text('เพลิง · ปราบความดื้อ')}</h4>
<p><b>${text('ผลดี')}</b> ${text('คุมวิญญาณต่อต้านโดยไม่เสียเวลาจากการขัดขืน ถ้าตัดสินถูกเขาจะเข็ด แต่ไม่รับรองว่าสำนึก')}</p>
<p><b>${text('ต้นทุน')}</b> ${text('ใช้เสบียงเพิ่ม 2 ห่อต่อหมาย ไม่มีการสุ่มบวกโทษหรือกรรม')}</p>
<p><b>${text('เหมาะกับ')}</b> ${text('🔥 สีแดง')}</p></article>
<article class="guide-keeper" data-keeper-guide="dam"><div data-profile-slot="dam"></div><h4>${text('ดำ · คุมงานหมู่')}</h4>
<p><b>${text('ผลดี')}</b> ${text('เมื่อมีคนงานช่วยถึงสถานีเดียวกันจริงและมีวิญญาณอย่างน้อย 2 ดวงในสถานีเดียวกัน คนงานช่วยดูแลงานสถานีโดยไม่ลดเวลาทัณฑ์ที่เลือก')}</p>
<p><b>${text('ต้นทุน')}</b> ${text('ต้องมีคนงานมาช่วยจริง คนงานคนนั้นจะไม่ว่างเก็บวัสดุหรือซ่อมอาคาร')}</p></article>
<article class="guide-keeper" data-keeper-guide="kan"><div data-profile-slot="kan"></div><h4>${text('กานต์ · เปิดความจริง')}</h4>
<p><b>${text('ผลดี')}</b> ${text('ก่อนออกหมาย ช่วยเปิดข้อเท็จจริง 1 ประเด็น รวมเหตุบรรเทาโทษ ถ้าคุมทัณฑ์ถูกต้องจนจบ จะเตรียมเบาะแสไว้ได้ 1 ครั้ง สะสมสูงสุด 3 ครั้ง')}</p>
<p><b>${text('ต้นทุน')}</b> ${text('ขอเบาะแสใช้พลังเวท 4 และกำลังใจ 4 แล้วพักพลัง 30 วินาที ใช้เบาะแสที่เตรียมไว้แทนพลังเวทได้ แต่ยังเสียกำลังใจและต้องพักพลัง')}</p>
<p><b>${text('เหมาะกับ')}</b> ${text('🔮 สีม่วง')}</p></article>
<article class="guide-keeper" data-keeper-guide="ordinary"><h4>${text('ผู้คุมทั่วไป')}</h4>
<p>${text('คุมงานได้ตามปกติ ใช้กำลังใจและเสบียงตามปกติ ไม่มีโบนัสพิเศษ')}</p></article>
<p>${text('คนงานหนึ่งคนทำได้ทีละงาน เมื่อย้ายมาช่วยสถานีจะหยุดงานเดิม')}</p>`;

/** Three pages, shown once per save the first time the interrogation room opens. */
export const firstInterrogationLesson = [
  { title: 'ดูสีที่ชื่อวิญญาณ',
    body: 'สีและไอคอนหน้าชื่อวิญญาณบอกพฤติกรรมของเขา ไม่เปลี่ยนแม้สอบสวนแล้ว (คนละเรื่องกับสีตัวเลขในสำนวน)',
    next: 'ถัดไป' },
  { title: 'เลือกผู้คุมให้ตรงสี',
    body: '🔮 ม่วง → กานต์ · 🔥 แดง → เพลิง · 🍃 เขียว → บุญ ผู้คุมที่ตรงสีจะมีป้าย "เหมาะกับลักษณะนี้"',
    next: 'ถัดไป' },
  { title: 'สีไม่ใช่ความผิด',
    body: 'สีบอกพฤติกรรม ไม่ได้บอกว่ากรรมหนักหรือเบา ดูรายละเอียดผู้คุมทุกคนได้ในหนังสือคู่มือด้านบน',
    next: 'เข้าใจแล้ว' },
];

const renderSentencingChapters = [
 text => `<h3>${text('1. เลือกสถานที่ให้ตรงกรรม')}</h3><p data-handbook-duplicate>${text('ไต่สวนให้เห็นข้อเท็จจริงก่อน ดูกรรมที่หนักที่สุด แล้วส่งไปสถานที่ที่รับกรรมชนิดนั้น ถ้ามีหลายชนิด ให้ดูว่าสถานที่ครอบคลุมได้มากแค่ไหน สถานที่ต้องสร้างเสร็จและมีที่ว่าง ส่วนสถานที่ใหม่จะสร้างได้เมื่อยมบาทถึงขั้นที่ปลดล็อก ดูได้ในรายการก่อสร้าง')}</p><p data-handbook-duplicate>${text('ความตรงของสถานที่ = น้ำหนักกรรมบวกที่สถานที่รับได้ ÷ น้ำหนักกรรมบวกทั้งหมด × 100 เช่น ฉ้อโกง 4 และทำร้าย 2: สถานที่รับฉ้อโกงได้อย่างเดียวจะตรงประมาณ 67%')}</p><p>${text('ต้องส่งไปสถานที่ที่รับ')}<b>${text('กรรมหนักที่สุด')}</b>${text('ด้วย (นับเรื่องที่ยังไม่เปิดด้วย) ไม่อย่างนั้นคะแนนรวมจะไม่เกิน 77 การเพิ่มความแรงไม่ช่วยแก้สถานที่ผิด')}</p><p>${text('ผู้บริสุทธิ์ส่งประตูสวรรค์ ไม่ต้องลงทัณฑ์หรือเลือกความแรง ถ้าส่งไปลงทัณฑ์ กรรมของท่านเพิ่ม 14 ถ้าส่งผู้มีกรรมขึ้นประตูสวรรค์ กรรมของท่านเพิ่ม 8 หอทะเบียนกรรมไม่ใช่สถานที่ออกหมายลงทัณฑ์')}</p>`,
 text => `<h3>${text('2. เลือกระยะเวลาและสีลงทัณฑ์')}</h3><p>${text('ความแรงกำหนดระยะเวลาลงทัณฑ์และสีตัววิญญาณระหว่างรับโทษ ไม่ใช้ให้คะแนนว่าโทษเหมาะสมหรือไม่')}</p><p>${text('ว่ากล่าว 10 วินาที · สีฟ้า')}<br>${text('เบา 30 วินาที · สีเขียว')}<br>${text('ปานกลาง 1 นาที · สีเหลือง')}<br>${text('หนัก 2 นาที · สีส้ม')}<br>${text('มหันต์ 4 นาที · สีแดง')}</p><p>${text('เวลานับเมื่อวิญญาณถึงสถานที่และผู้คุมพร้อมทำงาน หยุดเมื่อพักเกมหรือผู้คุมไม่พร้อม เลือกสถานที่ให้ตรงกรรมและสอบสวนข้อเท็จจริงก่อนออกหมาย')}</p>`,
 text => `<h3>${text('3. เลือกผู้คุมคนไหน')}</h3><p>${text('ผู้คุมไม่เปลี่ยนคะแนนคำตัดสิน ระดับทัณฑ์ไม่เพิ่มหรือลดคะแนนเช่นกัน เวลาลงทัณฑ์ใช้ตามระดับที่เลือก ผู้คุมต้องพร้อมทำงานจึงจะนับเวลา')}</p><p>${text('เลือกคนว่างที่พร้อมทำงาน ถ้าสถานที่มีผู้คุมและวิญญาณอยู่แล้ว จะเป็นผู้คุมเดิมเสมอ จัดอาหารและกำลังใจให้พร้อม นิราอ่านสำนวน จึงเลือกไปลงทัณฑ์ไม่ได้')}</p>`,
 renderSoulTraitGuide,
 renderKeeperTeamGuide,
 text => `<h3>${text('4. เช็กก่อนออกหมาย')}</h3><p data-handbook-duplicate>${text('คะแนนพิจารณาความตรงของสถานที่และข้อเท็จจริง ความแรงกำหนดเวลาและสีของวิญญาณเท่านั้น ไม่คิดคะแนนว่าเบาหรือหนักเกิน ถ้าสถานที่ไม่รับกรรมหนักที่สุด คะแนนไม่เกิน 77')}</p><p data-handbook-duplicate>${text('ดาวตามคะแนน: 25 ขึ้นไป = 1 ดาว · 42 = 2 · 58 = 3 · 75 = 4 · 90 = 5 คะแนน 78 ขึ้นไปเป็นสีเขียว ต่ำกว่า 50 เป็นสีแดง แดงติดกัน 3 ครั้งพญายมลงมาเอง')}</p><p>${text('อ่านให้ครบ → ส่งให้ตรง → เลือกคนพร้อม → เลือกเวลา ถ้ายังไม่แน่ใจให้พักคดีหรือขังรอในตะรางที่ว่าง')}</p>`,
 sentenceColorGuide,
];
const renderClockGuide = text => `<h3>${text('นาฬิกาย้อนเวลา — ไอเท็มประจำตัว')}</h3><img class="guide-art" src="img/fx-clock-reset.webp" alt="${text('นาฬิกาย้อนเวลา')}" loading="lazy"><p>${text('รับหลังช่วยผู้ถูกคุมขังในโซน 4 เลือกจากเมนูไอเท็มในสนามรบ ไม่ใช้พลังเวทและไม่หายจากกระเป๋า ใช้ได้ ')}<b>${text('1 ครั้งต่อชุดการต่อสู้')}</b> ${text('เพื่อรีเซ็ตคูลดาวน์')}</p><p>${text('เปลี่ยนระลอกยังไม่รีเซ็ต: ปีศาจหลายระลอกกับบอสชายแดนใช้ร่วมกันหนึ่งครั้ง กลับแผนที่แล้วเริ่มศึกใหม่จึงใช้ได้อีก')}</p><p>${text('ศึกสุดท้ายโซน 4 แบ่งสิทธิ์เป็นสามชุด: ลูกน้องทุกระลอกหนึ่งครั้ง → หัวหน้าทั้งสี่หนึ่งครั้ง → บอสใหญ่หนึ่งครั้ง การเลือกคู่ต่อสู้ถัดไปในชุดเดิมหรือโหลดเซฟไม่เพิ่มสิทธิ์')}</p>`;
const renderFirstTrialLesson = text => `<h3>${text('ก่อนออกหมายครั้งแรก')}</h3><p>${text('1. ไต่สวนให้รู้กรรมและบุญจริง')}<br>${text('2. เลือกสถานที่ที่รับกรรมหนักสุดและสร้างเสร็จแล้ว')}<br>${text('3. เลือกผู้คุมที่ว่างและพร้อมทำงาน')}<br>${text('4. เลือกระดับความแรงของทัณฑ์ ตามสีของแต่ละระดับ')}<br>${text('ว่ากล่าว สีฟ้า · เบา สีเขียว · ปานกลาง สีเหลือง · หนัก สีส้ม · มหันต์ สีแดง')}</p><p>${text('ระดับความแรงไม่ใช้ให้คะแนนความเหมาะสมของโทษ อ่านรายละเอียดเพิ่มเติมได้ที่ ')}<b>${text('หนังสือคู่มือด้านบน')}</b></p>`;

const original = text => text;
const translated = text => {
  const value = ['ทัณฑ์','ดำ','บุญ','กานต์','เพลิง'].includes(text) ? txName(text) : tx(text);
  if (value === text) return text;
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
};
export const soulTraitGuide = renderSoulTraitGuide(original);
export const keeperTeamGuide = renderKeeperTeamGuide(original);
export const clockGuide = renderClockGuide(original);
export const firstTrialLesson = renderFirstTrialLesson(original);
export const sentencingChapters = renderSentencingChapters.map(render =>
  typeof render === 'function' ? render(original) : render);

export function guideHtml(chapter) {
  if (chapter === sentenceColorGuide && getLang()==='en') {
    const names=['Grey','White','Green','Yellow','Orange','Red'];
    const cards=[ZERO_SENTENCE_COLOR,...SENTENCE_COLORS].map(({color},i)=>
      `<b style="color:${color};border-color:${color}">${names[i]} = ${i}</b>`).join('');
    return `<h3>Reading the colours in a case file</h3><p>Text colour gives the value of each offence, good deed or mitigating factor. <span class="sentence-color-cards">${cards}</span><br>Start with the most serious offence. Subtract all verified good deeds and mitigating factors, then choose severity 1–5. Ignore invented good deeds. Each colour always has the same value.</p><p>Example · Red offence 5 − green good deed 2 − white mitigating factor 1 = severity 2.<br>The badge shows the type of offence. The text shows its value. Check the handbook to compare colours.<br>The spirit’s name colour describes behaviour. See “Spirit colours and keeper selection”.</p>`;
  }
  if (chapter === clockGuide) return renderClockGuide(translated);
  if (chapter === firstTrialLesson) return renderFirstTrialLesson(translated);
  const render = renderSentencingChapters[sentencingChapters.indexOf(chapter)];
  return typeof render === 'function' ? render(translated) : chapter;
}
