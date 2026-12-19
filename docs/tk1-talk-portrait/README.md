# TK1 — กล่องคุยแบบรูปตัวละครครึ่งตัว (19 ธ.ค. 2569)

ใบงาน: `Output/Claudy/briefs/2026-12-19-avegee-tk1-talk-portrait-system-toby.md` · branch `toby/tk1-talk-portrait`

เลย์เอาต์ตามภาพจำลองที่คุณเป้อนุมัติ (`Output/Review/talk-portrait/mock-*-v2.jpg`): ยามาซ้าย (หรี่เมื่อเป็นคนฟัง) · คู่สนทนาขวา (สว่างเมื่อพูด) ·
รูปสูง 50% ของจอ ฐานชิดขอบล่าง · กล่องข้อความล่างกลาง สูง ~22% ขอบทอง ป้ายชื่อบนกรอบ ลูกศร "ถัดไป"

## ไฟล์

| ไฟล์ | หน้าที่ |
|---|---|
| `src/talk-portraits.js` | ทะเบียนรูป `talkPortrait(key, zone, mood, {files, profile})` + ลำดับสำรอง + `talkPortraitKey(target)` |
| `src/talk-box.js` | ตรรกะเซสชันคุย (ทดสอบได้ไม่ต้องมีเบราว์เซอร์) + ตัวพิมพ์ทีละตัว + ตัวสร้าง DOM ของกล่อง |
| `src/talk-box.css` | หน้าตากล่อง (จอคอม + กฎจอแคบ/แนวตั้ง) — ใช้สีชุดเดิมของเกมเท่านั้น (ทดสอบให้) |
| `src/ui.js` | `openTalk / showTalkLine / advanceTalk / closeTalk / updateTalk` เปลี่ยนมาใช้กล่องใหม่ |
| `img/talk/*.webp` | รูปครึ่งตัว 640×960 RGBA (ตอนนี้ 4 ไฟล์ชั่วคราวสำหรับทดสอบ — Codex PT2 จะวาดชุดจริงทับ) |
| `tests/tk1-talk.test.mjs` | เทสต์ทะเบียน/สำรอง/เซสชัน/ตัวพิมพ์/wiring/release |
| `scripts/tk1-evidence.py` | เปิดเกมจริงใน Chromium: ตรวจพฤติกรรมทุกข้อ + จับภาพ 1920×1080 / 390×844 / 360×740 |

## จุดที่ผู้เล่น "คุยกับตัวละคร" — สำรวจจากโค้ด (ui.js, talk.js, proximity.js)

### เปลี่ยนเป็นกล่องใหม่แล้ว (ทุกทางเข้าลงที่ `talkTo → openTalk → showTalkLine`)
1. **คลิก/แตะตัวละครบนแผนที่** (`onSceneClick`): ยมทูต (`crew:<k>`, ไม่รวมนิรา) · ยักษ์ทวารบาล (`guard:0`) · คนงาน/อสูรผู้ช่วย (`worker:<id>`) · วิญญาณในคิวลำดับ 2 ขึ้นไป และวิญญาณที่กำลังเดิน (`soul:<id>`) — ไกล = เดินเข้าหาแล้วเปิดเอง (`pendingTalk`)
2. **ปุ่ม 💬 / ปุ่ม E** ที่โผล่เหนือหัวตัวละครในระยะ `TALK_REACH` (70): โซนเมือง (E / ปุ่ม `#town-action` ผ่าน `talkInteraction`) และปุ่มลอยในโซนอื่น (`activateMapInteraction` kind `talk`)
3. ปุ่มเควสต์ของเจ้าของ (`questOwnerButtonHtml`) อยู่ในกล่องใหม่ · กดแล้วปิดกล่องเปิดสมุดภารกิจเหมือนเดิม

### ในอาคาร (ห้องสถานีโซน 1 รวม CR/CR2 และห้องอื่น)
**ไม่มีจุดที่เรียก `openTalk`** — ห้องเป็น `<dialog class="town-interior">` (`dlg.open` = กล่องคุยปิดตัวเองและปุ่มคุยถูกซ่อน) · สิ่งที่มีในห้องเป็นแบบอื่น จึง **ไม่แก้รอบนี้**:
- ป้ายคนในห้อง `.st-npc-tag` (ป้ายข้อมูลสถานี ไม่ใช่บทพูด)
- ใบวินิจฉัยวิญญาณ (ห้องทัณฑ์/สวรรค์: `mountDiagnosis`) และบับเบิลสอบสวนของวิญญาณ
- ฉากนิราปลุกยามาที่ศาลาน้ำชา (`.nira-wakeup` + `NIRA_WAKE_LINE` — นิราพูดบรรทัดเดียว)

### ไม่เปลี่ยน (จดไว้ตามใบงาน)
- `greetLine` ในกล่องพ่อค้า (`openMerchant`, kind `merchant`) · โต๊ะนิรา (`openNiraOffice`) — **นิราไม่อยู่ใน `talkTargets`** (เทสต์ `p4-talk` ล็อกไว้: "Nira keeps opening the team desk") จึงยังไม่ขึ้นรูปนิราครึ่งตัวบนแผนที่
- หมุดวิญญาณหน้าแถว (`followSoul`, FB3-MP2) และบับเบิลสอบสวน `.mark .bub`
- ฉากเนื้อเรื่อง/บอส/เควสต์: `openChallenge`, `openBossPier`, `openBossAlert`, `openZoneEventAlert`, `openOwnerQuests`, ท่าเรือ (`openHarbour`), โต๊ะครัว (`openForeman`), เทวดา (`openDevaEncounter`), ด่านสุดท้าย (`openFinalEncounter`) · ช่องข้อความในศึก `.talkbox` (`B.talk`)

## พฤติกรรม

- เปิด: ยามาซ้าย (หรี่ `brightness(.45) saturate(.6)` เมื่อคนอื่นพูด) · คู่สนทนาขวา · ชื่อ + ข้อความ พิมพ์ทีละกลุ่มอักษร (24 ms) · ส่วนที่ยังไม่พิมพ์กินที่ไว้แต่ซ่อน (ข้อความไม่เด้งบรรทัด)
- แตะกล่อง / ปุ่มถัดไป / **E / Enter / Space**: กำลังพิมพ์ → แสดงครบ · แตะอีกที → บทถัดไป · บทที่ 3 (`TALK_MAX_LINES`) แล้ว → ปิด · **Esc** ปิด
- ปิดเอง: เดินห่างเกิน `TALK_DISMISS` (140) · เปิด dialog · จบเกม · เข้าศึก · ตัวละครหาย · ไม่แตะ 30 วิ (`TALK_BOX_MS` — แทน 6 วิของบับเบิล · นับใหม่ทุกบท)
- ไม่หยุดเกม (ไม่เรียก `pauseForDlg`) · กติกา guard โซนไซเบอร์ (`startWatsonScan` เมื่อบทแรก / `stopWatsonScan` ตอนปิด) คงเดิม
- เคารพ `prefers-reduced-motion` (ไม่พิมพ์ทีละตัว ไม่เลื่อนเข้า)
- รูปเลื่อนเข้า 180 ms · สลับคนพูดเปลี่ยนความสว่าง 280 ms
- ป้ายชื่อว่างไม่แสดง · ชื่อยักษ์ทวารบาลเดิมว่าง (`g.guard.name` ไม่มีค่า) — ui.js เติมจาก `guardName(zone)`

## ลำดับสำรองของรูป (`talkPortrait`)

1. รูปครึ่งตัว `img/talk/<key>-<zone>-<mood>.webp` ตามนี้: (โซน, mood) → (โซน, normal) → (th, mood) → (th, normal)
2. ไม่มี → รูปโปรไฟล์เดิม (`hero-yama-profile` ตามชุดที่ใส่ · `crew-<k>-profile`) ในกรอบสี่เหลี่ยมมุมมนขอบทอง ขนาดเล็ก ไม่ยืด
3. ไม่มีอะไร (คนงาน/วิญญาณ) → ไม่แสดงรูป เหลือชื่อ + ข้อความ
- ใช้รายการไฟล์ในโค้ด (`TALK_PORTRAIT_FILES`) ไม่ยิง request หาไฟล์ที่ไม่มี · รูปที่โหลดไม่ขึ้น (`onerror`) ซ่อนเอง ไม่แสดงไอคอนแตก
- โซนของยามา = ชุดที่ใส่อยู่ (`battleHeroStyle()`) · โซนของคู่สนทนา = โซนปัจจุบัน
- mood: ตอนนี้ใช้ `normal` ทุกบท · ถ้า `pickTalk` ส่ง `line.mood` / `line.heroMood` / `line.speaker:'hero'` มาในอนาคต กล่องรองรับแล้ว (สลับคนสว่าง/รูปอารมณ์) แต่ยังไม่มีบทไหนส่ง

## วิธีเพิ่มรูปครึ่งตัวใหม่ (ไม่ต้องแตะโค้ดอื่น)

1. แปลงเป็น **640×960 RGBA WebP q85** ตั้งชื่อ `<key>-<zone>-<mood>.webp` — key: `yama nira taan boon plerng kan dam guard` · zone: `th asia west cyberhell` · mood: `normal` (ทุกตัวต้องมี) `surprised` (ยามา) `worried` (นิรา)
2. วางใน `img/talk/`
3. เติมชื่อ (ไม่มี `.webp`) ใน `TALK_PORTRAIT_FILES` ที่ `src/talk-portraits.js`
4. รัน `node --test tests/tk1-talk.test.mjs` (เทียบรายการกับไฟล์จริง + ขนาด/alpha)
5. **ทับไฟล์เดิม** (แทนรูปชั่วคราว) → เปลี่ยนรหัสแคชใน `IMAGE_REVISIONS` ของ `src/asset-preload.js` (บรรทัด `img/talk/` ตอนนี้ `'tk1'` → เช่น `'pt2'`) และแก้ regex ในเทสต์ `release` ให้ตรง · ไฟล์ใหม่ล้วนไม่ต้อง
- รูปเหล่านี้ **ไม่อยู่ใน preload catalog** (`scripts/make-preload-catalog.mjs` ข้าม `img/talk/`) จึงไม่เข้า Cache Storage `avegee-images-<CATALOG_VERSION>` และไม่ถ่วงหน้าโหลด — เบราว์เซอร์ดึงตอนเปิดคุยครั้งแรก (HTTP cache ตาม `?v=`)
- ถ้าวันหนึ่งย้ายรูปเข้า preload/catalog ต้องคำนึงถึงแคช: ทับไฟล์เดิม = บัมพ์ `CATALOG_VERSION` ใน `src/preload.js` (`tests/sd5.test.mjs` รับ suffix ต่อท้ายแล้ว)

## รหัสแคช (cache id) — ทำตามแบบ CB1

- โมดูลใหม่ `talk-box.js`, `talk-portraits.js` และ `talk-box.css` ใช้ `?v=…tk1` · `crew-power.css` (ลบกฎบับเบิลเดิม) → `…-tk1`
- `ui.js` และ `asset-preload.js` **ไม่ได้บัมพ์เพิ่ม**: รหัสปัจจุบัน (`-cb1` / `-sd7`) ใหม่กว่าที่ขึ้น Pages อยู่แล้ว (Pages หยุด deploy ตั้งแต่ CB1) และเทสต์รุ่นเก่า 9 ไฟล์ล็อกท้ายรหัสสองตัวนี้ — ถ้า Dale อยากบัมพ์ก่อน deploy ให้ทำรอบเดียวแบบ CB1

## ที่ยังไม่ทำ / ต้องตัดสินใจ

- นิราบนแผนที่ยังเปิดโต๊ะทีม (ไม่อยู่ใน `talkTargets`) — ถ้าอยากให้ "คุยกับนิรา" ขึ้นรูปครึ่งตัวต้องให้ Vera/Claudy ตัดสินว่านิราเป็นเป้าคุยด้วยหรือไม่ (รูปนิราพร้อมใช้ใน manifest แล้ว ทดสอบแล้วด้วยการสร้างกล่องตรง ๆ)
- รูปครึ่งตัวของ taan/boon/plerng/kan/dam/guard และโซน asia/west/cyberhell รอ Codex PT2 — ระหว่างนี้ใช้โปรไฟล์ในกรอบ
- ไอคอนหมุด "บทแรก/ยังมีต่อ" (`pin-talk-new`/`pin-talk-more`) ของบับเบิลเดิมไม่มีในกล่องใหม่ (ไฟล์ยังอยู่ — `asset-paths-runtime` เทสต์ล็อกไว้)
- ภาพหลักฐาน: `Output/Review/talk-portrait/tk1/`
