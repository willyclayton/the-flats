#!/usr/bin/env python3
"""The survey's points of a rectangle as a coloured height map: hillshade, a figure every few metres, a grid.

  python3 height_map.py pts.npy out.png x0 z0 x1 z1 px_per_m [ground|last|all] [step]      (needs numpy, scipy, Pillow)

`ground` takes class 2 only, `last` the last returns: raised decks, ramps and bridges are often class 6 (building), and rows of seats partly
class 2, so look at both. Dark = no point within 2.5 m: nothing is known there.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

src, out, (x0, z0, x1, z1, s) = sys.argv[1], sys.argv[2], map(float, sys.argv[3:8])
kind, step = (sys.argv[8] if len(sys.argv) > 8 else 'ground'), float(sys.argv[9]) if len(sys.argv) > 9 else 4
P = np.load(src); P = P[(P[:, 0] >= x0) & (P[:, 0] < x1) & (P[:, 2] >= z0) & (P[:, 2] < z1)]
if kind == 'ground': P = P[P[:, 3] == 2]
elif kind == 'last': P = P[P[:, 4] == P[:, 5]]
r = 0.5; nx, nz = int((x1 - x0) / r), int((z1 - z0) / r)
i, j = ((P[:, 0] - x0) / r).astype(int), ((P[:, 2] - z0) / r).astype(int); ok = (i < nx) & (j < nz)
k, y = (j * nx + i)[ok], P[ok, 1]; o = np.lexsort((y, k)); k, y = k[o], y[o]
u, a, c = np.unique(k, return_index=True, return_counts=True)
G = np.full(nx * nz, np.nan); G[u] = y[a + c // 2]; G = G.reshape(nz, nx)          # the middle height of each cell
d, near = ndi.distance_transform_edt(np.isnan(G), return_indices=True); F = G[tuple(near)]
lo, hi = np.nanpercentile(G, 2), np.nanpercentile(G, 98); t = np.clip((F - lo) / max(hi - lo, 1e-6), 0, 1)
cm = np.array([[30, 30, 120], [30, 120, 200], [40, 190, 160], [120, 210, 80], [240, 220, 60], [240, 130, 40], [190, 30, 40]], float)
q = t * (len(cm) - 1); n = np.clip(q.astype(int), 0, len(cm) - 2); f = (q - n)[..., None]; C = cm[n] * (1 - f) + cm[n + 1] * f
gz, gx = np.gradient(F, r); C = np.clip(C * np.clip(1 - 0.45 * (gx + gz), 0.35, 1.5)[..., None], 0, 255); C[d > 5] *= 0.35
im = Image.fromarray(C.astype(np.uint8)).resize((int((x1 - x0) * s), int((z1 - z0) * s)), 0); D = ImageDraw.Draw(im)
for x in np.arange(np.ceil(x0 / step) * step, x1, step):
    for z in np.arange(np.ceil(z0 / step) * step, z1, step):
        m = (abs(P[:, 0] - x) < 0.8) & (abs(P[:, 2] - z) < 0.8)
        if m.sum() > 1: D.text(((x - x0) * s - 12, (z - z0) * s - 5), '%.1f' % np.median(P[m, 1]), fill=(0, 0, 0))
for x in np.arange(np.ceil(x0 / 10) * 10, x1, 10): D.line([((x - x0) * s, 0), ((x - x0) * s, im.size[1])], fill='white'); D.text(((x - x0) * s + 2, 1), '%d' % x, fill='white')
for z in np.arange(np.ceil(z0 / 10) * 10, z1, 10): D.line([(0, (z - z0) * s), (im.size[0], (z - z0) * s)], fill='white'); D.text((2, (z - z0) * s + 1), '%d' % z, fill='white')
im.save(out); print('heights %.2f to %.2f' % (lo, hi), im.size)
