import csv,json,math,subprocess,hashlib
import numpy as np
from pathlib import Path
from PIL import Image
D=Path(__file__).parent
scene=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
 import {courtyard as c} from './src/route-blockout/courtyard-cyberhell.js';
 import {mesh} from './src/route-blockout/mesh.js';
 import {baked,cover} from './src/route-blockout/courtyard-cyberhell-baked.js';
 console.log(JSON.stringify({c,model:mesh(c),baked,cover}));
"""]))
patch=scene['baked']
atlas=np.asarray(Image.open(patch['atlas']).getchannel('A'))
print('lossless WebP mask',atlas.shape[::-1],Path(patch['atlas']).stat().st_size,'bytes',len(patch['layers']),'objects')
W,H=1672,941
walk=np.zeros((H,W),bool)
for y,row in enumerate(patch['spans']):
 for x,r in zip(row[::2],row[1::2]):walk[y,x:r]=1
# Exact intersection between a foot rectangle and each edge of every base.
# Any rectangle wholly enclosed in a solid is covered by the tests' containment check.
rx,ry=scene['c']['foot']
for offset in [0,.5]:
 Y,X=np.nonzero(walk[::4,::4]);X=X*4+offset;Y=Y*4+offset
 hits=[]
 for obj in scene['model']['solids']:
  for base in obj['bases']:
   for (u,v,_),(a,b,_) in zip(base,base[1:]+[base[0]]):
    q=(X>min(u,a)-rx)&(X<max(a,u)+rx)&(Y>min(v,b)-ry)&(Y<max(v,b)+ry)
    # Project both rectangles and the edge on the normal of the edge.
    q&=np.abs((X-u)*(b-v)-(Y-v)*(a-u)) < abs(b-v)*rx+abs(a-u)*ry-1e-7
    hits.extend((obj['id'],x,y) for x,y in zip(X[q],Y[q]))
 print('foot',offset,'samples',len(X),'edge overlaps',len(hits),hits[:6])
 assert not hits
assert all('ERROR' not in (D/f'{p}.log').read_text() for p in ('before','after','motion','empty'))
for k in [1,2]:
 motion=json.loads((D/f'motion-{k}.json').read_text())
 assert len(motion)==14 and all(m['distance']<1e-6 and m['steps']<1000 for m in motion)
 print('pointer',k,len(motion),sum(m['steps'] for m in motion),'steps')
 assert (D/f'empty-before-{k}.webp').read_bytes()==(D/f'empty-after-{k}.webp').read_bytes()
images={}
for phase in ('before','after'):
 rows=json.loads((D/f'{phase}-1.json').read_text())
 images[phase]=rows
 check=json.loads((D/f'{phase}-2.json').read_text())
 assert len(check)==len(rows)==len((D/'spotlist').read_text().splitlines())
 for a,b in zip(rows,check):
  for field in ('target','pos','alpha'):assert a[field]==b[field],(a,b)
 print(phase,'DPR 1 and 2 match',len(rows),'cases')
print('same stance',sum(a['pos']==b['pos'] for a,b in zip(*images.values())))
masks=[]
for p in patch['layers']:
 x,y,w,h=[p[k] for k in ('x','y','w','h')]
 a,b=p['source']
 m=atlas[b:b+h,a:a+w]
 if 'stripDepth' in p:
  s=p['stripDepth']
  depths=np.repeat(s['depths'],int(s['unit']))[:w] if s['unit']>=1 else np.array(s['depths'])[::2][:w]
 else:depths=np.full(w,p['depth'])
 masks.append((p['id'],x,y,m,depths))
def occupied(x,y):
 l=int(x)-11;t=int(y)-55;r=l+23;b=t+51
 hits=[];band=np.zeros((51,23),np.uint8)
 for name,u,v,m,d in masks:
  x1=max(l,u);x2=min(r,u+m.shape[1]);y1=max(t,v);y2=min(b,v+m.shape[0])
  if x1>=x2 or y1>=y2:continue
  region=m[y1-v:y2-v,x1-u:x2-u]*(d[x1-u:x2-u]>=y)
  if np.any(region):
   hits.append(name)
   band[y1-t:y2-t,x1-l:x2-l]|=region
 return np.mean(band)/255,','.join(hits)
with open(D/'spots.csv','w') as f:
 w=csv.writer(f);w.writerow(['id','spot','request x','request y','before x','before y','after x','after y','overlay','coverage %','masks'])
 for i,(a,b) in enumerate(zip(*images.values()),1):
  x,y=b['pos'];amount,parts=occupied(x,y)
  w.writerow([i,a['label'],*a['target'],*np.round(a['pos'],1),*np.round(b['pos'],1),b['alpha'],round(100*amount,1),parts])
  if b['alpha'] or i in [41,49,50,51]: print(i,b['label'],round(amount*100,1),b['alpha'],parts)
