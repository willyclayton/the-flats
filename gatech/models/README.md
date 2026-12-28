# Blender models of the stadium

Drop a `.glb` here, add a line to `models.json`, and that model replaces the built-in stands for those years.

```json
[
  { "file": "1925.glb", "from": 1925, "to": 1947 },
  { "file": "2003.glb", "from": 2003, "field": true }
]
```

- `from`: first year shown. `to`: first year **not** shown. Leave `to` out for "until today".
- `field`: `true` if the model has its own field. Otherwise the app keeps its painted one.
- Optional fixes: `scale`, `turn` (degrees clockwise from above), `move` (`[east, up, south]` in metres).

## In Blender

- Units: **metres**, real size.
- Origin: **midfield, on the playing surface** (Z = 0) of that year's field.
- Axes: **+Y north, +X east, +Z up**. North Avenue is south (-Y), Techwood Drive is east (+X).
- Apply all transforms before exporting.
- Export: glTF Binary (`.glb`), "+Y Up" on, **compression (Draco) off**.
- Materials: Principled BSDF. Bake anything procedural to image textures.
- No ground, trees, neighbouring buildings, cameras or lights. The app has those.
- The ground falls away from the field, so carry outer walls and columns about 10 m below Z = 0.
- Budget for phones: about 500k triangles and 20 MB a file. Use real geometry for what is seen up close, textures for the rest.

## Measurements

From the pictures and surveys already read, in metres:

| What | Where |
| --- | --- |
| Every stand before 2003: front row, rows, tread, riser, years, source | `gatech/js/data/stadium.js` |
| The stands since 2003, as the 2018 lidar measured them | `STADIUM` in `gatech/js/data/history.js` |
| Dates, seats, materials, and where sources disagree | `evidence/grant-field/chronology.md` |
| Registered photographs and maps | `evidence/grant-field/rectified/`, `evidence/grant-field/img/` |

Those files use the map's frame: x east, z **south**, measured from Tech Tower. To get Blender
coordinates subtract midfield, then flip z: `X = x - cx`, `Y = -(z - cz)`.

| Years | Midfield (cx, cz) |
| --- | --- |
| to 1946 | 179, 24.7 (placed from texts, not measured) |
| 1947 to 2002 | 180.5, 24.7 for a file here. The field itself lies at 180.5, 21, so the goals of those years carry a `move` |
| 2003 on | 177.1, 14.45 |

Natural spans for a model: 1915, 1925, 1947, 1958, 1962, 1967, 1986, 2003.

Only replacement scenes hide the built-in stands and their game-day crowd.

## Additive kits

Set `"mode": "add"` for concurrent details that never replace a stand or suppress spectators. The optional `distance` is metres from `focus` (east, up, south relative to the kit origin). Only active years within that radius request a file. Loaded meshes stay cached. A kit's Z = 0 lies 0.3 m over the drawn field since 28 December 2026: what stands on the grass needs `"move": [0, -0.3, 0]`. Before 1947 the goalposts are `early.js`, so `goal-timber`, `goal-H` and `goal-H-1927` are not in the list. Replacement models take precedence. The additive path expects static linked meshes without animation. It batches shared primitives into InstancedMesh groups.

Run `blender -b -t 4 --python-exit-code 1 -P tools/stadium_detail.py` from the root to regenerate the kits, manifest and models/Grant-details.blend. Isolate one collection at a time in Blender, as the origins differ by era. Stamp after exporting.
