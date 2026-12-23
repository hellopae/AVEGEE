from pathlib import Path
D=Path(__file__).parent
for name,at,ext in [('rooms','export const westRooms={','mesh'),('room-light','const westFixtures={','light'),('room-flames','const westHearths={','fire')]:
 p=Path('src/route-blockout/'+name+'.js')
 t=p.read_text();a=t.index(at)+len(at);b=t.index('\n};',a)
 p.write_text(t[:a]+'\n'+''.join((D/(k+'.'+ext)).read_text() for k in ['sala','krata','tarang','ngiw','lokan'] if (D/(k+'.'+ext)).exists()).rstrip()+t[b:])
