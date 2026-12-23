from overlay import *
for id,x,y,k,r in patch['fires']:
 p=next(p for p in patch['layers'] if p['id']==id)
 assert abs(p['depth']-y)<1
 l=x-10;t=k-20
 own=mask([p]).crop((l,t,x+11,k+11))
 hits=[]
 for q in patch['layers']:
  if q['depth']<=y or q['x']>x+10 or q['x']+q['w']<=l or q['y']>k+10 or q['y']+q['h']<=t:continue
  a=mask([q]).crop((l,t,x+11,k+11))
  n=ImageChops.darker(a,own).histogram()[255]
  if n:hits.append((q['id'],n))
 print(id,x,y,k,hits)
