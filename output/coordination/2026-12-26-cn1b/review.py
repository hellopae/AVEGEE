from pathlib import Path
from PIL import Image,ImageDraw
import sys,json
D=Path(__file__).parent
z=sys.argv[1]
def show(name):return Image.open(D/(z+'-'+name+'.webp'))
def save(name,i):i.save(D/(z+'-'+name+'.webp'),quality=94)
def grid(name,names,w):
 h=round(w*9/16)
 out=Image.new('RGB',(w,h*len(names)))
 for i,k in enumerate(names):out.paste(show(k).resize((w,h)),(0,i*h))
 save(name,out)
grid('overview',['before','unlit','after'],896)
grid('people',['before-crew','after-crew','live'],800)
p=Image.open(f'img/food-art/interior-{z}-v1.webp').convert('RGB')
d=ImageDraw.Draw(p,'RGBA')
for y,row in enumerate(json.loads((D/(z+'-grid.json')).read_text())):
 for a,b in zip(row[::2],row[1::2]):
  d.rectangle((round(a*1.664),round(y*936/535),round(b*1.664)-1,round((y+1)*936/535)-1),fill=(90,225,125,95))
for i,(x,y) in enumerate(json.loads((D/(z+'-points.json')).read_text())):
 x*=1664;y*=936
 d.ellipse((x-10,y-10,x+10,y+10),fill='#002244');d.text((x,y),str(i+1),anchor='mm',fill='white')
save('walk',p)
