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
| src/team-hud.js:173 | ui · HTML | t(key, vars) |
| src/team-hud.js:181 | ui · HTML | t(key, vars) |
| src/team-hud.js:186 | ui · HTML | t(key, vars) |
| src/team-hud.js:189 | ui · HTML | t(key, vars) |
| src/team-hud.js:190 | ui · HTML | t(key, vars) |
| src/team-hud.js:194 | ui · HTML | t(key, vars) |
| src/team-hud.js:198 | ui · HTML | t(key, vars) |
| src/team-hud.js:201 | ui · HTML | t(key, vars) |
| src/team-hud.js:202 | ui · HTML | t(key, vars) |
| src/team-hud.js:204 | ui · HTML | t(key, vars) |
| src/team-hud.js:210 | ui · HTML | t(key, vars) |
| src/team-hud.js:218 | ui · HTML | t(key, vars) |
| src/team-hud.js:224 | ui · HTML | t(key, vars) |
| src/ui.js:324 | ui · textContent | t(key, vars) |
| src/ui.js:324 | ui · setAttribute | t(key, vars) |
| src/ui.js:644 | ui · textContent | t(key, vars) |
| src/ui.js:715 | ui · modal | t(key, vars) |
| src/ui.js:727 | ui · modal | t(key, vars) |
| src/ui.js:737 | ui · modal | t(key, vars) |
| src/ui.js:751 | ui · modal | t(key, vars) |
| src/ui.js:752 | ui · modal | t(key, vars) |
| src/ui.js:764 | ui · modal | t(key, vars) |
| src/ui.js:852 | ui · innerHTML | t(key, vars) |
| src/ui.js:857 | ui · innerHTML | t(key, vars) |
| src/ui.js:858 | ui · innerHTML | t(key, vars) |
| src/ui.js:861 | ui · innerHTML | t(key, vars) |
| src/ui.js:863 | ui · innerHTML | t(key, vars) |
| src/ui.js:870 | ui · innerHTML | t(key, vars) |
| src/ui.js:873 | ui · innerHTML | t(key, vars) |
| src/ui.js:879 | ui · innerHTML | t(key, vars) |
| src/ui.js:880 | ui · innerHTML | t(key, vars) |
| src/ui.js:888 | ui · innerHTML | t(key, vars) |
| src/ui.js:890 | ui · innerHTML | t(key, vars) |
| src/ui.js:896 | ui · innerHTML | t(key, vars) |
| src/ui.js:898 | ui · innerHTML | t(key, vars) |
| src/ui.js:907 | ui · innerHTML | t(key, vars) |
| src/ui.js:908 | ui · innerHTML | t(key, vars) |
| src/ui.js:910 | ui · innerHTML | t(key, vars) |
| src/ui.js:1010 | ui · HTML | t(key, vars) |
| src/ui.js:1013 | ui · HTML | t(key, vars) |
| src/ui.js:1067 | ui · HTML | t(key, vars) |
| src/ui.js:1077 | ui · HTML | t(key, vars) |
| src/ui.js:1080 | ui · HTML | t(key, vars) |
| src/ui.js:1089 | ui · HTML | t(key, vars) |
| src/ui.js:1095 | ui · HTML | t(key, vars) |
| src/ui.js:1099 | ui · HTML | t(key, vars) |
| src/ui.js:1100 | ui · HTML | t(key, vars) |
| src/ui.js:1101 | ui · HTML | t(key, vars) |
| src/ui.js:1106 | ui · HTML | t(key, vars) |
| src/ui.js:1111 | ui · HTML | t(key, vars) |
| src/ui.js:1117 | ui · HTML | t(key, vars) |
| src/ui.js:1124 | ui · HTML | t(key, vars) |
| src/ui.js:1179 | ui · HTML | t(key, vars) |
| src/ui.js:1229 | ui · HTML | t(key, vars) |
| src/ui.js:1248 | ui · textContent | t(key, vars) |
| src/ui.js:1250 | ui · textContent | t(key, vars) |
| src/ui.js:1251 | ui · textContent | t(key, vars) |
| src/ui.js:1293 | ui · textContent | t(key, vars) |
| src/ui.js:1568 | ui · HTML | t(key, vars) |
| src/ui.js:1581 | ui · innerHTML | t(key, vars) |
| src/ui.js:1584 | ui · HTML | t(key, vars) |
| src/ui.js:1655 | ui · textContent | t(key, vars) |
| src/ui.js:1712 | ui · textContent | t(key, vars) |
| src/ui.js:2342 | ui · innerHTML | t(key, vars) |
| src/ui.js:2519 | ui · innerHTML | t(key, vars) |
| src/ui.js:2522 | ui · innerHTML | t(key, vars) |
| src/ui.js:2527 | ui · innerHTML | t(key, vars) |
| src/ui.js:2554 | ui · modal | t(key, vars) |
| src/ui.js:2574 | ui · modal | t(key, vars) |
| src/ui.js:2579 | ui · modal | t(key, vars) |
| src/ui.js:2580 | ui · modal | t(key, vars) |
| src/ui.js:2584 | ui · modal | t(key, vars) |
| src/ui.js:2608 | ui · HTML | t(key, vars) |
| src/ui.js:2609 | ui · HTML | t(key, vars) |
| src/ui.js:2619 | ui · modal | t(key, vars) |
| src/ui.js:2626 | ui · modal | t(key, vars) |
| src/ui.js:2627 | ui · modal | t(key, vars) |
| src/ui.js:2630 | ui · modal | t(key, vars) |
| src/ui.js:2632 | ui · modal | t(key, vars) |
| src/ui.js:2690 | ui · innerHTML | t(key, vars) |
| src/ui.js:2707 | ui · innerHTML | t(key, vars) |
| src/ui.js:2746 | ui · modal | t(key, vars) |
| src/ui.js:2787 | ui · HTML | t(key, vars) |
| src/ui.js:2852 | ui · HTML | t(key, vars) |
| src/ui.js:2857 | ui · innerHTML | t(key, vars) |
| src/ui.js:3121 | ui · HTML | t(key, vars) |
| src/ui.js:3124 | ui · HTML | t(key, vars) |
| src/ui.js:3130 | ui · HTML | t(key, vars) |
| src/ui.js:3135 | ui · HTML | t(key, vars) |
| src/ui.js:3586 | ui · innerHTML | t(key, vars) |
| src/ui.js:3940 | ui · HTML | t(key, vars) |
| src/ui.js:3941 | ui · HTML | t(key, vars) |
| src/ui.js:3947 | ui · modal | t(key, vars) |
| src/ui.js:3989 | ui · talkWindow | t(key, vars) |
| src/ui.js:3992 | ui · modal | t(key, vars) |
| src/ui.js:4009 | ui · HTML | t(key, vars) |
| src/ui.js:4012 | ui · HTML | t(key, vars) |
| src/ui.js:4046 | ui · modal | t(key, vars) |
| src/ui.js:4057 | ui · modal | t(key, vars) |
| src/ui.js:4125 | ui · modal | t(key, vars) |
| src/ui.js:4127 | ui · modal | t(key, vars) |
| src/ui.js:4143 | ui · HTML | t(key, vars) |
| src/ui.js:4153 | ui · HTML | t(key, vars) |
| src/ui.js:4154 | ui · HTML | t(key, vars) |
| src/ui.js:4155 | ui · HTML | t(key, vars) |
| src/ui.js:4158 | ui · HTML | t(key, vars) |
| src/ui.js:4163 | ui · HTML | t(key, vars) |
| src/ui.js:4171 | ui · HTML | t(key, vars) |
| src/ui.js:4172 | ui · HTML | t(key, vars) |
| src/ui.js:4173 | ui · HTML | t(key, vars) |
| src/ui.js:4185 | ui · HTML | t(key, vars) |
| src/ui.js:4191 | ui · innerHTML | t(key, vars) |
| src/ui.js:4192 | ui · innerHTML | t(key, vars) |
| src/ui.js:4230 | ui · HTML | t(key, vars) |
| src/ui.js:4239 | ui · HTML | t(key, vars) |
| src/ui.js:4254 | ui · innerHTML | t(key, vars) |
| src/ui.js:4258 | ui · innerHTML | t(key, vars) |
| src/ui.js:4260 | ui · innerHTML | t(key, vars) |
| src/ui.js:4263 | ui · innerHTML | t(key, vars) |
| src/ui.js:4447 | ui · modal | t(key, vars) |
| src/ui.js:4504 | ui · modal | t(key, vars) |
| src/ui.js:4645 | ui · talkWindow | t(key, vars) |
| src/ui.js:4646 | ui · talkWindow | t(key, vars) |
| src/ui.js:4726 | ui · innerHTML | t(key, vars) |
| src/ui.js:4727 | ui · innerHTML | t(key, vars) |
| src/ui.js:4728 | ui · innerHTML | t(key, vars) |
| src/ui.js:4731 | ui · innerHTML | t(key, vars) |
| src/ui.js:4737 | ui · innerHTML | t(key, vars) |
| src/ui.js:4738 | ui · innerHTML | t(key, vars) |
| src/ui.js:4740 | ui · innerHTML | t(key, vars) |
| src/ui.js:4743 | ui · innerHTML | t(key, vars) |
| src/ui.js:4746 | ui · innerHTML | t(key, vars) |
| src/ui.js:4747 | ui · innerHTML | t(key, vars) |
| src/ui.js:4749 | ui · innerHTML | t(key, vars) |
| src/ui.js:4750 | ui · innerHTML | t(key, vars) |
| src/ui.js:4799 | ui · innerHTML | t(key, vars) |
| src/ui.js:4808 | ui · innerHTML | t(key, vars) |
| src/ui.js:4838 | ui · modal | t(key, vars) |
| src/ui.js:4876 | ui · talkWindow | t(key, vars) |
| src/ui.js:4877 | ui · talkWindow | t(key, vars) |
| src/ui.js:4878 | ui · talkWindow | t(key, vars) |
| src/ui.js:6242 | ui · HTML | t(key, vars) |
| src/ui.js:6295 | ui · innerHTML | t(key, vars) |
| src/ui.js:6297 | ui · innerHTML | t(key, vars) |
| src/ui.js:6300 | ui · innerHTML | t(key, vars) |
| src/ui.js:6301 | ui · innerHTML | t(key, vars) |
| src/ui.js:6307 | ui · innerHTML | t(key, vars) |
| src/ui.js:6309 | ui · innerHTML | t(key, vars) |
| src/ui.js:6314 | ui · innerHTML | t(key, vars) |
| src/ui.js:6377 | ui · HTML | t(key, vars) |
| src/ui.js:6388 | ui · HTML | t(key, vars) |
| src/ui.js:7310 | ui · textContent | t(key, vars) |
| src/ui.js:7313 | ui · textContent | t(key, vars) |
| src/ui.js:7323 | ui · textContent | t(key, vars) |
| src/ui.js:7326 | ui · textContent | t(key, vars) |
| src/ui.js:7604 | ui · modal | t(key, vars) |
| src/ui.js:7862 | ui · setAttribute | t(key, vars) |
| src/ui.js:7864 | ui · textContent | t(key, vars) |
| src/ui.js:7865 | ui · textContent | t(key, vars) |
| src/ui.js:7960 | ui · modal | t(key, vars) |
| src/ui.js:7967 | ui · modal | t(key, vars) |
| src/ui.js:7971 | ui · modal | t(key, vars) |
| src/ui.js:7972 | ui · modal | t(key, vars) |
| src/ui.js:7973 | ui · modal | t(key, vars) |
| src/ui.js:8400 | ui · textContent | t(key, vars) |
| src/ui.js:8678 | ui · modal | t(key, vars) |
| src/ui.js:8789 | ui · HTML | t(key, vars) |
| src/ui.js:8911 | ui · HTML | t(key, vars) |
| src/ui.js:9038 | ui · innerHTML | t(key, vars) |
| src/ui.js:9188 | ui · innerHTML | t(key, vars) |
| src/ui.js:9205 | ui · textContent | t(key, vars) |
| src/ui.js:9212 | ui · innerHTML | t(key, vars) |
| src/ui.js:9216 | ui · innerHTML | t(key, vars) |
| src/ui.js:9224 | ui · innerHTML | t(key, vars) |
| src/ui.js:9235 | ui · textContent | t(key, vars) |
| src/ui.js:9240 | ui · textContent | t(key, vars) |
| src/ui.js:9254 | ui · textContent | t(key, vars) |
| src/ui.js:9306 | ui · textContent | t(key, vars) |
| src/ui.js:9325 | ui · textContent | t(key, vars) |
| src/ui.js:9408 | ui · innerHTML | t(key, vars) |
| src/ui.js:9579 | ui · innerHTML | t(key, vars) |
| src/ui.js:9660 | ui · modal | t(key, vars) |
| src/ui.js:9662 | ui · modal | t(key, vars) |
| src/ui.js:9668 | ui · modal | t(key, vars) |
| src/ui.js:9694 | ui · modal | t(key, vars) |
| src/ui.js:9698 | ui · modal | t(key, vars) |
| src/ui.js:9708 | ui · modal | t(key, vars) |
| src/ui.js:9734 | ui · innerHTML | t(key, vars) |
| src/ui.js:9740 | ui · innerHTML | t(key, vars) |
| src/ui.js:9882 | ui · modal | t(key, vars) |
| src/ui.js:9917 | ui · HTML | t(key, vars) |
| src/ui.js:9918 | ui · HTML | t(key, vars) |
| src/ui.js:9919 | ui · HTML | t(key, vars) |
| src/ui.js:9923 | ui · HTML | t(key, vars) |
| src/ui.js:9925 | ui · innerHTML | t(key, vars) |
| src/ui.js:9938 | ui · textContent | t(key, vars) |
| src/ui.js:10166 | ui · modal | t(key, vars) |
| src/ui.js:10184 | ui · modal | t(key, vars) |
| src/ui.js:10375 | ui · modal | t(key, vars) |
| src/ui.js:10583 | ui · modal | t(key, vars) |
| src/ui.js:10770 | ui · innerHTML | t(key, vars) |
| src/ui.js:10776 | ui · innerHTML | t(key, vars) |
| src/worker-ui.js:11 | ui · HTML | t(key, vars) |
| src/worker-ui.js:15 | ui · HTML | t(key, vars) |
