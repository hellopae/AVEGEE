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
| src/minigames/dab.js:63 | ui · textContent | t(key, vars) |
| src/minigames/krata.js:53 | ui · textContent | t(key, vars) |
| src/minigames/krata.js:57 | ui · textContent | t(key, vars) |
| src/minigames/lan.js:34 | ui · textContent | t(key, vars) |
| src/minigames/lan.js:35 | ui · setAttribute | t(key, vars) |
| src/minigames/ngiw.js:40 | ui · textContent | t(key, vars) |
| src/minigames/sawan.js:34 | ui · textContent | t(key, vars) |
| src/minigames/sawan.js:38 | ui · textContent | t(key, vars) |
| src/minigames/stone-yard.js:94 | ui · strokeText | t(key, vars) |
| src/minigames/stone-yard.js:95 | ui · fillText | t(key, vars) |
| src/minigames/stone-yard.js:115 | ui · textContent | t(key, vars) |
| src/minigames/stone-yard.js:116 | ui · textContent | t(key, vars) |
| src/minigames/training/breath.js:66 | ui · textContent | t(key, vars) |
| src/minigames/training/breath.js:67 | ui · textContent | t(key, vars) |
| src/minigames/training/breath.js:68 | ui · textContent | t(key, vars) |
| src/minigames/training/breath.js:140 | ui · textContent | t(key, vars) |
| src/minigames/training/documents.js:85 | ui · textContent | t(key, vars) |
| src/minigames/training/documents.js:87 | ui · textContent | t(key, vars) |
| src/minigames/training/documents.js:88 | ui · textContent | t(key, vars) |
| src/minigames/training/documents.js:94 | ui · setAttribute | t(key, vars) |
| src/minigames/training/host.js:14 | ui · setAttribute | t(key, vars) |
| src/minigames/training/host.js:19 | ui · textContent | t(key, vars) |
| src/minigames/training/host.js:24 | ui · setAttribute | t(key, vars) |
| src/minigames/training/host.js:66 | ui · textContent | t(key, vars) |
| src/minigames/training/host.js:67 | ui · textContent | t(key, vars) |
| src/minigames/training/mirror.js:215 | ui · textContent | t(key, vars) |
| src/minigames/training/mirror.js:216 | ui · textContent | t(key, vars) |
| src/minigames/training/mirror.js:217 | ui · textContent | t(key, vars) |
| src/minigames/training/mirror.js:321 | ui · textContent | t(key, vars) |
| src/minigames/training/sword-panel.js:31 | ui · setAttribute | t(key, vars) |
| src/minigames/training/sword-panel.js:40 | ui · setAttribute | t(key, vars) |
| src/minigames/training/sword-panel.js:44 | ui · textContent | t(key, vars) |
| src/minigames/training/sword-panel.js:61 | ui · textContent | t(key, vars) |
| src/minigames/training/sword-panel.js:106 | ui · fillText | t(key, vars) |
| src/minigames/training/targets.js:79 | ui · textContent | t(key, vars) |
| src/nira-combat.js:140 | ui · setAttribute | t(key, vars) |
| src/nira-combat.js:145 | ui · textContent | t(key, vars) |
| src/nira-combat.js:147 | ui · textContent | t(key, vars) |
| src/preload.js:73 | ui · innerHTML | t(key, vars) |
| src/preload.js:81 | ui · innerHTML | t(key, vars) |
| src/sentence-colors.js:8 | ui · HTML | t(key, vars) |
| src/ui.js:325 | ui · textContent | t(key, vars) |
| src/ui.js:325 | ui · setAttribute | t(key, vars) |
| src/ui.js:645 | ui · textContent | t(key, vars) |
| src/ui.js:717 | ui · modal | t(key, vars) |
| src/ui.js:729 | ui · modal | t(key, vars) |
| src/ui.js:739 | ui · modal | t(key, vars) |
| src/ui.js:753 | ui · modal | t(key, vars) |
| src/ui.js:754 | ui · modal | t(key, vars) |
| src/ui.js:766 | ui · modal | t(key, vars) |
| src/ui.js:854 | ui · innerHTML | t(key, vars) |
| src/ui.js:859 | ui · innerHTML | t(key, vars) |
| src/ui.js:860 | ui · innerHTML | t(key, vars) |
| src/ui.js:863 | ui · innerHTML | t(key, vars) |
| src/ui.js:865 | ui · innerHTML | t(key, vars) |
| src/ui.js:872 | ui · innerHTML | t(key, vars) |
| src/ui.js:875 | ui · innerHTML | t(key, vars) |
| src/ui.js:881 | ui · innerHTML | t(key, vars) |
| src/ui.js:882 | ui · innerHTML | t(key, vars) |
| src/ui.js:890 | ui · innerHTML | t(key, vars) |
| src/ui.js:892 | ui · innerHTML | t(key, vars) |
| src/ui.js:898 | ui · innerHTML | t(key, vars) |
| src/ui.js:900 | ui · innerHTML | t(key, vars) |
| src/ui.js:909 | ui · innerHTML | t(key, vars) |
| src/ui.js:910 | ui · innerHTML | t(key, vars) |
| src/ui.js:912 | ui · innerHTML | t(key, vars) |
| src/ui.js:1012 | ui · HTML | t(key, vars) |
| src/ui.js:1015 | ui · HTML | t(key, vars) |
| src/ui.js:1069 | ui · HTML | t(key, vars) |
| src/ui.js:1079 | ui · HTML | t(key, vars) |
| src/ui.js:1093 | ui · HTML | t(key, vars) |
| src/ui.js:1099 | ui · HTML | t(key, vars) |
| src/ui.js:1103 | ui · HTML | t(key, vars) |
| src/ui.js:1104 | ui · HTML | t(key, vars) |
| src/ui.js:1105 | ui · HTML | t(key, vars) |
| src/ui.js:1110 | ui · HTML | t(key, vars) |
| src/ui.js:1115 | ui · HTML | t(key, vars) |
| src/ui.js:1121 | ui · HTML | t(key, vars) |
| src/ui.js:1128 | ui · HTML | t(key, vars) |
| src/ui.js:1183 | ui · HTML | t(key, vars) |
| src/ui.js:1233 | ui · HTML | t(key, vars) |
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
| src/ui.js:3947 | ui · HTML | t(key, vars) |
| src/ui.js:3948 | ui · HTML | t(key, vars) |
| src/ui.js:4053 | ui · modal | t(key, vars) |
| src/ui.js:4064 | ui · modal | t(key, vars) |
| src/ui.js:4132 | ui · modal | t(key, vars) |
| src/ui.js:4134 | ui · modal | t(key, vars) |
| src/ui.js:4150 | ui · HTML | t(key, vars) |
| src/ui.js:4160 | ui · HTML | t(key, vars) |
| src/ui.js:4161 | ui · HTML | t(key, vars) |
| src/ui.js:4162 | ui · HTML | t(key, vars) |
| src/ui.js:4165 | ui · HTML | t(key, vars) |
| src/ui.js:4170 | ui · HTML | t(key, vars) |
| src/ui.js:4178 | ui · HTML | t(key, vars) |
| src/ui.js:4179 | ui · HTML | t(key, vars) |
| src/ui.js:4180 | ui · HTML | t(key, vars) |
| src/ui.js:4192 | ui · HTML | t(key, vars) |
| src/ui.js:4198 | ui · innerHTML | t(key, vars) |
| src/ui.js:4199 | ui · innerHTML | t(key, vars) |
| src/ui.js:4237 | ui · HTML | t(key, vars) |
| src/ui.js:4246 | ui · HTML | t(key, vars) |
| src/ui.js:4261 | ui · innerHTML | t(key, vars) |
| src/ui.js:4265 | ui · innerHTML | t(key, vars) |
| src/ui.js:4267 | ui · innerHTML | t(key, vars) |
| src/ui.js:4270 | ui · innerHTML | t(key, vars) |
| src/ui.js:4454 | ui · modal | t(key, vars) |
| src/ui.js:4511 | ui · modal | t(key, vars) |
| src/ui.js:4652 | ui · talkWindow | t(key, vars) |
| src/ui.js:4653 | ui · talkWindow | t(key, vars) |
| src/ui.js:4772 | ui · innerHTML | t(key, vars) |
| src/ui.js:4781 | ui · innerHTML | t(key, vars) |
| src/ui.js:4811 | ui · modal | t(key, vars) |
| src/ui.js:4849 | ui · talkWindow | t(key, vars) |
| src/ui.js:4850 | ui · talkWindow | t(key, vars) |
| src/ui.js:4851 | ui · talkWindow | t(key, vars) |
| src/ui.js:6268 | ui · innerHTML | t(key, vars) |
| src/ui.js:6270 | ui · innerHTML | t(key, vars) |
| src/ui.js:6273 | ui · innerHTML | t(key, vars) |
| src/ui.js:6274 | ui · innerHTML | t(key, vars) |
| src/ui.js:6280 | ui · innerHTML | t(key, vars) |
| src/ui.js:6282 | ui · innerHTML | t(key, vars) |
| src/ui.js:6287 | ui · innerHTML | t(key, vars) |
| src/ui.js:6350 | ui · HTML | t(key, vars) |
| src/ui.js:6361 | ui · HTML | t(key, vars) |
| src/ui.js:7283 | ui · textContent | t(key, vars) |
| src/ui.js:7286 | ui · textContent | t(key, vars) |
| src/ui.js:7296 | ui · textContent | t(key, vars) |
| src/ui.js:7299 | ui · textContent | t(key, vars) |
| src/ui.js:7577 | ui · modal | t(key, vars) |
| src/ui.js:7835 | ui · setAttribute | t(key, vars) |
| src/ui.js:7837 | ui · textContent | t(key, vars) |
| src/ui.js:7838 | ui · textContent | t(key, vars) |
| src/ui.js:7933 | ui · modal | t(key, vars) |
| src/ui.js:7940 | ui · modal | t(key, vars) |
| src/ui.js:7944 | ui · modal | t(key, vars) |
| src/ui.js:7945 | ui · modal | t(key, vars) |
| src/ui.js:7946 | ui · modal | t(key, vars) |
| src/ui.js:8373 | ui · textContent | t(key, vars) |
| src/ui.js:8651 | ui · modal | t(key, vars) |
| src/ui.js:8762 | ui · HTML | t(key, vars) |
| src/ui.js:8884 | ui · HTML | t(key, vars) |
| src/ui.js:9011 | ui · innerHTML | t(key, vars) |
| src/ui.js:9161 | ui · innerHTML | t(key, vars) |
| src/ui.js:9178 | ui · textContent | t(key, vars) |
| src/ui.js:9185 | ui · innerHTML | t(key, vars) |
| src/ui.js:9189 | ui · innerHTML | t(key, vars) |
| src/ui.js:9197 | ui · innerHTML | t(key, vars) |
| src/ui.js:9208 | ui · textContent | t(key, vars) |
| src/ui.js:9213 | ui · textContent | t(key, vars) |
| src/ui.js:9227 | ui · textContent | t(key, vars) |
| src/ui.js:9279 | ui · textContent | t(key, vars) |
| src/ui.js:9298 | ui · textContent | t(key, vars) |
| src/ui.js:9381 | ui · innerHTML | t(key, vars) |
| src/ui.js:9552 | ui · innerHTML | t(key, vars) |
| src/ui.js:9633 | ui · modal | t(key, vars) |
| src/ui.js:9635 | ui · modal | t(key, vars) |
| src/ui.js:9641 | ui · modal | t(key, vars) |
| src/ui.js:9667 | ui · modal | t(key, vars) |
| src/ui.js:9671 | ui · modal | t(key, vars) |
| src/ui.js:9681 | ui · modal | t(key, vars) |
| src/ui.js:9859 | ui · modal | t(key, vars) |
| src/ui.js:9894 | ui · HTML | t(key, vars) |
| src/ui.js:9895 | ui · HTML | t(key, vars) |
| src/ui.js:9896 | ui · HTML | t(key, vars) |
| src/ui.js:9900 | ui · HTML | t(key, vars) |
| src/ui.js:9902 | ui · innerHTML | t(key, vars) |
| src/ui.js:9915 | ui · textContent | t(key, vars) |
| src/ui.js:10166 | ui · modal | t(key, vars) |
| src/ui.js:10358 | ui · modal | t(key, vars) |
| src/ui.js:10493 | ui · textContent | t(key, vars) |
| src/ui.js:10614 | ui · modal | t(key, vars) |
| src/ui.js:10790 | ui · innerHTML | t(key, vars) |
| src/ui.js:10796 | ui · innerHTML | t(key, vars) |
| src/worker-ui.js:11 | ui · HTML | t(key, vars) |
| src/worker-ui.js:15 | ui · HTML | t(key, vars) |
