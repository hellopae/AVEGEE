# EN2 ที่จุดแสดงผล

1. เขียนประโยคไทยครบที่จุดวาด เช่น `txf('กำลังทำ ({count})', {count: active.length})` ดูตัวอย่างใน `src/quest-panels.js` ใช้ `tx(th)` สำหรับข้อความคงที่ ส่งชื่อผ่าน `txName(name)` ก่อนแทนค่า และ escape ผลลัพธ์ก่อนใส่ HTML ห้ามใช้คำแปลเป็น id หรือเขียนกลับเข้า state
2. เมื่อเปลี่ยนต้นฉบับ รัน `node tools/en2/extract.mjs` แล้วตรวจ diff ของบัญชีและ ID ใช้ช่องแบบ `{count}` ใน literal หลีกเลี่ยงการส่ง expression ของ JavaScript หรือ HTML ไปแปล
3. ใส่ JSON array ใน `tools/en2/translations/*.json` คัดลอก `id` และ `th` จาก `strings-*.json` ใส่ `en` พร้อม placeholder ครบทุกตัว สลับลำดับได้ ถ้าคำเดียวมีหลายความหมายให้เพิ่ม `context` และใช้ `tx(th, 'color')` หรือ `txf(th, vars, 'color')` ตามบริบท ดู fixture 5 แถวใน `tests/en2-runtime.test.mjs`
4. รัน `node tools/en2/build.mjs` เพื่อสร้าง `src/en2-dict.js` จากนั้นรัน `node --test tests/en2*.test.mjs` เมื่อเปลี่ยนพจนานุกรมให้ปรับเวอร์ชันของไฟล์ใน import map ด้วย

ใช้ `await setLang('en')` ก่อนอ่านผลภาษาอังกฤษ การโหลดล้มเหลวยังใช้ EN1 และข้อความต้นฉบับได้ ในเทสต์เปิดรายการคำที่หาไม่พบด้วย `globalThis.__EN2_TEST_MISSES__ = new Set()` แล้วลบเมื่อจบ

ตรวจจอโซน 1 จากรากโครงการด้วย `python3 scripts/en2-screen-check.py` ต้องมี Playwright และ Chromium เครื่องมือเปิดเซิร์ฟเวอร์ชั่วคราวบน loopback และพิมพ์ JSON ทาง stdout ดูข้อความแยกหน้าที่ `screens` และปัญหาการรันที่ `errors` หากรันไม่ครบอย่าตีความว่าหน้าอื่นไม่มีภาษาไทย
