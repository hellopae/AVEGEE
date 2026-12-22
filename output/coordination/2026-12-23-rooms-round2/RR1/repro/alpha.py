from compare import *
import cv2 as cv
files=sorted(Path('img/rooms-wide').glob('th-*-v4.webp'))
o=Image.new('RGB',(1520,2600),'#1d2131');pen=ImageDraw.Draw(o)
j=0
for p in files:
 if p.as_posix() not in [src for r in now.values() for src in [r['front'],*r['depth']]]:continue
 im=Image.open(p)
 tile=Image.new('RGB',im.size,'#00ad98');tile.paste(im,mask=im.getchannel(3))
 a=np.asarray(im)[:,:,3]
 n,lab,stat,_=cv.connectedComponentsWithStats(a)
 print(p.stem,n-1,sorted(stat[1:].tolist(),key=lambda x:-x[-1])[:8])
 tile=tile.crop(im.getbbox());tile.thumbnail((753,265))
 x,y=j%2*760,j//2*285;pen.text((x,y),p.stem);o.paste(tile,(x,y+16));j+=1
o.save(d/'alphas.jpg',quality=95)
