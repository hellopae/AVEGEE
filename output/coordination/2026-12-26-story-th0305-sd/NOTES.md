# STH345 · ภาพเนื้อเรื่องไทย 03–05 · 26 ธ.ค. 2569

[ภาพเทียบก่อนและหลัง](before-after.jpg) เรียงแถว 03, 04, 05 ซ้ายเป็นต้นฉบับที่ใช้แก้ ขวาเป็น WebP ที่ส่งมอบ
[ภาพเรียง 01–05](set-of-five.jpg) ใช้ 01 และ 02 จากชุดอ้างอิง `20261226T054904Z-427da539` แล้วต่อด้วย 03–05 จากไฟล์ที่แก้ในงานนี้ ภาพ 01 และ 02 ในสาขานี้ยังเป็นไฟล์เดิม

## ไฟล์และวิธีแก้

| ไฟล์ | ขนาดเป็นไบต์ | ImageGen แบบแก้ภาพเดิม | สิ่งที่ตรวจจากภาพ |
|---|---:|---:|---|
| `img/story-th-04.webp` | 495,694 | 1 ครั้ง | ยามาก้มหน้าพุ่งชนกลางอก ประกายชิดหน้าผาก คิ้วกด ตาจ้อง ฟันขบ ไม่มีมือยื่นชนเกราะ ยมทัตยังชูดาบตรงและผงะ |
| `img/story-th-03.webp` | 472,876 | 3 ครั้ง | ยมทัตผิวม่วงด้านหลังขวาตกใจและตั้งรับ สวมรองเท้าเกราะ ถือดาบตรงด้ามทองปลายจรดพื้น |
| `img/story-th-05.webp` | 480,938 | 3 ครั้ง | ยามายืนประคองไฟดวงเล็ก ยมทัตผิวม่วงคุกเข่าข้างเดียว ก้มหน้ารับผลอย่างอ่อนแรง เท้าหน้าสวมรองเท้าเกราะ มีดาบตรงด้ามทอง 1 เล่มและหนังสือ 1 เล่มบนพื้น |

- เก็บต้นฉบับจาก HEAD `49aa39f1` ใน [before/](before/) ทั้งสามภาพ เริ่มงานที่ 04 โดยใช้ `git show f8c33a8f:img/story-th-04.webp` เขียนเฉพาะไฟล์ในพื้นที่ทำงาน ต้นฉบับนี้ตรงกับภาพ 04 อ้างอิงชุด `20261226T063309Z-a8346c7a` ทุกไบต์ เก็บแยกเป็น [story-th-04-f8c33a8f.webp](before/story-th-04-f8c33a8f.webp) ส่วน [ภาพ 04 จาก HEAD](before/story-th-04.webp) ใช้ดูท่าและสีหน้า
- ภาพ 04 ใช้มาสก์ขอบนุ่มรอบยามาและจุดชนเพื่อคงภาพฐานด้านนอกไว้ ภาพ 03 ตัดพื้นที่ 576×576 ที่ (1096, 100) มาแก้ ใช้ผลรอบ 3 แล้วรวมกลับด้วยมาสก์ตามรูปยมทัตทั้งเก่าและใหม่ รวมดาบ ผ้าคลุมและเงา ขอบไล่น้ำหนักด้านละ 5 px มาสก์อยู่ในกรอบ x=1131–1591, y=161–604 ไม่แตะยามาและเกลียวไฟ
- ภาพ 05 ใช้รอบ 2 ปรับสัดส่วนจากรอบแรก แล้วรวมเฉพาะนิ้วเท้าจากรอบ 3 ด้วยมาสก์ ตรวจดูนิ้วเท้าข้างละห้า มุมกล้องและองค์ประกอบเดิมยังอยู่ รายละเอียดพื้นและฉากมีการวาดใหม่บางส่วน

## วัดจาก WebP ที่ส่งมอบ

พิกัดเริ่มที่มุมซ้ายบน หน่วย px วัดจากภาพ 1672×941 ประมาณตำแหน่งกระหม่อมจากแนวผมและรูปกะโหลกใต้เครื่องประดับ ไม่รวมมงกุฎ เขา หรือยอดผม ค่าจึงเป็นค่าประมาณ โดยเฉพาะเมื่อศีรษะเอียง

| ภาพและตัวละคร | กระหม่อม → คาง (y) | หัว | ทั้งตัวหรือระยะที่เทียบ | สัดส่วน |
|---|---|---:|---|---|
| 03 ยมทัต | 216 → 335 | 119 | ถึงพื้นรองเท้า y=585 รวม 369 | 3.10 หัว |
| 03 ยามาเดิม | 166 → 393 | 227 | ถึงฝ่าเท้า y=778 รวม 612 | 2.70 หัว |
| 04 ยามาพุ่งแนวนอน | 342 → 495 | 153 | ปลายเท้า x=648 ถึงหน้าผาก x=1150 กว้าง 502 | ระยะในภาพ 3.28 หัว ไม่ใช่ความสูงยืน |
| 04 ยมทัตเอนหลัง | 191 → 378 | 187 | ถึงพื้นรองเท้า y=733 รวม 542 | แนวดิ่ง 2.90 หัว |
| 05 ยามา | 327 → 456 | 129 | ถึงฝ่าเท้า y=666 รวม 339 | 2.63 หัว |
| 05 ยมทัตคุกเข่า | 225 → 435 | 210 | ไหล่รวมเกราะ x=921–1200 กว้าง 279 ลำตัวจากคางถึงเข็มขัด y=435–526 ยาว 91 | ไหล่ 1.33 หัว ลำตัว 0.43 หัว |

## ตรวจไฟล์และภาพ

- ใช้ `webpinfo` ตรวจโครงสร้างและ `dwebp` ถอดรหัสทั้งสามไฟล์ ได้ WebP ภาพนิ่ง 1672×941 ภาพละ 1 เฟรม ต่ำกว่า 500,000 ไบต์ทุกไฟล์
- เปรียบเทียบข้อมูล YUV 4:2:0 นอกมาสก์กับภาพฐานก่อนเข้ารหัส ไม่พบค่าต่างในช่อง Y, U หรือ V ของภาพ 03 และ 04 หลังบีบอัด WebP แบบสูญเสียข้อมูล ค่าความสว่าง Y นอกมาสก์ต่างสัมบูรณ์เฉลี่ย 0.70/255 ในภาพ 03 (1,459,442 จุด) และ 0.38/255 ในภาพ 04 (1,424,780 จุด) สูงสุด 7/255 ทั้งคู่ จึงไม่ได้ตรงทุกพิกเซลหลังบีบอัด
- ตรวจภาพขนาดจริงและขยายดูมือ เท้า และจุดปะทะ ไม่พบแขนขาซ้ำหรือผิดรูปในส่วนที่เห็น ภาพ 04 แขนใกล้กล้องลู่หลังและกำมือ แขนไกลถูกลำตัวบังเหมือนภาพท่าต้นแบบ จึงตรวจมือข้างนั้นโดยตรงไม่ได้ ภาพ 05 ขาล่างด้านคุกเข่าถูกชุดเกราะและผ้าคลุมบัง
- ไม่พบเลือด ข้อความที่อ่านได้ เขี้ยว หรือขนตายาวของยามา ลานเปิดโล่งไม่มีหลังคาคลุม คางที่ต่ำที่สุดอยู่ราว y=495 เหนือแนว 25% ล่างที่ y=706 ทุกหน้า
- ตรวจเฉพาะไฟล์ภาพและภาพเทียบ ยังไม่ได้ทดสอบการแสดงผลในเกม

<details>
<summary>คำสั่งที่ใช้กับ ImageGen ในตัว เฉพาะรอบที่นำมาประกอบภาพส่งมอบ</summary>

**04 รอบ 1**

```text
Use case: precise-object-edit. Edit the FIRST wide 16:9 Thai SD game illustration, keeping its exact framing. Change ONLY the flying little red boy's arms, expression and point of impact. SECOND image is reference ONLY for the boy's ramming pose and expression, never import the second warrior or sword.
The boy body-slams headfirst into the center of the purple warrior's gold breastplate. ERASE the entire forward arm, sleeve and fist under the chin. Both arms swept tightly BACK toward his feet on the LEFT, both hands closed; near fist trails at his hip exactly where it is, far arm naturally occluded behind his body. Absolutely no hand, fist, or sleeve between his face and the armor, no punch. Bring his leading forehead right up against the breastplate, concentrate a bright white-gold starburst of sparks exactly at the forehead-to-armor contact. Keep his face clearly visible with serious brave effort as in image two: brows firmly knit and slanted down, wide bright focused eyes aiming at his target, small tense mouth with clenched flat white teeth. Still cute, no fangs, no snarl or long lashes.
Preserve image one's large SD heads and short bodies, two bare feet trailing, costumes and crowns, purple warrior's pose, expression, straight gold-hilt sword, armored boots, red cape, open hand with five digits. Lock all scenery, flames, sun, throne, lighting, rubble, stairs, colors and clean bold contour style unchanged. No roof overhead, no text or blood. Single image.
```

**03 รอบ 1**

```text
Use case: precise-object-edit. Edit the FIRST square crop only, return the same square frame, keep the exact environment, camera distance, feet baseline and lighting. Replace the one standing warrior with his super-deformed version from image TWO. Match the SECOND design very closely: substantial large rounded head, purple plum skin on face ears and fingers, compact armored body, short legs, black armored boots with gold bands, curled gold wing circlet and single red hexagonal gem, black swept hair, gold and red black armor and crimson cape. Aim for 3.1 heads tall from top of scalp to soles excluding gold finial, like image two. On a 576px canvas his scalp should start near y=93, chin near y=218, both boots y=482. Keep him the same size overall as image one.
Important: retain image ONE's startled wary reaction with wide amber eyes looking toward screen left, mouth slightly open in surprise, one tiny sweat bead, braced legs, his empty hand on viewer's left reaching slightly out, open five fingers, his other hand at his side holds a single straight dark steel blade with gold hilt angled DOWN to the ground on the right as in both pictures. Keep torch, distant cliffs, sky, floor, walls and shadows fixed. Rich clean linework, vivid warm rim light, polished SD game cutscene style like image two. No lettering, no book, no blood, no roof, no extra limbs.
```

**03 รอบ 3 จากรอบ 1**

```text
Edit this square game cutscene crop. Only slightly shrink this warrior's head including ears, hair and crown, to 86 percent of original head size, keeping chin just above his chest. Leave everything below the chin unchanged. His scalp-to-soles height should be 3.2 times his scalp-to-chin height, not counting the gold crown spire. Keep his exact same surprised face and open hand with five fingers. Preserve purple skin and clean SD proportions, boots, sword, arm positions, straight blade angled down, black armor and red cape, foot positions and lighting. Keep the entire composition including camera distance and exact background fixed. No new elements, no text, no blood.
```

**05 รอบ 1**

```text
Use case: precise-object-edit. Edit image ONE, same 16:9 game cutscene. Replace only the two characters with the cute super-deformed versions of themselves. Image TWO is the character design and rendering reference, images THREE and FOUR reference faces only. Keep image ONE's overhead camera, same open-air terrace framing, exact empty throne, torch pair, tiles, sunset, mountains, stairs, palette and shadows.
On the left, enlarge the standing red boy, especially his head: distinctly chibi little child, 2.65 heads tall measured scalp to bare feet excluding crown. Extra large rounded head like image two, huge warm brown eyes, short chubby limbs, a small kind concerned face with simple brows, no long lashes. Black hair, two small red horns, gold crown, black red and gold robes, bare red feet. Both feet near original positions. He looks toward the kneeling warrior. One hand loosely curled at his chest, the other palm up with one tiny delicate flame floating over it.
On the right keep the elder warrior kneeling on ONE knee, one black and gold armored boot forward on floor, one hand resting on raised knee, other hand supporting him on ground. He looks exhausted but accepting, lowered head, tired eyes and very faint gentle smile. Strongly SD, match image TWO warrior exactly: huge round head, wide pointed ears, rich berry-purple skin on face and both hands, compact body, winged gold circlet with red hexagonal jewel, short black hair, black armor edged in gold and crimson, red cape, closed armored boots covering toes. No gray skin. Keep exactly ONE straight gold-hilt sword AND ONE closed red gold-bound book on floor at right, just like image ONE. Empty air between the two characters. Bold clean outlines, warm highlights. Correct anatomy, five fingers, no blood, fangs, text, roofs overhead or extra objects. Return only the edited first scene.
```

**05 รอบ 2**

```text
Precise object edit, one wide 16:9 game illustration. Make just one proportion correction to the red boy on the LEFT. His head is too big. Scale ONLY his whole head including hair, face, ears, horns and crown to 65% of current width and height. Anchor the chin just above the collar. The head including ears should now be narrower than the hem of his robe. Keep his exact same face, kind look, dark eyebrows, brown eyes, robe and physique. Keep his two little bare red feet each with five toes, one small closed hand and one hand with five fingers supporting a tiny flame. The resulting child should be a 2.7 heads tall SD boy, small relative to the kneeling warrior. Keep the entire remaining image completely unchanged, including the kneeling purple warrior and his big head, expression, armored boots, hands and crown, the single straight sword and the book on floor, lighting, stairs, perspective, open sky, throne and torches. No text, blood, new objects or long eyelashes. Lock original crop and full composition.
```

**05 รอบ 3 เฉพาะเท้า**

```text
Precise-object-edit. Correct the small anatomy error in this exact 2:1 cartoon crop. Each of the two red bare feet has four toes right now. Give EACH foot FIVE visible cute round toes: add the missing pinky toe on outer edge of each foot, and draw FOUR separate short dark curved dividing lines per foot. Big toes towards the middle, little toes outside. Keep the simple rounded red SD design with no nails. Keep exact positions, silhouette size, proportions, black outlines, shadows, robe, pants, red skin and orange lighting. Same floor and same camera, absolutely no zoom or reframing. No text. Only edit the toes.
```

</details>
