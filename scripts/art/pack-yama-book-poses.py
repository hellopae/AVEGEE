#!/usr/bin/env python3
"""Pack the game's book sprites for the Spine attachment-timeline trial."""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[2]
DIRECTIONS = ('down', 'left', 'right', 'up')
TIMINGS = {'walk': (95,) * 8, 'idle': (1000, 320, 100, 480)}
CELL_WIDTH, CELL_HEIGHT = 320, 480
PADDING = 3


def source_frames(zone):
    directory = ROOT / 'img/yama-animation-v1' / zone
    for mode, timings in TIMINGS.items():
        with Image.open(directory / f'book-{mode}.webp') as source:
            sheet = source.convert('RGBA')
        assert sheet.size == (len(timings) * CELL_WIDTH, len(DIRECTIONS) * CELL_HEIGHT)
        for row, direction in enumerate(DIRECTIONS):
            for column in range(len(timings)):
                x = column * CELL_WIDTH
                y = row * CELL_HEIGHT
                name = f'{mode}-{direction}-{column + 1}'
                yield name, sheet.crop((x, y, x + CELL_WIDTH, y + CELL_HEIGHT))


def write_atlas(frames, output):
    regions = {}
    textures = {}
    for name, frame in frames:
        alpha_bounds = frame.getchannel('A').getbbox()
        assert alpha_bounds, name
        left, top, right, bottom = alpha_bounds
        # Retain one transparent pixel inside each crop for linear filtering.
        bounds = (max(0, left - 1), max(0, top - 1),
                  min(CELL_WIDTH, right + 1), min(CELL_HEIGHT, bottom + 1))
        sprite = frame.crop(bounds)
        key = (sprite.size, sprite.tobytes())
        if key not in textures:
            textures[key] = (name, sprite)
        regions[name] = (textures[key][0], bounds)
    width = 1480
    cursor_x = PADDING
    cursor_y = PADDING
    line_height = 0
    placement = {}
    for name, sprite in sorted(textures.values(), key=lambda item: -item[1].height):
        if cursor_x + sprite.width + PADDING > width:
            cursor_x = PADDING
            cursor_y += line_height + PADDING
            line_height = 0
        placement[name] = (cursor_x, cursor_y, sprite)
        cursor_x += sprite.width + PADDING
        line_height = max(line_height, sprite.height)
    height = cursor_y + line_height + PADDING
    page = Image.new('RGBA', (width, height))
    lines = ['book-live.webp', f'size: {width}, {height}', 'filter: Linear, Linear', 'repeat: none']
    for name, (x, y, sprite) in placement.items():
        page.paste(sprite, (x, y))
        lines.extend([name, f'bounds: {x}, {y}, {sprite.width}, {sprite.height}'])
    page.save(output / 'book-live.webp', lossless=True, method=6, exact=False)
    (output / 'book-live.atlas').write_text('\n'.join(lines) + '\n')
    with Image.open(output / 'book-live.webp') as decoded:
        for name, frame in frames:
            path, (left, top, _, _) = regions[name]
            x, y, sprite = placement[path]
            restored = Image.new('RGBA', frame.size)
            restored.paste(decoded.crop((x, y, x + sprite.width, y + sprite.height)), (left, top))
            difference = ImageChops.difference(frame.convert('RGBa'), restored.convert('RGBa'))
            assert all(maximum == 0 for _, maximum in difference.getextrema()), name
    return regions


def fit_for(zone):
    source = (ROOT / 'src/yama-fit.js').read_text()
    start = source.index('const FITS = ') + len('const FITS = ')
    data, _ = json.JSONDecoder().raw_decode(source[start:])
    return data[zone]['book']


def write_rig(regions, fit, output):
    attachments = {}
    animations = {}
    for mode, timings in TIMINGS.items():
        for direction, anchor in zip(DIRECTIONS, fit):
            walk = mode == 'walk'
            foot_x = anchor['walkFootX' if walk else 'footX']
            foot_y = anchor['walkFootY' if walk else 'footY']
            nominal = anchor['height']
            elapsed = 0
            keys = []
            for index, duration in enumerate(timings, 1):
                name = f'{mode}-{direction}-{index}'
                path, (left, top, right, bottom) = regions[name]
                attachments[name] = {
                    'path': path, 'x': round(((left + right) / 2 - foot_x) / nominal, 9),
                    'y': round((foot_y - (top + bottom) / 2) / nominal, 9),
                    'width': right - left, 'height': bottom - top,
                    'scaleX': round(1 / nominal, 9), 'scaleY': round(1 / nominal, 9),
                }
                keys.append({'time': elapsed / 1000, 'name': name})
                elapsed += duration
            keys.append({'time': elapsed / 1000, 'name': keys[0]['name']})
            animations[f'book-{mode}-{direction}'] = {'slots': {'pose': {'attachment': keys}}}
    data = {
        'skeleton': {'spine': '4.2.22', 'width': 1, 'height': 1},
        'bones': [{'name': 'root'}],
        'slots': [{'name': 'pose', 'bone': 'root', 'attachment': 'idle-down-1'}],
        'skins': [{'name': 'default', 'attachments': {'pose': attachments}}],
        'animations': animations,
    }
    (output / 'book-live.spine.json').write_text(json.dumps(data, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('zone', choices=('th', 'asia', 'west', 'cyberhell'))
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    write_rig(write_atlas(list(source_frames(args.zone)), args.output), fit_for(args.zone), args.output)
