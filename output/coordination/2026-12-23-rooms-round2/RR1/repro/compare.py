from look import *
def mask(r):
 a=np.zeros((r['height'],r['width']),np.uint8)
 for i,band in enumerate(r['bands']):
  rows=json.loads(band)
  for j,(off,row) in enumerate(rows):
   n=rows[j+1][0] if j+1<len(rows) else r['step']
   for x,y in zip(row[::2],row[1::2]):a[i*r['step']+off:i*r['step']+n,x:y]=1
 return a
def read(path):
 return json.loads(path.read_text().split(' = ')[1].strip(';\n'))
now=read(Path('src/route-blockout/rooms-baked.js'))
old=read(d/'pre.mjs')
if __name__=='__main__':
 import cv2
 for k in rooms:
  a,b,c=[mask(r[k]) for r in [old,rooms,now]]
  print(k,a.sum(),b.sum(),c.sum(),(a*(1-c)).sum(),(b*(1-c)).sum(),cv2.connectedComponentsWithStats(a*(1-c),connectivity=4)[2][1:].tolist()[:10])
