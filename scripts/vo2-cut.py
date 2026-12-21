"""Rebuild VO2 from the owner's input/{vo-en,vo3} folders. Requires numpy and ffmpeg.
Run python3 scripts/vo2-cut.py [input-folder] from the worktree. Prints a Markdown audit.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

INPUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / 'Documents/Work PAE/Claude/AGAPAE Agent/Output/Claudy/2026-12-17-avegee-battle-fb/input'
OUTPUT = Path(__file__).resolve().parents[1] / 'audio/voice'
RATE = 44100
# Hand-selected windows in seconds. Keep quiet consonants, omit taps after speech.
YAMA = {
    'team-name-A': ('Team Judgement', .15, 1.49),
    'team-start-A': ('Together now', .20, 1.78),
    'team-start-B': ('Everyone, Charge', .14, 1.62),
    'team-finish-A': ('Case closed', .18, 1.34),
    'team-finish-B': ('Judgement', .18, 1.14),
    'fire-A': ('Fiery Judgement', .17, 1.77),
    'fire-B': ('Burn', .13, .89),
    'ice-A': ('Ice Seal', .22, 1.18),
    'ice-B': ('Freeze', .24, 1.16),
    'attack-A': ('Hup', .44, 1.00),
    'attack-B': ('Hyah', .27, 1.08),
    'hurt-A': ('Ow', .31, 1.00),
    'hurt-B': ('Ugh', .32, 1.10),
    'win-A': ("Yay! Let's keep going", .18, 2.36),
    'win-B': ('Hooray! We won', .16, 1.88),
    'lose-A': ('Not not beaten yet', 0, 2.04),
    'lose-B': ("This isn't over", .07, 1.40),
}
# COMBAT_SKILLS id or SUMMONERS key -> Thai and English recordings (literal filenames).
SKILLS = {
    'laborJudgment': (('กระบองพิพากษาหินผา', .19, 2.39), ('Judgement Club', .18, 1.62)),
    'copperInferno': (('เพลิงอาญาทองแดง', .38, 1.68), ('Copper Inferno', .10, 1.66)),
    'karmaFracture': (('กระจกกรรมสะท้อนคม', .31, 2.18), ('Karma Mirror', .04, 1.44)),
    'lotusSanctuary': (('บัวบุญคุ้มชีพ', .26, 2.00), ('Lotus Sanctuary', .19, 1.94)),
    'shadowCleaver': (('คมเงาทลายตรวน', .33, 1.92), ('Shadow Cleaver', .08, 1.43)),
    'abyssGatebreaker': (('ทวารบาลทลายโลกัณฑ์', .35, 2.28), ('Lokantara Breaker', .14, 1.99)),
    'hanuman': (('เหาะเหนือเมฆ', .17, 1.38), ('Beyond the Clouds', .13, 1.67)),
    'kumanthong': (('แสงทองคุ้มกาย', .38, 2.08), ('Golden Aegis', .16, 1.47)),
    'yomathat': (('ดาบเพลิงพิฆาต', .29, 1.79), ('Flame Blade', .30, 1.30)),
    'wukong': (('กองทัพวานร', .39, 1.74), ('Monkey Army', 0, 1.15)),
    'liangang': (('ตรวนกั้นแถว', .45, 1.60), ('Chain Line', .19, 1.52)),
    'ryujin': (('ลำแสงมังกร', .42, 2.02), ('Dragon Beam', .09, 1.38)),
    'musashi': (('สองดาบหนึ่งวิถี', .14, 1.76), ('Two Blades, One way', .21, 1.99)),
    'jormungandr': (('งูยักษ์พิฆาต', .40, 1.90), ('The Giant Snake', .10, 1.71)),
    'thor': (('ค้อนสายฟ้าฟาด', .18, 1.81), ('Thunderbolt Hammer', .16, 1.72)),
    'lucifer': (('ลำแสงประกาศิต', .18, 1.72), ('The Beam of Decree', .05, 1.63)),
    'lupin': (('หน้ากากพิฆาต', .22, 1.59), ('Killer Mask', .19, 1.42)),
}


def ffmpeg(*args, data=None):
    return subprocess.check_output(['ffmpeg', '-v', 'error', *args], input=data)


def decode(src, data=None):
    raw = ffmpeg('-i', src, '-ar', str(RATE), '-ac', '1', '-f', 'f32le', '-', data=data)
    return np.frombuffer(raw, '<f4')


def rms(x):
    return 10 * np.log10(np.mean(x ** 2))


def cut(folder, window, key, filename):
    name, start, end = window
    src = Path(folder) / (name + '.m4a')
    x = decode(INPUT / src)[round(start * RATE):round(end * RATE)].copy()
    fade = np.linspace(0, 1, round(.004 * RATE))
    x[:len(fade)] *= fade
    x[-len(fade):] *= fade[::-1]
    # Account for MP3 encoder gain and overshoot by checking decoded samples.
    gain = -19 - rms(x)
    limit = .79
    for _ in range(5):
        mp3 = ffmpeg('-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-',
                     '-af', f'volume={gain}dB,alimiter=limit={limit}:level=0:latency=1',
                     '-c:a', 'libmp3lame', '-b:a', '96k', '-f', 'mp3', '-',
                     data=x.tobytes())
        y = decode('-', mp3)
        level, peak = rms(y), 20 * np.log10(abs(y).max())
        if peak <= -1.5 and abs(level + 19) <= .12:
            (OUTPUT / filename).write_bytes(mp3)
            print(f'| {src} | {key} | {filename} | {len(y)/RATE:.3f} | {level:.2f} | {peak:.2f} |')
            return
        gain += -19 - level
        if peak > -1.5:
            limit *= 10 ** ((-1.9 - peak) / 20)
    raise ValueError(f'{src}: RMS {level}, peak {peak}')


if __name__ == '__main__':
    for take, window in YAMA.items():
        cut('vo-en', window, take[:-2], f'yama-en-{take}.mp3')
    for skill, pair in SKILLS.items():
        for lang, window in zip(('th', 'en'), pair):
            cut('vo3', window, skill, f'skill-{lang}-{skill}.mp3')
