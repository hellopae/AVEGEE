from PIL import Image,ImageDraw
import sys,os
from pathlib import Path
D=Path(__file__).parent
k=sys.argv[1]
im=Image.open(D/(k+'.png')).resize((1500,803)).convert('RGB')
d=ImageDraw.Draw(im,'RGBA')
for i in range(0,1000,25):
 x=i*1.5;d.line((x,0,x,803),(250,150,0,95))
 for j in [150,300,425,525]:d.text((x,j*1.5),str(i),'yellow',stroke_width=1,stroke_fill='black')
for i in range(0,535,25):
 y=i*1.5;d.line((0,y,1500,y),(250,150,0,95))
 for j in [5,350,675,980]:d.text((j*1.5,y),str(i),'white',stroke_width=1,stroke_fill='black')
im.crop((0,270,1500,803)).save(D/'grid.jpg',quality=96)
