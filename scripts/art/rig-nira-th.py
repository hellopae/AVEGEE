#!/usr/bin/env python3
"""Build the Suvarnabhumi Nira Spine 4.2 attachment rig from the shipped art."""
from dataclasses import dataclass, replace
import json
from pathlib import Path
import re

from PIL import Image

from yama_pose_atlas import pack_pose_atlas

ROOT = Path(__file__).resolve().parents[2]
REVIEW = ROOT / 'docs/art-reviews/2026-12-03-nira-rig'
STEM = 'nira-th'


@dataclass(frozen=True)
class Clip:
    poses: tuple
    durations: tuple
    anchor: tuple
    scale: float
    flip: int = 1
    stride: int | None = None


def image_at(path):
    with Image.open(ROOT / path) as image:
        return image.convert('RGBA')


def grid_frame(sheet, index, cols, width, height):
    x, y = index % cols * width, index // cols * height
    return sheet.crop((x, y, x + width, y + height))


def motion_clips(region):
    sprites = json.loads((ROOT / 'img/combat-animation-v1/manifest.json').read_text())['sprites']
    idle = sprites[f'nira:{region}']
    mode = idle['modes']['idle']
    idle_sheet = image_at(idle['src'])
    idle_poses = tuple(grid_frame(idle_sheet, i, idle['cols'], idle['frameWidth'], idle['frameHeight'])
                       for i in mode['frames'])

    walk_defs = (ROOT / 'src/crew-walk-assets.js').read_text().split(f'"{region}:nira": ', 1)[1]
    walk, _ = json.JSONDecoder().raw_decode(walk_defs)
    walk_sheet = image_at(walk['src'])
    cell_size = walk['frameSize']['w'], walk['frameSize']['h']
    stride = int(re.search(r'const HERO_WALK_STRIDE = (\d+);', (ROOT / 'src/art.js').read_text())[1])
    walk_poses = []
    for box in walk['frames']:
        x, y, w, h = (box[key] for key in ('x', 'y', 'w', 'h'))
        cell = Image.new('RGBA', cell_size)
        cell.paste(walk_sheet.crop((x, y, x + w, y + h)), (box['ox'], box['oy']))
        walk_poses.append(cell)
    walk_scale = walk['heightScale'] / cell_size[1]
    walk_anchor = cell_size[0] / 2, cell_size[1] + walk['footOffset'] / walk_scale
    # The Spine and GIF previews have a clock; in the map the gait is distance-driven.
    left = Clip(tuple(walk_poses), (150,) * len(walk_poses), walk_anchor, walk_scale,
                flip=-1 if walk['rightFacing'] else 1, stride=stride)

    return {
        'idle': Clip(idle_poses, tuple(mode['durations']), tuple(idle['anchor']), 1 / idle['bodyHeight']),
        'walk-left': left,
        'walk-right': replace(left, flip=-left.flip),
    }


def source_clips():
    clips = motion_clips('th')
    work = image_at('img/crew-nira-work.webp')
    assert work.width == work.height, 'drawStandee fits this artwork to a square'
    clips['work'] = Clip((work,), (1200,), (work.width / 2, work.height), 1 / work.height)

    # The v2 sheet is sliced directly by nira-combat.js in four rows of four.
    combat = image_at('img/nira-combat/nira-th-sheet-v2.webp')
    assert combat.size == (1280, 1280)
    cell_size = combat.width // 4
    ready = grid_frame(combat, 0, 4, cell_size, cell_size)
    _, top, _, feet = ready.getchannel('A').point(lambda alpha: 255 if alpha > 40 else 0).getbbox()
    for row, name in enumerate(('combat-idle', 'attack', 'hurt', 'heal')):
        poses = tuple(grid_frame(combat, row * 4 + col, 4, cell_size, cell_size) for col in range(4))
        clips[name] = Clip(poses, (150,) * 4, (cell_size / 2, feet), 1 / (feet - top))
    return clips


def write_rig(clips):
    poses, animations = {}, {}
    for name, clip in clips.items():
        elapsed = 0
        keys = []
        # Both walk clips use the same four textures, with a horizontal bone flip.
        pose_name = 'walk-left' if name == 'walk-right' else name
        for index, (image, duration) in enumerate(zip(clip.poses, clip.durations, strict=True), 1):
            key = f'{pose_name}-{index}'
            poses[key] = (image, image.getbbox(), clip.anchor, clip.scale)
            keys.append({'time': elapsed / 1000, 'name': key})
            elapsed += duration
        keys.append({'time': elapsed / 1000, 'name': keys[0]['name']})
        animations[name] = {
            'bones': {'root': {'scale': [{'x': clip.flip, 'y': 1}]}},
            'slots': {'pose': {'attachment': keys}},
        }

    # Tall poses first keep the four walk frames in one shelf.
    poses = dict(sorted(poses.items(), key=lambda item: item[1][2][1], reverse=True))
    atlas, skin = pack_pose_atlas(poses, REVIEW, f'{STEM}.webp')
    data = {
        'skeleton': {'spine': '4.2.22', 'width': 1, 'height': 1},
        'bones': [{'name': 'root'}],
        'slots': [{'name': 'pose', 'bone': 'root', 'attachment': 'idle-1'}],
        'skins': [{'name': 'default', 'attachments': {'pose': skin}}],
        'animations': animations,
    }
    (REVIEW / f'{STEM}.atlas').write_text(atlas)
    (REVIEW / f'{STEM}.spine.json').write_text(json.dumps(data, separators=(',', ':')) + '\n')
    print(f'Spine: {len(animations)} clips, {len(poses)} atlas regions')


if __name__ == '__main__':
    REVIEW.mkdir(parents=True, exist_ok=True)
    write_rig(source_clips())
