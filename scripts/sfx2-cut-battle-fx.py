#!/usr/bin/env python3
"""SFX2 B1: audio/sfx/fx-*.mp3 (battle effects) from the takes the owner heard in the SFX1 sample clip.

  python3 scripts/sfx2-cut-battle-fx.py <SFX1 mp3 folder> <impactMetal_000.ogg>

<SFX1 mp3 folder> = Output/Review/2026-12-25-sfx-robot/mp3 of the studio repo (made by its Output/Toby/2026-12-25-sfx1/build.sh);
impactMetal_000.ogg = Kenney "Sci-Fi Sounds" (CC0), https://opengameart.org/content/sci-fi-sounds.
Each take: mono 44.1 kHz mp3 96 kbit/s, momentary loudness -17 LUFS, sample peak <= -1.5 dBFS after decoding, cut to the length used in the sample clip.
Sources and licences: audio/sfx/CREDITS.md. Needs ffmpeg + numpy. Playback: src/sfx.js (BATTLE_FX)."""
import subprocess, sys
from pathlib import Path
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view

SR = 44100
OUT = Path(__file__).resolve().parents[1] / 'audio/sfx'
# name -> (SFX1 take, longest length in seconds - the sample clip's cue table)
TAKES = {'s1': ('S1', .70), 's2': ('S2', .67), 's3': ('S3', .98), 'b1': ('B1', 1.20), 'b2': ('B2', 1.00), 'b3': ('B3', 1.29),
         'l1': ('L1', .92), 'l3': ('L3', 1.20), 't1': ('T1', 1.20), 't2': ('T2', .60), 'metal': (None, .60)}

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64).copy()

def loudness(x):
    """loudest 400 ms window of the file in LUFS (ffmpeg's ebur128, the sound padded with silence on both sides)"""
    y = np.concatenate([np.zeros(SR // 2), x, np.zeros(SR // 2)]).astype(np.float32)
    log = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128=framelog=verbose', '-v', 'verbose', '-f', 'null', '-'],
                         input=y.tobytes(), capture_output=True, check=True).stderr.decode()
    return max(float(line.split(' M:')[1].split()[0]) for line in log.splitlines() if ' M:' in line and 'S:' in line)

def normalize(x, target=-17.0, ceil_db=-3.4):
    """gain to the target loudness behind a look-ahead peak limiter (the ceiling leaves room for the mp3 overshoot)"""
    ceil, w = 10 ** (ceil_db / 20), int(.004 * SR) | 1
    gain = 10 ** ((target - loudness(x)) / 20)
    for _ in range(8):
        need = np.minimum(1.0, ceil / np.maximum(np.abs(x * gain), 1e-12))
        low = sliding_window_view(np.pad(need, w // 2, mode='edge'), w).min(axis=1)
        g = np.convolve(np.pad(low, w // 2, mode='edge'), np.ones(w) / w, 'valid')
        y = x * gain * np.minimum(g, need)
        miss = target - loudness(y)
        if abs(miss) < .15:
            break
        gain *= 10 ** (min(miss, 6) / 20)
    return y

def main():
    src, metal = Path(sys.argv[1]), Path(sys.argv[2])
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    for name, (take, longest) in TAKES.items():
        x = load(src / f'{take}.mp3' if take else metal)[:int(longest * SR)]
        tail = min(len(x), int(.08 * SR))
        x[-tail:] *= np.linspace(1, 0, tail)
        x = normalize(x)
        dest = OUT / f'fx-{name}.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', str(dest)],
                       input=x.astype(np.float32).tobytes(), check=True)
        y = load(dest)
        total += dest.stat().st_size
        print(f'{dest.name:14s} {len(y)/SR:5.2f}s peak {20*np.log10(np.abs(y).max()):6.2f} loud {loudness(y):6.2f} {dest.stat().st_size/1024:6.1f} KB')
    print(f'total {total/1024:.1f} KB')

if __name__ == '__main__':
    main()
