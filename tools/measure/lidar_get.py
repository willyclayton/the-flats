#!/usr/bin/env python3
"""The survey's raw points of one rectangle, from the public USGS bucket, as one numpy file.

  python lidar_get.py out.npy x0 z0 x1 z1      (metres in the frame of place.json; needs numpy and laspy[lazrs])

Columns: x, height, z, class, return number, number of returns, survey (0, 1, ... in place.json's order), intensity.
Only the tiles over the rectangle are fetched (they stay beside out.npy). Names of surveys: usgs.entwine.io.
"""
import concurrent.futures as cf, json, math, os, subprocess, sys
import numpy as np

P = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'place.json')))
B, UA, R = 'https://s3-us-west-2.amazonaws.com/usgs-lidar-public', '3d-spots-history-tool/1.0 (static map research; generic client)', 6378137.0
MLAT, MLON = P['metres_per_degree_lat'], 111319.5 * math.cos(math.radians(P['lat0']))


def merc(lon, lat): return math.radians(lon) * R, math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) * R


def get(url, out=None):
    for _ in range(4):
        r = subprocess.run(['curl', '-sS', '--fail', '-m', '300', '-A', UA, url] + (['-o', out] if out else []), capture_output=True, text=not out)
        if r.returncode == 0: return out or r.stdout
    sys.exit(f'could not fetch {url}: {r.stderr}')


def main():
    import laspy
    out, (X0, Z0, X1, Z1) = sys.argv[1], map(float, sys.argv[2:6])
    a, b = merc(P['lon0'] + X0 / MLON, P['lat0'] - Z1 / MLAT), merc(P['lon0'] + X1 / MLON, P['lat0'] - Z0 / MLAT)
    parts = []
    for n, name in enumerate(P['lidar']):
        bb = json.loads(get(f'{B}/{name}/ept.json'))['bounds']

        def hit(key):
            d, x, y, _ = map(int, key.split('-')); s = (bb[3] - bb[0]) / 2 ** d
            return bb[0] + x * s < b[0] and bb[0] + (x + 1) * s > a[0] and bb[1] + y * s < b[1] and bb[1] + (y + 1) * s > a[1]
        found, todo = [], ['0-0-0-0']
        while todo:
            for k, c in json.loads(get(f'{B}/{name}/ept-hierarchy/{todo.pop()}.json')).items():
                if hit(k):
                    if c == -1: todo.append(k)
                    elif c > 0: found.append(k)
        folder = os.path.join(os.path.dirname(os.path.abspath(out)), name); os.makedirs(folder, exist_ok=True)
        files = [f'{folder}/{k}.laz' for k in found]
        with cf.ThreadPoolExecutor(6) as ex: list(ex.map(lambda k: os.path.exists(f'{folder}/{k}.laz') or get(f'{B}/{name}/ept-data/{k}.laz', f'{folder}/{k}.laz'), found))
        for f in files:
            l = laspy.read(f); lon = np.degrees(np.asarray(l.x) / R); lat = np.degrees(2 * np.arctan(np.exp(np.asarray(l.y) / R)) - math.pi / 2)
            x, z = (lon - P['lon0']) * MLON, (P['lat0'] - lat) * MLAT; ok = (x > X0) & (x < X1) & (z > Z0) & (z < Z1)
            parts.append(np.c_[x[ok], np.asarray(l.z)[ok] - P['h0'], z[ok], np.asarray(l.classification)[ok], np.asarray(l.return_number)[ok], np.asarray(l.number_of_returns)[ok], np.full(ok.sum(), n), np.asarray(l.intensity)[ok]])
    pts = np.concatenate(parts).astype(np.float32); np.save(out, pts); print(pts.shape, pts.min(0), pts.max(0))


main()
