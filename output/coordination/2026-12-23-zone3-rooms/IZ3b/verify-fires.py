from pathlib import Path
import ast,numpy as np
txt=Path(__file__).with_name('capture.py').read_text().split('with sync_playwright()')[0]
exec(txt.replace('draw,step,plan,screen:', 'draw,step,plan,frame:()=>box,screen:'))
with sync_playwright() as p:
 pg=mount(None,'?blockout=1&light=0',False,2,True)
 pg.evaluate('rm.lock(true)')
 pg.evaluate('window.empty=true')
 box=pg.evaluate('rm.frame()')
 pts=ast.literal_eval((D/(key+'.fire')).read_text().split('points:')[1].strip().rstrip(',}'))
 W,H=Image.open(D/(key+'.png')).size
 first=[]; diffs=[]
 for i in range(8):
  pg.evaluate('t=>show(t)',8000+i*91)
  frame=photo(pg)
  strip=[]
  for j,(x,y,w,h,*_) in enumerate(pts):
   u=round(box['ox']+box['w']*x/W);v=round(box['oy']+box['h']*y/H)
   rw=max(4,round(w*box['w']/2200))
   rh=max(5,round(h*box['h']/535))
   crop=np.array(frame.crop((u-rw,v-rh,u+rw,v)),dtype=int)
   if i==0:first.append(crop)
   else:strip.append(int((abs(first[j]-crop).max(axis=2)>10).sum()))
  if i:diffs.append(strip)
 pg.context.browser.close()
 changes=np.array(diffs).max(axis=0)
 print(key,box,len(pts),'fire centres, max changed pixels per centre',changes.tolist())
 assert min(changes)>0
