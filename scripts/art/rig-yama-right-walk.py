#!/usr/bin/env python3
"""Build the right-walk trial with a movable head and the original leg silhouettes."""
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / 'docs/art-reviews/2026-11-28-yama-spine/right-joints'
CELL_WIDTH, CELL_HEIGHT = 320, 480
FOOT = (181.924, 440)
HEAD_PIVOT = (149, 303)
HEIGHT = 312
STEP_MS = 95
POSE_COUNT = 8
# The neck overlap keeps the joint under the jaw throughout the small head movement.
HEAD_SHAPE = [(82, 90), (244, 90), (244, 308), (177, 309),
              (155, 307), (138, 302), (121, 302), (82, 317)]
BODY_TOP = 295
PADDING = 3


def pose_cells():
    path = ROOT / 'img/yama-animation-v1/th/book-walk.webp'
    with Image.open(path) as source:
        sheet = source.convert('RGBA')
    assert sheet.size == (CELL_WIDTH * POSE_COUNT, CELL_HEIGHT * 4)
    y = CELL_HEIGHT * 2  # The third row is drawn facing right.
    return [
        sheet.crop((x, y, x + CELL_WIDTH, y + CELL_HEIGHT))
        for x in range(0, sheet.width, CELL_WIDTH)
    ]


def layers_from(cells):
    mask = Image.new('L', cells[2].size)
    ImageDraw.Draw(mask).polygon(HEAD_SHAPE, fill=255)
    layers = {'head': Image.composite(cells[2], Image.new('RGBA', cells[2].size), mask)}
    for index, cell in enumerate(cells, 1):
        body = Image.new('RGBA', cell.size)
        body.paste(cell.crop((0, BODY_TOP, CELL_WIDTH, CELL_HEIGHT)), (0, BODY_TOP))
        # The entire hem, legs and feet come from the corresponding authored pose.
        layers[f'body-{index}'] = body
    return layers


def axis_position(point, origin):
    return {'x': round(point[0] - origin[0], 4), 'y': round(origin[1] - point[1], 4)}


def pack(layers, output):
    page_width = 720
    row_height = 0
    x = y = PADDING
    regions = {}
    for name, layer in layers.items():
        left, top, right, bottom = layer.getbbox()
        bounds = (left - 1, top - 1, right + 1, bottom + 1)
        image = layer.crop(bounds)
        if x + image.width + PADDING > page_width:
            x = PADDING
            y += row_height + PADDING
            row_height = 0
        regions[name] = (x, y, image, bounds)
        x += image.width + PADDING
        row_height = max(row_height, image.height)

    page = Image.new('RGBA', (page_width, y + row_height + PADDING))
    lines = ['right-joints.webp', f'size: {page.width}, {page.height}',
             'filter: Linear, Linear', 'repeat: none']
    skin = {'body': {}, 'head': {}}
    for name, (x, y, image, bounds) in regions.items():
        page.paste(image, (x, y))
        lines.extend([name, f'bounds: {x}, {y}, {image.width}, {image.height}'])
        left, top, right, bottom = bounds
        slot = 'head' if name == 'head' else 'body'
        pivot = HEAD_PIVOT if slot == 'head' else FOOT
        skin[slot][name] = {
            **axis_position(((left + right) / 2, (top + bottom) / 2), pivot),
            'width': image.width, 'height': image.height,
        }

    atlas_path = output / 'right-joints.webp'
    page.save(atlas_path, lossless=True, method=6)
    (output / 'right-joints.atlas').write_text('\n'.join(lines) + '\n')
    with Image.open(atlas_path) as decoded:
        for name, (x, y, image, _) in regions.items():
            region = decoded.crop((x, y, x + image.width, y + image.height))
            delta = ImageChops.difference(region.convert('RGBa'), image.convert('RGBa'))
            assert all(maximum == 0 for _, maximum in delta.getextrema()), name
    return skin


def write_rig(skin, output):
    phase_bob = [0, 0, -1, 0, 0, 1, -1, 0]
    phase_tilt = [-.35, -.35, 0, .35, -.35, -.35, 0, .35]
    duration = STEP_MS * POSE_COUNT
    poses, translations, rotations = [], [], []
    for index in range(POSE_COUNT + 1):
        pose_index = index % POSE_COUNT
        time = min(index * STEP_MS, duration) / 1000
        poses.append({'time': time, 'name': f'body-{pose_index + 1}'})
        translations.append({'time': time, 'y': phase_bob[pose_index]})
        rotations.append({'time': time, 'value': phase_tilt[pose_index]})
    rig = {
        'skeleton': {'spine': '4.2.22', 'width': 160, 'height': HEIGHT},
        'bones': [{'name': 'root'}, {'name': 'head', 'parent': 'root',
                                     **axis_position(HEAD_PIVOT, FOOT)}],
        'slots': [{'name': 'body', 'bone': 'root', 'attachment': 'body-1'},
                  {'name': 'head', 'bone': 'head', 'attachment': 'head'}],
        'skins': [{'name': 'default', 'attachments': skin}],
        'animations': {'walk-right-joints': {
            'slots': {'body': {'attachment': poses}},
            'bones': {'head': {'translate': translations, 'rotate': rotations}},
        }},
    }
    (output / 'right-joints.spine.json').write_text(json.dumps(rig, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    OUTPUT.mkdir(parents=True, exist_ok=True)
    write_rig(pack(layers_from(pose_cells()), OUTPUT), OUTPUT)
