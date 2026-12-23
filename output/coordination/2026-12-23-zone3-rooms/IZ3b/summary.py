from pathlib import Path
import json, re, statistics as stats
D=Path(__file__).parent
def percentile(a):return sorted(a)[int(.95*len(a))]
def log(name):return (D/name).read_text()
keys='dab lan krajok sawan tea canteen'.split()
sel=set(log('selected.txt').splitlines())
groups=[set(log('group-'+str(i)+'.txt').splitlines()) for i in range(3)]
assert set.union(*groups)==sel and sum(map(len,groups))==len(sel)
lines=[];total=0
for i,n in enumerate(['0','1','2-recheck']):
 data=log('group-'+n+'.log')
 result={k:int(v) for k,v in re.findall(r'^ℹ (\w+) (\d+)',data,re.M)}
 assert result['tests']==result['pass'] and not any(result[k] for k in ['fail','skipped','cancelled','todo'])
 total+=result['tests']
 lines.append(f"| [{n}](group-{n}.log) | {len(groups[i])} | {result['pass']} | {result['duration_ms']/1000:.1f} |")
print('\n## ผลเทสต์\n')
print('คัดด้วยชื่อไฟล์หรือเนื้อหา รวม room, tea, krajok, canteen, index.html, release-imports, pot-souls และ fb6-c1 แบ่งขนาน 3 กลุ่ม [รายชื่อ](selected.txt) จำนวน',len(sel),'ไฟล์ ผ่าน',total,'ข้อ ไม่ข้าม ไม่ยกเลิก ไม่รวมเทสต์ซ้ำในรอบตรวจย่อย\n')
print('| กลุ่ม | ไฟล์ | ผ่าน | วินาที |\n|---|---:|---:|---:|')
print('\n'.join(lines))
print('''
กลุ่ม 2 รอบแรก 989/990 ข้อ [บันทึกก่อนปรับ](group-2.log) เทสต์เดิมคาดว่าพรีวิว west ต้องไม่รับภาพโรงอาหารของ asia แต่ roomBackground ให้ไฟล์เดียวกันทั้งสองโซน แก้เฉพาะกรณีภาพร่วมให้ตรวจโซน คีย์ แผนพื้นแยกจากกัน การปิดพรีวิว และการปฏิเสธภาพผิด แล้วรันซ้ำครบทั้งกลุ่ม ผลของอีกสองกลุ่มใช้จากรอบแรกเพราะไม่มีไฟล์ทดสอบที่เปลี่ยนในกลุ่มนั้น ตรวจแยก [IZ2a กับ IZ2b](iz2a.log) 55/55 และ [IZ3a กับ IZ3b](west-tests.log) 59/59

## ต้นทุนการวาด

Chromium แบบ headless ใช้ SwiftShader ปิด GPU จริง วัดเวลา JavaScript ใน draw รวมการส่งคำสั่งวาดใน .st-room 1440 × 900 DPR 2 ขนาด canvas 2880 × 1800 เปิดแสงและการเคลื่อนไหว เปรียบเทียบฐาน 74068ace เปิด blockout=1 กับโค้ดใหม่พารามิเตอร์เดียวกัน หมุนตำแหน่งตามแถวภาพ อุ่น 15 เฟรม เก็บ 145 เฟรมต่อฝั่ง รันซ้ำทีละห้อง [ลำดับและโหลดเครื่อง](series.log) ค่าเป็น ms ต่อเฟรม ลิงก์ห้องเปิดข้อมูลดิบ

| ห้อง | เฉลี่ยฐาน | เฉลี่ยใหม่ | ส่วนต่างเฉลี่ย | มัธยฐานฐาน → ใหม่ | p95 ฐาน → ใหม่ | rAF มัธยฐานฐาน → ใหม่ | ส่วนต่างเฉลี่ยก่อนรันชุด |
|---|---:|---:|---:|---:|---:|---:|---:|''')
for k in keys:
 t=json.loads(log(k+'/times.json'))
 a,b=t['draw'];u,v=t['raf'];assert len(a)==len(b)==145
 before=float(log(k+'.first-timing').split('delta mean ')[1])
 print(f'| [{k}]({k}/times.json) | {stats.mean(a):.3f} | {stats.mean(b):.3f} | {stats.mean(b)-stats.mean(a):+.3f} | {stats.median(a):.1f} → {stats.median(b):.1f} | {percentile(a):.1f} → {percentile(b):.1f} | {stats.median(u):.1f} → {stats.median(v):.1f} | {before:+.3f} |')
