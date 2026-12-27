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
| src/frontier.js:679 | ui · textContent | t(key, vars) |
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
| src/ui.js:2309 | ui · innerHTML | t(key, vars) |
| src/ui.js:2486 | ui · innerHTML | t(key, vars) |
| src/ui.js:2489 | ui · innerHTML | t(key, vars) |
| src/ui.js:2494 | ui · innerHTML | t(key, vars) |
| src/ui.js:2521 | ui · modal | t(key, vars) |
| src/ui.js:2541 | ui · modal | t(key, vars) |
| src/ui.js:2546 | ui · modal | t(key, vars) |
| src/ui.js:2547 | ui · modal | t(key, vars) |
| src/ui.js:2551 | ui · modal | t(key, vars) |
| src/ui.js:2575 | ui · HTML | t(key, vars) |
| src/ui.js:2576 | ui · HTML | t(key, vars) |
| src/ui.js:2586 | ui · modal | t(key, vars) |
| src/ui.js:2593 | ui · modal | t(key, vars) |
| src/ui.js:2594 | ui · modal | t(key, vars) |
| src/ui.js:2597 | ui · modal | t(key, vars) |
| src/ui.js:2599 | ui · modal | t(key, vars) |
| src/ui.js:2657 | ui · innerHTML | t(key, vars) |
| src/ui.js:2674 | ui · innerHTML | t(key, vars) |
| src/ui.js:2713 | ui · modal | t(key, vars) |
| src/ui.js:2754 | ui · HTML | t(key, vars) |
| src/ui.js:2819 | ui · HTML | t(key, vars) |
| src/ui.js:2824 | ui · innerHTML | t(key, vars) |
| src/ui.js:3088 | ui · HTML | t(key, vars) |
| src/ui.js:3091 | ui · HTML | t(key, vars) |
| src/ui.js:3097 | ui · HTML | t(key, vars) |
| src/ui.js:3102 | ui · HTML | t(key, vars) |
| src/ui.js:3553 | ui · innerHTML | t(key, vars) |
| src/ui.js:3907 | ui · HTML | t(key, vars) |
| src/ui.js:3908 | ui · HTML | t(key, vars) |
| src/ui.js:3914 | ui · modal | t(key, vars) |
| src/ui.js:3956 | ui · talkWindow | t(key, vars) |
| src/ui.js:3959 | ui · modal | t(key, vars) |
| src/ui.js:3976 | ui · HTML | t(key, vars) |
| src/ui.js:3979 | ui · HTML | t(key, vars) |
| src/ui.js:4013 | ui · modal | t(key, vars) |
| src/ui.js:4024 | ui · modal | t(key, vars) |
| src/ui.js:4092 | ui · modal | t(key, vars) |
| src/ui.js:4094 | ui · modal | t(key, vars) |
| src/ui.js:4110 | ui · HTML | t(key, vars) |
| src/ui.js:4120 | ui · HTML | t(key, vars) |
| src/ui.js:4121 | ui · HTML | t(key, vars) |
| src/ui.js:4122 | ui · HTML | t(key, vars) |
| src/ui.js:4125 | ui · HTML | t(key, vars) |
| src/ui.js:4130 | ui · HTML | t(key, vars) |
| src/ui.js:4138 | ui · HTML | t(key, vars) |
| src/ui.js:4139 | ui · HTML | t(key, vars) |
| src/ui.js:4140 | ui · HTML | t(key, vars) |
| src/ui.js:4152 | ui · HTML | t(key, vars) |
| src/ui.js:4158 | ui · innerHTML | t(key, vars) |
| src/ui.js:4159 | ui · innerHTML | t(key, vars) |
| src/ui.js:4197 | ui · HTML | t(key, vars) |
| src/ui.js:4206 | ui · HTML | t(key, vars) |
| src/ui.js:4221 | ui · innerHTML | t(key, vars) |
| src/ui.js:4225 | ui · innerHTML | t(key, vars) |
| src/ui.js:4227 | ui · innerHTML | t(key, vars) |
| src/ui.js:4230 | ui · innerHTML | t(key, vars) |
| src/ui.js:4414 | ui · modal | t(key, vars) |
| src/ui.js:4471 | ui · modal | t(key, vars) |
| src/ui.js:4612 | ui · talkWindow | t(key, vars) |
| src/ui.js:4613 | ui · talkWindow | t(key, vars) |
| src/ui.js:4684 | ui · innerHTML | t(key, vars) |
| src/ui.js:4685 | ui · innerHTML | t(key, vars) |
| src/ui.js:4686 | ui · innerHTML | t(key, vars) |
| src/ui.js:4689 | ui · innerHTML | t(key, vars) |
| src/ui.js:4695 | ui · innerHTML | t(key, vars) |
| src/ui.js:4696 | ui · innerHTML | t(key, vars) |
| src/ui.js:4698 | ui · innerHTML | t(key, vars) |
| src/ui.js:4701 | ui · innerHTML | t(key, vars) |
| src/ui.js:4704 | ui · innerHTML | t(key, vars) |
| src/ui.js:4705 | ui · innerHTML | t(key, vars) |
| src/ui.js:4707 | ui · innerHTML | t(key, vars) |
| src/ui.js:4708 | ui · innerHTML | t(key, vars) |
| src/ui.js:4755 | ui · innerHTML | t(key, vars) |
| src/ui.js:4764 | ui · innerHTML | t(key, vars) |
| src/ui.js:4794 | ui · modal | t(key, vars) |
| src/ui.js:4832 | ui · talkWindow | t(key, vars) |
| src/ui.js:4833 | ui · talkWindow | t(key, vars) |
| src/ui.js:4834 | ui · talkWindow | t(key, vars) |
| src/ui.js:6198 | ui · HTML | t(key, vars) |
| src/ui.js:6251 | ui · innerHTML | t(key, vars) |
| src/ui.js:6253 | ui · innerHTML | t(key, vars) |
| src/ui.js:6256 | ui · innerHTML | t(key, vars) |
| src/ui.js:6257 | ui · innerHTML | t(key, vars) |
| src/ui.js:6263 | ui · innerHTML | t(key, vars) |
| src/ui.js:6265 | ui · innerHTML | t(key, vars) |
| src/ui.js:6270 | ui · innerHTML | t(key, vars) |
| src/ui.js:6333 | ui · HTML | t(key, vars) |
| src/ui.js:6344 | ui · HTML | t(key, vars) |
| src/ui.js:7266 | ui · textContent | t(key, vars) |
| src/ui.js:7269 | ui · textContent | t(key, vars) |
| src/ui.js:7279 | ui · textContent | t(key, vars) |
| src/ui.js:7282 | ui · textContent | t(key, vars) |
| src/ui.js:7560 | ui · modal | t(key, vars) |
| src/ui.js:7818 | ui · setAttribute | t(key, vars) |
| src/ui.js:7820 | ui · textContent | t(key, vars) |
| src/ui.js:7821 | ui · textContent | t(key, vars) |
| src/ui.js:7916 | ui · modal | t(key, vars) |
| src/ui.js:7923 | ui · modal | t(key, vars) |
| src/ui.js:7927 | ui · modal | t(key, vars) |
| src/ui.js:7928 | ui · modal | t(key, vars) |
| src/ui.js:7929 | ui · modal | t(key, vars) |
| src/ui.js:8356 | ui · textContent | t(key, vars) |
| src/ui.js:8634 | ui · modal | t(key, vars) |
| src/ui.js:8745 | ui · HTML | t(key, vars) |
| src/ui.js:8864 | ui · HTML | t(key, vars) |
| src/ui.js:8991 | ui · innerHTML | t(key, vars) |
| src/ui.js:9141 | ui · innerHTML | t(key, vars) |
| src/ui.js:9158 | ui · textContent | t(key, vars) |
| src/ui.js:9165 | ui · innerHTML | t(key, vars) |
| src/ui.js:9169 | ui · innerHTML | t(key, vars) |
| src/ui.js:9177 | ui · innerHTML | t(key, vars) |
| src/ui.js:9188 | ui · textContent | t(key, vars) |
| src/ui.js:9193 | ui · textContent | t(key, vars) |
| src/ui.js:9207 | ui · textContent | t(key, vars) |
| src/ui.js:9259 | ui · textContent | t(key, vars) |
| src/ui.js:9278 | ui · textContent | t(key, vars) |
| src/ui.js:9361 | ui · innerHTML | t(key, vars) |
| src/ui.js:9532 | ui · innerHTML | t(key, vars) |
| src/ui.js:9613 | ui · modal | t(key, vars) |
| src/ui.js:9615 | ui · modal | t(key, vars) |
| src/ui.js:9621 | ui · modal | t(key, vars) |
| src/ui.js:9647 | ui · modal | t(key, vars) |
| src/ui.js:9651 | ui · modal | t(key, vars) |
| src/ui.js:9661 | ui · modal | t(key, vars) |
| src/ui.js:9687 | ui · innerHTML | t(key, vars) |
| src/ui.js:9693 | ui · innerHTML | t(key, vars) |
| src/ui.js:9834 | ui · modal | t(key, vars) |
| src/ui.js:9869 | ui · HTML | t(key, vars) |
| src/ui.js:9870 | ui · HTML | t(key, vars) |
| src/ui.js:9871 | ui · HTML | t(key, vars) |
| src/ui.js:9875 | ui · HTML | t(key, vars) |
| src/ui.js:9877 | ui · innerHTML | t(key, vars) |
| src/ui.js:9890 | ui · textContent | t(key, vars) |
| src/ui.js:10109 | ui · modal | t(key, vars) |
| src/ui.js:10127 | ui · modal | t(key, vars) |
| src/ui.js:10318 | ui · modal | t(key, vars) |
| src/ui.js:10526 | ui · modal | t(key, vars) |
| src/ui.js:10713 | ui · innerHTML | t(key, vars) |
| src/ui.js:10719 | ui · innerHTML | t(key, vars) |
| src/worker-ui.js:11 | ui · HTML | t(key, vars) |
| src/worker-ui.js:15 | ui · HTML | t(key, vars) |
