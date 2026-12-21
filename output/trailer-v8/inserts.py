"""Rebuild missing V7 inserts from this checkout's game artwork and TV8 reference sheets."""
import cv2 as c
from paths import W,H,ROOT

def artwork(key,lang):
 name={'1':'cover-v4','2':'intro-panel-02-v2','3':'intro-panel-05-v2',
       'lampV2':'summon/cut-lamp-summon-th','end':'ui/logo-'+('eng' if lang=='en' else 'th')}.get(key,key)
 return '../../img/'+name+'.webp'

def animate(r,crop,over):
 im=c.imread(r['source'],c.IMREAD_UNCHANGED)
 if r['key']=='end':
  bg=c.GaussianBlur(crop(c.imread(str(ROOT/'img/cover-v4.webp'))), (51,51),16)
  bg=c.convertScaleAbs(bg,alpha=.23)
  assert im.shape[2]==4
  size=min(1220/im.shape[1],735/im.shape[0])
  im=c.resize(im,None,fx=size,fy=size,interpolation=c.INTER_AREA)
 for j in range(r['n']):
  u=j/(r['n']-1)
  if r['key']=='end':
   frame=bg.copy()
   over(frame,im,(W-im.shape[1])//2,(H-im.shape[0])//2,min(1,(j+1)/7))
   yield c.convertScaleAbs(frame,alpha=min(1,(r['n']-1-j)/8))
  else:
   yield crop(im[:,:,:3],1+.09*(1-u if r['key']=='2' else u),.5,.38)

# Short main titles and optional kicker on the TV8 comparison sheets.
labels={
 6:('สอบสวนวิญญาณ','Question the souls'),7:('ทุกคดีมีสองด้าน','Every case has two sides.'),
 8:('เลือกสถานที่ลงทัณฑ์','Choose a place of punishment'),9:('ระดับความแรง','Set the intensity'),
 101:('นางวันทอง','Wanthong'),102:('ลิงเฒ่าแห่งเขาฮวยก๊วย','The Elder of Flower Fruit Mountain'),
 103:('หนูน้อยหมวกแดง','Little Red Riding Hood'),104:('คดีหลอกลวงด้วยเสียงปลอม','A stolen voice'),
 107:('กระทะทองแดง','Copper Cauldron'),108:('โลกันตนรก','Frozen Abyss'),
 109:('ร่วมสู้กับยมทูตประจำแต่ละดินแดน','Fight alongside each realm’s reapers'),
 105:('หอกวาลคีรี','Valkyrie’s Spear'),
 23:('หนุมาน','Hanuman'),25:('หงอคง','Wukong'),27:('มูซาชิ','Musashi'),
}
realms=[('สุวรรณภูมิ','Suvarnabhumi'),('บูรพา','The East'),('ปัจฉิม','The West'),('นรกเครือข่าย','Cyberhell')]
guards=[('กุมภัณฑ์','Kumphan'),('กวนอู','Guan Yu'),('แวน เฮลซิง','Van Helsing'),('WATSON-03','WATSON-03')]
arena=[('มิโนทอร์','Minotaur'),('เมดูซ่า','Medusa'),('มนุษย์ต่างดาว','Alien'),('หุ่นยนต์ยักษ์','Giant Robot'),('ธอร์','Thor'),('ลูซิเฟอร์','Lucifer')]
labels.update(enumerate(realms,10))
labels.update(enumerate(guards,18))
labels.update(enumerate(arena,30))
labels.update(dict.fromkeys(range(14,17),('ร่วมผจญภัยไปกับ ยามา','Join Yama on his journey')))
kickers={105:('ยามา','Yama')}
for i,(th,en) in enumerate(realms):
 kickers[101+i]=('เบื้องหลังวิญญาณแต่ละดวง','Every soul has a story')
 kickers[10+i]=('บริหารดินแดนแห่งนรก','Rule the realms of Hell')
 kickers[18+i]=('ผู้พิทักษ์'+th,'Guardian of '+en.replace('The ','the '))
