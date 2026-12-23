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
    foot=order.point(lambda cell:255 if cell>i else 0)
    for dy in range(15):
        hit=ImageChops.darker(foot,alpha.crop((0,dy,w,h+dy)))
        if hit.getbbox():
            print(name,dy,hit.getbbox(),hit.histogram()[255])
            break
