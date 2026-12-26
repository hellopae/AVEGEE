from PIL import Image
from pathlib import Path
D=Path(__file__).parent
out=Image.new('RGB',(1280,1600))
for x,z in enumerate(('west','cyberhell')):
 for y,q in enumerate(('-default','-off','-unlit','')):
  i=Image.open(D/(z+'-dialog'+q+'.webp'))
  out.paste(i.resize((640,400)),(640*x,400*y))
out.save(D/'modes.webp',quality=94)
