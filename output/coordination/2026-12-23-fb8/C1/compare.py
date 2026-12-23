from pathlib import Path
from PIL import Image,ImageChops
import json,re
p=Path(__file__).parent
b,a=[json.load(open(p/(x+'.json')))['record'] for x in ('before','after')]
assert len(b)==len(a)==106
diff=[]
for first,second in zip(b,a):
 name=second['file'].replace('after-','')
 if not re.match('(west|th|cyberhell)[012]',name):continue
 def read(item):return Image.open(p/'frames'/item['file']).convert('RGB')
 d=ImageChops.difference(read(first),read(second))
 n=sum(1 for pixel in d.getdata() if max(pixel)) if d.getbbox() else 0
 diff.append(dict(name=name,changedWebPPixels=n,rawRGBAEqual=first['digest']==second['digest'],before=first['digest'],after=second['digest']))
 print(name,n,first['digest']==second['digest'])
(p/'other-zones.json').write_text(json.dumps(diff,indent=2))
