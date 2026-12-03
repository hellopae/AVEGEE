#!/usr/bin/env python3
"""Build Nira's neck rigs, Canvas exports, and art comparisons."""
import argparse
from dataclasses import dataclass, replace
from importlib import import_module
import json
from math import cos, radians, sin

from PIL import Image, ImageChops, ImageDraw, ImageOps, ImageStat

from yama_pose_atlas import pack_pose_atlas

source = import_module('rig-nira-th')
canvas = import_module('export-yama-pose-canvas')
ROOT, REVIEW = source.ROOT, source.REVIEW
SCENE_STEM = 'nira-th-poses'
WAKE_SHEET = 'img/nira-rig-v1/th/wake-frames.webp'

# Walk x coordinates are relative to the left edge of each restored source cell's art.
# Follow the chin and ear and leave the stamp, collar, and back with the body.
WALK_SEAM = ((0, 266), (76, 266), (86, 290), (99, 303), (122, 313),
             (149, 317), (175, 315), (196, 308), (216, 295), (241, 278),
             (268, 263), (286, 250), (330, 247))
WALK_PIVOT = (162, 308)
WALK_REFERENCE = 2  # Third pose is closest to the other heads at map size.
WALK_KEYS = ((0, -.25, -.12), (2, .25, -.12), (0, 0, 0), (1, -.25, .15))
WALK_CHEST_Y = 323
WALK_V3_SHEET = 'img/crew-nira-walk-v3.webp'
WALK_V3_COLS = 4
WALK_V3_HEAD_X = 32
WALK_V3_BOB = (4, 10, 5, 0, 4, 10, 5, 0)

# The idle turn moves horizontally by several pixels across its four frames.
IDLE_SEAM = ((0, 259), (86, 259), (90, 269), (100, 279), (121, 286),
             (142, 289), (155, 283), (174, 267), (191, 254), (223, 241), (256, 240))
IDLE_SHIFT = (0, -4, -9, -11)
IDLE_CHEST_Y = 294
GAME_HEIGHT = 62.32
BG = (42, 47, 55, 255)


@dataclass(frozen=True)
class RegionalArt:
    sheet: str
    walk_seam: tuple
    walk_pivot: tuple
    idle_seam: tuple
    idle_pivot: tuple
    idle_bob: tuple


# Seam coordinates are in native, unreflected cells. The idle artwork is already
# a turn and blink, so each idle pose keeps its own head at the traced neck.
REGIONAL_ART = {
    'asia': RegionalArt(
        'img/Asia/crew-nira-asia-walk-v3.webp',
        ((0, 286), (88, 286), (100, 305), (116, 322), (145, 337), (169, 339),
         (197, 335), (224, 325), (250, 310), (271, 290), (284, 290),
         (298, 283), (311, 270), (322, 255),
         (365, 258)),
        (169, 331),
        ((0, 246), (72, 246), (82, 247), (91, 256), (112, 265), (138, 267),
         (160, 259), (176, 246), (194, 242), (210, 227), (256, 227)),
        (138, 261), (0, 1, 2, 0),
    ),
    'west': RegionalArt(
        'img/West/crew-nira-west-walk-v3.webp',
        ((0, 245), (108, 245), (118, 272), (136, 290), (159, 303), (183, 311),
         (209, 307), (234, 298), (258, 283), (282, 266), (306, 257), (329, 239),
         (467, 239)),
        (190, 301),
        ((0, 248), (58, 248), (71, 249), (80, 266), (98, 279), (122, 280),
         (146, 273), (162, 262), (178, 253), (195, 238), (256, 238)),
        (119, 274), (0, 3, 3, 1),
    ),
    'cyberhell': RegionalArt(
        'img/CyberHell/crew-nira-cyberhell-walk-v3.webp',
        ((0, 263), (53, 265), (71, 277), (96, 283), (118, 292), (146, 307),
         (170, 316), (195, 320), (215, 317), (235, 309), (253, 295),
         (272, 271), (381, 269)),
        (180, 313),
        ((0, 255), (78, 255), (89, 267), (103, 275), (120, 279), (141, 278),
         (164, 269), (179, 259), (185, 253), (196, 248), (207, 234), (256, 234)),
        (137, 270), (0, 1, 2, 1),
    ),
}


def clean_pixels(image):
    """Zero RGB at alpha zero, preserving straight RGBA everywhere else."""
    visible = image.getchannel('A').point(lambda value: 255 if value else 0)
    return Image.composite(image, Image.new('RGBA', image.size), visible)


def head_mask(size, seam, x, y=0):
    boundary = [(sx + x, sy + y) for sx, sy in seam]
    # Extend the boundary to both canvas edges, including the mirrored preview's margins.
    points = [(0, 0), (size[0], 0), (size[0], boundary[-1][1]), *reversed(boundary),
              (0, boundary[0][1])]
    mask = Image.new('L', size)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    return mask


def cut_pose(pose, mask):
    return Image.composite(pose, Image.new('RGBA', pose.size), mask)


def shared_head(pose, offset):
    # The collar receives the original pixels behind an eight-pixel alpha taper.
    # The gap between the body cut and taper covers the subpixel neck motion.
    mask = Image.new('L', pose.size)
    for dy in range(4, -5, -1):
        mask.paste(255 if dy == -4 else round(255 * (5 - dy) / 9),
                   mask=head_mask(pose.size, WALK_SEAM, offset, dy))
    head = pose.copy()
    head.putalpha(ImageChops.multiply(head.getchannel('A'), mask))
    return clean_pixels(head)


def part_bank():
    poses, skins = {}, {'body': {}, 'head': {}}

    def store(slot, name, image, anchor, scale):
        left, top, right, bottom = image.getbbox()
        poses[name] = (image, (left - 1, top - 1, right + 1, bottom + 1), anchor, scale)
        skins[slot][name] = name

    return poses, skins, store


def v3_walk_clip(old, path):
    sheet = source.image_at(path)
    width, height = old.poses[0].size
    count = len(WALK_V3_BOB)
    assert sheet.size == (WALK_V3_COLS * width, count // WALK_V3_COLS * height), sheet.size
    poses = tuple(source.grid_frame(sheet, i, WALK_V3_COLS, width, height)
                  for i in range(count))
    stride, remainder = divmod(old.stride * len(old.poses), count)
    duration, subframe_ms = divmod(sum(old.durations), count)
    assert not (remainder or subframe_ms)
    return replace(old, poses=poses, durations=(duration,) * count,
                   anchor=(width / 2, height), scale=1 / height, stride=stride)


def locomotion(clips, skins, store, walk_v3=False, art=None):
    sequences = {}
    walk = clips['walk-left']
    walk_seam = art.walk_seam if art else WALK_SEAM
    wx, wy = art.walk_pivot if art else WALK_PIVOT
    if walk_v3:
        # All eight poses share the same original upper artwork, with integer bob offsets.
        ref_index = WALK_V3_BOB.index(0)
        ref_pose = walk.poses[ref_index]
        ref_offset = 0 if art else WALK_V3_HEAD_X
        head = cut_pose(ref_pose, head_mask(ref_pose.size, walk_seam, ref_offset))
    else:
        ref_pose = walk.poses[WALK_REFERENCE]
        ref_offset = ref_pose.getbbox()[0]
        head = shared_head(ref_pose, ref_offset)
    store('head', 'head-walk-left', head, (ref_offset + wx, wy), walk.scale)
    # Source and game use a reflection for the right direction. It has its own
    # named head attachment but points at the same atlas region.
    skins['head']['head-walk-right'] = 'head-walk-left'
    for name in ('idle', 'walk-left', 'walk-right'):
        clip = clips[name]
        frames = []
        for i, pose in enumerate(clip.poses):
            if name == 'idle':
                if art:
                    px, py = art.idle_pivot
                    dy = art.idle_bob[i]
                    pivot = (px, py + dy)
                    mask = head_mask(pose.size, art.idle_seam, 0, dy)
                else:
                    shift = IDLE_SHIFT[i]
                    pivot = (145 + shift, 285)
                    mask = head_mask(pose.size, IDLE_SEAM, shift)
                body_name, head_name = f'idle-{i+1}', f'head-idle-{i+1}'
                store('head', head_name, cut_pose(pose, mask), pivot, clip.scale)
                store('body', body_name, cut_pose(pose, ImageChops.invert(mask)),
                      clip.anchor, clip.scale)
                angle = 0
            else:
                if walk_v3:
                    offset = ref_offset
                    dx, dy, angle = 0, WALK_V3_BOB[i], 0
                    seam_y = dy
                else:
                    offset = pose.getbbox()[0]
                    dx, dy, angle = WALK_KEYS[i]
                    seam_y = -7
                pivot = (offset + wx + dx, wy + dy)
                body_name, head_name = f'walk-{i+1}', f'head-{name}'
                if name == 'walk-left':
                    mask = head_mask(pose.size, walk_seam, offset + dx, seam_y)
                    store('body', body_name, cut_pose(pose, ImageChops.invert(mask)),
                          clip.anchor, clip.scale)
            x = (pivot[0] - clip.anchor[0]) * clip.scale
            y = (clip.anchor[1] - pivot[1]) * clip.scale
            frames.append((body_name, head_name, x, y, angle))
        sequences[name] = frames

    return sequences


def scene_poses(idle, store):
    sit = source.image_at('img/tea-rest/crew-nira-th-sit-v1.webp')
    alpha = sit.getchannel('A').point(lambda value: 255 if value >= 128 else 0)
    left, top, right, bottom = alpha.getbbox()
    store('body', 'pavilion-sit', sit, ((left + right) / 2, bottom),
          .66 / (bottom - top))
    wake = source.image_at(WAKE_SHEET)
    width, height = idle.poses[0].size
    assert wake.size == (2 * width, height), wake.size
    for i, name in enumerate(('wake-brace', 'wake-rise')):
        pose = source.grid_frame(wake, i, 2, width, height)
        assert pose.getbbox()[3] == idle.anchor[1], name
        store('body', name, pose, idle.anchor, idle.scale)

    jump = source.image_at('img/boat/ferry-nira-jump-th-v1.webp')
    store('body', 'ferry-jump', jump, (jump.width / 2, jump.height), .9 / jump.height)
    manifest = json.loads((ROOT / 'img/combat-animation-v1/manifest.json').read_text())
    ko = manifest['sprites']['crew:th:nira:ko']
    pose = source.image_at(ko['src'])
    store('body', 'ko', pose, tuple(ko['anchor']), 1 / ko['bodyHeight'])
    store('body', 'stand', idle.poses[0], idle.anchor, idle.scale)
    names = {'sit': ('pavilion-sit',), 'wake': ('pavilion-sit', 'wake-brace', 'wake-rise', 'stand'),
             'ferry-jump': ('ferry-jump',), 'ko': ('ko',)}
    return {clip: [(pose, None, 0, 0, 0) for pose in frames] for clip, frames in names.items()}


def make_animation(frames, durations, flip, loop=True):
    body_keys, move, turn = [], [], []
    has_head = frames[0][1] is not None
    elapsed = 0
    for (body, head, x, y, angle), duration in zip(frames, durations, strict=True):
        time = elapsed / 1000
        body_keys.append({'time': time, 'name': body})
        if has_head:
            move.append({'time': time, 'x': round(x, 9), 'y': round(y, 9), 'curve': 'stepped'})
            turn.append({'time': time, 'value': angle, 'curve': 'stepped'})
        elapsed += duration

    def finish(keys):
        return [*keys, {**keys[0 if loop else -1], 'time': elapsed / 1000}]

    animation = {
        'slots': {'body': {'attachment': finish(body_keys)}},
        'bones': {'root': {'scale': [{'x': flip, 'y': 1}]}},
    }
    if has_head:
        head_keys = [{'time': key['time'], 'name': frame[1]}
                     for key, frame in zip(body_keys, frames, strict=True)]
        animation['slots']['head'] = {'attachment': finish(head_keys)}
        animation['bones']['head'] = {'translate': finish(move), 'rotate': finish(turn)}
    return animation


def write_rig(dest, stem, timelines, timings, poses, skins, flips=None):
    flips = flips or {}
    poses = dict(sorted(poses.items(), key=lambda item: -(item[1][1][3] - item[1][1][1])))
    atlas, attachments = pack_pose_atlas(poses, dest, f'{stem}.webp')
    has_head = bool(skins['head'])
    first_body, first_head, setup_x, setup_y, _ = next(iter(timelines.values()))[0]
    data = {
        'skeleton': {'spine': '4.2.22', 'width': 1, 'height': 1},
        'bones': [{'name': 'root'}],
        'slots': [{'name': 'body', 'bone': 'root', 'attachment': first_body}],
        'skins': [{'name': 'default', 'attachments': {
            slot: {name: {**attachments[region], 'path': region}
                   for name, region in names.items()} for slot, names in skins.items() if names
        }}],
        'animations': {
            name: make_animation(frames, timings[name], flips.get(name, 1), loop=name != 'wake')
            for name, frames in timelines.items()
        },
    }
    if has_head:
        # Keep setup pose intact and store Spine timeline values relative to it.
        setup_x, setup_y = round(setup_x, 9), round(setup_y, 9)
        data['bones'].append({'name': 'head', 'parent': 'root', 'x': setup_x, 'y': setup_y})
        data['slots'].append({'name': 'head', 'bone': 'head', 'attachment': first_head})
        for animation in data['animations'].values():
            for move in animation['bones']['head']['translate']:
                move['x'] = round(move['x'] - setup_x, 9)
                move['y'] = round(move['y'] - setup_y, 9)
    (dest / f'{stem}.spine.json').write_text(json.dumps(data, separators=(',', ':')) + '\n')
    (dest / f'{stem}.atlas').write_text(atlas)


def export_canvas(dest, stem):
    """Export the same (src, clips of drawPart arrays) format as Yama's book."""
    data, regions = canvas.read_rig(dest, stem)
    skin = data['skins'][0]['attachments']
    clips = {}
    for name, animation in data['animations'].items():
        body = animation['slots']['body']['attachment'][:-1]
        frames = [[canvas.attachment(skin, regions, 'body', key['name'])] for key in body]
        if 'head' not in skin:
            clips[name] = frames
            continue
        setup = data['bones'][1]
        head = animation['slots']['head']['attachment'][:-1]
        tracks = animation['bones']['head']
        for parts, b, h, move, turn in zip(frames, body, head, tracks['translate'][:-1],
                                          tracks['rotate'][:-1], strict=True):
            assert b['time'] == h['time'] == move['time'] == turn['time']
            delta = [setup['x'] + move['x'], -(setup['y'] + move['y']), -turn['value']]
            parts.append(canvas.attachment(skin, regions, 'head', h['name']) + delta)
        clips[name] = frames

    for name, frames in clips.items():
        clips[name] = [[[round(value, 9) for value in part] for part in frame] for frame in frames]
    path = dest / f'{stem}.json'
    book = {'src': (dest / f'{stem}.webp').relative_to(ROOT).as_posix(), 'clips': clips}
    path.write_text(json.dumps(book, separators=(',', ':')) + '\n')
    return json.loads(path.read_text())['clips']


def render(page, parts, anchor, units, size):
    image = Image.new('RGBA', size)
    for part in parts:
        sx, sy, sw, sh, left, top, width, height, *neck = part
        dx, dy, angle = neck or (0, 0, 0)
        crop = page.crop((sx, sy, sx + sw, sy + sh))
        scale_x, scale_y = sw / (width * units), sh / (height * units)
        if not angle and all(abs(n - round(n)) < .001 for n in
                             ((left + dx) * units + anchor[0], (top + dy) * units + anchor[1],
                              width * units, height * units)):
            crop = crop.resize((round(width * units), round(height * units)), Image.Resampling.LANCZOS)
            image.alpha_composite(crop, (round((left + dx) * units + anchor[0]),
                                         round((top + dy) * units + anchor[1])))
            continue
        c, s = cos(radians(angle)), sin(radians(angle))
        x, y = -anchor[0] - dx * units, -anchor[1] - dy * units
        inverse = (c * scale_x, s * scale_x, (c*x + s*y - left*units) * scale_x,
                   -s * scale_y, c * scale_y, (-s*x + c*y - top*units) * scale_y)
        image.alpha_composite(crop.transform(size, Image.Transform.AFFINE, inverse,
                                             resample=Image.Resampling.BICUBIC))
    return image


def matte(image):
    background = Image.new('RGBA', image.size, BG)
    background.alpha_composite(image)
    return background.convert('RGB')


def fit(image, anchor, scale, target_height, size, floor):
    zoom = scale * target_height
    resized = image.resize(tuple(round(n * zoom) for n in image.size), Image.Resampling.LANCZOS)
    fit_image = Image.new('RGBA', size)
    fit_image.alpha_composite(resized, (size[0] // 2 - round(anchor[0] * zoom),
                                       floor - round(anchor[1] * zoom)))
    return fit_image


def save_gif(path, frames, durations):
    frames[0].save(path, save_all=True, append_images=frames[1:], duration=durations, loop=0,
                   disposal=2)


def review_locomotion(page, clips, reference):
    walks, heads = [], []
    for name in ('idle', 'walk-left', 'walk-right'):
        source_clip = reference[name]
        chest = IDLE_CHEST_Y if name == 'idle' else WALK_CHEST_Y
        for i, (original, parts) in enumerate(zip(source_clip.poses, clips[name], strict=True)):
            anchor = source_clip.anchor
            rebuilt = render(page, parts, anchor, 1/source_clip.scale, original.size)
            if source_clip.flip < 0:
                anchor = (original.width - anchor[0], anchor[1])
                original, rebuilt = map(ImageOps.mirror, (original, rebuilt))

            visible_a, visible_b = map(clean_pixels, (original, rebuilt))
            diff = ImageChops.difference(visible_a, visible_b)
            if name == 'idle':
                assert diff.getbbox(alpha_only=False) is None, (name, i + 1)
                continue
            lower = diff.crop((0, chest, diff.width, diff.height))
            assert lower.getbbox(alpha_only=False) is None, (name, i + 1, 'chest down')
            union = ImageChops.lighter(original.getchannel('A'), rebuilt.getchannel('A'))
            upper = (0, 0, diff.width, chest)
            mask = union.crop(upper).point(lambda n: 255 if n else 0)
            rgbdiff = ImageChops.difference(matte(original), matte(rebuilt)).crop(upper)
            error = sum(ImageStat.Stat(rgbdiff, mask).mean) / 3
            union_box = ImageChops.lighter(
                ImageChops.lighter(diff.getchannel('R'), diff.getchannel('G')),
                ImageChops.lighter(diff.getchannel('B'), diff.getchannel('A')))
            count = sum(union_box.histogram()[1:])

            game_a, game_b = [matte(fit(im, anchor, source_clip.scale, GAME_HEIGHT, (100, 87), 75))
                              for im in (original, rebuilt)]
            game_diff = ImageChops.difference(game_a, game_b)
            changed = sum(max(pixel) > 12 for pixel in game_diff.get_flattened_data())
            print(f'{name} {i+1}: chest=0, upper={count}/{mask.histogram()[255]}, '
                  f'upper RGB MAE={error:.2f}/255, at {GAME_HEIGHT}px >12={changed} pixels')

            preview = Image.new('RGB', (352, 277), BG[:3])
            for j, (im, game) in enumerate(zip((original, rebuilt), (game_a, game_b), strict=True)):
                preview.paste(matte(fit(im, anchor, source_clip.scale, 158, (176, 190), 172)),
                              (j * 176, 0))
                preview.paste(game, (j * 176 + 38, 190))
            draw = ImageDraw.Draw(preview)
            draw.line((0, 172, 351, 172), fill=(89, 98, 109))
            draw.line((0, 265, 351, 265), fill=(89, 98, 109))
            draw.line((175, 0, 175, 276), fill=(70, 77, 87))
            walks.append(preview)

            box = union.crop(upper).getbbox()
            head_size = (154, 154)
            pair = Image.new('RGB', (2 * head_size[0], head_size[1]), BG[:3])
            for j, im in enumerate((original, rebuilt)):
                detail = matte(im.crop(box))
                detail.thumbnail(head_size, Image.Resampling.LANCZOS)
                pair.paste(detail, (j * head_size[0] + (head_size[0] - detail.width) // 2, 0))
            heads.append(pair)

    save_gif(REVIEW / 'hybrid-walk.gif', walks, [150] * len(walks))
    zoom = Image.new('RGB', (4 * heads[0].width, 2 * heads[0].height), BG[:3])
    for i, pair in enumerate(heads):
        zoom.paste(pair, (i % 4 * pair.width, i // 4 * pair.height))
    zoom.save(REVIEW / 'head-zoom.jpg', quality=96, subsampling=0)


def review_wake(page, frames, idle, durations):
    native = [render(page, pose, idle.anchor, 1/idle.scale, idle.poses[0].size) for pose in frames]
    for i, pose in enumerate(native, 1):
        box = pose.getchannel('A').point(lambda value: 255 if value >= 128 else 0).getbbox()
        assert box[3] == idle.anchor[1], ('wake floor', i, box)
    final_diff = ImageChops.difference(clean_pixels(native[-1]), clean_pixels(idle.poses[0]))
    assert final_diff.getbbox(alpha_only=False) is None, 'wake does not settle on idle frame one'
    print('wake: 4 frames share the floor; endpoint matches idle exactly')
    preview = [matte(render(page, pose, (120, 202), 178, (240, 220))) for pose in frames]
    # Hold the start and end in the review loop so both contacts can be inspected.
    save_gif(REVIEW / 'new-poses.gif', preview, [750, *durations[1:3], 950])


def review_v3(page, clips, reference, old_walk, region):
    rendered = {}
    for name in ('idle', 'walk-left', 'walk-right'):
        clip = reference[name]
        rendered[name] = []
        for i, (original, parts) in enumerate(zip(clip.poses, clips[name], strict=True), 1):
            rebuilt = render(page, parts, clip.anchor, 1 / clip.scale, original.size)
            diff = ImageChops.difference(clean_pixels(original), clean_pixels(rebuilt))
            assert diff.getbbox(alpha_only=False) is None, (name, i, 'RGBA')
            feet = original.getchannel('A').point(lambda value: 255 if value >= 128 else 0)
            assert feet.getbbox()[3] == clip.anchor[1], (name, i, 'floor')
            rendered[name].append(rebuilt)
        print(f'{name}: {len(clip.poses)} poses match source RGBA and floor')

    native = 'walk-left' if old_walk.flip > 0 else 'walk-right'
    walk = reference[native]
    suffix = '' if region == 'th' else f'-{region}'
    panel = (176, 224)
    floor = 198
    preview_height = 180
    count = len(walk.poses)
    frames = []
    for i in range(count):
        preview = Image.new('RGB', (panel[0] * 3, panel[1]), BG[:3])
        old_index = i * walk.stride // old_walk.stride
        for j, (pose, clip) in enumerate(((old_walk.poses[old_index], old_walk),
                                        (walk.poses[i], walk), (rendered[native][i], walk))):
            cell = Image.new('RGBA', panel, BG)
            draw = ImageDraw.Draw(cell)
            draw.line((0, floor, panel[0] - 1, floor), fill=(135, 146, 160), width=2)
            # Move the pavement opposite the sprite's native direction.
            for x in range((i * 12 * old_walk.flip) % 48 - 48, panel[0], 48):
                draw.line((x, floor + 5, x + 20, floor + 5), fill=(88, 99, 113), width=2)
            cell.alpha_composite(fit(pose, clip.anchor, clip.scale, preview_height, panel, floor))
            preview.paste(cell.convert('RGB'), (j * panel[0], 0))
        frames.append(preview)
    # GIF timing has centisecond precision. Alternate around 75 ms for a 600 ms cycle.
    save_gif(REVIEW / f'walk-v3-compare{suffix}.gif', frames, [80, 70] * (count // 2))

    panel = (132, 212)
    strip = Image.new('RGB', (panel[0] * count, panel[1]), BG[:3])
    for i, pose in enumerate(walk.poses):
        strip.paste(matte(fit(pose, walk.anchor, walk.scale, preview_height, panel, floor)),
                    (i * panel[0], 0))
    ImageDraw.Draw(strip).line((0, floor, strip.width - 1, floor), fill=(135, 146, 160))
    strip.save(REVIEW / f'walk-v3-frames{suffix}.jpg', quality=96, subsampling=0)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--region', choices=('th', *REGIONAL_ART), default='th')
    parser.add_argument('--walk-sheet', choices=('v2', 'v3'),
                        help='defaults to v2 for th and v3 for the other regions')
    args = parser.parse_args()
    art = REGIONAL_ART.get(args.region)
    walk_v3 = (args.walk_sheet or ('v3' if art else 'v2')) == 'v3'
    if art and not walk_v3:
        parser.error('--walk-sheet v2 is only available for th')
    dest = ROOT / 'img/nira-rig-v1' / args.region
    stem = f'nira-{args.region}-hybrid'
    dest.mkdir(parents=True, exist_ok=True)
    REVIEW.mkdir(parents=True, exist_ok=True)
    clips = source.motion_clips(args.region) if art else source.source_clips()
    old_walk = clips['walk-left']
    if walk_v3:
        clips['walk-left'] = v3_walk_clip(old_walk, art.sheet if art else WALK_V3_SHEET)
        clips['walk-right'] = replace(clips['walk-left'], flip=-clips['walk-left'].flip)
    poses, skins, store = part_bank()
    moves = locomotion(clips, skins, store, walk_v3, art)
    timings = {name: clips[name].durations for name in moves}
    flips = {name: clips[name].flip for name in moves}
    write_rig(dest, stem, moves, timings, poses, skins, flips)
    frames = export_canvas(dest, stem)
    page = source.image_at(dest / f'{stem}.webp')
    if walk_v3:
        review_v3(page, frames, clips, old_walk, args.region)
        return
    review_locomotion(page, frames, clips)

    poses, skins, store = part_bank()
    scenes = scene_poses(clips['idle'], store)
    timings = {'sit': (1000,), 'wake': (130, 230, 240, 200), 'ferry-jump': (560,), 'ko': (1000,)}
    write_rig(dest, SCENE_STEM, scenes, timings, poses, skins)
    frames = export_canvas(dest, SCENE_STEM)
    page = source.image_at(dest / f'{SCENE_STEM}.webp')
    review_wake(page, frames['wake'], clips['idle'], timings['wake'])


if __name__ == '__main__':
    main()
