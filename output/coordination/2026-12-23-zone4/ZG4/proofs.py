from overlay import *
from PIL import ImageFont
font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',15)
# Yellow grid and green centre spans matching the supplied walk overlay.
img=back.copy()
img.paste((42,255,80),(0,0,*back.size),walk.point(lambda v:.96*v))
draw=ImageDraw.Draw(img,'RGBA')
for p in patch['layers']:
 x,y=p['x'],p['y']
 if p['id'] in ['W-north-bowl','E-north-bowl','W-rear','E-rear','station-side','station-back','pair-east','torii-W','torii-E','W-shutter','E-shutter','W-reactor','E-reactor','station-roof','torii-canopy','reactor-plinth','W-stair-tower','E-stair-tower','W-return','E-return','pair-west','W-side-bowl','E-side-bowl','W-inner-bowl','E-inner-bowl'] or '-curve-' in p['id']:
  draw.rectangle((x,y,x+p['w'],y+p['h']),outline=(255,0,230,150),width=2)
for i in range(0,1672,200):
 draw.line((i,0,i,941),fill='#fff362')
 draw.text((i+2,1),str(i),font=font,fill='#fff362',stroke_width=1,stroke_fill='black')
 if 0<i<941:
  draw.line((0,i,1672,i),fill='#fff362')
  draw.text((2,i+1),str(i),font=font,fill='#fff362',stroke_width=1,stroke_fill='black')
img.save(d/'walk-after.jpg',quality=96,subsampling=0)
points=[(708,253),(966,253),(236,529),(1446,530),(498,257),(584,286),(1062,287),(1119,274),(301,365),(269,437),(1229,339),(1408,412),(1318,424),(137,537),(1539,537),(245,595),(304,704),(368,673),(423,706),(514,749),(621,749),(708,685),(970,685),(1061,749),(1178,705),(1253,708),(1314,667),(1376,704),(1441,595),(652,800),(1025,800),(1438,178)]
m=mask(patch['layers'])
sheet=Image.new('RGB',(4*416,8*374),'#0e1521')
for i,(x,y) in enumerate(points):
 box=x-25,y-21,x+25,y+21
 b=back.crop(box)
 b.paste((255,30,140),(0,0,*b.size),m.crop(box).point(lambda x:x*.52))
 a=i%4*416;t=i//4*374
 sheet.paste(b.resize((400,336),Image.Resampling.NEAREST),(a,t+28))
 ImageDraw.Draw(sheet).text((a+3,t+5),f'{i+1:02}   ({x}, {y})   8x',font=font,fill='white')
sheet.save(d/'cutouts.jpg',quality=98,subsampling=0)
for i in range(2):sheet.crop((0,i*1496,1664,(i+1)*1496)).save(d/f'cutouts{i}.webp',lossless=True,method=0)
for name in ['before','after']:
 im=Image.open(d/f'sheet-{name}.jpg')
 for i in range(2):
  im.crop((0,2060*i,1524,2060*(i+1))).resize((1143,1545)).save(d/f'{name}-{i}-review.webp',lossless=True,method=0)
