# AVEGEE · TK3 กรอบบทสนทนา

[ภาพเทียบ](compare.jpg) เรียงจากบนลงล่างเป็น **เดิม → A → B → C** ตัดเฉพาะส่วนสนทนาที่ขนาดจริง ภาพเต็มแต่ละแบบมีขนาด 1400 × 788 px

| แบบ | ลาย | ทองและเงา | พื้นกล่อง | ป้ายชื่อ | ปุ่ม |
|---|---|---|---|---|---|
| [A กนกคู่](mock-A.jpg) | เส้นทองคู่ กนกเล็กที่สี่มุม ปีกทองบนป้ายสีม่วงครั่ง | `#FBE2B1` `#764B1F` | `#0D060A` | `#311229` | `#44121B` |
| [B ประจำยาม](mock-B.jpg) | เปลวกนกแดงชาด ซุ้มประจำยามเหนือชื่อและกึ่งกลางขอบล่าง | `#F4D383` `#BB8C41` | `#0D050A` | `#4C0B0D` | `#4A0B0F` |
| [C นาคแกะสลัก](mock-C.jpg) | แผ่นทองสลักนูน หัวนาคประดับพลอยแดงทั้งสี่มุม | `#F8E0BF` `#CB9B57` | `#0D050A` | `#400B16` | `#420B15` |

สีในตารางสุ่มตัวอย่างจาก WebP ส่วนข้อความใช้สีเดิมของเกม บทพูด `#F2E6DD` ชื่อและปุ่ม `#FFE1A1` ภาพจำลองคงข้อความและลูกศรจากภาพอ้างอิงที่ตำแหน่งเดิม ชิ้นงานจริงทุกชิ้นเว้นที่ให้เกมวางข้อความเอง

## ขนาดและแนวตัด

[ต้นฉบับ PNG](../../../art-src/talk-frame/) และ [WebP สำหรับเกม](../../../img/ui/) ใช้ชื่อและขนาดตรงกันทั้งหมด ภาพเป็น RGBA ที่ 2× ด้านนอกโปร่งใส พื้นด้านในทึบ ใช้ `fill` เพื่อแสดงพื้น และ `stretch` เพื่อยืดขอบ

ตัวเลขเรียง **บน ขวา ล่าง ซ้าย** ค่า `slice` นับเป็นพิกเซลต้นฉบับ เขียนใน CSS โดยไม่ใส่หน่วย ส่วน `width` ในตารางเป็น `border-image-width` หน่วย CSS px ที่ขนาดแสดงผล 1× ไม่ต้องเพิ่มระยะนี้เป็น padding

| ไฟล์ | 2× px | ขนาดใน mock (CSS px) | slice | width | ไบต์ |
|---|---:|---:|---|---|---:|
| talk-frame-a.webp | 1852×352 | 926×176 | 82 96 78 96 | 41 48 39 48 | 53,114 |
| talk-frame-b.webp | 1864×464 | 932×232 | 168 108 108 108 | 84 54 54 54 | 42,184 |
| talk-frame-c.webp | 1860×400 | 930×200 | 130 168 90 168 | 65 84 45 84 | 40,412 |
| talk-name-a.webp | 352×118 | 176×59 | 0 110 0 110 | 0 55 0 55 | 20,612 |
| talk-name-b.webp | 380×136 | 190×68 | 0 118 0 118 | 0 59 0 59 | 33,440 |
| talk-name-c.webp | 368×130 | 184×65 | 0 100 0 100 | 0 50 0 50 | 33,512 |
| talk-next-a.webp | 176×76 | 88×38 | เต็มภาพ | — | 11,898 |
| talk-next-b.webp | 176×94 | 88×47 | เต็มภาพ | — | 17,138 |
| talk-next-c.webp | 152×74 | 76×37 | เต็มภาพ | — | 14,978 |

## วางให้ตรงภาพอ้างอิง

ใช้กล่องเดิมที่ (238, 602) ขนาด 924×174 px เป็นจุดอ้างอิง แยกภาพกรอบไว้ชั้นหลังข้อความ ให้นอกกรอบโปร่งใส ปิดเส้นและเงาในกรอบเดิม รวมทั้งเพชรเดิมบนป้าย เผื่อพื้นที่นอกกล่องให้ปลายลายตามตาราง

| แบบ | inset ชั้นกรอบ (CSS px) | ขอบบนป้ายเทียบกับกล่อง | กึ่งกลางช่องอักษรจากขอบบนป้าย |
|---|---|---:|---:|
| A | −1 −1 −1 −1 | −37 px | 36 px |
| B | −46 −4 −12 −4 | −43 px | 42 px |
| C | −24 −3 −2 −3 | −44 px | 43 px |

จัดป้ายกลางกล่องตามแนวนอน ยืดเฉพาะส่วนกลางตามความยาวชื่อ เว้นพื้นที่หัวท้ายตามค่า width ซ้ายขวา วางภาพปุ่มกึ่งกลางที่ (1087, 748) และคงพื้นที่กดอย่างน้อย 84×44 px ไว้แยกจากขนาดภาพ สำหรับ C เว้นช่องให้หัวนาคขวาล่างด้วย

ตัวอย่างชั้นภาพ B สำหรับหน้า HTML ที่อ้างไฟล์จากรากโปรเจกต์

```css
.frame-b {
  position: absolute;
  inset: -46px -4px -12px;
  pointer-events: none;
  border-image: url("img/ui/talk-frame-b.webp") 168 108 108 108 fill / 84px 54px 54px 54px stretch;
}
.name-b {
  position: absolute;
  top: -43px;
  left: 50%;
  transform: translateX(-50%);
  width: 190px;
  height: 68px;
  border-image: url("img/ui/talk-name-b.webp") 0 118 fill / 0 59px stretch;
}
```

มุมกรอบและปลายป้ายคงขนาดเมื่อยืด ลายประจำยามของ B อยู่ในแถบกลางของ 9-slice จึงเปลี่ยนความกว้างตามกล่อง จอแคบจะเห็นลายนี้เรียวขึ้น หากปรับสเกลลายให้เปลี่ยน width และระยะวางตามสัดส่วนเดิมโดยคง slice ไว้

## การตรวจชิ้นภาพ

- ตรวจ CSS ในหน้าทดลองแยกบน Brave ที่ความกว้างกล่อง 350, 924 และ 1200 px พร้อมป้ายสั้นและยาว
- ทดสอบประกอบกรอบและป้ายจาก WebP อย่างละ 4 ขนาดต่อแบบ เทียบพิกเซลทึบของมุมและปลายป้ายกับต้นภาพ ตรวจพื้นกลางหลังยืด
- พื้นที่ตัวอักษรที่วัดมี alpha 255 ทุกพิกเซล อัตราส่วนความสว่างของสีบทพูดกับพื้นต่ำสุด 16.2 ต่อ 1 พื้นชื่อและปุ่มต่ำสุด 11.9 ต่อ 1
- ยังไม่ได้เปลี่ยนหน้าสนทนาในเกม หลังเลือกแบบให้ตรวจชื่อยาว บทพูดหลายบรรทัด และตำแหน่งพื้นที่กดบนจอเล็กในเกมอีกครั้ง

<details>
<summary>พรอมป์ต์ ImageGen ในตัว 3 ชุดก่อนแยกชิ้นและปรับแนวตัด</summary>

ใช้ข้อความส่วนกลางต่อด้วยข้อความของแต่ละแบบ

```text
Create a precision 2D Thai fantasy RPG UI sprite atlas, landscape 3:2 PNG, TRUE TRANSPARENT empty background. Exactly THREE detached, blank, perfectly front-facing UI pieces, no perspective, high resolution, beautifully hand painted cel-shaded game art with crisp dark outlines and restrained metallic edge highlights. Authentic Siamese gilded woodcarving and Thai lacquerware, warm burnished muted antique gold, amber brown shadows, ivory glints over deep oxblood lacquer. Readable silhouette when small. NO letters, no text, NO symbols of writing or numbers, no arrow, no watermark, no background, no cast shadows. Keep all three pieces completely separate with wide transparent gutters. Fill the canvas efficiently. 
TOP ROW: one long rectangular dialogue panel, spans 94% of canvas width and 48% height. Panel body is solid opaque flat uniform near-black plum (#10090e), empty and featureless. Perfectly straight parallel edges for nine-slice, with thin gold trim; ornaments only at extreme corners, no ornaments midway along vertical edges. Mirror symmetry. Leave the vast middle blank.
LOWER ROW: on LEFT, a separate horizontal speaker name plaque 55% canvas width, 19% canvas height, shaped like a low Siamese pointed arch gateway with symmetrical gilded kranok wing finials flowing outward at each end. Broad flat straight horizontal parallel rails across central half for stretching. Large empty dark red wine enamel field for name. On RIGHT a separate small horizontal beveled rectangular button 29% canvas width, 14% canvas height with clipped corners and a clean empty oxblood inset, same gold rim, very restrained details at extreme ends only. All items entirely within canvas.

Design A: refined, delicate minimalist goldsmith. Panel exactly TWO thin delicate gold parallel rules separated by a dark gap. A very small elegant openwork curling single Thai kanok leaf sprig at each of four corners tracing along the edge, subtle and graceful. No central embellishments anywhere. Nameplate dark plum aubergine lacquer with simple slender swept gold leaf wings and tiny champagne diamond studs.

Design B: unmistakably Thai red and gold temple art. Panel corners are compact dramatic curling flame-shaped Thai lai kranok plaeo with vermilion red cloisonne inlays rising just outside the corners. Dead center of both top AND bottom horizontal rails a small gilded Thai pracham yam four-pointed diamond flower with four lotus petals around a ruby, flanked by thin paired gold flame arabesques running along the rim. Slender rich red rim inlaid between gold bands. Nameplate has powerful pointed flame wing ends with ruby inlays over deep vermilion red lacquer, Thai wihan arch silhouette.

Design C: most luxurious three-dimensional raised sculpted antique gold. Moderately wide flat chamfered gilt metal bands chased with finely engraved Thai scrollwork at ends, straight smooth raised central rails for stretching. Each corner made of a small ornate carved Thai Naga serpent head in profile with a long backswept pointed flame crown, tiny glowing red eye and detailed scales, facing horizontally inward. Strong bronze occlusion shadows and gold relief. No central medallions. Plaque ends have matching rich sculptural Naga filigree with scaled golden wing tips and small garnet studs, dark mahogany lacquer. Button framed by gold beveled corner plates.
```
</details>
