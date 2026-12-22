from PIL import Image,ImageDraw
import numpy as np,json,sys
from pathlib import Path
d=Path(__file__).parent
rooms=json.loads((d/'current.mjs').read_text().split(' = ')[1].strip(';\n'))
def load(k):
 r=rooms[k];bg=Image.open(r['image'].split('?')[0]).convert('RGB')
 return bg,Image.open(r['front']).convert('RGBA')
if __name__=='__main__':
 for k,r in rooms.items():
  bg,f=load(k);print(k,bg.size,f.getbbox())
  out=Image.new('RGB',f.size,'#36a7ab');out.paste(f,mask=f.getchannel(3))
  w,h=f.size
  for el in r['depth']:
   im=Image.open(el)
   out.paste(im,mask=im.getchannel(3))
  out.crop((0,int(h*.25),w,h)).resize((870,350)).save(d/(k+'.jpg'),quality=95)
