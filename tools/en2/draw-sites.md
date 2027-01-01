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
| src/team-hud.js:57 | ui · HTML | t(key, vars) |
| src/team-hud.js:108 | ui · HTML | t(key, vars) |
| src/team-hud.js:114 | ui · HTML | t(key, vars) |
| src/team-hud.js:180 | ui · HTML | t(key, vars) |
| src/team-hud.js:188 | ui · HTML | t(key, vars) |
| src/team-hud.js:193 | ui · HTML | t(key, vars) |
| src/team-hud.js:196 | ui · HTML | t(key, vars) |
| src/team-hud.js:197 | ui · HTML | t(key, vars) |
| src/team-hud.js:201 | ui · HTML | t(key, vars) |
| src/team-hud.js:211 | ui · HTML | t(key, vars) |
| src/team-hud.js:219 | ui · HTML | t(key, vars) |
| src/team-hud.js:220 | ui · HTML | t(key, vars) |
| src/team-hud.js:222 | ui · HTML | t(key, vars) |
| src/team-hud.js:228 | ui · HTML | t(key, vars) |
| src/team-hud.js:236 | ui · HTML | t(key, vars) |
| src/team-hud.js:242 | ui · HTML | t(key, vars) |
| src/ui.js:324 | ui · textContent | t(key, vars) |
| src/ui.js:324 | ui · setAttribute | t(key, vars) |
| src/ui.js:644 | ui · textContent | t(key, vars) |
| src/ui.js:716 | ui · modal | t(key, vars) |
| src/ui.js:728 | ui · modal | t(key, vars) |
| src/ui.js:738 | ui · modal | t(key, vars) |
| src/ui.js:752 | ui · modal | t(key, vars) |
| src/ui.js:753 | ui · modal | t(key, vars) |
| src/ui.js:765 | ui · modal | t(key, vars) |
| src/ui.js:853 | ui · innerHTML | t(key, vars) |
| src/ui.js:858 | ui · innerHTML | t(key, vars) |
| src/ui.js:859 | ui · innerHTML | t(key, vars) |
| src/ui.js:862 | ui · innerHTML | t(key, vars) |
| src/ui.js:864 | ui · innerHTML | t(key, vars) |
| src/ui.js:871 | ui · innerHTML | t(key, vars) |
| src/ui.js:874 | ui · innerHTML | t(key, vars) |
| src/ui.js:880 | ui · innerHTML | t(key, vars) |
| src/ui.js:881 | ui · innerHTML | t(key, vars) |
| src/ui.js:889 | ui · innerHTML | t(key, vars) |
| src/ui.js:891 | ui · innerHTML | t(key, vars) |
| src/ui.js:897 | ui · innerHTML | t(key, vars) |
| src/ui.js:899 | ui · innerHTML | t(key, vars) |
| src/ui.js:908 | ui · innerHTML | t(key, vars) |
| src/ui.js:909 | ui · innerHTML | t(key, vars) |
| src/ui.js:911 | ui · innerHTML | t(key, vars) |
| src/ui.js:1011 | ui · HTML | t(key, vars) |
| src/ui.js:1014 | ui · HTML | t(key, vars) |
| src/ui.js:1068 | ui · HTML | t(key, vars) |
| src/ui.js:1078 | ui · HTML | t(key, vars) |
| src/ui.js:1081 | ui · HTML | t(key, vars) |
| src/ui.js:1090 | ui · HTML | t(key, vars) |
| src/ui.js:1096 | ui · HTML | t(key, vars) |
| src/ui.js:1100 | ui · HTML | t(key, vars) |
| src/ui.js:1101 | ui · HTML | t(key, vars) |
| src/ui.js:1102 | ui · HTML | t(key, vars) |
| src/ui.js:1107 | ui · HTML | t(key, vars) |
| src/ui.js:1112 | ui · HTML | t(key, vars) |
| src/ui.js:1118 | ui · HTML | t(key, vars) |
| src/ui.js:1125 | ui · HTML | t(key, vars) |
| src/ui.js:1180 | ui · HTML | t(key, vars) |
| src/ui.js:1230 | ui · HTML | t(key, vars) |
| src/ui.js:1249 | ui · textContent | t(key, vars) |
| src/ui.js:1251 | ui · textContent | t(key, vars) |
| src/ui.js:1252 | ui · textContent | t(key, vars) |
| src/ui.js:1294 | ui · textContent | t(key, vars) |
| src/ui.js:1569 | ui · HTML | t(key, vars) |
| src/ui.js:1582 | ui · innerHTML | t(key, vars) |
| src/ui.js:1585 | ui · HTML | t(key, vars) |
| src/ui.js:1656 | ui · textContent | t(key, vars) |
| src/ui.js:1713 | ui · textContent | t(key, vars) |
| src/ui.js:2343 | ui · innerHTML | t(key, vars) |
| src/ui.js:2520 | ui · innerHTML | t(key, vars) |
| src/ui.js:2523 | ui · innerHTML | t(key, vars) |
| src/ui.js:2528 | ui · innerHTML | t(key, vars) |
| src/ui.js:2555 | ui · modal | t(key, vars) |
| src/ui.js:2575 | ui · modal | t(key, vars) |
| src/ui.js:2580 | ui · modal | t(key, vars) |
| src/ui.js:2581 | ui · modal | t(key, vars) |
| src/ui.js:2585 | ui · modal | t(key, vars) |
| src/ui.js:2609 | ui · HTML | t(key, vars) |
| src/ui.js:2610 | ui · HTML | t(key, vars) |
| src/ui.js:2620 | ui · modal | t(key, vars) |
| src/ui.js:2627 | ui · modal | t(key, vars) |
| src/ui.js:2628 | ui · modal | t(key, vars) |
| src/ui.js:2631 | ui · modal | t(key, vars) |
| src/ui.js:2633 | ui · modal | t(key, vars) |
| src/ui.js:2691 | ui · innerHTML | t(key, vars) |
| src/ui.js:2708 | ui · innerHTML | t(key, vars) |
| src/ui.js:2747 | ui · modal | t(key, vars) |
| src/ui.js:2788 | ui · HTML | t(key, vars) |
| src/ui.js:2853 | ui · HTML | t(key, vars) |
| src/ui.js:2858 | ui · innerHTML | t(key, vars) |
| src/ui.js:3122 | ui · HTML | t(key, vars) |
| src/ui.js:3125 | ui · HTML | t(key, vars) |
| src/ui.js:3131 | ui · HTML | t(key, vars) |
| src/ui.js:3136 | ui · HTML | t(key, vars) |
| src/ui.js:3587 | ui · innerHTML | t(key, vars) |
| src/ui.js:3941 | ui · HTML | t(key, vars) |
| src/ui.js:3942 | ui · HTML | t(key, vars) |
| src/ui.js:3948 | ui · modal | t(key, vars) |
| src/ui.js:3990 | ui · talkWindow | t(key, vars) |
| src/ui.js:3993 | ui · modal | t(key, vars) |
| src/ui.js:4010 | ui · HTML | t(key, vars) |
| src/ui.js:4013 | ui · HTML | t(key, vars) |
| src/ui.js:4047 | ui · modal | t(key, vars) |
| src/ui.js:4058 | ui · modal | t(key, vars) |
| src/ui.js:4126 | ui · modal | t(key, vars) |
| src/ui.js:4128 | ui · modal | t(key, vars) |
| src/ui.js:4144 | ui · HTML | t(key, vars) |
| src/ui.js:4154 | ui · HTML | t(key, vars) |
| src/ui.js:4155 | ui · HTML | t(key, vars) |
| src/ui.js:4156 | ui · HTML | t(key, vars) |
| src/ui.js:4159 | ui · HTML | t(key, vars) |
| src/ui.js:4164 | ui · HTML | t(key, vars) |
| src/ui.js:4172 | ui · HTML | t(key, vars) |
| src/ui.js:4173 | ui · HTML | t(key, vars) |
| src/ui.js:4174 | ui · HTML | t(key, vars) |
| src/ui.js:4186 | ui · HTML | t(key, vars) |
| src/ui.js:4192 | ui · innerHTML | t(key, vars) |
| src/ui.js:4193 | ui · innerHTML | t(key, vars) |
| src/ui.js:4231 | ui · HTML | t(key, vars) |
| src/ui.js:4240 | ui · HTML | t(key, vars) |
| src/ui.js:4255 | ui · innerHTML | t(key, vars) |
| src/ui.js:4259 | ui · innerHTML | t(key, vars) |
| src/ui.js:4261 | ui · innerHTML | t(key, vars) |
| src/ui.js:4264 | ui · innerHTML | t(key, vars) |
| src/ui.js:4448 | ui · modal | t(key, vars) |
| src/ui.js:4505 | ui · modal | t(key, vars) |
| src/ui.js:4646 | ui · talkWindow | t(key, vars) |
| src/ui.js:4647 | ui · talkWindow | t(key, vars) |
| src/ui.js:4741 | ui · innerHTML | t(key, vars) |
| src/ui.js:4743 | ui · innerHTML | t(key, vars) |
| src/ui.js:4759 | ui · innerHTML | t(key, vars) |
| src/ui.js:4762 | ui · innerHTML | t(key, vars) |
| src/ui.js:4763 | ui · innerHTML | t(key, vars) |
| src/ui.js:4765 | ui · innerHTML | t(key, vars) |
| src/ui.js:4766 | ui · innerHTML | t(key, vars) |
| src/ui.js:4806 | ui · innerHTML | t(key, vars) |
| src/ui.js:4815 | ui · innerHTML | t(key, vars) |
| src/ui.js:4845 | ui · modal | t(key, vars) |
| src/ui.js:4883 | ui · talkWindow | t(key, vars) |
| src/ui.js:4884 | ui · talkWindow | t(key, vars) |
| src/ui.js:4885 | ui · talkWindow | t(key, vars) |
| src/ui.js:6249 | ui · HTML | t(key, vars) |
| src/ui.js:6302 | ui · innerHTML | t(key, vars) |
| src/ui.js:6304 | ui · innerHTML | t(key, vars) |
| src/ui.js:6307 | ui · innerHTML | t(key, vars) |
| src/ui.js:6308 | ui · innerHTML | t(key, vars) |
| src/ui.js:6314 | ui · innerHTML | t(key, vars) |
| src/ui.js:6316 | ui · innerHTML | t(key, vars) |
| src/ui.js:6321 | ui · innerHTML | t(key, vars) |
| src/ui.js:6384 | ui · HTML | t(key, vars) |
| src/ui.js:6395 | ui · HTML | t(key, vars) |
| src/ui.js:7317 | ui · textContent | t(key, vars) |
| src/ui.js:7320 | ui · textContent | t(key, vars) |
| src/ui.js:7330 | ui · textContent | t(key, vars) |
| src/ui.js:7333 | ui · textContent | t(key, vars) |
| src/ui.js:7611 | ui · modal | t(key, vars) |
| src/ui.js:7869 | ui · setAttribute | t(key, vars) |
| src/ui.js:7871 | ui · textContent | t(key, vars) |
| src/ui.js:7872 | ui · textContent | t(key, vars) |
| src/ui.js:7967 | ui · modal | t(key, vars) |
| src/ui.js:7974 | ui · modal | t(key, vars) |
| src/ui.js:7978 | ui · modal | t(key, vars) |
| src/ui.js:7979 | ui · modal | t(key, vars) |
| src/ui.js:7980 | ui · modal | t(key, vars) |
| src/ui.js:8407 | ui · textContent | t(key, vars) |
| src/ui.js:8685 | ui · modal | t(key, vars) |
| src/ui.js:8796 | ui · HTML | t(key, vars) |
| src/ui.js:8918 | ui · HTML | t(key, vars) |
| src/ui.js:9045 | ui · innerHTML | t(key, vars) |
| src/ui.js:9195 | ui · innerHTML | t(key, vars) |
| src/ui.js:9212 | ui · textContent | t(key, vars) |
| src/ui.js:9219 | ui · innerHTML | t(key, vars) |
| src/ui.js:9223 | ui · innerHTML | t(key, vars) |
| src/ui.js:9231 | ui · innerHTML | t(key, vars) |
| src/ui.js:9242 | ui · textContent | t(key, vars) |
| src/ui.js:9247 | ui · textContent | t(key, vars) |
| src/ui.js:9261 | ui · textContent | t(key, vars) |
| src/ui.js:9313 | ui · textContent | t(key, vars) |
| src/ui.js:9332 | ui · textContent | t(key, vars) |
| src/ui.js:9415 | ui · innerHTML | t(key, vars) |
| src/ui.js:9586 | ui · innerHTML | t(key, vars) |
| src/ui.js:9667 | ui · modal | t(key, vars) |
| src/ui.js:9669 | ui · modal | t(key, vars) |
| src/ui.js:9675 | ui · modal | t(key, vars) |
| src/ui.js:9701 | ui · modal | t(key, vars) |
| src/ui.js:9705 | ui · modal | t(key, vars) |
| src/ui.js:9715 | ui · modal | t(key, vars) |
| src/ui.js:9741 | ui · innerHTML | t(key, vars) |
| src/ui.js:9747 | ui · innerHTML | t(key, vars) |
| src/ui.js:9892 | ui · modal | t(key, vars) |
| src/ui.js:9927 | ui · HTML | t(key, vars) |
| src/ui.js:9928 | ui · HTML | t(key, vars) |
| src/ui.js:9929 | ui · HTML | t(key, vars) |
| src/ui.js:9933 | ui · HTML | t(key, vars) |
| src/ui.js:9935 | ui · innerHTML | t(key, vars) |
| src/ui.js:9948 | ui · textContent | t(key, vars) |
| src/ui.js:10176 | ui · modal | t(key, vars) |
| src/ui.js:10194 | ui · modal | t(key, vars) |
| src/ui.js:10385 | ui · modal | t(key, vars) |
| src/ui.js:10593 | ui · modal | t(key, vars) |
| src/ui.js:10780 | ui · innerHTML | t(key, vars) |
| src/ui.js:10786 | ui · innerHTML | t(key, vars) |
| src/worker-ui.js:11 | ui · HTML | t(key, vars) |
| src/worker-ui.js:15 | ui · HTML | t(key, vars) |
