"""Bake the th:asia regions in place with Python 3, Pillow and Node. Run from the repo root."""
import json
import re
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageOps

DEST = Path("img/frontier-route")
MODULE = Path("src/route-blockout/baked.js")
SCALE = 3


def read_scene():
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


def trim_silhouette(obj, alpha, art, top):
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
            for y in range(first, min(last, round((edge-top)*SCALE))):
                r, g, b = art.getpixel((x, y))
                keep = (r > 225 and (r-b > 90 or g > 210)) if obj["flameTop"] else r-b > 30
                if not keep:
                    alpha.putpixel((x, y), 0)


def fade_bands(layer, piece):
    # Measure coverage of the central 11 x 25 of a standing 32-unit sprite.
    # Store rows of X intervals for the feet. A hollow arch, the space between
    # columns and the transparent edges of a flame need no fade.
    x, y, w, h = (layer[k] for k in ("x", "y", "w", "h"))
    alpha = piece.getchannel("A").resize((w, h), Image.Resampling.BOX)
    coverage = ImageOps.expand(alpha, 16).filter(ImageFilter.BoxBlur((5, 12)))
    hit = coverage.crop((16, 0, w+16, h)).point(lambda a: 255 if a >= 153 else 0)
    bands = []
    for v, spans in enumerate(walk_spans(hit, x), y):
        if v >= layer["depth"]:
            break
        if not spans:
            continue
        if bands and bands[-1][1] == v and bands[-1][2:] == spans:
            bands[-1][1] += 1
        else:
            bands.append([v, v+1, *spans])
    return bands


def bake(scene):
    patches = scene["patches"]
    left = top = 0
    right = max(p["bounds"][2] for p in patches)
    bottom = max(p["bounds"][3] for p in patches)
    size = (right-left, bottom-top)
    art = Image.new("RGB", tuple(v*SCALE for v in size))
    for tile in scene["tiles"]:
        x, y = tile["x"], tile["y"]
        if x >= right or y >= bottom or x+tile["w"] <= left or y+tile["h"] <= top:
            continue
        with Image.open(tile["src"]) as image:
            assert image.size == (tile["w"]*SCALE, tile["h"]*SCALE)
            art.paste(image, ((x-left)*SCALE, (y-top)*SCALE))

    def project(faces):
        alpha = Image.new("L", art.size)
        draw = ImageDraw.Draw(alpha)
        for face in faces:
            points = [(round((x-left)*SCALE), round((y-h-top)*SCALE)) for x, y, h in face]
            draw.polygon(points, fill=255)
        return alpha

    # A cell must be entirely on a floor. Expand solid bases by the rectangular
    # foot before sampling, so corners are safe even for fractional positions.
    floor = project(f for p in patches for obj in p["ground"] for f in obj["faces"])
    solid = project(f for p in patches for obj in p["solids"] for f in obj["bases"])
    rx, ry = scene["foot"]
    transpose = Image.Transpose.TRANSPOSE
    blocked = expand(expand(solid, rx*SCALE).transpose(transpose), ry*SCALE).transpose(transpose)
    floor.paste(0, mask=blocked)
    walk = floor.resize(size, Image.Resampling.BOX)

    def cut(obj, dest, clip):
        alpha = project(obj["faces"])
        if clip:
            # Preserve the original BP1 edge pixels, including the pier seam.
            box = tuple(v*SCALE for v in clip)
            cropped = alpha.crop(box)
            alpha = Image.new("L", art.size)
            alpha.paste(cropped, box)
        trim_silhouette(obj, alpha, art, top)
        # Integral world bounds keep crop and strip coordinates on the same grid.
        x0, y0, x1, y1 = alpha.getbbox()
        x, y = x0//SCALE, y0//SCALE
        w, h = (x1+SCALE-1)//SCALE-x, (y1+SCALE-1)//SCALE-y
        box = (x*SCALE, y*SCALE, (x+w)*SCALE, (y+h)*SCALE)
        piece = Image.new("RGBA", (w*SCALE, h*SCALE))
        piece.paste(art.crop(box), mask=alpha.crop(box))
        path = dest / (obj["id"]+".webp")
        piece.save(path, lossless=True, exact=True, method=6)
        layer = dict(id=obj["id"], src=path.as_posix(), x=x+left, y=y+top, w=w, h=h)
        if "line" in obj:
            steep = any(abs(d-b) > c-a for (a,b),(c,d) in zip(obj["line"], obj["line"][1:]))
            unit = 1 if steep else 4
            depths = [round(depth_at(obj["line"], x+left+(i+min(i+unit,w))/2), 3)
                      for i in range(0, w, unit)]
            layer.update(depth=max(depths), stripDepth=dict(unit=unit, depths=depths))
        else:
            layer.update(depth=obj["depth"])
            bands = fade_bands(layer, piece)
            if bands:
                layer.update(fade=bands)
        return layer

    for patch in patches:
        bounds = patch["bounds"]
        patch["spans"] = walk_spans(walk.crop(bounds), bounds[0])
        dest = DEST / ("bp1" if patch["name"] == "bp1" else "bp2a")
        dest.mkdir(exist_ok=True)
        for layer in patch.get("retained", []):
            with Image.open(layer["src"]) as image:
                layer["fade"] = fade_bands(layer, image)
        patch.pop("ground")
        patch["layers"] = [cut(obj, dest, bounds if patch.get("clip") else None)
                           for obj in patch.pop("solids") if not obj.get("structureOnly")]

    MODULE.write_text("// Generated by scripts/build-route-blockout.py\nexport const patches = " +
                      json.dumps(patches, separators=(",", ":")) +
                      ";\nexport const baked = patches[0];\n")


if __name__ == "__main__":
    bake(read_scene())
