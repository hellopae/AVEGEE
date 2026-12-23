# Re-bake one scene for rapid iteration. Full bake required at the end.
from pathlib import Path
import json,sys
src=Path('scripts/build-route-blockout.py').read_text().split('if __name__')[0]
a=src.index('def walk_spans')
b=src.index('\ndef ',a+1)
src=src[:a]+"""def walk_spans(walk,left):
    return [[v+left for run in re.finditer(rb"\\xff+",walk.crop((0,y,walk.width,y+1)).tobytes()) for v in run.span()] for y in range(walk.height)]
""" +src[b:]
exec(src[:src.index('    MODULE.with_name("rooms-baked.js")')].replace('    for scene in rooms:',"""    for scene in rooms:
        if scene['zone']!='asia' or scene['key']!=sys.argv[1]:continue""")+"""
    path=MODULE.with_name('rooms-baked.js')
    prefix,t=path.read_text().split('export const asiaRoomFloors = ')
    obj=json.loads(t.strip().strip(';'))
    obj.update(zones['asia'])
    path.write_text(prefix+'export const asiaRoomFloors = '+json.dumps(obj,indent=2)+';\\n')
bake_rooms()""")
