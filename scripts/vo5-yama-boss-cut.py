"""Rebuild the VO5 voices (owner, 22 Dec 2026): Yama's five powers + four more shouts of each kind, and the special moves of eight bosses.
Run python3 scripts/vo5-yama-boss-cut.py <input folder with yama/ and boss/>. Prints a Markdown audit. Same levels as VO2 / VO4.
"""
import importlib.util
import sys
from pathlib import Path

ROOT = Path(sys.argv.pop(1))
sys.argv.append(str(ROOT / 'yama'))
spec = importlib.util.spec_from_file_location('vo4', Path(__file__).with_name('vo4-female-cut.py'))
vo4 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(vo4)
# power key -> (Thai recording, English recording), each with a hand-picked window in seconds
POWERS = {
    'flameCharge': (('จรวดเพลิง', .26, 1.28), ('Flame Rocket', .14, 1.34)),
    'windFan': (('พัดสายลม', .20, 1.27), ('Fan of the Breeze', .16, 1.48)),
    'rage': (('พลังบ้าคลั่ง', .28, 1.36), ('Rage', .24, 1.12)),
    'valkyrieSpear': (('หอกวาลคีรี', .24, 1.42), ('Valkyrie Spear', .14, 1.46)),
    'hypno': (('สะกดจิต', .14, .92), ('Hypnosis', .28, 1.48)),
}
SHOUTS = {
    'th': {'attack': (('ย่าห์', .24, .76), ('ฮึบ', .32, .70), ('ฮ่าห์', .30, .84), ('เอ้า', .64, 1.04)),
           'hurt': (('อึก', .32, .74), ('อ่า', .32, .92), ('อ๊ะ', .28, .72), ('โอ๊ย', .32, .82))},
    'en': {'attack': (('Hyah', .18, .76), ('Hup', .34, .72), ('Yah', .44, 1.12), ('Hah', .30, .84)),
           'hurt': (('Ngh', .42, 1.00), ('Ah', .32, .82), ('Ow', .52, 1.10), ('Ugh', .28, .84))},
}
BOSS = {
    'blazeBlade': (('ดาบเพลิงพิฆาต', .26, 1.58), ('Flame Slaying Sword', .14, 1.60)),
    'sealedWeight': (('ตุ้มตรวนผนึก', .16, 1.28), ('Sealed Chain Weight', .12, 1.42)),
    'blueFlameClose': (('พลังแห่งเปลวไฟน้ำเงิน', .18, 2.08), ('The Power of the Blue Flame', .10, 2.06)),
    'revokeBolt': (('สายฟ้าฟาดสีม่วง', .20, 1.86), ('Purple Lighting strike', .22, 1.86)),
    'armyCharge': (('ทัพปีศาจบุกพร้อมกัน', .16, 1.84), ('Army Charge', .02, 1.22)),
    'thornStorm': (('พายุกระบองหนาม', .30, 1.84), ('Thorn Club Storm', .26, 1.68)),
    'batStorm': (('พายุค้างคาวราตรี', .24, 2.19), ('Night Bat Storm', .20, 1.64)),
    'gateRush': (('โทรจัน9 โจมตี', .26, 1.90), ('Trojan9 Charge!', .10, 1.64)),
}

if __name__ == '__main__':
    for key, pair in POWERS.items():
        for lang, window in zip(('th', 'en'), pair):
            vo4.cut(window, f'yama-{lang}-{key}.mp3', -19)
    for lang, kinds in SHOUTS.items():
        for kind, takes in kinds.items():
            for take, window in zip('CDEF', takes):
                vo4.cut(window, f'yama-{lang}-{kind}-{take}.mp3', -20)
    vo4.FILES = {p.stem.strip(): p for p in (ROOT / 'boss').iterdir()}
    for key, pair in BOSS.items():
        for lang, window in zip(('th', 'en'), pair):
            vo4.cut(window, f'skill-{lang}-boss-{key}.mp3', -19)
