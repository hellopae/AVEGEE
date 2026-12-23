import ast
import sys,re,json,cv2 as cv
import numpy as np
from PIL import Image
from pathlib import Path
D=Path(__file__).parent;k=sys.argv[1]
im=Image.open(D/(k+'.png')).convert('RGB')
s=(D/(k+'.fire')).read_text().split('tile:')[1].split(',points:')
W,H,A=json.loads(s[0])
points=ast.literal_eval(s[1].replace("'",'"').strip().rstrip(',}').replace('true','True'))
sheet=np.zeros((2*H,W*len(points),4),'uint8')
proof=Image.new('RGB',(W*min(6,len(points)),H*3*((len(points)+5)//6)))
for i,(u,v,fw,fh,depth,*wide) in enumerate(points):
 crop=np.array(im.crop((u-W//2,v-A,u+W//2,v-A+H)))
 r,g,b=crop.astype('int16').transpose(2,0,1)
 y,x=np.mgrid[-A:H-A,-W//2:W//2]
 rx=fw*.85;ry=fh*1.713
 fire=(r>182)&(r-b>51)&(g>52)|(r>246)&(g>168)
 region=((x/(rx*.92))**2+((y+ry*.25)/(ry*.98))**2<1)&(y<2)
 m=region&fire
 rim=(y>=(4-4*(x/rx)**2))&(abs(x)<rx)&(y<11)&(r<247)
 if k=='krata' and i<3:
  region=(abs(x)<rx)&(y<5)&(y>-ry)
  m=region&fire
  rim=(abs(x)<rx+8)&((y>=-1)&(y<=13)|(y<-25)&(y>-38))
 if k=='krata' and i==3:
  region=(abs(x)<rx)&(y<5)&(y>-ry)
  m=region&fire
  rim=(abs(x)<34)&(y>=-45)&(y<17)&((g<94)|(y>4+x*.25)|(y<-37+x*x*.024))
 if k=='tarang' and wide and wide[-1] is True:
  m=(b>170)&(g>106)&(abs(x)<12)&(y<1)&(y>-34)
  rim=(abs(x)<10)&(y>1)&(y<9)
 m=cv.dilate(m.astype('uint8'),None,iterations=2)&~rim.astype('uint8')
 fixed=cv.inpaint(crop,m,4,cv.INPAINT_TELEA)
 if k=='krata' and i<4:
  fixed=np.minimum(crop,np.array([170,56,12],dtype='uint8'))
 alpha=cv.GaussianBlur(cv.dilate(m,None,iterations=1).astype(float),(7,7),1.25)
 alpha[rim]=0
 j=i*W
 sheet[:H,j:j+W,:3]=fixed
 sheet[:H,j:j+W,3]=np.round(alpha*255)
 sheet[H:,j:j+W,:3]=crop
 sheet[H:,j:j+W,3]=rim*255
 for n,bmp in enumerate([crop,(crop*(1-alpha[:,:,None])+fixed*alpha[:,:,None]).astype('uint8'),crop*rim[:,:,None]]):
  proof.paste(Image.fromarray(bmp),((i%6)*W,(i//6*3+n)*H))
if k=='tarang':
 cold=np.array(Image.open('img/rooms-wide/asia-tarang-wisps-v1.webp').crop((0,64,960,184)))
 sheet=np.pad(sheet,((0,120),(0,0),(0,0)))
 sheet[-120:,:960]=cold
Image.fromarray(sheet).save('img/rooms-wide/west-'+k+'-hearths-v1.webp',lossless=True,method=6)
proof.resize((proof.width*2,proof.height*2),0).save(D/(k+'-fires.png'))
