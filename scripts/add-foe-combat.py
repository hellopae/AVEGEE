#!/usr/bin/env python3
"""Register the drawn fight poses of ENEMIES in img/combat-animation-v1/manifest.json (FA2).

Pictures (one sheet per mode, transparent WebP):
  img/foe-combat-v1/<stem>/<mode>.webp                   -> foe:<stem>:<mode>            <stem> = the standing picture's name without folder / -vN  (mob-pret, soul-pol, spirit-worker-th ...)
  img/boss-combat-v1/<zone>/<id>-<mode>.webp             -> boss:<zone>:<id>:<mode>      mode = group | heavy | ko  (the boss's old sheet has idle / attack / hurt already)
  <mode> = attack (may also hold hurt) · heavy · group · ko · idle · or a skill id (wailSwarm ...) for a move drawn just for it

Measurements come from  docs/art-reviews/<any>/records.json  (the artist's file: key -> frameWidth frameHeight cols rows anchor bodyHeight modes{frames,durations[,contact]} [face]).
The picture itself is checked against it (size = cols*frameWidth x rows*frameHeight, frames inside the grid, durations = frames, anchor inside a cell). No picture is ever altered.
  * one record per mode:  a sheet that holds attack AND hurt becomes `<key>:attack` and `<key>:hurt` (same picture) - the game looks a mode up as `<key>:<mode>`
  * contact : the frame where the blow lands (`modes.<mode>.contact`, a frame index). The picture, the camera and the effect all read this one number. Missing -> a default is written
              (attack / heavy: the frame ~55% into the sheet, group: the middle frame) so the sheet is complete.
  * face    : 1 = drawn facing LEFT (toward our team, the new standard) · -1 = drawn facing right, mirror it. Accepts 'left' / 'right'. Missing = 1.
  * only the keys of pictures found are written; every other record of the manifest is left exactly as it was (no key is ever deleted).
Then the manifest query in src/combat-sprites.js and the import-map entries of index.html are bumped (`-fc<hash>`), so browsers pick the new records up.

  python3 scripts/add-foe-combat.py            write
  python3 scripts/add-foe-combat.py --check    report only, write nothing (exit 1 when a picture has no measurements or does not fit)
  --root DIR  repo root (tests)     --records FILE  one records.json instead of docs/art-reviews/*/records.json"""
import hashlib, json, math, re, sys
from pathlib import Path
from PIL import Image

MANIFEST = 'img/combat-animation-v1/manifest.json'
FOE_DIR = 'img/foe-combat-v1'
BOSS_DIR = 'img/boss-combat-v1'
BOSS_MODES = ('group', 'heavy', 'ko')
ZONES = ('th', 'asia', 'west', 'cyberhell')
STEM = re.compile(r'^[a-z0-9][a-z0-9-]*$', re.I)
MODE = re.compile(r'^[A-Za-z][A-Za-z0-9]*$')


def sheets(root):
    """[(sprite key, mode, picture path)] for every sheet on disk."""
    root = Path(root)
    out = []
    for f in sorted((root / FOE_DIR).glob('*/*.webp')):
        if STEM.match(f.parent.name) and MODE.match(f.stem):
            out.append((f'foe:{f.parent.name}:{f.stem}', f.stem, f))
    for f in sorted((root / BOSS_DIR).glob('*/*.webp')):
        m = re.match(r'^(.+)-(' + '|'.join(BOSS_MODES) + r')$', f.stem)
        if f.parent.name in ZONES and m:
            out.append((f'boss:{f.parent.name}:{m.group(1)}:{m.group(2)}', m.group(2), f))
    return out


def load_records(root, only=None):
    files = [Path(only)] if only else sorted((Path(root) / 'docs/art-reviews').glob('*/records.json'))
    merged = {}
    for f in files:
        data = json.loads(f.read_text())
        data = data.get('sprites', data) if isinstance(data, dict) else {}
        for k, v in data.items():
            merged[k] = v
    return merged


def default_contact(mode, n):
    if n < 2:
        return 0
    if mode == 'group':
        return min(n - 1, round(n / 2))
    return min(n - 1, max(1, math.ceil(n * .55)))


def split_key(key):
    """'foe:mob-pret:attack' -> ('foe:mob-pret', 'attack')"""
    base, _, mode = key.rpartition(':')
    return base, mode


def face_of(raw):
    v = raw.get('face', raw.get('drawnFacing'))
    if v in (1, 'left', 'L'):
        return 1
    if v in (-1, 'right', 'R'):
        return -1
    if v is None:
        return 1
    raise ValueError(f'face must be 1 / -1 / left / right, got {v!r}')


def check_sheet(root, key, f, raw):
    """problems of one sheet against its measurements (a list of text)"""
    bad = []
    for k in ('frameWidth', 'frameHeight', 'cols', 'rows', 'anchor', 'bodyHeight', 'modes'):
        if k not in raw:
            bad.append(f'missing {k}')
    if bad:
        return bad
    w, h = Image.open(f).size
    if (w, h) != (raw['cols'] * raw['frameWidth'], raw['rows'] * raw['frameHeight']):
        bad.append(f'picture is {w}x{h}, records say {raw["cols"] * raw["frameWidth"]}x{raw["rows"] * raw["frameHeight"]}')
    if not (0 < raw['anchor'][0] < raw['frameWidth'] and 0 < raw['anchor'][1] < raw['frameHeight']):
        bad.append(f'anchor {raw["anchor"]} is outside a {raw["frameWidth"]}x{raw["frameHeight"]} cell')
    if not raw['bodyHeight'] > 0:
        bad.append('bodyHeight must be > 0')
    if not raw['modes']:
        bad.append('no modes')
    for mode, a in raw['modes'].items():
        if len(a.get('frames', [])) != len(a.get('durations', [])) or not a.get('frames'):
            bad.append(f'{mode}: frames and durations differ or are empty')
        for fr in a.get('frames', []):
            if not 0 <= fr < raw['cols'] * raw['rows']:
                bad.append(f'{mode}: frame {fr} is outside the {raw["cols"]}x{raw["rows"]} grid')
        c = a.get('contact')
        if c is not None and not (isinstance(c, int) and 0 <= c < len(a.get('frames', []))):
            bad.append(f'{mode}: contact {c!r} is not a frame index of this mode')
    return bad


def entries_for(root, key, mode, f, raw):
    """{record key: record} for one sheet - one record per mode the sheet holds"""
    base, _ = split_key(key)
    out = {}
    face = face_of(raw)
    for m, a in raw['modes'].items():
        anim = {'frames': list(a['frames']), 'durations': list(a['durations'])}
        if a.get('loop'):
            anim['loop'] = True
        if m not in ('ko', 'idle', 'hurt'):
            anim['contact'] = a['contact'] if a.get('contact') is not None else default_contact(m, len(a['frames']))
        elif a.get('contact') is not None:
            anim['contact'] = a['contact']
        rec = {'src': f.relative_to(root).as_posix(), 'frameWidth': raw['frameWidth'], 'frameHeight': raw['frameHeight'], 'cols': raw['cols'], 'rows': raw['rows'],
               'anchor': list(raw['anchor']), 'bodyHeight': raw['bodyHeight'], 'modes': {m: anim}}
        if face == -1:
            rec['face'] = -1
        out[f'{base}:{m}'] = rec
    return out


def build(root, records_file=None):
    root = Path(root)
    path = root / MANIFEST
    manifest = json.loads(path.read_text())
    sprites = manifest['sprites']
    records = load_records(root, records_file)
    added, problems = [], []
    for key, mode, f in sheets(root):
        raw = records.get(key)
        if raw is None:
            # a sheet that holds several modes may be listed under the key of its main mode
            raw = next((v for k, v in records.items() if v.get('src') in (None, f.relative_to(root).as_posix()) and split_key(k)[0] == split_key(key)[0] and mode in v.get('modes', {})), None)
        if raw is None:
            problems.append(f'{f.relative_to(root)}: no measurements for {key} in docs/art-reviews/*/records.json')
            continue
        bad = check_sheet(root, key, f, raw)
        if bad:
            problems.append(f'{f.relative_to(root)}: ' + '; '.join(bad))
            continue
        for k, rec in entries_for(root, key, mode, f, raw).items():
            sprites[k] = rec
            added.append(k)
    return manifest, added, problems, path


def bump_query(root, manifest_text):
    """bump the manifest query of combat-sprites.js and the import-map entries that load that file"""
    root = Path(root)
    tag = '-fc' + hashlib.sha1(manifest_text.encode()).hexdigest()[:8]
    cs = root / 'src/combat-sprites.js'
    s = cs.read_text()
    s2 = re.sub(r"(manifest\.json\?v=[A-Za-z0-9_.-]*?)(?:-fc[0-9a-f]{8})?(')", lambda m: m.group(1) + tag + m.group(2), s, count=1)
    cs.write_text(s2)
    ix = root / 'index.html'
    h = ix.read_text()
    h2 = re.sub(r'("\./src/combat-sprites\.js[^"]*": "\./src/combat-sprites\.js\?v=[^"]*?)(?:-fc[0-9a-f]{8})?(")', lambda m: m.group(1) + tag + m.group(2), h)
    ix.write_text(h2)
    return tag, s != s2, h != h2


if __name__ == '__main__':
    args = sys.argv[1:]
    root = Path(args[args.index('--root') + 1]) if '--root' in args else Path(__file__).resolve().parent.parent
    rec_file = args[args.index('--records') + 1] if '--records' in args else None
    manifest, added, problems, path = build(root, rec_file)
    print(f'{len(added)} record(s) from {len(sheets(root))} sheet(s):', ', '.join(added) or '(none)')
    for p in problems:
        print('PROBLEM', p)
    if problems:
        sys.exit(1)
    if '--check' not in args and added:
        text = json.dumps(manifest, ensure_ascii=False, indent=2) + '\n'
        path.write_text(text)
        tag, a, b = bump_query(root, text)
        print('wrote', path, '| query tag', tag, '| combat-sprites.js', 'bumped' if a else 'unchanged', '| index.html', 'bumped' if b else 'unchanged')
