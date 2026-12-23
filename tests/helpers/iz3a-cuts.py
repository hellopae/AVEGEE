"""Compare native pixels and check foreground feet against every painted layer."""
import json
import sys
from PIL import Image, ImageChops, ImageDraw

info = json.loads(sys.stdin.buffer.readline())
w, h = info["size"]
order = Image.frombytes("L", (w, h), sys.stdin.buffer.read(w*h))
removed = Image.frombytes("L", (w, h), sys.stdin.buffer.read())
# Every lost legacy foot position must touch a projected solid. Allow
# the 20-pixel torso width used by room_walk to close narrow slivers.
solid = Image.new("L", (w, h))
draw = ImageDraw.Draw(solid)
for polygon in info["bases"]:
    draw.polygon([(round(x), round(y)) for x, y, _ in polygon], 255)
for rx, ry in [(10, 0), (0, 2)]:
    expanded = solid
    for i in range(1, max(rx, ry)+1):
        for sign in [-1, 1]:
            x, y = (sign*i, 0) if rx else (0, sign*i)
            expanded = ImageChops.lighter(expanded, solid.crop((x, y, w+x, h+y)))
    solid = expanded
lost = ImageChops.subtract(removed, solid)
assert not lost.getbbox(), ("lost open floor", lost.getbbox())


base = Image.open(info["image"]).convert("RGB")
for i, (name, path) in enumerate(info["layers"], 1):
    layer = Image.open(path)
    alpha = layer.getchannel("A")
    assert alpha.getbbox() and layer.size == base.size, name
    assert not ImageChops.difference(base, Image.composite(layer.convert("RGB"), base, alpha)).getbbox(), name
    for x, y, ink in info["samples"][name]:
        assert alpha.getpixel((x, y)) == ink * 255, (name, x, y, ink)
    # Stable sort places tied scenery behind Yama. Include the centre,
    # contact shadow and soles below it, even thin edges between grid points.
    ahead = order.point(lambda v: 255 if v > i else 0)
    mask = alpha.resize((w, h), Image.Resampling.BOX).point(lambda v: 255 if v else 0)
    for offset in range(9):
        hits = ImageChops.darker(ahead, mask.crop((0, offset, w, h + offset)))
        assert not hits.getbbox(), (name, offset, hits.getbbox(), hits.histogram()[255])
