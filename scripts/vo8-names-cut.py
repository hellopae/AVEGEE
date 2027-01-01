"""Rebuild VO8 (25 Dec 2026) and VO9 (Dam in Asia, 1 Jan 2027).
Run python3 scripts/vo8-names-cut.py <input folder with boss/ Colosseum/ Team/ Guard/ yama/ female/> [output filename].
Prints a Markdown audit (source -> game file -> who / move -> window). Cutting and levels are vo4.cut: -19 dB for a move name, -20 dB for a cry.
The source recordings are only read.
"""
import contextlib
import importlib.util
import io
import sys
import unicodedata
from pathlib import Path

ROOT = Path(sys.argv.pop(1))
only = sys.argv.pop(1) if len(sys.argv) > 1 else None
sys.argv.append(str(ROOT / 'female'))
spec = importlib.util.spec_from_file_location('vo4', Path(__file__).with_name('vo4-female-cut.py'))
vo4 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(vo4)


def row(move, th_name, th_start, th_end, en_name=None, en_start=None, en_end=None):
    if en_name is None:
        return move, ((th_name, th_start, th_end),)
    return move, ((th_name, th_start, th_end), (en_name, en_start, en_end))


# input folder -> game file id -> (who and move, (Thai recording, window), (English recording, window)). Windows are hand-picked from the waveform:
# about .05 s before the first sound and .1 s after the last, stopping short of the key press that ends several recordings.
NAMES = {
    'boss': {
        'boss-karmaMirror': row('Arunadet - karmaMirror', 'แสงกระจกกรรม', .26, 1.595, 'Karma-Mirror Flash', .02, 1.80),
        'boss-skyDash': row('Hanuman - skyDash', 'มุ่งสู่ฟ้า', .23, 1.27, 'Skyward', .04, 1.14),
        'boss-greenDragonSweep': row('Guan Yu - greenDragonSweep', 'ง้าวมังกรเขียวกวาดลาน', .20, 2.22, 'Green Dragon Sweep', .16, 1.56),
        'boss-wrathTide': row('Ryujin - wrathTide', 'คลื่นสายน้ำพิโรธ', .22, 1.66, 'Tide of Wrath', 0, 1.08),
        'boss-simoCharge': row('Khun Phaen - simoCharge', 'ม้าสีหมอกควบทะลวง', .14, 1.92, "Si Mok's Charge", 0, 1.32),
        'boss-noMoreHolding': row('Yomathat - noMoreHolding', 'ฟันเต็มแรง', .21, 1.28, 'Full Power', .02, 1.22),
        'boss-ledgerTide': row('Lord Yama - ledgerTide', 'คลื่นบัญชีกรรม', .16, 1.575, 'Tide of Ledgers', .06, 1.45),
        'boss-featherGale': row('Kuroha - featherGale', 'พายุขนนก', .12, 1.17, 'Feature Gale', .01, 1.19),
        'boss-serpentDeluge': row('Orochi - serpentDeluge', 'มหาวารีอสรพิษ', 0, 1.74, 'Great Serpent Deluge', 0, 1.48),
        'boss-eightFang': row('Orochi - eightFang', 'แปดเศียรขย้ำ', .04, 1.36, 'Eight-Head Maul', 0, 1.28),
        'boss-eightTailSweep': row('Orochi - eightTailSweep', 'แปดหางกวาดพิภพ', .06, 1.62, 'Eight-Tail Earthsweep', 0, 1.50),
        'boss-staffSweep': row('Wukong - staffSweep', 'กระบองกวาดสิบทิศ', .13, 1.50, 'Ten-Direction Sweep', .02, 1.59),
        'boss-sealPress': row('Zhao Wen - sealPress', 'พลังแห่งตราประทับ', .07, 1.70, 'The Power of Seal', 0, 1.58),
        'boss-threeShadows': row('Loki - threeShadows', 'เงาสามตน', .14, 1.32, 'Three Shadows', .04, 1.36),
        'boss-triHowl': row('Cerberus - triHowl', 'เสียงหอนสามเศียร', 0, 1.74, 'Three-Headed Howl', .16, 1.70),
        'boss-tailTide': row('Jormungandr - tailTide', 'คลื่นหางอสรพิษโลก', .09, 2.02, 'World Serpent Tidal Lash', 0, 2.27),
        'boss-lanternNight': row('Halvar - lanternNight', 'พลังแห่งโคม', 0, 1.40, 'The Power of Lantern', 0, 2.04),
        'boss-scanBeam': row('Lumen-01 - scanBeam', 'ลำแสงตรวจสิทธิ์', .06, 1.43, 'Credential Beam', .06, 1.52),
        'boss-phishingFlood': row('PHANTOM-404 - phishingFlood', 'ลำแสงหลอกลวง', .10, 1.575, 'Scam Beam', .08, 1.00),
        'boss-deleteRow': row('PHANTOM-404 - deleteRow', 'พลังแห่งการลบ', 0, 1.30, 'Power of Delete', .06, 1.56),
        'boss-logSweep': row('Nexar - logSweep', 'กวาดล้างทั้งหมด', 0, 1.22, 'All Sweep', .19, 1.20),
    },
    'Colosseum': {
        'boss-colMove4': row('Minotaur - colMove4', 'พุ่งขวิดเขาวงกต', .17, 1.74, 'Labyrinth Charge', .05, 1.50),
        'boss-colMove7': row('Visitor From an Old Star - colMove7', 'ลำแสงพิฆาต', .28, 1.45, 'Annihilation Beam', .11, 1.80),
        'boss-colMove8': row('C-8 the Steel Colossus - colMove8', 'หมัดเหล็กจากฟ้า', .08, 1.60, 'Iron Fist from Above', .07, 1.89),
        'boss-colMove9': row('Thor - colMove9', 'ค้อนฟ้าคำราม', 0, 1.34, 'Roaring Hammer', 0, 1.34),
        'boss-colMove10': row('Lucifer - colMove10', 'ม่านปิดสังเวียน', .12, 1.386, 'Final Curtain', 0, 1.35),
    },
    'Team': {
        'crew-taan': row('team - Taan (every branch)', 'กระบองทัณฑ์', .30, 1.60, 'Penal Club', .16, 1.27),
        'crew-plerng': row('team - Plerng (every branch)', 'เพลิงพิพากษา', .31, 1.68, 'Judgement Flame', .11, 1.44),
        'crew-dam': row('team - Dam (except Asia)', 'คมดาบ', .39, 1.20, 'Keen Blade', .03, 1.18),
        'crew-dam-asia': row('team - Dam (Asia)', 'ท่อนไม้พิฆาต', .33, 1.365, 'Crushing Log', .20, 1.131),
        'crew-kan': row('team - Kan (every branch)', 'พลังสะกดจิต', .15, 1.26, 'Hypnosis', .26, 1.30),
        'crew-boon': row('team - Boon (not the West)', 'พลังฟื้นฟู', .20, 1.36, 'Restoration', .10, 1.28),
        'eyeAwaitingPermission': row("Satori - Satori's Eye", 'เนตรซาโตริ', .30, 1.35, "Satori's Eye", .27, 1.56),
    },
    'female': {
        'crew-boon-west': row('team - Grace (the West Boon)', 'เกรซ - พลังฟื้นฟู', .23, 1.24, 'เกรซ - Restoration', .095, 1.40),
        'crew-nira': row('team - Nira', 'นิรา - แสงฟื้นบารมี', .23, 1.56, 'นิรา - Light of Authority', .30, 1.58),
    },
    'Guard': {
        'guard-th': row('Guard - Kumphan (th)', 'กระบองพิทักษ์', .13, 1.32, 'Guardian Club', .11, 1.40),
        'guard-asia': row('Guard - Guan Yu (asia)', 'ง้าวมังกรพิทักษ์', .21, 1.66, 'Guardian Dragon Blade', .12, 1.86),
        'guard-west': row('Guard - Van Helsing (west)', 'ตะเกียงล่าอสูร', .14, 1.81, "Demon Hunter's Lantern", 0, 1.81),
        'guard-cyberhell': row('Guard - WATSON-03 (cyberhell)', 'โล่พลังงานพิทักษ์', .24, 1.66, 'Guadian Energy Shield', .09, 1.97),
        'gatekeeperStand': row("Guard - Kumphan, quest move gatekeeperStand", 'พลังของผู้พิทักษ์', .07, 1.255, 'Guardian Power', .03, 1.50),
    },
}
# Yama's cards: event id -> (yama-<lang>-<id>.mp3)
YAMA = {
    'mirror': row('Yama - Magic Mirror card', 'กระจกวิเศษ', .30, 1.27, 'Magic Mirror', .24, 1.46),
    'roar': row('Yama - says "Confess" on the Intimidating Roar card', 'สารภาพมา', .21, 1.29, 'Confess', .16, 1.13),
    'cooldownClock': row('Yama - Magic Clock card (cooldownClock)', 'นาฬิกาวิเศษ', .27, 1.40, 'Magic Clock', 0, 1.05),
}

if __name__ == '__main__':
    nfc = lambda s: unicodedata.normalize('NFC', s.strip())
    jobs = []
    for folder, items in NAMES.items():
        for key, (who, pair) in items.items():
            jobs += [(folder, f'skill-{lang}-{key}.mp3', who, window, -19) for lang, window in zip(('th', 'en'), pair)]
    for key, (who, pair) in YAMA.items():
        jobs += [('yama', f'yama-{lang}-{key}.mp3', who, window, -19) for lang, window in zip(('th', 'en'), pair)]
    # the new cry: its window lives in vo4-female-cut.py, so re-running either script gives the same file
    jobs.append(('female', 'crew-female-th-hurt-A.mp3', "women's hurt cry (Nira, Grace, Eirlin, Medusa)", vo4.GRUNTS['th']['hurt'][0], -20))

    if only is not None:
        jobs = [job for job in jobs if job[1] == only]
        if not jobs:
            sys.exit(f'Unknown output filename: {only}')

    print(f'{len(jobs)} recordings')
    print('| source | game file | who / move | window (s) | length (s) | RMS (dB) | peak (dB) |')
    print('|---|---|---|---|---|---|---|')
    for folder, filename, who, (name, start, end), target in jobs:
        vo4.FILES = {nfc(p.stem): p for p in (ROOT / folder).iterdir() if not p.name.startswith('.')}
        with contextlib.redirect_stdout(io.StringIO()) as out:
            vo4.cut((nfc(name), start, end), filename, target)
        length, level, peak = (c.strip() for c in out.getvalue().strip().strip('|').split('|')[2:])
        print(f'| {folder}/{vo4.FILES[nfc(name)].name} | {filename} | {who} | {start:.3f}-{end:.3f} | {length} | {level} | {peak} |')
