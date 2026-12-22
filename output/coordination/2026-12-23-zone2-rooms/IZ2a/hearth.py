from pathlib import Path
from PIL import Image
import numpy as np,cv2 as cv
D=Path(__file__).parent
f=Path('img/rooms-wide')
im=np.array(Image.open(f/'asia-krata.webp').convert('RGB'))
# Retain the copper relief, smouldering coals and the iron grate.
sheet=np.zeros((160,640,4),'uint8')
check=Image.new('RGB',(640,160))
for i,(u,v) in enumerate([(634,253),(858,253),(1082,253),(1350,553)]):
 crop=im[v-44:v+36,u-80:u+80].copy()
 r,g,b=crop.transpose(2,0,1).astype(float)
 yy,xx=np.mgrid[-44:36,-80:80]
 if i==3:
  m=((xx/28)**2+((yy+1)/22)**2<1)&(r>191)&(g>52)&(yy<10)
 else:
  m=(abs(xx)<69)&(yy<1)&(yy>-36)&(r>212)&(g>49)&(g>1.5*b)
  m&=~((abs(xx)<17)&(yy<-4))
 m=cv.dilate(m.astype('uint8'),None,iterations=2)
 fixed=cv.inpaint(crop,m,4,cv.INPAINT_TELEA)
 a=cv.GaussianBlur(cv.dilate(m,None,iterations=1).astype(float),(7,7),1.3)
 j=i*160
 sheet[:80,j:j+160,:3]=fixed
 sheet[:80,j:j+160,3]=np.round(a*255)
 if i<3:
  # Original horizontal and vertical bars overlay the moving fire.
  rail=(abs(xx)<72)&(yy>=1)&(yy<=29)&((yy<11)|(r<164)&(g<90))
  sheet[80:,j:j+160,:3]=crop
  sheet[80:,j:j+160,3]=rail*255
 check.paste(Image.fromarray(crop),(j,0))
 check.paste(Image.fromarray((crop*(1-a[:,:,None])+fixed*a[:,:,None]).astype('uint8')),(j,80))
Image.fromarray(sheet).save(f/'asia-krata-hearths-v1.webp',lossless=True,method=6)
check.resize((1280,320),0).save(D/'hearths.png')
