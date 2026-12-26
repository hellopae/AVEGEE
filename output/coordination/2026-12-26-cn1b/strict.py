"""Check native alpha against the painting and the game's per-cell draw order."""
import json
import sys
from PIL import Image, ImageChops

info = json.loads(sys.stdin.buffer.readline())
w, h = info["size"]
# One byte per cell. Zero marks an inaccessible foot centre. The other
# values encode the number of layers already painted when the hero draws.
order = Image.frombytes("L", (w,h), sys.stdin.buffer.read())
base = Image.open(info["image"].split("?")[0]).convert("RGB")
for i, (name, path) in enumerate(info["layers"], 1):
    layer = Image.open(path)
    alpha = layer.getchannel("A")
    assert alpha.getbbox() and layer.size == base.size, name
    assert not ImageChops.difference(base, Image.composite(layer.convert("RGB"), base, alpha)).getbbox(), name
    for x, y, ink in info["samples"][name]:
        assert alpha.getpixel((x,y)) == ink*255, (name,x,y,ink)
    import numpy as np
    foot=np.array(order)>i
    a=np.array(alpha)>0
    yy,xx=np.where(foot)
    if len(yy)==0:continue
    a=np.pad(a,((0,32),(0,1)))
    # Inclusive native range intersecting this grid cell and eight beneath it
    sat=np.pad(a.astype('int32'),((1,0),(1,0))).cumsum(axis=1,dtype=np.int32).cumsum(axis=0,dtype=np.int32)
    left,right=xx*layer.width//w,((xx+1)*layer.width+w-1)//w
    top,bottom=yy*layer.height//h,((yy+9)*layer.height+h-1)//h
    hits=(sat[bottom,right]-sat[bottom,left]-sat[top,right]+sat[top,left])>0
    if hits.any():print(name,hits.sum(),list(zip(xx[hits][:5].tolist(),yy[hits][:5].tolist())))
    print(name,'behind hero',len(xx),'overlap',hits.sum())
    assert not hits.any()
