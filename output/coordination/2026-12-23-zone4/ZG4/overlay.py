from PIL import Image,ImageDraw,ImageFont,ImageChops
from pathlib import Path
import json
d=Path(__file__).parent
patch=json.loads(Path('src/route-blockout/courtyard-cyberhell-baked.js').read_text().splitlines()[1].split(' = ')[1][:-1])[0]
back=Image.open('img/frontier-courtyards/cyberhell/courtyard.webp').convert('RGB')
atlas=Image.open(patch['atlas']).getchannel('A')
walk=Image.new('L',back.size)
for y,row in enumerate(patch['spans']):
 for x,r in zip(row[::2],row[1::2]):walk.paste(100,(x,y,r,y+1))
def mask(layers):
 m=Image.new('L',back.size)
 for p in layers:
  x,y,w,h=p['x'],p['y'],p['w'],p['h'];u,v=p['source']
  box=x,y,x+w,y+h
  m.paste(ImageChops.lighter(m.crop(box),atlas.crop((u,v,u+w,v+h))),box)
 return m
def zoom(name,box,layers):
 m=mask(layers)
 a=back.crop(box);b=a.copy()
 b.paste((255,15,131),(0,0,*a.size),m.crop(box).point(lambda x:x*.55))
 w,h=a.size
 out=Image.new('RGB',(w,2*h+1),'black')
 out.paste(a);out.paste(b,(0,h+1))
 out.resize((w*8,(2*h+1)*8),Image.Resampling.NEAREST).save(d/(name+'.webp'),lossless=True,method=0)
if __name__=='__main__':
 img=back.copy()
 img.paste((16,255,121),(0,0,*back.size),walk)
 copies=[img.copy(),img]
 copies[1].paste((255,0,160),(0,0,*back.size),mask(patch['layers']).point(lambda a:.6*a))
 for im,name in zip(copies,['walk-after.jpg','survey.webp']):
  draw=ImageDraw.Draw(im,'RGBA')
  font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',14)
  for i in range(0,1672,200):
   draw.line((i,0,i,941),fill='white')
   draw.text((i+2,1),str(i),font=font,fill='white',stroke_width=2,stroke_fill='black')
   if 0<i<941:
    draw.line((0,i,1672,i),fill='white')
    draw.text((2,i+1),str(i),font=font,fill='white',stroke_width=2,stroke_fill='black')
  im.save(d/name,quality=96,subsampling=0,lossless=True,method=0)
 for p in patch['layers']:
  if 'treeCover' in p:print(p)
