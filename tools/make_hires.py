#!/usr/bin/env python3
"""Turns the enlarged drawings (PNG, twice the size, made with Real-ESRGAN) into assets/hi/<name>.webp and writes js/hiart.js.
Run: python3 tools/make_hires.py <folder with the enlarged PNGs>"""
import sys, os, glob
from PIL import Image
src = sys.argv[1]; root = os.path.join(os.path.dirname(__file__), '..'); names = []
for p in sorted(glob.glob(src + '/**/*.png', recursive=True)):
    n = os.path.relpath(p, src)[:-4]; orig = [e for e in ('png', 'webp') if os.path.exists(f'{root}/assets/{n}.{e}')]
    if not orig: continue
    o = f'{root}/assets/hi/{n}.webp'; os.makedirs(os.path.dirname(o), exist_ok=True)
    if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(p): Image.open(p).save(o, quality=84, alpha_quality=90, method=4)
    names.append(f'assets/{n}.{orig[0]}')
open(f'{root}/js/hiart.js', 'w').write('// Written by tools/make_hires.py. Do not edit by hand.\nexport const HI_ART = new Set([\n' + ',\n'.join(f'"{n}"' for n in names) + '\n]);\n')
print(len(names), 'pictures', round(sum(os.path.getsize(p) for p in glob.glob(f'{root}/assets/hi/**/*.webp', recursive=True)) / 1e6, 1), 'MB')
