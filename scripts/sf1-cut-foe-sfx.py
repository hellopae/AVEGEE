#!/usr/bin/env python3
"""FB5-SF1: cut the CC0 monster sounds into audio/sfx/foe-<group>-<attack|hurt>-<A|B>.mp3

Sources are CC0 only (see audio/sfx/CREDITS.md). Each clip is one window <= 0.75 s taken from a source file,
8 ms fade in / 80 ms fade out, gain set so the clip's RMS is -24 dBFS (Yama's voice is about -20 dBFS), peak held <= -3 dBFS,
mono 44.1 kHz mp3 96 kbit/s.

  python3 scripts/sf1-cut-foe-sfx.py <dir with the downloaded sources>      # the dir layout is in SRC below
The downloads themselves are listed in audio/sfx/CREDITS.md (opengameart.org pages + direct file URLs)."""
import subprocess, sys
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / 'audio' / 'sfx'
SRC_DIR = Path(sys.argv[1])
TARGET_RMS_DB, PEAK_MAX_DB, MAX_LEN = -24.0, -3.0, 0.75
# name: (source file under SRC_DIR, region start s, region end s) - the window is placed on the loudest part of the region
SRC = {
    'foe-ghost-attack-A':  ('Ghostmonster sounds_0.mp3', 0.17, 1.84),
    'foe-ghost-attack-B':  ('Ghostmonster sounds_0.mp3', 3.35, 5.54),
    'foe-ghost-hurt-A':    ('Ghostmonster sounds_0.mp3', 6.19, 8.39),
    'foe-ghost-hurt-B':    ('Ghostmonster sounds_0.mp3', 9.90, 12.41),
    'foe-demon-attack-A':  ('Monster-Sounds-Volume-2/Monster-1.wav', 0, 0.75),
    'foe-demon-attack-B':  ('Monster-Sounds-Volume-2/Monster-3.wav', 0, 0.69),
    'foe-demon-hurt-A':    ('Monster-Sounds-Volume-2/Monster-4.wav', 0, 0.38),
    'foe-demon-hurt-B':    ('Monster-Sounds-Volume-2/Monster-7.wav', 0, 0.38),
    'foe-beast-attack-A':  ('monster-snarl-attack.ogg', 0.0, 1.22),
    'foe-beast-attack-B':  ('monster-snarls_0.ogg', 0.16, 3.53),
    'foe-beast-hurt-A':    ('dog-frieda-grunt-96khz-01.flac', 0, 0.58),
    'foe-beast-hurt-B':    ('wolf_monster_6.mp3', 0, 1.55),
    'foe-cyber-attack-A':  ('scifi/Audio/laserSmall_000.ogg', 0, 1),
    'foe-cyber-attack-B':  ('scifi/Audio/laserSmall_002.ogg', 0, 1),
    'foe-cyber-hurt-A':    ('scifi/Audio/impactMetal_000.ogg', 0, 1),
    'foe-cyber-hurt-B':    ('scifi/Audio/impactMetal_002.ogg', 0, 1),
    'foe-boss-attack-A':   ('troll-roars_0.ogg', 0.0, 1.17),
    'foe-boss-attack-B':   ('troll-roars_0.ogg', 3.60, 4.78),
    'foe-boss-hurt-A':     ('scrapped-troll-sounds.ogg', 0.0, 1.27),
    'foe-boss-hurt-B':     ('scrapped-troll-sounds.ogg', 4.10, 5.39),
}

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

def cut(x, a, b):
    seg = x[int(a * SR):int(min(b * SR, len(x)))]
    if len(seg) / SR <= MAX_LEN: return seg
    hop = int(.02 * SR); env = np.array([np.sqrt((seg[i:i + hop] ** 2).mean()) for i in range(0, len(seg) - hop, hop)])
    peak = int(np.argmax(env)) * hop
    start = max(0, min(peak - int(.12 * SR), len(seg) - int(MAX_LEN * SR)))
    return seg[start:start + int(MAX_LEN * SR)]

def db(v): return 20 * np.log10(max(v, 1e-9))

report = []
for name, (rel, a, b) in SRC.items():
    seg = cut(load(SRC_DIR / rel), a, b)
    seg = seg - seg.mean()
    n = len(seg); fi, fo = int(.008 * SR), int(.08 * SR)
    seg[:fi] *= np.linspace(0, 1, fi); seg[-fo:] *= np.linspace(1, 0, fo)
    gain = TARGET_RMS_DB - db(np.sqrt((seg ** 2).mean()))
    gain = min(gain, PEAK_MAX_DB - db(np.abs(seg).max()))      # never let the peak pass -3 dBFS (rms may then land a little under -24)
    seg = seg * 10 ** (gain / 20)
    tmp = OUT / (name + '.f32')
    tmp.write_bytes(seg.astype(np.float32).tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', str(tmp), '-c:a', 'libmp3lame', '-b:a', '96k', str(OUT / (name + '.mp3'))], check=True)
    tmp.unlink()
    report.append(f'{name:22s} {n / SR:4.2f}s rms {db(np.sqrt((seg ** 2).mean())):6.1f} dBFS peak {db(np.abs(seg).max()):5.1f} dBFS  <- {rel} [{a}-{b}]')
print('\n'.join(report))
