import json,re,subprocess
from pathlib import Path
from hashlib import sha256
from PIL import Image
def head(name):
 return subprocess.check_output(['git','show','038e52b8:'+name])
def imports(doc):
 return json.loads(re.search(r'<script type="importmap">(.*?)</script>',doc,re.S)[1])['imports']
a,b=imports(head('index.html').decode()),imports(Path('index.html').read_text())
changed=set()
for k,v in a.items():
 if b[k]!=v:
  path,version=v.split('?v=')
  p=version.split('-')
  assert b[k]==path+'?v='+'-'.join([*p[:2],'zg4',*p[2:]]),k
  changed.add(k)
for k in b.keys()-a.keys():
 assert b[k]==k+'?v=20261223-bp3-zg4-cyberhell'
 changed.add(k)
files=['src/frontier.js','src/frontier-navigation.js']+['src/route-blockout/'+name+'.js' for name in ['courtyard-cyberhell','courtyard-cyberhell-baked','mesh','courtyard-view','courtyard-light']]
assert changed=={'./'+f for f in files}
for k in sorted(changed):print(k,'OK',b[k].split('?v=')[-1])
for name in ['courtyard','courtyard-asia','courtyard-west']:
 for suffix in ['.js','-baked.js']:
  f='src/route-blockout/'+name+suffix
  assert Path(f).read_bytes()==head(f)
  print('unchanged',f,sha256(head(f)).hexdigest())
for f in ['src/route-blockout/courtyard-cyberhell.js','src/route-blockout/courtyard-cyberhell-baked.js','img/frontier-courtyards/cyberhell/zg4.webp']:
 print('new',f,sha256(Path(f).read_bytes()).hexdigest())
assert b'VP8L' in Path(f).read_bytes()[:48]
print('lossless mask',Image.open(f).size)
