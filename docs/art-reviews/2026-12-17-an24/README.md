# AN24 · ท่ากายภาพของทีมโซน 3–4

ทำครบ 6 ชุด รวม 36 เฟรม พบภาพยืนและชีตโจมตีครบทุกตัว ทะเบียนเดิมไม่มีท่า cast ของทั้งหกชุด จึงไม่มีตัวที่ข้าม

[ดูภาพยืนเทียบกับเฟรม 0–5](contact-sheet.jpg) · [ข้อมูลชีตสำหรับงานเชื่อมเกม](records.json)

| โซน | ตัวละครและ GIF | ไฟล์ใต้ `img/crew-combat-v1/` | ท่าที่วาด | ขอบใสต่ำสุด |
|---|---|---|---|---:|
| 3 | [โพเอน่า](west-taan-cast.gif) | `west/taan-cast.webp` | จับดาบสองมือแล้วกระแทกปลายดาบลงพื้น | 20 px |
| 3 | [นัวร์](west-dam-cast.gif) | `west/dam-cast.webp` | ย่อตัวแล้วเหวี่ยงค้อนเสยเป็นคมเงา | 17 px |
| 3 | [แวน เฮลซิง](west-guard-cast.gif) | `west/guard-cast.webp` | ตั้งหน้าไม้ไว้ด้านหลังแล้วพุ่งโคมส่องแสงไปข้างหน้า | 19 px |
| 4 | [ซิสอ็อป](cyberhell-taan-cast.gif) | `cyberhell/taan-cast.webp` | เก็บคมพลาสมาต่ำแล้วชกด้วยหมัดไฟฟ้า | 19 px |
| 4 | [ดาร์กเน็ต](cyberhell-dam-cast.gif) | `cyberhell/dam-cast.webp` | กางปีก เงื้อค้อนแล้วทุบพื้นให้เกิดประกายม่วง | 17 px |
| 4 | [WATSON-03](cyberhell-guard-cast.gif) | `cyberhell/guard-cast.webp` | พลิกแผ่นโฮโลแกรมขึ้นเป็นโล่แล้วดันกระแทก | 18 px |

## รูปแบบและข้อเลือกสำหรับงานเชื่อมเกม

- ใช้ชื่อ `<stem>-cast.webp` แยกจากชีตโจมตีตามรูปแบบชื่อ `-idle` ของทีม เลือกกริด 3 คอลัมน์ × 2 แถวตามตัวอย่างท่าพิเศษ 6 เฟรม `foe:char-lupin:heavy` อ่านจากซ้ายไปขวาแล้วลงแถวล่าง ทุกชีตเป็น WebP RGBA แบบ lossless หันขวา `face = 1` บนฝั่งทีมเรา
- 5 ชุดใช้เซลล์ 384×512 px และ anchor [192, 484] ส่วน WATSON-03 ใช้ 448×512 px และ [224, 484] ตาม `guard-attack-edge-v2.webp` ที่เกมโหลดจริง คัดลอกค่า `bodyHeight` จาก `img/combat-animation-v1/manifest.json` รวมถึงแวน เฮลซิงที่ใช้ 326 px ในทะเบียนนี้
- คีย์ `crew:<zone>:<stem>:cast` ใน records เป็นข้อเสนอสำหรับใบ W ใช้ `src` เก็บพาธและ `modes.cast` เก็บลำดับเฟรม เวลา และ `contact = 3` (เฟรมที่ 4) เวลา 140 / 140 / 110 / 150 / 110 / 150 ms อิงท่า heavy ใช้ดูจังหวะใน GIF รอยืนยันจังหวะจริงและตำแหน่ง FX ในเกม โดยเฉพาะท่าที่กระแทกพื้น
- เลือกท่าตามอุปกรณ์ของแต่ละโซน โดยอิงบทบาท `laborJudgment`, `shadowCleaver` และ `abyssGatebreaker` ใน `src/combat-skills.js` ภาพยืนของนัวร์และดาร์กเน็ตมีถัง ส่วนท่าต่อสู้ถือค้อนด้วย จึงคงค้อนตามชีตโจมตี ภาพยืนซิสอ็อปและดาร์กเน็ตในภาพเทียบแสดงทิศไฟล์ดิบ ท่าที่วาดยึดทิศต่อสู้ตาม `src/battle-facing.js`
- เฟรม 0 ใช้ภาพจากเฟรม 0 ของ attack โดยตรง เฟรม 1–5 ใช้ภาพใหม่จาก ImageGen ในตัว ซิสอ็อปจึงไม่ต้องยืมเท้าหรือสายจากเฟรมก่อนแบบที่ `src/combat-sprites.js` ทำกับ attack เฟรม 3
- ยังไม่ได้ลงทะเบียนหรือทดลองเล่นในเกม ไม่มีการแก้โค้ดหรือ manifest

## การตรวจไฟล์

เปิด WebP กลับมาเทียบขนาดเซลล์ anchor และความสูงตามทะเบียน ตรวจครบ 36 เซลล์โดยนับทุกพิกเซลที่ alpha มากกว่า 0 พบขอบโปร่งใสอย่างน้อย 17 px เฟรม 0 มี alpha และค่าสีของพิกเซลที่มองเห็นตรงกับ attack ทั้ง 6 ชุด ฐานต่าง 0 px และความสูงต่าง 0% ประกายใต้ค้อนดาร์กเน็ตในเฟรม 3 อยู่ต่ำกว่าฐานเท้า

ตรวจภาพเทียบและชีตบนพื้นต่างสี ตรวจ GIF แต่ละไฟล์โดยถอดรหัส เทียบลำดับภาพกับเซลล์ต้นฉบับและเทียบเวลาทั้งหกเฟรมกับ records งานนี้ไม่มี idle

## ภาพอ้างอิง

ทุกครั้งแนบภาพยืนตาม `standing` ใน records (ทวารบาลใช้ไฟล์จาก `src/art.js`) เฟรม 0 ของ `attack` และภาพรวมจากไฟล์สไตล์หัวข้อ 12 หมวดท่าร่ายและการเคลื่อนไหวครบหกไฟล์

- `img/nira-combat/nira-th-sheet-v2.webp`
- `img/crew-combat-v1/th/plerng.webp`
- `img/crew-combat-v1/th/kan.webp`
- `img/crew-combat-v1/th/boon.webp`
- `img/yama-rig-v1/th-combat.webp`
- `img/boss-combat-v1/cyberhell/zone-boss.webp`

<details>
<summary>พรอมป์ต์ ImageGen ที่ใช้ทั้ง 6 ชุด</summary>

ใช้ข้อความกลางต่อด้วยข้อความของแต่ละตัวตามลำดับในตาราง

Use case: identity-preserve. New production sprite atlas for AVEGEE. Image 1 is the standing design, image 2 the exact battle character to animate (match image 2 most closely for costume, proportions, colors, equipment, shading and ink line). Image 3 is a montage of six SD animation style references only, ignore those characters and their layouts. 
Draw exactly SIX distinct full body poses of the same character. Transparent PNG landscape 3:2 aspect, precise 3 columns x 2 rows, read left to right. Six equal invisible square cells. Each single figure centered in its cell at the same scale, boots on common baseline. All face RIGHT three-quarter like image 2. Leave generous transparent space between poses and around all sides. Entire silhouette inside cell including weapon, feet and effects. Crisp finely inked dark contours, detailed cel shaded SD game sprite, strong silhouette. No labels or typography, no lines between cells, no background or ground shadows, no scenery, no blood or wounds, minimal effects only at impact.

Poena, a gray-blue bald stern male warrior with two short tan horns, pointed ears, maroon scarf and tabard, graphite armor, crossed leather belts, ONE heavy steel shoulder plate with a pale blue crack. A single thick short blunt dark iron broadsword, brown hilt, plain bevelled tip.

Stone judgment. 0 standing ready with sword on back, 1 draws sword across his chest, 2 braces the hilt in both gauntlets, sword vertical point DOWN in front of his right knee, 3 slams the sword point into the floor by his forward boot in a powerful bent-knee ground strike, a few sharp pale ice-blue stone chips burst tightly around the tip, 4 holds low then pulls blade loose as chips fall, 5 straightens, sword raised against shoulder again.

---

Noir, a small gray bat smith with VERY large pink-lined bat ears, sleepy half-lidded pale eyes, small pink nose, tiny bat wings, burgundy sleeves, worn brown smith apron with straps, boots. Exactly ONE small bucket of black coal with pale blue interior hanging in hand at image left and ONE short iron hammer in other hand on image right throughout.

Shadow cleave. 0 ready, 1 crouches, hammer pulled across apron facing down, 2 bends both knees deeply with hammer near forward ankle and ears tilted, 3 powerful rising uppercut to the right with hammer held high in front of face, a tight ink violet crescent trailing under hammer, 4 finishes upstroke with hammer just above brow, ears flick back, 5 settles to standing with hammer lowered. Keep bucket in hand at screen left throughout.

---

Van Helsing, stern mature male hunter with thick white moustache, swept gray hair, dark chocolate wide-brim hat with buckle, long dark brown coat with tails, pouch and brass bolts on belt, classic boots. One small wood hand crossbow in hand on image left AND one brass and glass square hanging lantern in other hand on image right throughout.

Gatebreaker flash. 0 ready, 1 draws his lantern close to his chest, 2 bends knees and lifts shining lantern to eye level in front, 3 powerful forward lunge punches lantern out toward right, a compact sharp star of warm white-gold light at lantern glass, coat tails kick back, 4 recoils with lantern swinging up, 5 settles back into wide ready stance with lantern lowered. Keep crossbow low and back at screen left, do not shoot.

---

Sysop, stocky red skinned muscular oni cyborg, silver topknot, small tusks, short metal horns, glowing cyan eyes, bronze pauldron and black cybernetic arm on screen left ending in ONE short bright cyan plasma blade, red fist screen right, brown trousers with orange sash, armored open sandals.

Judgment fist. 0 guarded with blade down, 1 sinks and pulls red fist into chest, 2 twists, blade guarding across torso and red fist cocked, 3 drives a devastating RED FIST forward toward right with compact cyan electric spark over knuckles, cyber blade stays down low, both boots and cable fully visible, 4 fist sweeps down and electricity fades, 5 resumes guard, blade diagonal down-right.

---

Darknet, tiny charcoal metal robotic bat with oversized triangular mechanical ears, sleepy half closed white eyes, bronze snout, tiny fangs, small bat wings, jointed black armor and feet. Exactly one metal pail with sparkling white contents held on screen left and one silver blocky sledgehammer with short handle and brass band on screen right throughout.

Shadow breaker. 0 ready, 1 pivots pulling hammer against chest, 2 raises hammer high by right ear, wings spread, 3 bends into a devastating downward smash into floor beside forward foot, small tight purple electric crackles around hammerhead, 4 hammer bounces back to knee height, 5 settles, hammer by side. Keep pail on screen left throughout.

---

WATSON-03, sleek slim chibi android, big rounded silver helmet with purple and cyan bands, huge round bright teal optical lenses, smooth blank mouthless silver face, black articulated limbs with purple silver and cyan trim, boots, one small thin rectangular cyan holographic tablet gripped in both hands.

Gatebreaker shield bash. 0 guarded with tablet horizontal at belt, 1 pulls tablet diagonally to chest, 2 lowers into deep brace turning tablet vertical, 3 lunges and rams tablet VERTICALLY forward to the RIGHT with both hands like a riot shield, small bright cyan angular hexagonal impact around its edge, 4 pulls it back tilted, 5 resumes wide stance with tablet horizontal.

</details>
