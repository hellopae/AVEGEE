from pathlib import Path
d=Path(__file__).parent
keys=[k for k in ['dab','lan','krajok','sawan','tea','canteen'] if (d/(k+'.samples')).exists()]
s='// Last open cell in front-object approaches on the 1000 x 535 survey.\nexport const contacts={\n'
for k in keys:s+='  '+k+':'+(d/(k+'.points')).read_text()+',\n'
s+='};\n\n// [x,y,opaque] in the original painting, including gaps and tips.\nexport const samples={\n'
for k in keys:s+='  '+k+':{\n'+(d/(k+'.samples')).read_text()+'  },\n'
Path('tests/helpers/iz3b-points.mjs').write_text(s+'};\n')
import subprocess,json
from PIL import Image
pts=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import {samples} from './tests/helpers/iz3b-points.mjs';console.log(JSON.stringify(samples));"""]))
for k in keys:
 for name,tests in pts[k].items():
  a=Image.open('img/rooms-wide/'+('asia' if k=='canteen' else 'west')+'-'+k+'-'+name+'-v1.webp').getchannel('A')
  for x,y,ink in tests:
   if a.getpixel((x,y))!=ink*255: print('wrong',k,name,x,y,ink)
