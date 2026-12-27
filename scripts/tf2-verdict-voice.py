"""Yama's English verdict line "to punishment" (owner's recording, 27 Dec) -> audio/voice/yama-en-verdict-punish.mp3.
Same treatment as scripts/vo2-cut.py: 44.1 kHz mono 96k mp3, mean level -19 dB, peak <= -1.5 dB, 4 ms fades.
Usage: python3 scripts/tf2-verdict-voice.py [recording]   (the recording itself is never written to)"""
import subprocess, sys
from pathlib import Path
import numpy as np

SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / 'Documents/Work PAE/Claude/AGAPAE Agent/Output/Review/2026-12-25-voices/mp3/yama-en-verdict-punish.m4a'
OUT = Path(__file__).resolve().parents[1] / 'audio/voice/yama-en-verdict-punish.mp3'
RATE, START, END = 44100, .24, 2.30      # first sound at .30 s, the tail has died away by 2.30 s


def ffmpeg(*args, data=None):
    return subprocess.check_output(['ffmpeg', '-v', 'error', *args], input=data)


def decode(src, data=None):
    return np.frombuffer(ffmpeg('-i', src, '-ar', str(RATE), '-ac', '1', '-f', 'f32le', '-', data=data), '<f4')


def rms(x):
    return 10 * np.log10(np.mean(x ** 2))


x = decode(str(SRC))[round(START * RATE):round(END * RATE)].copy()
fade = np.linspace(0, 1, round(.004 * RATE))
x[:len(fade)] *= fade
x[-len(fade):] *= fade[::-1]
gain, limit = -19 - rms(x), .79
for _ in range(8):
    mp3 = ffmpeg('-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-af', f'volume={gain}dB,alimiter=limit={limit}:level=0:latency=1',
                 '-c:a', 'libmp3lame', '-b:a', '96k', '-f', 'mp3', '-', data=x.tobytes())
    y = decode('-', mp3)
    level, peak = rms(y), 20 * np.log10(abs(y).max())
    if peak <= -1.5 and abs(level + 19) <= .12:
        OUT.write_bytes(mp3)
        print(f'{OUT.name}: {len(y)/RATE:.3f} s, mean {level:.2f} dB, peak {peak:.2f} dB, {len(mp3)/1024:.1f} KB')
        break
    gain += -19 - level
    if peak > -1.5:
        limit *= 10 ** ((-1.6 - peak) / 20)
else:
    sys.exit(f'could not reach the target: mean {level:.2f} dB, peak {peak:.2f} dB')
