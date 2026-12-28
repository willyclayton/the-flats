# The numbers of a patch, picture against photograph: tone.py a.png x0,y0,x1,y1 photograph.jpg x0,y0,x1,y1
# Averages are taken in linear light: a patch of strong contrast has another mean when it is averaged as it stands on the screen.
import sys
from PIL import Image
lin = [(v / 255 / 12.92 if v < 11 else ((v / 255 + .055) / 1.055) ** 2.4) for v in range(256)]
back = lambda v: round(255 * (v * 12.92 if v < .0031308 else 1.055 * v ** (1 / 2.4) - .055))
for f, box in zip(sys.argv[1::2], sys.argv[2::2]):
    px = list(Image.open(f).convert('RGB').crop(tuple(map(int, box.split(',')))).getdata()); n = len(px)
    y = sorted(.2126 * r + .7152 * g + .0722 * b for r, g, b in px); m = sum(y) / n
    print(f, 'colour', [back(sum(lin[p[i]] for p in px) / n) for i in range(3)], 'mean %.0f spread %.0f darkest 5%% %.0f brightest 5%% %.0f under 30: %.1f%%' % (m, (sum((v - m) ** 2 for v in y) / n) ** .5, y[n // 20], y[-1 - n // 20], 100 * sum(v < 30 for v in y) / n))
