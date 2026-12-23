from pathlib import Path
from PIL import Image
import cv2 as cv,numpy as np
import sys
D=Path(__file__).parent
k=sys.argv[1];folder=Path('img/rooms-wide')
im=Image.open(folder/'asia-dab.webp' if k=='dab' else 'img/food-art/interior.webp').convert('RGB')
points={'dab':[(1687,527),(107,475),(134,473),(145,469),(154,465)],'canteen':[(610,222)]}[k]
out=Image.new('RGBA',(96*len(points),160))
for i,(x,y) in enumerate(points):
 a=np.array(im.crop((x-48,y-58,x+48,y+22)))
 yy,xx=np.mgrid[:80,:96]
 r,g,b=a.astype('int16').transpose(2,0,1)
 if k=='dab' and not i:
  m=((r>175)&(g>63)&(abs(xx-48)<np.minimum(21,(yy+1)*.35))&(yy>=16)&(yy<=59))
  m=cv.dilate(m.astype('uint8'),None,iterations=2)
  patch=Image.fromarray(cv.inpaint(a,m,5,cv.INPAINT_TELEA))
  patch.putalpha(Image.fromarray(cv.GaussianBlur(m*255,(5,5),1)))
 elif k=='canteen':
  m=((yy>48)&(yy<62)&(abs(xx-48)<13)&(g>38)&(r>126))
  patch=Image.new('RGBA',(96,80),(134,31,5))
  patch.putalpha(Image.fromarray(m.astype('uint8')*242))
  trim=Image.fromarray(a)
  rim=((yy>58+(xx-48)*.34)|(yy<47+(xx-48)*.34))&(abs(xx-48)<14)&(abs(yy-57)<11)
  trim.putalpha(Image.fromarray(rim.astype('uint8')*255))
  out.paste(trim,(i*96,80))
 else:
  rx=[0,7,6,3,3][i];ry=[0,5,7,6,5][i]
  m=((r>202)&(g>100)&(abs(xx-48)<=rx)&(yy>58-2*ry)&(yy<=58))
  patch=Image.new('RGBA',(96,80),(175,56,11))
  patch.putalpha(Image.fromarray(m.astype('uint8')*214))
  trim=Image.fromarray(a)
  trim.putalpha(Image.fromarray(((~m)&(abs(xx-48)<rx+4)&(yy>=55-ry*2)&(yy<=61)).astype('uint8')*255))
  out.paste(trim,(i*96,80))
 out.paste(patch,(i*96,0))
out.save(folder/f'asia-{k}-hearths-v1.webp',lossless=True)
