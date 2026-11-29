#!/usr/bin/env python3
"""Export a two-skin test of Yama's authored sword slash."""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
SIZE = 640
FOOT = (240, 570)
# Grip pivots follow the center of the closed hand in each outfit's authored frame.
GRIPS = {
    'th': ((258, 461), (343, 355), (212, 312), (317, 457),
           (349, 443), (306, 475), (331, 484), (254, 461)),
    'asia': ((270, 439), (331, 337), (205, 309), (337, 446),
             (317, 442), (312, 456), (312, 462), (267, 438)),
    'west': ((280, 438), (339, 351), (248, 296), (301, 446),
             (315, 431), (303, 465), (309, 472), (279, 435)),
    'cyberhell': ((244, 444), (331, 361), (210, 313), (311, 456),
                  (334, 437), (313, 471), (308, 470), (242, 445)),
}
PADDING = 3


def frame_times(grips):
    start = (ROOT / 'src/yama-sword.js').read_text().split('SWORD_FRAME_MS = Object.freeze(', 1)[1]
    timings, _ = json.JSONDecoder().raw_decode(start)
    assert len(timings) == len(grips)
    return timings


def load_cells(path, frames):
    with Image.open(ROOT / path) as source:
        sheet = source.convert('RGBA')
    assert sheet.size == (frames * SIZE, SIZE), path
    return [sheet.crop((x, 0, x + SIZE, SIZE)) for x in range(0, sheet.width, SIZE)]


def pixel_layers(zone, sheet, grips):
    sources = {
        'default': load_cells(sheet['src'], sheet['frames']),
        'fang': load_cells(f'img/yama-sword-weapons/hero-yama-{zone}-sword-fang.webp', sheet['frames']),
    }
    empty = Image.new('RGBA', (SIZE, SIZE))
    layers = {}
    for index, (base, fang) in enumerate(zip(sources['default'], sources['fang']), 1):
        r, g, b, alpha = ImageChops.difference(base, fang).split()
        rgb = ImageChops.lighter(r, ImageChops.lighter(g, b))
        changes = ImageChops.lighter(rgb, alpha).point(lambda value: 255 if value else 0)
        layers[f'body-{index}'] = (Image.composite(empty, base, changes), FOOT)
        expanded = changes.filter(ImageFilter.MaxFilter(3))
        for name, source in [('default', base), ('fang', fang)]:
            opaque = source.getchannel('A').point(lambda value: 255 if value == 255 else 0)
            # Overlap only opaque neighbors so linear filtering sees the colors on both sides of a cut.
            mask = ImageChops.lighter(changes, ImageChops.multiply(expanded, opaque))
            overlay = Image.composite(source, empty, mask)
            layers[f'{name}-{index}'] = (overlay, grips[index - 1])
    return layers, sources


def pack_atlas(layers, output):
    crops = []
    for name, (layer, _) in layers.items():
        left, top, right, bottom = layer.getbbox()
        bounds = (max(0, left - 1), max(0, top - 1), min(SIZE, right + 1), min(SIZE, bottom + 1))
        crops.append((name, layer.crop(bounds), bounds))
    width = 1500
    x = y = PADDING
    row_height = 0
    placement = {}
    for name, crop, bounds in sorted(crops, key=lambda entry: -entry[1].height):
        if x + crop.width + PADDING > width:
            x = PADDING
            y += row_height + PADDING
            row_height = 0
        placement[name] = (x, y, crop, bounds)
        x += crop.width + PADDING
        row_height = max(row_height, crop.height)
    page = Image.new('RGBA', (width, y + row_height + PADDING))
    text = ['sword-swap.webp', f'size: {page.width}, {page.height}', 'filter: Linear, Linear', 'repeat: none']
    for name, (x, y, crop, _) in placement.items():
        page.paste(crop, (x, y))
        text.extend([name, f'bounds: {x}, {y}, {crop.width}, {crop.height}'])
    page.save(output / 'sword-swap.webp', lossless=True, method=6)
    (output / 'sword-swap.atlas').write_text('\n'.join(text) + '\n')
    return placement


def validate(sources, placement, output):
    with Image.open(output / 'sword-swap.webp') as page:
        for skin, frames in sources.items():
            for index, frame in enumerate(frames, 1):
                rebuilt = Image.new('RGBA', frame.size)
                for name in (f'body-{index}', f'{skin}-{index}'):
                    x, y, crop, (left, top, _, _) = placement[name]
                    part = page.crop((x, y, x + crop.width, y + crop.height))
                    rebuilt.alpha_composite(part, (left, top))
                diff = ImageChops.difference(rebuilt.convert('RGBa'), frame.convert('RGBa'))
                assert all(high == 0 for _, high in diff.getextrema()), (skin, index)


def write_rig(layers, placement, timings, output, body_height, grips):
    skins = {'default': {'body': {}, 'weapon': {}}, 'fang': {'weapon': {}}}
    for index in range(1, len(timings) + 1):
        for name in (f'body-{index}', f'default-{index}', f'fang-{index}'):
            _, _, crop, (left, top, right, bottom) = placement[name]
            _, origin = layers[name]
            prefix = name.rsplit('-', 1)[0]
            slot = 'body' if prefix == 'body' else 'weapon'
            skin = 'default' if prefix == 'body' else prefix
            skins[skin][slot][f'{slot}-{index}'] = {
                'path': name, 'x': (left + right) / 2 - origin[0], 'y': origin[1] - (top + bottom) / 2,
                'width': crop.width, 'height': crop.height,
            }
    elapsed = 0
    body_keys, weapon_keys, grip_keys = [], [], []
    for index, (timing, grip) in enumerate(zip(timings, grips), 1):
        time = elapsed / 1000
        body_keys.append({'time': time, 'name': f'body-{index}'})
        weapon_keys.append({'time': time, 'name': f'weapon-{index}'})
        grip_keys.append({'time': time, 'x': grip[0] - FOOT[0], 'y': FOOT[1] - grip[1], 'curve': 'stepped'})
        elapsed += timing
    for keys in (body_keys, weapon_keys, grip_keys):
        keys.append({**keys[-1], 'time': elapsed / 1000})
    rig = {
        'skeleton': {'spine': '4.2.22', 'width': SIZE, 'height': body_height},
        'bones': [{'name': 'root'}, {'name': 'grip', 'parent': 'root'}],
        'slots': [{'name': 'body', 'bone': 'root', 'attachment': 'body-1'},
                  {'name': 'weapon', 'bone': 'grip', 'attachment': 'weapon-1'}],
        'skins': [{'name': name, 'attachments': attachments} for name, attachments in skins.items()],
        'animations': {
            'ready': {
                'slots': {'body': {'attachment': body_keys[:1]}, 'weapon': {'attachment': weapon_keys[:1]}},
                'bones': {'grip': {'translate': grip_keys[:1]}},
            },
            'slash': {
                'slots': {'body': {'attachment': body_keys}, 'weapon': {'attachment': weapon_keys}},
                'bones': {'grip': {'translate': grip_keys}},
            },
        },
    }
    (output / 'sword-swap.spine.json').write_text(json.dumps(rig, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--zone', choices=GRIPS, default='th')
    args = parser.parse_args()
    target = args.output
    source = (ROOT / 'src/yama-sword-v2-assets.js').read_text()
    sheets, _ = json.JSONDecoder().raw_decode(source.split('SWORD_SHEETS = ', 1)[1])
    sheet = sheets[args.zone]
    assert sheet['size'] == SIZE and (sheet['anchor']['x'], sheet['anchor']['y']) == FOOT
    grips = GRIPS[args.zone]
    target.mkdir(parents=True, exist_ok=True)
    sections, sources = pixel_layers(args.zone, sheet, grips)
    coordinates = pack_atlas(sections, target)
    validate(sources, coordinates, target)
    write_rig(sections, coordinates, frame_times(grips), target, sheet['bodyHeight'], grips)
