# FB11-C4 · A1 · 26 ธ.ค. 2569

[แผ่นเทียบก่อนและหลัง](before-after.webp) แสดงภาพฐาน `5e5de883` ทางซ้ายและ WebP ที่ส่งทางขวา เรียงตามหมายเลขด้านล่าง [สำเนาต้นฉบับ](before/) เก็บก่อนเขียนทับและเทียบกับฐานทุกไบต์แล้ว

## ภาพในเกม

| ลำดับ | ไฟล์ | จำนวนคน | เรียก ImageGen | เลือกรอบ |
| --- | --- | ---: | ---: | ---: |
| 01 | [img/z3-events/cut-home67-pier-west.webp](../../../img/z3-events/cut-home67-pier-west.webp) | 3 | 3 | 2 |
| 02 | [img/z4-events/cut-home67-harbor-gift.webp](../../../img/z4-events/cut-home67-harbor-gift.webp) | 3 | 3 | 3 |
| 03 | [img/z4-events/cut-lupin-catch.webp](../../../img/z4-events/cut-lupin-catch.webp) | 4 | 3 | 3 |
| 04 | [img/z4-events/cut-z4-archon-home67-reveal.webp](../../../img/z4-events/cut-z4-archon-home67-reveal.webp) | 2 | 3 | 3 |

ใช้ ImageGen ในตัว รวม 12 ครั้ง นับครั้งแรกของภาพ 03 ที่ไม่ได้ไฟล์ด้วย ใช้ลายเส้นจาก `cut-z4-arrive` และ `cut-reveal-name` ขยายมุมมองสามภาพแรกให้เห็นรองเท้าเพื่อวัดเต็มตัว ภาพ 02 ได้ต้นฉบับจาก ImageGen กว้าง 1671 px จึงปรับเป็น 1672 px ตอนเข้ารหัส WebP สูง 941 px เท่าเดิมทุกภาพ

## การวัดจาก WebP ขนาดจริง

พิกัด y เริ่มที่ขอบบน หน่วยเป็น px หัววัดจากยอดกะโหลกโดยประมาณถึงคาง ตัดมวยผม เขา ยอดหมวก และมงกุฎออก ความสูงวัดจากจุดเริ่มเดียวกันถึงพื้นรองเท้าที่ต่ำสุด จำนวนหัวเท่ากับความสูงหารด้วยขนาดหัว ค่าทศนิยมใช้ตรวจการคำนวณ ตำแหน่งใต้ผมหรือหมวกเป็นค่าประเมินด้วยตา

| ภาพ | ตัวละคร | ยอดหัว y | คาง y | พื้นรองเท้า y | หัว px | สูงตามท่า px | จำนวนหัว |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 01 | นิรา | 265 | 527 | 920 | 262 | 655 | 2.50 |
| 01 | ยามา | 295 | 510 | 916 | 215 | 621 | 2.89 |
| 01 | HOME-67 | 60 | 327 | 919 | 267 | 859 | 3.22 |
| 02 | HOME-67 | 110 | 358 | 912 | 248 | 802 | 3.23 |
| 02 | ยามา | 265 | 497 | 911 | 232 | 646 | 2.78 |
| 02 | นิรา | 201 | 428 | 865 | 227 | 664 | 2.93 |
| 03 | ยามา | 400 | 586 | 914 | 186 | 514 | 2.76 |
| 03 | นิรา | 172 | 410 | 880 | 238 | 708 | 2.97 |
| 03 | ลูแปง | 157 | 392 | 914 | 235 | 757 | 3.22 |
| 03 | HOME-67 | 196 | 410 | 913 | 214 | 717 | 3.35 |
| 04 | อาร์คอน | 110 | 313 | 706 | 203 | 596 | 2.94 |
| 04 | HOME-67 (นั่ง) | 335 | 528 | 869 | 193 | 534 | 2.77 |

- นิราในภาพ 01 อยู่ตรงขอบล่างของช่วง 2.5–3 หัว ผมพองด้านบนบังรูปกะโหลกมากที่สุด ค่าจึงขึ้นกับจุดวัด หากใช้ขอบผมหลักที่ y ≈ 220 แทนยอดกะโหลก จะได้ 700 ÷ 307 ≈ 2.28 หัว เลือกรอบ 2 เพราะรอบ 3 ลำตัวยาวเกินไปเมื่อไม่รวมมวยผม นิราภาพ 03 อยู่ใกล้ขอบบน
- HOME-67 ภาพ 01 ใช้เท้าข้างที่เหยียบพื้น ภาพ 04 วัดตามท่านั่งได้ 2.77 หัว หากคลี่ช่วงต้นขาที่หันเข้าหากล้องโดยประมาณเพิ่ม 100 px จะได้ราว 634 ÷ 193 ≈ 3.28 หัว ค่าท่ายืนนี้เป็นการประมาณเท่านั้น

## สิ่งที่ตรวจจากภาพเทียบและภาพขยาย

1. **ท่าเรือหิมะ** นิรากอดอกและยามากอดหนังสือหันขวา HOME-67 พิงเสา งอเข่า หันซ้ายชี้แผ่นวงโคจร มีเรือ ภูเขาหิมะ และแสงโคม
2. **รับชุดที่ท่าเรือ** HOME-67 หันขวาถือแผ่นวงโคจรและส่งชุดพับ ยามาหันซ้ายรับชุดสองมือตามต้นฉบับ จึงไม่มีหนังสือในท่านี้ นิราหันซ้ายกอดแฟ้ม ใส่เขาคู่ตามแบบไซเบอร์ มีฝน สะพานและเงาไฟบนผิวน้ำ
3. **จับลูแปง** ยามาชุดไซเบอร์กอดหนังสือและนิราถือแฟ้มหันขวา ลูแปงหันซ้ายชูวัตถุเหลี่ยมสีม่วง HOME-67 หันซ้ายชี้ลูแปงและถือแผ่นวงโคจร คงร้านอาหาร แสงโคมและจันทร์
4. **แท่นตัดสิน** อาร์คอนหันหน้าออก ยื่นฝ่ามือและถือสมุดเปิด HOME-67 นั่งหันขวา ข้อมือถูกมัดด้านหน้า ลานเปิดโล่งไม่มีหลังคาหรือศาลา มีสิงห์คู่ จอโฮโลแกรมและลาวา
5. ตรวจมือจาก WebP ที่ถอดรหัสแล้วขยายสองเท่า ฝ่ามืออาร์คอนที่ยื่นออกเห็น 5 นิ้ว บางนิ้วในท่ากอดอก จับขอบหนังสือและรับเสื้อถูกบัง ยืนยันได้เฉพาะส่วนที่เห็น ไม่พบข้อความที่อ่านได้ในภาพเกม ยามาปิดปากหรือยิ้มเล็กน้อยทั้งสามฉาก

## การตรวจไฟล์

- `git show` และ `cmp` เทียบสำเนา 4 ไฟล์กับฐาน
- `webpinfo` และ `dwebp` ตรวจและถอดรหัสภาพเกมทั้ง 4 ไฟล์ แต่ละไฟล์เป็น WebP เฟรมเดียว 1672×941 ไม่มี alpha
- ตรวจรายการไฟล์ด้วย `git diff --name-only` และตรวจ `git diff --check` ขอบเขตงานเป็นภาพนิ่ง ไม่ได้ทดสอบการเล่นในเกม

<details>
<summary>คำสั่ง ImageGen ของภาพที่เลือกและรอบที่ใช้เป็นต้นทาง</summary>

คำสั่งหลักของรอบวาดใหม่

> Use case: style-transfer. Produce a single finished full-bleed widescreen 16:9 game cutscene illustration. Image 1 is the edit target. Keep its original environment, light sources, color grading, narrative, blocking, exact cast, gaze directions, gestures and props. REDRAW people in super deformed Japanese JRPG proportions, full body from crown to soles in frame on the ground with a little margin, even if originally cropped. Large heads, compact torsos, short legs and small anatomically convincing hands and boots. Measure heads from skull top to chin excluding headgear, buns, horns. Keep adult faces distinctive and mature. Use image 2 as exact line art and shading style guide only: clean dark confident ink outlines, luminous crisp cel shading, intricate costume trim, detailed painted background with rich rim light. Other images are character design references only, translate pixels into polished anime, no pose or prop borrowing. No text, glyphs, numbers, captions, signatures, logos, UI or borders anywhere. No extra people. No extra limbs, missing or fused digits or duplicate props.

**01** · `cut-home67-pier-west.webp` · `cut-z4-arrive.webp` · `crew-nira-west.webp` · `home67-west-normal.webp` · `hero-yama.webp`

> Exactly three figures filling the foreground as in image 1, separated into left pair and right adult by a view to the distant sailboat. Snow falls at blue hour on the wet snowy wooden pier, amber lanterns, snowbound cliffs, posts with rope. LEFT Nira from ref 3, 2.8 heads tall, lavender skin, gold eyes, pointy ears, two small lavender horns, purple hair bun, burgundy and gold Western winter dress, dagger at hip, fur mantle. Stern, arms folded across her chest, looking RIGHT. CENTER LEFT Yama, 2.7 heads tall, shortest, gentle worried dark crimson red demon boy with small red horns and large brown eyes looking up RIGHT, holding his closed brown book against chest with both red hands. Keep exactly the horned bronze helmet and fur Western outfit in image 1 and 2, ref 5 for personality only. RIGHT HOME-67 like ref 4 facing LEFT down at them, slight smile, brown hair, thin round glasses, purple flat cap with blue strip, lavender gold-trimmed long coat, belt pouch. His body standing would be 3.1 heads tall. Lean back against the rope-wrapped piling, one boot braced against wood with knee bent, the other planted on dock, one hand holding his violet orbital diagram tablet and other index fingertip touching it.

> Precise local illustration edit to this 16:9 original. Fix the proportions of ONLY the purple-skinned woman on the far left: enlarge her whole head and face by 32 percent and shorten her torso and skirt. She must appear noticeably more chibi, just 2.7 heads tall excluding hair bun. Make the head wider than shoulders, top of purple hair below bun at y=165, chin much lower at y=440, feet unchanged at y=918. Keep her piercing golden eyes, stern expression, facing right, horns, folded arms, dagger, fur cloak, outfit and tiny boots. On the far right make the man's head with cap and glasses 12 percent larger, bringing chin lower. Retain the full scene exactly, three figures head to toe, their poses, clothing details, tablet, book, snow, wooden pier, ship, lighting and crisp line art. Do not change the red boy. No text.

**02** · `cut-home67-harbor-gift.webp` · `cut-z4-arrive.webp` · `home67-west-normal.webp` · `crew-nira-cyberhell.webp` · `hero-yama.webp`

> Exactly three people. Rain-streaked cyber harbor, purple and cyan arch bridges and distant towers, the moored boat, wet dock, amber lamp on iron post at far left and glimmering reflected lights, as in image 1. LEFT HOME-67 like ref 3, 3.15 heads tall. Brown hair, round thin glasses, violet cap with bright blue band, pale purple long gold-trimmed coat, leather satchel, looks down RIGHT tenderly, one hand holding a violet orbital tablet, the other supporting the LEFT edge of the folded grey-purple uniform with bright blue piping, dark strap and gold clasp. CENTER RIGHT young Yama, 2.75 heads tall, shortest, looks up LEFT at him with grateful small closed-mouth smile. Dark crimson skin, big brown eyes, red horns, pointed ears, the same elaborate horned helmet and fur-lined Western green winter outfit as image 1 and 2, ref 5 for face only. Yama is receiving that ONE folded garment with both little red hands from below. No book in this handover. FAR RIGHT Nira 2.8 heads tall, gently smiling watching LEFT, holds stack of plain tan files to chest with crossed lavender hands. As ref 4 give her lavender skin, pointed ears, two little pale lavender horns, purple bun, golden eyes, charcoal navy uniform blue piping gold trims round shoulder guards. Keep the exchange as focal point and enough separation for the three silhouettes.

> Precise local edit to image. Keep entire widescreen scene exactly as drawn, all three figures head to toe. Change ONLY the far RIGHT purple woman's proportions. Make her head 20 percent bigger (wider than her shoulders) and lower her chin and shoulders, shorten her torso and skirt, so she is chibi 2.75 heads tall excluding bun. Place top of her hair mass at y=165, chin at y=435, soles at y=900. Keep her same smile and gaze left, horns, bun, pointed ears, uniform and papers she is holding, arms crossed, natural fingers. Lock everything else: red boy and bespectacled man unchanged, same pose exchanging one folded uniform, same tablet, costumes, colors, rainy harbor, bridge and lights, crisp cel shaded line art. No text.

> Edit image 1, single widescreen image. Change ONLY the lavender woman on the right, to an intermediate proportion exactly halfway between image 1 and image 2. Make her a little taller than the red child. Keep her big round chibi head almost the same size as image 1, raise her head and shoulders by 65 px by lengthening her skirt, so her chin is level with the red child's nose and her eyes are level with his eyebrows. Keep her holding the papers, same smile facing left, pointed ears, two pale horns and hair bun and same uniform. Preserve EVERYTHING else from image 1 precisely, all three figures head to toe, same poses, tablet and clothing gift exchange, colors and crisp line art, rain, lights, bridge, harbor. No text.

**03** · `cut-lupin-catch.webp` · `cut-reveal-name.webp` · `char-lupin.webp`

> Exactly FOUR figures. Moonlit wet stone street with purple neon castle at left, warm lanterns and steaming cauldron in food stall at right, as in image 1. Keep the group large and prominent. Far left foreground small polite serious child YAMA as on image 2, 2.7 heads tall, dark crimson red skin, two red horns, dark cap with cyan jewel, black violet cyber uniform, looks up RIGHT, little closed mouth, hugging his closed violet book tightly to chest with both hands. Slightly behind him left NIRA as on image 2, 2.65 heads tall, with head wider than shoulders and very short skirted body, lavender skin, two small lavender horns, purple hair bun, golden eyes, pointed ears, dark gold-trimmed uniform with shoulder guards. Facing RIGHT at Lupin, arms holding stack of blank tan files. CENTER adult LUPIN like ref 3, 3.15 heads tall, windswept dark hair and lavender streak, violet eyes, smirks looking LEFT, dark belted trench coat, pouch and boots. His raised hand on screen left holds up the same one purple faceted angular shell-like crystal with gold hinge as in image 1, beside face, his other arm hangs naturally. RIGHT HOME-67 as on image 2, 3.1 heads tall, brown hair, thin round eyeglasses, purple cap with bright blue band and gold pin, lavender long coat gold details and satchel, points LEFT at Lupin with one extended index finger, holding translucent purple tablet with orbital diagram with the other hand. No other people.

> Precise local illustration edit. Change ONLY the head of the purple woman second from left holding papers. Enlarge her head just 17 percent to make her more chibi. She should have a slightly larger face than that of the man in the center. Keep her shoulders and collar at the same height. Enlarge the head up and towards the left into the empty sky, the top of her bun should be level with the highest point of the central man's hair. Still looking right. Keep her horns, ears, bun, amber eyes, pose, hands, files, uniform, boots and body unchanged. Keep other three figures EXACTLY as they are, including their heads, hands, poses and props. Same full body scene, four characters, same background, colors, illumination, sharp ink lines and detail. No text.

**04** · `cut-z4-archon-home67-reveal.webp` · `cut-reveal-name.webp` · `archon-cyberhell-normal.webp` · `home67-west-normal.webp`

> Exactly TWO people. Preserve the symmetrical red carpeted steps, paired stone lion statues, violet lamps, two red and gold banners, curved purple holographic displays with cyan diamond diagrams, server towers, overhead cables and lava falls with orange and magenta lighting. The judgement dais is an OPEN AIR PLAZA under dark sky with absolutely NO roof, ceiling, canopy, pavilion or shelter. On the upper platform left of center ARCHON stands tall facing directly FORWARD, both boots showing. Give him a MUCH larger head, large stern square mature charcoal grey face with icy blue eyes and heavy black brows, short dark hair, as ref 3. True SD proportions: skull to sole 3.1 head heights with the ornate fan-shaped purple gold eye crown extra above that, clear headroom. Regal flared layered purple gold robes. He extends his own right hand open palm up towards viewer on screen left (four fingers plus thumb), holds an open brown ledger in his own left hand screen right. No abacus or other props. On lower steps to RIGHT sits HOME-67 as ref 4 with large head, round thin glasses, brown hair, violet flat cap with bright blue band, purple and gold coat, leather pouch, boots on a lower stair. SD adult about 3.15 heads standing equivalent, 2.7 heads seated. Facing RIGHT with a tense serious glare to screen right away from Archon, his wrists tied together IN FRONT on his lap with tan rope, two small relaxed fists side by side. No tablet. Preserve original roles and posture.

> Precise local edit, fix only the grey hand extended palm up on the viewer's LEFT of the crowned judge. The dark grey hand must have FIVE distinct digits visibly separated: four slim fingers gently fanning out toward the left plus one opposing thumb raised separately, in an elegant summoning gesture palm up. Natural wrist and proportions, small hand, matching line art. Preserve exact composition, full body proportions of both characters, face, clothes, open book, bound wrists of seated man looking right, the two lions and entire open-air platform, holograms, banners, lighting and colors. No other changes, no text. Same 16:9 image.

> Correct an anatomy error only. The outstretched charcoal grey palm on the left side of the crowned man has an EXTRA finger. Remove the extra digit. Redraw that ONE hand as a natural graceful upturned open palm with fingers held neatly together extending toward the left, a simple clean anime outline showing one group of four aligned fingers and one separate raised thumb. Five digits in total. Keep hand small and charcoal grey. Do not change anything else in this illustration. Preserve entire wide composition, poses, sizes, faces, open book, rope, feet, lighting, details, banners, outdoor setting, steps, colors and crisp outlines. No text.

</details>
