import sys,os,json,ast,subprocess
from pathlib import Path
from PIL import Image
D=Path(__file__).parent
k=sys.argv[1]
subprocess.run(['python3',D/'fire.py',k],check=True)
h=os.environ['H']
if k in ['krajok','tea','canteen']:
 adapted=D/('hearth-'+k+'.py')
 adapted.write_text(Path(h).read_text().replace('==1716','==(1714 if k=="krajok" else 1716)').replace('BG[k]=c', '''BG[k]=[W+'img/food-art/interior.webp'] if k=='canteen' else [W+'img/tea-west-recovery.webp'] if k=='tea' else c'''))
 h=adapted
subprocess.run(['python3',h,'img/rooms-wide',k],check=True,env={**os.environ,'ROOT':str(Path.cwd())})
s=(D/(k+'.fire')).read_text().split('tile:')[1].split(',points:')
w,h,a=json.loads(s[0])
points=ast.literal_eval(s[1].strip().rstrip(',}'))
im=Image.open(D/(k+'.png')).convert('RGBA')
at=Image.open('img/rooms-wide/west-'+k+'-hearths-v1.webp').convert('RGBA')
import numpy as np
atlas=np.array(at)
for i,(x,y,fw,fh,*_) in enumerate(points):
 cr=np.array(im.crop((x-w//2,y-a,x+w//2,y-a+h))).astype(int)
 r,g,b,op=cr.transpose(2,0,1)
 dy,dx=np.mgrid[-a:h-a,-w//2:w//2]
 t=atlas[:h,w*i:w*(i+1)]
 # restore untouched architecture. Preserve chain, railing, rock and sky in between tongues.
 keep=(r>236)&(g>122)&(r-b>83)|(r>247)&(g>212)|(r>214)&(r-b>148)&(r-g>51)
 keep &= (dy<=1)&(dy>-fh*2.02)&(abs(dx)<fw*.68)&(op>0)
 if k=='tea':
  keep |= (r>=226)&(r-b>130)&(abs(dx)<28)&(dy>-65)
  keep &= (dy<=np.minimum(1,-2+abs(dx)*.22))
  t[keep,:3]=np.maximum(t[keep,:3],[147,52,10])
 if k=='dab' and i in [4,5]:
  keep &= (g>187)&(abs(dx)<9)&(dy>-25)
 if k=='dab' and i in [0,1]:
  t[keep,:3]=np.maximum(t[keep,:3],[134,64,26])
 glow=np.clip((dy+fh*.6)/(fh*.55),0,1)*np.clip(1-abs(dx)/(fw*.68),0,1)
 t[keep,:3]=np.minimum(255,t[keep,:3]+glow[keep,None]*[55,42,0])
 t[~keep]=0
at=Image.fromarray(atlas)
at.save('img/rooms-wide/west-'+k+'-hearths-v1.webp',lossless=True,method=6)
out=Image.new('RGB',(6*w,h*((len(points)+2)//3)))
for i,(x,y,*_) in enumerate(points):
 cr=im.crop((x-w//2,y-a,x+w//2,y-a+h))
 t=at.crop((w*i,0,w*(i+1),h))
 out.paste(cr,(w*2*(i%3),h*(i//3)))
 out.paste(Image.alpha_composite(cr,t),(w*(2*(i%3)+1),h*(i//3)))
out.resize((out.width*3,out.height*3),0).save(D/(k+'-3x.png'))
