from contacts import *
from PIL import ImageFont
import cv2 as cv
import csv
solids=json.loads((d/'mesh.json').read_text())
pts=json.loads((d/'points.json').read_text())
cut=Path('tests/helpers/room-occlusion.py').read_text().split('def poses')[0]
exec(cut)
counts=[]
maps=Image.new('RGB',(2000,6*575),'#141825')
font=ImageFont.truetype('/System/Library/Fonts/Menlo.ttc',21)
for index,(k,r) in enumerate(now.items()):
 a,b,c=[mask(m[k]) for m in (old,rooms,now)]
 nc,labels=cv.connectedComponents(c,connectivity=4)
 assert nc==2 and not np.any(b*(1-c)),k
 x=xs[k];y=int(np.where(c[:,x])[0][-1]);h,w=c.shape
 shape=solids[k]
 raw=Image.new('L',(w,h))
 for obj in shape['solids']:
  for base in obj['bases']:
   ImageDraw.Draw(raw).polygon([(round(u),round(v-z)) for u,v,z in base],255)
 solid=np.asarray(raw)>0
 expanded=cv.dilate(solid.astype('uint8'),np.ones((5,11),'uint8'))
 assert not (expanded*c).any(),k
 assert not (a*(1-c)*(1-expanded)).any(),k
 assert expanded[y+1,x],(k,x,y)
 bg=Image.open(r['image'].split('?')[0]).convert('RGB')
 merged=bg.copy()
 hits=0
 for src in [r['front'],*r['depth']]:
  im=Image.open(src)
  merged.paste(im,mask=im.getchannel(3))
  if Path(src).stem in EDGES:
   for expected,ps in zip([255,0],EDGES[Path(src).stem]):
    for p in ps:
     assert im.getpixel(p)[3]==expected,(k,p)
     hits+=1
 diff=int((np.array(bg)!=np.array(merged)).any(axis=2).sum());assert not diff
 dat=[k,int(a.sum()),int(b.sum()),int(c.sum()),int((a*(1-c)).sum()),int((b*(1-c)).sum()),x+.5,y+.5,nc-1,diff,hits,len(pts[k])]
 counts.append(dat)
 # Show the entire floor comparison in survey coordinates.
 im=bg.resize((w,h));rgb=np.asarray(im).astype(float)
 rgb[solid]=rgb[solid]*.63+[65,4,11]
 rgb[b==1]=rgb[b==1]*.75+[8,26,48]
 rgb[(b==0)&(c==1)]=rgb[(b==0)&(c==1)]*.53+[14,106,86]
 rgb[(a==1)&(c==0)]=[255,142,0]
 im=Image.fromarray(rgb.astype('uint8'))
 pen=ImageDraw.Draw(im)
 pen.ellipse((x-6,y-6,x+6,y+6),outline='white',width=2)
 L,T=index%2*1000,index//2*575
 maps.paste(im,(L+(1000-w)//2,T+40))
 ImageDraw.Draw(maps).text((L+12,T+8),f'{k}     {w} x {h}    rail ({x+.5}, {y+.5})',font=font,fill='#eefbff')
pen=ImageDraw.Draw(maps)
for j,(text,col) in enumerate([('RM1 floor','#6699cf'),('RR1 additional floor','#30e4bb'),('Mesh solids','#b83f48'),('Pre-RM1 overlap with solid footprint','#ff8e00'),('Foot contact sample','#ffffff')]):
 pen.rectangle((1100,3030+54*j,1134,3064+54*j),fill=col)
 pen.text((1160,3030+54*j),text,font=font,fill='#edfaff')
maps.save(d/'walk-survey.jpg',quality=93)
with open(d/'walk.csv','w') as f:
 writer=csv.writer(f)
 writer.writerow('key pre_rm1 head rr1 lost_pre_solid lost_head x y components changed_bg_pixels edge_probes positions'.split())
 writer.writerows(counts)
print(np.array([r[1:] for r in counts]).sum(0))
