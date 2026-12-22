"""Bake --route th:asia (default) or --route asia:west or --courtyard [asia] or --town [asia] or --rooms with Python 3, Pillow and Node. Run from the repo root."""
import argparse
import json
import math
import re
import subprocess
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

DEST = Path("img/frontier-route")
MODULE = Path("src/route-blockout/baked.js")


def read_scene(courtyard=False, route="th:asia"):
    if route == "asia:west":
        return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
            import {asiaWest} from './src/route-blockout/asia-west.js';
            import {mesh} from './src/route-blockout/mesh.js';
            import {BORDER23_LAYOUT} from './src/frontier-layout-asia-west.js';
            import {routeRow} from './src/route-geometry.js';
            import {frontierActorHeight} from './src/frontier-view-metrics.js';
            const {bounds,foot,backdrop}=asiaWest;
            const {corridor}=routeRow('asia:west');
            const posts=asiaWest.posts.filter(p=>p.railPost).map(p=>p.id);
            const {tiles,layers}=BORDER23_LAYOUT.scenery;
            // Existing tree and stone alpha also counts towards the silhouette.
            const retained=layers.filter(p=>
                !backdrop.some(id=>p.src.endsWith('/'+id+'.webp'))).map(p=>({
                src:p.src,x:Math.round(p.x/3),y:Math.round(p.y/3),
                w:Math.round(p.w/3),h:Math.round(p.h/3),depth:p.depth/3,
                stripDepth:p.stripDepth&&{unit:p.stripDepth.unit/3,depths:p.stripDepth.depths.map(d=>d/3)}
            }));
            console.log(JSON.stringify({route:'asia:west',foot,tiles,posts,corridor,hero:frontierActorHeight('yama',1,'asia:west'),
                patches:[{name:'asia-west',bounds,backdrop,retained,...mesh(asiaWest)}]}));
        """]))

    if courtyard:
        return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
            const zone=process.argv[1];
            const {courtyard:region}=await import(zone==='asia'?
                './src/route-blockout/courtyard-asia.js':'./src/route-blockout/courtyard.js');
            import {mesh} from './src/route-blockout/mesh.js';
            import {FRONTIER_COURTYARD_ART} from './src/frontier-courtyard-art.js';
            const {bounds,foot,body,fires,lighting,sentries}=region;
            const [x,y,w,h]=bounds;
            console.log(JSON.stringify({foot,body,scale:1,
                zone,patches:[{name:"courtyard",bounds,fires,lighting,sentries,...mesh(region)}],
                tiles:[{x,y,w,h,src:FRONTIER_COURTYARD_ART[zone].background}]}));
        """, "asia" if courtyard == "asia" else "th"]))

    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
        import {routeRow} from './src/route-geometry.js';
        import {regions} from './src/route-blockout/regions.js';
        import {mesh} from './src/route-blockout/mesh.js';
        import {BORDER12_REDRAW} from './src/frontier-layout-th-asia.js';
        import {frontierActorHeight} from './src/frontier-view-metrics.js';
        const {corridor}=routeRow('th:asia');
        // The low rail includes its stone caps and lotus finials. Flames
        // are handled separately. Towers and buildings are full cover.
        const posts=Object.values(regions).flatMap(r=>r.posts)
            .filter(p=>!p.flame&&!p.structureOnly&&p.rings?.length&&p.rings.at(-1)[0]<=42)
            .map(p=>p.id);
        const patches=Object.entries(regions).map(([name,region])=>{
            const {bounds,clip,replace,buildings}=region;
            const retained=buildings?.map(id=>BORDER12_REDRAW.scenery.layers.find(
                layer=>layer.src.endsWith('/'+id+'.webp')));
            return {name,bounds,clip,replace,retained,...mesh(region)};
        });
        console.log(JSON.stringify({patches,posts,corridor,hero:frontierActorHeight('yama'),foot:regions.bp1.foot,tiles:BORDER12_REDRAW.scenery.tiles}));
    """]))


def depth_at(line, x):
    for (a, b), (c, d) in zip(line, line[1:]):
        if x <= c:
            return b + (d-b) * max(0, x-a) / (c-a)
    return line[-1][1]


# Separable dilation, expand occupied intervals on each axis.
def expand(image, radius):
    result = Image.new("L", image.size)
    for y in range(image.height):
        pixels = image.crop((0, y, image.width, y+1)).tobytes()
        line = bytearray(image.width)
        for run in re.finditer(rb"\xff+", pixels):
            start, end = max(0, run.start()-radius), min(image.width, run.end()+radius)
            line[start:end] = b"\xff" * (end-start)
        result.paste(Image.frombytes("L", (image.width, 1), bytes(line)), (0, y))
    return result


def walk_spans(walk, left):
    size = walk.size
    spans = []
    for y in range(size[1]):
        row = []
        open_span = False
        for x in range(size[0]):
            if (walk.getpixel((x, y)) == 255) != open_span:
                row.append(x+left)
                open_span = not open_span
        if open_span:
            row.append(left+walk.width)
        spans.append(row)
    return spans


def trim_silhouette(obj, alpha, art, top, scale):
    # At the silhouette only, discard the low-chroma paving and blue water
    # around the pale coping, leaving interior shadows and relief intact.
    x0, y0, x1, y1 = alpha.getbbox()
    for x in range(x0, x1):
        column = alpha.crop((x, y0, x+1, y1)).getbbox()
        if not column:
            continue
        first, last = y0+column[1], y0+column[3]
        for y in range(first, min(first+5, last)):
            r, g, b = art.getpixel((x, y))
            if (r >= 180 and r >= b) or r-b >= 65:
                break
            alpha.putpixel((x, y), 0)
        if obj.get("flameTop") or obj.get("goldTop"):
            edge = obj["flameTop"] or obj["goldTop"]
            for y in range(first, min(last, round((edge-top)*scale))):
                r, g, b = art.getpixel((x, y))
                keep = (r > 225 and (r-b > 90 or g > 210)) if obj["flameTop"] else r-b > 30
                if not keep:
                    alpha.putpixel((x, y), 0)


def cover_rows(patches, walk, body, atlas):
    # Project the union in front of each possible foot row. A pair of
    # overlapping roofs must only count once. Ignore trees (their own FX).
    masks = []
    for patch in patches:
        for layer in patch["layers"] + patch.get("retained", []):
            x, y, w, h = (layer[k] for k in ("x", "y", "w", "h"))
            if atlas and "source" in layer:
                u, v = layer["source"]
                alpha = atlas.crop((u, v, u+w, v+h))
            else:
                with Image.open(layer["src"]) as image:
                    alpha = image.getchannel("A").resize((w, h), Image.Resampling.BOX)
            strips = layer.get("stripDepth")
            if strips:
                unit = strips["unit"]
                for i, depth in enumerate(strips["depths"]):
                    a, b = round(i*unit), min(w, round((i+1)*unit))
                    if b > a:
                        masks.append((x+a, y, depth, alpha.crop((a, 0, b, h))))
            else:
                masks.append((x, y, layer["depth"], alpha))

    radius, head, feet = body
    rows = []
    for v in range(walk.height):
        band = Image.new("L", (walk.width, head-feet))
        for x, y, depth, alpha in masks:
            if depth < v or y >= v-feet or y+alpha.height <= v-head:
                continue
            box = (x, 0, x+alpha.width, head-feet)
            sample = alpha.crop((0, v-head-y, alpha.width, v-feet-y))
            band.paste(ImageChops.lighter(band.crop(box), sample), box)
        mean = band.resize((walk.width, 1), Image.Resampling.BOX).filter(ImageFilter.BoxBlur((radius, 0)))
        valid = walk.crop((0, v, walk.width, v+1)).point(lambda a: 255 if a == 255 else 0)
        mean = ImageChops.darker(mean, valid)
        # Separate enter and leave thresholds for hysteresis at the edges.
        rows.append([walk_spans(mean.point(lambda a: 255 if a >= threshold else 0), 0)[0]
                     for threshold in (150, 128)])
    return rows


def border_walk(scene, walk, atlas, flames):
    """Limit leg overlap on both routes in world pixels, before RLE encoding."""
    height = scene["hero"]
    rows, radius = math.ceil(height), round(.14*height)
    face = [i for i in range(rows) if .42 < (rows-i-.5)/height < .75]
    posts = set(scene["posts"])
    corridor = [(int(u*walk.width), int(v*walk.height)) for u, v in scene["corridor"]]
    masks = []
    for patch in scene["patches"]:
        for layer in patch["layers"]:
            x, y, w, h = (layer[k] for k in ("x", "y", "w", "h"))
            strips = layer.get("stripDepth")
            if layer["id"] in flames:
                # Fill the pocket behind a brazier only on broad paving. Keep
                # two heights open behind it and half a height on each side
                # so a stair or branch can still pass the post.
                pad = math.ceil(height/2)
                top = y + int(.36*height)
                # A wide landing can still be a turn on the patrol path.
                # Reserve a full actor height plus foot clearance at each vertex.
                if any(math.hypot(max(x-u, u-x-w, 0), max(top-v, v-layer["depth"], 0))
                       < height + scene["foot"][0] for u, v in corridor):
                    continue
                edge = int(layer["depth"] - .75*height)
                if walk.crop((x-pad, top-2*rows, x+w+pad, edge)).getextrema()[0] != 255:
                    continue
            elif not strips and layer["id"] not in posts:
                continue
            if atlas:
                u, v = layer["source"]
                alpha = atlas.crop((u, v, u+w, v+h))
            else:
                with Image.open(layer["src"]) as image:
                    alpha = image.getchannel("A")
            # Sample the odd pixels of a 2x render. Allow a little margin
            # for bilinear filtering along a sloping or translucent edge.
            alpha = alpha.transform((2*w, 2*h), Image.Transform.EXTENT, (0, 0, *alpha.size),
                                    Image.Resampling.BILINEAR).resize((w, h), Image.Resampling.NEAREST)
            alpha = alpha.point(lambda a: 255 if a > 125 else 0)
            if not strips:
                masks.append((x, y, layer["depth"], alpha))
                continue
            unit = strips["unit"]
            for i, depth in enumerate(strips["depths"]):
                a, b = int(i*unit), min(w, int((i+1)*unit))
                if b > a:
                    masks.append((x+a, y, depth, alpha.crop((a, 0, b, h))))

    def blocked(band, fraction):
        mean = band.resize((walk.width, 1), Image.Resampling.BOX).filter(ImageFilter.BoxBlur((radius, 0)))
        return mean.point(lambda a: 255 if a >= math.ceil(fraction*255) else 0)

    # Combine adjacent pieces before counting. The 2x probe starts at
    # round(-.14 * 2 * height), i.e. x-9 through x+7 in backing pixels.
    # Also check the face one column to the right for fractional positions.
    cut = Image.new("L", walk.size)
    for v in range(walk.height):
        band = Image.new("L", (walk.width, rows))
        for x, y, depth, alpha in masks:
            if depth < v+.5 or y >= v or y+alpha.height <= v-rows:
                continue
            box = (x, 0, x+alpha.width, rows)
            sample = alpha.crop((0, v-rows-y, alpha.width, v-y))
            band.paste(ImageChops.lighter(band.crop(box), sample), box)
        head = band.crop((0, face[0], walk.width, face[-1]+1))
        face_cut = blocked(head, .10)
        line = ImageChops.lighter(blocked(band, .36), face_cut)
        cut.paste(ImageChops.lighter(face_cut, line.crop((-1, 0, walk.width-1, 1))), (0, v))
    floor = ImageChops.subtract(walk, cut).point(lambda a: 255 if a == 255 else 0)
    # A post can leave an isolated sliver on the water side of the new edge.
    start = corridor[0]
    if not floor.getpixel(start):
        raise ValueError("Blocked route entrance")
    ImageDraw.floodfill(floor, start, 128)
    return floor.point(lambda a: 255 if a == 128 else 0)


def bake(scene):
    scale = scene.get("scale", 3)
    courtyard = scene["patches"][0]["name"] == "courtyard"
    asia = scene.get("zone") == "asia"
    module = MODULE.with_name("courtyard-asia-baked.js" if asia else "courtyard-baked.js") if courtyard else MODULE
    border23 = scene.get("route") == "asia:west"
    if border23:
        module = MODULE.with_name("asia-west-baked.js")
    patches = scene["patches"]
    flames = {obj["id"] for p in patches for obj in p["solids"] if obj.get("flameTop")}
    ids = [obj["id"] for p in patches for obj in p["solids"]]
    if len(ids) != len(set(ids)):
        raise ValueError("Solid IDs must be unique across all regions")
    left = top = 0
    right = max(p["bounds"][2] for p in patches)
    bottom = max(p["bounds"][3] for p in patches)
    size = (right-left, bottom-top)
    art = Image.new("RGB", tuple(v*scale for v in size))
    for tile in scene["tiles"]:
        x, y = tile["x"], tile["y"]
        if border23:
            # V5 tiles are already in source pixels, including their origins.
            if x < art.width and y < art.height:
                with Image.open(tile["src"]) as image:
                    art.paste(image, (x, y))
            continue
        if x >= right or y >= bottom or x+tile["w"] <= left or y+tile["h"] <= top:
            continue
        with Image.open(tile["src"]) as image:
            assert image.size == (tile["w"]*scale, tile["h"]*scale)
            art.paste(image, ((x-left)*scale, (y-top)*scale))

    def project(faces, factor=scale):
        alpha = Image.new("L", (size[0]*factor, size[1]*factor))
        draw = ImageDraw.Draw(alpha)
        for face in faces:
            points = [(round((x-left)*factor), round((y-h-top)*factor)) for x, y, h in face]
            draw.polygon(points, fill=255)
        return alpha

    # A cell must be entirely on a floor. Expand solid bases by the rectangular
    # foot before sampling, so corners are safe even for fractional positions.
    # Sample navigation at 3x even when the source painting is native size.
    nav_scale = 3
    floor = project((f for p in patches for obj in p["ground"] for f in obj["faces"]), nav_scale)
    solid = project((f for p in patches for obj in p["solids"] for f in obj["bases"]), nav_scale)
    rx, ry = scene["foot"]
    transpose = Image.Transpose.TRANSPOSE
    blocked = expand(expand(solid, rx*nav_scale).transpose(transpose), ry*nav_scale).transpose(transpose)
    floor.paste(0, mask=blocked)
    walk = floor.resize(size, Image.Resampling.BOX)

    # The courtyard paint already exists on the background. Pack just the
    # alpha masks in one texture to clip actors without resampling the scene.
    atlas = Image.new("L", size) if courtyard or border23 else None
    if asia:
        # Restrict crown sheets to the leaf clusters. Keep the branch profiles
        # separate: dark bark and gaps between leaves need opposite treatment.
        red, green, blue = art.split()
        leaves = ImageChops.subtract(red, green).point(lambda d: 255 if d >= 27 else 0)
        leaves = ImageChops.darker(leaves, ImageChops.subtract(red, blue).point(lambda d: 255 if d >= 15 else 0))
        leaves = leaves.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    u = v = shelf = 0

    def cut(obj, dest, clip):
        nonlocal u, v, shelf, atlas
        alpha = project(obj["faces"])
        if clip:
            # Preserve the original BP1 edge pixels, including the pier seam.
            box = tuple(v*scale for v in clip)
            cropped = alpha.crop(box)
            alpha = Image.new("L", art.size)
            alpha.paste(cropped, box)
        if asia and obj["id"].endswith("-leaves"):
            alpha = ImageChops.darker(alpha, leaves)
        if border23 and obj.get("flameTop"):
            edge = round(obj["flameTop"]*scale)
            x0, y0, x1, _ = alpha.getbbox()
            box = (x0, y0, x1, edge)
            red, green, blue = art.crop(box).split()
            warm = ImageChops.subtract(red, blue).point(lambda d: 255 if d > 90 else 0)
            core = green.point(lambda g: 255 if g > 210 else 0)
            flame = ImageChops.darker(red.point(lambda r: 255 if r >= 225 else 0),
                                      ImageChops.lighter(warm, core))
            alpha.paste(ImageChops.darker(alpha.crop(box), flame), box)
        elif not courtyard and not border23:
            trim_silhouette(obj, alpha, art, top, scale)
        # Integral world bounds keep crop and strip coordinates on the same grid.
        x0, y0, x1, y1 = alpha.getbbox()
        x, y = x0//scale, y0//scale
        w, h = (x1+scale-1)//scale-x, (y1+scale-1)//scale-y
        box = (x*scale, y*scale, (x+w)*scale, (y+h)*scale)
        layer = dict(id=obj["id"])
        if atlas:
            if u+w > atlas.width:
                u, v, shelf = 0, v+shelf+1, 0
            if v+h > atlas.height:
                larger = Image.new("L", (atlas.width, atlas.height*2))
                larger.paste(atlas)
                atlas = larger
            assert w <= atlas.width
            mask = alpha.crop(box)
            if border23:
                mask = mask.resize((w, h), Image.Resampling.BOX)
            atlas.paste(mask, (u, v))
            layer["source"] = [u, v]
            u += w+1
            shelf = max(shelf, h)
        else:
            piece = Image.new("RGBA", (w*scale, h*scale))
            piece.paste(art.crop(box), mask=alpha.crop(box))
            path = dest / (obj["id"]+".webp")
            piece.save(path, lossless=True, exact=True, method=6)
            layer["src"] = path.as_posix()
        layer.update(x=x+left, y=y+top, w=w, h=h)
        if "line" in obj:
            # Steep dock sides need half units to stay within two units
            # of their base at both edges of a strip.
            line = obj["line"]
            slope = max(abs(d-b)/(c-a) for (a, b), (c, d) in zip(line, line[1:]))
            unit = 4 if slope <= 1 else 1 if slope <= 4 else 0.5
            starts = (j*unit for j in range(math.ceil(w/unit)))
            depths = [round(depth_at(line, x+left+(i+min(i+unit, w))/2), 3) for i in starts]
            layer.update(depth=max(depths), stripDepth=dict(unit=unit, depths=depths))
        else:
            layer.update(depth=obj["depth"])
        return layer

    for patch in patches:
        bounds = patch["bounds"]
        patch["spans"] = []  # Filled after all neighbouring projections are available.
        name = patch["name"]
        dest = DEST / ("bp1" if name == "bp1" else
                       "bp2a" if name in ("gate", "west", "pool", "north") else "bp2b")
        if border23:
            dest = DEST / "b23"
        if courtyard:
            dest = Path(scene["tiles"][0]["src"]).parent
        dest.mkdir(exist_ok=True)
        patch.pop("ground")
        patch["layers"] = [cut(obj, dest, bounds if patch.get("clip") else None)
                           for obj in patch.pop("solids") if not obj.get("structureOnly")]

    if atlas:
        path = dest / ("mask.webp" if border23 else "zg2.webp" if asia else "bp3.webp")
        patch["atlas"] = path.as_posix()
        image = Image.new("RGBA", (atlas.width, v+shelf))
        image.putalpha(atlas.crop((0, 0, *image.size)))
        image.save(path, lossless=True, exact=True, method=6)
    body = scene.get("body", [5, 27, 2])
    command = "scripts/build-route-blockout.py" + (" --courtyard" if courtyard else "")
    if asia:
        command += " asia"
    if border23:
        command += " --route asia:west"
    # Keep the original silhouette transitions independent of walk clearance.
    coverage = cover_rows(patches, walk, body, atlas)
    if not courtyard:
        walk = border_walk(scene, walk, atlas, flames)
    for patch in patches:
        bounds = patch["bounds"]
        patch["spans"] = walk_spans(walk.crop(bounds), bounds[0])
    if border23:
        patch.pop("retained")
    module.write_text(f"// Generated by {command}\nexport const patches = " +
                      json.dumps(patches, separators=(",", ":")) +
                      ";\nexport const baked = patches[0];\nexport const cover = " +
                      json.dumps(coverage, separators=(",", ":")) + ";\n")


def room_walk(scene, walk, depths):
    """Reserve the upper body *behind* each layer, using its actual alpha.
    Work in picture coordinates, independently of the view's device scale.
    """
    width, height = walk.size
    # All four outfits, including lateral reach during a stride. Leave the
    # lower 30% for the rail, with margin for pixel rounding and raised feet.
    half_width = math.ceil(.040 * height)
    overlap = int(.032 * height)
    blocked = Image.new("L", walk.size)
    draw = ImageDraw.Draw(blocked)

    def block(alpha, depth, pad=0):
        alpha = alpha.resize(walk.size, Image.Resampling.BOX)
        for x in range(width):
            column = alpha.crop((x, 0, x+1, height)).getbbox()
            if not column:
                continue
            start = column[1] + overlap - pad
            if start <= depth:
                draw.line((x, start, x, depth), 255)

    for name, src in scene["cuts"].items():
        with Image.open(src) as image:
            # Equal depths draw the actor last (stable sort).
            block(image.getchannel("A"), depths[name]-1)
    for tree in scene["trees"]:
        alpha = Image.new("L", walk.size)
        with Image.open(tree["src"]) as image:
            h = round(tree["height"] * height)
            w = round(h * image.width / image.height)
            alpha.paste(image.getchannel("A").point(lambda a: 255 if a else 0).resize((w, h)),
                        (round(tree["x"]*width-w/2), round(tree["y"]*height-h)))
        block(alpha, height, 4)  # allow for wind
    walk = ImageChops.subtract(walk, expand(blocked, half_width))

    # Round corners and close slivers between neighbouring props. Opening
    # (erode, then dilate) cannot introduce any newly walkable pixels.
    # Preserve the six-unit centre aisle to the crane stairs.
    radius = 3 if "lights-near" in depths else 6

    def grow(im):
        out = Image.new("L", im.size)
        cache = {}
        for dy in range(-radius, radius+1):
            rx = int(math.sqrt(radius**2-dy*dy))
            if rx not in cache:
                cache[rx] = expand(im, rx)
            strip = cache[rx]
            shifted = Image.new("L", im.size)
            shifted.paste(strip, (0, dy))
            out = ImageChops.lighter(out, shifted)
        return out

    opened = grow(ImageChops.invert(grow(ImageChops.invert(walk))))
    entry = (520, 320) if "kitchen" in depths else (width//2, round(height*.85))
    if not opened.getpixel(entry):
        raise ValueError("Blocked room entrance: " + scene["image"])
    ImageDraw.floodfill(opened, entry, 128)
    return opened.point(lambda p: 255 if p == 128 else 0)


def floor_bands(scene, depths=None):
    left, top, right, bottom = scene["bounds"]
    rx, ry = scene["foot"]
    floors = [face for obj in scene["ground"] for face in obj["faces"]]
    bases = [face for obj in scene["solids"] for face in obj["bases"]
             if len({tuple(p) for p in face}) >= 3]
    bands = []
    step = bottom if depths else 256
    for start in range(top, bottom, step):
        stop = min(start+step, bottom)
        # Pad with neighbouring geometry *before* eroding. Erode the union
        # so landing/stair joins are not treated as two exposed edges.
        size = right-left+2*rx, stop-start+2*ry
        obstacle = Image.new("L", size, 255)
        draw = ImageDraw.Draw(obstacle)
        for faces, ink in ((floors, 0), (bases, 255)):
            for face in faces:
                draw.polygon([(round(x-left)+rx, round(y-h-start)+ry) for x,y,h in face], ink)
        transpose = Image.Transpose.TRANSPOSE
        expanded = expand(expand(obstacle, rx).transpose(transpose), ry).transpose(transpose)
        walk = ImageChops.invert(expanded.crop((rx, ry, size[0]-rx, size[1]-ry)))
        if depths:
            walk = room_walk(scene, walk, depths)
        rows = []
        for i, row in enumerate(walk_spans(walk, left)):
            if not rows or rows[-1][1] != row:
                rows.append([i, row])
        bands.append(json.dumps(rows, separators=(",", ":")))

    return step, bands


def bake_rooms():
    # The existing room layers are keyed by the same IDs as their solids.
    # Their front edge determines when an actor is in front of the cutout.
    rooms = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
        import {roomFrontTrees} from './src/room.js';
        import {allRooms as rooms,in2Rooms,roomCuts} from './src/route-blockout/rooms.js';
        import {mesh} from './src/route-blockout/mesh.js';
        console.log(JSON.stringify(Object.fromEntries(Object.entries(rooms).map(([key,room])=>
            [key,{image:room.image,bounds:room.bounds,foot:room.foot,cuts:roomCuts(key),
                  sloped:room.sloped,trimLayers:key in in2Rooms,
                  trees:roomFrontTrees(room.image,{k:key},true),frontAt:room.frontAt,...mesh(room)}]))));
    """]))
    output = {}
    for key, scene in rooms.items():
        _, _, width, height = scene["bounds"]
        depth = {o["id"]: max(y for base in o["bases"] for _, y, _ in base)
                 for o in scene["solids"] if "line" not in o}
        depth["front"] = depth[scene["frontAt"]] if "frontAt" in scene else height
        step, bands = floor_bands(scene, depth)
        layers = {}
        layer_rows = {}
        for name, path in scene["cuts"].items():
            if not Path(path).is_file():
                raise FileNotFoundError(path)
            if name != "front":
                layers[path] = depth[name]
                if scene["trimLayers"]:
                    # Room cutouts are full-frame, even a single lantern.
                    # Find the first and last painted rows once, offline.
                    with Image.open(path) as image:
                        _, top, _, bottom = image.getchannel("A").getbbox()
                        layer_rows[path] = [top, bottom]
        output[key] = dict(image=scene["image"], width=width, height=height,
                           depth=layers, front=scene["cuts"]["front"],
                           frontDepth=depth[scene["frontAt"]] if "frontAt" in scene else None,
                           step=step, bands=bands)
        if layer_rows:
            output[key]["layerRows"] = layer_rows
        if scene.get("sloped"):
            # Only these cutouts have a long oblique front. Keep the base
            # contour so the hero can pass the shallow end first.
            output[key]["sloped"] = [
                [[x, y] for x, y, _ in obj["bases"][0]]
                for obj in scene["solids"] if obj["id"] in scene["sloped"]
            ]
    MODULE.with_name("rooms-baked.js").write_text(
        "// Generated by scripts/build-route-blockout.py --rooms\nexport const roomFloors = " +
        json.dumps(output, indent=2) + ";\n")


def bake_town(zone):
    suffix = "-asia" if zone == "asia" else ""
    # No colour atlas. Keep projected faces for clipping the actors against
    # the already composited (lit, moving) ground. Work in bounded row bands.
    scene = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
        import {town,townMesh} from './src/route-blockout/town""" + suffix + """.js';
        console.log(JSON.stringify({...townMesh(),bounds:town.bounds,foot:town.foot}));
    """]))
    step, bands = floor_bands(scene)
    cuts = []
    for obj in scene["solids"]:
        if obj.get("structureOnly"):
            continue
        # A rail is a sequence of sloping quads. Posts use the projected
        # outline of the stacked diamond sections, not their bounding box.
        if "line" in obj:
            line = obj["line"]
            for i, (a, b) in enumerate(zip(line, line[1:])):
                base, cap = obj["faces"][i*6:i*6+2]
                points = [cap[0], cap[1], base[2], base[3]]
                cuts.append([[a, b], [[x,y-h] for x,y,h in points]])
        else:
            rings = [obj["faces"][0]] + obj["faces"][1::6]
            points = [r[0] for r in rings] + [r[2] for r in reversed(rings)] + [rings[0][3]]
            cuts.append([obj["depth"], [[round(x,2),round(y-h,2)] for x,y,h in points]])
    out = MODULE.with_name(f"town{suffix}-baked.js")
    out.write_text("// Generated by scripts/build-route-blockout.py --town" + (" asia" if suffix else "") + "\n" +
                   "export const bounds = " + json.dumps(scene["bounds"]) + ";\n" +
                   f"export const step = {step};\nexport const bands = [\n" +
                   "".join("  '" + band + "',\n" for band in bands) +
                   "];\nexport const cuts = " + json.dumps(cuts,separators=(",",":")) + ";\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    target = parser.add_mutually_exclusive_group()
    target.add_argument("--route", default="th:asia", choices=("th:asia", "asia:west"))
    target.add_argument("--courtyard", nargs="?", const="th", choices=("th", "asia"))
    target.add_argument("--town", nargs="?", const="th", choices=("th", "asia"))
    target.add_argument("--rooms", action="store_true")
    args = parser.parse_args()
    if args.rooms:
        bake_rooms()
    elif args.town:
        bake_town(args.town)
    else:
        bake(read_scene(args.courtyard, args.route))
