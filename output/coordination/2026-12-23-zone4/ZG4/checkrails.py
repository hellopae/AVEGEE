from overlay import *
import numpy as np
from PIL import ImageDraw
pieces=[p for p in patch['layers'] if 'stripDepth' in p]
sheet=[]
for i,p in enumerate(pieces):
 m=np.array(mask([p])); a=np.array(back)
 x=np.arange(p['x'],p['x']+p['w']);y=m[:,x].argmax(axis=0)
 r=(np.arange(24)[:,None]-11+y[None,:]).clip(0,940)
 pix=a[r,x];sel=m[r,x]>0
 b=pix.copy()
 pix[sel]=pix[sel]*.55+np.array([255,0,150])*.45
 panel=Image.fromarray(np.vstack([b,pix])).resize((len(x)*8,384),Image.Resampling.NEAREST)
 sheet.append((panel,p['id']))
for i in range(0,len(sheet),8):
 im=Image.new('RGB',(2016,4*410))
 for j,(p,id) in enumerate(sheet[i:i+8]):
  x=(j%2)*1010;y=(j//2)*410
  im.paste(p,(x,y+22));ImageDraw.Draw(im).text((x,y),id,fill='white',font_size=17)
 im.save(d/f'rails-{i//8}.webp',lossless=True,method=0)
walk=np.array(walk)>0
for phase in ['before','after']:
 a=np.array(Image.open(d/f'light-{phase}.webp'))@np.array([.2126,.7152,.0722]);y,x=np.indices(a.shape)
 print(phase, 'walk',a[walk].mean(),'bottom',a[walk&(y>500)&(x>500)&(x<1172)].mean(),'top',a[walk&(y<410)&(x>500)&(x<1172)].mean(),'foot',a[walk&(np.hypot(x-836,1.45*(y-762))<80)&(np.hypot(x-836,1.45*(y-762))>35)].mean())
