from pathlib import Path
from PIL import Image
import cv2 as cv,numpy as np
D=Path(__file__).parent
f=Path('img/rooms-wide')
im=np.array(Image.open(f/'asia-tarang.webp').convert('RGB'))
a=[(597,65),(763,65),(959,65),(1126,65),(597,202),(763,202),(959,202),(1126,202),(593,352),(762,352),(960,352),(1129,352),(692,411),(861,411),(1029,411),(1424,310),(1550,344),(1519,337)]
sheet=np.zeros((184,960,4),'uint8')
check=Image.new('RGB',(48*9,64*4))
for i,(u,v) in enumerate(a):
 crop=im[v-46:v+18,u-24:u+24].copy()
 r,g,b=crop.transpose(2,0,1).astype(float)
 yy,xx=np.mgrid[-46:18,-24:24]
 if i<15:m=(abs(xx)<10)&(yy<1)&(yy>-35)&(b>197)&(g>156)
 else:m=(abs(xx)<7)&(yy<1)&(yy>-19)&(r>209)&(g>75)
 m=cv.dilate(m.astype('uint8'),None,iterations=1)
 fixed=cv.inpaint(crop,m,3,cv.INPAINT_TELEA)
 alpha=cv.GaussianBlur(cv.dilate(m,None,iterations=1).astype(float),(5,5),.85)
 j=i*48
 sheet[:64,j:j+48,:3]=fixed
 sheet[:64,j:j+48,3]=np.round(alpha*255)
 check.paste(Image.fromarray(crop),(j%432,i//9*128))
 check.paste(Image.fromarray((crop*(1-alpha[:,:,None])+fixed*alpha[:,:,None]).astype('uint8')),(j%432,i//9*128+64))
# Use original RR3 narrow strip with cold palette, same frame registration.
strip=np.array(Image.open(f/'th-flames-v1.webp').crop((0,576,960,696)))
r,g,b,alpha=strip.transpose(2,0,1).astype(float)
sheet[64:]=np.stack([b*.95,g*.6+r*.4,r,alpha],axis=-1).astype('uint8')
Image.fromarray(sheet).save(f/'asia-tarang-wisps-v1.webp',lossless=True,method=6)
check.resize((864,512),0).save(D/'cold.png')
