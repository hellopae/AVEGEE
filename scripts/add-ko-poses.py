#!/usr/bin/env python3
"""Register lying-down battle pictures in img/combat-animation-v1/manifest.json.

Drop one picture per figure in  img/ko-pose-v1/<zone>/<key>.webp   (zone = th asia west cyberhell · key = yama taan kan dam boon plerng guard nira)
and run  python3 scripts/add-ko-poses.py   - it writes the `:ko` record of each picture that exists (and removes the `:ko` record of one that is gone).
It only ever touches records whose picture is in img/ko-pose-v1/; a `:ko` record of another source (scripts/add-foe-combat.py) is left alone and wins its key.
The game (battle-ko.js + combat-sprites.js) draws a record `<key>:ko`.
Without a record, teammates tilt and defeated foes fade and sink.

  record key      yama -> yama:<zone>:ko · nira -> crew:<zone>:nira:ko · the rest -> crew:<zone>:<key>:ko
  frame           the whole picture, 1 x 1 cells, held (one frame)
  anchor          [centre x of the visible pixels, bottom of the visible pixels]  = the point that stands on the floor where the standing figure's feet were
  bodyHeight      the STANDING record's bodyHeight / KO_SCALE (the file is drawn at the standing picture's scale, then shown KO_SCALE x bigger - see KO_SCALE)
  --check         only report, write nothing   --root DIR  repo root (tests)
Enemies use img/ko-pose-v1/foes/<standing-art-stem>.webp and are registered as foe:<standing-art-stem>:ko.
Then bump the manifest query in combat-sprites.js so browsers pick up the new records."""
import json, sys
from pathlib import Path
from PIL import Image

ZONES = ('th', 'asia', 'west', 'cyberhell')
KEYS = ('yama', 'taan', 'kan', 'dam', 'boon', 'plerng', 'guard', 'nira')
DIR = 'img/ko-pose-v1'
# FB3-BT7 (owner 26 Nov: the lying Plerng looks too small): every lying picture is drawn this much bigger than its standing figure, so that a lying body
# fills about the same screen area as the same figure standing (median of the 28 figures = 1.20; length lying = 1.15 x standing height).  Pictures are untouched.
KO_SCALE = 1.2
# BT2: these drawings fell outside the standing silhouette's equivalent linear scale
# by more than 15%. Calibrated at the original image resolution (report.md, BT2).
TEAM_BODY_HEIGHT = {
    ('th', 'yama'): 348,
    ('west', 'yama'): 326,
    ('west', 'boon'): 314,
    ('west', 'guard'): 451,
    ('west', 'nira'): 280,
    ('cyberhell', 'guard'): 452,
}
FOE_LENGTH_FACTOR = 1.08  # visible lying width / visible standing height
MANIFEST = 'img/combat-animation-v1/manifest.json'


def managed(record):
    """True when the record's picture lives in the folder this script owns (img/ko-pose-v1/)."""
    return str(record.get('src', '')).startswith(DIR + '/')


def record_key(zone, key):
    return f'yama:{zone}:ko' if key == 'yama' else f'crew:{zone}:{key}:ko'


def standing_key(zone, key):
    return f'yama:{zone}' if key == 'yama' else f'nira:{zone}' if key == 'nira' else f'crew:{zone}:{key}'


def entry_for(root, zone, key, sprites):
    f = Path(root) / DIR / zone / f'{key}.webp'
    if not f.exists():
        return None
    ref = sprites.get(standing_key(zone, key))
    if not ref:
        raise SystemExit(f'no standing record {standing_key(zone, key)} in the manifest - cannot scale {f}')
    body_height = TEAM_BODY_HEIGHT.get((zone, key), int(ref['bodyHeight'] / KO_SCALE + .5))
    return pose_entry(root, f, body_height)


def pose_entry(root, f, body_height=None):
    im = Image.open(f).convert('RGBA')
    bbox = im.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
    if not bbox:
        raise SystemExit(f'{f} has no visible pixel')
    w, h = im.size
    return {'src': f.relative_to(root).as_posix(), 'frameWidth': w, 'frameHeight': h, 'cols': 1, 'rows': 1,
            'anchor': [round((bbox[0] + bbox[2]) / 2), bbox[3]],
            'bodyHeight': body_height if body_height is not None else round((bbox[2] - bbox[0]) / FOE_LENGTH_FACTOR),
            'modes': {'ko': {'frames': [0], 'durations': [1000]}}}


def build(root):
    root = Path(root)
    path = root / MANIFEST
    m = json.loads(path.read_text())
    sprites = m['sprites']
    # FA2: only the `:ko` records THIS script made (their picture is in img/ko-pose-v1/) are cleared and rebuilt. A `:ko` record from anywhere else (e.g. a many-frame fall
    # registered by scripts/add-foe-combat.py from img/foe-combat-v1/ or img/boss-combat-v1/) is never deleted, and is never overwritten by a single lying picture of the same key.
    for k in [k for k in sprites if k.endswith(':ko') and managed(sprites[k])]:
        del sprites[k]
    added, kept = [], []

    def put(key, entry):
        if key in sprites:
            kept.append(key)      # a record of another source holds this key: it wins
        else:
            sprites[key] = entry; added.append(key)
    for zone in ZONES:
        for key in KEYS:
            e = entry_for(root, zone, key, sprites)
            if e:
                put(record_key(zone, key), e)
    for f in sorted((root / DIR / 'foes').glob('*.webp')):
        put(f'foe:{f.stem}:ko', pose_entry(root, f))
    if kept:
        print(f'{len(kept)} key(s) already hold a record from another source, left alone:', ', '.join(kept))
    return m, added, path


if __name__ == '__main__':
    args = sys.argv[1:]
    root = args[args.index('--root') + 1] if '--root' in args else Path(__file__).resolve().parent.parent
    m, added, path = build(root)
    print(f'{len(added)} KO pictures found:', ', '.join(added) or '(none)')
    if '--check' not in args:
        path.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n'); print('wrote', path)
