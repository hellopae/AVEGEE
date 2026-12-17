# AN23 · ท่าเฉพาะสายกายภาพ โซน 1–2

[ภาพยืนเทียบเฟรม 0–5](contact-sheet.jpg) · [ข้อมูลชีตสำหรับงาน W](records.json)

ครบ 6 ชุดตามรายงาน Astra ข้อ 3.2 และ 11 ไม่มีตัวที่ข้าม พบภาพยืนและชุดโจมตีทุกตัว ยังไม่มีชีต cast เฉพาะสายกายภาพในโฟลเดอร์ทีม ภาพคัตซีนสกิลและภาพภารกิจเป็นคนละงาน

| ตัวละคร | ชีต WebP | ท่าที่เฟรม 3 | GIF |
|---|---|---|---|
| ทัณฑ์ | [th/taan-cast](../../../img/crew-combat-v1/th/taan-cast.webp) | ฟาดกระบองหมุดลงพื้นด้วยมือเดียว | [ดูท่า](th-taan-cast.gif) |
| ดำ | [th/dam-cast](../../../img/crew-combat-v1/th/dam-cast.webp) | ตวัดค้อนขึ้นเป็นคมเงา มืออีกข้างถือถังถ่าน | [ดูท่า](th-dam-cast.gif) |
| กุมภัณฑ์ | [th/guard-cast](../../../img/crew-combat-v1/th/guard-cast.webp) | ทุบกระบองลงกลางฐานหลังยกป้องกัน | [ดูท่า](th-guard-cast.gif) |
| โกคุ | [asia/taan-cast](../../../img/crew-combat-v1/asia/taan-cast.webp) | ปักสามง่ามลงข้างเท้า | [ดูท่า](asia-taan-cast.gif) |
| คุโร | [asia/dam-cast](../../../img/crew-combat-v1/asia/dam-cast.webp) | ฟาดท่อนไม้เฉียงลง เกิดคมเงาสั้น | [ดูท่า](asia-dam-cast.gif) |
| กวนอู | [asia/guard-cast](../../../img/crew-combat-v1/asia/guard-cast.webp) | กวาดง้าวลงต่ำ ชายผ้าสะบัดไปด้านหลัง | [ดูท่า](asia-guard-cast.gif) |

## วิธีอ่านไฟล์

- แต่ละชีตเป็น WebP RGBA แบบ lossless กริด 3×2 เรียงซ้ายไปขวาแล้วขึ้นแถวใหม่ เลือก 3×2 สำหรับท่าเดี่ยวหกเฟรม เพราะชีตทีม 4×2 เดิมรวมเฟรมโดนตีอีกสองช่อง
- เฟรม 0 ตั้งท่า, 1–2 เตรียมและง้าง, 3 ปล่อยพลัง, 4 ผ่อนแรง, 5 คืนท่า ใช้ `contact = 3` นับจากศูนย์ เวลาตาม attack เดิม 100 / 90 / 100 / 120 / 100 / 140 ms รวม 650 ms เริ่มกระทบที่ 290 ms ภาพ GIF เล่นซ้ำเพื่อรีวิว
- ทุกชีตหันขวาเมื่ออยู่ฝั่งทีม (`face = 1`) คอลัมน์ซ้ายสุดในภาพเทียบคงทิศไฟล์ยืนดั้งเดิม บางตัวจึงหันต่างจากท่าต่อสู้ เส้นแนวนอนแสดง y = 484 ในเซลล์ ปรับขนาดภาพยืนเพื่อเทียบลักษณะตัวละคร
- ห้าชุดใช้เซลล์ 384×512 และ anchor [192, 484] กวนอูใช้ 640×512 และ [320, 484] ตาม [teamPoseKey และ teamAtlasFace](../../../src/battle-facing.js#L84) ซึ่งเลือก [attack ของบอสกวนอู](../../../img/foe-combat-v1/boss-guanyu-asia/attack.webp) แล้วพลิกแนวนอนเฉพาะตอนยืมท่าโจมตี ชีต cast นี้จัดทิศไว้แล้ว หลีกเลี่ยงการพลิกซ้ำ
- เฟรม 0 มาจาก attack ช่องแรก เฟรม 1–4 วาดด้วย ImageGen ในตัวและจัดขนาดลงเซลล์ เฟรม 5 ใช้ท่าคืนตัวจากช่อง 5 ของแผ่นเดิม ยกเว้นดำที่เลือกช่อง 7 ซึ่งถังอยู่ฝั่งเดิมและค้อนลดลง อาวุธของดำอิงชีตต่อสู้เนื่องจากภาพยืนมีเพียงถังถ่าน
- ชื่อ `-cast.webp` และคีย์ `crew:<zone>:<stem>:cast` ใน records เป็นข้อเสนอสำหรับงาน W มีพาธภาพยืนและชีตที่ใช้เทียบใน `standing` และ `attackReference` ตามลำดับ

## ผลตรวจไฟล์

ถอดรหัสด้วย Pillow เทียบ RGBA ทุกพิกเซลของเฟรม 0 กับ attack ช่อง 0 หลังจัดทิศทีม ทั้ง 6 ชุดตรงกัน ฐานต่าง 0 px และความสูงต่าง 0% วัดขอบจากทุกพิกเซลที่ alpha มากกว่า 0 แยกแต่ละเซลล์ รวม FX ด้วย

| ชุด | bodyHeight ตามเกม | ขอบล่างเฟรม 0 (exclusive) | ความสูงรวมอาวุธเฟรม 0 | ขอบโปร่งใสต่ำสุดของแต่ละเฟรม 0–5 (px) |
|---|---:|---:|---:|---|
| th/taan | 331 | 487 | 336 | 25 / 16 / 17 / 16 / 16 / 26 |
| th/dam | 355 | 486 | 359 | 26 / 16 / 24 / 16 / 26 / 26 |
| th/guard | 380 | 487 | 387 | 23 / 27 / 16 / 20 / 26 / 27 |
| asia/taan | 334 | 486 | 340 | 25 / 16 / 27 / 16 / 25 / 19 |
| asia/dam | 352 | 486 | 356 | 25 / 27 / 28 / 28 / 26 / 19 |
| asia/guard | 416 | 484 | 416 | 28 / 26 / 27 / 16 / 25 / 28 |

ตรวจโครงสร้าง WebP ด้วย `webpinfo` และตรวจขนาด กริด anchor ทิศในข้อมูล ลำดับเฟรม contact และเวลา GIF เทียบ records และทะเบียนเดิม แต่ละชีตมี 6 ช่องภาพไม่ซ้ำกัน ตรวจหน้า ชุด อาวุธ สี ทิศ และจังหวะปล่อยจากภาพเทียบ

### จุดที่ยังต้องดูในสนาม

ยังไม่ได้ลงทะเบียนหรือเปิดเล่นในเกม งาน W ต้องตรวจการเปลี่ยนจาก idle เข้าท่าและกลับออก รวมถึงจังหวะคัตซีนกับเฟรมกระทบ โดยเฉพาะขนาดของกวนอูเมื่อสลับจากชุดยืม และท่าคุโรที่หุบแขนกับท่อนไม้ชิดตัวในเฟรม 3 งานนี้ไม่ครอบคลุมการทดสอบจ้างทวารบาลฝั่งศัตรู

<details>
<summary>ภาพอ้างอิงและพรอมป์ ImageGen ของภาพที่เลือกใช้</summary>

ทุกครั้งแนบเฟรม 0 ที่จัดทิศแล้วและภาพยืนตาม records พร้อมตัวอย่างจากหัวข้อ 12 ที่ย่อและรวมเป็นสามคู่เพื่อให้พอดีกับจำนวนไฟล์แนบ

1. `img/nira-combat/nira-th-sheet-v2.webp` และ `img/boss-combat-v1/cyberhell/zone-boss.webp`
2. `img/crew-combat-v1/th/plerng.webp` และ `img/crew-combat-v1/th/kan.webp`
3. `img/crew-combat-v1/th/boon.webp` และ `img/yama-rig-v1/th-combat.webp`

**ข้อความร่วม**

Identity-preserving game sprite animation. Image 1 is the exact combat character, image 2 the original standing character for colors and details only. Images 3–5 are style and motion examples only, don't draw their subjects. Draw exactly FOUR different new full-body action sprites of image 1, as a neat square 2 columns x 2 rows sheet, reading order. Each sprite is isolated on genuine transparent background within its own quadrant with generous clear gaps and 8% transparent margin. No grid lines. Right-facing 3/4 view, looking to screen RIGHT always. Match image 1 exactly: same SD head size and short proportions, silhouette, dark outlines, saturated shaded sprite rendering, costume and weapon across all four. Fixed camera, consistent scale, feet planted on same baseline. Keep poses compact, full weapon inside each tile. No text, symbols, shadows, floor, scenery, gore, blur or extra props.

**ข้อความต่อท้ายแยกตามชุด**

**th/taan**

Red-skinned stocky elderly ogre with grey topknot, white brows, two small tusks, single rounded bronze pauldron ALWAYS ON VIEWER RIGHT shoulder, the arm on the LEFT of the picture is bare with NO shoulder armor, dull bronze necklace and wrist bands, brown baggy pants and orange sash, bare feet. One short dark iron studded club. Heavy judgment ground pound: (1) knees bend, draws club back using the hand on the LEFT of the picture, free fist and shoulder plate on the RIGHT, (2) lifts club overhead one-handed on viewer LEFT side in his BARE ARM, armored shoulder on the viewer RIGHT, free fist forward, amber glint along studs, (3) explosive downward one-handed SMASH, hunched low, club head hitting ground close to feet at lower RIGHT with compact sharp gold impact chips, (4) pulls the club back towards viewer LEFT, armored shoulder on viewer RIGHT, knees still flexed. IMPORTANT preserve the single shoulder pad position on RIGHT side of image, just like image 1 and 2. Keep orange fabric sash, dark red skin and golden eyes. Avoid exaggerating waist width.

**th/dam**

Small charcoal bat imp, HUGE pointed ears muted pink inside, sleepy golden eyes, tiny pink snout and fang, small red webbed wings, black patched shorts, barefoot, small copper-rimmed coal pail in his screen-left hand, short iron mallet with wood grip in other hand. Shadow hammer rising slash: (1) lowers into crouch, mallet drawn close to knees, (2) twists down, wings raised, dark violet edge on mallet, (3) surges into a sharp rising uppercut with the mallet UP on the right, compact purple crescent along the hammer path, (4) recoils holding mallet up by face. Keep coal bucket in opposite hand all four poses.

**th/guard · 1–2**

Green yaksha temple guardian, tusks, pointed tiered golden crown, black lamellar armor with red and gold trim, red sash and black gold boots, ONE heavy black mace fluted grey head with gold bands exactly like reference. Gate breaker: (1) two hands brace mace vertically across chest like a guard, (2) draws it high above his crown two handed, leans back, (3) slams it down two handed to lower RIGHT in a deep knee bend, mace head touches ground with a few tight angular golden hit shards at impact, (4) pulls it up to recover into guard.

**th/guard · 3–4**

Green yaksha temple guardian, tusks, pointed tiered golden crown, black lamellar armor with red and gold trim, red sash and black gold boots, ONE heavy black mace fluted grey head with gold bands exactly like reference. Gate breaker: a crushing VERTICAL piledriver holding the mace with head DOWN. (1) folds forearms bracing the mace lengthwise in front of his face in a defensive parry, (2) lifts the inverted mace so both hands grip its butt high above his head, mace head still pointing vertically down, (3) drives the mace head vertically into the floor BETWEEN his feet with bent knees in a powerful slam, tiny bright gold impact spikes around mace head, both fists stacked on shaft, fierce open mouth, (4) pulling club back up still holding it upside down. All poses TALL and compact. Preserve large head and tall crown. Do not swing outward toward the right.

**asia/taan**

Muscular brown bull-headed biped ogre, two cream horns, golden eyes, orange tiger skin tied at waist, bare arms, bare hooves, black iron THREE-tined pitchfork. Judgment fork: (1) grabs fork across his chest in two hands, (2) heaves the fork upright, three tines pointing DOWN, arms raised, (3) forcefully stamps the tines INTO ground just right of his forward foot, his head lowered in exertion, a few small angular amber chips at tip, (4) lifts it off ground and rotates shaft diagonally in front, recovering. Keep tines visible, weapon compact.

**asia/dam · 1, 2, 4**

Small squat sleepy sage olive-grey goblin, two stubby horns, bald head with ochre patch, pointy ears, yawning mouth, rope belt and ragged hide loincloth, bare feet. Wields a SINGLE thick short brown log with circular tree rings. Match the chunky retro pixel shading of image 1. Shadow log cleave: (1) squats and tucks log vertically close to chest, (2) coils with both hands holding log upright by shoulder, violet rim on wood, (3) explosive two-handed diagonal chop finishing LOW toward screen right, strong lean and tight purple motion crescent along log edge, (4) starts to straighten, dragging log back against waist with both hands.

**asia/dam · 3**

Small squat sleepy sage olive-grey goblin, two stubby horns, bald head with ochre patch, pointy ears, yawning mouth, rope belt and ragged hide loincloth, bare feet. Wields a SINGLE thick short brown log with circular tree rings. Match the chunky retro pixel shading of image 1. Shadow log cleave: (1) squats and tucks log vertically close to chest, (2) coils with both hands holding log upright by shoulder, violet rim on wood, (3) powerful SHORT diagonal chop down in front at 60 degrees, both hands keep log close to chest, its end near right knee, a small sharp violet crescent hugging its cut end. Keep knees only slightly bent, retain FULL height, do not lunge or crouch, (4) starts to straighten, dragging log back against waist with both hands. Every stance is compact and TALL (height is always 1.3 times the width). Keep his huge head nearly half of body, match image 1 face, two horns. Both feet clearly separate and firmly planted in every panel.

**asia/guard**

Red-faced bearded general in jade hood and cape with flying green ribbons, long straight black beard, elaborate black and gold dragon armor, green robes. Single guandao with green crescent dragon blade, golden trim and green tassel. Gate breaker sweeping slash: (1) bends knees gripping shaft with two hands, blade raised diagonally to right, (2) high windup above head blade angling back LEFT, (3) lunges right deep into a two-handed diagonal slash, huge green blade now LOW to right, tiny bright jade streak hugging blade, cape flying back left, (4) knees bent drawing blade up to mid guard, still two hands. Keep full shaft and both ends visible.

</details>
