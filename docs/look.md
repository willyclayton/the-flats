# The look: light, sky and the city round the stadium

What makes the picture, and where to change it. The stadium itself is in
`evidence/grant-field/architecture.md`.

| What | Where |
| --- | --- |
| The day's sky, low sun, dusk and night | `shared/engine/sky.js`: `TWILIGHT` |
| How strong and how warm the sun is by its height | `shared/engine/sky.js`: `apply()` |
| Clouds, and the rose light on them after sunset | `gatech/js/clouds.js` |
| Haze, and the tone curve | `shared/engine/atmosphere.js` |
| Contact shade, glow, exposure, sun shafts, colour grade | `shared/engine/post.js` |
| How much sky each place sees; the wide shadows | `shared/engine/light.js`, `skyvis.js` |
| Walls, glass, rooms and lit windows | `gatech/js/buildings.js`: the facade shader |
| The light on the field at a night game | `gatech/js/main.js`: `this.floods` |
| The light on the crowd at a night game | `gatech/js/floodlight.js` |
| The flares at the lamps and the lit haze | `gatech/js/floodglow.js` |
| The ground's colours, worn edges, lots and lawns by year | `gatech/js/ground.js`: `ALBEDO`; its heights: `tools/gen_ground.py` |
| Streets, kerbs, crossings, corners, the clay streets before paving | `gatech/js/roads.js` |
| Trees near, their stand-ins, planted woods | `gatech/js/trees.js`, `shared/render/standins.js`, `woods.js` |
| Which buildings are Downtown and Midtown | `gatech/js/data/scope.js`: `SKY_MIN`, `onSkyline` |

## Rules

- Everything is linear light until the end of `post.js`. Colours in the sky and the lights are not
  screen colours: judge them on the finished picture, not by their numbers.
- The sky lights the scene. `twilight()` runs in the sky you see and in the one that makes the
  environment map and the haze, so a change there moves all three.
- The eye adapts (`post.js`), so doubling a light does not double what you see.
- The city's glow at night and the number of stars go by the year, by rule. No record of either is used.

## The evening of 23 December 2026

- **Dusk.** The day's formula turned brown and then black as the sun set. It now goes gold, rose,
  blue and night, by the sun's height and the direction looked in.
- **Golden hour.** A stronger low sun, gold along the horizon, a warmer grade.
- **Night games.** The floodlight is about four times as strong and ends at the stands' backs. Each
  bank has a flare, found from whatever carries the lamps' material in that year, so new lamps get one
  by themselves (`landmarks.js` must list the material in `litMats`).
- **Windows.** Lit rooms differ in colour and strength; offices are whiter than homes. Far curtain
  walls catch the sky pane by pane.
- **The city.** Real footprints of 9 m and up fill the ground between the towers (1,756 buildings; it
  was 387). The survey's roof detail is kept only from 25 m. On a phone the opening view draws as many
  triangles as before (about 695 thousand).

## The veil (25 December 2026)

- From outside the stadium stands in its real city at the end of an afternoon (17:12 on 26 September, 16:36 until 27 December 2026; a year with a documented
  game keeps that game's hour). The haze begins at the edge of its block (`EDGE`), lies low, and only the skyline rises out of it,
  so nothing beyond competes with the stadium. It replaced the cut-out on a plain backdrop, which had no sky, no bounce
  light and a fixed exposure: its shade was black.
- `veil` in `shared/engine/atmosphere.js` (its reach and height in `CONFIG.atmosphere`, `main.js`); how much of it by `cutout.js`.
  The amount travels in the whole part of the fog's density, in eighths, so no material needs another uniform.
- Its colour is a cool blue grey with little of the sun's own (26 December 2026; it was a pale beige that hid the stadium's edges and the gold type).
- From a seat nobody sits within 1.7 m straight ahead (`choose`, `crowd.js`): a head there hides the field.
- Going to a seat or the field the veil lifts. The camera is held to the stadium as before (`clampTarget`).
- A game is on when one arrives (not with `?still=1`). The type is white in every view.

- **Changed on 28 December 2026.** From above it looked like fog on the ground. The layer is now some 120 m deep with a soft top (`h`, `soft`, `fade`), bluer (`tint`), with less of the sun in it; the town's
  buildings on the ground drawn round the block are back (302, `near` in `scope.js`; from gatech-history c8cf21b by `tools/add_near.mjs`: shapes and years, no names), and beyond `AROUND` stand planted trees
  (`trees.js`, `shared/render/woods.js`), scenery by rule and not a record of any tree.

## Worn concrete, steel and grass (25 December 2026)

- `finish()` in `grantFinish.js` gives stone and steel broad stains, uneven gloss and a slight relief from one pattern; board marks are
  for cast concrete and timber only. Brick is drawn in courses of 67.7 mm that fade out before they shimmer (`concourse.js`).
- The dark behind the arcade is a shader that draws the passage behind it (`BACK.arcade` in `stadium.js`).
- The grass colour is matched to photographs of 2005-08 and 2016-18, through their solved cameras.
- The picture's own curve (the end of `post.js`) sets black and white where photographs have them; `SKY_SEEN` (`sky.js`) deepens
  the sky one sees and leaves the light it gives alone; a low sun leaves more of the light to the sky.
- `tests/photo_match.js` draws through `app.draw()` and hides the page's mist (`#app::after`), which once made every match look milky.
- The field's lines, wear and borders are worked out in the paint's shader, by year (`FIELD` in `fieldPaint.js`); its canvas holds only letters and marks.
- `boards.js` is what the boards show from 2009; `sideline.js` the sidelines on a game day, and says which of it is illustrative.

## Checking a change

Look at six times: midday, an hour before sunset, sunset, half an hour after it, a night game, and
late night without one. Look toward the sun and away from it, and at 1930 as well as today. With
`?still=1`, in the console or `tests/probe.js`:

```js
app.cut.open(true, true); app.setTime(app.sky.dayInfo().set + 0.4);
```

## Not done

- No rain or wet streets, and no lens effects beyond the flares.
- The floodlight is one light without shadows: a player or a railing casts none at night.
- The land west and north of the block is trees and grass on purpose: the campus was cut.

## The people close to (26 December 2026)

- Hard-edged patches of light on shirts were the sky grid (`skyvis.js`): three.js r170 drops the filter given to a 3D target, so the light changed
  by whole cells, over the whole stadium. Set on the texture itself.
- `humans.js`, in the shader, no new files: creases (`lies`, `bent`), the scalp in the hair's colour to a ragged line, strands and less shine on hair,
  a cap's seams, button and strap, block letters (`prints`) in navy, gold or white. The trousers' waist is drawn in: it came through the hems.
- About 5% more work for a resting picture from a seat (software renderer, 390 px).

## The crowd at a night game (26 December 2026)

- The one light over midfield left every back black and burnt the benches white. People are now lit by the year's own banks (`floodlight.js`; where they
  stand comes from `floodglow.js`, eight at most), the field's glow and a little from all round; the light over midfield falls to 0.3 off the field.
  The strengths are by eye. Players keep their own (`players.js`). About 2% more work from a seat at night (software renderer).

## The far view on a phone (26 December 2026)

- The owner found it "extremely slow" while `?bench=hold` said 30 a second: the page itself turned the model slowly, at the start and while the years played, so the
  kept picture (`keepStill`) was never used, and the bench holds the camera still. On a phone the model now stands still until it is turned. Never let the page itself move a phone's camera.
- The sky's light (`skyvis.js`, some forty frames) and the horizon's colour each ask for one new picture when they are done (`light` in `keepStill`), not one a frame meanwhile.
- The horizon is read back without waiting (`lazy` in `sky.js`): the wait was up to half a second a year. While the years play the weather of each year's game is left out.
- Full trees to 150-190 m, their stand-ins beyond (320-410 before); a cell's full trees are sent by the box of their feet. Triangles at 1967 from outside: 2.28 to 1.45 million with the shadows.

## The map cut to the stadium's surroundings (27 December 2026)

- The owner: "map could literally be the stadium and the surrounding blocks", nothing "you can't see from the stadium seats". `tools/seen_from_seats.js` tests what shows from
  20 seats, the field and ten places on the streets in seven years; `tools/trim_near.mjs` cut the data by it: 3,482 building records to 685. Beyond `AROUND` (`data/scope.js`) only the
  135 buildings that rise over the stands stay (`data/skyline.js`; it also keeps each building's tint as it was).
- Ground, streets, trees, cars and walkers end at `AROUND`; the far ring (`far.png`) goes on to the horizon.
- From a seat or the field the trees are all stand-ins (`LOD.inside`, `cells.js`), and the grass blades, and low down the walkers, are not drawn: the stands hide them.
  The walkers' full figures were 800,000 triangles behind the stands, sent whole by 200 m cells: 60 m now.
- A phone draws at 0.75 of its resolution while the picture moves, whole when it stands (`keepStill`).
- A whole picture, thousands of triangles: outside 1,094 to 536, the field 2,104 to 630, a seat 2,068 to 729, the street 2,225 to 859. Graphics memory about 310 to 180 MB.

## The stands far off (27 December 2026)

- Rings on the far stands came from the contact shading: a pixel there spans several rows. Far off its slope is now taken over about 1.3 m (`post.js`).
- The rows' own lines fade out with distance; the aisles and the club's gold chairs are drawn over the fade (`gFar`, `stadium.js`).

## Looking round (27 December 2026)

- Inside, a drag takes the scene with it one to one, as outside; the wheel or a pinch narrows the lens up to four times (`zoom`, `explore.js`). The lens is in the camera's matrix, so
  `keepStill` sees it change.

## A slow computer (27 December 2026)

- Timed on an Intel MacBook Pro (Iris Plus 640, Retina): the whole picture took 180-290 ms. `govern()` then took away the contact shading, the pixels and the shadows a step at a time, and
  taking the shadows away stood the page still for 27 s (all the shaders made again). The step now makes them ready first (`compileAsync`).
- Such a computer (`slow`, `feelSlow` in `main.js`: 15 of 20 pictures over 50 ms) now keeps the still picture as a phone does, at 1.5 pixels to a point, and does not turn the model by itself. A faster one draws as before.
- `layersFine` (`post.js`): the kept picture is put back with its depth, so the contact shading sees what moves. By day it is kept with and without the sun, and the sun's map of what
  stands is kept too: only what moves is drawn into it again, and the kept picture darkened where the two maps differ. Against the whole picture 0.01-0.6% of the pixels differ, at thin edges and blades of grass.
- From a seat only the bodies in the picture or a little beside it are drawn (`look`, `crowd.js`), on every device: about 300 of 635.
- The surfaces and light of 27 December cost a fifth to a quarter more a picture (40/37/54 to 50/38/66 ms at a phone's size; turned, 33 to 29 a second); figures and method in `shared/render/README.md`.
- `?stills=1` makes any computer do this, `?stills=0` none.

## Shade, contact and highlights (27 December 2026)

- **The sun's share.** An opaque surface writes into the picture's alpha how much of its light came straight from the sun
  (`light.js`). Contact shade (`creased`, `post.js`) darkens only the rest, so a sunlit crease stays lit.
- **Contact shade** looks at two sizes, a few decimetres and 4.5 m. A phone gets it on a picture that stands still, worked out once.
- **Soft shadows** (`sunSoft`, `light.js`) widen with the distance from what casts them; computers only, on the near shadow map.
- **Bounce**: in the stadium the light from below is the turf's green (`SKYVIS.uFloor`); in tight places a little warm light returns.
- **Highlights** roll off over a long shoulder: the print curve, `post.js`. White paint in sun measures about 205 of 255; it was 231.
- **Sky** muted to the photographs of August 2025 (`SKY_SEEN`, `sky.js`); sky light on the scene cut by an eighth (`envDay`).

Later the same day: sky light by day 0.60 (was 0.54) and a weaker contact shade near by, so that shaded ground is no longer black; the streets' violet cast taken out (`roads.js`).

## Old years (28 December 2026)

- What a material hides by year or distance is hidden from the sun as well (`shadowOf`, `cells.js`): kerbs, signs, walks and lamps of later years no longer lay their shadows over early lawns.
- A walk's first year is painted into the ground's map in one stroke (`paint`, `ground.js`).
- The bank inside the south-east curve is one grid whose height comes from the distance to its edges (`lawnOutside`, `concourse.js`).
- North Avenue's front was drawn twice, by the code and by four older models (`avenue-*.glb`): the models are no longer used.
- Roofs before 1976 are darker than today's measured colours (`buildings.js`). Cars have a body of the 1940s; the crowd's jackets and ties go by year (`fanSuit`, `crowd.js`).

## Ground, streets and halls (28 December 2026, second round)

- The ground round the block is the laser survey of 2018, 8 m apart (`tools/gen_ground.py`); streets, walks and kerbs lie on the triangles that are drawn (`drawnAt`), not on the smooth height.
- Junctions: kerbs, lines, walks and crossings end at each other's edges, corners are rounded, crossings follow their time (two lines to 2002, a ladder of paired bars after). Before 1912-30 the streets are clay.
- The nine halls east of the field have their measured roofs, bays, towers and windows (`halls.js`; `evidence/facades/halls.md`).
- Far trees are one card each that turns to the eye, lit by its own facing (`shared/render/standins.js`). The land beyond them no longer looks like a sea.
- Brick keeps one brightness near and far (`laidBrick`, `buildings.js`).
- Cost at a phone's size, 2026: 56 ms a whole picture (computer busy), 23 to 32 a second turned, 264 MB asked for (245 before).

Still to do: clouds near the sun; the present stadium's corners and yards against the aerials (`accuracy-audit.md`, section 10).

## Paving, beds and lawns (28 December 2026, third round)

- The ground of 2002 on is the survey's; its paving is in zones (`data/yards.js`, `data/northyard.js`), each a sheet cut on the ground's own triangles. `terrain.floorAt(x, z, year)` is the top of whatever one stands on.
  A zone lying in another at one height is named in the other's `inlay` and cut out of it: laid 3 cm over it, it flickered from the stands.
- Lawns are calmer (their blotches read as mould from above). Straw and ivy read the noise twice, turned; before, they showed the tile as a grid.
- `finish()`'s dirt goes by the size of the wall: 0.3 suits a pier, 0.12 a wall of forty metres.

## Roofs, pasture and the stands' shade (28 December 2026, fourth round)

- **White shards on the Tech Tower's roof**, in every year: a finished building's faces seen from behind were painted as the floor slab of one going up
  (pale, lit from above). Only below `vLevel` now; a finished wall seen from behind is its own wall.
- **Air handlers on the roofs of 1915**: the plant is measured by the lidar of 2018 and no source dates it. On a building of before 1960 it is left off until 1965:
  a rule, not a record (`GROW`, `buildings.js`; the shadow has the same rule). Chimneys stay.
- **The pasture before 1930 looked like camouflage**: noise stretched to full contrast, then a second colour laid at 0.8 between narrow limits. Wide limits and a colour near the first
  (0.6) make a field; bare clay stays in spots.
- **Stripes of sun under the west stand** (1996, sun in the west): the stands cast only the faces turned away from the light, so the treads let it through between the risers. Both sides
  cast now; looked at in 1950, 1996 and 2026, with no speckle on the seats.
- Looked at and left: the dark band south of the field in 1908 is the bank, 7 m in 8, which looks north and lies in its own shade; the two ends of West Kimball Street are the Sanborn map's of 1911.
- **Shade under the stands** (29 December 2026): what is left in deep shade (`uSkyK.w`) is 0.22 from outside and from a seat, and rises to 0.7 on foot, as an eye gets used to it (`explore.js`, update).
- Looked at and left: the pale scrap in the dark gate of the east side (from 2003), the grass on the west bank stretched on its slope, seated people a little over their benches in thin rows.
