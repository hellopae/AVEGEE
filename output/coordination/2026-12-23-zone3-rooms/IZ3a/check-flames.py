from pathlib import Path
from PIL import Image
import numpy as np, ast
d=Path(__file__).parent
for k in ['sala','krata','tarang','ngiw','lokan']:
 points=ast.literal_eval((d/(k+'.fire')).read_text().split('points:')[1].strip().rstrip(',}').replace('true','True'))
 im=Image.open(d/k/'motion.jpg')
 assert im.height==len(points)*320 and im.width==960
 changes=[]
 for i,(_,_,w,h,*args) in enumerate(points):
  a=np.array(im.crop((0,320*i,960,320*i+320)),dtype='int16').reshape(2,160,4,240,3).transpose(0,2,1,3,4).reshape(8,160,240,3)
  v=a[:,45:115,96:144]
  change=(np.ptp(v,axis=0).max(axis=2)>32).sum()
  changes.append(int(change))
 print(k,len(points),'centres with range >32',changes,'minimum',min(changes))
