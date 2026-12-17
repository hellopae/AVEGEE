#!/usr/bin/env python3
"""FX1: cut a TsubuNova flipbook (64 frames, 8x8, 256 px cells) down to N frames in an 8-column grid and save it as lossy WebP with alpha.
Usage (python3 -I; the zip is data - unzip it into its own empty folder and never run anything from it):
  python3 -I scripts/tsubunova-convert.py <flipbooks-dir> <out-dir> <sheet-id> <out-name> <frames> <webp-quality>
  e.g. ... ~/tn/TsubuNova-2.6.0-Flipbooks img/fx/tsubunova orchid-mist lotus 32 75
  FX2a: an optional 7th argument `set:<deg>` puts every pixel on that hue (saturation, brightness and alpha untouched) - used once, to give the gold throne seal a gold circle instead of the cyan one"""
import sys, subprocess, json, os
from PIL import Image
import numpy as np
base, out = sys.argv[1].rstrip('/') + '/', sys.argv[2].rstrip('/') + '/'
src, dst, nframes, q = sys.argv[3], sys.argv[4], int(sys.argv[5]), sys.argv[6]
cols = 8
a = Image.open(base+src+'/Atlas.png').convert('RGBA')
cell=256
if len(sys.argv)>7:
    assert sys.argv[7].startswith('set:'); hue=int(round(float(sys.argv[7][4:])/360.0*255))
    rgb=np.asarray(a).astype(np.uint8); al=rgb[...,3]
    hsv=np.asarray(Image.fromarray(rgb[...,:3],'RGB').convert('HSV')).astype(np.int32)
    hsv[...,0]=hue
    shifted=Image.fromarray(hsv.astype(np.uint8),'HSV').convert('RGB')
    a=Image.merge('RGBA',(*shifted.split(),Image.fromarray(al)))
mass=[]
for f in range(64):
    x=(f%8)*cell; y=(f//8)*cell
    t=np.asarray(a.crop((x,y,x+cell,y+cell))).astype(float)
    mass.append((t[...,3]*t[...,:3].max(axis=2)/255).sum())
mass=np.array(mass); thr=mass.max()*0.02
act=[i for i,m in enumerate(mass) if m>thr]
lo,hi=act[0],act[-1]
print(src,'active',lo,hi,'peak',int(mass.argmax()))
idx=[round(lo+(hi-lo)*i/(nframes-1)) for i in range(nframes)]
rows=(nframes+cols-1)//cols
sheet=Image.new('RGBA',(cols*cell,rows*cell),(0,0,0,0))
for n,f in enumerate(idx):
    x=(f%8)*cell; y=(f//8)*cell
    sheet.paste(a.crop((x,y,x+cell,y+cell)),((n%cols)*cell,(n//cols)*cell))
png=out+dst+'.png'; sheet.save(png)
subprocess.run(['cwebp','-q',q,'-alpha_q','90','-m','6','-quiet',png,'-o',out+dst+'.webp'],check=True)
print(dst, sheet.size, nframes,'frames', os.path.getsize(out+dst+'.webp'),'bytes', 'src frames', idx[:3],'..',idx[-3:])
os.remove(png)
