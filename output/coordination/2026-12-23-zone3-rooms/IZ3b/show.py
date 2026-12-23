from PIL import Image
import sys,os,ast,json
from pathlib import Path
d=Path(os.environ['O'])
key=sys.argv[1]
im=Image.open(d/(key+'-3x.png'))
s=(d/(key+'.fire')).read_text().split('tile:')[1].split(',points:')
w,h,a=json.loads(s[0])
p=ast.literal_eval(s[1].strip().rstrip(',}'))
out=Image.new('RGB',(1440,((len(p)+3)//4)*182))
for i,(_,_,fw,fh,*_) in enumerate(p):
 for j in range(2):
  x=(i%3*2+j+.5)*w*3;y=(i//3*h+a)*3
  out.paste(im.crop((x-89,y-146,x+89,y+34)),((i%4*2+j)*180,i//4*182))
out.save(d/'check-3x.jpg',quality=98,subsampling=0)
