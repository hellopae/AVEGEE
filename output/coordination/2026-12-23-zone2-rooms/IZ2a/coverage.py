from pathlib import Path
import numpy as np
from PIL import Image,ImageChops
import cv2 as cv,subprocess,json
cv.setNumThreads(1)
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {asiaRoomFloors as floors} from './src/route-blockout/rooms-baked.js';
import {asiaRooms,roomCuts} from './src/route-blockout/rooms.js';
import {YAMA_POSES} from './src/yama-pose-assets.js';
import {characterScale} from './src/character-scale.js';
let rooms={};
for(let [k,f] of Object.entries(floors)){
 rooms[k]={...f,targets:asiaRooms[k].fades,cuts:roomCuts(k,'asia')};
}
console.log(JSON.stringify({rooms,book:YAMA_POSES.asia.book,h:.13*characterScale('yama')*535}))
"""]))
# Recreate both sides and the rear of the idle pose with the same offsets as tests/helpers/room-occlusion.py.
def prep(clip):
 book=data['book']
 sheet=Image.open(book['src']).getchannel('A')
 scale=4*data['h']
 pose=Image.new('L',(192,256))
 for part in book['clips'][clip][0]:
  u,v,w,h,x,y,p,q,dx,dy,angle=(part+[0,0,0])[:11]
  tile=sheet.crop((u,v,u+w,v+h)).resize((round(p*scale),round(q*scale)))
  layer=Image.new('L',pose.size)
  at=96+dx*scale,240+dy*scale
  layer.paste(tile,(round(at[0]+x*scale),round(at[1]+y*scale)))
  if angle: layer=layer.rotate(-angle,center=at)
  pose=ImageChops.lighter(pose,layer)
 t=np.asarray(pose.resize((48,64),Image.Resampling.BOX),dtype='float32')
 return t/t.sum()
poses=[prep('idle-'+d) for d in ['up','right','left','down']]
for k,f in data['rooms'].items():
 rows=json.loads(f['bands'][0]);walk=np.zeros((535,1000),bool)
 for (y,spans),(end,_) in zip(rows,rows[1:]+[[535,[]]]):
  for a,b in zip(spans[::2],spans[1::2]):walk[y:end,a:b]=True
 for layer,kind in f['targets'].items():
  path=f['cuts'][layer]
  alpha=np.asarray(Image.open(path).getchannel('A').resize((1000,535),Image.Resampling.BOX),dtype='float32')/255
  seen=walk.copy();seen[f['depth'][path]:]=False
  enter=np.zeros_like(walk)
  for y,(spans,_) in json.loads(f['fades'].get(path,{}).get('rows','{}')).items():
   for a,b in zip(spans[::2],spans[1::2]):enter[int(y),a:b]=True
  scores=np.stack([cv.filter2D(alpha,-1,pose,anchor=(24,60),borderType=cv.BORDER_CONSTANT) for pose in poses])
  high=scores.max(0)
  z=high*(seen&~enter)
  y,x=np.unravel_index(z.argmax(),z.shape)
  print(k,layer,'max',round(float((high*seen).max()),3),'max nonfade',round(float(z.max()),3),'at',int(x),int(y),'min trigger',round(float(scores.mean(0)[enter].min()),3) if enter.any() else '-')
