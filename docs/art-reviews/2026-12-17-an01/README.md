# AN01 · วีรชนโซน 1 และตัวอย่างเกม · 17 ธ.ค. 2569

ทำ idle ครบ 5 ตัว รวม 20 เฟรม ไม่มีตัวที่ข้าม ชีตทั้งห้าอยู่ข้าง `attack.webp` ของแต่ละชุด งานนี้ยังไม่ลงทะเบียนในเกม

[ภาพยืน เทียบกับ attack 0 และ idle 0–3](contact-sheet.jpg) · [ข้อมูลชีตสำหรับใบ W](records.json)

| ตัวละครและ GIF | ชีตเกม | ทิศในไฟล์ | ความสูงเฟรม 0–3 (px) | ขอบใสต่ำสุด (px) |
|---|---|---|---|---|
| [หนุมาน](boss-hanuman-th-idle.gif) | [boss-hanuman-th](../../../img/foe-combat-v1/boss-hanuman-th/idle.webp) | ซ้าย | 360 / 363 / 364 / 364 | 27 |
| [กุมารทอง](kumanthong-idle.gif) | [kumanthong](../../../img/summon-combat-v1/kumanthong/idle.webp) | ขวา | 400 / 404 / 406 / 406 | 28 |
| [ขุนแผน](boss-khunphaen-th-idle.gif) | [boss-khunphaen-th](../../../img/foe-combat-v1/boss-khunphaen-th/idle.webp) | ซ้าย | 380 / 382 / 384 / 383 | 27 |
| [กวนอู](boss-guanyu-asia-idle.gif) | [boss-guanyu-asia](../../../img/foe-combat-v1/boss-guanyu-asia/idle.webp) | ซ้าย | 416 / 416 / 416 / 416 | 28 |
| [มูซาชิ](char-musashi-asia-idle.gif) | [char-musashi-asia](../../../img/foe-combat-v1/char-musashi-asia/idle.webp) | ซ้าย | 382 / 386 / 388 / 388 | 28 |

## ตำแหน่งและทิศ

- ใช้ WebP RGBA แบบ lossless ขนาด 2048×512 แถวเดียว 4 ช่อง ช่องละ 512×512 จุดยึด [256, 484] ขีดสั้นใต้เส้นฐานในภาพเทียบแสดงกึ่งกลางช่อง ภาพยืนปรับความสูงให้ตรงกับ `bodyHeight` และพลิกเฉพาะในภาพเทียบให้ตรงกับทิศชีต
- เทียบจากกึ่งกลางช่อง attack เดิมตาม [วิธีวาดของเกม](../../../src/combat-sprites.js) โดยลดพิกัด x จาก 320 ลง 64 px สำหรับหนุมาน กวนอู และมูซาชิ จาก 288 ลง 32 px สำหรับขุนแผน ส่วนกุมารทองคง 256 ไว้ จึงใช้ระยะจากจุดยึดเดิมได้โดยไม่บีบช่องโจมตี
- [การเลือกชีตฝั่งศัตรู](../../../src/foe-combat.js) ใช้ stem ภาพยืน หนุมานและมูซาชิใช้ชีตนี้ร่วมกับร่างอัญเชิญตาม [ชุดโจมตีที่ยืม](../../../src/summon-motion.js) ค่า `face = 1` หมายถึงวาดตามไฟล์ ส่วน `summonFace = -1` ให้พลิกสองตัวนี้เมื่ออัญเชิญ กุมารทองมีชุดอัญเชิญของตนเองและหันขวาอยู่แล้ว
- กวนอูในใบนี้คือบอสด่านบูรพา ชุดทีม `crew:asia:guard` มี idle อยู่แล้ว จึงคงไฟล์ทีมไว้ตามเดิม ง้าวตั้งอยู่กับที่ ความสูงรวมจึงคงที่ขณะไหล่และผ้าขยับ

## จุดที่ควรดูเมื่อเชื่อมเกม

ภาพยืนบางภาพต่างจากท่าพร้อมสู้ จึงยึดเฟรมแรกของ attack เป็นหลักสำหรับตำแหน่งมือและอาวุธ หนุมานถือดาบด้านซ้ายของภาพและหางอยู่ขวา กุมารทองกำหมัดข้างเอว มูซาชิชักดาบทั้งสองเล่มแล้ว ภาพยืนมูซาชิในตารางมาจาก `img/z2-events/char-musashi-asia.webp` ส่วน [ภาพอัญเชิญ](../../../img/summon/battle-musashi.webp) ยังจับด้ามดาบในฝัก

ใบ W ควรตรวจรอยต่อภาพยืนกับ idle ในสนาม โดยเฉพาะการพลิกหนุมานและมูซาชิเมื่อสลับฝั่ง รายละเอียดเล็ก เช่น ลายทองกับปลายผ้า ต่างกันระหว่างภาพวาดแต่ละเฟรม ยังไม่ได้เล่นทดสอบในเกม

## ผลตรวจไฟล์

- อ่านค่า alpha ทุกพิกเซลของทั้ง 20 ช่อง พบภาพต่างกัน 4 เฟรมต่อชีต ขอบล่างทุกเฟรมตรงกับ attack 0 ของตัวเอง ความสูงเฟรม 0 ต่าง 0 px ทั้งห้าตัว วัดจากกรอบ alpha > 0 รวมอาวุธ เมื่อนับจากแถว 0 พิกเซลล่างสุดอยู่ที่ y=484 สำหรับหนุมานและขุนแผน อีกสามตัวอยู่ที่ y=483
- ตรวจภาพเทียบและวัดสัดส่วนพื้นที่เงาร่างที่ทับกันต่อพื้นที่รวม (IoU ที่ alpha ≥ 128) ระหว่างเฟรม 3 กับ 0 ได้ 94.5–96.7% ตัวเลขนี้ช่วยตรวจการเลื่อนตำแหน่งที่รอยต่อ
- ตั้งเวลา GIF ตาม idle ของ `mob-pret` เฟรมละ 350 / 260 / 340 / 280 ms ตามลำดับ ตรวจลำดับรูปและเวลาจาก GIF ที่บันทึกทั้งห้าไฟล์ ทดสอบ `poseRecord` และ `poseFrame` ด้วยข้อมูลรีวิวแยกจาก manifest เกม วนกลับเฟรม 0 ที่ 1,230 ms ตรวจทิศกับ `foeAtlasFace` และ `summonAttack` แล้ว

<details>
<summary>ภาพอ้างอิงและคำสั่งสำหรับ ImageGen ในตัว</summary>

ใช้ ImageGen ในตัวแยก 5 ครั้ง ครั้งละหนึ่งตัว ภาพแรกคือ attack 0 ตัดรอบจุดยึด ภาพที่สองคือภาพยืนจากช่อง `standing` ใน records ภาพที่สามรวมต้นแบบ SD และ idle หัวข้อ 12 จากรายงาน Astra ได้แก่ `battle-liangang`, `battle-eirlin`, `battle-lupin`, `kuman-thong-battle`, idle ของ `mob-pret`, `mob-pret2`, `boon`, `taan` และ `th/zone-boss-v2` หลังสร้างภาพจึงแยกช่อง เก็บขอบ alpha จัดขนาดและฐานเท้า แล้วเรียงเป็นแถวเดียว

คำสั่งแต่ละครั้งประกอบด้วยส่วนต้น ข้อความของตัวละคร และส่วนท้ายตามลำดับ

**ส่วนต้น**

Create a production 2D RPG combat idle animation sprite sheet for AVEGEE. Square transparent PNG, exactly FOUR complete isolated drawings in a strict 2 by 2 grid, no other marks. Read row-major. Reference 1 is the exact target sprite: trace its silhouette, stance, weapon placement, face, style, proportions and palette as closely as possible. Reference 2 is the same character's standee for details only; it may face the other way, KEEP the direction and hands of image 1. Reference 3 is the project's SD and idle style board only.

**ข้อความของแต่ละตัว**

- Hanuman, the fierce white monkey warrior. Keep the open fanged mouth, side-facing left snout, red cheek markings, ornate gold red tiara and pauldrons, white patterned baggy trousers, red gold loincloth. In screen LEFT hand hold his short upward curved silver sword, on screen RIGHT the same outstretched open palm and only one white curled tail. Tail tip subtly curls with breath; sword follows wrist gently.
- Kuman Thong, the small smiling guardian with brown eyes, high topknot and red ribbon tails pointing to screen left. Cream short Chinese shirt and red and orange trousers, no shoes. Keep BOTH hands in fists at his waist, no weapons. He faces RIGHT. His topknot ribbons lightly flutter with his breath. Preserve crisp pixel edges.
- Khun Phaen, the moustached stern Thai fighter with dark burgundy hair, maroon gold patterned headband, his headband ties trailing on screen right, maroon costume gold trim, sash, wrapped sandals. Short silver curved dagger in the hand on screen RIGHT points down-left. He faces LEFT. Headband tails sway gently.
- Guan Yu. Red face, stern expression looking LEFT, long black beard, green cap and ribbons, green cloak, green black and gold dragon armor. One vertical guandao polearm on screen LEFT with emerald dragon blade, small tassel. Its shaft must stay upright, planted the whole time. Beard and silk ribbons sway gently.
- Musashi, stern adult Japanese ronin looking LEFT, messy high brown ponytail, moustache and short beard, charcoal haori and grey hakama, cream sash, rope sandals. Both hands hold drawn short steel blades pointed low to the LEFT, longer one on screen left. Hair tips and hem shift slightly in breeze.

**ส่วนท้าย**

Each of the four is the same size and same pose as image 1. Animate only a subtle breathing cycle. Top left neutral, top right a small inhale lifting shoulders and head 1%, bottom left peak inhale 2%, bottom right relaxing 1% with cloth follow-through. Absolutely stationary feet, identical floor line and horizontal center in each quadrant. No walking or attack. Maintain facial details, eyes open, clean dark outlines with colored highlights and precise shading. Use most of each quadrant height with clear space on all sides. Do not crop hair, feet, clothing or weapons. No shadow, no floor, no effects, no writing, no dividers, no borders. True alpha background.

</details>
