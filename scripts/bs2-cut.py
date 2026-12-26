#!/usr/bin/env python3
"""BS2: cut the sung verses of Zones 2-4 out of the owner's three Suno Pro songs. 128k / 48 kHz, -16 LUFS by one straight gain,
a short fade at both ends, tags (the Suno comment is the proof of the licence) kept, cover picture dropped.
  python3 scripts/bs2-cut.py <folder with boat-poem-{asia,west,cyberhell}.mp3>    (the folder is only read)"""
import re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FADE_IN, FADE_OUT = 0.12, 0.7
# (start, end) in seconds of the source file, verses in the order of boatPoem (choices[0]*2 + choices[1]); read off the spectrogram
CUTS = {
    'asia': [(15.8, 46.4), (51.2, 81.5), (86.7, 116.9), (118.15, 149.2)],
    'west': [(15.1, 35.2), (40.75, 60.9), (65.6, 84.6), (86.3, 107.2)],
    'cyberhell': [(15.05, 44.3), (48.8, 77.8), (82.2, 111.2), (112.05, 141.7)],
}

def loudness(args):
    out = subprocess.run(['ffmpeg', '-nostats', *args, '-f', 'null', '-'], capture_output=True, text=True, check=True).stderr
    return float(re.search(r'I:\s+(-?[\d.]+) LUFS', out[out.rindex('Summary:'):])[1])

source = Path(sys.argv[1])
for zone, verses in CUTS.items():
    for number, (start, end) in enumerate(verses, 1):
        song = source / f'boat-poem-{zone}.mp3'
        out = ROOT / 'audio' / f'boat-poem-{zone}-{number}.mp3'
        length = round(end - start, 2)
        cut = ['-ss', str(start), '-t', str(length), '-i', str(song), '-map', '0:a']
        fades = f'afade=t=in:d={FADE_IN},afade=t=out:st={length - FADE_OUT:.2f}:d={FADE_OUT}'
        gain = -16 - loudness([*cut, '-af', f'{fades},ebur128'])
        for _ in range(2):   # the mp3 encoder takes about 0.45 dB off: measure the result and add it back
            subprocess.run(['ffmpeg', '-v', 'error', '-y', *cut, '-map_metadata', '0', '-af', f'{fades},volume={gain:.2f}dB',
                            '-ar', '48000', '-b:a', '128k', str(out)], check=True)
            gain += -16 - loudness(['-i', str(out), '-af', 'ebur128'])
        gain -= -16 - loudness(['-i', str(out), '-af', 'ebur128'])   # the gain the file on disk was made with
        print(f'{out.name}: {start}-{end} ({length}s) gain {gain:+.2f} dB -> {loudness(["-i", str(out), "-af", "ebur128=peak=true"]):.1f} LUFS')
