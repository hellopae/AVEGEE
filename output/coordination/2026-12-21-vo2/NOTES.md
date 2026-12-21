# VO2 · เสียงพากย์ 21 ธ.ค. 2569

ใช้ต้นฉบับของคุณเป้ครบ 52 รายการ แปลงใหม่ 51 ไฟล์ และใช้เสียงชื่อท่าไทยจาก B1 ต่ออีก 1 ไฟล์ ไม่มีเสียงสังเคราะห์หรือไฟล์ M4A เข้า Git

## การจับคู่และประเด็นให้คุณเป้ตัดสิน

- ฟัง MP3 ไทยจาก VO1 ที่อยู่ในฐานงานแล้ว ช่วงฟันปิดท้าย A พูด “ปิดคดี” และ B พูด “พิพากษา” จึงจับคู่กับ Case closed และ Judgement ตามลำดับ ช่วงชนะ A พูด “เย่ ไปกันต่อ” และ B พูด “ไชโย ชนะแล้ว” จึงจับคู่กับ Yay! Let's keep going และ Hooray! We won ต่างจากรายการเบื้องต้นสองตำแหน่ง
- ตารางระบุ “แก้ไขชื่อ” 6 แถว แม้ข้อความท้ายใบงานระบุ 7 ท่า เปลี่ยนเฉพาะ 6 แถวตามตารางด้านล่าง โดยแก้ต้นทางของชื่อที่การ์ด เมนู และคัตซีนใช้ร่วมกัน ไม่เปลี่ยน ID หรือค่าต่อสู้
- **ขอยืนยันกับคุณเป้เรื่องลูแปง / แพตช์** หน้าจอเดิมใช้ “หน้ากากพลิกจังหวะ” / “The Mask Turns the Beat” ส่วนเสียงพูด “หน้ากากพิฆาต” / “Killer Mask” แถวนี้ไม่มีคำสั่งแก้ชื่อ จึงคงข้อความบนจอไว้
- ท่าฝึกยมทูตทั้ง 6 ใช้ชื่อไทยใน COMBAT_SKILLS แม้เล่นภาษาอังกฤษ ยืนยันจากคัตซีนเพลิงและทัณฑ์ ส่วนเสียงเปลี่ยนตามภาษาเกมแล้ว แถวเหล่านี้ไม่ติด “แก้ไขชื่อ” จึงไม่ได้เพิ่มคำแปลบนจอ ต้องการให้เพิ่มชื่ออังกฤษตามตารางในรอบต่อไปหรือไม่
- กุมภัณฑ์ใช้ชื่อบนจอ “ทวารบาลทลายโลกันต์” ตามตาราง ไฟล์ต้นทางสะกด “โลกัณฑ์” มูซาชิใช้ “Two Blades, One Way” ตามตาราง แม้ชื่อไฟล์ใช้ w เล็ก

| ตัวละคร | รหัสผู้ช่วย | ไทย | อังกฤษ |
|---|---|---|---|
| ยมทัต | yomathat | ดาบเพลิงพิฆาต | Flame Blade |
| หงอคง | wukong | กองทัพวานร | Monkey Army |
| มังกร ริวจิน | ryujin | ลำแสงมังกร | Dragon Beam |
| ยอร์มุนกันดร์ | jormungandr | งูยักษ์พิฆาต | The Giant Snake |
| ธอร์ | thor | ค้อนสายฟ้าฟาด | Thunderbolt Hammer |
| ลูซิเฟอร์ | lucifer | ลำแสงประกาศิต | The Beam of Decree |

## เสียงและการเล่น

รัน `python3 scripts/vo2-cut.py` จากโฟลเดอร์เกมด้วย NumPy และ FFmpeg หรือระบุโฟลเดอร์ input เป็นอาร์กิวเมนต์แรก สคริปต์อ่านเฉพาะ vo-en และ vo3 ใช้ช่วงตัดรายไฟล์ เกลี่ยขอบ 4 ms ปรับ RMS จำกัดยอดสัญญาณ แล้ววัดผลจากการถอดรหัส MP3 ก่อนเขียนไฟล์ ตรวจด้วย ffprobe และ FFmpeg อีกครั้งพบว่าไฟล์เสียงใหม่ทั้ง 51 เป็น MP3 96 kbps mono 44.1 kHz, RMS −19.12 ถึง −18.98 dBFS และ sample peak สูงสุด −2.29 dBFS

ยามาใช้เสียงไทยเมื่อไม่มีเทคของภาษานั้น รวมทั้ง verdict ทั้ง 4 ช่อง ผู้ช่วยมีเสียงเฉพาะยมทูตจากสาขาไทยที่มีชื่อในตารางและผู้ช่วยตะเกียงที่มีไฟล์ ใช้รหัสท่าฝึกหรือคีย์ SUMMONERS ตามลำดับ ตัวละครต่างสาขาที่ใช้รหัสท่าร่วมกันไม่ยืมเสียงกัน โหลดตอนเข้าศึกตามสมาชิก และโหลดผู้ช่วยตะเกียงเมื่อเรียกสำเร็จ ใช้สวิตช์และระดับ SFX เดิม

ชื่อท่าผู้ช่วยมี priority 2 ตัดเสียงโจมตีหรือบาดเจ็บได้ หากยามากำลังพูดหรือรอพูดที่ priority 2 หรือผู้ช่วยอีกตัวกำลังพูด จะข้ามเสียงของคัตซีนใหม่เพื่อไม่ให้ดังผิดจังหวะ ยามา priority 2 เริ่มแทนผู้ช่วยได้

## บัญชีไฟล์

ต้นทางอยู่ใต้ `~/Documents/Work PAE/Claude/AGAPAE Agent/Output/Claudy/2026-12-17-avegee-battle-fb/input/` ปลายทางอยู่ใต้ `audio/voice/` เวลาวัดจากจำนวนตัวอย่างหลังถอดรหัส หน่วยความดังเป็น dBFS

| ต้นฉบับ | Event / ID | MP3 | วินาที | RMS | Peak |
|---|---|---|---:|---:|---:|
| vo1/ประสานพิพากษา.m4a | team-name (B1 เดิม) | yama-th-team-name-A.mp3 | 1.690 | -19.82 | -4.90 |
| vo-en/Team Judgement.m4a | team-name | yama-en-team-name-A.mp3 | 1.384 | -19.00 | -3.24 |
| vo-en/Together now.m4a | team-start | yama-en-team-start-A.mp3 | 1.620 | -18.99 | -3.71 |
| vo-en/Everyone, Charge.m4a | team-start | yama-en-team-start-B.mp3 | 1.515 | -18.99 | -5.58 |
| vo-en/Case closed.m4a | team-finish | yama-en-team-finish-A.mp3 | 1.202 | -19.01 | -3.58 |
| vo-en/Judgement.m4a | team-finish | yama-en-team-finish-B.mp3 | 0.993 | -18.99 | -4.17 |
| vo-en/Fiery Judgement.m4a | fire | yama-en-fire-A.mp3 | 1.646 | -18.99 | -5.01 |
| vo-en/Burn.m4a | fire | yama-en-fire-B.mp3 | 0.810 | -19.01 | -5.45 |
| vo-en/Ice Seal.m4a | ice | yama-en-ice-A.mp3 | 0.993 | -19.02 | -2.41 |
| vo-en/Freeze.m4a | ice | yama-en-ice-B.mp3 | 0.967 | -19.01 | -2.48 |
| vo-en/Hup.m4a | attack | yama-en-attack-A.mp3 | 0.601 | -19.01 | -6.58 |
| vo-en/Hyah.m4a | attack | yama-en-attack-B.mp3 | 0.862 | -18.99 | -6.88 |
| vo-en/Ow.m4a | hurt | yama-en-hurt-A.mp3 | 0.731 | -18.99 | -4.79 |
| vo-en/Ugh.m4a | hurt | yama-en-hurt-B.mp3 | 0.810 | -18.98 | -3.92 |
| vo-en/Yay! Let's keep going.m4a | win | yama-en-win-A.mp3 | 2.220 | -19.04 | -2.48 |
| vo-en/Hooray! We won.m4a | win | yama-en-win-B.mp3 | 1.750 | -19.00 | -3.23 |
| vo-en/Not not beaten yet.m4a | lose | yama-en-lose-A.mp3 | 2.090 | -18.99 | -2.89 |
| vo-en/This isn't over.m4a | lose | yama-en-lose-B.mp3 | 1.358 | -19.02 | -4.35 |
| vo3/กระบองพิพากษาหินผา.m4a | laborJudgment | skill-th-laborJudgment.mp3 | 2.247 | -19.05 | -2.56 |
| vo3/Judgement Club.m4a | laborJudgment | skill-en-laborJudgment.mp3 | 1.489 | -19.03 | -2.49 |
| vo3/เพลิงอาญาทองแดง.m4a | copperInferno | skill-th-copperInferno.mp3 | 1.332 | -19.01 | -4.94 |
| vo3/Copper Inferno.m4a | copperInferno | skill-en-copperInferno.mp3 | 1.593 | -18.99 | -3.52 |
| vo3/กระจกกรรมสะท้อนคม.m4a | karmaFracture | skill-th-karmaFracture.mp3 | 1.907 | -19.04 | -2.47 |
| vo3/Karma Mirror.m4a | karmaFracture | skill-en-karmaFracture.mp3 | 1.437 | -19.00 | -3.21 |
| vo3/บัวบุญคุ้มชีพ.m4a | lotusSanctuary | skill-th-lotusSanctuary.mp3 | 1.776 | -19.00 | -4.86 |
| vo3/Lotus Sanctuary.m4a | lotusSanctuary | skill-en-lotusSanctuary.mp3 | 1.776 | -19.00 | -5.70 |
| vo3/คมเงาทลายตรวน.m4a | shadowCleaver | skill-th-shadowCleaver.mp3 | 1.620 | -19.00 | -4.81 |
| vo3/Shadow Cleaver.m4a | shadowCleaver | skill-en-shadowCleaver.mp3 | 1.384 | -19.01 | -2.69 |
| vo3/ทวารบาลทลายโลกัณฑ์.m4a | abyssGatebreaker | skill-th-abyssGatebreaker.mp3 | 1.959 | -19.11 | -2.45 |
| vo3/Lokantara Breaker.m4a | abyssGatebreaker | skill-en-abyssGatebreaker.mp3 | 1.881 | -18.99 | -4.57 |
| vo3/เหาะเหนือเมฆ.m4a | hanuman | skill-th-hanuman.mp3 | 1.254 | -19.01 | -6.68 |
| vo3/Beyond the Clouds.m4a | hanuman | skill-en-hanuman.mp3 | 1.567 | -19.00 | -2.80 |
| vo3/แสงทองคุ้มกาย.m4a | kumanthong | skill-th-kumanthong.mp3 | 1.750 | -19.09 | -2.42 |
| vo3/Golden Aegis.m4a | kumanthong | skill-en-kumanthong.mp3 | 1.358 | -18.99 | -5.80 |
| vo3/ดาบเพลิงพิฆาต.m4a | yomathat | skill-th-yomathat.mp3 | 1.541 | -19.03 | -2.29 |
| vo3/Flame Blade.m4a | yomathat | skill-en-yomathat.mp3 | 1.045 | -19.01 | -4.91 |
| vo3/กองทัพวานร.m4a | wukong | skill-th-wukong.mp3 | 1.384 | -19.00 | -3.86 |
| vo3/Monkey Army.m4a | wukong | skill-en-wukong.mp3 | 1.202 | -18.98 | -3.15 |
| vo3/ตรวนกั้นแถว.m4a | liangang | skill-th-liangang.mp3 | 1.202 | -18.99 | -2.71 |
| vo3/Chain Line.m4a | liangang | skill-en-liangang.mp3 | 1.358 | -19.01 | -4.92 |
| vo3/ลำแสงมังกร.m4a | ryujin | skill-th-ryujin.mp3 | 1.646 | -19.05 | -2.30 |
| vo3/Dragon Beam.m4a | ryujin | skill-en-ryujin.mp3 | 1.332 | -19.06 | -2.51 |
| vo3/สองดาบหนึ่งวิถี.m4a | musashi | skill-th-musashi.mp3 | 1.646 | -19.00 | -2.78 |
| vo3/Two Blades, One way.m4a | musashi | skill-en-musashi.mp3 | 1.829 | -19.00 | -2.43 |
| vo3/งูยักษ์พิฆาต.m4a | jormungandr | skill-th-jormungandr.mp3 | 1.541 | -18.99 | -6.23 |
| vo3/The Giant Snake.m4a | jormungandr | skill-en-jormungandr.mp3 | 1.646 | -19.05 | -2.81 |
| vo3/ค้อนสายฟ้าฟาด.m4a | thor | skill-th-thor.mp3 | 1.672 | -19.01 | -3.46 |
| vo3/Thunderbolt Hammer.m4a | thor | skill-en-thor.mp3 | 1.593 | -19.07 | -2.38 |
| vo3/ลำแสงประกาศิต.m4a | lucifer | skill-th-lucifer.mp3 | 1.567 | -19.12 | -2.34 |
| vo3/The Beam of Decree.m4a | lucifer | skill-en-lucifer.mp3 | 1.620 | -18.99 | -4.50 |
| vo3/หน้ากากพิฆาต.m4a | lupin | skill-th-lupin.mp3 | 1.411 | -19.01 | -2.52 |
| vo3/Killer Mask.m4a | lupin | skill-en-lupin.mp3 | 1.280 | -19.01 | -3.81 |

## หลักฐานจาก Chromium

ทดสอบผ่าน Playwright บน Chromium 153.0.8010.12 ที่พอร์ตชั่วคราว 55735 แล้วปิดเซิร์ฟเวอร์ ใช้หน้าเกมทดสอบที่รวม CSS ไว้ในหน้า ข้ามวิดีโอเปิดและหน้าโหลด ปิด WebGL กับ Web Audio และปิดเอาต์พุตของ HTMLAudioElement เพราะ Chromium ล้มเมื่อเปิดอุปกรณ์เสียงใน sandbox ใช้ MP3 จริงและเหตุการณ์ของเบราว์เซอร์ ไม่ได้วัดเสียงออกลำโพงหรือมิกซ์กับเพลงในรอบนี้

เริ่มเซฟใหม่แยกภาษา ปลดล็อกประสานพิพากษา ท่าฝึกของเพลิงและทัณฑ์ และหงอคงในตะเกียง เพิ่ม HP ศัตรูให้ทดสอบได้หลายเทิร์น กดคำสั่งผ่านเมนูศึกจริง ค่า SFX 0.35 เก็บชื่อไฟล์ที่ขอ คำสั่ง play และเหตุการณ์ playing / ended จากตัวเล่น เวลาหน่วยมิลลิวินาทีจาก performance.now()

| จังหวะ | เริ่มเล่นไทย | เริ่มเล่นอังกฤษ |
|---|---:|---:|
| ประสานพิพากษา | 26141 | 24155 |
| เริ่มท่าร่วม | 28334 | 25476 |
| ฟันปิดท้าย | 30465 | 28471 |
| เพลิง | 38056 | 35295 |
| ทัณฑ์ | 43127 | 40492 |
| หงอคง | 49930 | 47165 |

- [ล็อกศึกไทย](battle-th.json) และ [ล็อกศึกอังกฤษ](battle-en.json) แสดงเสียง 8 ครั้งต่อภาษา รวมเสียงบาดเจ็บ 2 ครั้ง ตรวจว่า playing และ ended สลับกันครบ ก่อนเข้าศึกไม่พบคำขอเสียงพากย์ มีไฟล์ไม่ซ้ำ 20 รายการต่อภาษา ได้แก่ ยามา 17 เพลิงและทัณฑ์ 2 และหงอคง 1 เมื่อเข้าทีม
- ภาพไทย [ประสาน](th-team.jpg) · [เพลิง](th-copperInferno.jpg) · [ทัณฑ์](th-laborJudgment.jpg) · [เรียกจากตะเกียง](th-lamp.jpg) · [กองทัพวานร](th-wukong.jpg)
- ภาพอังกฤษ [ประสาน](en-team.jpg) · [เพลิง](en-copperInferno.jpg) · [ทัณฑ์](en-laborJudgment.jpg) · [เรียกจากตะเกียง](en-lamp.jpg) · [Monkey Army](en-wukong.jpg)
- ทดสอบโมดูลเสียงแยกอีกครั้งโดยเรียกท่าเรียงกันและปิดท้ายด้วย verdict-hold เสียงไทยทั้งสองภาษา ดู [ภาพไทย](audio-th.png) · [ล็อกไทย](audio-th.json) · [ภาพอังกฤษ](audio-en.png) · [ล็อกอังกฤษ](audio-en.json)

## การตรวจด้วยเทสต์

- `node --test tests/vo*.test.mjs tests/fb5-b1.test.mjs` รวม 28 ข้อ fail 0
- `node --test --test-concurrency=4 $(rg -l 'index\.html|/sfx\.js' tests/*.test.mjs | sort)` ทดสอบซ้ำ 91 ไฟล์ที่อ้างถึงหน้าเกมหรือโมดูลเสียง รวม 855 ข้อ fail 0 ครอบคลุมทั้งสองข้อที่ตรวจรูปแบบ cache key และ VO2
- ใช้ ffprobe ตรวจช่องเสียง อัตราสุ่ม และบิตเรตครบ 72 ไฟล์ ตรวจเสียงใหม่อีกครั้งด้วย FFmpeg และ NumPy และเทียบรายชื่อต้นฉบับ 51 ไฟล์กับตารางโดยตรง
- รันสคริปต์ตัดซ้ำและเทียบ SHA-256 ได้ผลตรงกันทุกไฟล์ ตรวจลิงก์หลักฐานในรายงานและ `git diff --check` แล้ว
- รอบเต็ม `node --test --test-concurrency=3 tests/*.test.mjs` ใช้เวลา 878 วินาที ได้ 3,474 จาก 3,476 ข้อ fail 2 ที่ battle-fx-1110 และ fn1-border เพราะตำแหน่งแท็ก cache ไม่ตรงรูปแบบเดิม ย้ายแท็กและตรวจซ้ำทั้ง 91 ไฟล์ข้างต้น fail 0 รวมเทสต์ตรวจ cache ใหม่อีก 1 ข้อ เนื่องจากชุดเต็มใช้ทรัพยากรสูงจึงไม่ได้รันเต็มรอบที่สอง [สรุปจากล็อก](tests.txt)

## Git

ฐาน `47cbe756` บน worktree ที่ได้รับ สถานะก่อนส่งมอบยังไม่มี commit ของ VO2 ให้ wrapper จัดการ commit และ push ตามคำสั่ง ไม่แก้ main
