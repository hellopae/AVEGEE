# STH4-SD · ยามาพุ่งชนพี่ใหญ่

26 ธ.ค. 2569 · แก้เฉพาะภาพ `img/story-th-04.webp` ด้วย ImageGen ในตัว ใช้ 2 ครั้งจากเพดาน 4 ครั้ง เลือกภาพครั้งที่ 2

- [ภาพเดิม](before/story-th-04.webp) ตรงกับไฟล์ใน HEAD ก่อนแก้ทุกไบต์
- [ภาพเปรียบเทียบ](before-after.jpg) ด้านบนเป็นภาพเดิม ด้านล่างเป็นภาพใหม่ ขนาดภาพละ 1672 × 941 px
- [ภาพใหม่](../../../img/story-th-04.webp) ขนาด 1672 × 941 px, 499,130 ไบต์ เข้ารหัสด้วย `cwebp -sharp_yuv -m 6 -q 90` จาก PNG ขนาดเดียวกัน

## 1. สัดส่วนจากไฟล์ WebP ใหม่

พิกัด (x,y) เริ่มที่มุมซ้ายบน หน่วยเป็นพิกเซล เลือกจุดจากภาพขยายแล้วคำนวณที่ขนาดจริง หัววัดเส้นตรงจากคางถึงกระหม่อม ประมาณตำแหน่งกระหม่อมตามรูปศีรษะที่มงกุฎบัง ไม่รวมเขาและเครื่องประดับ ทั้งตัวใช้ผลรวมระยะเส้นตรงระหว่างจุดตามท่าทางจากกระหม่อมถึงเท้า ไม่รวมมือ ดาบ หรือผ้าคลุม ค่าจึงเป็นการประมาณจากภาพสองมิติ

| ตัวละคร | คาง → กระหม่อม | หัว (px) | ทั้งตัว (px) | ทั้งตัว ÷ หัว | ช่วงที่กำหนด |
| --- | --- | ---: | ---: | ---: | ---: |
| ยมทัต | (1267,377) → (1356,191) | 206.2 | 696.5 | 3.38 | 3.0–3.5 |
| ยามา | (1076,480) → (1008,309) | 184.0 | 538.0 | 2.92 | 2.5–3.0 |

- ยมทัตผงะถอย วัดผ่านแนวคางชิดคอ สะโพก เข่า และพื้นรองเท้าฝั่งซ้ายของภาพ จาก (1356,191) → (1267,377) → (1104,570) → (997,615) → (943,724)
- ยามาพุ่งในแนวนอน วัดผ่านฐานศีรษะใกล้ใบหู เอว และปลายเท้าข้างที่เหยียดไปซ้ายสุด จาก (1008,309) → (1000,452) → (945,515) → (634,525)

## 2. ตรวจรายละเอียดด้วยตาที่ภาพขยาย 2 เท่า

- ยามามี 2 แขน 2 ขา มือหนึ่งกำหมัดชนกลางแผ่นเกราะ อีกมือกำเหวี่ยงไปด้านหลัง เห็นเท้าเปล่าแยกกันสองข้าง ปากปิด ตาตั้งใจ ไม่มีเขี้ยวหรือขนตายาว
- ยมทัตมี 2 แขน 2 ขา มือหนึ่งกำด้ามดาบชูขึ้น อีกมือกางเห็นนิ้วทั้งห้า สวมรองเท้าเกราะทั้งคู่ มีดาบ 1 เล่ม ไม่มีฝัก ไม่พบนิ้วเกิน นิ้วบางส่วนของมือที่กำถูกบังตามท่า
- คงผ้าคลุมแดง เกราะดำแดงทอง ทางไฟยาวจากซ้าย เศษหินกระเด็น ลานเปิด บัลลังก์ คบเพลิงสองข้าง ภูเขาลาวา แสงยามเย็น และบันไดหน้า ไม่พบเลือดหรือตัวอักษรที่อ่านได้

## 3. ตำแหน่งใบหน้า

ขอบเขต 25% ล่างเริ่มที่ y = 705.75 px จุดต่ำสุดของใบหน้ายมทัตประมาณ y = 380 และยามาประมาณ y = 482 ทั้งสองอยู่เหนือเส้นนี้

## 4. การสร้างและตรวจไฟล์

ครั้งแรกใช้ภาพเดิมเป็นภาพตั้งต้น เทียบภาพ 01 และ 02 จาก worktree `20261226T054904Z-427da539` แบบอ่านอย่างเดียว และใบหน้า `img/talk/yama-th-normal.webp` กับ `img/talk/yomathat-th-normal.webp` ตามลำดับ ครั้งที่สองใช้ผลครั้งแรกเป็นต้นแบบเพื่อให้เห็นแขนยามาทั้งสองข้างและปรับขนาดศีรษะยมทัต

ตรวจด้วย `webpinfo -summary` พบภาพนิ่งหนึ่งเฟรม ไม่มีข้อผิดพลาด ตรวจไฟล์ก่อนแก้ด้วย `cmp` และเปิดดูภาพเปรียบเทียบแล้ว

<details>
<summary>ข้อความที่ใช้กับ ImageGen ทั้งสองครั้ง</summary>

### ครั้งที่ 1

```text
Use case: illustration-story, redraw a Thai fantasy game cutscene, single full-bleed 16:9 landscape 1672 x 941.
Image 1 is the edit target and reference for the event, composition, setting and fire. Images 2 and 3 are the exact new series model sheets: draw BOTH characters in those chibi SD proportions and beautiful crisp polished cel-painted style of images 2 and 3, especially the standing purple warrior of image 3. Images 4 and 5 are facial identity and costume details only. No books.
Keep image 1's camera and backdrop. Empty ornate Thai golden throne centered at rear, two blazing braziers flanking throne on an open roofless stone court high above lava waterfalls, temple peaks, purple and orange evening sky with sunset at left. Gold edged stone steps at bottom. Preserve the exhilarating long sweeping brilliant yellow-white and orange flame trail from the left edge behind little Yama up to the bright compact spark burst where he rams directly into the CENTER of his big brother's breastplate on the right. Cracked tiles, chunks of stone spraying up at the brother's boots. No blood.
MOST IMPORTANT: redraw the purple brother's ENTIRE silhouette as super deformed, much bigger head, compact torso, chunky SHORT limbs, like image 3. Yomathat recoils leaning back to our right, legs braced apart, BOTH short booted legs clear. From rounded skull top (exclude the golden crown tip) to boot soles he is just 3.2 heads tall: head approx 185 pixels, neck to hips 185px, hips to ground 215px. Very large face, round cheeks, pointed ears, swept black hair, thick brows, amber eyes startled by the blow. Winged gold diadem with hexagonal ruby and short spire, black/red/gold armor with ornate pauldrons, black armored boots and large flowing scarlet cape flying right. His far hand holds ONE short gold-edged sword diagonally up-left overhead, whole blade within frame. Other purple hand flung open toward right, clearly drawn palm with exactly four fingers and one thumb. No scabbard needed.
Little red Yama flies horizontally left to right, full length from trailing bare feet to front of face about 425px, round head chin to skull top about 155px excluding crown, 2.75 heads long. Two separate little bare feet and short legs trailing behind, black robe red sash gold trim fluttering, small clenched fists swept back. His forehead/shoulder makes contact with chest, his face fully visible. Sweet little boy with two red horns, gold lotus crown, pointed ears, soft round cheeks, large warm amber eyes, gently focused heroic determination, tiny CLOSED mouth, no teeth, no snarl, no long eyelashes. 
Clean confident dark contour lines, glowing sunset rims, exquisite warm highlights and shadow shapes like images 2 and 3. Clear readable action silhouettes, 2 arms and 2 legs per character, correct hands. Exactly two characters, no lettering or text, no watermarks, no panels.
```

### ครั้งที่ 2

```text
Precise edit to this finished 16:9 game illustration. Keep the same image and framing with just these anatomy refinements.
1. Make BOTH of the little flying red child's arms visible. Preserve the existing near fist swept back to our left. Show his second, far arm in a foreshortened black sleeve extending out from UNDER his chin towards the right, with a gold cuff and a small closed RED fist hitting the golden center of the purple warrior's chest in the sparks, just to the lower right of the child's chin. The child's face must stay clear and close to the impact. Exactly TWO red fists, TWO short arms and TWO bare trailing feet. Preserve his size, his two horns, his round amber eyes, tiny closed mouth and cute determined expression.
2. Refine the purple warrior's SD chibi figure for a slightly taller big brother: scale his whole head with its crown down by about 10 percent, centered just above his collar, maintain tilted head, same startled face and pointed ears. Keep his current wide stance, short chunky legs in armored boots and red cape, and preserve his two arms, one sword held up in a secure purple fist, one beautifully drawn open purple hand with four fingers plus a thumb.
Preserve the exact same beautiful crisp lines, detailed polished cel shading, costume designs, long flame jet, flying rocks, sunset, mountains, torches, throne and stairs. No text, symbols or extra objects.
```

</details>
