# MEG-FACE · 26 ธ.ค. 2569

[ภาพก่อนและหลัง 4 คู่ พร้อมแถบขาวดำ](sheet.jpg) ใช้ต้นฉบับจาก `ad0ad51de41ae7cd9626dd70b5d3692254cef42a` ที่อ่านด้วย `git show` และไฟล์ WebP ที่ส่งจริง แถบล่างครอปภาพ 03 ในสัดส่วนและกำลังขยายเดียวกันทั้งสามคน

## ผลตรวจไฟล์

ทุกภาพเป็น WebP 1672 × 941 ใช้ ImageGen แบบแก้ภาพเดิม 1 ครั้งต่อภาพ รวม 4 ครั้ง แล้วซ้อนเฉพาะบริเวณเมกุมิด้วยมาสก์ขอบนุ่ม ครอบคลุมทั้งแนวตัวเดิมและแนวตัวใหม่

| ฉาก | ไฟล์ | ไบต์ | พิกเซลนอกมาสก์ที่เปลี่ยนก่อนบีบอัด | หลังบีบอัด ค่าเฉลี่ยความต่างต่อช่องสี |
|---|---|---:|---:|---:|
| 01 | [img/z2-events/cut-guanyin-smile-asia.webp](../../../img/z2-events/cut-guanyin-smile-asia.webp) | 425,652 | 0 / 1,229,283 (0%) | 0.580 |
| 02 | [img/z2-events/cut-megumi-bow-asia.webp](../../../img/z2-events/cut-megumi-bow-asia.webp) | 521,802 | 0 / 1,441,384 (0%) | 0.838 |
| 03 | [img/z4-events/cut-buffer-three-cyberhell.webp](../../../img/z4-events/cut-buffer-three-cyberhell.webp) | 571,612 | 0 / 1,447,469 (0%) | 0.963 |
| 04 | [img/z1-events/cut-boon-incense-th.webp](../../../img/z1-events/cut-boon-incense-th.webp) | 527,054 | 0 / 1,524,314 (0%) | 0.887 |

เทียบ RGB ของต้นฉบับกับ PNG หลังซ้อนก่อนบีบอัดทุกพิกเซลที่มาสก์มีค่า 0 นับว่าเปลี่ยนถ้ามีอย่างน้อยหนึ่งช่องสีต่างกัน ตรวจแยกอีกครั้งว่ามาสก์ไม่ทับเขตที่กันไว้ให้เจ้าแม่กวนอิม บุญ และบัฟเฟอร์ พบส่วนทับซ้อน 0 พิกเซลทั้งสี่ภาพ

บันทึก WebP แบบสูญเสียข้อมูลที่คุณภาพ 98 แล้วเปิดอ่านกลับเพื่อตรวจขนาดและวัดค่าความต่างสัมบูรณ์เฉลี่ยเฉพาะนอกมาสก์ในช่วง 0–255 ค่าร้อยละ 0 ข้างต้นใช้กับภาพก่อนบีบอัดเท่านั้น

## ตรวจด้วยตา

- **01** เมกุมิเงยหน้ามองเจ้าแม่ ประนมมือ ยิ้มทั้งน้ำตา คิ้วหนาตกและมีเงาใต้ตา
- **02** คงท่ากราบหลับตา เห็นกรามกว้าง แขนและหลังใหญ่ขึ้น มือทั้งสองวางคว่ำข้างดอกบัว
- **03** ในแถบขาวดำ บุญกับบัฟเฟอร์ยิ้มตาหยี เมกุมิเห็นม่านตาใต้เปลือกตาปรือ จมูกและกรามกว้าง ไหล่เต็มจอขวา
- **04** เด็กกลางในความทรงจำตัวใหญ่กว่าเพื่อนทั้งสอง ยังนั่งขัดสมาธิประนมมือในหมอกสีชมพู
- เห็นเขา 2 ข้าง แขน 2 ข้าง และมือ 2 มือทุกฉาก ไม่พบแนวนิ้วเกิน นิ้วบางส่วนซ้อนกันหรือถูกบังตามมุมมือแบบ SD จึงนับแยกทุกนิ้วจากภาพไม่ได้
- ขอบล่างของใบหน้าเมกุมิโดยประมาณจากด้านบนอยู่ที่ y = 620, 665, 310 และ 156 ตามลำดับ เหนือแนว 75% ของภาพที่ y ≈ 706 ทุกฉาก

## คำสั่ง ImageGen

ใช้ ImageGen ในตัว ภาพแรกเป็นส่วนที่ครอปจากต้นฉบับ ภาพที่สองเป็น `img/talk/boon-asia-normal.webp` เทียบรูปร่างเพิ่มกับ `img/Asia/crew-boon-asia.webp` และ `img/Asia/crew-boon-asia-cutscene.webp` ข้อความด้านล่างใช้ส่วนร่วมตามด้วยคำสั่งรายฉาก

<details>
<summary>คำสั่งร่วมและคำสั่งรายฉาก</summary>

Edit image 1 in place for an illustrated fantasy game cutscene. Image 2 is the canonical facial and body design of this blue monk Megumi, for identity ONLY. Keep the precise framing and composition of image 1. Match its very clean polished chibi cel shading, colored highlights, consistent dark outline thickness, palette, lighting and perspective. Redesign only the blue monk. Keep bald blue skin, exactly TWO short glossy blue horns, pointed ears, single draped warm grey taupe monk cloth over one shoulder. Give him a very distinctive stocky strongman chibi silhouette, broad square lower face with wide cheeks, a broad flat jawline with softly angled corners, wider rounded nose, thick navy brows sloping down toward the outside, tired kind eyes with shaded under-eye bags. No eyelashes or winged tips, no oval cheek marks or blush, no tiny chin, no facial hair. Extra broad shoulders, thick powerful round arms and large hands, exactly two arms and two anatomically correct hands. Keep the background and all other objects exactly as in image 1. No flowers in hands, no text, no borders.

**01** Square image. Preserve the exact emotional beat and direction: he tilts his head BACK to look UP toward the upper left at someone taller with grateful half-lidded amber eyes, thick low upper lids covering the tops of the irises, eyebrows drooping visibly, a sweet gentle smile, shimmering tears welling up in BOTH eyes and rolling down his cheek. Keep the eyes distinctly half-open, heavy and weary even while looking up. He is kneeling, palms pressed together in prayer just below his chin. Increase his shoulder width and muscle mass substantially. Raise the head a little so the large upper arms and big praying hands fit comfortably. Maintain the same crop at the lower robe and leave the lotus stem at bottom left untouched.

**02** Wide 16:9 image. Preserve exactly this full prostration pose on his knees facing left with head very low to the ground between both forearms, forehead nearly touching the floor, eyes reverently CLOSED with thick drooping eyebrows, visible shaded lids and under-eye shadows, broad strong jaw. Both broad hands rest separately PALMS DOWN on the floor side by side, fingers pointing left, four rounded fingers per hand in view with thumbs tucked naturally. Keep the lotus to the left untouched. Make his huge muscular shoulders, upper arms, thick biceps and forearms clearly visible. Increase his overall mass by about 25%, mostly upward and to the right. Keep the same floor contact line and the whole silhouette in frame.

**03** Square image. ONLY change the blue monk within this hologram. Keep the exact glowing cyan screen frame including its tilt and all scenery. Preserve the position and scale of his head but square the jaw. BOTH EYES must be OPEN halfway, gentle sleepy half-lidded with amber irises and dark shaded eye bags like image 2, looking left, smiling softly. Keep his palms together in prayer, enlarge his hands and give him massive muscular shoulders and arms filling the width of the hologram up to the left and right edges, within the screen. Preserve the luminous cyan rim across the bottom in front of him.

**04** Wide 8:5 image. Edit ONLY THE MIDDLE CHILD in the memory, do not change either green child. He is a young boy, still chibi like his two friends but noticeably taller and much broader through the shoulders and arms, distinctly the biggest of the trio. Keep space between the three. Raise his head almost to top margin, broaden his jaw, strong thick sloping sad eyebrows, eyes half-lidded looking gently down with just a little amber iris, soft kind smile. A child's smooth face. Keep both palms pressed together in prayer, sitting cross-legged. Preserve the original low contrast translucent washed-out pastel pink mist over all three figures, equal opacity, lighting, softness, thin pale mauve outlines, petals and faded lower edge exactly as in image 1.

</details>
