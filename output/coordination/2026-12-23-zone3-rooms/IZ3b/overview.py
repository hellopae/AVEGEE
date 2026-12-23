from PIL import Image,ImageDraw
from pathlib import Path
D=Path(__file__).parent
out=Image.new('RGB',(1640,3*538+16),'#0f1420')
dr=ImageDraw.Draw(out)
for i,k in enumerate(('dab','lan','krajok','sawan','tea','canteen')):
 x,y=12+820*(i%2),12+538*(i//2)
 dr.text((x,y),f'{i+1:02d}    WEST   /   '+k.upper(),font_size=16,fill='#e2e8ff')
 im=Image.open(D/k/'css-dpr2.jpg')
 out.paste(im.resize((796,498),Image.Resampling.LANCZOS),(x,y+25))
out.save(D/'overview.jpg',quality=93,subsampling=0)
