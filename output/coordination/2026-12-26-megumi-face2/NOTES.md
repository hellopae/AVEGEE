# MEG-FACE2 · เมกุมิในภาพเหตุการณ์ 4 ฉาก

26 ธันวาคม 2569 · [เปิดภาพเทียบ](sheet.jpg)

ใช้ภาพเหตุการณ์จาก `ad0ad51d` ทั้งสี่ไฟล์ อ่านด้วย `git show` เพราะสาขานี้ยังไม่มีไฟล์ดังกล่าว ใช้ `img/talk/boon-asia-normal.webp` เป็นแบบเมกุมิเพียงรูปเดียว ตรวจรูปเทียบหมายเลข 1 และดู `bb367098` เพื่อระบุจุดที่ต้องเลี่ยง ได้แก่ กรามเหลี่ยม คิ้วหนา และเส้นกล้ามที่ทำให้ดูโตเกินวัย

## ตรวจภาพ

| ลำดับ | ไฟล์ | สิ่งที่เห็นในภาพส่งมอบ | ขอบล่างคางโดยประมาณ (y) |
|---|---|---|---:|
| 01 | `img/z2-events/cut-guanyin-smile-asia.webp` | เงยหน้าประนมมือ ตาปรือ มีน้ำตาคลอและไหลลงแก้ม ยิ้มเล็กน้อย | 699 |
| 02 | `img/z2-events/cut-megumi-bow-asia.webp` | ก้มกราบ หลับตา คิ้วตก มือสองข้างวางพื้น แขนด้านไกลถูกศีรษะบังบางส่วน | 674 |
| 03 | `img/z4-events/cut-buffer-three-cyberhell.webp` | เด็กในจอขวายิ้ม ตาเปิดครึ่งดวง เห็นม่านตาและเงาใต้ตา มือประนม กรอบจอตัดช่วงแขนตามฉาก | 385 |
| 04 | `img/z1-events/cut-boon-incense-th.webp` | เด็กกลางในกลุ่มความทรงจำ นั่งประนมมือ ศีรษะสูงกว่าเพื่อน แก้มฟ้าอ่อน สีจางเข้ากับหมอกเดิม | 183 |

ตรวจด้วยตาจากภาพขยายและภาพเต็ม เห็นเขา 2 ข้าง มือ 2 ข้าง ท่าแขนสอดคล้องกับแขน 2 ข้างทุกภาพ ขอบคางอยู่เหนือแนว 75% ของความสูงภาพที่ y = 705.75 โดยนับจากด้านบน ฉาก 01 อยู่ใกล้เส้นที่สุด

แถบสีเทียบกับรูปคุยโดยปรับขนาดให้ใบหน้าใกล้กัน แถบขาวดำใช้ภาพ 03 ที่สเกลเดียวกันทั้งสามคน เมกุมิมีแก้มกว้างโค้ง คิ้วตก เปลือกตากดต่ำและเงาใต้ตา บุญยิ้มตาหยี บัฟเฟอร์มีแผ่นโลหะข้างศีรษะ

ขนาดตัวเป็นการประเมินจากส่วนที่มองเห็น ในฉาก 03 ความกว้างหัวไม่รวมหูของเมกุมิประมาณ 305 พิกเซล เทียบกับบุญประมาณ 265 พิกเซล ในฉาก 04 วัดจากยอดหัวถึงช่วงขาที่จางเข้าหมอกได้ราว 295 พิกเซล เทียบกับเพื่อนเฉลี่ยราว 255 พิกเซล ท่านั่ง ท่ากราบ และการตัดเฟรมทำให้วัดสัดส่วนยืนเต็มตัว 2.5–3 หัวโดยตรงไม่ได้

## ตรวจไฟล์และมาสก์

แก้ด้วย ImageGen ในตัว 1 ครั้งต่อภาพ รวม 4 ครั้ง ตัดเฉพาะบริเวณที่ต้องแก้จากฉากต้นฉบับเป็นภาพป้อน จากนั้นวางกลับบนฉากเดิมด้วยมาสก์ขอบนุ่มครอบเงาร่างเก่าและใหม่ ตรวจแนวขอบกับภาพซ้อนมาสก์ โดยกันเจ้าแม่ ดอกบัว กรอบจอ และเพื่อนอีกสองคนออกจากพื้นที่แก้

เปิดภาพต้นทางจาก Git แล้วเปรียบเทียบ RGB ทุกช่องกับภาพรวมก่อนบีบอัด นับพิกเซลที่ต่างแม้เพียงช่องเดียวเมื่อค่ามาสก์เท่ากับ 0 ผลรวมต่าง 0 จาก 5,732,289 พิกเซลนอกมาสก์ ตัวเลขนี้วัดก่อนเข้ารหัส WebP แบบสูญเสียข้อมูล การถอด WebP กลับมาอาจได้ค่าสีต่างจากภาพฐานนอกมาสก์ด้วย

| ภาพ | ขอบเขตมาสก์ [ซ้าย, บน, ขวา, ล่าง) | พิกเซลขอบนุ่ม 1–254 | เปลี่ยน / นอกมาสก์ | ขนาด WebP (ไบต์) |
|---|---|---:|---:|---:|
| 01 | 931, 252, 1550, 941 | 31,943 | 0 / 1,268,074 | 413,648 |
| 02 | 947, 452, 1432, 718 | 13,820 | 0 / 1,476,312 | 534,986 |
| 03 | 1172, 86, 1539, 481 | 7,387 | 0 / 1,463,564 | 574,936 |
| 04 | 1150, 11, 1347, 325 | 11,643 | 0 / 1,524,339 | 543,182 |

เปิดอ่านไฟล์ที่เขียนกลับด้วย Pillow ทุกภาพเป็น WebP เฟรมเดียว 1672 × 941 พิกเซล คุณภาพ 99 และขนาดไม่เกิน 600,000 ไบต์ สร้าง `sheet.jpg` จากไฟล์ WebP ชุดนี้ ตรวจเฉพาะไฟล์ภาพ ยังไม่ได้ทดสอบการแสดงผลในเกม

## คำสั่ง ImageGen

แต่ละครั้งใช้ข้อความร่วมตามด้วยข้อความของฉากนั้น ภาพป้อนลำดับ 1 เป็นส่วนที่ตัดจากฉาก ลำดับ 2 เป็นรูปคุย

Use case: identity-preserve. Edit image 1 in place, a crop from an illustrated chibi game story. Image 2 is the ONLY canonical reference for the blue child's face, body build, age and proportions. Return the full rectangular image 1 with identical framing. Carefully redraw only the blue child Megumi as that exact child from image 2, in image 1's pose. Study the model closely. Match his large round cranium with exactly two little smooth rounded blue horns, pointed ears, broad soft full cheeks curving into a ROUND baby chin, tiny round button nose, pale ice blue oval cheek spots, slender sad eyebrows raised toward the middle, characteristic indigo shadow around sleepy eyes. Keep a very young sweet chubby child silhouette, SD 2.5 heads tall, with soft plump shoulders, pudgy short hands and thicker pillowy arms drawn as simple smooth curves with uninterrupted gentle cel shading. NO muscles, no anatomy lines, no square jaw, no heavy brow, no adult features. Two arms and two hands. His original gray taupe shawl stays over one shoulder. Keep image 1's exact line weight, lighting, art style, colors and scenery. Do not transfer any objects from image 2. No text.

### 01 · กรอบภาพป้อน [816, 85, 1672, 941)

He tilts his face UP towards the upper left with a small tender grateful smile through tears. Change the eyes to the reference's signature HALF-LIDDED narrow sleepy eyes under low, almost straight heavy upper eyelids, warm amber irises partly visible looking up left, blue shadows under eyes, clear glistening tears pooling on the lower lids and one tear falling down his cheek. Very important: keep those lids drooping half over the pupils even while looking upward. Keep both palms joined in prayer just below chin, two soft chubby forearms slightly fuller than original. Keep head just as large. Leave the lotus on the ground and all petals and background untouched. Square output.

### 02 · กรอบภาพป้อน [872, 310, 1512, 790) ขยาย 2 เท่า

Deeply prostrated in respect, as in image 1. Both eyes CLOSED with soft blue shadows under the eyelids, eyebrows thin, droop sadly, serene. Keep the same two small hands lying palm down, side by side flat on the floor with his forehead bowed very low between them, both small horns visible. Give his cheeks and his arms noticeably more soft baby fat, slightly larger head and rounder back in the robe, about 15% more plump overall, still small child. Keep floor contact at exactly same height. Leave the flower, floor, and steps untouched. Landscape 4:3.

### 03 · กรอบภาพป้อน [1100, 0, 1612, 512) ขยาย 2 เท่า

Inside the cyan hologram. Replace the closed laughing eyes with the reference's signature HALF-OPEN sleepy eyes with low almost horizontal lids, visible warm amber irises looking left, soft blue under-eye shading and thin sad brows, tiny gentle smile exactly like image 2. Both hands joined in prayer as in image 1, arms a little plumper and shoulders broader. Keep his big round head, make the cheeks a little fuller. Preserve the exact cyan frame in front of his arms and keep him entirely within this frame. Do not move or resize the screen or crop. Square output.

### 04 · กรอบภาพป้อน [965, 0, 1535, 380) ขยาย 2 เท่า

Edit ONLY THE MIDDLE BLUE CHILD in this softly faded vision of three friends in the clouds. Keep the green boy on the left and the cyborg on the right absolutely untouched. Same age. Make the center boy about 15% taller and a little wider than the two friends by lifting the top of his head and widening the rounded cheeks, soft shoulders and arms. Keep him seated cross legged in the exact same spot, palms together in prayer, with a gentle smile and the signature HALF-OPEN sleepy eyes with visible warm amber irises, low straight eyelids, blue shadows and delicate worried brows from image 2. No orange cheek spots on the blue child. Preserve space between the three, no overlap. Keep the dreamy pink cloud veil, muted pastel colors, faint outlines, and transparency of image 1 across all three figures. Preserve floating petals. Landscape 3:2.
