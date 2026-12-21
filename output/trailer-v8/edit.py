"""TV8 edit decision list, half-open output intervals, inclusive source frames."""
from paths import *
import json
zones=['th','asia','west','cyberhell']
old={d:json.loads((HERE/f'source/Trailer-V7/cut-list-{d}s.json').read_text()) for d in (15,140) if (HERE/f"source/Trailer-V7/cut-list-{d}s.json").exists()}
def edit(d):
 seq=[]
 def add(key,n,a=0,b=None,k=None,ref=None):
  t=sum(x['n'] for x in seq)
  seq.append(dict(key=key,start=t,n=n,a=a,b=a if b is None else b,label=k,v7=ref))
 def keep(i):
  if d not in old:
   # V7 inserts referenced by the TV8 edit reports at 48f5b62f.
   key,start,n=({0:('1',0,60),7:('end',300,60)} if d==15 else {
    0:('1',0,120),1:('2',120,144),2:('3',264,96),3:('intro-panel-03-v2',360,90),
    30:('lampV2',2160,60),34:('z4-events/cut-col-gate',2490,60),42:('end',3240,120)
   })[i]
   r=dict(name=key,startFrame=start,frames=n)
  else:r=old[d][i]
  add(r['name'],r['frames'],r['startFrame'],r['startFrame']+r['frames']-1,ref=i)
  seq[-1]['keep']=True
 if d==15:
  keep(0)
  add('finalkrata',25,1,31,ref=1)
  add('hiketh',22,17,27,ref=2)
  add('weapon',36,0,1)
  add('blade',24,1,18)
  add('spear',31,18,54,ref=3)
  add('movewukong',49,7,61,ref=4)
  add('col9',30,30,61,ref=5)
  add('follow',23,0,0,ref=6)
  keep(7)
 else:
  for i in range(4):keep(i)
  add('hearing',40,0,17,6,4)
  add('hearing',40,18,35,7,5)
  for i,z in enumerate(zones):add('case'+z,36,0,16,101+i,6+i)
  add('select',36,2,17,8,10)
  add('select',36,19,35,9,11)
  add('punish',60)
  add('finalkrata',44,0,34,107,12)
  add('finallokan',44,0,34,108,13)
  add('finalngiw',44,0,34)
  add('beam',44,0,39)
  for i,z in enumerate(zones):add('town'+z,36,8,24,10+i,14+i)
  add('talkdam',48,0,13)
  add('questdam',48,0,1)
  add('questnira',48,0,1)
  add('minilan',44,0,31)
  add('minifire',48,0,35)
  add('profile',30)
  add('outfit',60,0,1)
  add('dressed',40,2,23)
  for i,z in enumerate(zones[:3]):add('hike'+z,36,17 if not i else 9,27,14+i,18+i)
  add('weapon',60,0,1)
  add('blade',40,0,20)
  add('fire',54,1,56)
  add('EV16',36)
  add('flameCharge',58,4,64)
  for i,z in enumerate(zones):add('team'+z,54,4,63,109 if not i else None,21+i)
  add('spear',60,2,59,105,25)
  for i,z in enumerate(zones):add('guard'+z,52,4,59,18+i,26+i)
  keep(30)
  add('EV2',36)
  for i,m in enumerate(['hanuman','wukong','musashi']):add('move'+m,62,4,64,23+i*2,31+i)
  keep(34)
  for i,m in enumerate([4,5,7,8,9,10]):add('col'+str(m),51,6,64,30+i,35+i)
  add('combo',194,3,235,None,41)
  add('follow',66,0,0,None,41)
  keep(42)
 assert sum(x['n'] for x in seq)==d*24,sum(x['n'] for x in seq)
 return seq
if __name__=='__main__':
 for d in (140,15):
  for row in edit(d):print(row['start'],row['key'])
