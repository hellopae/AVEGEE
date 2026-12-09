# รายงาน AVEGEE · BT1–BT3 และ UI1

## งานแต่ละรอบ

- **รอบ 1** ลงทะเบียนภาพหนุมานฝ่ายเรา ปรับสเกล KO 6 ท่า วาดและลงทะเบียนศัตรูทั่วไป 17 แบบด้วย ImageGen แบบ built-in เปลี่ยน fallback ของศัตรู และวางกฎ CSS เรืองทอง ภาพหลักฐานรอบนั้นมาจากการเทียบสไปรต์และแค็ตตาล็อก
- **รอบ 2** ตรวจ diff จาก `b4db1413` และตรวจภาพ WebP ทั้ง 17 ไฟล์ รวมตัวโหลดแค็ตตาล็อกไว้ที่เดียวให้จังหวะตี การเลือกท่า KO และตัววาดใช้ข้อมูลชุดเดียวกัน เติมปุ่มไอคอนที่ยังตกหล่น ตรวจใน Chromium และเทียบเทสต์กับ `main` เก็บผลเทสต์รอบนี้เป็นสรุปแทนล็อกเก่าหลายพันบรรทัด

## รายการศัตรูก่อนเริ่มวาด

- th · เปรต (mob-pret) · เปรตปากเท่ารูเข็ม (mob-pret2) · สุนัขนรก (mob-werewolf) · ผีกระหัง (mob-krahang) · ผีปอบ (mob-pop) · ผีตานี (mob-tanee) · กากิ (mob-gaki ในระลอกอีเวนต์ ใช้ภาพเดียวกับโซน 2)
- asia · กากิ (mob-gaki) · คาชะ (mob-kasha) · นุเคะคุบิ (mob-nukekubi) · ดวงไฟวิญญาณ (mob-hitodama)
- west · โครงกระดูก (mob-skeleton) · สุนัขนรก (mob-werewolf)
- cyberhell · บอต (mob-bot) · บั๊ก (mob-bug) · หนอน (mob-worm) · อสูรโล่ม่วง (mob-cyber-guard) · อสูรหอกม่วง (mob-cyber-lancer) · อสูรค้อนม่วง (mob-cyber-brute)

ที่ฐาน `main` (`b4db1413`) แค็ตตาล็อกมีท่า KO ของฝ่ายเรา 32 รายการ และไม่มีท่า KO ของศัตรู รายการด้านบนครอบคลุมศึกเร่ร่อนและระลอกชายแดนทั้งสี่โซน มี 17 แบบไม่ซ้ำ สุนัขนรกใช้ภาพเดียวกันในโซน 1 และระลอกโซน 3

### ภาพที่ยังใช้ fallback

| โซน | คู่ต่อสู้ในอีเวนต์ที่ยังไม่มีภาพล้ม |
| --- | --- |
| 1 | `spirit7`, `boss-frontier-th`, `boss-tester-th`, `boss-hanuman-th`, `boss-khunphaen-th`, `zone-boss`, `boss-guanyu-asia`, `boss-frontier-th-signal`, `crew-taan`, `crew-plerng`, `crew-kan`, `crew-boon`, `crew-dam`, `crew-guard` |
| 2 | `boss-tester-asia`, `boss-wukong-asia`, `boss-wukong-clone-asia`, `boss-frontier-asia`, `boss-ryujin-asia`, `boss-cerberus-gate-west`, `boss-frontier-asia-signal`, `zone-boss`, `crew-guard`, `crew-taan`, `crew-plerng`, `crew-kan`, `crew-boon`, `crew-dam` |
| 3 | `spirit1`, `boss-frontier-west`, `boss-tester-west`, `boss-loki-west`, `boss-jormungandr-west`, `col-s1` ถึง `col-s10`, `boss-frontier-west-signal`, `boss-cerberus-gate-west`, `boss-ryujin-asia`, `char-musashi-asia`, `crew-guard`, `crew-taan`, `crew-plerng`, `crew-kan`, `crew-boon`, `crew-dam`, โพเอน่า `crew-taan-west`, นัวร์ `crew-dam-west`, นิรา `crew-nira-west`, เซอร์เบอรัส `boss-cerberus-west` |
| 4 | `boss-tester-cyberhell`, `boss-frontier-cyberhell`, `leader-th-possessed`, `leader-asia-possessed`, `leader-west-possessed`, `leader-cyberhell-possessed`, `zone-boss-cyberhell`, `boss-phantom404-cyberhell`, `char-lupin` |

- ศึกบอสประจำโซนและศึกพ่อใช้ `zone-boss` และ `hero-boss` ตามโซน ยังไม่มีท่าล้มของศัตรู
- ศึกภารกิจพิเศษยังเหลือ `mob-q-debtor`, `mob-q-collector`, `mob-q-gauze-big`, `mob-q-gauze`, `mob-q-tale-big`, `mob-q-tale`, `mob-q-ashsmoke-big`, `mob-q-ashsmoke` และหุ่นซ้อม `sword-practice-dummy`
- ศึกวิญญาณขัดขืนใช้ภาพ `spirit1` ถึง `spirit10` รวมถึงภาพเฉพาะรายจากบัญชีสำนวน เกมมีท่าตกใจของวิญญาณบางแบบอยู่แล้ว รายการนี้ยังไม่มีท่า KO สำนวนพิเศษยังมี `soul-sita-th` และ `boss-akura-asia`

ภาพเฉพาะรายในบัญชีสำนวน (32 แบบ) · `soul-admin-cyber`, `soul-aiscam-cyber`, `soul-ape-elder-asia`, `soul-archivist-cyber`, `soul-boy`, `soul-carer-daughter-west`, `soul-commander-asia`, `soul-cupdealer-asia`, `soul-deserter-asia`, `soul-deva`, `soul-false-judge-west`, `soul-gate-sentry-west`, `soul-gen`, `soul-girl`, `soul-granary-sister-asia`, `soul-guanyin-father-asia`, `soul-loki-priest-west`, `soul-lord`, `soul-monk`, `soul-nun`, `soul-nurse`, `soul-pol`, `soul-prophecy-client-west`, `soul-recruit`, `soul-redhood-west`, `soul-satori-father-asia`, `soul-singer-cyber`, `soul-soup-cook-west`, `soul-star`, `soul-wanthong-th`, `soul-witch-bread-west`, `soul-younger-brother-west`


## BT1 · หนุมาน

ภาพ `battle-hanuman.webp` วาดหันขวาอยู่แล้ว ฝ่ายเราจึงใช้ภาพตามต้นฉบับในทุกโซน ฝั่งบอส `boss-hanuman-th` ยังพลิกเข้าหาทีมทางซ้าย ตรวจใน Chromium ทั้งสี่โซนและกดโจมตีจริงในระลอก 4 โซน 3 ได้ดาเมจ 11 หนุมานจากตะเกียงมีภาพต่อสู้ใบเดียว ศัตรูเลือกตีเขาไม่ได้ตามกติกาเดิม จึงตรวจสถานะ hurt และ KO โดยป้อนสถานะทดสอบเข้า renderer เดิม ภาพยังหันขวาทั้งสองสถานะ [ยืน](bt1-west-hanuman-idle.webp) · [โจมตี](bt1-west-hanuman-attack.webp) · [จำลอง hurt](bt1-west-hanuman-hurt-preview.webp) · [จำลอง KO](bt1-west-hanuman-ko-preview.webp) · [บอส](bt1-hanuman-boss.webp)

## BT2 · ขนาดท่า KO

วัดพิกเซลที่ alpha > 40 ของเฟรมยืนแรกกับเฟรม KO แล้วคูณสเกลที่เกมใช้ คอลัมน์ H และ W เทียบมิติเดียวกัน คอลัมน์ W KO/H ยืนเทียบความยาวเมื่อนอนกับความสูงเมื่อยืน ใช้เกณฑ์ ±15% กับสเกลเชิงเส้นจากรากที่สองของอัตราส่วนพื้นที่พิกเซล เพื่อประเมินมวลของท่าที่เปลี่ยนแนว มิติแนวตั้งและแนวนอนแสดงไว้ให้ตรวจแยกกัน [สคริปต์วัด](measure.py)

แวน เฮลซิงลดจาก 1.20 เหลือ 0.95 ของสเกลท่ายืน ความยาวเมื่อล้มลดจาก 1.28 เหลือ 1.01 เท่าของความสูงเมื่อยืน เกรซอยู่ที่ 0.92 และซิบิล 0.93 แก้ไป 6 จาก 32 แบบด้วยค่า `bodyHeight` ของแต่ละท่า ในภาพศึกใช้แวน เฮลซิง เกรซ ซิบิล และศัตรูชุดเดียวกัน [ท่ายืน](bt2-west-standing.webp) · [KO บน main](bt2-west-ko-before.webp) · [KO หลังแก้](bt2-bt3-west-ko-after.webp) · [ภาพเทียบสเกลจากแค็ตตาล็อก](bt2-scale-comparison.webp)

| เขต | ตัวละคร | H KO/ยืน ก่อน → หลัง | W KO/ยืน ก่อน → หลัง | W KO/H ยืน ก่อน → หลัง | สเกลจากพื้นที่ทึบ ก่อน → หลัง |
| --- | --- | ---: | ---: | ---: | ---: |
| th | yama | 0.63 → 0.49 | 3.11 → 2.40 | 1.16 → 0.89 | 1.29 → 1.00 |
| th | taan | 0.57 → 0.57 | 1.51 → 1.51 | 1.16 → 1.16 | 0.93 → 0.93 |
| th | kan | 0.51 → 0.51 | 2.11 → 2.11 | 1.14 → 1.14 | 0.93 → 0.93 |
| th | dam | 0.76 → 0.76 | 1.56 → 1.56 | 1.15 → 1.15 | 0.94 → 0.94 |
| th | boon | 0.67 → 0.67 | 1.96 → 1.96 | 1.15 → 1.15 | 0.95 → 0.95 |
| th | plerng | 0.56 → 0.56 | 2.18 → 2.18 | 1.08 → 1.08 | 0.92 → 0.92 |
| th | guard | 0.66 → 0.66 | 1.67 → 1.67 | 1.15 → 1.15 | 0.98 → 0.98 |
| th | nira | 0.63 → 0.63 | 1.85 → 1.85 | 1.14 → 1.14 | 1.00 → 1.00 |
| asia | yama | 0.49 → 0.49 | 2.49 → 2.49 | 1.14 → 1.14 | 1.08 → 1.08 |
| asia | taan | 0.63 → 0.63 | 1.45 → 1.45 | 1.16 → 1.16 | 0.89 → 0.89 |
| asia | kan | 0.54 → 0.54 | 2.00 → 2.00 | 1.13 → 1.13 | 0.92 → 0.92 |
| asia | dam | 0.63 → 0.63 | 1.44 → 1.44 | 1.14 → 1.14 | 0.91 → 0.91 |
| asia | boon | 0.69 → 0.69 | 1.69 → 1.69 | 1.12 → 1.12 | 1.03 → 1.03 |
| asia | plerng | 0.57 → 0.57 | 1.45 → 1.45 | 1.14 → 1.14 | 0.88 → 0.88 |
| asia | guard | 0.67 → 0.67 | 1.71 → 1.71 | 1.17 → 1.17 | 1.03 → 1.03 |
| asia | nira | 0.61 → 0.61 | 1.82 → 1.82 | 1.08 → 1.08 | 0.93 → 0.93 |
| west | yama | 0.71 → 0.60 | 2.60 → 2.18 | 1.10 → 0.92 | 1.19 → 1.00 |
| west | taan | 0.59 → 0.59 | 1.75 → 1.75 | 1.19 → 1.19 | 0.91 → 0.91 |
| west | kan | 0.57 → 0.57 | 1.86 → 1.86 | 1.10 → 1.10 | 0.93 → 0.93 |
| west | dam | 0.66 → 0.66 | 1.54 → 1.54 | 1.13 → 1.13 | 0.88 → 0.88 |
| west | boon | 0.51 → 0.56 | 1.76 → 1.92 | 1.09 → 1.19 | 0.84 → 0.92 |
| west | plerng | 0.59 → 0.59 | 1.52 → 1.52 | 1.11 → 1.11 | 0.93 → 0.93 |
| west | guard | 0.72 → 0.57 | 2.05 → 1.62 | 1.28 → 1.01 | 1.20 → 0.95 |
| west | nira | 0.59 → 0.66 | 1.36 → 1.53 | 1.11 → 1.25 | 0.82 → 0.92 |
| cyberhell | yama | 0.61 → 0.61 | 2.58 → 2.58 | 1.12 → 1.12 | 1.14 → 1.14 |
| cyberhell | taan | 0.69 → 0.69 | 1.41 → 1.41 | 1.08 → 1.08 | 0.95 → 0.95 |
| cyberhell | kan | 0.55 → 0.55 | 1.95 → 1.95 | 1.11 → 1.11 | 0.86 → 0.86 |
| cyberhell | dam | 0.72 → 0.72 | 1.58 → 1.58 | 1.13 → 1.13 | 0.95 → 0.95 |
| cyberhell | boon | 0.57 → 0.57 | 2.06 → 2.06 | 1.12 → 1.12 | 0.91 → 0.91 |
| cyberhell | plerng | 0.59 → 0.59 | 2.10 → 2.10 | 1.12 → 1.12 | 0.90 → 0.90 |
| cyberhell | guard | 0.78 → 0.54 | 2.79 → 1.93 | 1.42 → 0.98 | 1.38 → 0.95 |
| cyberhell | nira | 0.67 → 0.67 | 1.82 → 1.82 | 1.09 → 1.09 | 0.94 → 0.94 |

## BT3 · ภาพที่วาดแล้ว

วาดครบ 17 แบบในบัญชีศัตรูทั่วไปด้วย ImageGen แบบ built-in โดยเริ่มจากโครงกระดูกโซน 3 ทุกไฟล์เป็น WebP พื้นโปร่งใสใน `img/ko-pose-v1/foes/` ผูกกับชื่อภาพยืนที่เกมใช้ผ่านคีย์ `foe:<ชื่อภาพยืน>:ko` ตั้งจุดยึดที่กึ่งกลางและขอบล่างของพิกเซลที่มองเห็น เพื่อให้ภาพล้มลงที่ตำแหน่งเท้าเดิม ศัตรูที่ยังไม่มีภาพใช้การจางและเลื่อนลง 8 พิกเซลโดยคงสัดส่วนเดิม [ภาพเทียบครบ 17 แบบ](bt3-sprite-sheet.webp)

| โซน | ท่าล้มที่ตรวจในฉากต่อสู้ |
| --- | --- |
| 1 สุวรรณภูมิ | เปรตและผีตานี [ภาพในเกม](bt3-th-ko.webp) |
| 2 บูรพา | กากิและดวงไฟวิญญาณ [ภาพในเกม](bt3-asia-ko.webp) |
| 3 ปัจฉิม | โครงกระดูก 1/3 และ 2/3 ล้ม ส่วน 3/3 ยังยืน [ภาพในเกม](bt2-bt3-west-ko-after.webp) · [ท่า KO หลังหนุมานโจมตีจริงจน HP เหลือ 0](bt3-west-ko-from-hit.webp) |
| 4 นรกเครือข่าย | บอตและอสูรค้อนม่วง [ภาพในเกม](bt3-cyberhell-ko.webp) |

ตรวจขนาดเฟรม ช่อง alpha และจุดยึดขอบล่างของ WebP ทั้ง 17 ไฟล์ ตรวจ fallback กับบอสหนุมานหลัง HP เป็น 0 ภาพยังมีความกว้างและสูงเดิม เลื่อนลง 8 พิกเซลและมี opacity 0.45

Prompt ใช้ภาพยืนของตัวนั้นเป็นต้นแบบและให้วาดใหม่เป็นสไปรต์ 2D ในเกม AVEGEE รักษาทรงตัวละคร สี อุปกรณ์ และลายเส้น วาดข้อต่อในท่าทรุดนอน ให้เห็นเต็มตัวแนวนอน พื้นใส และเงาชิดพื้น สำหรับหัวลอยและไฟวิญญาณให้ทิ้งตัวถึงพื้นโดยคงรูปร่างเดิม สำหรับเครื่องจักรให้แขนขาตกและไฟหรี่ลง

## UI1 · เรืองทอง

ตรวจแหล่งที่มาใน CSS และเทมเพลตของปุ่มเมือง ไอคอนทีม หนังสือ กระเป๋า พัก ตั้งค่า ปุ่มของห้องและดันเจี้ยน รวมถึงปุ่มปิด ปุ่มลูกศร กระดิ่งแจ้งเตือน และไอคอนดูแลลูกทีมในหน้าจัดทีม กำหนด `:hover` และ `:focus-visible` ให้พื้นใสและใช้ `drop-shadow` กับภาพ หรือ `text-shadow` กับสัญลักษณ์ ปุ่มข้อความยังใช้สไตล์เดิม

ตรวจ `background-color: rgba(0, 0, 0, 0)` และ `box-shadow: none` พร้อมตัวกรองเรืองทองขณะชี้หรือใช้คีย์บอร์ด ตรวจปุ่มพัก ปุ่มตั้งค่า และปุ่มปิดในหน้ากระเป๋าเพิ่มด้วย [ลูกทีมในเมืองโซน 1](ui1-hover-team.webp) · [หนังสือ](ui1-hover-book.webp) · [กระเป๋า](ui1-hover-bag.webp) · [โฟกัสหนังสือ](ui1-focus-book.webp)

## วิธีเก็บหลักฐาน

ใช้ Chromium 139 แสดงเกมจากเซิร์ฟเวอร์ localhost ที่ 1440×900 สถานะทดสอบกำหนดโซน ลำดับเทิร์น และ HP เพื่อเข้าฉากซ้ำจากทั้ง `main` และ worktree ตัววาดฉากและสไตล์มาจากไฟล์เกม ภาพ UI เก็บด้วยการเลื่อนเมาส์และโฟกัสจากคีย์บอร์ด

## ผลเทสต์

ดูจำนวนและรายชื่อเคสใน [ผลเทสต์](tests-summary.md)

## Prompt ที่ใช้กับ ImageGen

ภาพอ้างอิงของแต่ละตัวคือไฟล์ท่ายืนในเกมที่มีชื่อเดียวกับรหัสด้านล่าง

**โครงกระดูกโซน 3**

> Create a new finished 2D action RPG knockout sprite of exactly the skeleton soldier in this AVEGEE reference. Keep the identifiable rusted helmet, round wood shield, chipped sword, aged ivory bones, tattered brown skirt and leather, chibi proportions, painterly detailed game-art rendering, and same camera. Redraw him actually collapsed sideways on the ground, helmet and skull on the left resting nearly on the ground, spine diagonal but nearly horizontal, pelvis and loosely bent splayed legs extending right, sword dropped immediately beside the hand, shield pitched back beside his ribs. His spine, joints and limbs must be naturally reposed with foreshortening and overlap, preserving physical proportions and design. No gore, text, scenery or platform. Entire character contained with margins, thin soft tight ground contact shadow beneath the body close to its lowest edges. Genuine alpha background. Wide landscape silhouette, height about one-third its width. One sprite only.

**ที่เหลือ 16 ตัว ใช้ข้อความร่วมโดยแทน `[pose]` ตามรายการ**

> Create one 2D AVEGEE side-view RPG knockout sprite using the attached standing sprite as an exact character and render style reference. [pose] Draw a different anatomically articulated fallen pose, with natural joint bends and overlap, no upright stance or flat rotation of original art. Same detailed painterly game sprite, contour and lighting. Full figure, wide low horizontal silhouette, isolated and centered with padding, soft thin contact shadow immediately beneath at ground level, true alpha background. No landscape, floor plane, lettering, gore, injury or other figures.

- `mob-pret` · A fallen hungry ghost, head and upper body resting at left, extremely tall lanky limbs bent at the joints and folded along ground. Retain exact face, body and outfit from reference.
- `Asia/mob-gaki-asia` · The same gaki hungry demon, head low toward left, collapsed onto its side with legs folded, keeping exact eyes teeth body coloration clothing and silhouette vocabulary from reference.
- `CyberHell/mob-bot-cyberhell` · The same bot toppled and powered off on its side, exact chassis and quirky silhouette, slightly dimmed lights, legs folded against the floor. Keep the same chassis colors, exact interface, attachments and proportions.
- `mob-pret2` · The same distinct long-limbed needle-mouth hungry ghost, curled on its side with its tiny circular mouth visible, limbs folded naturally, exactly the reference colors and details.
- `mob-werewolf` · The same shaggy muscular hellhound werewolf, shoulder and muzzle touching the ground, all limbs relaxed and bent, keep exact fur, armor if any and look.
- `mob-krahang` · The same Krahang, grounded on its side, one basket wing slumped on the ground and the other folded behind him, retain exact head costume and woven material.
- `mob-pop` · The same Phi Pop, collapsed on its side with robe and hair spilled along the ground, keep exact face and textiles, no additional objects.
- `mob-tanee` · The same Thai banana spirit, collapsed on her side in her exact green clothing, hair pooled on the floor, her lower costume arranged naturally along the ground.
- `Asia/mob-kasha-asia` · The same kasha demon cat collapsed on its flank, paws slack and tail curled low. Keep exact traits, colour, eyes, cloth and subdued flame details if present.
- `Asia/mob-nukekubi-asia` · The same floating head yokai now grounded on one cheek, slack expression, with its exact hair fanned and neck trail slumped around it. Do not add a torso.
- `Asia/mob-hitodama-asia` · The same disembodied spirit flame dropped to ground-level, its exact glowing core dimmed and tilted, tail of ethereal fire curling sideways along the ground in a low dying wisp. No new body or objects.
- `CyberHell/mob-bug-cyberhell` · The same cyber bug rolled over onto its side, articulated legs visibly slack and bent, power fading. Preserve the exact body shape, surface and trim.
- `CyberHell/mob-worm-cyberhell` · The same cyber worm collapsed in a low bent S-coil along the floor, head resting on its side, exactly the same segmented chassis and colors.
- `CyberHell/mob-cyber-guard-cyberhell` · The same purple cyber shield soldier collapsed onto its side, limbs relaxed and bent, head low left, exact shield tipped against the floor next to the shoulder. Keep exact armor and proportions.
- `CyberHell/mob-cyber-lancer-cyberhell` · The same purple cyber spear soldier collapsed onto its side, its exact spear dropped beside the body along the floor, preserving every armor color and the helmet.
- `CyberHell/mob-cyber-brute-cyberhell` · The same purple heavy cyber hammer soldier collapsed onto its side, original massive hammer fallen along the ground by its hands, preserve full original bulk, armor and colors.
