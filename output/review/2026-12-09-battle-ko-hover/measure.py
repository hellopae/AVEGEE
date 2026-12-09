"""Measure the first standing frame versus the held KO frame at their in-game scale."""
import json
import math
from pathlib import Path
import subprocess
from PIL import Image

BASELINE = 'b4db1413'
MANIFEST = 'img/combat-animation-v1/manifest.json'
FOLDERS = {'th': '', 'asia': 'Asia/', 'west': 'West/', 'cyberhell': 'CyberHell/'}

def pose(record, mode):
    image = Image.open(record['src']).convert('RGBA')
    cols, rows = record.get('cols', 1), record.get('rows', 1)
    w = record.get('frameWidth', image.width // cols)
    h = record.get('frameHeight', image.height // rows)
    frame = record.get('modes', {}).get(mode, {'frames': [0]})['frames'][0]
    x, y = frame % cols * w, frame // cols * h
    image = image.crop((x, y, x + w, y + h))
    alpha = image.getchannel('A').point(lambda a: 255 if a > 40 else 0)
    l, t, r, b = alpha.getbbox()
    return image.crop((l, t, r, b)), alpha.histogram()[255], record.get('bodyHeight', b - t)

def ratios(standing, lying):
    upright, upright_alpha, upright_height = standing
    ko, ko_alpha, ko_height = lying
    scale = upright_height / ko_height
    return (ko.height / upright.height * scale,
            ko.width / upright.width * scale,
            ko.width / upright.height * scale,
            math.sqrt(ko_alpha / upright_alpha) * scale)

def standing_record(catalog, key):
    role, zone, actor = key.split(':')[:3]
    if role == 'yama':
        suffix = '' if zone == 'th' else '-' + zone
        return {'src':f'img/{FOLDERS[zone]}hero-yama{suffix}.webp'}
    if actor == 'nira':
        return {'src':f'img/nira-combat/nira-{zone}-sheet-v2.webp','cols':4,'rows':4}
    return catalog[key.removesuffix(':ko')+':idle']

if __name__ == '__main__':
    current = json.loads(Path(MANIFEST).read_bytes())['sprites']
    baseline = json.loads(subprocess.check_output(['git', 'show', f'{BASELINE}:{MANIFEST}']))['sprites']
    print('| เขต | ตัวละคร | H KO/ยืน ก่อน → หลัง | W KO/ยืน ก่อน → หลัง | W KO/H ยืน ก่อน → หลัง | สเกลจากพื้นที่ทึบ ก่อน → หลัง |')
    print('| --- | --- | ---: | ---: | ---: | ---: |')
    for key, entry in current.items():
        if not key.endswith(':ko') or key.startswith('foe:'):
            continue
        standing = pose(standing_record(current, key), 'idle')
        before = ratios(standing, pose(baseline[key], 'ko'))
        after = ratios(standing, pose(entry, 'ko'))
        assert 0.85 <= after[-1] <= 1.15, (key, before, after)
        role, zone, actor = key.split(':')[:3]
        label = 'yama' if role == 'yama' else actor
        print('| ' + ' | '.join([zone, label, *[f'{a:.2f} → {b:.2f}' for a,b in zip(before,after)]]) + ' |')
