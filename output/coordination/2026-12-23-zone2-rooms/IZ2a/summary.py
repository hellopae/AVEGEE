import re,json,statistics,sys
from pathlib import Path
d=Path(__file__).parent
keys=['sala','krata','tarang','ngiw','lokan']
print('## ผลวัดรอบสุดท้าย\n')
print('ตัวเลขเดินเป็นจำนวนช่องในกริด ภาพหลังใช้พรีวิวเปิดแสง วัดเวลาเรียกวาด JS ตาม requestAnimationFrame เทียบกับฐานที่ใช้ URL เดียวกัน ขนาด 1,000 × 535 CSS พิกเซล DPR 2 บน Chromium headless ปิด GPU เปิดสภาพอากาศและการเคลื่อนไหว อุ่นเครื่อง 12 เฟรมแล้วเก็บ 12 เฟรมต่อจุด ตัวเลขหน่วย ms ต่อเฟรม ไม่รวมเวลาส่งภาพขึ้นจอ ไม่ใช้ผลสูงสุดเป็นตัวแทนค่าเฉลี่ย\n')
print('| ห้อง | พื้นเดิม | พื้นหลัง | เดิมที่ปิด | เฟรมต่อฝั่ง | เฉลี่ยเดิม | เฉลี่ยใหม่ | Δ เฉลี่ย | Δ มัธยฐาน | p95 เดิม → ใหม่ |')
print('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
for k in keys:
 s=(d/(k+'.walk')).read_text()
 a,b,c=map(int,re.search(r'old (\d+) new (\d+) lost (\d+)',s).groups())
 old,new=json.loads((d/k/'times.json').read_text())
 assert len(old)==len(new)==12*len(json.loads((d/(k+'.points')).read_text()))
 avg=statistics.mean
 med=statistics.median
 p95=lambda x:sorted(x)[int(.95*len(x))]
 print(f'| [{k}]({k}.log) | {a:,} | {b:,} | {c:,} | [{len(new)}]({k}/times.json) | {avg(old):.3f} | {avg(new):.3f} | {avg(new)-avg(old):+.3f} | {med(new)-med(old):+.3f} | {p95(old):.2f} → {p95(new):.2f} |')
