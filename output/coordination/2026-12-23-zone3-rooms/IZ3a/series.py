"""Counterbalance the order, collect every frame including outliers."""
from pathlib import Path
import statistics,subprocess,json,time
D=Path(__file__).parent
script=(D/'timing.py').read_text()
data={}
for cycle in [1,2]:
 for k in ['sala','krata','tarang','ngiw','lokan']:
  print(time.strftime('%H:%M:%S'),cycle,k,flush=True)
  code=script.replace('for old in [True,False]:','for old in [False,True]:') if cycle==2 else script
  code=code.replace("'times.json'",f"'timing-{cycle}.json'").replace("print('delta mean',statistics.mean(times[1])-statistics.mean(times[0]))","")
  subprocess.run(['python3','-c','__file__='+repr(str(D/'timing.py'))+'\n'+code,k],check=True)
  res=json.loads((D/k/f'timing-{cycle}.json').read_text())
  for name in ['draw','raf']:
   a,b=res[name]
   if cycle==2:a,b=b,a
   cells=data.setdefault(k,{}).setdefault(name,[[],[]])
   cells[0]+=a; cells[1]+=b
  print('mean preview - base', statistics.mean(data[k]['draw'][1])-statistics.mean(data[k]['draw'][0]),flush=True)
def metrics(samples):
 return ' '.join(f'{v:.3f}' for v in (statistics.mean(samples),statistics.median(samples),sorted(samples)[int(.95*len(samples))]))
with (D/'performance.txt').open('w') as f:
 print('room samples/variant base(mean median p95) preview(mean median p95) deltaMean deltaMedian rAFbaseMedian rAFpreviewMedian',file=f)
 for k,res in data.items():
  a,b=res['draw'];u,v=res['raf']
  print(k,len(a),metrics(a),metrics(b),round(statistics.mean(b)-statistics.mean(a),3),round(statistics.median(b)-statistics.median(a),3),round(statistics.median(u),2),round(statistics.median(v),2),file=f)
print((D/'performance.txt').read_text())
