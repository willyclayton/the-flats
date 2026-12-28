#!/usr/bin/env python3
"""A section through the survey: the middle height every 0.45 m along a normal. The quickest way to a stand's rake, a stair, a wall, a ramp.

  python3 section.py pts.npy "x,z" "nx,nz" half_width from to [zero] [step]      (needs numpy)

Starts at x,z, goes along nx,nz, takes the points within half_width of that line; zero is taken off every height (the field's, say).
A stand: 1.2 m wide between two aisles. A dash = fewer than three points: do not fill it in by eye.
"""
import sys
import numpy as np

P = np.load(sys.argv[1]); P = P[P[:, 4] == P[:, 5]]
o, n = (np.array([float(v) for v in a.split(',')]) for a in sys.argv[2:4]); n /= np.hypot(*n); w, d0, d1 = map(float, sys.argv[4:7])
zero, r = float(sys.argv[7]) if len(sys.argv) > 7 else 0, float(sys.argv[8]) if len(sys.argv) > 8 else 0.45
q = P[:, [0, 2]] - o; d, s = q @ n, q @ np.array([-n[1], n[0]]); m = (abs(s) < w) & (d > d0) & (d < d1); d, h = d[m], P[m, 1] - zero
for k in range(int(np.floor(d0 / r)), int(np.floor(d1 / r))):
    c = np.floor(d / r) == k; print('%6.1f  %s' % ((k + 0.5) * r, '%6.2f  %d' % (np.median(h[c]), c.sum()) if c.sum() > 2 else '     -'))
