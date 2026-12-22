import json,subprocess,numpy as np
from PIL import Image
s=json.loads(subprocess.check_output(['node','--input-type=module','-e','import {BORDER12_REDRAW as r} from "./src/frontier-layout-th-asia.js";console.log(JSON.stringify(r.scenery))']))
a=Image.new("RGB",(5016,2823))
for t in s['tiles']:a.paste(Image.open(t['src']),(t['x']*3,t['y']*3))
for t in s['layers']:
 if 'tree' in t['src']:continue
 x,y,w,h=[t[k]*3 for k in ('x','y','w','h')]
 i=np.array(Image.open(t['src']).convert('RGBA'))
 v=np.array(a.crop((x,y,x+w,y+h)))
 if i.shape[:2]!=v.shape[:2]:print(t['src'],i.shape,v.shape);continue
 mask=i[:,:,3]>0
 dif=np.abs(v.astype(float)-i[:,:,:3])[mask]
 print(t['src'].split('/')[-1],np.count_nonzero(mask),np.any(dif,axis=1).sum(),round(dif.mean(),3),dif.max())
