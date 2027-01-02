"""FPS58: compare the still pictures.  python3 diff58.py <dir>   (before-still.png / after-still.png -> pairs and numbers)"""
import sys
from PIL import Image, ImageChops, ImageDraw
d=sys.argv[1]
for kind in ('still','weather'):
    a,b=(Image.open(f'{d}/{n}-{kind}.png').convert('RGB') for n in ('before','after'))
    if kind=='still':
        diff=ImageChops.difference(a,b).convert('L'); hot=diff.point(lambda v:255 if v>8 else 0)
        px=sum(hot.histogram()[255:]); print('size',a.size,'pixels differing by more than 8/255:',px,'(%.4f%%)'%(100*px/(a.width*a.height)),'box',hot.getbbox(),'max',diff.getextrema()[1])
    w,h=a.width//2,a.height//2
    pair=Image.new('RGB',(w,h*2+40),'black')
    for i,(im,label) in enumerate(((a,'BEFORE'),(b,'AFTER'))):
        pair.paste(im.resize((w,h),Image.LANCZOS),(0,i*(h+20)+20)); ImageDraw.Draw(pair).text((8,i*(h+20)+4),label,fill='white')
    pair.save(f'{d}/pair-{kind}.jpg',quality=88)
