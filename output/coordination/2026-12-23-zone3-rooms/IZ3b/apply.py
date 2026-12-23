from pathlib import Path
import subprocess
D=Path(__file__).parent
for name,at,ext in [('rooms','export const westRooms={','mesh'),('room-light','const westFixtures={','light'),('room-flames','const westHearths={','fire')]:
 p=Path('src/route-blockout/'+name+'.js')
 t=p.read_text();a=t.index(at)+len(at);b=t.index('\n};',a)
 base=subprocess.check_output(['git','show','HEAD:'+str(p)],text=True).split(at)[1].split('\n};')[0]
 p.write_text(t[:a]+base+'\n'+''.join((D/(k+'.'+ext)).read_text() for k in ['dab','lan','krajok','sawan','tea','canteen'] if (D/(k+'.'+ext)).exists()).rstrip()+t[b:])
