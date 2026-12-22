import re,json,subprocess,os
from pathlib import Path
from PIL import Image
D=Path(__file__).parent
base='6e78061d'
def old(path):return subprocess.check_output(['git','show',base+':'+path])
s=Path('index.html').read_bytes()
assert s.count(b'-iz2a-')==8 and s.replace(b'-iz2a-',b'-')==old('index.html')
for v in re.findall(rb'v=([^"\s]+-iz2a-[^"\s]+)',s):assert v.split(b'-')[2]==b'iz2a'
print('Eight import-map changes, including both room.js references, all after two original segments')
p='src/route-blockout/rooms-baked.js'
assert Path(p).read_bytes().startswith(old(p))
print('All eleven Thai baked surveys byte-identical')
rooms=json.loads(Path(p).read_text().split('export const asiaRoomFloors = ')[1].split(';')[0])
assert set(rooms)==set(('sala','krata','tarang','ngiw','lokan'))
paths=set()
for key in ['sala','krata','tarang','ngiw','lokan']:
 f=rooms[key]
 assert Path(f['image']).read_bytes()==old(f['image'])
 paths.update(f['layerRows'])
 print(key, 'unchanged source,',len(f['layerRows']),'cuts')
 for file,(y,t,x,r) in f['layerRows'].items():
  im=Image.open(file)
  assert im.size==Image.open(f['image']).size and im.getchannel('A').getbbox()==(x,y,r,t)
  assert b'VP8L' in Path(file).read_bytes()[:32]
for file in ('krata-hearths','ngiw-candles','tarang-wisps'):
 paths.add('img/rooms-wide/asia-'+file+'-v1.webp')
assert paths==set(subprocess.check_output(['git','ls-files','--others','--exclude-standard','img/rooms-wide'],text=True).splitlines())
print(len(paths),'webp, bytes',sum(Path(f).stat().st_size for f in paths))
(D/'assets.txt').write_text('\n'.join(sorted(paths))+'\n')
