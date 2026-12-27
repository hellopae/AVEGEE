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
| src/dungeon-view.js:356 | ui · HTML | t(key, vars) |
| src/dungeon-view.js:404 | ui · innerHTML | t(key, vars) |
| src/dungeon-view.js:410 | ui · HTML | t(key, vars) |
| src/dungeon-view.js:481 | ui · textContent | t(key, vars) |
| src/dungeon-view.js:489 | ui · textContent | t(key, vars) |
| src/dungeon-view.js:498 | ui · textContent | t(key, vars) |
| src/dungeon-view.js:539 | ui · textContent | t(key, vars) |
| src/dungeon-view.js:542 | ui · HTML | t(key, vars) |
| src/dungeon-view.js:550 | ui · HTML | t(key, vars) |
| src/dungeon-view.js:561 | ui · textContent | t(key, vars) |
| src/dungeon-view.js:924 | ui · innerHTML | t(key, vars) |
| src/dungeon-view.js:953 | ui · textContent | t(key, vars) |
| src/dungeon-view.js:961 | ui · textContent | t(key, vars) |
| src/dungeon-view.js:1044 | ui · fillText | t(key, vars) |
| src/frontier.js:681 | ui · textContent | t(key, vars) |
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
| src/ui.js:1585 | ui · innerHTML | t(key, vars) |
| src/ui.js:1588 | ui · HTML | t(key, vars) |
| src/ui.js:1659 | ui · textContent | t(key, vars) |
| src/ui.js:1716 | ui · textContent | t(key, vars) |
| src/ui.js:2346 | ui · innerHTML | t(key, vars) |
| src/ui.js:2523 | ui · innerHTML | t(key, vars) |
| src/ui.js:2526 | ui · innerHTML | t(key, vars) |
| src/ui.js:2531 | ui · innerHTML | t(key, vars) |
| src/ui.js:2558 | ui · modal | t(key, vars) |
| src/ui.js:2578 | ui · modal | t(key, vars) |
| src/ui.js:2583 | ui · modal | t(key, vars) |
| src/ui.js:2584 | ui · modal | t(key, vars) |
| src/ui.js:2588 | ui · modal | t(key, vars) |
| src/ui.js:2612 | ui · HTML | t(key, vars) |
| src/ui.js:2613 | ui · HTML | t(key, vars) |
| src/ui.js:2623 | ui · modal | t(key, vars) |
| src/ui.js:2630 | ui · modal | t(key, vars) |
| src/ui.js:2631 | ui · modal | t(key, vars) |
| src/ui.js:2634 | ui · modal | t(key, vars) |
| src/ui.js:2636 | ui · modal | t(key, vars) |
| src/ui.js:2694 | ui · innerHTML | t(key, vars) |
| src/ui.js:2711 | ui · innerHTML | t(key, vars) |
| src/ui.js:2750 | ui · modal | t(key, vars) |
| src/ui.js:2791 | ui · HTML | t(key, vars) |
| src/ui.js:3128 | ui · HTML | t(key, vars) |
| src/ui.js:3131 | ui · HTML | t(key, vars) |
| src/ui.js:3137 | ui · HTML | t(key, vars) |
| src/ui.js:3593 | ui · innerHTML | t(key, vars) |
| src/ui.js:4053 | ui · modal | t(key, vars) |
| src/ui.js:4064 | ui · modal | t(key, vars) |
| src/ui.js:4237 | ui · HTML | t(key, vars) |
| src/ui.js:4246 | ui · HTML | t(key, vars) |
| src/ui.js:4261 | ui · innerHTML | t(key, vars) |
| src/ui.js:4265 | ui · innerHTML | t(key, vars) |
| src/ui.js:4267 | ui · innerHTML | t(key, vars) |
| src/ui.js:4270 | ui · innerHTML | t(key, vars) |
| src/ui.js:4455 | ui · modal | t(key, vars) |
| src/ui.js:4527 | ui · modal | t(key, vars) |
| src/ui.js:4668 | ui · talkWindow | t(key, vars) |
| src/ui.js:4669 | ui · talkWindow | t(key, vars) |
| src/ui.js:4788 | ui · innerHTML | t(key, vars) |
| src/ui.js:4797 | ui · innerHTML | t(key, vars) |
| src/ui.js:4827 | ui · modal | t(key, vars) |
| src/ui.js:4865 | ui · talkWindow | t(key, vars) |
| src/ui.js:4866 | ui · talkWindow | t(key, vars) |
| src/ui.js:4867 | ui · talkWindow | t(key, vars) |
| src/ui.js:6284 | ui · innerHTML | t(key, vars) |
| src/ui.js:6286 | ui · innerHTML | t(key, vars) |
| src/ui.js:6289 | ui · innerHTML | t(key, vars) |
| src/ui.js:6290 | ui · innerHTML | t(key, vars) |
| src/ui.js:6303 | ui · innerHTML | t(key, vars) |
| src/ui.js:6366 | ui · HTML | t(key, vars) |
| src/ui.js:6377 | ui · HTML | t(key, vars) |
| src/ui.js:7299 | ui · textContent | t(key, vars) |
| src/ui.js:7302 | ui · textContent | t(key, vars) |
| src/ui.js:7312 | ui · textContent | t(key, vars) |
| src/ui.js:7315 | ui · textContent | t(key, vars) |
| src/ui.js:7593 | ui · modal | t(key, vars) |
| src/ui.js:7851 | ui · setAttribute | t(key, vars) |
| src/ui.js:7853 | ui · textContent | t(key, vars) |
| src/ui.js:7854 | ui · textContent | t(key, vars) |
| src/ui.js:7949 | ui · modal | t(key, vars) |
| src/ui.js:7956 | ui · modal | t(key, vars) |
| src/ui.js:7960 | ui · modal | t(key, vars) |
| src/ui.js:7961 | ui · modal | t(key, vars) |
| src/ui.js:7962 | ui · modal | t(key, vars) |
| src/ui.js:8389 | ui · textContent | t(key, vars) |
| src/ui.js:8778 | ui · HTML | t(key, vars) |
| src/ui.js:9575 | ui · innerHTML | t(key, vars) |
| src/ui.js:9690 | ui · modal | t(key, vars) |
| src/ui.js:9694 | ui · modal | t(key, vars) |
| src/ui.js:9704 | ui · modal | t(key, vars) |
| src/ui.js:9882 | ui · modal | t(key, vars) |
| src/ui.js:9917 | ui · HTML | t(key, vars) |
| src/ui.js:9918 | ui · HTML | t(key, vars) |
| src/ui.js:9919 | ui · HTML | t(key, vars) |
| src/ui.js:9923 | ui · HTML | t(key, vars) |
| src/ui.js:9925 | ui · innerHTML | t(key, vars) |
| src/ui.js:9938 | ui · textContent | t(key, vars) |
| src/ui.js:10189 | ui · modal | t(key, vars) |
| src/ui.js:10403 | ui · modal | t(key, vars) |
| src/ui.js:10538 | ui · textContent | t(key, vars) |
| src/ui.js:10659 | ui · modal | t(key, vars) |
| src/ui.js:10835 | ui · innerHTML | t(key, vars) |
| src/ui.js:10841 | ui · innerHTML | t(key, vars) |
