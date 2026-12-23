"""Check every native cutout against the game's per-cell draw order."""
import json
import sys
from PIL import Image, ImageChops

info = json.loads(sys.stdin.buffer.readline())
w, h = info["size"]
# One byte per cell. Zero marks an inaccessible foot centre. The other
# values encode the number of layers already painted when the hero draws.
order = Image.frombytes("L", (w,h), sys.stdin.buffer.read())
for i, (name, path) in enumerate(info["layers"], 1):
    layer = Image.open(path)
    alpha = layer.getchannel("A")
    # Include narrow details between sample centres, e.g. the metal rim.
    mask = alpha.resize((w,h), Image.Resampling.BOX).point(lambda v: 255 if v else 0)
    ahead = order.point(lambda v: 255 if v > i else 0)
    for offset in range(2,9):
        hits = ImageChops.darker(ahead, mask.crop((0,offset,w,h+offset)))
        assert not hits.getbbox(), (name, offset, hits.getbbox(), hits.histogram()[255])
