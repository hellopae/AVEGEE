"""Measure room occlusion in quarter units using the production book rig."""
import json
import sys

import numpy as np
from PIL import Image, ImageChops

S = 4
X, Y = 24*S, 60*S

# Survey points in the original room grid. A blank layer or a filled-in
# railing would fool a test that only placed an upper bound on coverage.
# Each pair contains solid object pixels followed by transparent gaps.
PROBES = {
    'th-dab-front-v3': ([(364,441), (635,441)], []),
    'th-canteen-landing-v3': ([(719,281)], []),
    'th-sawan-front-v3': ([(951,395)], []),
    'th-lan-ascent-v3': ([(187,217)], []),
    'th-lan-rack-v3': ([(754,282)], [(740,289), (754,288)]),
    'th-lan-scaffold-v3': ([], [(104,267), (83,272)]),
    'th-lokan-front-v3': ([(792,428)], [(830,421), (898,409)]),
    'th-ngiw-front-v3': ([(834,395)], [(820,395)]),
}


def poses(books, height):
    # Maximum fraction from the *visible* feet at each occupied pixel.
    # Taking the max here commutes with max over the union of all layers.
    weights = np.zeros((Y+4*S, 2*X), dtype=np.float32)
    scale = height * S
    for book in books:
        sheet = Image.open(book['src']).getchannel('A')
        for frames in book['clips'].values():
            for frame in frames:
                pose = Image.new('L', (weights.shape[1], weights.shape[0]))
                for part in frame:
                    u,v,w,h,x,y,p,q,dx,dy,angle = (part+[0,0,0])[:11]
                    tile = sheet.crop((u,v,u+w,v+h)).resize((round(p*scale), round(q*scale)))
                    layer = Image.new('L', pose.size)
                    at = X+dx*scale, Y+dy*scale
                    layer.paste(tile, (round(at[0]+x*scale), round(at[1]+y*scale)))
                    if angle:
                        layer = layer.rotate(-angle, center=at)
                    pose = ImageChops.lighter(pose, layer)
                left,top,right,foot = pose.getbbox()
                assert left>0 and top>0 and right<pose.width and foot<pose.height
                fraction = (foot-np.arange(pose.height)[:,None])/(foot-top)
                np.maximum(weights, fraction*(np.asarray(pose)>0), out=weights)
    return weights


def layers(room):
    w,h = room['width']*S,room['height']*S
    bg = Image.open(room['image'].split('?')[0]).convert('RGB')
    for src,depth in room['layers'].items():
        im = Image.open(src)
        assert im.size == bg.size
        alpha = im.getchannel('A')
        assert alpha.getbbox(), src
        if src.endswith('-v3.webp'):
            with open(src,'rb') as file:
                assert b'VP8L' in file.read(64), src
        composite = Image.composite(im.convert('RGB'),bg,alpha)
        assert not ImageChops.difference(composite,bg).getbbox(), src
        solid, empty = PROBES.get(src.split('/')[-1].removesuffix('.webp'), ([], []))
        for x,y in solid + empty:
            pixel = alpha.getpixel((round(x*S*im.width/w),round(y*S*im.height/h)))
            assert pixel == (255 if (x,y) in solid else 0), (src,x,y,pixel)
        yield depth,alpha.resize((w,h),Image.Resampling.NEAREST)
    for tree in room['trees']:
        tile = Image.open(tree['src']).getchannel('A')
        th = round(tree['height']*h)
        tw = round(tile.width*th/tile.height)
        alpha = Image.new('L',(w,h))
        alpha.paste(tile.resize((tw,th)),(round(tree['x']*w-tw/2),round(tree['y']*h-th)))
        yield room['height'],alpha


def scan(room, weights):
    width,height = room['width'],room['height']
    # Descending foot rows. Once passed, each cut stays in front. For
    # sloping bases the global depth is conservative (never hides less).
    cuts = sorted(layers(room),key=lambda item:item[0])
    mask = np.zeros((height*S+4*S,width*S+2*X),dtype=bool)
    scores = np.zeros((height,width),dtype=np.float32)
    head = side = count = 0
    for y in reversed(range(height)):
        spans = room['rows'][y]
        if not spans:
            continue
        while cuts and cuts[-1][0]>y+.5:
            _,alpha = cuts.pop()
            mask[:height*S,X:-X] |= np.asarray(alpha)>0
        top = y*S+S//2-Y
        band = mask[top:top+weights.shape[0]]
        # Reject empty boxes before examining the actual sprite pixels.
        sums = np.cumsum(band.any(axis=0),dtype=np.int32)
        for a,b in zip(spans[::2],spans[1::2]):
            count += b-a
            x = np.arange(a,b)*S+S//2
            for start in x[sums[x+2*X-1]>sums[x-1]]:
                covered = band[:,start:start+2*X]
                score = np.max(weights,where=covered,initial=0.)
                scores[y,start//S] = score
                if score>.35:
                    head = max(head,int(np.count_nonzero(covered & (weights>.45))))
                    side = max(side,int((covered & (weights>.35)).sum(axis=1).max()))
    worst = []
    for _ in range(8):
        y,x = map(int,np.unravel_index(scores.argmax(),scores.shape))
        worst.append([x+.5,y+.5,round(float(scores[y,x])*100,2)])
        scores[max(0,y-14):y+15,max(0,x-22):x+23] = -1
    return dict(count=count,head=head,aboveLegPixels=side,worst=worst)


data = json.load(sys.stdin)
cache = {}
for name,room in data['rooms'].items():
    height = room['height']
    if height not in cache:
        cache[height] = poses(data['books'],height*data['scale'])
    print(json.dumps([name,scan(room,cache[height])]),flush=True)
