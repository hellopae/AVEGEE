import json, subprocess,os,csv
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
D=Path(__file__).parent
s=json.loads(subprocess.check_output(['node','--input-type=module','-e','import {BORDER12_REDRAW as r} from "./src/frontier-layout-th-asia.js";console.log(JSON.stringify(r.scenery))']))
a=Image.new("RGB",(5016,2823))
for t in s['tiles']:a.paste(Image.open(t['src']),(t['x']*3,t['y']*3))
patches=json.loads(open('src/route-blockout/baked.js').read().split(' = ',1)[1].split(';')[0])
rows=[]
for patch in patches[5:]:
 for l in patch['layers']:
  if not l.get('stripDepth'):continue
  alpha=Image.open(l['src']).getchannel('A')
  for i in range(0,l['w']//38+1):
   u=int((i+.5)*l['w']/(1+l['w']//38))
   v=alpha.crop((3*u,0,3*u+1,alpha.height)).getbbox()
   if not v:continue
   x,y=3*(l['x']+u),l['y']*3+v[1]
   rows.append((l['id'],x,y))
out=Image.new("RGB",(1200,110*((len(rows)+9)//10)))
d=ImageDraw.Draw(out)
for i,(name,x,y) in enumerate(rows):
 u,v=(i%10)*120,(i//10)*110
 out.paste(a.crop((x-58,y-44,x+58,y+44)),(u,v))
 for z in range(-4,5):
  color='#00ffff' if not z else '#00aaee'
  d.line((u+58-6,v+44+z*9,u+58-3,v+44+z*9),color)
  d.line((u+58+3,v+44+z*9,u+58+6,v+44+z*9),color)
 d.text((u,v+90),f'{i} {x//3},{y/3:.1f}')
out.save(D/'fit.webp',lossless=True)
for i,(name,x,y) in enumerate(rows): print(i,name,x//3,round(y/3,1))
import numpy as np
with open(D/'fit.csv','w') as f:
 w=csv.writer(f)
 w.writerow(['index','piece','x','top','bright edge','delta','strength'])
 for i,(name,x,y) in enumerate(rows):
  q=np.array(a.crop((x-1,y-30,x+2,y+31)),dtype=float).mean(axis=(1,2))
  diff=np.convolve(q,[1,1,1,-1,-1,-1],mode='valid')/3
  at=np.argmax(diff[5:-5])+5
  yy=y+at+3-30
  w.writerow([i,name,x//3,round(y/3,2),round(yy/3,2),round((y-yy)/3,2),round(diff[at])])
