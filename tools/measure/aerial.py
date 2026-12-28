#!/usr/bin/env python3
"""Reading and checking on registered aerials (the crops of tools/aerial_crop.py: <year>_<x0>_<z0>_<x1>_<z1>_<res>.png). Needs numpy, scipy, Pillow.

  aerial.py grid  crop.png out.png px_per_m x0,z0,x1,z1 ["x,z x,z ..." ...]      enlarged, a red cross every 5 m, lines laid over it
  aerial.py rows  crop.png out.png px_per_m x0,z0,x1,z1 "x,z x,z ..." from:step:to   a bent front line moved outward row by row (minus: other side)
  aerial.py pitch crop.png x0,z0 x1,z1 width      the spacing of rows, joints or stalls along a line, and where the dark lines are
  aerial.py years out.png columns px_per_m x0,z0,x1,z1 crop.png crop.png ...      one place in many years on one sheet: dates everything at once
  aerial.py beside crop.png render.png out.png px_per_m x0,z0,x1,z1 cx,cz fov distance      photograph | render from straight above
"""
import math, os, re, sys
import numpy as np
from PIL import Image, ImageDraw


def box(a): return [float(v) for v in a.split(',')]
def line(a): return [tuple(box(p)) for p in a.split()]


def bounds(path):
    m = re.search(r'(\d{4})_([-\d.]+)_([-\d.]+)_([-\d.]+)_([-\d.]+)_([\d.]+)\.png$', os.path.basename(path))
    if not m: sys.exit(f'{path}: its name does not say its bounds')
    return m[1], [float(m[i]) for i in range(2, 6)]


def cut(path, b, s):
    im = Image.open(path).convert('RGB'); _, g = bounds(path); q = im.size[0] / (g[2] - g[0])
    return im.crop([round((b[0] - g[0]) * q), round((b[1] - g[1]) * q), round((b[2] - g[0]) * q), round((b[3] - g[1]) * q)]).resize((int((b[2] - b[0]) * s), int((b[3] - b[1]) * s)), Image.BICUBIC)


def moved(P, d):
    """the line moved d outward, its corners mitred"""
    N = [((c[1] - a[1]) / math.dist(a, c), -(c[0] - a[0]) / math.dist(a, c)) for a, c in zip(P, P[1:])]; out = []
    for i, p in enumerate(P):
        a, c = N[max(i - 1, 0)], N[min(i, len(N) - 1)]; m = (a[0] + c[0], a[1] + c[1]); k = 2 / (m[0] ** 2 + m[1] ** 2)
        out.append((p[0] + m[0] * k * d, p[1] + m[1] * k * d))
    return out


def grid(src, out, s, b, lines):
    s, b = float(s), box(b); im = cut(src, b, s); d = ImageDraw.Draw(im)
    for x in range(5 * math.ceil(b[0] / 5), int(b[2]) + 1, 5):
        for z in range(5 * math.ceil(b[1] / 5), int(b[3]) + 1, 5):
            u, v = (x - b[0]) * s, (z - b[1]) * s; d.line([(u - 6, v), (u + 6, v)], fill=(255, 40, 40)); d.line([(u, v - 6), (u, v + 6)], fill=(255, 40, 40)); d.text((u + 3, v + 2), f'{x},{z}', fill=(255, 40, 40))
    for l in lines: d.line([((x - b[0]) * s, (z - b[1]) * s) for x, z in l], fill=(0, 200, 255))
    im.save(out)


def pitch(src, a, c, width):
    from scipy.ndimage import gaussian_filter1d, map_coordinates
    _, g = bounds(src); A = np.asarray(Image.open(src).convert('L')).astype(float); q = A.shape[1] / (g[2] - g[0]); a, c = np.array(box(a)), np.array(box(c)); L = math.dist(a, c); t = (c - a) / L
    S, O = np.meshgrid(np.arange(0, L, 0.05), np.arange(-float(width) / 2, float(width) / 2, 0.1), indexing='ij')
    X, Z = a[0] + S * t[0] - O * t[1], a[1] + S * t[1] + O * t[0]; v = map_coordinates(A, [(Z - g[1]) * q - .5, (X - g[0]) * q - .5], order=1).mean(1); h = v - gaussian_filter1d(v, 20)
    F = abs(np.fft.rfft(h * np.hanning(len(h)), 8192)); f = np.fft.rfftfreq(8192, 0.05); F[(f < 0.1) | (f > 2)] = 0
    print('spacing %.3f m' % (1 / f[F.argmax()])); print('dark at', ' '.join('%.2f' % (i * 0.05) for i in range(1, len(h) - 1) if h[i] < h[i - 1] and h[i] <= h[i + 1] and h[i] < -3))


def years(out, cols, s, b, files):
    cols, s, b = int(cols), float(s), box(b); ims = []
    for f in files:
        im = cut(f, b, s); d = ImageDraw.Draw(im)
        for x in range(5 * math.ceil(b[0] / 5), int(b[2]) + 1, 5): d.line([((x - b[0]) * s, 0), ((x - b[0]) * s, im.size[1] if x % 10 == 0 else 8)], fill=(255, 0, 0)); d.text(((x - b[0]) * s + 2, 1), str(x), fill=(255, 255, 0))
        for z in range(5 * math.ceil(b[1] / 5), int(b[3]) + 1, 5): d.line([(0, (z - b[1]) * s), (im.size[0] if z % 10 == 0 else 8, (z - b[1]) * s)], fill=(255, 0, 0)); d.text((2, (z - b[1]) * s + 1), str(z), fill=(255, 255, 0))
        d.text((im.size[0] / 2, 2), bounds(f)[0], fill=(0, 255, 255)); ims.append(im)
    W, H = ims[0].size; S = Image.new('RGB', (W * cols, H * -(-len(ims) // cols)))
    for n, im in enumerate(ims): S.paste(im, (W * (n % cols), H * (n // cols)))
    S.save(out)


def beside(src, shot, out, s, b, c, fov, dist):
    s, b, (cx, cz) = float(s), box(b), box(c); R = Image.open(shot).convert('RGB'); W, H = R.size; k = H / (2 * float(dist) * math.tan(math.radians(float(fov) / 2)))
    P = cut(src, b, s); R = R.crop([int(v) for v in (W / 2 + (b[0] - cx) * k, H / 2 + (b[1] - cz) * k, W / 2 + (b[2] - cx) * k, H / 2 + (b[3] - cz) * k)]).resize(P.size)
    O = Image.new('RGB', (2 * P.size[0] + 10, P.size[1])); O.paste(P, (0, 0)); O.paste(R, (P.size[0] + 10, 0)); O.save(out)


a = sys.argv[2:]; what = sys.argv[1] if len(sys.argv) > 1 else ''
if what == 'grid': grid(*a[:4], [line(l) for l in a[4:]])
elif what == 'rows':
    lo, st, hi = map(float, a[5].split(':')); grid(*a[:4], [moved(line(a[4]), lo + st * i) for i in range(int(abs((hi - lo) / st) + 1.001))])
elif what == 'pitch': pitch(*a)
elif what == 'years': years(*a[:4], a[4:])
elif what == 'beside': beside(*a)
else: print(__doc__)
