#!/usr/bin/env python3
"""Where the sun stood, in the frame of place.json: to date a photograph by its shadows, or to light a render like it.

  python3 sun.py month day [hour ...]      (local standard time; altitude and azimuth in degrees, azimuth clockwise from north)
"""
import json, math, os, sys
from datetime import date

P = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'place.json')))


def solar(day, hour, lat=P['lat0'], lon=P['lon0'], tz=P['timezone']):
    b = 2 * math.pi * (day - 81) / 364; eot = 9.87 * math.sin(2 * b) - 7.53 * math.cos(b) - 1.5 * math.sin(b)
    dec = math.radians(23.45) * math.sin(2 * math.pi * (284 + day) / 365); la = math.radians(lat); H = math.radians(15 * (hour + (lon - 15 * tz) / 15 + eot / 60 - 12))
    return math.degrees(math.asin(math.sin(la) * math.sin(dec) + math.cos(la) * math.cos(dec) * math.cos(H))), math.degrees(math.atan2(-math.sin(H), math.tan(dec) * math.cos(la) - math.sin(la) * math.cos(H))) % 360


if __name__ == '__main__':
    d = date(2001, int(sys.argv[1]), int(sys.argv[2])).timetuple().tm_yday
    for h in map(float, sys.argv[3:] or range(8, 18)): print('%5.2f h  altitude %5.1f  azimuth %5.1f' % (h, *solar(d, h)))
