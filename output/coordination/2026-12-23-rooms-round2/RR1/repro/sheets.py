from look import *
from PIL import ImageFont
points=json.loads((d/'points.json').read_text())
font=ImageFont.truetype('/System/Library/Fonts/Menlo.ttc',19)
label=ImageFont.truetype('/System/Library/Fonts/Menlo.ttc',24)
for k in sys.argv[1:] or points:
 v=points[k]
 w,h=480,720
 sheet=Image.new('RGB',(4*w+5*6,len(v)*(h+42)+60),'#121822')
 pen=ImageDraw.Draw(sheet)
 for j,mode in enumerate(['before','after']):
  meta=json.loads((d/(mode+'-'+k+'.json')).read_text())
  for z,face in enumerate(['up','right']):
   l=6+(j*2+z)*(w+6)
   pen.text((l+10,14),k+'  /  '+('RM1' if j==0 else 'RR1')+'  /  '+face,label and '#ffcc88' if j==0 else '#60e5ca',font=label)
   for i,(x,y) in enumerate(v):
    tile=Image.open(d/(mode+'-'+k+'-'+str(i)+face+'.png')).convert('RGB')
    _,_,u,q,alpha=meta[i*2+z]
    top=60+i*(h+42)
    sheet.paste(tile.resize((w,h),Image.Resampling.NEAREST),(l,top))
    pen.text((l+8,top+h+6),f'{i+1:02}   ({u:5.1f}, {q:5.1f})'+(f'   alpha {alpha[0][1]:.2f}' if alpha else ''), '#ecf2f7',font=font)
 sheet.save(d/(k+'-edges.jpg'),quality=96,subsampling=0)
 sheet.resize((880,int(sheet.height*880/sheet.width))).save(d/(k+'-review.jpg'),quality=94)
