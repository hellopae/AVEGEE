from PIL import Image,ImageDraw
from pathlib import Path
import sys
D=Path(__file__).parent
zone=sys.argv[1]
im=Image.open(f'img/food-art/interior-{zone}-v1.webp')
def grid(l,t,r,b,s,n):
 p=im.crop((l,t,r,b)).resize(((r-l)*s,(b-t)*s))
 d=ImageDraw.Draw(p,'RGBA')
 for x in range(l,r,20):
  xx=(x-l)*s;d.line((xx,0,xx,p.height),fill=(0,255,255,82))
  for y in range(0,p.height,200):d.text((xx+1,y),str(x),'white',stroke_fill='#181420',stroke_width=1)
 for y in range(t,b,20):
  yy=(y-t)*s;d.line((0,yy,p.width,yy),fill=(0,255,255,82))
  for x in range(0,p.width,400):d.text((x,yy+6),str(y),'white',stroke_fill='#181420',stroke_width=1)
 p.save(D/f'{zone}-{n}.webp',quality=96)
grid(480,140,1120,500,2,'k')
grid(1040,200,1540,620,2,'p')
grid(940,320,1030,390,9,'f')
