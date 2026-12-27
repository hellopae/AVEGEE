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
| src/command-wheel.js:145 | ui · HTML | t(key, vars) |
| src/nira-combat.js:140 | ui · setAttribute | t(key, vars) |
| src/nira-combat.js:145 | ui · textContent | t(key, vars) |
| src/nira-combat.js:147 | ui · textContent | t(key, vars) |
| src/preload.js:73 | ui · innerHTML | t(key, vars) |
| src/preload.js:81 | ui · innerHTML | t(key, vars) |
| src/sentence-colors.js:8 | ui · HTML | t(key, vars) |
| src/ui.js:1012 | ui · HTML | t(key, vars) |
| src/ui.js:1015 | ui · HTML | t(key, vars) |
| src/ui.js:1069 | ui · HTML | t(key, vars) |
| src/ui.js:1121 | ui · HTML | t(key, vars) |
| src/ui.js:1128 | ui · HTML | t(key, vars) |
| src/ui.js:1183 | ui · HTML | t(key, vars) |
| src/ui.js:1252 | ui · textContent | t(key, vars) |
| src/ui.js:1254 | ui · textContent | t(key, vars) |
| src/ui.js:1255 | ui · textContent | t(key, vars) |
| src/ui.js:1297 | ui · textContent | t(key, vars) |
| src/ui.js:1659 | ui · textContent | t(key, vars) |
| src/ui.js:1716 | ui · textContent | t(key, vars) |
| src/ui.js:2346 | ui · innerHTML | t(key, vars) |
| src/ui.js:2531 | ui · innerHTML | t(key, vars) |
| src/ui.js:2584 | ui · modal | t(key, vars) |
| src/ui.js:2589 | ui · modal | t(key, vars) |
| src/ui.js:2590 | ui · modal | t(key, vars) |
| src/ui.js:2594 | ui · modal | t(key, vars) |
| src/ui.js:2618 | ui · HTML | t(key, vars) |
| src/ui.js:2619 | ui · HTML | t(key, vars) |
| src/ui.js:2629 | ui · modal | t(key, vars) |
| src/ui.js:2636 | ui · modal | t(key, vars) |
| src/ui.js:2637 | ui · modal | t(key, vars) |
| src/ui.js:2640 | ui · modal | t(key, vars) |
| src/ui.js:2642 | ui · modal | t(key, vars) |
| src/ui.js:2700 | ui · innerHTML | t(key, vars) |
| src/ui.js:2759 | ui · modal | t(key, vars) |
| src/ui.js:2800 | ui · HTML | t(key, vars) |
| src/ui.js:3137 | ui · HTML | t(key, vars) |
| src/ui.js:3140 | ui · HTML | t(key, vars) |
| src/ui.js:3146 | ui · HTML | t(key, vars) |
| src/ui.js:3602 | ui · innerHTML | t(key, vars) |
| src/ui.js:4062 | ui · modal | t(key, vars) |
| src/ui.js:4073 | ui · modal | t(key, vars) |
| src/ui.js:4246 | ui · HTML | t(key, vars) |
| src/ui.js:4255 | ui · HTML | t(key, vars) |
| src/ui.js:4270 | ui · innerHTML | t(key, vars) |
| src/ui.js:4274 | ui · innerHTML | t(key, vars) |
| src/ui.js:4276 | ui · innerHTML | t(key, vars) |
| src/ui.js:4279 | ui · innerHTML | t(key, vars) |
| src/ui.js:4468 | ui · modal | t(key, vars) |
| src/ui.js:4541 | ui · modal | t(key, vars) |
| src/ui.js:4682 | ui · talkWindow | t(key, vars) |
| src/ui.js:4683 | ui · talkWindow | t(key, vars) |
| src/ui.js:4811 | ui · innerHTML | t(key, vars) |
| src/ui.js:6300 | ui · innerHTML | t(key, vars) |
| src/ui.js:6317 | ui · innerHTML | t(key, vars) |
| src/ui.js:6380 | ui · HTML | t(key, vars) |
| src/ui.js:6391 | ui · HTML | t(key, vars) |
| src/ui.js:7313 | ui · textContent | t(key, vars) |
| src/ui.js:7316 | ui · textContent | t(key, vars) |
| src/ui.js:7326 | ui · textContent | t(key, vars) |
| src/ui.js:7329 | ui · textContent | t(key, vars) |
| src/ui.js:7963 | ui · modal | t(key, vars) |
| src/ui.js:7970 | ui · modal | t(key, vars) |
| src/ui.js:7974 | ui · modal | t(key, vars) |
| src/ui.js:7975 | ui · modal | t(key, vars) |
| src/ui.js:7976 | ui · modal | t(key, vars) |
| src/ui.js:8403 | ui · textContent | t(key, vars) |
| src/ui.js:8792 | ui · HTML | t(key, vars) |
| src/ui.js:9589 | ui · innerHTML | t(key, vars) |
| src/ui.js:9948 | ui · HTML | t(key, vars) |
| src/ui.js:10214 | ui · modal | t(key, vars) |
| src/ui.js:10434 | ui · modal | t(key, vars) |
| src/ui.js:10569 | ui · textContent | t(key, vars) |
| src/ui.js:10690 | ui · modal | t(key, vars) |
| src/ui.js:10866 | ui · innerHTML | t(key, vars) |
| src/ui.js:10872 | ui · innerHTML | t(key, vars) |
