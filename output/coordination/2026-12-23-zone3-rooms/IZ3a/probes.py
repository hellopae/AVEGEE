from PIL import Image
from pathlib import Path
import sys,subprocess,json
k=sys.argv[1]
samples=json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import {{samples}} from './tests/helpers/iz3a-points.mjs'; console.log(JSON.stringify(samples.{k}))"]))
for name,points in samples.items():
 a=Image.open(f'img/rooms-wide/west-{k}-{name}-v1.webp').getchannel('A')
 for x,y,f in points:
  if a.getpixel((x,y))!=f*255:print(name,x,y,f)
