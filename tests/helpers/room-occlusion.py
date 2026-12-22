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
    'th-dab-front-v5': ([(364,441), (635,441)], []),
    'th-canteen-landing-v3': ([(719,281)], []),
    'th-sawan-front-v4': ([(951,395)], []),
    'th-lan-ascent-v3': ([(187,217)], []),
    'th-lan-rack-v3': ([(754,282)], [(740,289), (754,288)]),
    'th-lan-scaffold-v3': ([], [(104,267), (83,272)]),
    'th-lokan-front-v5': ([(792,428)], [(830,421), (898,409)]),
    'th-ngiw-front-v4': ([(834,395)], [(820,395)]),
}


# Native artwork pixels. Test both sides of the seams, including the holes
# in the tridents and balusters, without resampling onto the walk grid.
EDGES = {
    'th-canteen-kitchen-v5': ([(1000,364)], [(1253,433),(1301,483)]),
    'th-canteen-front-v4': ([(278,481),(1185,684),(362,590)], [(279,472),(1185,675),(362,576)]),
    'th-tarang-front-v4': ([(362,752),(577,707),(663,726)], [(352,749),(562,699),(410,809)]),
    'th-krata-front-v5': ([(667,631),(1050,633),(513,739),(467,746),(505,747),(544,747),(1400,741),(1300,718),(400,719)], [(660,628),(1043,628),(514,730),(453,746),(477,747),(517,748),(1407,741),(1211,729),(382,712),(1280,722),(1331,710),(332,682)]),
    'th-krata-forge-v4': ([(1293,483),(1331,439),(1431,452),(1357,481)], [(1286,480),(1324,441),(1438,449),(1358,470)]),
    'th-krata-shed-v4': ([(1469,390),(1535,305)], [(1457,390),(1527,303)]),
    'th-dab-front-v5': ([(707,665),(1002,665),(971,703),(991,686),(625,758)], [(699,664),(1012,664),(978,699),(996,672),(621,752),(1080,751)]),
    'th-ngiw-front-v4': ([(1427,641),(1427,650),(1445,666),(1508,581),(1482,640),(1222,675),(616,644),(1101,644),(1531,664)], [(1422,644),(1431,646),(1445,660),(1499,580),(1525,636),(1450,683),(1191,688),(1536,678),(1542,635)]),
    'th-sala-desk-v4': ([(1133,484),(1154,485),(1172,478),(1234,485),(1270,478),(1364,482)], [(1125,489),(1133,480),(1154,482),(1172,474),(1234,482),(1270,472),(1364,476)]),
    'th-sala-front-v4': ([(213,725),(193,733),(168,723),(325,738)], [(213,719),(193,723),(168,718),(325,729)]),
    'th-krajok-front-v5': ([(705,642),(1012,644),(756,694),(960,696),(689,690),(1028,690),(1236,796)], [(700,641),(1018,644),(749,694),(968,696),(698,691),(1021,691),(1236,790)]),
    'th-lokan-front-v5': ([(758,611),(958,613),(671,678),(1044,677),(357,787),(1490,752),(276,737)], [(747,610),(968,611),(665,678),(1053,677),(902,693),(649,681),(643,704),(631,732),(257,735),(331,761),(360,781),(1459,761),(1532,745)]),
    'th-lokan-ice-small-v4': ([(1232,495),(1268,483)], [(1232,478),(1268,467)]),
    'th-lokan-ice-large-v4': ([(1346,450),(1440,423),(1560,385)], [(1346,441),(1440,413),(1560,375)]),
    'th-lan-front-v4': ([(660,633),(751,647)], [(649,633),(744,647)]),
    'th-sawan-front-v4': ([(645,657),(1074,657)], [(636,657),(1080,657),(1548,682)]),
    'th-tea-front-v5': ([(280,509),(477,623)], [(280,495),(477,610),(138,456),(551,715),(1536,622)]),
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
        if src.endswith(('-v3.webp','-v4.webp','-v5.webp')):
            with open(src,'rb') as file:
                assert b'VP8L' in file.read(64), src
        composite = Image.composite(im.convert('RGB'),bg,alpha)
        assert not ImageChops.difference(composite,bg).getbbox(), src
        name = src.split('/')[-1].removesuffix('.webp')
        for expected, points in zip((255, 0), EDGES.get(name, ())):
            for xy in points:
                assert alpha.getpixel(xy) == expected, (src, xy, expected)
        solid, empty = PROBES.get(name, ([], []))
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
used = {src.split('/')[-1].removesuffix('.webp')
        for room in data['rooms'].values() for src in room['layers']}
assert EDGES.keys() <= used and PROBES.keys() <= used, (EDGES.keys() | PROBES.keys()) - used
for name,room in data['rooms'].items():
    height = room['height']
    if height not in cache:
        cache[height] = poses(data['books'],height*data['scale'])
    print(json.dumps([name,scan(room,cache[height])]),flush=True)
