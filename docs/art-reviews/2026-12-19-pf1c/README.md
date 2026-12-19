# AVEGEE · ยามาโซน 1 · PF1c

[เปิดภาพเทียบ](compare.jpg) ที่ 100% เพื่อดูวงกลมตามขนาดจริง จากซ้ายไปขวาคือตัวในเกมขยาย 2 เท่า, PF1b, PF1c และภาพวงกลม 110 กับ 76 พิกเซล แถวบนใช้โปรไฟล์โซเชียลพร้อมกรอบทอง แถวล่างครอปวงกลมกลางภาพเส้นผ่านศูนย์กลาง 80% จากต้นฉบับ

## จุดที่แก้

วาดกลีบทอง โดม และยอดแหลมซ้อนชั้นตาม `hero-yama.webp` และ SB3 ใช้เฉพาะส่วนชฎาที่วาดใหม่เหนือแถบหน้าผาก ย่อตัว PF1b เหลือ 92% โดยยึดกึ่งกลางขอบล่าง เติมพื้นที่รอบตัวด้วยฉากเดิม ชฎาวัดจากปลายยอดถึงขอบล่างกลางแถบทองสูงประมาณ 250 พิกเซล จากเดิม 158 พิกเซล

- เทียบกับ PF1b ที่ย่อและเติมฉากด้วยวิธีเดียวกัน พบพิกเซลต่างกันเฉพาะในขอบเขต x 381–684 และ y 117–358 ส่วนหน้าใต้ชฎา หนังสือ และชุดตรงกัน
- วัดระยะเลื่อนจากจุดสะท้อนแสงในตาซ้ายและขวาของภาพ ได้ 45.37 และ 44.98 พิกเซล คิดเป็น 4.43% และ 4.39% ของด้านภาพ
- วงกลม 80% มีรัศมี 409.6 พิกเซล พิกเซลที่เปลี่ยนใกล้ขอบที่สุดยังอยู่ด้านใน 12.7 พิกเซล ตรวจภาพเล็กทั้งสองขนาดแล้วเห็นปลายยอดและดวงตาทั้งสองข้าง

## ไฟล์

- [ต้นฉบับ 1024](../../../art-src/yama-profile-pf1b/th-1024.png) · [WebP ในเกม 512](../../../img/hero-yama-profile.webp)
- [PNG 1024](../../../art-src/promo/social/avegee-profile-yama-1024.png) · [PNG 400](../../../art-src/promo/social/avegee-profile-yama-400.png) · [JPEG 400](../../../art-src/promo/social/avegee-profile-yama-400.jpg) · [ตัวอย่างวงกลม 110](../../../art-src/promo/social/proof-circle-110.png)

คัดลอกชุด SB3 แล้วแทน `raw/profile-yama-ingame-2x.png` ด้วยต้นฉบับ PF1c รันเฉพาะ `profiles()` ใน [build.py](../../../art-src/promo/social/build.py) จากโฟลเดอร์โซเชียลด้วยคำสั่งด้านล่าง ไฟล์อีก 32 รายการตรงกับ SB3 ทุกไบต์ รวมถึงแบนเนอร์และภาพเทียบเก่าของ SB3

```sh
python3 -B -c 'import build; build.profiles(build.Image.open(build.LOGO))'
```

<details>
<summary>คำสั่งวาดชฎาด้วย imagegen ในตัว</summary>

ภาพแรกเป็นพื้นที่ 512 × 512 พิกเซลของ PF1b เริ่มที่ (268, 0) ภาพที่สองเป็นส่วนยามาในแบนเนอร์ A และภาพที่สามเป็นตัวในเกม

> Precise object edit. Image 1 is the square EDIT TARGET (upper face with two red horns and short gold hat). Inpaint ONLY its gold crown ABOVE the horizontal gold forehead band. Image 2 is the exact reference shape from the banner, image 3 is the game's pixel sprite for proportions. Keep the original front angle of image 1. Turn the short rounded knob into a towering, narrow pointed Thai chada reaching almost to the top of the image (tip at x 54%, y 6% of the square). Keep the original gold forehead band exactly in place at 59% height. Above it, extend the embossed gold lotus-petal base upward into graceful pointed petals around a rounded golden dome, just like the banner. Center two or three stacked, successively narrower raised golden rings on the dome, topped with one very tall slender smoothly flared cone tapering to a fine elegant sharp needle point, leaning only very slightly right. The spire with rings should be about 60% of the full crown height. Match target's polished golden yellow highlights from upper left, amber shadows, smooth clean dark brown outlines and simple cel shaded art. Preserve image 1 exactly everywhere else, both red horns in front, their exact shapes, hair, brows, eyes, lighting, background and crop. No zooming, no text, jewels, additions or other changes.

</details>
