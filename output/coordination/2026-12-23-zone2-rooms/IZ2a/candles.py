from pathlib import Path
from PIL import Image
import cv2 as cv,numpy as np
D=Path(__file__).parent
f=Path('img/rooms-wide')
im=np.array(Image.open(f/'asia-ngiw.webp').convert('RGB'))
out=Image.new('RGBA',(64,32))
for i,(x,y) in enumerate([(630,264),(1134,285)]):
 a=im[y-20:y+12,x-16:x+16]
 yy,xx=np.mgrid[:32,:32]
 mask=((a[:,:,0]>190)&(a[:,:,1]>109)&(abs(xx-16)<5)&(yy>=8)&(yy<=20)).astype('uint8')
 m=cv.dilate(mask,None,iterations=1)
 p=Image.fromarray(cv.inpaint(a,m,3,cv.INPAINT_TELEA))
 p.putalpha(Image.fromarray(cv.GaussianBlur(m*255,(5,5),.8)))
 out.paste(p,(i*32,0))
out.save(f/'asia-ngiw-candles-v1.webp',lossless=True)
