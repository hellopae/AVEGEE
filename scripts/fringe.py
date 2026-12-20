"""MP1c. Run from the repo root with Node.js, Python 3, Pillow, NumPy and opencv-python-headless."""
import argparse
import json
import re
import subprocess
from io import BytesIO
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

cv2.setNumThreads(1)
OUT = Path('output/coordination/2026-12-20-fb5/C5')


def inventory():
    # MOB.kinds, ZONE_EVENTS and the region-specific enemyArt() aliases.
    # Include fallbacks and superseded sheets alongside current manifest entries.
    manifest = json.loads(Path('img/combat-animation-v1/manifest.json').read_text())['sprites']
    paths = {Path(v['src']) for v in manifest.values()}
    art = subprocess.check_output(['node', '--input-type=module', '-e', """
        import {MOB, ZONES, ZONE_EVENTS} from './src/data.js';
        import {artUrl} from './src/art.js';
        for (const {k, mobs} of ZONES) {
            const keys = new Set(['zone-boss', 'sword-practice-dummy']);
            for (const i of mobs) {
                const {img} = MOB.kinds[i];
                for (const suffix of ['', '-walk', '-walk-vertical']) keys.add(img + suffix);
            }
            // Events can nest foes under waves or groups.
            JSON.stringify(ZONE_EVENTS[k], (name, v) => {
                if (name === 'sp') keys.add(v);
                return v;
            });
            for (const key of keys) console.log(artUrl(key, 'png', k));
        }
    """], text=True)
    paths.update(map(Path, art.splitlines()))
    for p in Path('img').rglob('*.webp'):
        if p.parts[1] in ('foe-combat-v1', 'boss-combat-v1', 'ko-pose-v1',
                          'enemy-walk-vertical', 'crew-walk-vertical', 'team-combat-v1',
                          'crew-combat-v1', 'summon-combat-v1', 'guide-combat-v1',
                          'soul-poses', 'soul-card-scared', 'souls-named', 'workers'):
            paths.add(p)
        elif len(p.parts) == 2 or re.fullmatch('Thai|Asia|West|CyberHell|z[1-4]-events|story-sig|summon', p.parts[1]):
            if re.match(r'Boss Zone|mob-|boss-|zone-boss|leader-|col-s\d|char-|guard-|spirit|soul-|crew-|hero-|merchant|battle-|sword-practice|phantom404-', p.stem) and not re.search('cutscene|profile|intro', p.stem):
                paths.add(p)
    return sorted(paths)


def scan(rgba, threshold=0):
    # 8-connected bands. Nearest core sample is typically 3–5 steps
    # inward. Exclude isolated pixels without a solid interior nearby.
    alpha = rgba[:, :, 3]
    mask = (alpha > threshold).astype('uint8')
    # A dark stroke and resampling dust sometimes wrap the old matte.
    radius = 6 if threshold else 3
    band = mask - cv2.erode(mask, np.ones((2*radius+1,)*2, 'uint8'))
    y, x = np.nonzero(band)
    core = cv2.erode(mask, np.ones((17, 17) if threshold else (11, 11), 'uint8')) & (alpha >= 128)
    if not len(x) or not core.any():
        return 0
    dist, labels = cv2.distanceTransformWithLabels(1-core, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    rgb = rgba[:, :, :3]
    inner = rgb[core > 0][labels[y, x]-1].astype('float32')
    edge = rgb[y, x].astype('float32')

    def features(c):
        return c[:, 0]*.299+c[:, 1]*.587+c[:, 2]*.114, 1-c.min(1)/np.maximum(c.max(1), 1)

    lum, sat = features(edge)
    base, colour = features(inner)
    bright = ((lum > 145) & (sat < .36) & ((lum-base > 55) | ((colour-sat > .28) & (lum-base > 25))))
    weight = alpha[y, x].astype('float32')
    local = dist[y, x] <= (10 if threshold else 7.2)
    return round(100 * float(weight[bright & local].sum()) / float(weight.sum()), 3)


def confirmed():
    # Reviewed, not auto-selected by score: white clothing, lightning
    # and smoke can all score high. Both Zone 4 aliases are identical.
    for mob in ('mob-tanee', 'mob-krahang', 'mob-pop'):
        yield Path('img', mob+'.webp')
        yield Path('img/ko-pose-v1/foes', mob+'.webp')
        for pose in ('attack', 'group', 'heavy', 'ko'):
            yield Path('img/foe-combat-v1', mob, pose+'.webp')
        if mob != 'mob-pop':
            yield Path('img/enemy-walk-vertical', mob+'.webp')
    yield Path('img/CyberHell/zone-boss-cyberhell.webp')
    yield Path('img/CyberHell/Boss Zone4-cyberhell.webp')


def clean(cell, path):
    # Work on one frame at a time. Extend dark keyline colours into
    # the pale matte. Leave broad light areas (skin, tail) alone.
    r, g, b, a = cell.astype('int16').transpose(2, 0, 1)
    boss = 'CyberHell' in path.parts
    fa = 'foe-combat-v1' in path.parts
    ko = 'ko-pose-v1' in path.parts
    tw = 'enemy-walk-vertical' in path.parts
    depth = cv2.distanceTransform((a > 80).astype('uint8'), cv2.DIST_L2, 5)
    # FA has a second line inside the black border. TW2 is lower resolution.
    limit = {'foe-combat-v1': 8, 'enemy-walk-vertical': 3,
             'ko-pose-v1': 5.5, 'CyberHell': 3}.get(path.parts[1], 6)
    band = (a > 0) & (depth <= limit)
    value = (r + 2*g + b) / 4
    # Cyan-green residue, or the Zone 4 pale blue / neutral matte.
    pale = (g > r + 4) & (b > r - 6) & (g >= b - 4)
    if boss:
        pale = (b >= r-10) & (g >= r-12)
    pop = 'mob-pop' in str(path)
    tanee = 'mob-tanee' in str(path)
    if fa and pop:
        pale = (g > r+10) & (b >= g-10)
    if ko:
        pale = (g >= r-4) & (b >= r-10)
    seed = band & pale & (value > 110)
    dark = (depth >= (1.5 if tw or boss else 2)) & (a > 170) & (value < 103)
    radius = 4 if tw else 6

    def nearby(data):
        return cv2.boxFilter(data.astype('float32'), -1, (2*radius+1,)*2, normalize=False)

    count = nearby(dark)
    # A weak mixed edge pixel is only treated adjacent to confirmed matte.
    mixed = (cv2.dilate(seed.astype('uint8'), np.ones((3,3),'uint8')) > 0) & (value > 70)
    replace = band & (count >= 3) & (seed | (mixed & pale))
    # Thin lines run along a much darker region. Ease off across the
    # transition to broad light areas and preserve pale skin and wisps.
    coverage = count / np.maximum(nearby(a > 90), 1)
    strength = np.clip((coverage-.12)/.24, 0, 1)
    if fa or tw:
        strength = np.clip((coverage-.36)/.22, 0, 1)
        if pop:
            strength *= np.clip((g-r-10)/12, 0, 1)
        if tanee:
            strength *= np.clip((g-b+3)/5, 0, 1)
        strength *= np.clip((value-75)/50, 0, 1)
    elif ko:
        strength = np.clip((coverage-.14)/.32, 0, 1)
    elif pop:
        strength = np.minimum(count/5, 1)
    elif boss:
        strength = np.minimum(count/4, 1)
    replace &= strength > 0
    blend = strength[replace]
    for i in range(3):
        colour = cell[:, :, i]
        colour[replace] = np.rint(colour[replace]*(1-blend)+blend*nearby(colour*dark)[replace]/count[replace])


def frames(path, w, h):
    if 'foe-combat-v1' in path.parts:
        cols, rows = {'heavy':(3,2), 'ko':(5,1)}.get(path.stem, (4,2))
    elif 'enemy-walk-vertical' in path.parts:
        cols, rows = 4, 2
    else:
        cols, rows = 1, 1
    assert w % cols == h % rows == 0
    for y in range(0, h, h//rows):
        for x in range(0, w, w//cols):
            yield np.s_[y:y+h//rows, x:x+w//cols]


def scores(image):
    rgba = np.asarray(image)
    return scan(rgba), scan(rgba, 96)


def contacts(pairs, out):
    # Pick the frame with the most corrected pixels, including for KO sheets.
    for start in range(0, len(pairs), 6):
        page = pairs[start:start+6]
        sheet = Image.new('RGB', (1280, 50+336*len(page)), '#18222b')
        draw = ImageDraw.Draw(sheet)
        for col, title in enumerate(('Dark / Before', 'Dark / After', 'Light / Before', 'Light / After')):
            draw.text((col*320+18, 15), title, fill='white', font_size=18)
        for row, (path, before, after) in enumerate(page):
            cells = list(frames(path, *before.size))
            changed = np.any(np.asarray(before) != np.asarray(after), axis=2)
            index = max(range(len(cells)), key=lambda i: changed[cells[i]].sum())
            y = 50+336*row
            draw.text((18,y+4), f'{path}    frame {index+1}/{len(cells)}', fill='#a5ddea', font_size=16)
            for col, image in enumerate((before, after, before, after)):
                sprite = Image.fromarray(np.asarray(image)[cells[index]])
                sprite = sprite.crop(sprite.getbbox())
                sprite.thumbnail((308,290), Image.Resampling.LANCZOS)
                x = 320*col
                draw.rectangle((x,y+30,x+318,y+331), fill='#201818' if col<2 else '#eee9dc')
                sheet.paste(sprite, (x+(320-sprite.width)//2,y+181-sprite.height//2), sprite)
        sheet.save(out/f'contact-{start//6+1}.webp', lossless=True)


def report(out, results, pairs):
    lines = [
        '# MP1c · ตรวจขอบสไปรต์',
        f'ตรวจ {len(results)} ไฟล์ เทียบก่อนและหลังล้าง {len(pairs)} ไฟล์',
        'คะแนนเป็นร้อยละถ่วงน้ำหนักด้วย alpha ของพิกเซลที่สว่างผิดจากเนื้อด้านใน '
        'ค่าคู่แรกวัดขอบ 1–3 px ที่ alpha > 0 ค่าคู่หลังตรวจซ้ำลึกถึง 6 px ที่ alpha > 96 '
        'เพื่อจับขอบเดิมใต้เส้นดำในแผ่นท่าโจมตี',
        'ใช้ความสว่าง > 145 และความอิ่มสี < 36% พร้อมส่วนต่างความสว่าง > 55 '
        'หรือสีจางลง > 28 จุดและสว่างขึ้น > 25 เทียบกับด้านในราว 3–5 px '
        'คัดจากภาพจริงร่วมด้วยเพราะควัน ผมขาว ปีก และแสงอาวุธทำให้คะแนนสูงได้',
        'ตรวจ MOB และ ZONE_EVENTS ทั้งสี่โซน รวมภาพแยกตามภูมิภาค ภาพเดิน '
        'TW2 บอส ภารกิจ โคลอสเซียม วิญญาณ และแผ่นท่าศึก FA จาก manifest รวมภาพสำรอง',
        'ภาพวิญญาณรุ่นเก่าที่มีขอบใช้ชื่อเดียวกับคีย์ที่ regional-spirits.js '
        'เปลี่ยนไปใช้รุ่นใหม่แล้ว ภาพเหล่านี้และภาพทีมเป็นรายการแจ้งเท่านั้น',
        '',
        '| ไฟล์ | ก่อน | หลัง | ลึกก่อน | ลึกหลัง | ผล |',
        '|---|---:|---:|---:|---:|---|',
    ]
    fixed = {p for p, _, _ in pairs}
    for p, (before, after) in sorted(results.items(), key=lambda item: -item[1][0][0]):
        status = 'ผ่าน' if pairs else 'รอตรวจภาพ'
        if p in fixed:
            status = 'มีขอบ → ล้างแล้ว'
        elif re.fullmatch(r'img/(soul-\w+|spirit\d+)\.webp', str(p)) and before[0] > 15:
            status = 'มีขอบ · วิญญาณรุ่นเก่า ไม่แก้'
        elif 'crew-walk-vertical' in p.parts and p.stem != 'zone-boss' and before[0] > 5:
            status = 'ทีม · พบจุดสว่างบางส่วน ไม่แก้'
        lines.append(f'| `{p}` | {before[0]:.3f} | {after[0]:.3f} | {before[1]:.3f} | {after[1]:.3f} | {status} |')
    (out/'fringe-report.md').write_text('\n\n'.join(lines[:6])+'\n'+'\n'.join(lines[6:])+'\n')
    contacts(pairs, out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=OUT)
    parser.add_argument('--before', help='Git commit containing the original reviewed images')
    parser.add_argument('--apply', action='store_true', help='Clean only reviewed images still identical to --before')
    args = parser.parse_args()
    if args.apply and not args.before:
        parser.error('--apply requires --before')
    args.out.mkdir(parents=True, exist_ok=True)
    results, pairs = {}, []
    paths = inventory()
    originals = {}
    if args.before:
        for path in confirmed():
            raw = subprocess.check_output(['git', 'show', f'{args.before}:{path}'])
            if args.apply and path.read_bytes() != raw:
                parser.error(f'{path} differs from the original, refusing to apply twice')
            originals[path] = raw
    for path, raw in originals.items():
        before = Image.open(BytesIO(raw)).convert('RGBA')
        if args.apply:
            pixels = np.array(before)
            for cell in frames(path, *before.size):
                clean(pixels[cell], path)
            output = BytesIO()
            Image.fromarray(pixels).save(output, 'WEBP', lossless=True, method=5)
            path.write_bytes(output.getvalue())
        after = Image.open(path).convert('RGBA')
        if before.size != after.size or before.getchannel('A').tobytes() != after.getchannel('A').tobytes():
            raise ValueError(f'Geometry changed in {path}')
        if before.tobytes() != after.tobytes():
            pairs.append((path, before, after))
            results[path] = scores(before), scores(after)
    for path in paths:
        if path not in results:
            score = scores(Image.open(path).convert('RGBA'))
            results[path] = score, score
    report(args.out, results, pairs)
    print(f'{len(results)} scanned, {len(pairs)} changed. Report in {args.out}')


if __name__ == '__main__':
    main()
