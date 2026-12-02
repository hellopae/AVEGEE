#!/usr/bin/env python3
"""Author a small detachable head rig from the Thai worker's actual game poses."""
import argparse
from pathlib import Path
import json

from PIL import Image, ImageChops, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'docs/art-reviews/2026-12-02-worker-rig'
CELL = 320
FRAME_MS = 160
ROWS = {'walk': 1, 'carry': 10, 'repair': 8}
FIT = {'walk': (1, 0), 'carry': (1.125, -21), 'repair': (1.114, 68)}
# Head pieces preserve the matching face, rim, and silhouettes below; the walk
# upper head is shared. Behind the carry pose the bundle overlaps the head.
SEAMS = {'walk': (80, 80, 83, 82), 'carry': (164, 163, 162, 163), 'repair': (171, 175, 177, 173)}
WALK_HEAD_OFFSETS = ((0, 0), (-11, 0), (-31, 3), (-42, 2))
WALK_TOP_INSETS = (14, 11, 12, 13)
PADDING = 3


def extract_poses(sheet):
    parts = {}
    clips = {}
    originals = {}
    for clip, row in ROWS.items():
        frames = []
        originals[clip] = []
        for col in range(4):
            cell = sheet.crop((col * CELL, row * CELL, (col + 1) * CELL, (row + 1) * CELL))
            if clip == 'walk':
                cell.paste((0, 0, 0, 0), (0, 0, CELL, WALK_TOP_INSETS[col]))
                left = (0, 17, 21, 0)[col]
                cell.paste((0, 0, 0, 0), (0, 0, left, CELL))
            originals[clip].append(cell)
            seam = SEAMS[clip][col]
            upper, lower = cell.copy(), cell.copy()
            upper.paste((0, 0, 0, 0), (0, seam, CELL, CELL))
            lower.paste((0, 0, 0, 0), (0, 0, CELL, seam))
            upper_name = 'walk-head' if clip == 'walk' else f'{clip}-head-{col + 1}'
            lower_name = f'{clip}-body-{col + 1}'
            dx, dy = WALK_HEAD_OFFSETS[col] if clip == 'walk' else (0, 0)
            if upper_name not in parts:
                parts[upper_name] = upper
            parts[lower_name] = lower
            frames.append((lower_name, upper_name, dx, dy))
        clips[clip] = frames
    return parts, clips, originals


def pack(parts):
    crops = []
    for name, frame in parts.items():
        bounds = frame.getbbox()
        crops.append((name, frame.crop(bounds), bounds))
    ordered = sorted(crops, key=lambda item: -item[1].height)

    def arrange(limit):
        x = y = actual_width = PADDING
        row_height = 0
        regions = {}
        for name, crop, bounds in ordered:
            if x + crop.width + PADDING > limit:
                x = PADDING
                y += row_height + PADDING
                row_height = 0
            regions[name] = (x, y, crop.width, crop.height, bounds[0], bounds[1])
            x += crop.width + PADDING
            actual_width = max(actual_width, x)
            row_height = max(row_height, crop.height)
        return actual_width, y + row_height + PADDING, regions

    sizes = (arrange(limit) for limit in range(600, 1501))
    width, height, regions = min(sizes, key=lambda row: row[0] * row[1])
    atlas = Image.new('RGBA', (width, height))
    atlas_lines = ['worker-th-atlas.webp', f'size: {atlas.width}, {atlas.height}', 'filter: Linear, Linear', 'repeat: none']
    for name, crop, _ in crops:
        x, y, w, h, _, _ = regions[name]
        atlas.paste(crop, (x, y))
        atlas_lines.extend([name, f'bounds: {x}, {y}, {w}, {h}'])
    atlas.save(OUT / 'worker-th-atlas.webp', lossless=True, method=6)
    (OUT / 'worker-th.atlas').write_text('\n'.join(atlas_lines) + '\n')
    return atlas, regions


def write_rig(regions, clips):
    attachments = {'body': {}, 'head': {}}
    animations = {}
    # Use shoulder-height pivots on the upper pieces and a fixed feet root.
    shoulder = (160, 165)
    for name, (_, _, w, h, left, top) in regions.items():
        head = '-head' in name
        center = shoulder if head else (160, 320)
        attachments['head' if head else 'body'][name] = {
            'x': left + w / 2 - center[0], 'y': center[1] - top - h / 2,
            'width': w, 'height': h
        }
    for clip, frames in clips.items():
        keys = {'body': [], 'head': []}
        translate = []
        for i, (body, head, dx, dy) in enumerate(frames):
            time = i * FRAME_MS / 1000
            keys['body'].append({'time': time, 'name': body})
            keys['head'].append({'time': time, 'name': head})
            translate.append({'time': time, 'x': dx, 'y': -dy, 'curve': 'stepped'})
        end = len(frames) * FRAME_MS / 1000
        for timeline in [*keys.values(), translate]:
            timeline.append({**timeline[-1], 'time': end})
        animations[clip] = {
            'slots': {slot: {'attachment': entries} for slot, entries in keys.items()},
            'bones': {'head': {'translate': translate}}
        }
    rig = {
        'skeleton': {'spine': '4.2.22', 'width': CELL, 'height': CELL},
        'bones': [{'name': 'root'}, {'name': 'head', 'parent': 'root', 'y': 320 - shoulder[1]}],
        'slots': [
            {'name': 'body', 'bone': 'root', 'attachment': 'walk-body-1'},
            {'name': 'head', 'bone': 'head', 'attachment': 'walk-head'},
        ],
        'skins': [{'name': 'default', 'attachments': attachments}],
        'animations': animations
    }
    (OUT / 'worker-th.spine.json').write_text(json.dumps(rig, indent=2) + '\n')


def compose(atlas, regions, pose):
    body, head, dx, dy = pose
    result = Image.new('RGBA', (CELL, CELL))
    for name, shift in ((body, (0, 0)), (head, (dx, dy))):
        x, y, w, h, left, top = regions[name]
        result.alpha_composite(atlas.crop((x, y, x + w, y + h)), (left + shift[0], top + shift[1]))
    return result


def write_review(atlas, regions, clips, originals):
    original_strip = Image.new('RGBA', (4 * CELL, 3 * CELL))
    review = []
    for i in range(4):
        board = Image.new('RGBA', (520, 3 * 170 + 34), '#231820')
        draw = ImageDraw.Draw(board)
        draw.text((125, 12), 'Current game', fill='white')
        draw.text((345, 12), 'Worker motion rig', fill='white')
        for row, (clip, frames) in enumerate(clips.items()):
            pose = compose(atlas, regions, frames[i])
            original = originals[clip][i]
            original_strip.paste(original, (i * CELL, row * CELL))
            if clip != 'walk':
                assert all(hi == 0 for _, hi in ImageChops.difference(
                    pose.convert('RGBa'), original.convert('RGBa')).getextrema())
            draw.text((16, 105 + 170 * row), clip.title(), fill='white')
            for j, frame in enumerate((original, pose)):
                board.alpha_composite(frame.resize((156, 156), Image.Resampling.LANCZOS), (98 + j * 215, 32 + 170 * row))
        review.append(board.convert('RGB'))
    review[0].save(OUT / 'worker-th-comparison.gif', save_all=True, append_images=review[1:],
                   duration=FRAME_MS, loop=0, optimize=True)
    original_strip.save(OUT / 'worker-th-reference.webp', lossless=True, method=6)
    (OUT / 'worker-th-preview.json').write_text(json.dumps({
        'frameMs': FRAME_MS, 'rows': list(ROWS.values()), 'regions': regions,
        'clips': clips, 'fit': FIT,
    }, separators=(',', ':')) + '\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--images', action='store_true', help='Export loose PNG regions for Spine Editor import.')
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    with Image.open(ROOT / 'img/workers/worker-th-sheet-v2.webp') as opened:
        sheet = opened.convert('RGBA')
    parts, clips, originals = extract_poses(sheet)
    atlas, regions = pack(parts)
    write_rig(regions, clips)
    if args.images:
        folder = OUT / 'images'
        folder.mkdir(exist_ok=True)
        for name, frame in parts.items():
            frame.crop(frame.getbbox()).save(folder / f'{name}.png')
    write_review(atlas, regions, clips, originals)


if __name__ == '__main__':
    main()
