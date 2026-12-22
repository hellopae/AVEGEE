from pathlib import Path
from PIL import Image,features
import json,hashlib,subprocess,sys,numpy as np,csv,time
D=Path(__file__).parent
module=Path('src/route-blockout/baked.js')
data=json.loads(module.read_text().split(' = ',1)[1].split(';')[0])
layers={l['id']:l for p in data for l in p['layers']}
files=[Path(l['src']) for l in layers.values()]
assert set(files)==set(Path('img/frontier-route').glob('bp[12]*/**/*.webp'))
print('libwebp',features.version('webp'))
def digest():
 return {str(f):hashlib.sha256(f.read_bytes()).hexdigest() for f in [module]+files}
if '--rebake' in sys.argv:
 orig=digest()
 start=time.monotonic()
 subprocess.run(['python3','scripts/build-route-blockout.py'],check=True)
 assert orig==digest()
 print('rebake identical',len(orig),'files',round(time.monotonic()-start,1),'s')
 (D/'sha256.json').write_text(json.dumps(orig,indent=2))
for path in files:
 assert b'VP8L' in path.read_bytes()[:40]
for folder in ['bp1','bp2a','bp2b']:
 fs=[p for p in files if p.parent.name==folder]
 print(folder,len(fs),'lossless',sum(f.stat().st_size for f in fs),'bytes')
for name,x in [('bridge-front',1149),('east-deck-front',1150),('bridge-back',1149),('east-deck-back',1150)]:
 l=layers[name]
 a=np.array(Image.open(l['src']).getchannel('A'))
 col=np.where(a[:,3*(x-l['x'])]>0)[0]
 print(name,x,'top/bottom',l['y']+col[0]/3,l['y']+col[-1]/3)
rows=list(csv.DictReader((D/'fit.csv').open()))
err=[abs(float(r['delta'])) for r in rows]
print('raw top edge search',len(rows),'mean',np.mean(err),'median',np.median(err),'max',max(err))
print('above 2',[(r['piece'],r['x'],r['delta']) for r in rows if abs(float(r['delta']))>2])
scene=json.loads(subprocess.check_output(['node','--input-type=module','-e','import {BORDER12_REDRAW as r} from "./src/frontier-layout-th-asia.js";console.log(JSON.stringify(r.scenery))']))
art=Image.new('RGB',(5016,2823))
for t in scene['tiles']:
 art.paste(Image.open(t['src']),(t['x']*3,t['y']*3))
total=0
for l in layers.values():
 x,y,w,h=[3*l[k] for k in ['x','y','w','h']]
 rgba=np.array(Image.open(l['src']).convert('RGBA'))
 rgb=np.array(art.crop((x,y,x+w,y+h)))
 mask=rgba[:,:,3]>0
 assert np.array_equal(rgba[:,:,:3][mask],rgb[mask]),l['id']
 total+=int(mask.sum())
print(total,'opaque pixels with original terrain RGB')
