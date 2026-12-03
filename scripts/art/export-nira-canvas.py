#!/usr/bin/env python3
"""Export and verify Canvas drawImage data from Nira's Spine attachment rig."""
from importlib import import_module
import json
from math import isclose
import re
import shutil

from PIL import Image, ImageChops, ImageDraw, ImageOps

rig = import_module('rig-nira-th')
DEST = rig.ROOT / 'img/nira-rig-v1/th'


def canvas_clips(source_clips):
    data = json.loads((rig.REVIEW / f'{rig.STEM}.spine.json').read_text())
    atlas = (rig.REVIEW / f'{rig.STEM}.atlas').read_text()
    regions = {name: tuple(map(int, box.split(', ')))
               for name, box in re.findall(r'^([\w-]+)\nbounds: ([\d, ]+)$', atlas, re.M)}
    skin = data['skins'][0]['attachments']['pose']
    clips = {}
    for name, anim in data['animations'].items():
        keys = anim['slots']['pose']['attachment']
        assert keys[0]['name'] == keys[-1]['name'] and keys[0]['time'] == 0, name
        frames = []
        for key in keys[:-1]:
            pose = skin[key['name']]
            sx, sy, sw, sh = regions[pose.get('path', key['name'])]
            dw, dh = sw * pose['scaleX'], sh * pose['scaleY']
            rect = [pose['x'] - dw / 2, -pose['y'] - dh / 2, dw, dh]
            frames.append([[sx, sy, sw, sh, *(round(n, 9) for n in rect)]])
        clip = {
            'scaleX': anim['bones']['root']['scale'][0]['x'],
            'durationsMs': [round((b['time'] - a['time']) * 1000) for a, b in zip(keys, keys[1:])],
            'frames': frames,
        }
        if source_clips[name].stride is not None:
            clip['stride'] = source_clips[name].stride
        clips[name] = clip
    assert source_clips.keys() == clips.keys()
    return clips


def native_frame(page, frame, clip, size):
    result = Image.new('RGBA', size)
    ax, ay = clip.anchor
    tolerance = 0.001  # Source pixels, allowing the Spine file's nine decimal places.
    for sx, sy, sw, sh, x, y, w, h in frame:
        left, top = x / clip.scale + ax, y / clip.scale + ay
        assert isclose(left, round(left), abs_tol=tolerance) and isclose(top, round(top), abs_tol=tolerance)
        assert isclose(w / clip.scale, sw, abs_tol=tolerance) and isclose(h / clip.scale, sh, abs_tol=tolerance)
        assert 0 <= sx < sx + sw <= page.width and 0 <= sy < sy + sh <= page.height
        result.alpha_composite(page.crop((sx, sy, sx + sw, sy + sh)), (round(left), round(top)))
    return result


def compare(page, clips, source_clips):
    template = Image.new('RGBA', (416, 220), (36, 42, 50, 255))
    draw = ImageDraw.Draw(template)
    floor, preview_height = 193, 160
    draw.line((207, 0, 207, 219), fill=(64, 73, 82))
    for x in (103, 312):
        draw.line((x - 91, floor, x + 91, floor), fill=(92, 103, 111))

    previews, times = [], []
    for name, clip in clips.items():
        source = source_clips[name]
        assert tuple(clip['durationsMs']) == source.durations and clip['scaleX'] == source.flip, name
        scale = source.scale * preview_height
        for index, (reference, rects) in enumerate(zip(source.poses, clip['frames'], strict=True)):
            rebuilt = native_frame(page, rects, source, reference.size)
            ax, ay = source.anchor
            if clip['scaleX'] == -1:
                reference, rebuilt = ImageOps.mirror(reference), ImageOps.mirror(rebuilt)
                ax = reference.width - ax
            diff = ImageChops.difference(reference.convert('RGBa'), rebuilt.convert('RGBa'))
            assert not diff.getbbox(alpha_only=False), (name, index + 1, diff.getextrema())

            preview = template.copy()
            size = round(reference.width * scale), round(reference.height * scale)
            for x, image in zip((103, 312), (reference, rebuilt)):
                preview.alpha_composite(image.resize(size, Image.Resampling.LANCZOS),
                                        (x - round(ax * scale), floor - round(ay * scale)))
            previews.append(preview.convert('RGB'))
            times.append(clip['durationsMs'][index])
    previews[0].save(rig.REVIEW / 'compare.gif', save_all=True, append_images=previews[1:],
                     duration=times, loop=0, disposal=2)
    return len(previews)


def main():
    source_clips = rig.source_clips()
    clips = canvas_clips(source_clips)
    atlas = rig.REVIEW / f'{rig.STEM}.webp'
    with Image.open(atlas) as page:
        count = compare(page.convert('RGBA'), clips, source_clips)

    DEST.mkdir(parents=True, exist_ok=True)
    page = DEST / atlas.name
    shutil.copyfile(atlas, page)
    data = {'version': 1, 'src': page.relative_to(rig.ROOT).as_posix(), 'clips': clips}
    (DEST / f'{rig.STEM}.json').write_text(json.dumps(data, separators=(',', ':')) + '\n')
    print(f'Canvas and comparison GIF: {count} frames, all pixel-exact in premultiplied RGBA')


if __name__ == '__main__':
    main()
