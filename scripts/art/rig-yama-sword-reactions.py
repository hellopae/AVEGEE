#!/usr/bin/env python3
"""Add the authored sword idle and hurt poses to the approved base-sword slash rig."""
import argparse
import json
from math import atan2, cos, hypot, sin
from pathlib import Path

from PIL import Image, ImageDraw

from yama_pose_atlas import pack_pose_atlas

ROOT = Path(__file__).resolve().parents[2]
ZONES = ('th', 'asia', 'west', 'cyberhell')


def load_clips(zone):
    idle_source = f'img/yama-animation-v1/{zone}/sword-idle.webp'
    fit_text = (ROOT / 'src/yama-fit.js').read_text().split('const FITS = ', 1)[1]
    fits, _ = json.JSONDecoder().raw_decode(fit_text)
    fit = fits[zone]['sword']
    animation_text = (ROOT / 'src/yama-animation.js').read_text().split('sword:', 1)[1]
    idle_times, _ = json.JSONDecoder().raw_decode(animation_text)

    combat = json.loads((ROOT / 'img/combat-animation-v1/manifest.json').read_text())
    hurt = combat['sprites'][f'yama:{zone}']
    sequence = hurt['modes']['hurt']
    return {
        'idle': (idle_source, 640, 640, len(idle_times), (fit['footX'], fit['footY']),
                 fit['height'], list(range(len(idle_times))), idle_times),
        'hurt': (hurt['src'], hurt['frameWidth'], hurt['frameHeight'], hurt['cols'],
                 hurt['anchor'], hurt['bodyHeight'], sequence['frames'], sequence['durations']),
    }


# Per-outfit silhouettes and axes measured on the 384×512 authored cells.
# Guard and tip define the uniform transform, including the hilt's angle on recoil.
RECOIL_BLADES = {
    'th': (
        [(228, 349), (257, 318), (277, 297), (303, 272), (334, 251), (346, 244),
         (359, 241), (359, 255), (349, 275), (327, 299), (294, 326), (267, 351), (243, 374)],
        [(269, 376), (384, 376), (384, 481), (342, 465), (298, 447),
         (273, 427), (263, 408), (265, 391)],
        (238, 354), (354, 245), (253, 393), (373, 405),
    ),
    'west': (
        [(240, 343), (307, 291), (316, 283), (346, 272), (350, 274), (333, 302), (251, 369), (243, 366)],
        [(242, 376), (276, 388), (315, 407), (344, 431), (344, 438), (305, 437), (268, 420), (244, 403)],
        (238, 355), (346, 275), (237, 393), (354, 425),
    ),
    'cyberhell': (
        [(243, 338), (324, 278), (351, 270), (358, 272), (342, 302), (253, 365), (242, 362), (233, 348)],
        [(251, 369), (279, 383), (302, 404), (351, 445), (354, 453),
         (316, 451), (285, 436), (251, 415), (244, 405)],
        (242, 350), (350, 272), (244, 397), (357, 428),
    ),
}


def straighten_recoil_blade(straight_pose, recoil_pose, zone):
    source_outline, old_outline, source_guard, source_tip, target_guard, target_tip = RECOIL_BLADES[zone]
    empty = Image.new('RGBA', recoil_pose.size)
    silhouette = Image.new('L', recoil_pose.size)
    ImageDraw.Draw(silhouette).polygon(source_outline, fill=255)
    blade = Image.composite(straight_pose, empty, silhouette)

    source_axis = (source_tip[0] - source_guard[0], source_tip[1] - source_guard[1])
    target_axis = (target_tip[0] - target_guard[0], target_tip[1] - target_guard[1])
    rotation = atan2(source_axis[1], source_axis[0]) - atan2(target_axis[1], target_axis[0])
    scale = hypot(*source_axis) / hypot(*target_axis)
    along, across = cos(rotation) * scale, sin(rotation) * scale
    corrected = blade.transform(recoil_pose.size, Image.Transform.AFFINE, (
        along, -across, source_guard[0] - along * target_guard[0] + across * target_guard[1],
        across, along, source_guard[1] - across * target_guard[0] - along * target_guard[1],
    ), resample=Image.Resampling.BICUBIC)

    old_blade = Image.new('L', recoil_pose.size)
    ImageDraw.Draw(old_blade).polygon(old_outline, fill=255)
    remaining_pose = Image.composite(empty, recoil_pose, old_blade)
    if zone == 'th':
        corrected.alpha_composite(remaining_pose)
        return corrected
    remaining_pose.alpha_composite(corrected)
    return remaining_pose


def load_poses(atlas_clips, rig_height, zone):
    poses, animations = {}, {}
    for name, (path, width, height, columns, anchor, body_height, frames, durations) in atlas_clips.items():
        with Image.open(ROOT / path) as source:
            sheet = source.convert('RGBA')
        assert len(frames) == len(durations)
        assert sheet.width == columns * width and sheet.height % height == 0
        assert max(frames) < columns * (sheet.height // height)
        time = 0
        keys = []
        for index, (frame, duration) in enumerate(zip(frames, durations), 1):
            x, y = (frame % columns) * width, (frame // columns) * height
            cell = sheet.crop((x, y, x + width, y + height))
            if zone in RECOIL_BLADES and name == 'hurt' and frame == 1:
                straight_pose = sheet.crop((0, 0, width, height))
                cell = straighten_recoil_blade(straight_pose, cell, zone)
            left, top, right, bottom = cell.getbbox()
            bounds = (max(0, left - 1), max(0, top - 1), min(width, right + 1), min(height, bottom + 1))
            name_key = f'{name}-{index}'
            poses[name_key] = (cell, bounds, anchor, rig_height / body_height)
            keys.append({'time': time / 1000, 'name': name_key})
            time += duration
        # Idle repeats. Hurt holds its recovery frame until control returns to idle.
        keys.append({**keys[0 if name == 'idle' else -1], 'time': time / 1000})
        animations[name] = {'slots': {
            'body': {'attachment': keys},
            'weapon': {'attachment': [{'time': 0, 'name': None}]},
        }}
    return poses, animations


def build(output, zone):
    rig = json.loads((output / 'sword-swap.spine.json').read_text())
    # These authored reaction sheets depict the base sword, so this package exposes only that skin.
    rig['skins'] = [skin for skin in rig['skins'] if skin['name'] == 'default']
    poses, animations = load_poses(load_clips(zone), rig['skeleton']['height'], zone)
    atlas, attachments = pack_pose_atlas(poses, output, 'sword-reactions.webp')
    rig['animations'].update(animations)
    rig['skins'][0]['attachments']['body'].update(attachments)
    (output / 'sword-combat.atlas').write_text((output / 'sword-swap.atlas').read_text() + '\n' + atlas)
    (output / 'sword-combat.spine.json').write_text(json.dumps(rig, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, help='Directory containing the sword-swap export')
    parser.add_argument('--zone', choices=ZONES, default='th')
    args = parser.parse_args()
    build(args.output, args.zone)
