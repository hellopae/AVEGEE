import sys,cv2 as cv,numpy as np
from PIL import Image,ImageDraw
from pathlib import Path
D=Path(__file__).parent
k=sys.argv[1]
folder=Path('img/rooms-wide')
source=folder/('west-'+k+('-ice-v2' if k=='lokan' else '')+'.webp')
source={'tea':'img/tea-west-recovery.webp','canteen':'img/food-art/interior.webp'}.get(k,source)
im=Image.open(source).convert('RGB')
rgb=np.array(im)
w,h=im.size
r,g,b=rgb.astype('int16').transpose(2,0,1)
y,x=np.ogrid[:h,:w]
cv.setNumThreads(1);cv.setRNGSeed(4)
def poly(*pts):
 c=Image.new('L',im.size);ImageDraw.Draw(c).polygon(pts,1)
 return np.array(c)>0
def rect(a,b,c,d):return (x>=a)&(y>=b)&(x<=c)&(y<=d)
def mirror(m):return m|m[:,::-1]
def refine(m,n=3,shrink=None,fg=None,bg=None):
 a,b,c,d=Image.fromarray(m).getbbox()
 p=np.s_[max(0,b-n-10):d+n+10,max(0,a-n-10):c+n+10]
 s=m[p].astype('uint8')
 t=cv.dilate(s,None,iterations=n)*2+s
 t[cv.erode(s,None,iterations=shrink or n)>0]=1
 if fg is not None:t[fg[p]]=1
 if bg is not None:t[bg[p]]=0
 cv.grabCut(rgb[p],t,None,None,None,4,cv.GC_INIT_WITH_MASK)
 ret=m.copy();ret[p]=t%2==1
 return ret
def save(name,m):
 f=im.copy();f.putalpha(Image.fromarray(m.astype('uint8')*255))
 path=folder/f'west-{k}-{name}-v1.webp'
 if len(sys.argv)==2 or name in sys.argv[2:]:f.save(path,lossless=True,method=3)
 print(name,f.getbbox(),m.sum(),path.stat().st_size)
 global total
 total|=m
total=np.zeros((h,w),bool)
def cable(points,half=5):
 a,b=zip(*points)
 return (abs(y-np.interp(x,a,b))<half)&(x>=a[0])&(x<=a[-1])&(r<94)&(g<90)
def shape(*pts,n=2):return refine(poly(*pts),n)
def group(*items):
 result=items[0]
 for item in items[1:]:result=result|item
 return result
exec((D/(k+'.py')).read_text())
proof=Image.new('RGB',im.size,'#49ece1');proof.paste(im,mask=Image.fromarray(total));proof.save(D/(k+'-alpha.png'))
