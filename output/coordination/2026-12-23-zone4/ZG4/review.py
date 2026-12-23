from overlay import *
import numpy as np
A=np.array(back)
out=Image.new('RGB',(1880,1820))
l=t=0
for p in patch['layers']:
 if not 'stripDepth' in p:continue
 m=np.array(mask([p]))
 x=np.arange(p['x'],p['x']+p['w']);y=m[:,x].argmax(axis=0)
 r=np.arange(-8,8)[:,None]+y[None,:]
 pix=A[r,x];sel=m[r,x]>0
 pix[sel]=pix[sel]*.55+np.array([255,0,150])*.45
 a=Image.fromarray(pix).resize((len(x)*8,128),Image.Resampling.NEAREST)
 if l+a.width>out.width:t+=155;l=0
 ImageDraw.Draw(out).text((l,t),p['id'],font_size=15)
 out.paste(a,(l,t+21));l+=a.width+10
print(t+155)
out.crop((0,0,out.width,t+155)).save(d/'rims8.webp',lossless=True,method=0)
