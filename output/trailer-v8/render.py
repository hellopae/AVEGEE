from edit import *
import numpy as np,cv2 as c,sys,subprocess as sp
from functools import lru_cache
c.setNumThreads(2)

def over(bg,fg,x,y,fade=1):
 h,w=fg.shape[:2];roi=bg[y:y+h,x:x+w]
 alpha=c.cvtColor(c.convertScaleAbs(fg[:,:,3],alpha=fade),c.COLOR_GRAY2BGR)
 c.add(c.multiply(roi,c.bitwise_not(alpha),scale=1/255),c.multiply(fg[:,:,:3],alpha,scale=1/255),roi)
def crop(im,z=1,x=.5,y=.5):
 h,w=im.shape[:2];s=max(W/w,H/h)*z
 return c.warpAffine(im,np.array([[s,0,(W-w*s)*x],[0,s,(H-h*s)*y]]),(W,H),borderMode=c.BORDER_REPLICATE)
@lru_cache(36)
def label(k,l,width):
 path=Path(f'source/labels/{l}-{k}.png')
 if not path.exists():return c.imread(f'work/{k}-{l}.png',-1)[:,188:-188]
 raw=c.imread(str(path),-1)
 if k in (14,15,16):
  # Drop the upper text, rules and shadows. Keep both original main titles.
  raw[:(163 if l==0 else 203)] = 0
 # Feather the dark backing at the edges without dimming the HUD.
 gray=c.cvtColor(raw,c.COLOR_BGRA2GRAY)
 y,x=np.where((gray>69)&(raw[:,:,3]>45))
 left=max(0,min(x)-98);right=min(1920,max(x)+99);top=max(0,min(y)-82);bottom=min(380,max(y)+76)
 raw=raw[top:bottom,left:right].copy()
 h,w=raw.shape[:2];Y,X=np.ogrid[:h,:w]
 shade=(.65*np.exp(-((X-w*.5)/(.42*w))**4-((Y-h*.50)/(.34*h))**2))
 shade*=np.minimum(1,np.minimum(np.minimum(X,w-1-X)/74,np.minimum(Y,h-1-Y)/49))
 alpha=raw[:,:,3].astype('float32')/255
 combined=alpha+(1-alpha)*shade
 raw[:,:,:3]=((raw[:,:,:3]*alpha[:,:,None]+(shade*(1-alpha))[:,:,None]*[16,5,17])/np.maximum(.0001,combined[:,:,None])).astype('uint8')
 raw[:,:,3]=(combined*255).astype('uint8')
 return c.resize(raw,(round(w*width/1920),round(h*width/1920)),interpolation=c.INTER_AREA)

art={'EV2':'z1-events/cut-sita-phantom-ledger-th','EV16':'story-th-04'}
def source(k,lang):
 return Path('takes')/lang/k

# Match the original TV8 cutscene lengths and impact frames even when
# Chromium finishes loading the attack artwork a few ticks earlier/later.
timing=json.loads((HERE/'timing.json').read_text())
def retime(r,d,lang,log):
 k=r['key']; target=timing[str(d)][k]
 target=target.get(lang,target)
 a,b,n=r['a'],r['b'],r['n']
 anchors={0:a,n-1:b}
 cards=[i for i in range(a,b+1) if log[i]['card']]
 if target['cards']:
  assert cards and len(cards)==cards[-1]-cards[0]+1,k
  start=round((cards[0]-a)*(n-1)/(b-a))
  end=start+target['cards']
  if start:anchors[start-1]=cards[0]-1
  anchors[start]=cards[0]
  anchors[end-1]=cards[-1]
  anchors[end]=cards[-1]+1
 cues=[i for i,f in enumerate(log) if f['contacts']]
 if k.startswith('guard') or k in ('combo','blade','flameCharge'):
  cues=[i for i,f in enumerate(log) if f['dmg'] and (not i or log[i-1]['dmg']!=f['dmg'])]
 if k=='spear':cues=[36,39,42]
 if k=='fire':cues=[40]
 cues=[i for i in cues if a<=i<=b]
 if len(cues)==len(target['hits']):
  for j,i in zip(target['hits'],cues):
   if j not in anchors and (not cards or (j>=end and i>cards[-1])):anchors[j]=i
 points=sorted(anchors.items())
 assert all(x[1]<=y[1] for x,y in zip(points,points[1:])),(k,points)
 r['anchors']=points
 r['impacts']=target['hits']
 assert classify(r).count('C')==target['cards'],k

def setup(d,lang,r):
 k=r['key']
 if r.get('keep'):
  original=f'source/Trailer-V7/AVEGEE-V7-{lang.upper()}-{d}s.mp4'
  if Path(original).exists():r['source']=original
  else:
   from inserts import artwork
   r['source']=artwork(k,lang)
 elif k in art:r['source']='../../img/'+art[k]+'.webp'
 else:
  path=source(k,lang)
  r['source']=str(path)
  if k=='combo':
   log=json.loads((path/'log.json').read_text())
   r['b']=next(i for i,f in enumerate(log) if f['card'] and f['title']=='')-1
  if k=='follow':
   log=json.loads((path/'log.json').read_text())
   cards=[i for i,f in enumerate(log) if f['card']]
   assert len(cards)==36 and len(set(log[i]['card'] for i in cards))==2
   r['a']=cards[0] if d==140 else cards[-1]+1
   r['b']=r['a']+r['n']-1
  if k in timing[str(d)]:retime(r,d,lang,json.loads((path/'log.json').read_text()))
  for i in (r['a'],r['b']):assert (path/f'{i:03}.jpg').exists(),path
 return r
def nums(r):
 n=r['n']
 if 'anchors' in r:
  at,src=zip(*r['anchors'])
  return np.rint(np.interp(np.arange(n),at,src)).astype(int).tolist()
 if r['key'] in ('weapon','outfit','questdam','questnira'):return [int(j>=round(.41*n)) for j in range(n)]
 return np.rint(np.linspace(r['a'],r['b'],n)).astype(int).tolist()

def frames(r):
 if r.get('keep'):
  if not r['source'].endswith('.mp4'):
   from inserts import animate
   yield from animate(r,crop,over)
   return
  cmd=['ffmpeg','-v','error','-xerror','-threads','3','-ss',str(r['a']/24),'-i',r['source'],'-frames:v',str(r['n']),'-filter_threads','2','-pix_fmt','bgr24','-f','rawvideo','-']
  with sp.Popen(cmd,stdout=sp.PIPE) as dec:
   for _ in range(r['n']):yield np.frombuffer(dec.stdout.read(W*H*3),dtype=np.uint8).reshape(H,W,3)
   assert not dec.wait()
  return
 k=r['key']
 prev=None
 for j,i in enumerate(nums(r)):
  if i!=prev:
   im=c.imread(r['source'] if k in art else r['source']+f'/{i:03}.jpg')
   assert im is not None and (k in art or im.shape[:2]==(H,W)),(k,i)
   prev=i
  u=j/(r['n']-1)
  if k in art:f=crop(im,1.015+.09*u,.51,.37)
  elif k=='weapon':
   # Only the starting sword and Fa Fuen fit the shot. Exclude locked silhouettes.
   # Frame the top row between the tab bar and the next row at 1080p.
   row=im[142:678,310:1434]
   f=np.zeros_like(im)
   h=round(W*row.shape[0]/row.shape[1])
   top=(H-h)//2
   f[top:top+h]=c.resize(row,(W,h),interpolation=c.INTER_CUBIC)
  elif k in ('profile','outfit','punish'):f=crop(im,1+.035*u,.5,.43)
  elif k.startswith('quest'):f=crop(im,1.12+.06*u,.5,.28)
  elif k=='dressed':f=crop(im,2.68-.48*u,.50,.448)
  elif k=='blade':f=crop(im,1.6+.5*u,.30+.65*min(1,u*2),.68)
  elif k=='flameCharge' and i>=37:f=crop(im,1+.46*min(1,(i-37)/6),.58,.63)
  elif k.startswith('hike'):f=crop(im,1.16-.14*u,.44,.57)
  elif k.startswith('final'):
   z=1.58+.90*(1-u)**2 if k in ('finallokan','finalkrata') else 1.12+.12*u
   f=crop(im,z,.50,.19 if z>1.5 else .55)
  elif k=='beam':f=crop(im,1.35+.16*u,.79,.26)
  elif k=='minifire':f=crop(im,1.23+.08*u,.5,.5)
  elif k=='minilan':f=crop(im,1.22,.5,.50)
  elif k.startswith('town'):f=crop(im,1.06+.08*u,.5,.48)
  else:f=im.copy()
  yield f

@lru_cache(16)
def caption(k,l):
 return c.imread(f'work/{k}-{l}.png',-1)
def decorate(f,r,j,l):
 n=r['n'];k=r['key'];a=r['label']
 fade=min(1,(j+1)/4,(n-j)/4)
 if a is not None:
  x,y,w=.5,.14,950
  if a in (6,7,8,9,101,102,103,104):x,y,w=.24,.185,970
  if a in (107,108):y=.87
  if a==109:y=.16;fade*=min(1,max(0,(n-j-6)/6))
  if a in (18,19,20,21,23,25,27,105) or 30<=a<=35:
   x,y,w=.76,.2,915;fade*=min(1,max(0,(n*.54-j)/5))
  if fade:
   pic=label(a,l,round(w*1.5));hh,ww=pic.shape[:2]
   over(f,pic,max(0,min(W-ww,round(x*W-ww/2))),max(0,min(H-hh,round(y*H-hh/2))),fade)
 if k in ('combo','finalngiw','beam','talkdam','minilan','dressed','blade'):
  if k=='combo':fade*=min(1,max(0,(46-j)/6))
  if fade:
   pic=caption('mirror' if k=='beam' else k,l)
   over(f,pic,315,825 if k in ('finalngiw','beam','dressed') else 18,fade)

def classify(r):
 k=r['key']
 if k=='end':return 'L'*r['n']
 if r.get('keep') or k in art or k=='punish':return 'C'*r['n']
 log=Path(r['source'])/'log.json'
 if not log.exists():return 'G'*r['n']
 data=json.loads(log.read_text())
 return ''.join('C' if data[i]['card'] else 'G' for i in nums(r))
def run(d,lang,start=0,stop=None):
 seq=edit(d)[start:stop];l=int(lang=='en')
 stem=f'{lang}-{d}-{start}'
 enc=sp.Popen(f'ffmpeg -v error -xerror -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 24 -i - -filter_threads 2 -vf scale=out_color_matrix=bt709 -c:v libx264 -threads 5 -preset veryfast -crf 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -pix_fmt yuv420p -an -g 48 work/{stem}.mp4'.split(),stdin=sp.PIPE)
 try:
  for r in seq:
   setup(d,lang,r)
   print(stem,r['start'],r['key'],flush=True)
   r['types']=classify(r)
   for j,f in enumerate(frames(r)):
    if d==140 and not r.get('keep'):decorate(f,r,j,l)
    enc.stdin.write(f)
 finally:
  enc.stdin.close()
  assert not enc.wait()
 Path(f'work/{stem}.json').write_text(json.dumps(seq,indent=1))
if __name__=='__main__':run(int(sys.argv[1]),sys.argv[2],*map(int,sys.argv[3:]))
