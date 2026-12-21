"""Compare decoded shots by subject rather than matching unlike timelines."""
from paths import HERE,OUT
import json
import subprocess as sp, math
from PIL import Image, ImageFont, ImageDraw
W,H=368,207
def extract(path,ids):
 ids=sorted(set(ids))
 selection='+'.join(f'eq(n\\,{i})' for i in ids)
 cmd=['ffmpeg','-v','error','-xerror','-threads','5','-i',path,'-filter_threads','3','-vf',f'select={selection},scale={W}:{H}:flags=lanczos','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-']
 with sp.Popen(cmd,stdout=sp.PIPE) as p:
  frames={i:Image.frombytes('RGB',(W,H),p.stdout.read(W*H*3)) for i in ids}
  assert not p.wait()
 return frames
def font(size,bold=False):
 return ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial'+(' Bold' if bold else '')+'.ttf',size)
def label(key):
 names={'beam':'Mirror Tower / ray','finalngiw':'Thorn Grove','finalkrata':'Copper Cauldron','finallokan':'Frozen Abyss','dressed':'New outfit in town','EV2':'EV2 / Hanuman','EV16':'EV16 / Yomathat','blade':'Fa Fuen / strike','talkdam':'Talk to Dam','questdam':'Accept / Dam','questnira':'Accept / Nira','minilan':'Stone lifting','minifire':'Fire training','punish':'VC1 / punishment','combo':'Team Judgment','flameCharge':'Flame charge','fire':'Fireball'}
 for prefix in ('case','town','hike','move','guard','team','col'):
  if key.startswith(prefix):return prefix.capitalize()+' / '+key[len(prefix):].upper()
 return names.get(key,key.title())
def create(lang,d):
 from edit import old
 seq=json.loads((OUT/f'{lang}-{d}s.json').read_text())['cuts']
 samples=[]
 for r in seq:
  if r.get('keep'):continue
  k=r['key'];n=r['n']; idx=r['v7']
  base=old[d][idx] if idx!=None else None
  where=[(.60,.55,label(k))]
  if k.startswith(('col','move','guard','team')) or k=='spear':
   where=[(.31,.29,label(k)),(.81,.79,label(k)+' / hit')]
  if k=='combo':where=[(.06,.06,'Team Judgment / call'),(.61,.61,'Team Judgment / rush')]
  if k=='follow':where=[(.12,.87,'Finish / rush'),(.37,.90,'Finish / front'),(.73,.94,'Finish / hit')] if d==140 else [(.55,.72,'Finish / hit')]
  if k in ('weapon','outfit'):where=[(.20,0,label(k)+' / before'),(.67,0,label(k)+' / after')]
  if k in ('fire','flameCharge','blade'):where=[(.78 if k!='blade' else .58,0,label(k))]
  if k.startswith('quest'):where=[(.67,0,label(k))]
  if k=='talkdam':where=[(.83,0,label(k))]
  for frac,prev,title in where:
   samples.append((title,base['startFrame']+int(prev*base['frames']) if base else None,r['start']+int(frac*n)))
 print(lang,d,len(samples),flush=True)
 a=extract(HERE/f'source/Trailer-V7/AVEGEE-V7-{lang}-{d}s.mp4',[i for _,i,j in samples if i!=None])
 b=extract(OUT/f'AVEGEE-V8-{lang}-{d}s.mp4',[j for _,i,j in samples])
 cols=2;pw=2*W+25;rh=H+56
 bg=Image.new('RGB',(cols*pw+17,math.ceil(len(samples)/cols)*rh+98),'#14121b')
 draw=ImageDraw.Draw(bg)
 gold='#ffce86';teal='#8ae2cf';white='#fff3de'
 draw.text((18,14),f'AVEGEE    /    V7   +   V8      •      {lang}   {d}s',font=font(28,True),fill=gold)
 draw.text((19,53),'Shot comparison     /     Left   V7       Right   V8       •       Times in seconds at 24 fps       •       NEW   No equivalent shot in V7',font=font(17),fill=white)
 for z,(title,i,j) in enumerate(samples):
  x=17+z%cols*pw;y=87+z//cols*rh
  draw.text((x,y),f'{z+1:02d}    {title}',font=font(18,True),fill=white)
  draw.text((x+W-6,y+2),f'V7   {i/24:.2f}' if i!=None else 'V7',font=font(15,True),fill=gold,anchor='ra')
  draw.text((x+W+8,y+2),f'V8   {j/24:.2f}',font=font(15,True),fill=teal)
  y+=27
  if i!=None:bg.paste(a[i],(x,y))
  else:
   draw.rectangle([x,y,x+W-1,y+H-1],fill='#221f2d')
   draw.text((x+W/2,y+H/2),'NEW IN V8',font=font(19,True),anchor='mm',fill=teal)
  bg.paste(b[j],(x+W+7,y))
 bg.save(OUT/f'compare-{lang}-{d}s.jpg',quality=91)
def contact(d):
 # Sample at exact whole seconds in the decoded EN release, including inserts.
 movie=OUT/f'AVEGEE-V8-EN-{d}s.mp4'
 w,h,cols=640,360,5
 cmd=['ffmpeg','-v','error','-xerror','-threads','4','-i',movie,
      '-filter_threads','2','-vf',f'select=not(mod(n\\,24)),scale={w}:{h}:flags=lanczos',
      '-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-']
 sheet=Image.new('RGB',(cols*w,(h+30)*math.ceil(d/cols)),'#14121b')
 draw=ImageDraw.Draw(sheet)
 face=font(17,True)
 with sp.Popen(cmd,stdout=sp.PIPE) as dec:
  for t in range(d):
   tile=Image.frombytes('RGB',(w,h),dec.stdout.read(w*h*3))
   x,y=t%cols*w,t//cols*(h+30)
   draw.text((x+10,y+5),f'EN   {d}s      {t//60:02}:{t%60:02}      frame {24*t}',font=face,fill='#ffce86')
   sheet.paste(tile,(x,y+30))
  assert not dec.stdout.read(1) and not dec.wait()
 sheet.save(OUT/f'contact-EN-{d}s.jpg',quality=93,subsampling=0)
 print(movie.name,d,'samples',flush=True)

if __name__=='__main__':
 from edit import old
 for d in (15,140):
  contact(d)
  if d in old:
   for lang in ['TH','EN']:create(lang,d)
