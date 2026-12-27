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
| src/team-hud.js:180 | ui · HTML | t(key, vars) |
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
| src/ui.js:3125 | ui · HTML | t(key, vars) |
| src/ui.js:3128 | ui · HTML | t(key, vars) |
| src/ui.js:3134 | ui · HTML | t(key, vars) |
| src/ui.js:3590 | ui · innerHTML | t(key, vars) |
| src/ui.js:3944 | ui · HTML | t(key, vars) |
| src/ui.js:3945 | ui · HTML | t(key, vars) |
| src/ui.js:3951 | ui · modal | t(key, vars) |
| src/ui.js:3993 | ui · talkWindow | t(key, vars) |
| src/ui.js:3996 | ui · modal | t(key, vars) |
| src/ui.js:4013 | ui · HTML | t(key, vars) |
| src/ui.js:4016 | ui · HTML | t(key, vars) |
| src/ui.js:4050 | ui · modal | t(key, vars) |
| src/ui.js:4061 | ui · modal | t(key, vars) |
| src/ui.js:4129 | ui · modal | t(key, vars) |
| src/ui.js:4131 | ui · modal | t(key, vars) |
| src/ui.js:4147 | ui · HTML | t(key, vars) |
| src/ui.js:4157 | ui · HTML | t(key, vars) |
| src/ui.js:4158 | ui · HTML | t(key, vars) |
| src/ui.js:4159 | ui · HTML | t(key, vars) |
| src/ui.js:4162 | ui · HTML | t(key, vars) |
| src/ui.js:4167 | ui · HTML | t(key, vars) |
| src/ui.js:4175 | ui · HTML | t(key, vars) |
| src/ui.js:4176 | ui · HTML | t(key, vars) |
| src/ui.js:4177 | ui · HTML | t(key, vars) |
| src/ui.js:4189 | ui · HTML | t(key, vars) |
| src/ui.js:4195 | ui · innerHTML | t(key, vars) |
| src/ui.js:4196 | ui · innerHTML | t(key, vars) |
| src/ui.js:4234 | ui · HTML | t(key, vars) |
| src/ui.js:4243 | ui · HTML | t(key, vars) |
| src/ui.js:4258 | ui · innerHTML | t(key, vars) |
| src/ui.js:4262 | ui · innerHTML | t(key, vars) |
| src/ui.js:4264 | ui · innerHTML | t(key, vars) |
| src/ui.js:4267 | ui · innerHTML | t(key, vars) |
| src/ui.js:4451 | ui · modal | t(key, vars) |
| src/ui.js:4508 | ui · modal | t(key, vars) |
| src/ui.js:4649 | ui · talkWindow | t(key, vars) |
| src/ui.js:4650 | ui · talkWindow | t(key, vars) |
| src/ui.js:4744 | ui · innerHTML | t(key, vars) |
| src/ui.js:4746 | ui · innerHTML | t(key, vars) |
| src/ui.js:4762 | ui · innerHTML | t(key, vars) |
| src/ui.js:4765 | ui · innerHTML | t(key, vars) |
| src/ui.js:4766 | ui · innerHTML | t(key, vars) |
| src/ui.js:4768 | ui · innerHTML | t(key, vars) |
| src/ui.js:4769 | ui · innerHTML | t(key, vars) |
| src/ui.js:4809 | ui · innerHTML | t(key, vars) |
| src/ui.js:4818 | ui · innerHTML | t(key, vars) |
| src/ui.js:4848 | ui · modal | t(key, vars) |
| src/ui.js:4886 | ui · talkWindow | t(key, vars) |
| src/ui.js:4887 | ui · talkWindow | t(key, vars) |
| src/ui.js:4888 | ui · talkWindow | t(key, vars) |
| src/ui.js:6305 | ui · innerHTML | t(key, vars) |
| src/ui.js:6307 | ui · innerHTML | t(key, vars) |
| src/ui.js:6310 | ui · innerHTML | t(key, vars) |
| src/ui.js:6311 | ui · innerHTML | t(key, vars) |
| src/ui.js:6317 | ui · innerHTML | t(key, vars) |
| src/ui.js:6319 | ui · innerHTML | t(key, vars) |
| src/ui.js:6324 | ui · innerHTML | t(key, vars) |
| src/ui.js:6387 | ui · HTML | t(key, vars) |
| src/ui.js:6398 | ui · HTML | t(key, vars) |
| src/ui.js:7320 | ui · textContent | t(key, vars) |
| src/ui.js:7323 | ui · textContent | t(key, vars) |
| src/ui.js:7333 | ui · textContent | t(key, vars) |
| src/ui.js:7336 | ui · textContent | t(key, vars) |
| src/ui.js:7614 | ui · modal | t(key, vars) |
| src/ui.js:7872 | ui · setAttribute | t(key, vars) |
| src/ui.js:7874 | ui · textContent | t(key, vars) |
| src/ui.js:7875 | ui · textContent | t(key, vars) |
| src/ui.js:7970 | ui · modal | t(key, vars) |
| src/ui.js:7977 | ui · modal | t(key, vars) |
| src/ui.js:7981 | ui · modal | t(key, vars) |
| src/ui.js:7982 | ui · modal | t(key, vars) |
| src/ui.js:7983 | ui · modal | t(key, vars) |
| src/ui.js:8410 | ui · textContent | t(key, vars) |
| src/ui.js:8688 | ui · modal | t(key, vars) |
| src/ui.js:8799 | ui · HTML | t(key, vars) |
| src/ui.js:8921 | ui · HTML | t(key, vars) |
| src/ui.js:9048 | ui · innerHTML | t(key, vars) |
| src/ui.js:9198 | ui · innerHTML | t(key, vars) |
| src/ui.js:9215 | ui · textContent | t(key, vars) |
| src/ui.js:9222 | ui · innerHTML | t(key, vars) |
| src/ui.js:9226 | ui · innerHTML | t(key, vars) |
| src/ui.js:9234 | ui · innerHTML | t(key, vars) |
| src/ui.js:9245 | ui · textContent | t(key, vars) |
| src/ui.js:9250 | ui · textContent | t(key, vars) |
| src/ui.js:9264 | ui · textContent | t(key, vars) |
| src/ui.js:9316 | ui · textContent | t(key, vars) |
| src/ui.js:9335 | ui · textContent | t(key, vars) |
| src/ui.js:9418 | ui · innerHTML | t(key, vars) |
| src/ui.js:9589 | ui · innerHTML | t(key, vars) |
| src/ui.js:9670 | ui · modal | t(key, vars) |
| src/ui.js:9672 | ui · modal | t(key, vars) |
| src/ui.js:9678 | ui · modal | t(key, vars) |
| src/ui.js:9704 | ui · modal | t(key, vars) |
| src/ui.js:9708 | ui · modal | t(key, vars) |
| src/ui.js:9718 | ui · modal | t(key, vars) |
| src/ui.js:9896 | ui · modal | t(key, vars) |
| src/ui.js:9931 | ui · HTML | t(key, vars) |
| src/ui.js:9932 | ui · HTML | t(key, vars) |
| src/ui.js:9933 | ui · HTML | t(key, vars) |
| src/ui.js:9937 | ui · HTML | t(key, vars) |
| src/ui.js:9939 | ui · innerHTML | t(key, vars) |
| src/ui.js:9952 | ui · textContent | t(key, vars) |
| src/ui.js:10201 | ui · modal | t(key, vars) |
| src/ui.js:10393 | ui · modal | t(key, vars) |
| src/ui.js:10788 | ui · innerHTML | t(key, vars) |
| src/ui.js:10794 | ui · innerHTML | t(key, vars) |
| src/worker-ui.js:11 | ui · HTML | t(key, vars) |
| src/worker-ui.js:15 | ui · HTML | t(key, vars) |
