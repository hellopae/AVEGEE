"""Rebuild the VO6 grown men's shouts (owner, 22 Dec 2026) and the giants' set, which is the same recordings pitched down.
Run python3 scripts/vo6-male-cut.py <input/male>. Prints a Markdown audit. Same levels as VO2 / VO4.
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('vo4', Path(__file__).with_name('vo4-female-cut.py'))
vo4 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(vo4)
vo2 = vo4.vo2
GIANT = .82      # about 3.4 semitones lower; the tempo is mostly restored so a blow still lands on the shout
GRUNTS = {
    'th': {'attack': (('ฮึ่ย', .22, .74), ('ย้าก', .12, .82), ('ฮ่า', .26, .96), ('เอาไป', .24, 1.08)),
           'hurt': (('อั่ก', .28, .76), ('อึก', .32, .94), ('โอ๊ย', .46, 1.10), ('อ๊าก', .26, .88))},
    'en': {'attack': (('Hah', .22, .90), ('Hyah', .20, .92), ('Rah', .34, 1.10), ('Take this', .34, 1.38)),
           'hurt': (('Ugh', .26, .90), ('Ngh', .24, .96), ('Argh', .24, .98), ('Gah', .20, .92))},
}


def deeper(x):
    out = vo2.ffmpeg('-f', 'f32le', '-ar', str(vo2.RATE), '-ac', '1', '-i', '-',
                     '-af', f'asetrate={round(vo2.RATE * GIANT)},aresample={vo2.RATE},atempo={1 / GIANT * .94:.4f}',
                     '-f', 'f32le', '-', data=x.astype('<f4').tobytes())
    return np.frombuffer(out, '<f4').copy()


if __name__ == '__main__':
    decode = vo2.decode
    for group, change in (('male', None), ('giant', deeper)):
        for lang, kinds in GRUNTS.items():
            for kind, takes in kinds.items():
                for take, (name, start, end) in zip('ABCD', takes):
                    x = decode(vo4.FILES[name])[round(start * vo2.RATE):round(end * vo2.RATE)]
                    if change:
                        x = change(x)
                    # hand the prepared piece to the shared cutter as if it were the recording
                    vo2.decode = lambda src, data=None, x=x: x if data is None else decode(src, data)
                    vo4.cut((name, 0, len(x) / vo2.RATE), f'crew-{group}-{lang}-{kind}-{take}.mp3', -20)
