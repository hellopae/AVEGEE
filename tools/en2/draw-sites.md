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
| src/ui.js:4455 | ui · modal | t(key, vars) |
| src/ui.js:4520 | ui · modal | t(key, vars) |
| src/ui.js:4661 | ui · talkWindow | t(key, vars) |
| src/ui.js:4662 | ui · talkWindow | t(key, vars) |
| src/ui.js:4781 | ui · innerHTML | t(key, vars) |
| src/ui.js:4790 | ui · innerHTML | t(key, vars) |
| src/ui.js:4820 | ui · modal | t(key, vars) |
| src/ui.js:4858 | ui · talkWindow | t(key, vars) |
| src/ui.js:4859 | ui · talkWindow | t(key, vars) |
| src/ui.js:4860 | ui · talkWindow | t(key, vars) |
| src/ui.js:6277 | ui · innerHTML | t(key, vars) |
| src/ui.js:6279 | ui · innerHTML | t(key, vars) |
| src/ui.js:6282 | ui · innerHTML | t(key, vars) |
| src/ui.js:6283 | ui · innerHTML | t(key, vars) |
| src/ui.js:6296 | ui · innerHTML | t(key, vars) |
| src/ui.js:6359 | ui · HTML | t(key, vars) |
| src/ui.js:6370 | ui · HTML | t(key, vars) |
| src/ui.js:7292 | ui · textContent | t(key, vars) |
| src/ui.js:7295 | ui · textContent | t(key, vars) |
| src/ui.js:7305 | ui · textContent | t(key, vars) |
| src/ui.js:7308 | ui · textContent | t(key, vars) |
| src/ui.js:7586 | ui · modal | t(key, vars) |
| src/ui.js:7844 | ui · setAttribute | t(key, vars) |
| src/ui.js:7846 | ui · textContent | t(key, vars) |
| src/ui.js:7847 | ui · textContent | t(key, vars) |
| src/ui.js:7942 | ui · modal | t(key, vars) |
| src/ui.js:7949 | ui · modal | t(key, vars) |
| src/ui.js:7953 | ui · modal | t(key, vars) |
| src/ui.js:7954 | ui · modal | t(key, vars) |
| src/ui.js:7955 | ui · modal | t(key, vars) |
| src/ui.js:8382 | ui · textContent | t(key, vars) |
| src/ui.js:8660 | ui · modal | t(key, vars) |
| src/ui.js:8771 | ui · HTML | t(key, vars) |
| src/ui.js:8893 | ui · HTML | t(key, vars) |
| src/ui.js:9020 | ui · innerHTML | t(key, vars) |
| src/ui.js:9170 | ui · innerHTML | t(key, vars) |
| src/ui.js:9187 | ui · textContent | t(key, vars) |
| src/ui.js:9194 | ui · innerHTML | t(key, vars) |
| src/ui.js:9198 | ui · innerHTML | t(key, vars) |
| src/ui.js:9206 | ui · innerHTML | t(key, vars) |
| src/ui.js:9217 | ui · textContent | t(key, vars) |
| src/ui.js:9222 | ui · textContent | t(key, vars) |
| src/ui.js:9236 | ui · textContent | t(key, vars) |
| src/ui.js:9288 | ui · textContent | t(key, vars) |
| src/ui.js:9307 | ui · textContent | t(key, vars) |
| src/ui.js:9390 | ui · innerHTML | t(key, vars) |
| src/ui.js:9561 | ui · innerHTML | t(key, vars) |
| src/ui.js:9642 | ui · modal | t(key, vars) |
| src/ui.js:9644 | ui · modal | t(key, vars) |
| src/ui.js:9650 | ui · modal | t(key, vars) |
| src/ui.js:9676 | ui · modal | t(key, vars) |
| src/ui.js:9680 | ui · modal | t(key, vars) |
| src/ui.js:9690 | ui · modal | t(key, vars) |
| src/ui.js:9868 | ui · modal | t(key, vars) |
| src/ui.js:9903 | ui · HTML | t(key, vars) |
| src/ui.js:9904 | ui · HTML | t(key, vars) |
| src/ui.js:9905 | ui · HTML | t(key, vars) |
| src/ui.js:9909 | ui · HTML | t(key, vars) |
| src/ui.js:9911 | ui · innerHTML | t(key, vars) |
| src/ui.js:9924 | ui · textContent | t(key, vars) |
| src/ui.js:10175 | ui · modal | t(key, vars) |
| src/ui.js:10367 | ui · modal | t(key, vars) |
| src/ui.js:10502 | ui · textContent | t(key, vars) |
| src/ui.js:10623 | ui · modal | t(key, vars) |
| src/ui.js:10799 | ui · innerHTML | t(key, vars) |
| src/ui.js:10805 | ui · innerHTML | t(key, vars) |
| src/worker-ui.js:11 | ui · HTML | t(key, vars) |
| src/worker-ui.js:15 | ui · HTML | t(key, vars) |
