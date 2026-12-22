"""Bake th:asia (default) or --courtyard [asia] or --town [asia] or --rooms with Python 3, Pillow and Node. Run from the repo root."""
import argparse
import json
import math
import re
import subprocess
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

DEST = Path("img/frontier-route")
MODULE = Path("src/route-blockout/baked.js")


def read_scene(courtyard=False):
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
        import {regions} from './src/route-blockout/regions.js';
        import {mesh} from './src/route-blockout/mesh.js';
        import {BORDER12_REDRAW} from './src/frontier-layout-th-asia.js';
        const patches=Object.entries(regions).map(([name,region])=>{
            const {bounds,clip,replace,buildings}=region;
            const retained=buildings?.map(id=>BORDER12_REDRAW.scenery.layers.find(
                layer=>layer.src.endsWith('/'+id+'.webp')));
            return {name,bounds,clip,replace,retained,...mesh(region)};
        });
        console.log(JSON.stringify({patches,foot:regions.bp1.foot,tiles:BORDER12_REDRAW.scenery.tiles}));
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
            if atlas:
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


def bake(scene):
    scale = scene.get("scale", 3)
    courtyard = scene["patches"][0]["name"] == "courtyard"
    asia = scene.get("zone") == "asia"
    module = MODULE.with_name("courtyard-asia-baked.js" if asia else "courtyard-baked.js") if courtyard else MODULE
    patches = scene["patches"]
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
    atlas = Image.new("L", size) if courtyard else None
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
        if not courtyard:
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
            atlas.paste(alpha.crop(box), (u, v))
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
        patch["spans"] = walk_spans(walk.crop(bounds), bounds[0])
        name = patch["name"]
        dest = DEST / ("bp1" if name == "bp1" else
                       "bp2a" if name in ("gate", "west", "pool", "north") else "bp2b")
        if courtyard:
            dest = Path(scene["tiles"][0]["src"]).parent
        dest.mkdir(exist_ok=True)
        patch.pop("ground")
        patch["layers"] = [cut(obj, dest, bounds if patch.get("clip") else None)
                           for obj in patch.pop("solids") if not obj.get("structureOnly")]

    if atlas:
        path = dest / ("zg2.webp" if asia else "bp3.webp")
        patch["atlas"] = path.as_posix()
        image = Image.new("RGBA", (atlas.width, v+shelf))
        image.putalpha(atlas.crop((0, 0, *image.size)))
        image.save(path, lossless=True, exact=True, method=6)
    body = scene.get("body", [5, 27, 2])
    command = "scripts/build-route-blockout.py" + (" --courtyard" if courtyard else "")
    if asia:
        command += " asia"
    module.write_text(f"// Generated by {command}\nexport const patches = " +
                      json.dumps(patches, separators=(",", ":")) +
                      ";\nexport const baked = patches[0];\nexport const cover = " +
                      json.dumps(cover_rows(patches, walk, body, atlas), separators=(",", ":")) + ";\n")


def floor_bands(scene):
    left, top, right, bottom = scene["bounds"]
    rx, ry = scene["foot"]
    floors = [face for obj in scene["ground"] for face in obj["faces"]]
    bases = [face for obj in scene["solids"] for face in obj["bases"]
             if len({tuple(p) for p in face}) >= 3]
    bands = []
    step = 256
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
        import {allRooms as rooms,in2Rooms,roomCuts} from './src/route-blockout/rooms.js';
        import {mesh} from './src/route-blockout/mesh.js';
        console.log(JSON.stringify(Object.fromEntries(Object.entries(rooms).map(([key,room])=>
            [key,{image:room.image,bounds:room.bounds,foot:room.foot,cuts:roomCuts(key),
                  sloped:room.sloped,landing:room.landing,trimLayers:key in in2Rooms,
                  frontClip:room.frontClip,frontAt:room.frontAt,...mesh(room)}]))));
    """]))
    output = {}
    for key, scene in rooms.items():
        _, _, width, height = scene["bounds"]
        step, bands = floor_bands(scene)
        depth = {o["id"]: max(y for base in o["bases"] for _, y, _ in base)
                 for o in scene["solids"] if "line" not in o}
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
                           depth=layers, frontClip=scene.get("frontClip"),
                           frontDepth=depth[scene["frontAt"]] if "frontAt" in scene else None,
                           step=step, bands=bands)
        if scene.get("landing"):
            output[key]["landing"] = scene["landing"]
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
    parser.add_argument("--courtyard", nargs="?", const="th", choices=("th", "asia"))
    parser.add_argument("--town", nargs="?", const="th", choices=("th", "asia"))
    parser.add_argument("--rooms", action="store_true")
    args = parser.parse_args()
    if args.rooms:
        bake_rooms()
    elif args.town:
        bake_town(args.town)
    else:
        bake(read_scene(args.courtyard))
