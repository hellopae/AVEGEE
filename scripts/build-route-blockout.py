"""Bake --route th:asia (default) or --route asia:west or --route west:cyberhell or --courtyard [asia|west|cyberhell] or --town [asia|west|cyberhell] or --rooms with Python 3, Pillow and Node. Run from the repo root."""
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
    if route == "west:cyberhell":
        return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
            import {westCyberhell as area} from './src/route-blockout/west-cyberhell.js';
            import {mesh} from './src/route-blockout/mesh.js';
            import {BORDER34_LAYOUT} from './src/frontier-layout-west-cyberhell.js';
            const {tiles,layers}=BORDER34_LAYOUT.scenery;
            const {bounds,foot,windows,trees}=area;
            const sprites=layers.filter(p=>p.sway);
            console.log(JSON.stringify({route:'west:cyberhell',foot,tiles,sprites,trees,
                patches:[{name:'west-cyberhell',bounds,windows,...mesh(area)}]}));
        """]))

    if route == "asia:west":
        return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
            import {asiaWest} from './src/route-blockout/asia-west.js';
            import {mesh} from './src/route-blockout/mesh.js';
            import {BORDER23_LAYOUT} from './src/frontier-layout-asia-west.js';
            const {bounds,foot,backdrop}=asiaWest;
            const {tiles,layers}=BORDER23_LAYOUT.scenery;
            // Existing tree and stone alpha also counts towards the silhouette.
            const retained=layers.filter(p=>
                !backdrop.some(id=>p.src.endsWith('/'+id+'.webp'))).map(p=>({
                src:p.src,x:Math.round(p.x/3),y:Math.round(p.y/3),
                w:Math.round(p.w/3),h:Math.round(p.h/3),depth:p.depth/3,
                stripDepth:p.stripDepth&&{unit:p.stripDepth.unit/3,depths:p.stripDepth.depths.map(d=>d/3)}
            }));
            console.log(JSON.stringify({route:'asia:west',foot,tiles,
                patches:[{name:'asia-west',bounds,backdrop,retained,...mesh(asiaWest)}]}));
        """]))

    if courtyard:
        return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
            const zone=process.argv[1];
            const suffix=zone==='th'?'':'-'+zone;
            const {courtyard:region}=await import('./src/route-blockout/courtyard'+suffix+'.js');
            import {mesh} from './src/route-blockout/mesh.js';
            import {FRONTIER_COURTYARD_ART} from './src/frontier-courtyard-art.js';
            const {bounds,foot,body,fires,lighting,sentries,trees}=region;
            const [x,y,w,h]=bounds;
            console.log(JSON.stringify({foot,body,scale:1,
                zone,trees,patches:[{name:"courtyard",bounds,fires,lighting,sentries,...mesh(region)}],
                tiles:[{x,y,w,h,src:FRONTIER_COURTYARD_ART[zone].background}]}));
        """, courtyard if isinstance(courtyard, str) else "th"]))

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
    if obj.get("profile"):
        # A traced cap can be paler or darker than the tile behind it.
        # Do not apply the generic colour key to this edge. Cut the two
        # tiers of openings independently before downsampling the atlas.
        draw = ImageDraw.Draw(alpha)
        if "line" not in obj:
            # A post that overlaps the handrail must not fill the sky
            # above it or close up an opening cut in the adjoining face.
            profile = obj["profile"]
            edge = list(zip(profile[::2], profile[1::2]))
            draw.polygon([(edge[0][0], 0), *((x, y-1) for x, y in edge),
                          (edge[-1][0], 0)], fill=0)
        for polygon in obj.get("openings", []):
            draw.polygon(polygon, fill=0)
        return
    # At the silhouette only, discard the low-chroma paving and blue water
    # around the pale coping, leaving interior shadows and relief intact.
    x0, y0, x1, y1 = alpha.getbbox()
    for x in range(x0, x1):
        column = alpha.crop((x, y0, x+1, y1)).getbbox()
        if not column:
            continue
        first, last = y0+column[1], y0+column[3]
        # The measured stone shoulder often has the same hue as the paving.
        if not obj.get("surveyed"):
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


def cover_rows(patches, walk, body, atlas, thresholds=(150, 128)):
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
                     for threshold in thresholds])
    return rows


# EF2 survey of the gate court, in native pixels. Each run gives the local
# half-open x interval and the depth of surplus paving above the painted rim.
COURT_TRIM = {
    'nw-steps': [[4,28,4],[28,47,3]],
    'ne-steps': [[54,87,5],[125,148,2]],
    'A-low-wall': [[15,42,4]],
    'A-road-front': [[0,23,12],[23,26,6],[33,35,6],[35,79,12],[79,84,6],[92,96,6],[96,171,12]],
    'C-low': [[44,59,6]],
    'D-low': [[21,35,2],[62,75,2]],
    'C-south': [[201,218,2],[235,261,2],[345,355,2],[448,466,2],[481,502,2]],
    'D-south': [[134,158,3],[171,183,3],[280,300,3],[358,386,3],[416,460,3]],
}


def trim_court(name, mask):
    if name == "B-curve":
        # Follow the cap itself through the steps, including each finial.
        edge = [(0,135),(9,132),(11,127),(15,123),(20,128),(21,131),
                (45,124),(49,122),(51,116),(57,109),(62,115),(63,120),
                (88,114),(91,110),(96,101),(101,108),(104,108),(112,102),
                (118,94),(119,83),(123,79),(129,77),(130,58),(138,55),
                (140,49),(145,44),(151,50),(153,54),(165,43),(166,30),
                (170,27),(171,6),(179,0),(186,0)]
        for x in range(mask.width):
            mask.paste(0, (x, 0, x+1, round(depth_at(edge, x))))
        return
    for left, right, rows in COURT_TRIM.get(name, []):
        for x in range(left, right):
            column = mask.crop((x, 0, x+1, mask.height)).getbbox()
            if column:
                # Keep the crossbar above the holes in the west road fence.
                y = column[1] + (4 if name == "A-road-front" else 0)
                mask.paste(0, (x, y, x+1, y+rows))


def bake(scene):
    scale = scene.get("scale", 3)
    courtyard = scene["patches"][0]["name"] == "courtyard"
    asia = scene.get("zone") == "asia"
    zone = scene.get("zone", "th")
    suffix = "" if zone == "th" else "-" + zone
    module = MODULE.with_name(f"courtyard{suffix}-baked.js") if courtyard else MODULE
    border23 = scene.get("route") == "asia:west"
    border34 = scene.get("route") == "west:cyberhell"
    if border34:
        module = MODULE.with_name("west-cyberhell-baked.js")
    if border23:
        module = MODULE.with_name("asia-west-baked.js")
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
        if border23 or border34:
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
    atlas = Image.new("L", size) if courtyard or border23 or border34 else None
    # Keep the fine ironwork at native resolution. The small atlas still
    # measures body coverage in navigation units.
    native = Image.new("L", art.size) if border34 else None
    if asia:
        # Restrict crown sheets to the leaf clusters. Keep the branch profiles
        # separate: dark bark and gaps between leaves need opposite treatment.
        red, green, blue = art.split()
        leaves = ImageChops.subtract(red, green).point(lambda d: 255 if d >= 27 else 0)
        leaves = ImageChops.darker(leaves, ImageChops.subtract(red, blue).point(lambda d: 255 if d >= 15 else 0))
        leaves = leaves.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    u = v = shelf = 0

    def cut(obj, dest, clip):
        nonlocal u, v, shelf, atlas, native
        alpha = project(obj["faces"])
        if clip:
            # Preserve the original BP1 edge pixels, including the pier seam.
            box = tuple(v*scale for v in clip)
            cropped = alpha.crop(box)
            alpha = Image.new("L", art.size)
            alpha.paste(cropped, box)
        if asia and obj["id"].endswith("-leaves"):
            alpha = ImageChops.darker(alpha, leaves)
        if border34 and obj["id"] in scene["trees"]:
            # Use the alpha of the original freestanding fir when available.
            sprite = next((p for p in scene["sprites"] if p["src"].endswith("/"+obj["id"]+".webp")), None)
            if sprite:
                with Image.open(sprite["src"]) as tree:
                    alpha = Image.new("L", art.size)
                    alpha.paste(tree.getchannel("A").resize((sprite["w"], sprite["h"]), Image.Resampling.BOX),
                                (sprite["x"], sprite["y"]))
            elif obj["id"].startswith(("pine-", "fir-")):
                # The stationary firs stand against warm paving. Inside their
                # branch envelopes keep snow, blue needles and dark bark only.
                box = alpha.getbbox()
                red, green, blue = art.crop(box).split()
                cold = ImageChops.subtract(red, blue).point(lambda d: 255 if d < 14 else 0)
                bark = red.point(lambda r: 255 if r < 100 else 0)
                alpha.paste(ImageChops.darker(alpha.crop(box), ImageChops.lighter(cold, bark)), box)
        if border23 and obj.get("flameTop"):
            edge = round(obj["flameTop"]*scale)
            x0, y0, x1, _ = alpha.getbbox()
            box = (x0, y0, x1, edge)
            red, green, blue = art.crop(box).split()
            # Pale sandstone behind the central braziers is warm too.
            warm = ImageChops.subtract(red, blue).point(lambda d: 255 if d > 165 else 0)
            core = green.point(lambda g: 255 if g > 230 else 0)
            # The white core sits at the bowl. Keep snow and white paving
            # above the orange tip out of the actor mask.
            core.paste(0, (0, 0, core.width, max(0, core.height-10*scale)))
            flame = ImageChops.darker(red.point(lambda r: 255 if r >= 225 else 0),
                                      ImageChops.lighter(warm, core))
            alpha.paste(ImageChops.darker(alpha.crop(box), flame), box)
        elif not courtyard and (not (border23 or border34) or obj.get("profile")):
            trim_silhouette(obj, alpha, art, top, scale)
        # Integral world bounds keep crop and strip coordinates on the same grid.
        x0, y0, x1, y1 = alpha.getbbox()
        x, y = x0//scale, y0//scale
        w, h = (x1+scale-1)//scale-x, (y1+scale-1)//scale-y
        box = (x*scale, y*scale, (x+w)*scale, (y+h)*scale)
        layer = dict(id=obj["id"])
        if border34 and obj.get("flameTop"):
            # The hero outline can show through stone but never through fire.
            layer["flameHeight"] = obj["flameTop"] - y
            edge = round(obj["flameTop"]*scale)
            a, _, b, _ = alpha.crop((0, edge-1, x1, edge)).getbbox()
            layer["bowl"] = [a, b]
        if atlas:
            if u+w > atlas.width:
                u, v, shelf = 0, v+shelf+1, 0
            if v+h > atlas.height:
                larger = Image.new("L", (atlas.width, atlas.height*2))
                larger.paste(atlas)
                atlas = larger
            assert w <= atlas.width
            mask = alpha.crop(box)
            if border34:
                if (v+h)*scale > native.height:
                    larger = Image.new("L", (native.width, native.height*2))
                    larger.paste(native)
                    native = larger
                native.paste(mask, (u*scale, v*scale))
            if border23 or border34:
                mask = mask.resize((w, h), Image.Resampling.BOX)
            if courtyard and asia:
                trim_court(obj["id"], mask)
            atlas.paste(mask, (u, v))
            layer["source"] = [u, v]
            u += w+1
            shelf = max(shelf, h)
        else:
            piece = Image.new("RGBA", (w*scale, h*scale))
            piece.paste(art.crop(box), mask=alpha.crop(box))
            if obj.get("profile") or obj.get("surveyed"):
                dest = DEST / "ef2" / dest.name
                dest.mkdir(parents=True, exist_ok=True)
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
            if border34:
                unit = 1 if slope <= 3 else 1/scale
                layer["rise"] = 2 + math.ceil(max(y-h/scale for (_, y), h in zip(line, obj["profile"][1::2])))
            starts = (j*unit for j in range(math.ceil(w/unit)))
            depths = [round(depth_at(line, x+left+(i+min(i+unit, w))/2), 3) for i in starts]
            layer.update(depth=max(depths), stripDepth=dict(unit=unit, depths=depths))
        else:
            layer.update(depth=obj["depth"])
        return layer

    for patch in patches:
        bounds = patch["bounds"]
        if not border34:
            patch["spans"] = walk_spans(walk.crop(bounds), bounds[0])
        name = patch["name"]
        dest = DEST / ("bp1" if name == "bp1" else
                       "bp2a" if name in ("gate", "west", "pool", "north") else "bp2b")
        if border34:
            dest = DEST / "b34"
            patch["windows"] = [dict(bounds=b, spans=walk_spans(walk.crop(b), b[0]))
                                for b in patch["windows"]]
        if border23:
            dest = DEST / "b23"
        if courtyard:
            dest = Path(scene["tiles"][0]["src"]).parent
        dest.mkdir(exist_ok=True)
        patch.pop("ground")
        solids = [obj for obj in patch.pop("solids") if not obj.get("structureOnly")]
        if border34:
            # Pack the tall towers together so that shorter lamp and rail rows
            # do not inherit their height. Restore model order in the module.
            def height(obj):
                ys = [y-h for face in obj["faces"] for x, y, h in face]
                return max(ys)-min(ys)
            packed = {obj["id"]: cut(obj, dest, None) for obj in sorted(solids, key=height, reverse=True)}
            patch["layers"] = [packed[obj["id"]] for obj in solids]
        else:
            patch["layers"] = [cut(obj, dest, bounds if patch.get("clip") else None) for obj in solids]

    if atlas:
        masks = {"th": "bp3.webp", "asia": "zg2.webp", "west": "zg3.webp", "cyberhell": "zg4.webp"}
        path = dest / ("mask-ef2.webp" if border23 else masks[zone])
        if border34:
            path = dest / "mask.webp"
            patch["scale"] = scale
        patch["atlas"] = path.as_posix()
        pixels = native if border34 else atlas
        image = Image.new("RGBA", (pixels.width, (v+shelf)*patch.get("scale", 1)))
        image.putalpha(pixels.crop((0, 0, *image.size)))
        image.save(path, lossless=True, exact=True, method=6)
    body = scene.get("body", [5, 27, 2])
    command = "scripts/build-route-blockout.py" + (" --courtyard" if courtyard else "")
    if courtyard and suffix:
        command += " " + zone
    if border23 or border34:
        command += " --route " + scene["route"]
    trees = scene.get("trees", [])
    if border34:
        for layer in patch["layers"]:
            if layer["id"] in trees:
                layer["tree"] = True
        fixed = [p for p in patch["layers"] if not p.get("tree")]
        coverage = cover_rows([{"layers": fixed}], walk, body, atlas)
    elif trees:
        # The tree fades only where its own projection covers over half
        # the body. Keep the hero outline for masonry and other tall props.
        for layer in patch["layers"]:
            if layer["id"] in trees:
                rows = cover_rows([{"layers": [layer]}], walk, body, atlas)
                layer["treeCover"] = {y: spans for y, (_, spans) in enumerate(rows) if spans}
        fixed = [p for p in patch["layers"] if p["id"] not in trees]
        coverage = cover_rows([{"layers": fixed}], walk, body, atlas)
    else:
        coverage = cover_rows(patches, walk, body, atlas)
    if border23:
        patch.pop("retained")
    module.write_text(f"// Generated by {command}\nexport const patches = " +
                      json.dumps(patches, separators=(",", ":")) +
                      ";\nexport const baked = patches[0];\nexport const cover = " +
                      json.dumps(coverage, separators=(",", ":")) + ";\n")


def room_walk(scene, walk):
    """Keep the whole foot-safe component, including floor behind tall props."""
    width, height = walk.size
    entry = (520, 320) if "kitchen" in scene["cuts"] else (width//2, round(height*.85))
    if not walk.getpixel(entry):
        raise ValueError("Blocked room entrance: " + scene["image"])
    # Survey grid: at 0.13 * .80 * 535 the core is 22 pixels wide.
    # Wall fixtures have no free floor behind the pedestal. For detached
    # cups with their own cutout keep the rear approach and the actual base.
    draw = ImageDraw.Draw(walk)
    half = 11
    for slot, x, y, w, h, layer, *_ in scene["fires"]:
        if isinstance(layer, int) or layer == "front":
            # The west sword-hall fire stands on a broad stone pier
            # (x 21..78), twice as wide as the visible flame.
            radius = (30 if slot == 10 else max(9, (w+1)//2 + 3)) + half
            bottom = layer if isinstance(layer, int) else y+46
            # The forge has a passage behind the right torch. Its tip
            # projects over the passage and already sorts above the feet.
            start = 395 if slot == 6 else y-h-2
            draw.rectangle((x-radius, start, x+radius, bottom), 0)
    # Do this before connectivity so snap and pathfinding can never select
    # a sliver or a disconnected remnant beyond a newly closed neck.
    for y, row in enumerate(walk_spans(walk, 0)):
        for a, b in zip(row[::2], row[1::2]):
            # Ten pixels of foot clearance are already gone. The upright
            # torso spans 20 pixels (22 including the arms at the rim).
            if b-a + 2*scene["foot"][0] < 20:
                draw.line((a,y,b-1,y), 0)
    ImageDraw.floodfill(walk, entry, 128)
    return walk.point(lambda p: 255 if p == 128 else 0)


def owner_limit(scene):
    # Preserve the owner's mask outside surveyed flat plots.
    # Intersect AFTER erosion: the mask describes feet, not the terrain.
    cell, cols, rows, runs = scene["owner"]
    pixels = b"".join(bytes([255*(i % 2)])*n for i, n in enumerate(runs))
    mask = Image.frombytes("L", (cols, rows), pixels).resize(
        (cols*cell, rows*cell), Image.Resampling.NEAREST)
    draw = ImageDraw.Draw(mask)
    for rect in scene["paving"]:
        draw.rectangle(rect, 255)
    # Bridge strips have priority over the coarse mask, in both directions.
    # They still intersect the physical curbs and posts during floor_bands.
    for rect, strips in scene.get("decks", []):
        draw.rectangle(rect, 0)
        for strip in strips:
            draw.line(strip, 255)
    return mask


def floor_bands(scene, room=False):
    left, top, right, bottom = scene["bounds"]
    rx, ry = scene["foot"]
    floors = [face for obj in scene["ground"] for face in obj["faces"]]
    bases = [face for obj in scene["solids"] for face in obj["bases"]
             if len({tuple(p) for p in face}) >= 3]
    bands = []
    limit = owner_limit(scene) if scene.get("owner") else None
    step = bottom if room else 256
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
        if limit:
            walk = ImageChops.darker(walk, limit.crop((left, start, right, stop)))
        if room:
            walk = room_walk(scene, walk)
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
        import {survey} from './src/route-blockout/room-flames.js';
        import {allRooms,in2Rooms,asiaRooms,westRooms,cyberhellRooms,roomCuts} from './src/route-blockout/rooms.js';
        import {mesh} from './src/route-blockout/mesh.js';
        console.log(JSON.stringify(Object.entries({th:allRooms,asia:asiaRooms,west:westRooms,cyberhell:cyberhellRooms}).flatMap(([zone,rooms])=>
          Object.entries(rooms).map(([key,room])=>({
            zone,key,fires:zone==='th'?survey[key]??[]:[],image:room.image,bounds:room.bounds,
            foot:room.foot,cuts:roomCuts(key,zone),fades:room.fades,sloped:room.sloped,
            trimLayers:zone!=='th'||key in in2Rooms,frontAt:room.frontAt,...mesh(room)
          })))));
    """]))
    zones = {"th": {}, "asia": {}, "west": {}, "cyberhell": {}}
    for scene in rooms:
        output, key = zones[scene["zone"]], scene["key"]
        _, _, width, height = scene["bounds"]
        depth = {o["id"]: max(y for base in o["bases"] for _, y, _ in base)
                 for o in scene["solids"] if "line" not in o}
        step, bands = floor_bands(scene, room=True)
        layers = {}
        layer_rows = {}
        for name, path in scene["cuts"].items():
            if not Path(path).is_file():
                raise FileNotFoundError(path)
            if scene["zone"] != "th":
                with Image.open(path) as image:
                    left, top, right, bottom = image.getchannel("A").getbbox()
                    layer_rows[path] = [top, bottom, left, right]
            if name != "front":
                layers[path] = depth[name]
                if scene["trimLayers"] and scene["zone"] == "th":
                    # Room cutouts are full-frame, even a single lantern.
                    # Find the first and last painted rows once, offline.
                    with Image.open(path) as image:
                        _, top, _, bottom = image.getchannel("A").getbbox()
                        layer_rows[path] = [top, bottom]
        output[key] = dict(image=scene["image"], width=width, height=height,
                           depth=layers, front=scene["cuts"]["front"],
                           frontDepth=depth[scene["frontAt"]] if "frontAt" in scene else None,
                           step=step, bands=bands)
        if scene.get("fades"):
            # Reuse the courtyard coverage scan. A 21 x 49 core at 535 px
            # approximates the mean alpha of Yama's four idle directions.
            # This keeps fades stable through changes in gait and DPR.
            walk = Image.new("L", (width, height))
            draw = ImageDraw.Draw(walk)
            runs = json.loads(bands[0])
            for (y, row), (end, _) in zip(runs, runs[1:] + [[height, []]]):
                for a, b in zip(row[::2], row[1::2]):
                    draw.rectangle((a, y, b-1, end-1), 255)
            fades = {}
            for name, kind in scene["fades"].items():
                path = scene["cuts"][name]
                # A tall foreground rail can cover the entire actor even between posts.
                z = (output[key]["frontDepth"] or height) if name == "front" else layers[path]
                layer = dict(src=path, depth=z, x=0, y=0, w=width, h=height)
                thresholds = (128, 108) if kind == "tree" else (179, 159)
                rows = cover_rows([{"layers": [layer]}], walk, (10, 51, 2), None, thresholds)
                spans = {y: pair for y, pair in enumerate(rows) if any(pair)}
                if spans:
                    fades[path] = dict(tree=kind == "tree", rows=json.dumps(spans, separators=(",", ":")))
            output[key]["fades"] = fades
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
        json.dumps(zones["th"], indent=2) + ";\nexport const asiaRoomFloors = " +
        json.dumps(zones["asia"], indent=2) + ";\nexport const westRoomFloors = " +
        json.dumps(zones["west"], indent=2) + ";\nexport const cyberhellRoomFloors = " +
        json.dumps(zones["cyberhell"], indent=2) + ";\n")


# Projected top edges of the other town rails, independent of their
# collision lines. The red bridges also use these knots in railBandSlices.
TOWN_CAPS = {
    ('th', 'east-span-far'): [[2408,980],[2437,983],[2442,985],[2453,985],[2476,988],[2520,990],[2521,991],[2536,990],[2537,991],[2565,992]],
    ('th', 'lava-high-near'): [[748,595],[801,616],[820,619],[823,621],[825,620],[835,622],[836,624],[840,623],[845,624],[846,629],[847,626],[848,625],[850,625],[851,630],[852,627],[853,626],[866,628],[867,633],[868,629],[869,628],[893,632],[895,633],[896,637],[897,633],[918,636],[921,637],[922,642],[923,638],[926,638],[930,640],[937,641],[938,645],[939,645],[940,642],[941,642],[942,645],[944,646],[945,643],[946,649],[947,647],[957,648],[961,649],[962,652],[970,651],[981,654],[982,655],[983,658],[986,656],[989,656],[1007,661],[1009,662],[1010,664],[1014,663],[1018,664],[1021,665],[1022,667],[1027,667],[1035,670],[1036,673],[1040,672],[1048,675],[1050,677],[1054,677],[1061,682]],
    ('asia', 'heaven-road-inner'): [[2376,764],[2446,701],[2462,689],[2466,691],[2475,685],[2477,683],[2478,677],[2479,677],[2480,681],[2483,680],[2486,676],[2493,671],[2494,665],[2495,664],[2496,669],[2497,668],[2498,663],[2499,668],[2500,668],[2501,664],[2502,656],[2546,610]],
    ('asia', 'west-stair-near'): [[1226,1108],[1234,1105],[1237,1106],[1238,1101],[1239,1104],[1245,1102],[1247,1101],[1248,1098],[1259,1095],[1267,1091],[1269,1089],[1326,1059],[1328,1059],[1329,1061],[1331,1059],[1339,1057],[1340,1054],[1345,1052],[1351,1050],[1352,1052],[1353,1052],[1357,1049],[1365,1047],[1367,1044],[1387,1037],[1404,1028],[1407,1028],[1413,1025],[1414,1023],[1426,1017],[1428,1018],[1430,1016],[1431,1017],[1435,1015],[1437,1012],[1452,1005]],
    ('asia', 'lava-high-road-near'): [[1030,678],[1040,681],[1042,687],[1075,696],[1092,699],[1163,726],[1224,699]],
    ('asia', 'lava-low-road-near'): [[997,996],[1006,1000],[1007,1005],[1022,1011],[1039,1020],[1063,1031],[1090,1040],[1115,1050],[1131,1052]],
}


def rail_quads(a, b, points, profile):
    if not profile:
        yield [[a, b], points]
        return
    # Split at the cap knots without moving the toe or changing its depth.
    x0, x1 = a[0], b[0]
    xs = [x0] + [x for x, _ in profile if x0 < x < x1] + [x1]
    for l, r in zip(xs, xs[1:]):
        def section(x):
            ratio = (x-x0)/(x1-x0)
            toe = a[1]+ratio*(b[1]-a[1])
            base = points[3][1]+ratio*(points[2][1]-points[3][1])
            top = min(base, depth_at(profile, x))
            return [x, toe], [x, top], [x, base]
        d, u, z = section(l)
        e, v, w = section(r)
        yield [[d, e], [u, v, w, z]]


def branch_outline(points, tiles):
    # Dark wood inside a surveyed shrub, sampled once at bake time on
    # the source tiles. Blue stone, snow and the sky between twigs stay
    # transparent. Trace the boundary, including interior rings.
    bounds = [min(x for x, y in points), min(y for x, y in points),
              max(x for x, y in points), max(y for x, y in points)]
    l, t, r, b = map(round, bounds)
    area = Image.new("1", (r-l+1, b-t+1))
    ImageDraw.Draw(area).polygon([(x-l, y-t) for x, y in points], 1)
    edges = {}
    for y in range(t, b+1):
        for x in range(l, r+1):
            if not area.getpixel((x-l, y-t)):
                continue
            u, v = int((x+.5)*9830/3840), int((y+.5)*6554/2560)
            key = f"r{1+v//1024}-c{1+u//1024}.webp"
            if key not in tiles:
                tiles[key] = Image.open(Path("img/map-zone3/v8")/key)
            red, green, blue = tiles[key].getpixel((u % 1024, v % 1024))[:3]
            if green > 93 or red+6 < green or blue > red+23:
                continue
            square = [(x,y), (x+1,y), (x+1,y+1), (x,y+1)]
            for a, z in zip(square, square[1:]+square[:1]):
                if (z, a) in edges:
                    del edges[z, a]
                else:
                    edges[a, z] = True
    links = {}
    for a, z in edges:
        links.setdefault(a, []).append(z)
    outline = []
    while links:
        start = next(iter(links))
        ring = [start]
        while True:
            a = ring[-1]
            z = links[a].pop()
            if not links[a]:
                del links[a]
            if z == start:
                break
            if len(ring) > 1 and (ring[-2][0] == z[0] or ring[-2][1] == z[1]):
                ring.pop()
            ring.append(z)
        if len(ring) > 4:
            # The town cutter uses even-odd fill. Retrace the joining
            # segment so disconnected twigs do not fill the gap.
            outline.extend(ring+[start])
            outline.append(outline[0])
    return outline


def bake_town(zone):
    suffix = "" if zone == "th" else "-" + zone
    # No colour atlas. Keep projected faces for clipping the actors against
    # the already composited (lit, moving) ground. Work in bounded row bands.
    scene = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
        import {town,townMesh} from './src/route-blockout/town""" + suffix + """.js';
        import {BRIDGE_RAILS,bridgeSurface} from './src/town-bridge-rails.js';
        const zone='""" + zone + """', decks=[];
        for(const {rect} of town.decks??[]){
            const [l,t,r,b]=rect, strips=[];
            for(let x=l;x<=r;x++){
                let start;
                for(let y=t;y<=b+1;y++){
                    if(bridgeSurface(zone,x,y)===1)start??=y;
                    else if(start!==undefined){strips.push([x,start,x,y-1]);start=undefined;}
                }
            }
            decks.push([rect,strips]);
        }
        let owner;
        if(town.paving){
            const {TOWN_OWNER_WALK_RUNS}=await import('./src/town-owner-walkmask-'+zone+'.js');
            const mask=await import('./src/town-walkmask.js');
            owner=[mask.TOWN_WALK_CELL,mask.TOWN_WALK_COLS,mask.TOWN_WALK_ROWS,TOWN_OWNER_WALK_RUNS];
        }
        const [,high,low,,cove]=BRIDGE_RAILS.asia;
        console.log(JSON.stringify({...townMesh(),owner,decks,paving:town.paving,bounds:town.bounds,foot:town.foot,
            caps:{'lava-high-near':high.cap,'lava-low-near':low.cap,'cove-near':cove.cap}}));
    """]))
    step, bands = floor_bands(scene)
    tiles = {}
    cuts, waterline = [], []
    for obj in scene["solids"]:
        if obj.get("structureOnly"):
            continue
        if obj.get("waterline"):
            count = len(obj["line"])-1 if "line" in obj else 1
            waterline.extend(range(len(cuts), len(cuts)+count))
        if "outline" in obj:
            # A cut crystal cluster may have several disjoint spikes at
            # one height. Project the actual front face, including notches.
            cuts.append([obj["depth"], [[x, y-h] for x,y,h in obj["faces"][0]]])
            continue
        # A rail is a sequence of sloping quads. Posts use the projected
        # outline of the stacked diamond sections, not their bounding box.
        if "line" in obj:
            line = obj["line"]
            for i, (a, b) in enumerate(zip(line, line[1:])):
                base, cap = obj["faces"][i*6:i*6+2]
                points = [cap[0], cap[1], base[2], base[3]]
                profile = TOWN_CAPS.get((zone, obj["id"]))
                if zone == "asia":
                    profile = scene["caps"].get(obj["id"], profile)
                cuts.extend(rail_quads(a, b, [[x,y-h] for x,y,h in points], profile))
        else:
            faces = obj["faces"]
            if zone in ("west", "cyberhell"):
                # mesh.loft emits the two end caps first, then FOUR
                # side quads per interval. Recover every ring in order.
                # Keep the earlier towns' shipped contours unchanged.
                left = [faces[0][0]] + [f[3] for f in faces[2::4]]
                right = [faces[0][2]] + [f[3] for f in faces[4::4]]
                points = left + right[::-1] + [faces[0][3]]
            else:
                rings = [faces[0]] + faces[1::6]
                points = [r[0] for r in rings] + [r[2] for r in reversed(rings)] + [rings[0][3]]
            contour = [[round(x,2),round(y-h,2)] for x,y,h in points]
            if zone == "west" and obj["id"].startswith("twig-"):
                contour = branch_outline(contour, tiles)
                if not contour:
                    raise ValueError(obj["id"])
            cuts.append([obj["depth"], contour])
    out = MODULE.with_name(f"town{suffix}-baked.js")
    out.write_text("// Generated by scripts/build-route-blockout.py --town" + (" " + zone if suffix else "") + "\n" +
                   "export const bounds = " + json.dumps(scene["bounds"]) + ";\n" +
                   f"export const step = {step};\nexport const bands = [\n" +
                   "".join("  '" + band + "',\n" for band in bands) +
                   "];\n" + ("export const waterline = " + json.dumps(waterline) + ";\n" if waterline else "") +
                   "export const cuts = " + json.dumps(cuts,separators=(",",":")) + ";\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    target = parser.add_mutually_exclusive_group()
    target.add_argument("--route", default="th:asia", choices=("th:asia", "asia:west", "west:cyberhell"))
    target.add_argument("--courtyard", nargs="?", const="th", choices=("th", "asia", "west", "cyberhell"))
    target.add_argument("--town", nargs="?", const="th", choices=("th", "asia", "west", "cyberhell"))
    target.add_argument("--rooms", action="store_true")
    args = parser.parse_args()
    if args.rooms:
        bake_rooms()
    elif args.town:
        bake_town(args.town)
    else:
        bake(read_scene(args.courtyard, args.route))
