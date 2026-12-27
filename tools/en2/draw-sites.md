# EN2-A · จุดวาดที่ควรตรวจ

## จุดที่รับค่าผ่านตัวแปร

| ตำแหน่ง | ข้อความ | วิธีแก้ที่เสนอ |
|---|---|---|
| src/ui.js:644 | วาระปัจจุบันและเวลาถึงรอบตรวจ | t กับจำนวนวาระเป็นตัวแปร |
| src/ui.js:1248 | แท็บคิววิญญาณ | t สำหรับป้าย คงจำนวนคิว |
| src/ui.js:1293 | ปุ่มเข้าสู้หรือเดินไปหาเปรต | t แยกตามสถานะ near |
| src/quest-panels.js:40 | ชื่อภารกิจและเป้าหมาย | tx ที่ชื่อ แยกตัวแปรของเป้าหมายก่อนแสดง |
| src/ui.js:1011 | ปุ่มเลือกสมาชิก c.name | txName ก่อน esc |
| src/ui.js:1042 | ชื่อพลัง p.name | tx เฉพาะชื่อก่อน esc |
| src/ui.js:1213 | ชื่อสมาชิกที่พัก | txName หลังเลือกชื่อสำรอง |
| src/ui.js:1568 | ป้ายภารกิจ p.name และ q.title | txName และ tx แยกกัน |
| src/ui.js:1598 | ชื่อผู้ตายในสำนวน | txName หลังเลือก name หรือ who |
| src/ui.js:3466 | tooltip พลังและเหตุผล | แปลชื่อกับเหตุผลแยกก่อนประกอบ |
| src/ui.js:9108 | ชื่อในคลังประวัติ | txName ก่อน esc |
| src/interrogation-ui.js:65 | ชื่อผู้คุม | txName เฉพาะชื่อ คง c.k |

## จุดเสี่ยงที่ต้องคงไทยในข้อมูล

- src/game.js:335,341,353 เทียบ t กันซ้ำใน deeds และ merits ส่วน src/game.js:1479 จับคู่ L.merit กับ x.t ห้ามเปลี่ยนค่าทั้งสองด้าน
- src/data.js:71,177,212 ใช้อาชีพและชื่อเป็นดัชนีเพศและภาพ ส่วน src/data.js:1588 ใช้ข้อความบุญเป็น key ของ MERIT_SOLID
- src/talk-cast.js:37 และ src/talk-script.js:43 ใช้ชื่อเลือกตัวละคร แยกบทก่อนแปลตาม src/talk-box.js:142
- src/talk.js:115,116 เทียบเหตุผลรอค่าจ้างและเสบียง ส่วน src/quest-panels.js:39 เทียบสถานะภารกิจ
- src/game.js:6695 เขียน snapshot ลงเซฟ และ src/game.js:7138 ตรวจชื่อศัตรูใน pendingRecovery คงค่าเดิมใน state และแปลปลายทางเท่านั้น
- src/quest-panels.js:11 เทียบข้อความของที่ระลึกในเซฟเก่าและใหม่ก่อนเลือกภาษา

## จุดที่พบ literal ไทยโดยตรง

ตรวจ AST ของ DOM, canvas, กล่องโต้ตอบและ HTML รวม helper ที่สร้าง markup ตำแหน่งชี้บรรทัดแรกของ literal ให้แยกเฉพาะส่วนที่ผู้เล่นเห็น คง markup, ตัวแปรและการ escape เดิม การส่งค่าข้ามฟังก์ชันอาจตามได้ไม่ครบ

| ตำแหน่ง | ชนิดและปลายทาง | วิธีแก้ที่เสนอ |
|---|---|---|
| src/preload.js:73 | ui · innerHTML | t(key, vars) |
| src/preload.js:81 | ui · innerHTML | t(key, vars) |
| src/sentence-colors.js:8 | ui · HTML | t(key, vars) |
| src/ui.js:1014 | ui · HTML | t(key, vars) |
| src/ui.js:1017 | ui · HTML | t(key, vars) |
| src/ui.js:1071 | ui · HTML | t(key, vars) |
| src/ui.js:1123 | ui · HTML | t(key, vars) |
| src/ui.js:1130 | ui · HTML | t(key, vars) |
| src/ui.js:1185 | ui · HTML | t(key, vars) |
| src/ui.js:1254 | ui · textContent | t(key, vars) |
| src/ui.js:1256 | ui · textContent | t(key, vars) |
| src/ui.js:1257 | ui · textContent | t(key, vars) |
| src/ui.js:1299 | ui · textContent | t(key, vars) |
| src/ui.js:1663 | ui · textContent | t(key, vars) |
| src/ui.js:2353 | ui · innerHTML | t(key, vars) |
| src/ui.js:2545 | ui · innerHTML | t(key, vars) |
| src/ui.js:2598 | ui · modal | t(key, vars) |
| src/ui.js:2603 | ui · modal | t(key, vars) |
| src/ui.js:2604 | ui · modal | t(key, vars) |
| src/ui.js:2608 | ui · modal | t(key, vars) |
| src/ui.js:2632 | ui · HTML | t(key, vars) |
| src/ui.js:2633 | ui · HTML | t(key, vars) |
| src/ui.js:2643 | ui · modal | t(key, vars) |
| src/ui.js:2650 | ui · modal | t(key, vars) |
| src/ui.js:2651 | ui · modal | t(key, vars) |
| src/ui.js:2654 | ui · modal | t(key, vars) |
| src/ui.js:2656 | ui · modal | t(key, vars) |
| src/ui.js:2777 | ui · modal | t(key, vars) |
| src/ui.js:2818 | ui · HTML | t(key, vars) |
| src/ui.js:2831 | ui · HTML | t(key, vars) |
| src/ui.js:3157 | ui · HTML | t(key, vars) |
| src/ui.js:3160 | ui · HTML | t(key, vars) |
| src/ui.js:3630 | ui · innerHTML | t(key, vars) |
| src/ui.js:4511 | ui · modal | t(key, vars) |
| src/ui.js:4584 | ui · modal | t(key, vars) |
| src/ui.js:4725 | ui · talkWindow | t(key, vars) |
| src/ui.js:4726 | ui · talkWindow | t(key, vars) |
| src/ui.js:4854 | ui · innerHTML | t(key, vars) |
| src/ui.js:6349 | ui · innerHTML | t(key, vars) |
| src/ui.js:7365 | ui · textContent | t(key, vars) |
| src/ui.js:7378 | ui · textContent | t(key, vars) |
| src/ui.js:8012 | ui · modal | t(key, vars) |
| src/ui.js:8019 | ui · modal | t(key, vars) |
| src/ui.js:8023 | ui · modal | t(key, vars) |
| src/ui.js:8024 | ui · modal | t(key, vars) |
| src/ui.js:8025 | ui · modal | t(key, vars) |
| src/ui.js:8456 | ui · textContent | t(key, vars) |
| src/ui.js:8845 | ui · HTML | t(key, vars) |
| src/ui.js:9642 | ui · innerHTML | t(key, vars) |
| src/ui.js:10001 | ui · HTML | t(key, vars) |
| src/ui.js:10267 | ui · modal | t(key, vars) |
| src/ui.js:10488 | ui · modal | t(key, vars) |
| src/ui.js:10623 | ui · textContent | t(key, vars) |
| src/ui.js:10744 | ui · modal | t(key, vars) |
