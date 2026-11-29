#!/usr/bin/env python3
"""Export sit, sleep, hop, and wake clips from the tea pavilion's art."""
import argparse
import json
from math import cos, pi, sin, sqrt
from pathlib import Path

from PIL import Image

from yama_pose_atlas import pack_pose_atlas

ROOT = Path(__file__).resolve().parents[2]
STANDING = {
    'th': 'img/hero-yama.webp',
    'asia': 'img/Asia/hero-yama-asia.webp',
    'west': 'img/West/hero-yama-west.webp',
    'cyberhell': 'img/CyberHell/hero-yama-cyberhell.webp',
}
BREATH_SECONDS = 2.8
HOP_SECONDS = .56
# Wake-up anticipation, clearly seated, halfway up, and settled standing.
WAKE_POSES = (('sleep', 0), ('wake-seat', .12), ('wake-rise', .40), ('stand', .68), ('stand', .86))
WAKE_CELL = (352, 320)
HOP_LIFT = .075 / (.13 * .80)


def load(path):
    with Image.open(ROOT / path) as image:
        return image.convert('RGBA')


def visible_fraction(image):
    # Match the room renderer's area-based scale for the lying sprite.
    ratio = min(1, 256 / max(image.size))
    size = tuple(round(dimension * ratio) for dimension in image.size)
    alpha = image.getchannel('A').resize(size, Image.Resampling.BILINEAR)
    return sum(alpha.histogram()[201:]) / (size[0] * size[1])


def pose(cell, anchor, scale):
    left, top, right, bottom = cell.getbbox()
    bounds = (max(0, left - 1), max(0, top - 1), min(cell.width, right + 1), min(cell.height, bottom + 1))
    return cell, bounds, anchor, scale


def load_poses(zone):
    fits, _ = json.JSONDecoder().raw_decode((ROOT / 'src/yama-fit.js').read_text().split('const FITS = ', 1)[1])
    fit = fits[zone]['standing']
    stand = load(STANDING[zone])
    sit = load(f'img/hero-yama-{zone}-tea-clean.webp')
    sleep = load(f'img/hero-yama-{zone}-sleep-v1.webp')
    tuck = load(f'img/boat/ferry-yama-jump-{zone}-v1.webp')
    sleep_width = sqrt(visible_fraction(stand) / (visible_fraction(sleep) * sleep.height / sleep.width))
    wake_sheet = load(f'img/yama-wake/hero-yama-{zone}-wake-v1.webp')
    cell_w, cell_h = WAKE_CELL
    assert wake_sheet.size == (2 * cell_w, cell_h)
    wake_poses = {}
    for index, (name, height) in enumerate((('wake-seat', .72), ('wake-rise', .87))):
        cell = wake_sheet.crop((index * cell_w, 0, (index + 1) * cell_w, cell_h))
        wake_poses[name] = pose(cell, (cell_w / 2, cell_h), height / cell_h)
    return {
        'stand': pose(stand, (fit['footX'], fit['footY']), 1 / fit['height']),
        'sit': pose(sit, (sit.width / 2, sit.height), 1 / sit.height),
        # The origin is at the bottom of the image so breathing keeps the contact point fixed.
        'sleep': pose(sleep, (sleep.width / 2, sleep.height), sleep_width / sleep.width),
        'tuck': pose(tuck, (tuck.width / 2, tuck.height), .9 / tuck.height),
        **wake_poses,
    }


def track(name, keys):
    return {'slots': {'body': {'attachment': [{'name': name}]}}, 'bones': {'pose': keys}}


def breathing(name, amount, wide):
    keys = []
    for frame in range(9):
        progress = frame / 8
        stretch = round(1 + (1 - cos(2 * pi * progress)) * amount, 8)
        keys.append({'time': round(BREATH_SECONDS * progress, 6), 'x': stretch if wide else 1, 'y': stretch})
    return track(name, {'scale': keys})


def hop():
    move, scale = [], []
    for frame in range(17):
        progress = frame / 16
        lift = sin(pi * progress)
        time = round(HOP_SECONDS * progress, 6)
        stretch = round(1 + .04 * lift, 8)
        move.append({'time': time, 'x': 0, 'y': round(HOP_LIFT * lift, 8)})
        scale.append({'time': time, 'x': stretch, 'y': stretch})
    return {
        'slots': {'body': {'attachment': [
            {'name': 'stand'}, {'time': HOP_SECONDS * .12, 'name': 'tuck'},
            {'time': HOP_SECONDS * .88, 'name': 'stand'},
        ]}},
        'bones': {'pose': {'translate': move, 'scale': scale}},
    }


def build(zone, output):
    output.mkdir(parents=True, exist_ok=True)
    atlas, attachments = pack_pose_atlas(load_poses(zone), output, 'tea-rest.webp')
    rig = {
        'skeleton': {'spine': '4.2.22', 'width': 1, 'height': 1},
        'bones': [{'name': 'root'}, {'name': 'pose', 'parent': 'root'}],
        'slots': [{'name': 'body', 'bone': 'pose', 'attachment': 'stand'}],
        'skins': [{'name': 'default', 'attachments': {'body': attachments}}],
        'animations': {
            'sit': breathing('sit', .009, True),
            'sleep': breathing('sleep', .012, False),
            'hop': hop(),
            'wake': {'slots': {'body': {'attachment': [
                {'name': name, 'time': time} for name, time in WAKE_POSES
            ]}}},
        },
    }
    (output / 'tea-rest.atlas').write_text(atlas)
    (output / 'tea-rest.spine.json').write_text(json.dumps(rig, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--zone', choices=STANDING, default='th')
    args = parser.parse_args()
    build(args.zone, args.output)
