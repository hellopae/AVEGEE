#!/usr/bin/env python3
"""Pack worker pose attachments, including the reviewed Thai worker's head rig."""
import importlib.util
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / 'img/worker-rig-v1'
ZONES = ('th', 'asia', 'west', 'cyberhell')
CELL = 320
GUTTER = 2
PAGES = {'walk': (0, 1, 4, 5, 10, 11), 'work': (2, 3, 6, 7, 8, 9)}


def thai_poses(sheet):
    script = Path(__file__).with_name('rig-worker-th.py')
    spec = importlib.util.spec_from_file_location('thai_worker_rig', script)
    rig = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(rig)
    parts, clips, _ = rig.extract_poses(sheet)
    frames = {
        rig.ROWS[clip]: [[(body, 0, 0), (head, dx, dy)] for body, head, dx, dy in poses]
        for clip, poses in clips.items()
    }
    return parts, frames


def cell_at(sheet, zone, insets, row, col):
    left, top, right, bottom = insets[zone][row * 4 + col] if row < 3 else (0, 0, 0, 0)
    cell = Image.new('RGBA', (CELL, CELL))
    x, y = col * CELL, row * CELL
    cell.paste(sheet.crop((x + left, y + top, x + CELL - right, y + CELL - bottom)), (left, top))
    return cell


def mend_thai_rope(original, donor, col):
    """Reuse the intact side-walk coil below the hand in the two clipped cells."""
    # The new outer loop can extend beyond the old 320 px crop.
    frame = Image.new('RGBA', (352, CELL))
    frame.paste(original, (0, 0))
    if col == 0:
        outline = [(264, 225), (269, 220), (278, 218), (287, 223), (295, 231),
                   (305, 220), (309, 216), (350, 214), (350, 308), (279, 308),
                   (279, 298), (259, 282), (257, 250)]
        dx, dy = 22, 4
    else:
        outline = [(272, 226), (276, 215), (284, 211), (290, 216), (301, 225),
                   (310, 217), (312, 211), (350, 209), (350, 301), (266, 294), (267, 239)]
        dx, dy = 31, -3
    mask = Image.new('L', frame.size)
    ImageDraw.Draw(mask).polygon(outline, fill=255)
    rope = donor.crop((236, 210, 313, 303))
    # Use only the donor rope, keeping the current frame's fist above it.
    rope_mask = Image.new('L', rope.size)
    ImageDraw.Draw(rope_mask).polygon(
        [(0, 24), (5, 11), (10, 4), (17, 2), (22, 6), (28, 13), (37, 19),
         (43, 15), (49, 6), (57, 8), (68, 21), (76, 54),
         (76, 92), (0, 92)], fill=255)
    rope.putalpha(ImageChops.multiply(rope.getchannel('A'), rope_mask))
    frame.paste((0, 0, 0, 0), (0, 0, *frame.size), mask)
    patch = Image.new('RGBA', frame.size)
    patch.alpha_composite(rope, (236 + dx, 210 + dy))
    patch.putalpha(ImageChops.multiply(patch.getchannel('A'), mask))
    frame.alpha_composite(patch)
    return frame


def pack(parts):
    ordered = sorted(parts.items(), key=lambda entry: (-entry[1].height, -entry[1].width))

    def arrange(limit):
        x = y = actual_width = GUTTER
        row_h = 0
        regions = {}
        for name, image in ordered:
            if x + image.width + GUTTER > limit:
                x = GUTTER
                y += row_h + GUTTER
                row_h = 0
            regions[name] = (x, y, image.width, image.height)
            x += image.width + GUTTER
            actual_width = max(actual_width, x)
            row_h = max(row_h, image.height)
        return actual_width, y + row_h + GUTTER, regions

    layouts = (arrange(limit) for limit in range(840, 1681))
    width, height, regions = min(layouts, key=lambda a: a[0] * a[1])
    page = Image.new('RGBA', (width, height))
    for name, image in ordered:
        page.paste(image, regions[name][:2])
    return page, regions


def pack_zone(zone, insets):
    with Image.open(ROOT / f'img/workers/worker-{zone}-sheet-v2.webp') as loaded:
        sheet = loaded.convert('RGBA')
    donor = cell_at(sheet, zone, insets, 1, 3) if zone == 'th' else None
    split, rig = thai_poses(sheet) if zone == 'th' else ({}, {})
    pages = {}
    for page_name, rows in PAGES.items():
        frames = {}
        parts, trims = {}, {}
        fingerprints = {}
        originals = {}

        def region(image, dx=0, dy=0):
            bounds = image.getbbox()
            if not bounds:
                return None
            cropped = image.crop(bounds)
            key = (cropped.size, cropped.convert('RGBa').tobytes())
            name = fingerprints.get(key)
            if name is None:
                name = len(parts)
                fingerprints[key] = name
                parts[name] = cropped
            return (name, bounds[0] + dx, bounds[1] + dy)

        for row in rows:
            frames[row] = []
            for col in range(4):
                key = row, col
                original = cell_at(sheet, zone, insets, row, col)
                if zone == 'th' and row == 1 and col in (0, 1):
                    original = mend_thai_rope(original, donor, col)
                    if col == 0:
                        body = original.copy()
                        body.paste((0, 0, 0, 0), (0, 0, body.width, 80))
                        split[rig[row][col][0][0]] = body
                originals[key] = original
                # The second side-walk pose has a shifted visor, so retain its exact artwork.
                if row in rig and (row, col) != (1, 1):
                    refs = [region(split[name], dx, dy) for name, dx, dy in rig[row][col]]
                    # Preserve the exact actor/tool silhouette except for the reviewed shared walk helmet.
                    assert all(refs), (zone, row, col)
                else:
                    refs = [region(original)]
                trims[key] = [r for r in refs if r is not None]
        page, atlas = pack(parts)
        path = DEST / f'{zone}-{page_name}.webp'
        page.save(path, lossless=True, method=6)
        with Image.open(path) as decoded:
            for row in rows:
                for col in range(4):
                    refs = trims[row, col]
                    coords = [list(atlas[name]) + [x, y] for name, x, y in refs]
                    frames[row].append(coords)
                    if zone == 'th' and row == 1 and col in (2, 3):
                        continue
                    # Round trip all remaining poses including the split carry/repair frames.
                    rebuilt = Image.new('RGBA', originals[row, col].size)
                    for ax, ay, w, h, x, y in coords:
                        rebuilt.alpha_composite(decoded.crop((ax, ay, ax + w, ay + h)), (x, y))
                    assert all(high == 0 for _, high in ImageChops.difference(
                        originals[row, col].convert('RGBa'), rebuilt.convert('RGBa')).getextrema()), (zone, row, col)
        pages[page_name] = {'src': path.relative_to(ROOT).as_posix(), 'rows': frames}
    return pages


def main():
    inputs = (ROOT / 'src/workers.js').read_text().split('export const WORKER_FRAME_INSETS=Object.freeze(', 1)[1]
    insets, _ = json.JSONDecoder().raw_decode(inputs)
    DEST.mkdir(parents=True, exist_ok=True)
    rows = []
    for zone in ZONES:
        pages = pack_zone(zone, insets)
        rows.append(f'  {zone}: {json.dumps(pages, separators=(",", ":"))}')
    (ROOT / 'src/worker-rig-assets.js').write_text(
        '// Generated by scripts/art/export-worker-canvas.py. Parts are atlas x, y, w, h and source cell x, y.\n'
        + 'export const WORKER_RIGS = {\n' + ',\n'.join(rows) + '\n};\n')


if __name__ == '__main__':
    main()
