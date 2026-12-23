import assert from 'node:assert/strict';
import {courtyard as c} from '../../../../src/route-blockout/courtyard-cyberhell.js';
import {baked as b} from '../../../../src/route-blockout/courtyard-cyberhell-baked.js';
import {mesh} from '../../../../src/route-blockout/mesh.js';
const {solids}=mesh(c);
const fires=new Map(c.fires.map(([id,x,y,cy])=>[id,{x,y,cy}]));
const names=[
 [/dead-tree/,'ต้นไม้แห้ง'],[/bank-tree/,'ต้นไม้ริมฝั่ง'],[/blossom/,'ต้นดอกม่วง'],[/bough/,'กิ่งดอกม่วงเหนือซุ้ม'],
 [/bowl/,'กระถางไฟฟ้า'],[/torch-stand/,'ฐานคบไฟ'],[/torch-lip/,'ขอบคบไฟ'],
 [/stair-tower/,'เสาหัวบันได'],[/stair-spire/,'ปลายเสาหัวบันได'],[/handrail/,'ราวลงบันได'],
 [/stair-quartz/,'เสาผลึกปลายบันได'],[/outer-column/,'เสาเรืองนอกลาน'],[/rock/,'ก้อนหิน'],
 [/quartz|crystal/,'ผลึก'],[/crate|case|stores|stack/,'ลัง'],[/rubble/,'กองหิน'],
 [/flag-cap/,'ยอดธง'],[/flag|banner/,'ผ้าธง'],[/^arch/,'โค้งช่องประตู'],[/jamb/,'วงกบ'],[/gate-light/,'เสาเรืองข้างประตู'],
 [/picket/,'ยอดซี่รั้ว'],[/return-chain/,'โซ่แขวน'],[/return|[WE]-rear/,'ราวหลัง'],[/rear-/,'เสารั้วหลัง'],
 [/station-roof/,'หลังคาสถานี'],[/station-(side|back)/,'ราวสถานี'],[/station-/,'เสาสถานี'],
 [/pair-spikes/,'ยอดซี่ระหว่างเสาคู่'],[/pair-(east|west)/,'ราวเสาคู่'],[/pair-/,'เสาคู่หน้าสถานี'],
 [/reactor-plinth/,'ฐานปฏิกรณ์'],[/reactor-aerial/,'เสาอากาศ'],[/panel/,'แผงปฏิกรณ์'],
 [/reactor-back|[WE]-reactor/,'ราวปฏิกรณ์'],[/reactor-/,'เสาปฏิกรณ์'],[/torii-canopy/,'หลังคาโทริอิ'],
 [/torii-[WE]/,'ราวโทริอิ'],[/torii-/,'เสาโทริอิ'],[/lantern/,'โคมแขวน'],[/[WE]-curve/,'ราวโค้งหน้า'],
 [/curve-/,'เสารั้วหน้า'],[/double-tip|crest/,'ยอดรั้วหน้า'],[/shutter/,'ประตูเหล็กปิด'],[/lattice/,'ซี่ขวางบานเหล็ก'],
 [/grille-tip/,'เสากลางบาน'],[/outer-pier/,'เสานอกบาน'],[/grille-foot/,'เสาปลายบาน'],[/catch/,'กลอนประตู']
];
console.log(`# ZG4 บัญชีวัตถุลานประตู

พิกัดภาพ 1672 × 941 เริ่มซ้ายบน แกน y เพิ่มลงล่าง W อยู่ซ้าย E อยู่ขวา ใช้ชื่อเดียวกับข้อมูลอบ ภาพรวมอยู่ใน [survey.webp](survey.webp)

โครงมี ${solids.length} ชิ้น แบ่งเป็น ${solids.filter(s=>s.bases.length).length} ชิ้นที่มีฐานกับ ${solids.filter(s=>!s.bases.length).length} ชิ้นแขวนหรือใช้ฐานร่วม พิกัดฐานแสดงจุดรอบรูปตามลำดับ ราวแสดงแนวกลางและความหนา ของที่ไม่มีฐานอิสระแสดงจุดอ้างอิงสำหรับเรียงชั้นแทน พิกัดนอกลานประมาณจากภาพฉายเดียว

| รายการที่ใช้ภาพพื้นโดยตรง | บริเวณ | ชิ้นบัง | เหตุผล |
|---|---|---|---|
| พื้นหิน ลายทอง วงจร | ทั้งลาน | ไม่มี | อยู่บนพื้นเดียวกับเท้า |
| ช่องประตูเหนือ | 780–894 × 90–160 | ไม่มี | ผ่านได้ วงกบและส่วนโค้งบังแยก |
| ขั้นสถานี ปฏิกรณ์ โทริอิ | 312–363 × 360–413, 1203–1255 × 345–408, 1346–1443 × 437–487 | ไม่มี | เดินได้ระหว่างเสาและราว |
| บันไดล่าง | 745–930 × 775–940 | ไม่มี | เดินได้ถึงขอบภาพ ราวสองข้างบังแยก |
| กำแพง ชั้นหนังสือ สายไฟ ผ้าติดกำแพง | ด้านหลัง โดยเฉพาะ x 345–545 และ 1010–1330 | ไม่มี | อยู่หลังแนวยืนเหนือสุด สายไฟมีแสงแดงจากชั้นแสง |
| ผาหินและเศษหินเตี้ยแนบขอบภาพ | ด้านข้างและใต้แนวของหน้า | ไม่มี | พ้นระยะซ้อนตัวละคร หินก้อนเด่นแยกในตาราง |

## รายชิ้น

ชิ้นนอกแนวรั้วทำแยกเพื่อให้เฉพาะยอดที่ยื่นเข้าแนวตัวละครบังได้ ข้อมูลฐานไม่ขยายพื้นที่เดินออกไป ชิ้นบนพื้นเรียงตามฐาน ราวเรียงแยกตามแนวเอียง ตัวเลขหลัง @ คือจุดอ้างอิงของชิ้นแขวน

| ชื่อ | ID | ฐานหรือแนวอ้างอิง (x,y) | ชิ้นบัง | เหตุผล |
|---|---|---|---|---|`);
const pair=([x,y])=>'('+Number(x.toFixed(2))+','+Number(y.toFixed(2))+')';
for(const [i,{id,bases,line,depth}] of solids.entries()){
 const m=b.layers[i];
 assert.equal(m.id,id);
 const fire=fires.get(id);
 const name=fire?'เปลวไฟฟ้า':names.find(([re])=>re.test(id))?.[1];
 assert.ok(name,id);
 let base=bases.length?bases.map(base=>base.map(pair).join(' ')).join(' / '):'@ '+pair([m.x+(m.w-1)/2,depth]);
 let why=bases.length?'กันฐาน บังตามรูปฉาย':'ใช้ฐานร่วม บังเฉพาะส่วนแขวน';
 if(line){
  base=line.map(pair).join(' → ')+' หนา '+c.rails.find(r=>r.id===id).thickness;
  why='บังตามซี่และขอบราว เว้นช่องโปร่ง';
 }else if(fire){
  base='@ '+pair([fire.x,fire.y])+' ยอดไฟใกล้ '+pair([fire.x,fire.cy]);
  why='ใช้ฐานโคม บังเงาร่างเมื่ออยู่ด้านหน้า';
 }else if(c.trees.includes(id))why=Object.keys(m.treeCover??{}).length?'กิ่งทับตัว จางเหลือ 45%':'แยกกิ่งไว้ ฐานอยู่นอกลาน';
 else if(/outer-|rock-|quartz-/.test(id)&&depth>=750)why='อยู่นอกรั้ว แยกยอดที่อาจยื่นเข้ามา';
 else if(/shutter|lattice/.test(id))why='บานปิด ไม่มีทางออก';
 console.log('| '+[name,id,base,'มี',why].join(' | ')+' |');
}
