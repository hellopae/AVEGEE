"""Compare the shipped alpha, including the downsampled atlas, with the art."""
import json
import sys
from pathlib import Path

from PIL import Image

route = sys.argv[1]
edges = json.loads(Path(__file__).with_suffix('.json').read_text())[route]
data = json.load(sys.stdin)
caps = data['caps']
measured = set()
pieces = {}
for patch in data['patches']:
    atlas = Image.open(patch['atlas']).getchannel('A') if patch.get('atlas') else None
    for layer in patch['layers']:
        name = layer['id']
        if 'stripDepth' in layer or name in edges:
            measured.add(name)
        elif name not in caps:
            continue
        if atlas:
            u, v = layer['source']
            alpha = atlas.crop((u, v, u+layer['w'], v+layer['h']))
        else:
            alpha = Image.open(layer['src']).getchannel('A')
        pieces[name] = (alpha, 3 if atlas else 1, layer['x']*3, layer['y']*3)

assert measured == set(edges), measured.symmetric_difference(edges)
assert set(caps) <= pieces.keys() and set(caps.values()) <= measured


def top(name, x):
    alpha, step, left, upper = pieces[name]
    col = (x-left)//step
    if 0 <= col < alpha.width:
        for row in range(alpha.height):
            if alpha.getpixel((col, row)) >= 128:
                return upper + row*step
    return None


errors = []
for name, points in edges.items():
    posts = [key for key, rail in caps.items() if rail == name]
    for x, y in points:
        lip = top(name, x)
        # Also catch a post remasking the floor above a correct handrail.
        post_tops = (top(k, x) for k in posts)
        highest = min((v for v in post_tops if v is not None), default=lip)
        if lip is None or abs(lip-y) > 3 or highest < y-3:
            errors.append((name, x, y, lip, highest))
assert not errors, (len(errors), 'rail, native x, painted y, mask y, post y', errors[:10])

# A solid beam, transparent gap and lower bar at the same column.
if route == 'asia:west':
    for name, x, rows in [('junction-front', 704, (466, 468, 471)),
                          ('falls-front', 817, (750, 754, 757))]:
        alpha, step, left, upper = pieces[name]
        assert [alpha.getpixel((x-left//3, y-upper//3)) for y in rows] == [255, 0, 255], name
