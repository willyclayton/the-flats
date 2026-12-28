# Movement judged as stick figures, a sheet of moments, in a second or two: sticks.py in.json out.png <turn deg> <height deg> <pixels to a unit> <columns>
# in.json: { "bones": [["hips","chest",0.22], ...  (thickness)], "up": "y", "frames": [ { "t": 0.0, "men": [ { "id": "qb", "col": [200,60,50], "at": { "hips": [x,y,z], ... } } ] } ] }
# Each moment follows the first man's hips. Look here before the full picture: a pose that is wrong is wrong as sticks.
import json, sys, math
from PIL import Image, ImageDraw
d = json.load(open(sys.argv[1])); az, el, k, cols = math.radians(float(sys.argv[3])), math.radians(float(sys.argv[4])), float(sys.argv[5]), int(sys.argv[6]); W, H = 430, 330
F = d['frames']; im = Image.new('RGB', (W * cols, H * -(-len(F) // cols)))
for i, f in enumerate(F):
    t = Image.new('RGB', (W, H), (104, 132, 88)); g = ImageDraw.Draw(t); c = f['men'][0]['at']['hips']
    def pr(p):
        x, y, z = p[0] - c[0], p[1], p[2] - c[2]; u, v = x * math.cos(az) - z * math.sin(az), x * math.sin(az) + z * math.cos(az)
        return W / 2 + u * k, H * .72 - (y * math.cos(el) + v * math.sin(el)) * k, v
    for m in sorted(f['men'], key=lambda m: -pr(m['at']['hips'])[2]):
        q = {b: pr(p) for b, p in m['at'].items()}
        for a, b, w in sorted(d['bones'], key=lambda s: -(q[s[0]][2] + q[s[1]][2])):
            col = tuple(int(v * (.6 if a.endswith('R') or b.endswith('R') else 1)) for v in m['col'])
            g.line([q[a][:2], q[b][:2]], fill=(0, 0, 0), width=int(w * k) + 2); g.line([q[a][:2], q[b][:2]], fill=col, width=max(1, int(w * k)))
        g.text((q['hips'][0] - 8, H * .72 + 6), m['id'], fill=(0, 0, 0))
    g.text((4, 4), '%.2f' % f['t'], fill=(255, 255, 255)); im.paste(t, (W * (i % cols), H * (i // cols)))
im.save(sys.argv[2])
