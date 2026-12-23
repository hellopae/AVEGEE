import sys
from pathlib import Path
from PIL import Image
D=Path(__file__).parent;k=sys.argv[1];p=D/k
im=Image.open(p/'edges-4x.jpg')
for i in range(0,im.height,348*5):
 im.crop((0,i,im.width,min(i+348*5,im.height))).save(p/('part'+str(i//1740)+'.png'))
for name in ['motion.jpg','occupied.png']:
 if not (p/name).exists():continue
 im=Image.open(p/name)
 if name=='motion.jpg':
  t=Image.new('RGB',(480,160*(im.height//320)))
  for i in range(im.height//320):
   t.paste(im.crop((0,i*320,240,i*320+160)),(0,i*160));t.paste(im.crop((480,i*320+160,720,i*320+320)),(240,i*160))
  t.save(p/'flames.jpg',quality=95)
