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
    for delta in [0,.5,.999]:
        hits=np.any([a[((yy+dy+delta)*layer.height/h).astype(int),((xx+delta)*layer.width/w).astype(int)] for dy in range(0,9)],axis=0)
        if hits.any():print(name,delta,hits.sum(),list(zip(xx[hits][:4].tolist(),yy[hits][:4].tolist())))
