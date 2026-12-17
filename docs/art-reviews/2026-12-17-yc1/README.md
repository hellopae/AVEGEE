# YC1 · ยามาร่ายลูกไฟจากฝ่ามือ · 17 ธ.ค. 2569

[ภาพเทียบทั้งสี่ชุด](contact-sheet.jpg) · [ข้อมูลชีต](records.json) · [เวลาและพิกัดฝ่ามือสำหรับเกม](../../../img/yama-sword-v3/hero-yama-cast-fire.json)

ทำครบ 4 ชุด ไม่มีชุดที่ข้าม แต่ละชีตเป็น WebP lossless RGBA ขนาด 3840 × 640 เรียงจากซ้ายไปขวา 6 ช่อง ช่องละ 640 × 640 หันขวา 3/4 จุดยึดเท้า (240, 570)

| ชุด | ชีต | ดูท่า | สูงเฟรม 0 | ฝ่ามือเฟรม 2 | ฝ่ามือเฟรม 3 |
|---|---|---|---:|---:|---:|
| ไทย | [th](../../../img/yama-sword-v3/hero-yama-th-cast-fire.webp) | [GIF](hero-yama-th-cast-fire.gif) | 355 px | (329, 409) | (376, 401) |
| บูรพา | [asia](../../../img/yama-sword-v3/hero-yama-asia-cast-fire.webp) | [GIF](hero-yama-asia-cast-fire.gif) | 352 px | (329, 411) | (394, 405) |
| ปัจฉิม | [west](../../../img/yama-sword-v3/hero-yama-west-cast-fire.webp) | [GIF](hero-yama-west-cast-fire.gif) | 346 px | (322, 416) | (398, 407) |
| ไซเบอร์ | [cyberhell](../../../img/yama-sword-v3/hero-yama-cyberhell-cast-fire.webp) | [GIF](hero-yama-cyberhell-cast-fire.gif) | 320 px | (340, 416) | (380, 408) |

## จังหวะและพิกัด

นับเฟรมจาก 0 ระยะเวลาแต่ละเฟรม 90 / 110 / 100 / 90 / 120 / 200 ms รวม 710 ms เฟรม 0 ตั้งดาบ เฟรม 1 ย่อตัว ลดดาบด้วยมือด้านซ้ายของภาพและแบมืออีกข้าง เฟรม 2 ยื่นฝ่ามือระดับอก เฟรม 3 ก้าวเท้าหน้าพร้อมผลักมือเมื่อครบ 300 ms (`contact = 3`) เฟรม 4 ผ่อนแขน เฟรม 5 กลับเข้าท่าดาบ

วัดกลางฝ่ามือจากภาพขยายของ WebP หลังจัดช่อง พิกัดเริ่มที่มุมซ้ายบนของแต่ละช่อง x เพิ่มไปทางขวา y เพิ่มลงล่าง ในภาพเทียบ วงเขียวคือจุดชาร์จ วงทองคือจุดปล่อย ขีดใต้เส้นฐานอยู่ที่ x = 240 เครื่องหมายเหล่านี้มีเฉพาะในภาพเทียบ GIF ตัดขอบว่างเท่ากันทุกเฟรมและวนซ้ำเพื่อดูจังหวะ

## ภาพอ้างอิงและผลตรวจ

- ใช้เฟรม 0 และ 5 จากชีต cast เดิมโดยตรง วาดท่าช่วง 1–4 ด้วย ImageGen ในตัว แยกดาบออกจากมือร่าย เก็บช่องโปร่งใสและจัดตำแหน่งจากเท้าหลัง ไม่มีเอฟเฟกต์เวท พื้น หรือเงาทอดในชีต
- ไทยใช้ AN03 จาก `20261217T060044Z-c2fa20ae` อีกสามชุดใช้ AN10 จาก `20261217T075502Z-d67868cf` ซึ่งเก็บชีตเดิมใน `img/yama-sword-v4/` ตามทะเบียน AN10 ดูพาธเทียบจากรากของงานเดิมใน `castReference` และภาพยืนใน `standing` ของ records.json ไฟล์ใหม่อยู่ใน `img/yama-sword-v3/` ทั้งหมด
- ถอดรหัสทั้ง 4 ชีต ตรวจพบ 6 เฟรมต่างกันต่อชุด เทียบค่า RGBA ของเฟรม 0 และ 5 ตรงกับเฟรมเดียวกันของชีตเดิมทุกพิกเซล ฐานและความสูงเฟรม 0 ต่าง 0 px และ 0% ทุกชุด
- วัดฐานจากแถวล่างสุดที่ alpha ≥ 64 บวกหนึ่ง ได้ y = 570 ทั้ง 24 เฟรม ความสูงวัดถึงยอดเครื่องสวมศีรษะ ขอบใสวัดจากทุกพิกเซลที่ alpha > 0 ได้อย่างน้อย 69 px ตรวจจุดฝ่ามือทั้ง 8 จุดจากภาพขยายและตรวจว่าบริเวณ 11 × 11 px รอบจุดมี alpha > 240
- ถอดรหัส GIF ตรวจจำนวน ลำดับภาพเทียบกับ WebP และเวลาทั้ง 6 เฟรมต่อชุด สี GIF มีข้อจำกัดจากพาเลต
- ยังไม่ได้เชื่อมเกมหรือทดสอบวงชาร์จและลูกไฟจริง งานต่อเกมควรตรวจตำแหน่งที่สเกลแสดงผลจริงและช่วงเปลี่ยนจากเฟรม 2 ไป 3 โดยเฉพาะกรณีใช้สกินอาวุธอื่น

<details>
<summary>พรอมป์ต์และต้นแบบ</summary>

ทุกชุดแนบภาพขยายเฟรม 0 ของชุดนั้น ชีต cast เดิมเต็มแถว ภาพยืนของชุดนั้น และภาพรวมต้นแบบท่าร่ายในรายงาน Astra หัวข้อ 12 ตามลำดับ ภาพรวมประกอบด้วย `img/nira-combat/nira-th-sheet-v2.webp`, `img/crew-combat-v1/th/{plerng,kan,boon}.webp`, `img/yama-rig-v1/th-combat.webp` และ `img/boss-combat-v1/cyberhell/zone-boss.webp`

```text
Draw a production sprite sheet. Landscape 3:2 transparent canvas. EXACTLY SIX separate full-body drawings of one identical character arranged in a regular grid THREE columns by TWO rows. Reference 1 is the definitive character model. Match its exact chibi proportions, face, expression, hair, details, palette, dark outlines and polished cel-shaded SD RPG rendering. Reference 2 old combat animation for costume and stance only, discard ALL visual effects. Reference 3 standing outfit only, no book. Reference 4 style contact board only, never include other characters.
Small red-skinned Yama, two red forehead horns, dark hair, pointed ears, brown eyes. {outfit} All six face and look to viewer's RIGHT at the same three-quarter angle. Full headgear to toes, stable wide stance. Equal figure scale, clear transparent space around each including sword, absolutely no overlap.
Action is a martial arts EMPTY PALM PUSH to the right. Top left ready guard as in reference 1. In middle four poses keep a single straight sword held LOW in the fist on screen LEFT beside hip, blade angled diagonally down across lower robe towards screen right, above toes. The other hand on screen RIGHT is empty red skin, clearly open, fingers spread, silhouetted in clear space. Top middle crouch weight drawn back, eyes closed, lift cupped hand close to chest. Top right eyes focused, show upright open palm at chest height a short distance forward with elbow still bent. Bottom left dramatic release, shout, lean forward and step front foot slightly right, extend arm FULL length horizontally to RIGHT with palm pushing outward, fingers up and spread like STOP gesture. Bottom middle follow through, arm still out but dropping slightly, mouth closing. Bottom right return to reference 1 sword guard. Absolutely NO visual effects, NO fire, crystals, sparks, speed lines, glows, particles or trails. No ground or shadows, no background, no grid lines, no labels or text.
```

แทน `{outfit}` ตามชุด

- `th` — Thai golden tall tiered crown, red and black long robe edged in brilliant golden yellow, bare red feet, gold sword.
- `asia` — Tall black court hat with ribbon and gold pin, wide dark red sleeves with gold floral embroidery and navy lining, navy pants and white tabi sandals, gold-hilt silver sword.
- `west` — Bronze viking knotwork helmet with two large curling brown horns in addition to the tiny red forehead horns, tan fur cape, forest green tunic with red and gold trim, brown fur boots, gold-hilt silver sword.
- `cyberhell` — Black peaked officer cap with violet silver trim and cyan diamond badge, violet armored dark flared trenchcoat with thin cyan piping and matching black boots, silver violet sword.

</details>
