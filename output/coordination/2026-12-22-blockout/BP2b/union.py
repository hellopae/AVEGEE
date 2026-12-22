from PIL import Image
import numpy as np,json
s=open('src/route-blockout/baked.js').read()
data=json.loads(s.split(' = ',1)[1].split(';')[0])
cover=json.loads(s.split('const cover = ')[1].split(';')[0])
layers=[]
for p in data:
 for l in p['layers']+p.get('retained',[]):
  left,top,w,h=[l[k] for k in ('x','y','w','h')]
  mask=np.array(Image.open(l['src']).getchannel('A').resize((w,h),Image.Resampling.BOX))
  if 'stripDepth' in l:
   strip=l['stripDepth']
   z=np.array(strip['depths'])[np.floor((np.arange(w)+.5)/strip['unit']).astype(int)]
  else:z=np.full(w,l['depth'])
  layers.append((l.get('id',l['src'].split('/')[-1]),left,top,w,h,mask,z))
def score(x,y):
 stack=[];names=[]
 for name,l,t,w,h,a,z in layers:
  x1,x2=max(l,x-5),min(l+w,x+6)
  y1,y2=max(t,y-27),min(t+h,y-2)
  if x2<=x1 or y2<=y1:continue
  cut=np.zeros((25,11),dtype=np.uint8)
  cut[y1-y+27:y2-y+27,x1-x+5:x2-x+5]=a[y1-t:y2-t,x1-l:x2-l]*(z[x1-l:x2-l]>=y)
  if cut.max():
   names.append(name)
   stack.append(cut)
 both=np.max(stack,axis=0).mean()/255 if stack else 0
 return round(both,3),dict(zip(names,[round(float(c.mean())/255,3) for c in stack]))
for x,y in [(386,512),(736,425),(913,221),(1068,342),(1006,323),(553,546),(1190,410),(550,573),(998,323)]:print(x,y,score(x,y))
for y,(enter,stay) in enumerate(cover):
 for u,v in zip(enter[::2],enter[1::2]):
  for x in range(u,v):
   both,parts=score(x,y)
   if both>=.61 and max(parts.values())<.49:
    print('union',x,y,both,parts);quit()
