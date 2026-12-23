from PIL import Image,ImageDraw
from pathlib import Path
import sys
D=Path(__file__).parent
k=sys.argv[1]; a,b,c,d,s=map(int,sys.argv[2:])
im=Image.open(D/(k+'.png')).crop((a,b,c,d)).resize(((c-a)*s,(d-b)*s),0)
g=ImageDraw.Draw(im)
for x in range(0,c-a,10):
 for y in range(0,d-b,10):
  g.point((x*s,y*s),fill='#23fff1')
 if x%20==0:g.text((x*s,1),str(x+a),stroke_width=1,stroke_fill='black')
for y in range(20,d-b,20):
 g.text((0,y*s),str(y+b),stroke_width=1,stroke_fill='black')
im.save(D/'zoom.png')
