# MP12 · วิญญาณเนื้อเรื่องโซน 3 (ปัจฉิม)

ภาพบนแผนที่และโปรไฟล์ครบ 9 ตัว ใช้ ImageGen ในตัว 9 ครั้ง ครั้งละหนึ่งตัวละครสองมุม ภาพเปรียบเทียบวางต้นฉบับจาก Git ทางซ้ายและไฟล์ที่ส่งทางขวา

[เปิดภาพเปรียบเทียบ](compare.jpg)

อ้างอิง `img/z2-events/soul-bandit-chief-asia.webp`, `img/z2-events/soul-commander-asia.webp` และ `img/soul-nurse.webp` โดยให้ ImageGen ยึดทิศหัน ตำแหน่งหัว ใบหน้า ทรงผม ชุด และของถือของภาพเดิม ปรับผิวเป็นสีเทาฟ้าซีดทั้งสองมุม และเปลี่ยนขา เท้า และเงาพื้นเป็นหางควันในภาพบนแผนที่ โปรไฟล์ใช้กรอบภาพครึ่งตัวเดิม การวาดใหม่มีรายละเอียดเส้น แสง และฉากหลังของโปรไฟล์ต่างจากต้นฉบับเล็กน้อย

## ไฟล์ใน `img/z3-events/`

ทั้ง 18 ไฟล์มีขนาด 1254 × 1254 px เท่าเดิมและถอดรหัสเป็น RGBA จาก WebP lossless (VP8L) ใช้การลดความละเอียดตัวอย่างและจำกัดจำนวนสีตามความจำเป็นก่อนเข้ารหัสเพื่อรักษาเพดานขนาดไฟล์ ค่า KB ในตารางคิดที่ 1,000 ไบต์

| ไฟล์ | ขนาด (px) | เดิม (KB) | ใหม่ (KB) | เปลี่ยนแปลง |
| --- | ---: | ---: | ---: | ---: |
| `soul-carer-daughter-west-profile.webp` | 1254 × 1254 | 109.38 | 119.31 | +9.08% |
| `soul-carer-daughter-west.webp` | 1254 × 1254 | 140.07 | 114.48 | -18.27% |
| `soul-false-judge-west-profile.webp` | 1254 × 1254 | 128.05 | 129.15 | +0.86% |
| `soul-false-judge-west.webp` | 1254 × 1254 | 134.31 | 115.48 | -14.02% |
| `soul-gate-sentry-west-profile.webp` | 1254 × 1254 | 115.90 | 130.32 | +12.44% |
| `soul-gate-sentry-west.webp` | 1254 × 1254 | 206.22 | 224.08 | +8.66% |
| `soul-loki-priest-west-profile.webp` | 1254 × 1254 | 139.29 | 158.51 | +13.79% |
| `soul-loki-priest-west.webp` | 1254 × 1254 | 105.60 | 97.45 | -7.72% |
| `soul-prophecy-client-west-profile.webp` | 1254 × 1254 | 120.67 | 120.24 | -0.35% |
| `soul-prophecy-client-west.webp` | 1254 × 1254 | 182.21 | 206.90 | +13.55% |
| `soul-redhood-west-profile.webp` | 1254 × 1254 | 115.09 | 118.09 | +2.61% |
| `soul-redhood-west.webp` | 1254 × 1254 | 157.66 | 175.21 | +11.13% |
| `soul-soup-cook-west-profile.webp` | 1254 × 1254 | 113.41 | 117.84 | +3.91% |
| `soul-soup-cook-west.webp` | 1254 × 1254 | 173.32 | 172.55 | -0.45% |
| `soul-witch-bread-west-profile.webp` | 1254 × 1254 | 127.53 | 120.08 | -5.84% |
| `soul-witch-bread-west.webp` | 1254 × 1254 | 228.72 | 227.21 | -0.66% |
| `soul-younger-brother-west-profile.webp` | 1254 × 1254 | 99.72 | 98.90 | -0.82% |
| `soul-younger-brother-west.webp` | 1254 × 1254 | 142.74 | 146.10 | +2.36% |

ไฟล์ที่โตมากที่สุดคือ `soul-loki-priest-west-profile.webp` (+13.79%) ตรวจภาพเทียบทั้ง 18 ไฟล์ด้วยสายตาแล้ว เห็นใบหน้า ชุด และของถือที่ระบุตัวละครได้ ทิศหันคงเดิม และไม่พบตัวอักษรในภาพเกม

## Cutscene โซน 3

ตรวจภาพ `img/z3-events/cut-*.webp` ทั้ง 22 ไฟล์และร่องรอยการเรียกใช้ใน `src/` ไม่พบภาพที่ต้องวาดใหม่หรือฉากย้อนอดีตที่มีตัวละครเป้าหมาย

| ภาพที่ตรวจ | ผล |
| --- | --- |
| `cut-loki-reveal-west.webp` | ฉากเฉลย ชนะ และแพ้ ใช้ภาพโลกิในร่างจริงหลังถอดชุดบาทหลวง บท `src/z3d-raw.js` ระบุว่าบาทหลวงตัวจริงไปสวรรค์ก่อนเหตุการณ์นี้ จึงเก็บภาพฉากเดิม |
| `cut-loki-shadows-west.webp` | ภาพท่า Three Shadows ใน `src/boss-skills-data.js` แสดงโลกิในร่างจริงกับเงาของเขา จึงเก็บภาพฉากเดิม |
| `cut-arrive-west.webp`, `cut-freeze-west.webp`, `cut-frontier-boss-to-dais-west.webp` | ตรวจฝูงตัวประกอบในฉากมาถึง ลานน้ำแข็ง และขบวนขึ้นแท่นแล้ว ไม่พบตัวละครเป้าหมายที่ระบุได้ |
| `cut-cerberus-{gate,howl,yields}-west.webp`, `cut-musashi-farewell-west.webp` | ฉากเซอร์เบอรัสและมูซาชิ ไม่พบตัวละครเป้าหมาย |
| `cut-eirlin-{crate,spearrain}-west.webp` | ฉากเอียร์ลิน ไม่พบตัวละครเป้าหมาย |
| `cut-frontier-boss-{punished,released}-west.webp`, `cut-valdric-{batstorm,down}-west.webp`, `cut-vh-{frontier,guard}-west.webp` | ฉากแวลดริกกับแวน เฮลซิง ไม่พบตัวละครเป้าหมาย |
| `cut-home67-pier-west.webp`, `cut-jorm-yields-west.webp`, `cut-jormungandr-tide-west.webp`, `cut-sev-collateral-west.webp`, `cut-sev-jorm-arrive-west.webp` | ฉากท่าเรือ โฮม-67 เซเวอริน และโยร์มุงกันดร์ ไม่พบตัวละครเป้าหมาย |

การแจ้งเตือนของสามคดีเนื้อเรื่องและหกคดีญาติใช้ไฟล์โปรไฟล์ที่วาดใหม่ในงานนี้ ตรวจการผูกภาพจาก `src/z3d-cases.js` และ `src/z3g-kin.js`

## ผลตรวจโซน 4

ใน `img/z4-events/` พบ 4 ตัวที่ภาพบนแผนที่ยังมีขาและเท้า และโปรไฟล์ยังใช้สีผิวคน รวม 8 ไฟล์

| ภาพบนแผนที่ | โปรไฟล์ |
| --- | --- |
| `soul-admin-cyber.webp` | `soul-admin-cyber-profile.webp` |
| `soul-aiscam-cyber.webp` | `soul-aiscam-cyber-profile.webp` |
| `soul-archivist-cyber.webp` | `soul-archivist-cyber-profile.webp` |
| `soul-singer-cyber.webp` | `soul-singer-cyber-profile.webp` |

## การตรวจงาน

- ถอดรหัสและตรวจ WebP ทั้ง 18 ไฟล์ เทียบพิกเซลและขนาดไฟล์กับต้นฉบับจาก Git ขอบบนของรูปทรงตัวละครบนแผนที่ขยับสูงสุด 2 px ตามการวัดจากช่อง alpha
- เทียบไบต์ของ cutscene ทั้ง 22 ไฟล์และภาพวิญญาณโซน 4 ทั้ง 8 ไฟล์กับต้นฉบับจาก Git
- รันชุดทดสอบที่เกี่ยวข้อง 33 รายการ ผลผ่าน 33 รายการ ไม่ได้เปิดทดสอบในเกม

```sh
node --test tests/t7-cases.test.mjs tests/t7-kin.test.mjs tests/e4-events-z3.test.mjs \
  tests/asset-paths-runtime.test.mjs tests/soul-portraits.test.mjs tests/west-hit-facing.test.mjs
```
