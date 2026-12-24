# The Flats

**Bobby Dodd Stadium at Grant Field, year by year.**

Georgia Tech's football stadium in 3D in any year from 1905 to today: every stand as it was added,
rebuilt or torn down, the buildings on its block, and Downtown and Midtown behind it as scenery.

A static site with no build step: plain ES modules, with three.js r170 vendored. Run it with
`python3 -m http.server` and open `http://localhost:8000/`. Links: `?year=1950`, `?at=stands`, `?at=field`, `?night`, `?crowd`.

Open the [Blender stadium model](models/Bobby-Dodd.blend) and use the frame number as the year.
It opens in 2023. See the [architecture notes](evidence/grant-field/architecture.md) for sources,
uncertainties and instructions for rebuilding the model from the browser geometry.

## Replacing an era with a Blender model

The stands are drawn by the app's own code, and `models/Bobby-Dodd.blend` is generated from it. To use a
hand-made model for some years instead, put a `.glb` in `gatech/models/` and add a line to `models.json`. Scale, origin, export settings and measurements: **[gatech/models/README.md](gatech/models/README.md)**.

## Where things are

| | |
| --- | --- |
| `gatech/js/data/stadium.js` | every stand before 2003, piece by piece, with its source |
| `gatech/js/data/history.js` | the stands since 2003 (`STADIUM`), the block's buildings and streets |
| `gatech/js/stadium.js`, `landmarks.js` | draw them |
| `gatech/js/models.js` | loads the Blender models |
| `gatech/js/data/site.js` | the clock's range, milestones, the stadium's names and seats by year |
| `gatech/js/data/scope.js` | what is on the block, what counts as skyline |
| `gatech/js/explore.js` | what the visitor presses: the years, a seat, the field |
| `gatech/js/cutout.js` | the stadium as a model on its plinth |
| `gatech/js/compare.js`, `photos.js` | two years side by side; the photographs |
| `evidence/grant-field/` | the research: chronology, photographs, registered maps |
| `docs/look.md` | the light, the sky, night games and the city, and where to change them |
| `docs/` | also how the shapes and dates were worked out |
| `tests/` | headless checks |

Run `python3 tools/stamp.py gatech` before every commit that touches code, styles, data or models.

Cut from [gatech-history](https://github.com/willyclayton/gatech-history) (the whole campus) on
23 December 2026. That repository has the campus, its yearbook and the tools that built the map data.
