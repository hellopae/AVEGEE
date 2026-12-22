import json,subprocess,sys
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
D=Path(__file__).parent
k=sys.argv[1]
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {wideStationRoom} from './src/room-art-assets.js';
import {asiaRooms} from './src/route-blockout/rooms.js';
import {mesh} from './src/route-blockout/mesh.js';
import {roomBlockout} from './src/route-blockout/room-floor.js';
import {onRoomFloor} from './tests/helpers/room-floor.mjs';
const k=process.argv[1],room=wideStationRoom('asia',k),plan=roomBlockout('asia',k,room.image,'?blockout=1');
let old=[];
for(let y=0;y<535;y++){
 let row=[],last=false;
 for(let x=0;x<1000;x++){
   const v=onRoomFloor(room.walk,[(x+.5)/1000,(y+.5)/535]);
   if(v!==last)row.push(x);
   last=v;
 }
 old.push(row);
}
console.log(JSON.stringify({room,old,...mesh(asiaRooms[k]),rows:plan.rows,fades:Object.keys(plan.fades||{})}))
""",k]))
dest=D/k;dest.mkdir(exist_ok=True)
room=data['room']; im=Image.open(room['image']).convert('RGB')
print(room,data['fades'])
def mask(rows):
 a=np.zeros((535,1000),bool)
 for y,row in enumerate(rows):
  for x,v in zip(row[::2],row[1::2]):a[y,x:v]=True
 return a
old=mask(data['old']);now=mask(data['rows'])
base=Image.new('L',(1000,535));bd=ImageDraw.Draw(base)
for obj in data['solids']:
 for poly in obj['bases']:
  bd.polygon([(a,b)for a,b,c in poly],255)
solid=np.array(base)>0
print('old',old.sum(),'new',now.sum(),'lost',(old&~now).sum())
overlay=np.zeros((535,1000,4),'uint8')
overlay[now]=(47,232,174,70)
overlay[now&~old]=(76,209,244,90)
overlay[~now&old]=(255,15,64,145)
overlay[solid&~old]=(255,175,35,85)
over=Image.fromarray(overlay).resize(im.size,0)
im.paste(over,mask=over)
dr=ImageDraw.Draw(im)
for name,at in [('me',room['me']),('act',room['act']),('crew',room['crew']),('train',room['training']),('exit',[.5,.96])]+[(str(i),v)for i,v in enumerate(room['souls'])]:
 if not at:continue
 u,v=at
 print(name,at,now[int(v*535),int(u*1000)])
 x,y=round(u*im.width),round(v*im.height)
 dr.ellipse((x-6,y-6,x+6,y+6),'white' if now[int(v*535),int(u*1000)] else 'red','black')
 dr.text((x-9,y+8),name,fill='white',stroke_width=2,stroke_fill='black')
for x,y in json.loads((D/(k+'.points')).read_text()):
 x,y=x*im.width/1000,y*im.height/535
 dr.ellipse((x-6,y-6,x+6,y+6),outline='#ffff30',width=2)
im.save(dest/'walk-after.jpg',quality=96,subsampling=0)
im.resize((1000,535)).save(dest/'walk.png')
