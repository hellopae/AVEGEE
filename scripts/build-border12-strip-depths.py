#!/usr/bin/env python3
"""N3b (item 5): give slanted foreground rails of border 1-2 a depth per vertical strip (src/route-scenery.js stripPiece) instead of one depth for the whole picture.
Each strip's depth = the lowest opaque row of that strip of the SAME picture, in world units, so a hero standing behind the rail's low end is drawn behind it as he already is at its high end.
Patches the layer lines of src/frontier-layout-th-asia.js (adds "stripDepth":{"unit":12,"depths":[...]} after "depth"); art untouched.   python3 scripts/build-border12-strip-depths.py"""
import json, re
from pathlib import Path
import numpy as np
from PIL import Image
root = Path(__file__).resolve().parents[1]
PIECES = ['th-road-near-rail-front', 'bridge-near-rail', 'landing-near-rail', 'pool-road-rail-front', 'jade-bridge-near-rail',
          'western-terrace-end-rail', 'pool-rail-west-span-front']
UNIT = 12
path = root / 'src/frontier-layout-th-asia.js'
text = path.read_text()
for name in PIECES:
    m = re.search(r'\{"src":"(img/frontier-route/[^"]*/' + re.escape(name) + r'\.webp)","x":([\d.]+),"y":([\d.]+),"w":([\d.]+),"h":([\d.]+),"depth":([\d.]+)(,"stripDepth":\{[^}]*\})?\}', text)
    assert m, name
    src, x, y, w, h, depth = m.group(1), *map(float, m.groups()[1:6])
    a = np.array(Image.open(root / src).convert('RGBA'))[..., 3] > 40
    ah, aw = a.shape; sc = aw / w
    depths = []
    for i in range(int(np.ceil(w / UNIT))):
        c0, c1 = int(i * UNIT * sc), min(aw, int((i + 1) * UNIT * sc))
        rows = np.where(a[:, c0:c1].any(axis=1))[0]
        depths.append(round(y + (rows.max() + 1) / ah * h, 1) if len(rows) else round(depth, 1))
    new = m.group(0).split(',"stripDepth"')[0].rstrip('}') + ',"stripDepth":' + json.dumps({'unit': UNIT, 'depths': depths}, separators=(',', ':')) + '}'
    text = text.replace(m.group(0), new); print(name, 'was depth', depth, '->', min(depths), '..', max(depths), len(depths), 'strips')
path.write_text(text)
