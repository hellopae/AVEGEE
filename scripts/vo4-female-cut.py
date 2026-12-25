"""Rebuild the VO4 female voices (owner, 22 Dec 2026) from the input folder of 24 kHz recordings.
Run python3 scripts/vo4-female-cut.py <input/female>. Prints a Markdown audit. Same levels as VO2.
"""
import sys
from pathlib import Path

import importlib.util
import numpy as np

spec = importlib.util.spec_from_file_location('vo2', Path(__file__).with_name('vo2-cut.py'))
vo2 = importlib.util.module_from_spec(spec)
SRC = Path(sys.argv.pop(1))
spec.loader.exec_module(vo2)
# output id -> (Thai recording, English recording), each with a hand-picked window in seconds
SKILLS = {
    'mercySeal': (('ตราเมตตาพิทักษ์', .44, 1.68), ('Seal of Mercy', .06, 1.40)),
    'letterDelivered': (('พระคุณปลดปล่อย', .62, 1.64), ('Saving Grace', .02, 1.40)),
    'lotusSanctuary-west': (('บัวบุญคุ้มชีพ', .10, 1.26), ('Lotus Sanctuary', 0, 1.50)),
    'eirlin': (('หอกแห่งวาลคีรี', .22, 1.68), ('Spear to the Valkyrie', .14, 1.72)),
    'boss-spearRain': (('ฝนหอกวาลคีรี', .28, 1.64), ('Valkyrie Spear Rain', .26, 1.72)),
    'boss-chosenSpear': (('หอกแห่งนักรบ', .24, 1.58), ("Warrior's Spear", .14, 1.54)),
    'boss-colMove5': (('สายตาหินแข็ง', .20, 1.54), ('Gaze of Stone', .26, 1.36)),
}
GRUNTS = {
    # VO8 (owner, 25 Dec): the two AI takes "ว้าย!" and "เฮียะ!" are out. ว้าย is the owner's own recording (ว้าย2.m4a); there is no attack take A any more (None = no file).
    'th': {'attack': (None, ('ฮึบ!', .18, .66), ('ย่าห์!', .30, 1.06), ('ฮ่าห์!', .18, 1.02)),
           'hurt': (('ว้าย2', .08, .53), ('อึก!', .38, .84), ('โอ๊ย!', .38, 1.02), ('อ๊ะ!', .30, .78))},
    'en': {'attack': (('Hyah!', .44, .98), ('Hup!', .20, .78), ('Yah!', .28, .92), ('Hah!', 0, .68)),
           'hurt': (('Aah!', 0, .86), ('Ngh!', .30, .80), ('Ow!', .38, .84), ('Ah!', .08, .66))},
}
FILES = {p.stem.strip(): p for p in SRC.iterdir()}


def cut(window, filename, target):
    name, start, end = window
    x = vo2.decode(FILES[name])[round(start * vo2.RATE):round(end * vo2.RATE)].copy()
    for n, part in ((.004, slice(None)), (.03, slice(None, None, -1))):
        y = x[part]
        n = round(n * vo2.RATE)
        y[:n] *= np.linspace(0, 1, n)
    gain, limit = target - vo2.rms(x), .79
    for _ in range(12):
        mp3 = vo2.ffmpeg('-f', 'f32le', '-ar', str(vo2.RATE), '-ac', '1', '-i', '-',
                         '-af', f'volume={gain}dB,alimiter=limit={limit}:level=0:latency=1',
                         '-c:a', 'libmp3lame', '-b:a', '96k', '-f', 'mp3', '-', data=x.tobytes())
        y = vo2.decode('-', mp3)
        level, peak = vo2.rms(y), 20 * np.log10(abs(y).max())
        if peak <= -1.5 and abs(level - target) <= .15:
            (vo2.OUTPUT / filename).write_bytes(mp3)
            print(f'| {name} | {filename} | {len(y)/vo2.RATE:.2f} | {level:.2f} | {peak:.2f} |')
            return
        gain += target - level
        if peak > -1.5:
            limit *= 10 ** ((-1.9 - peak) / 20)
    raise ValueError(f'{name}: RMS {level}, peak {peak}')


if __name__ == '__main__':
    for key, pair in SKILLS.items():
        for lang, window in zip(('th', 'en'), pair):
            cut(window, f'skill-{lang}-{key}.mp3', -19)
    for lang, kinds in GRUNTS.items():
        for kind, takes in kinds.items():
            for take, window in zip('ABCD', takes):
                if window is None:
                    continue
                cut(window, f'crew-female-{lang}-{kind}-{take}.mp3', -20)
