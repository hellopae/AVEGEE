#!/usr/bin/env python3
"""Align and export four authored frames for Yama's rice-ball animation trial."""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw

CELL_WIDTH, CELL_HEIGHT = 220, 320
FOOT_X, FOOT_Y = 110, 298
BODY_HEIGHT = 268
TIMING = (200, 140, 210, 260)
LABELS = ('hold', 'lift', 'bite', 'lower')


def align_pose(source):
    # Suppress nearly invisible edge pixels while measuring the sprite's registration.
    visible = source.getchannel('A').point(lambda px: 255 if px >= 32 else 0)
    left, top, right, bottom = visible.getbbox()
    sole = visible.crop((left, bottom - 12, right, bottom)).getbbox()
    foot_x = left + (sole[0] + sole[2]) / 2
    scale = BODY_HEIGHT / (bottom - top)
    pose = source.crop((left, top, right, bottom))
    pose = pose.resize((round(pose.width * scale), BODY_HEIGHT), Image.Resampling.LANCZOS)
    x = round(FOOT_X - (foot_x - left) * pose.width / (right - left))
    assert 0 <= x and x + pose.width <= CELL_WIDTH
    cell = Image.new('RGBA', (CELL_WIDTH, CELL_HEIGHT))
    cell.alpha_composite(pose, (x, FOOT_Y - BODY_HEIGHT))
    return cell


def export(source, output):
    output.mkdir(parents=True, exist_ok=True)
    frames = []
    with Image.open(source) as original:
        sheet = original.convert('RGBA')
    width, height = sheet.width // 2, sheet.height // 2
    for row in range(2):
        for col in range(2):
            tile = sheet.crop((col * width, row * height, (col + 1) * width, (row + 1) * height))
            bounds = tile.getchannel('A').point(lambda px: 255 if px >= 32 else 0).getbbox()
            assert bounds and 0 < bounds[0] < bounds[2] < width and 0 < bounds[1] < bounds[3] < height, bounds
            frames.append(align_pose(tile))

    atlas = Image.new('RGBA', (CELL_WIDTH * len(frames), CELL_HEIGHT))
    poses = []
    for index, (pose, label, duration) in enumerate(zip(frames, LABELS, TIMING)):
        x = index * CELL_WIDTH
        atlas.paste(pose, (x, 0))
        poses.append({'name': label, 'x': x, 'y': 0, 'width': CELL_WIDTH,
                      'height': CELL_HEIGHT, 'durationMs': duration})
    atlas.save(output / 'yama-th-rice-v1.webp', lossless=True, method=6)
    metadata = {'image': 'yama-th-rice-v1.webp', 'direction': 'front-three-quarter',
                'foot': [FOOT_X, FOOT_Y], 'height': BODY_HEIGHT,
                'loop': False, 'durationMs': sum(TIMING), 'frames': poses}
    (output / 'yama-th-rice-v1.json').write_text(json.dumps(metadata, indent=2) + '\n')

    preview_frames = []
    for pose in frames:
        panel = Image.new('RGBA', (264, 336), '#211828')
        ImageDraw.Draw(panel).line((30, 306, 234, 306), fill='#79586b')
        panel.alpha_composite(pose, (22, 8))
        preview_frames.append(panel.convert('RGB'))
    swatches = Image.new('RGB', (264, 336 * len(preview_frames)))
    for index, preview in enumerate(preview_frames):
        swatches.paste(preview, (0, 336 * index))
    palette = swatches.quantize(colors=256)
    gif = [frame.quantize(palette=palette, dither=Image.Dither.NONE) for frame in preview_frames]
    # The pause at the end is for the review GIF. The game clip remains one-shot.
    review_timing = [*TIMING[:-1], TIMING[-1] + 550]
    gif[0].save(output / 'yama-rice-preview.gif', save_all=True, append_images=gif[1:],
                loop=0, disposal=2, duration=review_timing, optimize=False)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='Transparent 2×2 pose sheet')
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    export(args.source, args.output)
