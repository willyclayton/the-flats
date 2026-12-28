# tools/measure: reading a place off the survey and the aerials

Small tools that know nothing about this stadium. Copy the folder and `tools/aerial_crop.py`, change `place.json`, and they work for another place.
Python 3 with numpy, scipy and Pillow; `lidar_get.py` also needs `laspy[lazrs]`. Each says how it is called at its top.

| Tool | Answers |
|---|---|
| `lidar_get.py` | gets the raw points of a rectangle (free, no key) |
| `height_map.py` | what lies how high, all over a yard, on one picture with figures |
| `section.py` | the rake of a stand, a stair, a wall, a ramp: height every 0.45 m along a line |
| `aerial.py grid` | where a thing's corners are, to about 0.2 m |
| `aerial.py rows` | does a fitted front line, moved out row by row, fall on the rows in the picture? |
| `aerial.py pitch` | how deep a row, a slab or a stall is |
| `aerial.py years` | from which year something stands there: one place in every year, on one sheet |
| `aerial.py beside` | aerial and render from straight above: the last check of every year |
| `photo.py lens`, `beside` | a photograph's angle of view from its EXIF (read it before fitting the camera); the photograph beside and over the render |
| `sun.py` | the sun's place by date and hour, to date a photograph or light a render like it |

Beside these: `tools/photofit.py` (the camera of a photograph), `tools/aerial_crop.py` (registered aerials of one county; another county has another address),
and in `shared/render/tools/` `shoot.cjs` (render from a solved camera), `which_mesh.js` (which mesh a pixel shows), `cost.cjs` (time and memory).
