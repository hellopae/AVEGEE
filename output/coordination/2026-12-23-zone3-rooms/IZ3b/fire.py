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
 ember=(r>224)&(g>120)&(r-b>85)|(r>245)&(g>207)
 # restrict first pass to luminous tongues only, avoid glowing posts
 m=ember&(abs(x)<rx*.78)&(y<2)&(y>-ry*1.18)
 rim=(y>=(4-4*(x/rx)**2))&(abs(x)<rx)&(y<11)
 if k=='canteen':
  m=(y>=-9)&(y<=1)&(abs(x)<=12)&(g>45)&(r>159)
  rim=((y>x*.34)|(y<-11+x*.34))&(abs(x)<14)&(abs(y+1)<11)
 if k=='tea':
  m=(r>=226)&(r-b>130)&(abs(x)<28)&(y<=1)&(y>-65) | m
  rim=(abs(x)<=46)&(y>=-2+abs(x)*.22)&(y<19)&((g<110)|(y>6))
 fixed=crop.copy()
 fixed[m]=[184,73,20]
 alpha=m.astype(float)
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
