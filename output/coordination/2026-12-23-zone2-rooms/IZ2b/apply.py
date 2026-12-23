from pathlib import Path
import sys
D=Path(__file__).parent
for name,at,ext in [('rooms','export const asiaRooms={','mesh'),('room-light','const asiaFixtures={','light')]:
 p=Path('src/route-blockout/'+name+'.js')
 t=p.read_text();a=t.index(at)+len(at);b=t.index('\n  lokan:',a)
 p.write_text(t[:a]+'\n'+''.join((D/(k+'.'+ext)).read_text() for k in ['dab','lan','krajok','sawan','tea','canteen'] if (D/(k+'.'+ext)).exists()).rstrip()+t[b:])
