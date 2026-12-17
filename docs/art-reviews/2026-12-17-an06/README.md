# AN06 · ท่ารักษาและเรียกลูกน้องของบอส

[ภาพยืนเทียบทั้ง 30 เฟรม](contact-sheet.jpg) · [ข้อมูลชีตและจังหวะ](records.json)

วาดครบ 4 ตัว 5 ชีต ไม่มีตัวที่ข้าม ตรวจไม่พบชีต cast เดิมของทั้งสี่ตัว แยกวาลดริกร่าง Signal เพื่อรักษาแสงเขียวที่ดวงตา สัดส่วน และจุดยึดประจำร่าง ตาม [ชุดสกิลในศึก Signal](../../../src/signal-arc.js#L74) ทั้งสองร่างใช้ท่าจิบไวน์เหมือนกัน

แต่ละแถวในภาพรีวิวเริ่มด้วยภาพยืนที่จัดตามทิศในสนาม ต่อด้วยเฟรม 0–5 เส้นเขียวคือฐาน Y 484 กรอบทองคือเฟรม 3 ที่สกิลออกผล เวลาในตารางนับจากเฟรม 0 ถึงต้นเฟรม 3 จังหวะใน GIF เป็นข้อเสนอสำหรับการเล่นหนึ่งครั้ง วนซ้ำเพื่อดูรอยต่อ

| ตัวละครและ GIF | ชีต WebP | สกิลตามเกม | จังหวะปล่อย |
|---|---|---|---|
| [อาร์คอน-ศูนย์](zone-boss-cyberhell-cast.gif) | [zone-boss-cast](../../../img/boss-combat-v1/cyberhell/zone-boss-cast.webp) | [restoreBackup](../../../src/boss-skills-data.js#L264) ก้มอ่านตำรา ยกมือให้มงกุฎสว่าง กู้คืนพลัง | 410 ms |
| [โทรจัน-9](boss-frontier-cyberhell-cast.gif) | [boss-frontier-cast](../../../img/boss-combat-v1/cyberhell/boss-frontier-cast.webp) | [bellyHatch](../../../src/boss-skills-data.js#L242) หุบฝาท้อง ก้มคอ เปิดทางลาดเรืองแสง ปล่อยบั๊กสองตัว | 380 ms |
| [หงอคง](boss-wukong-asia-cast.gif) | [cast](../../../img/foe-combat-v1/boss-wukong-asia/cast.webp) | [hairClones](../../../src/boss-skills-data.js#L124) ถอนขน ยกขึ้นเป่าเรียกร่างแยก มืออีกข้างประคองกระบอง | 350 ms |
| [วาลดริก](boss-frontier-west-cast.gif) | [boss-frontier-cast](../../../img/boss-combat-v1/west/boss-frontier-cast.webp) | [sipOfNight](../../../src/boss-skills-data.js#L178) เรียกแก้วไวน์ ยกจิบฟื้นพลัง ลดแก้ว มืออีกข้างจับไม้เท้า | 370 ms |
| [วาลดริก Signal](boss-frontier-west-signal-idle-cast.gif) | [cast](../../../img/foe-combat-v1/boss-frontier-west-signal-idle/cast.webp) | sipOfNight จิบไวน์โดยคงแถบแสงเขียวที่ตา | 370 ms |

## ขนาดและผลตรวจไฟล์

WebP RGBA แบบ lossless ท่าละ 6 เฟรม กริด 3×2 เรียงซ้ายไปขวา ใช้ขนาดเซลล์ จุดยึด และค่า `bodyHeight` จาก [ทะเบียนเดิม](../../../img/combat-animation-v1/manifest.json) ของท่า attack ทุกชีต หันซ้าย `face = 1` ตาม [ทิศในสนาม](../../../src/battle-facing.js#L75) ภาพยืนดิบของโทรจัน-9 และหงอคงหันขวาจึงพลิกก่อนเทียบ

| ภาพยืน | เซลล์ (px) | anchor | bodyHeight | สูงเฟรม 0 | ฐานเฟรม 0 | ขอบใสน้อยสุดทั้งชีต |
|---|---|---|---:|---:|---:|---:|
| [อาร์คอน-ศูนย์](../../../img/CyberHell/zone-boss-cyberhell.webp) | 384×512 | 192, 484 | 336 | 337 | 484 | 17 |
| [โทรจัน-9](../../../img/CyberHell/boss-frontier-cyberhell.webp) | 384×512 | 192, 484 | 333 | 333 | 484 | 20 |
| [หงอคง](../../../img/z2-events/boss-wukong-asia.webp) | 576×512 | 288, 484 | 366 | 365 | 483 | 28 |
| [วาลดริก](../../../img/West/boss-frontier-west.webp) | 384×512 | 192, 484 | 342 | 342 | 484 | 28 |
| [วาลดริก Signal](../../../img/story-sig/boss-frontier-west-signal-idle.webp) | 512×512 | 256, 484 | 358 | 358 | 485 | 27 |

วัดกรอบตัวจาก alpha > 40 ใช้ขอบล่างแบบไม่นับพิกเซลปลาย และวัดขอบใสจากทุกพิกเซลที่ alpha > 0 ตรวจทั้ง 30 ช่องเทียบขนาดและตำแหน่งกับชีตเดิม ตรวจจำนวนเฟรม เวลา และภาพใน GIF เทียบกับ WebP ตรวจข้อมูลทั้ง 5 รายการด้วยฟังก์ชัน `check_sheet` ของโครงการ

เฟรม 0 ของอาร์คอนและวาลดริกปกติใช้ idle ช่องแรกในชีตรวม เพราะเฟรมแรกของการโจมตีย่อตัวไปแล้ว หงอคงและวาลดริก Signal ใช้ attack ช่องแรก โทรจัน-9 วาดใหม่ให้เห็นล้อเต็มวงทั้งท่าและเทียบฐานกับ idle ที่พลิกแล้ว เฟรมคืนท่าของอาร์คอนและวาลดริกปกติมาจาก idle ถัดไป ส่วนหงอคงใช้ท่าพักท้าย attack ปรับตำแหน่งตามแนวเท้า

## จุดที่ต้องตรวจในใบงาน W

- เก็บชีตหลักตาม [bossSpriteKey](../../../src/combat-sprites.js#L69) และชีตศัตรูตาม [foeCombatKeys](../../../src/foe-combat.js#L29) ใน records ใช้คีย์ลงท้าย `:cast` และช่อง `skill` บอก ID จริง [ตัวค้นหาชีตบอส](../../../scripts/add-foe-combat.py#L26) ยังไม่เก็บไฟล์ `-cast.webp`
- [foeModeChain](../../../src/foe-combat.js#L50) ค้น ID สกิลก่อน attack เมื่อใช้สกิลจริง ทดสอบในหน่วยความจำแล้วว่าถ้าเพิ่มเฉพาะ `cast` ยังได้ attack ถ้าใช้ ID ตามตารางแทน `cast` ทั้งท้ายคีย์และชื่อโหมดใน `modes` จะเลือกภาพถูกทั้งห้าชีต
- ยังไม่ได้ลงทะเบียนหรือทดสอบในเกม ควรดูรอยต่อของล้อโทรจัน-9 กับ idle เดิมที่ขอบล้อล่างแบน และจังหวะสร้างลูกน้องจริงเทียบเฟรม 3 โดยเฉพาะบั๊กสองตัวบนทางลาด

<details>
<summary>ภาพอ้างอิงและคำสั่ง ImageGen ในตัว</summary>

ทุกครั้งแนบภาพยืนของตัวนั้นและภาพรวมต้นแบบท่าร่ายหัวข้อ 12 จาก `img/nira-combat/nira-th-sheet-v2.webp`, `img/crew-combat-v1/th/{plerng,kan,boon}.webp`, `img/yama-rig-v1/th-combat.webp` และ `img/boss-combat-v1/cyberhell/zone-boss.webp` ใช้ภาพยืนจากชีตเดิมเป็นภาพแรกในคำสั่งหลัก นำสี่ท่าที่ได้ไปจัดเป็นเฟรม 1–4 ของชีตจริง

**ข้อความร่วม**

Identity-preserve edit. Image 1 is the exact standing game sprite to animate (use its facing LEFT, stance, height, character design, all details). Image 2 is that character's original portrait for colors and identity only, ignore any difference in direction. Image 3 is the AVEGEE SD animation style board for motion readability only. Output an actual square transparent PNG sprite atlas with exactly FOUR separate full-body game sprites of ONLY the character of image 1 arranged precisely in a 2 by 2 grid. One whole figure centered per quadrant. Equal size and foot baseline within each quadrant, facing left in 3/4, no camera movement. Leave clear alpha gutter between figures, 7% margin on each side within each cell including props. Match the original sprite tightly, hand-pixelled small crisp clusters, dark fine outlines, sharp edged rich pixel shading like image 1. No scenery, no ground or shadow, no framing, grid lines, typography or marks, no wound, no blood. Preserve proportions, legs and feet exactly fixed. Make four consecutive, clearly distinct key poses of a single spell, in reading order.

**อาร์คอน-ศูนย์**

Archon-Zero healing himself by restoring a backup from his crown. Charcoal blue skin, luminous white eyes, identical bronze fan shaped cyber crown inset with lavender circuits, tan and lilac long embroidered robe and square boots. In ALL frames holds the narrow rectangular abacus in screen-left hand and the open brown codex in screen-right hand. 1 bow head, gaze down to the open book and draw arms inward. 2 dip knees, raise both items close to cheeks, crown circuits pulse violet. 3 RELEASE lift face and spread arms wide holding both items high, white eyes blazing, crown shines with strong icy lilac core light, a few small cyan square data motes rising next to crown, tiny light on book. 4 ease arms back lower and chin down, crown fades to normal with two residual motes. Tight, restrained FX, no external aura.

**โทรจัน-9**

Trojan-9: inanimate wheeled wooden Trojan horse automaton facing LEFT with black metal riveted bands, vivid pink glitch cracks and a dark cable mane and tail. Keep the wagon below absolutely identical, three visible wheels, still, no movement across ground. Animate a mechanical opening of the square door in its side, summoning green digital bugs. 1 neck dips, hatch now almost SHUT, bottom-hinged door raised with a green slit. 2 head lowered further, ramp half opens and green glow leaks from inside. 3 RELEASE horse raises muzzle sharply with mane tossing, belly door unfolds fully down into ramp with bright lime green light inside hole and two tiny black beetle silhouettes with luminous green eyes scuttling down ramp. 4 head lowers back, hatch remains fully open empty with only a faint green glimmer and three little squares inside. Effects confined to hatch. No rider or other characters.

**หงอคง**

Wukong casting Hair Clones. Fluffy brown spiky hair, small gold circlet, red scarf, brown curled monkey tail to screen RIGHT, ornate red and gold armour, yellow eyes. In every pose his screen RIGHT hand grips the SAME long red gold-tipped staff behind his neck resting diagonally on shoulder, lower end points down LEFT. Only the free hand on screen LEFT does the spell. 1 pinch a tuft from the hair by his temple. 2 bring that fist in front of pursed lips holding several golden hairs, cheeks puffed ready to blow. 3 RELEASE tilt face forward blowing hard to the left over his open palm at chin height, a short trail of three fine golden hair curls and a couple of star glints flies left. 4 lower open palm, relax face into smirk, two glints fading. Keep boots locked. No clones or additional characters, no weapon swing.

**วาลดริก**

Valdric, elderly white-skinned vampire aristocrat with pointed ear, slicked back long silver hair and long split white drooping moustache, tailored black Victorian frock coat with dark red lining and tiny bat details, waistcoat watch chain, black pants and boots. Preserve the reference's elegant tall proportions and small head. No glowing eyes, red irises. In all frames keep his screen RIGHT hand resting on top of a straight slim vertical black walking cane, tip grounded. Screen LEFT hand performs A Sip of Night to heal himself. 1 materialize a clear stemmed goblet half full of dark red wine above his palm at waist level. 2 grasp the stem and lift glass up to just below face. 3 RELEASE eyes half closed, tip head slightly back, rim touching lips, tilt the goblet to sip the wine, a few tiny ruby diamond sparkles on lapel denote healing. 4 lower nearly empty goblet to chest level, tiny ruby glint dissolving. Do not spill any liquid. Subtle natural elbow and head movement.

**วาลดริก Signal**

Valdric, elderly white-skinned vampire aristocrat with pointed ear, slicked back long silver hair and long split white drooping moustache, tailored black Victorian frock coat with dark red lining and tiny bat details, waistcoat watch chain, black pants and boots. Preserve the reference's elegant tall proportions and small head. In ALL four frames keep his distinct bright green horizontal scan beam over the eyes extending toward the left temple and beyond just like image 1, narrow bright emerald on his eyes. In all frames keep his screen RIGHT hand resting on top of a straight slim vertical black walking cane, tip grounded. Screen LEFT hand performs A Sip of Night to heal himself. 1 materialize a clear stemmed goblet half full of dark red wine above his palm at waist level. 2 grasp the stem and lift glass up to just below face. 3 RELEASE eyes half closed, tip head slightly back, rim touching lips, tilt the goblet to sip the wine, a few tiny ruby diamond sparkles on lapel denote healing. 4 lower nearly empty goblet to chest level, tiny ruby glint dissolving. Do not spill any liquid. Subtle natural elbow and head movement.

**ปรับมือหงอคง**

Identity-preserve sprite edit. AVEGEE pixel game art. Image 1 is my Wukong animation to correct, image 2 his original standing sprite for character identity (mirror him to face left), image 3 my style references for motion, image 4 the precise standing pose facing left. Generate the same sheet as Image 1 with ONE correction: upper LEFT frame must use the OTHER HAND to pluck hair! The hand on the RIGHT side of the screen always grips the red and gold staff behind his neck just as in upper RIGHT frame. In the upper LEFT frame his screen LEFT hand reaches up on the LEFT side of his face, pinching a few golden hairs at the LEFT edge of his bangs just above the eyebrow. Make sure one hand on the LEFT at eyebrow, one hand on the RIGHT on staff. Preserve the upper right, bottom left and bottom right sprites, their gestures, facial expressions, proportions, fur, colors, costumes, thick tail, boots, detail and pixel art style precisely. 2 x 2 full body sprites separated by transparent gutters. No text or frames. Transparent alpha background.

**โทรจัน-9 เฟรม 0 ใช้รูปซ้าย**

Identity-preserve. Image 1 is my four-frame AVEGEE pixel art horse animation to extend. Image 2 original horse for materials, image 3 the motion style board, image 4 the desired standing pose. Draw exactly TWO consecutive new full body sprites, side by side, in ONE ROW with equal width square cells, overall wide 2:1 aspect ratio, TRANSPARENT background. Closely copy image 1 upper left horse down to every single wagon wheel, iron strap and rivet. Both sprites must face LEFT, front legs on left, tail right. All FOUR wheels must be round and fully visible, same sizes, position and spacing as in image 1. Keep the wooden wheeled mechanical horse absolutely the same but change the hatch to an OPEN dark rectangular doorway, a short ramp lowered about half way, no green glitches, door interior dark like image 4. Left cell: Upright steady neck, looking slightly down, as image 4. Right cell: horse head bowed a little deeper, mane starting to settle, tail swaying slightly, still a black empty hatch with ramp open. Pink glowing eye and magenta glitches intact. No rider, lettering, extra creatures, props, scenery, ground, frames or shadow, all pixels including tail and wheels inside each individual half with margin. Crisp high end pixel details, keep color and proportions strictly as in image 1.

**โทรจัน-9 เฟรม 5**

Identity-preserve edit. New single sprite for the end of a cast animation. Image 1 is the two poses of my AVEGEE wooden horse. Copy the LEFT pose in image 1 exactly, only lower the head very slightly with the mane and cable tail flowing gently back toward the right as it settles. Keep the neck upright and ears pointing up. The black rectangular belly hatch is OPEN with its short wooden ramp, no green light. All four wheels intact, fully round, keep size, proportion, 3/4 LEFT orientation and wheel spacing of image 1. Pink eye and subtle magenta circuit glitches. Image 2 original portrait for materials only, image 3 style board for animation, image 4 exact facing. Only one full-body sprite in the richly shaded pixel art style of image 1, centered on pure transparent alpha with a clear margin on all sides. No ground, text, shadow, border or scenery.

**วาลดริก Signal เฟรม 5**

Identity-preserve edit. Draw one single full body recovery pose of the exact pixel art AVEGEE Valdric in image 1 after he drinks wine. Precisely copy image 1 UPPER LEFT sprite, removing the wineglass and all red effects, EMPTY palm lowering to waist level, pull elbow slightly back and turn empty palm upwards as in image 4. Image 2 is his standing original reference, image 3 style board for motion, image 4 is the pose. Face to screen left, preserve green horizontal beam across eyes as a thin narrow line, crisp pixels, no digits, no text. Same silver hair, pointed ear and long split white moustache, high collar, black coat, silver buttons, red lining, tiny bat on each hem, watch chain, hand on screen RIGHT resting on top of straight black cane. Keep feet exactly same and preserve tall proportions as in first image. Full body feet and cane both included. Draw exactly ONE such sprite, centered, with no grid. Transparent alpha background, crisp pixel art, no text no shadow or scenery.

</details>
