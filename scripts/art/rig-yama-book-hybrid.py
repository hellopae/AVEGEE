#!/usr/bin/env python3
"""Build Yama's four-direction book animation with a head rig and authored steps."""
import argparse
import json
from pathlib import Path
from typing import NamedTuple

from PIL import Image, ImageChops, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
CELL_WIDTH, CELL_HEIGHT = 320, 480
PADDING = 3
DIRECTIONS = ('down', 'left', 'right', 'up')
TIMINGS = {'walk': (95,) * 8, 'idle': (1000, 320, 100, 480)}
BOB = (0, 0, -1, 0, 0, 1, -1, 0)
TILT = (-.35, -.35, 0, .35, -.35, -.35, 0, .35)
# Neck seams in the 320×480 source cells, in down / left / right / up order.
# Each tuple is the body start, head end, and head pivot in source pixels.
SPLITS = {
    'th': ((279, 291, (157, 282)), (292, 309, (166, 298)),
           (295, 308, (149, 303)), (270, 285, (160, 276))),
    'asia': ((279, 292, (156, 284)), (284, 298, (165, 290)),
             (286, 300, (154, 292)), (273, 285, (160, 279))),
    'west': ((278, 291, (157, 284)), (285, 298, (166, 291)),
             (285, 299, (157, 292)), (273, 286, (160, 279))),
    'cyberhell': ((274, 287, (157, 280)), (275, 290, (164, 282)),
                  (275, 290, (156, 282)), (272, 285, (160, 278))),
}
RIGHT_WALK_HEAD = [(82, 90), (244, 90), (244, 308), (177, 309),
                   (155, 307), (138, 302), (121, 302), (82, 317)]


class Layer(NamedTuple):
    slot: str
    image: Image.Image
    origin: tuple[float, float]
    height: float


def load_sources(zone):
    def load(mode):
        path = ROOT / 'img/yama-animation-v1' / zone / f'book-{mode}.webp'
        with Image.open(path) as image:
            return image.convert('RGBA')

    source = (ROOT / 'src/yama-fit.js').read_text()
    fit, _ = json.JSONDecoder().raw_decode(source.split('const FITS = ', 1)[1])
    return {mode: load(mode) for mode in TIMINGS}, fit[zone]['book']


def split_poses(sheets, fit, zone):
    layers, animations = {}, {}
    for mode, timings in TIMINGS.items():
        sheet = sheets[mode]
        pose_count = len(timings)
        assert sheet.size == (pose_count * CELL_WIDTH, CELL_HEIGHT * len(DIRECTIONS)), mode
        for row, direction in enumerate(DIRECTIONS):
            body_top, head_bottom, pivot = SPLITS[zone][row]
            walking = mode == 'walk'
            anchor = fit[row]
            foot = (anchor['walkFootX'], anchor['walkFootY']) if walking else (anchor['footX'], anchor['footY'])
            height = anchor['height']
            y = row * CELL_HEIGHT
            poses = [sheet.crop((x, y, x + CELL_WIDTH, y + CELL_HEIGHT))
                     for x in range(0, sheet.width, CELL_WIDTH)]
            body_keys, head_keys, translations, rotations = [], [], [], []
            elapsed = 0
            for index, pose in enumerate(poses):
                body_name = f'{mode}-{direction}-{index + 1}'
                head_name = f'head-{mode}-{direction}' + ('' if walking else f'-{index + 1}')
                empty = Image.new('RGBA', pose.size)
                body = empty.copy()
                split = body_top if walking else head_bottom
                body.paste(pose.crop((0, split, CELL_WIDTH, CELL_HEIGHT)), (0, split))
                layers[body_name] = Layer('body', body, foot, height)

                if head_name not in layers:
                    if zone == 'th' and walking and direction == 'right':
                        mask = Image.new('L', pose.size)
                        ImageDraw.Draw(mask).polygon(RIGHT_WALK_HEAD, fill=255)
                        head = Image.composite(poses[2], empty, mask)
                    else:
                        source = poses[2] if walking else pose
                        head = empty.copy()
                        head.paste(source.crop((0, 0, CELL_WIDTH, head_bottom)), (0, 0))
                    layers[head_name] = Layer('head', head, pivot, height)

                time = elapsed / 1000
                body_keys.append({'time': time, 'name': body_name})
                head_keys.append({'time': time, 'name': head_name})
                bob = BOB[index] if walking else 0
                tilt = TILT[index] if walking else 0
                translations.append({
                    'time': time, 'x': round((pivot[0] - foot[0]) / height, 9),
                    'y': round((foot[1] - pivot[1] + bob) / height, 9),
                })
                rotations.append({'time': time, 'value': tilt})
                elapsed += timings[index]
            for keys in (body_keys, head_keys, translations, rotations):
                keys.append({**keys[0], 'time': elapsed / 1000})
            animations[f'book-{mode}-{direction}'] = {
                'slots': {'body': {'attachment': body_keys}, 'head': {'attachment': head_keys}},
                'bones': {'head': {'translate': translations, 'rotate': rotations}},
            }
    return layers, animations


def write_atlas(layers, output):
    crops, regions, boxes = {}, {}, {}
    for name, layer in layers.items():
        left, top, right, bottom = layer.image.getbbox()
        bounds = (left - 1, top - 1, right + 1, bottom + 1)
        image = layer.image.crop(bounds)
        signature = image.size, image.tobytes()
        if signature not in crops:
            crops[signature] = (name, image)
        regions[name] = crops[signature][0]
        boxes[name] = bounds

    width = 1260
    x = y = PADDING
    shelf_height = 0
    placement = {}
    for name, image in sorted(crops.values(), key=lambda crop: -crop[1].height):
        if x + image.width + PADDING > width:
            x = PADDING
            y += shelf_height + PADDING
            shelf_height = 0
        placement[name] = (x, y, image)
        x += image.width + PADDING
        shelf_height = max(shelf_height, image.height)
    page = Image.new('RGBA', (width, y + shelf_height + PADDING))
    lines = ['book-hybrid.webp', f'size: {page.width}, {page.height}',
             'filter: Linear, Linear', 'repeat: none']
    for name, (x, y, image) in placement.items():
        page.paste(image, (x, y))
        lines.extend([name, f'bounds: {x}, {y}, {image.width}, {image.height}'])
    atlas_path = output / 'book-hybrid.webp'
    page.save(atlas_path, lossless=True, method=6)
    (output / 'book-hybrid.atlas').write_text('\n'.join(lines) + '\n')

    attachments = {'head': {}, 'body': {}}
    with Image.open(atlas_path) as decoded:
        for name, layer in layers.items():
            left, top, right, bottom = boxes[name]
            path = regions[name]
            x, y, image = placement[path]
            region = decoded.crop((x, y, x + image.width, y + image.height))
            difference = ImageChops.difference(region.convert('RGBa'),
                                               layer.image.crop(boxes[name]).convert('RGBa'))
            assert all(maximum == 0 for _, maximum in difference.getextrema()), name
            ox, oy = layer.origin
            attachments[layer.slot][name] = {
                'path': path,
                'x': round(((left + right) / 2 - ox) / layer.height, 9),
                'y': round((oy - (top + bottom) / 2) / layer.height, 9),
                'width': image.width, 'height': image.height,
                'scaleX': round(1 / layer.height, 9), 'scaleY': round(1 / layer.height, 9),
            }
    return attachments


def build(output, zone):
    output.mkdir(parents=True, exist_ok=True)
    layers, animations = split_poses(*load_sources(zone), zone)
    attachments = write_atlas(layers, output)
    rig = {
        'skeleton': {'spine': '4.2.22', 'width': 1, 'height': 1},
        'bones': [{'name': 'root'}, {'name': 'head', 'parent': 'root'}],
        'slots': [
            {'name': 'body', 'bone': 'root', 'attachment': 'idle-down-1'},
            {'name': 'head', 'bone': 'head', 'attachment': 'head-idle-down-1'},
        ],
        'skins': [{'name': 'default', 'attachments': attachments}],
        'animations': animations,
    }
    (output / 'book-hybrid.spine.json').write_text(json.dumps(rig, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--zone', choices=SPLITS, default='th')
    args = parser.parse_args()
    build(args.output, args.zone)
