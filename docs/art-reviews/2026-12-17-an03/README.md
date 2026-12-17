# AN03 · ท่าร่ายทีมไทย · 17 ธ.ค. 2569

[ภาพเทียบท่ายืนและท่าโจมตีกับเฟรม 0–5](contact-sheet.jpg) · [ข้อมูลชีตและจังหวะ](records.json)

ทำครบ 4 ตัว ไม่มีตัวที่ข้าม ก่อนเริ่มงานไม่พบชีต cast ของทั้งสี่ตัวในสนามต่อสู้ ภาพร่ายไฟของยามาใน `img/minigames/` ใช้ในมินิเกม

| ตัวละคร | พลังและจังหวะปล่อย | ชีต WebP RGBA | ภาพเคลื่อนไหว |
|---|---|---|---|
| ยามาไทย | ผนึกน้ำแข็ง ลดดาบแล้วปล่อยผลึกจากมือว่าง | [hero-yama-th-cast](../../../img/yama-sword-v3/hero-yama-th-cast.webp) | [GIF](hero-yama-th-cast.gif) |
| เพลิง | เพลิงพิพากษา รวมไฟแล้วปล่อยจากสองมือ | [plerng-cast](../../../img/crew-combat-v1/th/plerng-cast.webp) | [GIF](plerng-cast.gif) |
| กานต์ | พลังสะกดจิต แตะขมับและฉายวงสีม่วง | [kan-cast](../../../img/crew-combat-v1/th/kan-cast.webp) | [GIF](kan-cast.gif) |
| บุญ | พลังฟื้นฟู ก้มศีรษะแล้วยกบัวเปล่งแสง | [boon-cast](../../../img/crew-combat-v1/th/boon-cast.webp) | [GIF](boon-cast.gif) |

อิง [พลังทีมไทย](../../../src/data.js#L405) และ [เอฟเฟกต์ต่อสู้](../../../src/ui.js#L6048) ใบงานระบุเวทของยามาโดยไม่เจาะจงธาตุ จึงเลือก [ผนึกน้ำแข็ง](../../../src/data.js#L482) ให้ต่างจากไฟของเพลิง ภาพนี้ใช้ชุดไทยและดาบทองหลัก ควรตรวจการเลือกภาพเมื่อเปลี่ยนอาวุธในใบ W

## ขนาดและจังหวะ

ทุกชีตเรียงซ้ายไปขวา 6 × 1 หันขวา `face = 1` เฟรม 0 ตั้งท่า 1 เตรียม 2 รวมพลัง 3 ปล่อย 4 ผ่อนมือ 5 คืนท่า เส้นฟ้าบอกจุดยึดเท้าในภาพเทียบ กรอบทองคือ `contact = 3` นับจากศูนย์ เสนอเวลา 100 / 120 / 140 / 160 / 100 / 140 ms รวม 760 ms เล่นครั้งเดียว GIF วนซ้ำเพื่อดูจังหวะ

- ยามาใช้เซลล์ 640 × 640 จุดยึด (240, 570) ตาม [ชีตดาบไทย](../../../src/yama-sword-v2-assets.js#L3) ซึ่งกำหนดตำแหน่งให้ [ชุดดาบและ rig](../../../src/yama-sword.js#L75) ด้วย
- ลูกทีมใช้เซลล์ 384 × 512 จุดยึด (192, 484) ตาม [attack](../../../img/combat-animation-v1/manifest.json#L88) ในภาพเทียบใช้ idle เฟรม 0 ขยายตามสัดส่วน bodyHeight ของแต่ละชีต
- ยึดชุดใน attack สำหรับด้านของเกราะไหล่เพลิงและจีวรบุญ เพราะภาพ idle เดิมแสดงอีกด้านหนึ่ง

## ผลวัดจากไฟล์ที่ส่ง

วัดความสูงจากกรอบ alpha ≥ 64 รวมปลายผมและเครื่องประดับ เทียบเฟรม 0 กับ attack และ idle เฟรมแรกหลังปรับสเกลตาม bodyHeight ขอบใสวัดจากทุกพิกเซลที่ alpha > 0 ตลอดหกเฟรม

| ตัวละคร | bodyHeight เดิมและใหม่ (px) | สูงจริงเฟรม 0 (px) | ต่างจาก attack | ต่างจาก idle | ฐาน Y ต่างจาก attack / idle (px) | ขอบใสน้อยสุด (px) |
|---|---:|---:|---:|---:|---:|---:|
| ยามา | 355 | 355 | −1.39% | +0.28% | −4 / +1 | 69 |
| เพลิง | 387 | 397 | +2.85% | −3.39% | +1 / 0 | 27 |
| กานต์ | 376 | 376 | 0% | −0.37% | 0 / 0 | 28 |
| บุญ | 357 | 357 | 0% | −0.40% | 0 / 0 | 16 |

เพลิงมีปลายผมไฟสูงต่างกันในภาพเดิม เมื่อปรับสเกลแล้ว idle สูง 410.92 px และ attack สูง 386 px จึงจัดภาพ cast สูง 397 px รวมเปลวไฟเพื่อให้อยู่ในช่วง ±4% ของทั้งคู่ โดยคงค่า bodyHeight และ anchor ของ attack ไว้ บุญก้มศีรษะในเฟรม 1 โดยเท้าอยู่ที่เดิม

ตรวจ WebP ทั้ง 24 เซลล์และถอด GIF เทียบภาพและเวลาแล้ว จุดกึ่งกลางเท้าคลาดจากแกน X ไม่เกิน 0.5 px ฐาน Y ตรงจุดยึดทุกเฟรม ทดลอง [poseRecord และ poseFrame](../../../src/combat-sprites.js#L46) กับ records.json แยกจากทะเบียนเกม เฟรมปล่อยอยู่ช่วง 360–519 ms งานนี้ยังไม่ได้ลงทะเบียนหรือเล่นตรวจในสนามจริง ใบ W ต้องตรวจจังหวะเอฟเฟกต์กับคัตซีนและการกลับเข้า idle

## ที่มาของภาพ

วาดด้วย ImageGen ในตัว แยกเฟรม จัดสเกลและจุดยึด แล้วส่งออกเป็น WebP แบบ lossless แนบภาพยืนรายตัวและภาพอ้างอิงการร่ายหัวข้อ 12 ทุกครั้ง โดยรวมภาพอ้างอิงเป็นสองแผ่นตามลำดับด้านล่าง

1. `img/nira-combat/nira-th-sheet-v2.webp`, `img/crew-combat-v1/th/plerng.webp`, `img/crew-combat-v1/th/kan.webp`
2. `img/crew-combat-v1/th/boon.webp`, `img/yama-rig-v1/th-combat.webp`, `img/boss-combat-v1/cyberhell/zone-boss.webp`

<details>
<summary>ชุดพรอมป์ ImageGen</summary>

รอบแรกใช้ข้อความกลางต่อด้วยข้อความเฉพาะตัว ภาพ 1–3 ของลูกทีมคือ attack เฟรม 0, idle เฟรม 0 และภาพยืน `img/crew-<stem>.webp` ของยามาใช้ sword-idle เฟรม 0, sword เฟรม 0 และ `img/hero-yama.webp` ตามลำดับ ภาพ 4–5 เป็นแผ่นอ้างอิงข้างต้น

Draw ONE production game animation sprite sheet with precisely SIX distinct poses of the SAME character, in 3 equal columns x 2 equal rows, reading left to right then down. Landscape 3:2 image. Transparent RGBA, no ground, no shadows, NO writing, labels, gridlines, frames, borders, blood or other characters. Each pose centered within its own square with clear empty gutters, entire body visible, equal heights, feet on identical baselines. Keep both feet planted wide and fixed, same body proportions, right-facing 3/4 combat view looking to viewer's RIGHT in every pose. Motion in arms, fingers, head, clothing and small hand magic, no walking or physical attack. Match image 1 EXACTLY as the model sheet for the face, outline, pose proportions, feet, colors and costume. Image 2 is the battle idle, image 3 original standing for identity only. Images 4 and 5 are the project's cast/motion style guides (Nira, Plerng, Kan, Boon, Yama, boss), no additional characters. Render the same beautifully finished SD game art, compact silhouette, precise dark contour, detailed cel shading and highlights like image 1. Local, small, bright and sharply defined effects only, no diffuse background glow. The release is BOTTOM LEFT.

**yama**

Thai Yama, little deep red demon king, two red horns below tall pointed ornamental gold crown, brown eyes, pointed ears, black gold-trimmed robe with red panel, bare red feet. Exactly one straight golden sword in all six poses. Spell is ice seal. Top left both hands on diagonal sword in guard. Top middle bows head, dips blade, frees offhand and curls fingers near chest. Top right channels a tiny icy blue crystal in his raised free palm near cheek, sword held low across waist. Bottom left leans forward, thrusts open free palm toward screen right, releasing a small sharp radiant six-pointed ice star just beyond palm, sword still low. Bottom middle follows through, arm lowering and ice dissipating into a few flakes. Bottom right returns hand to grip, blade diagonally up-right, no FX.

**plerng**

Plerng. Orange fire spirit, large flame shaped swept up hair yellow core orange tips, glowing cracks on arms, pointed ears, dark plum trousers, burgundy sash with gold belt and shoulder trim, bare feet with fire wisps. Top left grinning guard fists at sides. Top middle bends head and cups open hands together near belly. Top right cups a compact hot yellow fireball between palms at chest, bright swept flame hair. Bottom left intense expression, both OPEN hands lifting and pushing a bright small copper-orange fire orb forward to the right just off palms, flame hair flows backward. Bottom middle ember sparks dissipate with hands opening apart and lowering. Bottom right returns to guard, no ball. Keep hands close to body and entire silhouette narrow in every frame.

**kan**

Kan, blue violet skin scholar with pointed ears, small round black spectacle frames, dark tied topknot and long ponytail, gold trimmed charcoal long sleeved robe, red belt, eye medallion and bare feet. Hypnosis. Top left palm-up martial guard like reference 1. Top middle draws hands in towards pendant, looks down. Top right raises two fingers to temple as other hand holds a tiny violet light at chest. Bottom left casts: intense golden eyes, one open palm reaches right projecting a small luminous violet hypnotic spiral hovering directly before that palm, other hand still near temple. Bottom middle spiral breaks into tiny motes, sleeve trails downward. Bottom right returns to original palm guard with no glow. Keep hands close to body, compact silhouettes.

**boon**

Boon, mint green smiling monk with bald round head, two little mint horns, pointed ears, closed smiling eyes, orange robe leaving screen-left arm bare, mint feet. Exactly one pink lotus blossom in every pose. Match image 1 chunky pixel art, stepped dark outlines. Top left holds lotus at breast. Top middle bows cradling lotus low, top right raises lotus in both hands to face, small green light gathers. Bottom left lifts both hands forward and upward presenting a blooming luminous pink lotus, small arc of leaf-green healing light and two tiny golden star sparkles around flower. Bottom middle brings blossom lower with a couple of fading green sparkles. Bottom right returns to soft smile and lotus at heart, no glow. Both arms work together, center of flower always visible.

รอบแก้เพลิงและกานต์ใช้ผลรอบแรกแทนภาพ 2 เพื่อให้เอฟเฟกต์อยู่ในกรอบ ข้อความต่อไปนี้เป็นพรอมป์เต็มของแต่ละตัว

**plerng**

Edit image 2, an existing transparent sprite sheet of our character. Key correction: the bottom left and bottom middle figures MUST be as NARROW as the top row figures. The releases must go UP rather than out sideways. KEEP the silhouette compact, all particles tucked in close, elbows bent. Draw ONE production game animation sprite sheet with precisely SIX distinct poses of the SAME character, in 3 equal columns x 2 equal rows, reading left to right then down. Landscape 3:2 image. Transparent RGBA, no ground, no shadows, NO writing, labels, gridlines, frames, borders, blood or other characters. Each pose centered within its own square with clear empty gutters, entire body visible, equal heights, feet on identical baselines. Keep both feet planted wide and fixed, same body proportions, right-facing 3/4 combat view looking to viewer's RIGHT in every pose. Motion in arms, fingers, head, clothing and small hand magic, no walking or physical attack. Match image 1 EXACTLY as the model sheet for the face, outline, pose proportions, feet, colors and costume. Image 2 is the animation to revise, image 3 original standing for identity only. Images 4 and 5 are the project's cast/motion style guides (Nira, Plerng, Kan, Boon, Yama, boss), no additional characters. Render the same beautifully finished SD game art, compact silhouette, precise dark contour, detailed cel shading and highlights like image 1. Local, small, bright and sharply defined effects only, no diffuse background glow. The release is BOTTOM LEFT. Plerng. Preserve all six poses and rendering from image 2 but shoulder pad is on the arm at SCREEN RIGHT as in image 1, sash from there down to screen left. Top left and bottom right both have their fists raised in guard next to their ribcage. Top middle bows with cupped hands at belly, top right conjures a tiny yellow flame between palms. Bottom left releases a single small, bright ball of yellow fire upwards directly OVER the two cupped palms at face height. Elbows BENT, forearms pointing UP, the fire floats just beside his face on screen right, vertically over his front foot. Bottom middle shows raised hands parting with little sparks DIRECTLY ABOVE hands. No sparks outside width of stance! Same bold feet and fire hair as original.

**kan**

Edit image 2, an existing transparent sprite sheet of our character. Key correction: the bottom left and bottom middle figures MUST be as NARROW as the top row figures. The releases must go UP rather than out sideways. KEEP the silhouette compact, all particles tucked in close, elbows bent. Draw ONE production game animation sprite sheet with precisely SIX distinct poses of the SAME character, in 3 equal columns x 2 equal rows, reading left to right then down. Landscape 3:2 image. Transparent RGBA, no ground, no shadows, NO writing, labels, gridlines, frames, borders, blood or other characters. Each pose centered within its own square with clear empty gutters, entire body visible, equal heights, feet on identical baselines. Keep both feet planted wide and fixed, same body proportions, right-facing 3/4 combat view looking to viewer's RIGHT in every pose. Motion in arms, fingers, head, clothing and small hand magic, no walking or physical attack. Match image 1 EXACTLY as the model sheet for the face, outline, pose proportions, feet, colors and costume. Image 2 is the animation to revise, image 3 original standing for identity only. Images 4 and 5 are the project's cast/motion style guides (Nira, Plerng, Kan, Boon, Yama, boss), no additional characters. Render the same beautifully finished SD game art, compact silhouette, precise dark contour, detailed cel shading and highlights like image 1. Local, small, bright and sharply defined effects only, no diffuse background glow. The release is BOTTOM LEFT. Kan. Preserve all six distinct poses and rendering from image 2, exact face, gold eyes, glasses, bun, medallion, dramatic sleeves. ONLY change the two bottom poses on left and middle. Bottom left casts upward at a diagonal, his projecting hand raised and bent up beside his cheek on screen right. Place a tiny violet hypnosis spiral directly ABOVE his open palm, next to his eyes, NOT beyond the fingertips. Other hand stays at temple. Bottom middle wrist arcs down, scattered tiny motes ABOVE half-raised hand. No sparks outside width of feet!

</details>
