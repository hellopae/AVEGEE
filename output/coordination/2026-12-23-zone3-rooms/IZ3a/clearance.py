from pathlib import Path
from PIL import ImageFilter
import sys,cv2
D=Path(__file__).parent
for key in ['sala','krata','tarang','ngiw','lokan']:
 sys.argv=[None,key]
 exec((D/'walk.py').read_text().split('print(\'old\'')[0].replace("print(room,data['fades'])",""))
 print(key)
 for rx,ry in [(5,2),(6,3),(8,4)]:
  bound=np.array(base.filter(ImageFilter.MaxFilter(rx*2+1)))>0 if rx==ry else cv2.dilate(solid.astype('uint8'),np.ones((ry*2+1,rx*2+1),'uint8'))>0
  lost=~now&old&~bound
  areas=cv2.connectedComponentsWithStats(lost.astype('uint8'))[2]
  print(rx,ry,lost.sum(),areas[1:].tolist()[:20])
