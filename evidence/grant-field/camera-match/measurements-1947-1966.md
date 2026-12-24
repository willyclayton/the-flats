# Camera matching, 1947 to 1966: measurements

Agent b. Frame: x east, z south, metres from Tech Tower; heights are above the field (model y = -17.84 + height).
**SAW** = read off the pixels by me; **READ** = from the photo survey's findings (`photos/b/findings.md`) or the repo, not re-measured.
Nothing in the repo was edited.

## The fits

| id | what | points | median miss | camera | file |
|---|---|---|---|---|---|
| `gsu-ajc-14085` | Duke game of 1962-66, from the top of the south-west curve looking north (1800 px) | 9 points + 7 lines (yard lines, sidelines, deck edges; points on a line are re-set to the foot of the perpendicular, `tools/icp.py`) | 4.0 px = 0.34 m | x 132, z 120, 12.65 m above the field, looking 20.6 deg, focal 1950 px | `fits/gsu-ajc-14085.json`, `compare/gsu-ajc-14085.jpg` |
| `gta-va200a` | vertical of 22 November 1968, whole TIFF 5573 x 5546 (north is to the right in it) | 13 (deck corners at the lidar's heights, stand fronts, sidelines) | 3.3 px = 0.8 m | nadir x -60, z 183 (240 m west, 160 m south of midfield), 1132 m above the field, 2 deg tilt | `fits/gta-va200a.json`, `compare/gta-va200a.jpg`; north-up crop `compare/gta-va200a-north-up.jpg` |
| `gta-va195j` | oblique of 1949-51 from the south-east, TIFF 6234 x 5260 | 14 (stand fronts, 5 west mouths, 5 east mouths) | 10.8 px = 0.8 m | x 349, z 280, 279 m above the field, looking 314 deg, 36 deg down | `fits/gta-va195j.json`, `compare/gta-va195j.jpg`, `compare/gta-va195j-overlay.jpg` (the model's lines drawn on the photograph) |

How far to trust them:
- **14085**: the camera comes out 4.7 m outside the model's rim wall at the south-west (73.5 m from the rim's centre, the rim is at 68.8): a 2.5 % error in range. Its height (12.65 m) is a standing eye on the top row. With the east deck's fascia top at 12.6 m and its rear top row at 24.8 m (the lidar's seat surface 11.5 and 24.7) all deck points miss by under 12 px; so the heights it gives at the north end are good to about 0.7 m, widths to 3 %.
- **200a**: checked on things that were not control: the north stand's four aisles come out at the same x at the top (h 14.9) and at the bottom (h 1.7) to 0.7 m, so the relief is handled; the sidelines come out at x 156.4 and 204.9 (model 156.12, 204.88); the low building of the county's 2000 photograph at x 127.8-137.1 (model 128-138). Good to 1 m at the stadium, 1.5 m at Third Street. The 0.24 m pixel is true; the print is NOT orthographic: roofs lean 0.15 (west deck) to 0.27 (east deck) m per metre of height to the east and 0.05 (south end) to 0.25 (gymnasium) to the north.
- **195j**: `locate` on a vertical plane z = const is very sensitive in this view (2 m of plane = 2.5 m of height). I calibrated on the plane itself (the west stand's cross-aisle at its south end reads 10.1 m where it is 8.7) and prefer points on the ground or at a known height. Read its numbers as +/- 1.5 m unless said.
- A finding for the model that fell out of the fit: **the west stand's south end is at z 77.5 in 1949-51 too** (the lidar's value), not 79.5: with 79.5 the corner misses by 3.2 m and the end wall's foot lands at 12 m instead of 8.7.

## 1. North scoreboard on posts behind the north stand (1962-66, 1968)

- **Seen:** `gsu-ajc-14085` (SAW, 10x enlargement), `gta-va200a` (SAW: its top edge and its shadow on the gymnasium's roof).
- **Place:** centre **x 177.5 +/- 1**, **z -64.5 +/- 1** (just behind the stand's rear rail, which is at z -64.3; in front of the gymnasium's south wall at about -66). From 14085 on the plane z -65.2: body x 170.5 to 182.7 (centre 176.6); from the vertical at h 20.7: header top x 175.6 to 180.1 (centre 177.9), z -64.1; its shadow's centre x 177.5. It is centred on the gymnasium's south block (161.7 to 194, centre 177.9), **not** on the stand (centre 181.35). If the plane is 2 m off, x moves 0.5 m and the heights 0.1 m.
- **Size (14085):**
  - body (dark, lettered GA TECH / DUKE at left, clock framed in white at centre, DOWN / YDS TO GO at right, QTR below the clock): **12.2 m wide, from 15.8 to 19.5 m above the field (3.7 m high)**. The shadow's body is 11.3 m wide (vertical).
  - raised centre with the Coca-Cola script in a white frame: **5.1 m wide** (5.05 by the shadow, 4.6 by its top edge on the vertical), top at **20.7 m** (1.2 m above the body).
  - a lower centre strip lettered BALL ON .. YD. LINE: **7.1 m wide**, 15.0 to 15.8 m.
  - whole: 5.7 m high (15.0 to 20.7); the shadow's length gives 5.9 m.
- **Foot and posts:** the strip's foot is 0.8 m above the stand's rear rail (rail top 14.2, the top row 14.7 by this fit; the model's 14.9). Below it a braced steel frame: about six posts in view with diagonals, their feet hidden by the rail. By the shadow the foot is 2.7 m above the roof surface behind it if the board stands at z -64.5.
- **Error:** widths +/- 0.4 m, heights +/- 0.7 m.
- **Model now:** nothing.
- **Proposed:** `{ id: 'boardN62', kind: 'board', style: 'wings', y: 1962, g: 1969 (last seen 22 November 1968; the end is not recorded), how: 'measured', src: ['gsu-ajc-14085', 'gta-va200a'], at: [177.5, -64.5], w: 12.2, h: 3.7, y0: 15.8, head: { w: 5.1, h: 1.2 }, foot: { w: 7.1, h: 0.8 }, posts: 6 }`. First year: the photograph is of a Duke game of 1962-66 (the deck up, the west stand one tier); not seen on the 1958-61 vertical (READ). So `y` is "by 1962-66", not a date.

## 2. Scoreboard on the gymnasium's south wall (1947-55) and on its roof (1956-58)

- **Seen:** `gta-va1156` (SAW, TIFF; before September 1955 by the survey's dating). 1947 (`gsu-lane-1856`) and 1956-58 (`gta-va199a`): READ, not re-measured.
- **Form (SAW):** one upright rectangle fixed flat to the wall's top band at the centre and standing above the parapet; white Coca-Cola script across its top, a clock dial with one hand below, two figures below that. No wings.
- **Size:** scaled on the wall it hangs on (no camera: the wall is the ruler). The face is 1393 px wide; taking it as the 32.3 m of the south block's main roof on the 1968 vertical gives 43 px a metre, and then the wall is 12.1 m high to the track, which agrees with the 12 m from the 1968 shadow, so the scale holds. Board **4.25 m wide, 4.4 m high**, its top **1.2 m above the parapet** (about 13.2 m above the field), its foot at about 8.8 m. Centre 1.0 m east of the face's centre: **x 178.9, z -66.5**. Error +/- 0.3 m in size, +/- 1.5 m in x.
- **Model now:** nothing.
- **Proposed:** `{ id: 'boardGym47', kind: 'board', style: 'panel', y: 1947, g: 1955.7, how: 'measured', src: ['gta-va1156', 'gsu-lane-1856'], at: [178.9, -66.4], w: 4.25, h: 4.4, y0: 8.8, plan: false }` (flat on the wall). The roof board of 1956-58: place READ only (south edge of the south block's roof, held by stays); size not measured by me.
- The same print gives the **goalposts** before September 1955 (SAW): an H at the north end, uprights 5.6 m apart taken as the 18 ft 6 in of the rule, and then the crossbar is 2.9 m and the uprights 6.05 m high: the regulation 10 ft and 20 ft, which checks the scale. Light-coloured (white).

## 3. Gymnasium, Naval Armory, the court

### Heisman Gymnasium: the model has it about 5.5 m too far east
- **Seen:** `gta-va200a` (SAW, with the relief taken out), `gta-va195j` (SAW), `gta-va1156` (SAW).
- **Main hall (dark roof):** vertical 1968, roof at 15.5 m: **x 153.5 to 201.1, z -118.2 to -87.2** (47.6 x 31 m). Oblique 1949-51 on the plane z -87.3: x 155.9 to 201.8. Say **x 154.5 to 201.5** (+/- 1.5). Model: 160 to 207. The size agrees; the place does not. Two photographs of two kinds agree, and the north board (two fits) sits on this centre line.
- **South block:** main roof (light in 1968, dark in 1949-51): **x 161.7 to 194.0, z -87.5 to -65.5**; a lower strip on the west x 154.8 to 161.7 and one on the east x 194 to 198.7, both z -88 to -66 (heights assumed 9 m: +/- 1 m in x). Its south face on the ground in 1949-51: x 159.4 to 195.3 at z -67 (+/- 1.5). Model (`heismanpool`): 160 to 202.5, with a tongue to 214.5 at z -85.5..-77.
- **Heights above the field:** south block parapet **12 +/- 1 m** (three ways: the north board's shadow in 1968 puts the roof it falls on at 12.1; the wall's width to height on `gta-va1156` gives 12.1; the oblique's corner gives 9.7 on the plane z -65.7 and 12.2 on -67.5, where its foot is). Main hall **14.5 +/- 1.5 m** (oblique 13.1 to 14.9; the west wall's lean on the vertical 15.8; it does not show over the south block from the west stand in `gta-va1156`, nor over the north stand's rail in 14085, so under about 16). Model: hall 14, pool 8.5 above their ground: the south block is about 3 m too low if its ground is the track's.
- **South face (SAW `gta-va1156`):** five tall window bays between piers (each bay about 4.6 m, pier about 1.2 m), a plain end bay with small windows each side, a top band with small windows over the bays, flat parapet; horn loudspeakers on the roof edge.
- **Proposed:** `heisman` ring `[[154.5,-118],[201.5,-118],[201.5,-87],[154.5,-87]]`, h 14.5 above the field; `heismanpool` ring `[[154.8,-87],[198.7,-87],[198.7,-65.8],[154.8,-65.8]]` with the middle part 161.7..194 at 12 m and the two side strips lower (their height not measured). The model's tongue east of 198.7 (`poolannex49`, 203..214.5): on the 1968 vertical the ground at x 199..207 is court and walk; not checked further.

### Naval Armory
- **Seen:** `gta-va200a`, `gta-va195j` (SAW).
- **Gabled hall:** eaves **x 223.5 to 242.2 (+/- 1), z -114 to -60**, ridge at x 233.1 (vertical, eaves taken at 9 to 12 m). Model: 225.7 to 244, z -110 to -62: about 2 m too far east and 4 m short at the north. The hall's dark-boarded south gable shows east of and above the south block in 1949-51.
- **North block (flat):** x 220.5 to 246.9, z -124.3 to -107.3 (roof taken at 9 m). Model 221..248, -120..-110: it is deeper (17 m, not 10) and reaches 4 m further north.
- **West lean-to (flat, dark roof):** two strips on the vertical: x **208.1 to 213.6, z -102.5 to -66.7** and x **213.6 to 220, z -99 to -52.7** (roofs taken at 5 m; +/- 1.5 m). So about 12 m wide, as the brief suspected, not the model's 5.2 m (220.5..225.7). Whether the inner strip is roof or a walled yard I could not settle; between the lean-to and the hall's eave there is a dark gap about 3 m wide.
- **South block (white, flat, large steel windows facing south in two rows over a low storey):** its south-west corner stands at **x 220.8, z -54.4** (foot, taken 1 m above the field) and is **8.6 to 9.4 m** high there; a part further east is higher (12.4 m at x 233, plane z -56.5: +/- 2 m). Its east end is hidden by the east stand. Model: 220.5..244, -62..-55.5, three storeys: agrees.
- **Court between gymnasium and armory (1949-51, SAW):** a walled court with two round beds: centres about **(207.5, -100.5)** and **(208, -109.5)**, each about 6 m across (on the ground, +/- 2 m); a low terrace south of it at x 199..213, z -92..-78.

## 4. Floodlights

### West, 1947-66: three concrete towers
- **Seen:** `gta-va195j` (SAW, TIFF).
- **Place:** feet on the roof (taken at 21.2 m): **(108.1, 58.2), (106.7, 20.5), (106.0, -17.2)**: x 107 +/- 1, **z 58, 20.5, -17 (+/- 2)**; 37.5 m apart. Model: z 50.5, 15.5, -19.5 (35 m apart): the south tower is 7.5 m, the middle 5 m, the north 2.5 m too far north. They are within 2 m of where the racks of 1967 stand (57.5, 19, -19).
- **Heights:** shaft **11.8 m** above the roof (11.9, 11.6, 11.9), to a round platform at about 33 m above the field; lamp drum 3.7 m more: top **36.7 +/- 1.5 m** above the field. Drum **4.8 m** across (70 px at 14.5 px a metre), shaft about 1.2 m.
- **Model:** `[108, z, 14.2, 20.2]`. **Proposed:** `at: [[107, 58, 11.8, 21.2], [107, 20.5, 11.8, 21.2], [107, -17, 11.8, 21.2]]` with a head 4.8 m across and 3.7 m high.

### East, 1947-61: three lattice towers
- **Seen:** `gta-va195j` (SAW, all three).
- **Place:** the lattice ends at the stand's top, 2 m inside the rear wall's line. With the feet at the top row (12.2 m): **(243.2, -15.8), (244.2, 26.6), (244.3, 59.0)**. If the feet are 1.3 m higher they are 0.5 m further east and 1.2 m further south. Model: x 248.5, z -15, 23, 57. So **x 244 +/- 1.5** (4.5 m west of the model: in the top rows, not on the pavement) and **z -16, 26.5, 59 (+/- 2)**. The survey scaled z 57, 24, -14 on the 1956-58 vertical (READ).
- **Height:** from foot to the underside of the bank 11.3, 14.5, 14.0 m (the foot is the poorly seen end), bank 4.7 to 5.5 m: top **18.5 +/- 2 m above the stand's top, about 31 +/- 2.5 m above the field**. Model 34: inside the error, at its top.
- **Head:** a bank about **5.4 m** long with two rows of eight lamps seen from behind (66 px at 12.2 px a metre). Model 5.8 x 3.4: agrees.
- **Proposed:** `towers50 at: [[244, -16, 31], [244, 26.5, 31], [244, 59, 31]]`, feet on the stand's top rows.

### East deck, 1962-66: trestle racks
- **Seen:** `gsu-ajc-14085` (the north rack, SAW 8x), `gta-va200a` (SAW).
- **North rack:** on the deck's rear edge (the vertical puts the bank at x 251.6 at 32.5 m). z: trestle legs at -24.8 and -19.8 on the plane x 250.4 (-27.2, -22.2 on 252.4: 2 m of plane is 2.4 m of z); bank on the vertical z -23.7 to -13.1. Say **z -20 +/- 2.5**: the model's -20.
- **Trestle:** two legs **4.9 m** apart (model 5.8), one cross-tie at half height, a V of diagonals under the platform; feet hidden by people standing on the top row.
- **Heights:** platform **31.4 to 31.9 m**, top of the lamps **33.3 to 33.5 m** above the field (model: platform 30.2, top 33.0; the lidar's top 33.2). Two rows of lamps, the bank 2 m high, **8 m long** in 14085 plus one small lamp on an arm 1.8 m beyond the south end; 10.6 m long on the vertical (arm included).
- **Proposed:** keep the places; trestle 4.9 m wide, base 24.8, platform 31.5 (trestle 6.7 m), bank 9 x 2 m, `y: 1962` on the evidence of 14085 only if the Duke game's year is found; "by 1966" otherwise.

## 5. West stand: press gallery, ramps; east stand's hut; east deck's approaches

- **Press gallery of 1947** (`gta-va195j`, SAW, south end; plane z 77.5 with the 1.4 m calibration): top walk about **14.4 m** (lidar 13.9), gallery floor **16.8 +/- 0.8 m**, roof slab top **21.2 +/- 1 m**; roof from x **106.5 to 114.7**, floor's edge at x 113. Two levels: an open walk under the floor, columns at the rear and front, a solid end wall panel at the rear of the upper level. Model `press47`: o0 25 (x 115.6), w 9.6 (to 106), y0 16, h 4.2 (roof 20.2): right to 1 m. Proposed: `y0: 16.6, h: 4.4, w: 8.6` and the walk beneath left open; a small change.
- **Press deck of 1956:** no photograph of mine shows it; READ (`gta-va199a`: a small white roofed structure over the middle). Not measured.
- **North ramp, 1949-51** (SAW): a straight walled ramp leaving the top of the stand's north end, running north to a rounded end, then curving down west to the drive. Its rounded end is at about **(104.5, -75)** if it is 10 m up there ((101.4, -79.3) at 7 m, (107.8, -70.1) at 14 m: the height is not seen, so +/- 4 m). Model `rampN47` at (106.5, -69), 7 x 12: the place agrees; the form does not (the render shows a round drum on posts).
- **South ramp, 1949-51** (SAW): a switchback: the upper run leaves the stand's south-west top and descends south to a rounded turn, the lower run comes back north; under the upper run a wall with three door openings. The turn's outer end is at about **(102.8, 93.3)** at 7 m ((96.4, 88.5) on the ground, (109.1, 98.1) at 14 m). Model `rampS47` at (103, 89), 10 x 18: the place agrees, the form does not.
- **East stand's hut, 1949-51** (SAW): on the top rows between the middle and south towers: centre **(243.5, 35)**, from z 28.5 to 41.5 (**12 to 13 m long**), roof about 6 to 7 m across eave to eave, **gabled, ridge north-south, shingled, a white gable wall at the south end**. Model `pressE32`: (244.5, 37.35), 3 x 11.5, flat, gone 1952. The survey saw it still in 1956-58 (READ).
- **East deck's north approach:** 1962-66 (SAW 14085): an X-braced steel trestle of two bays carrying a railed walk from the north stand's east end to the deck's north end at the height of the deck's front (about 12 m), with a second level beneath and a stair down to the east stand's north end. 1968 (SAW vertical): a concrete walk **x 214 to 241.4, z -55.8 to -50.8** (taken at 9 m) along the deck's north end, and the braced steel at **x 216.6 to 232, z -50 to -47.6**. Model: nothing.
- **East deck's south approach,** 1968 (SAW vertical): a stair or walk **x 237.6 to 242.4, z 78.7 to 86.4** off the deck's south end. `gsu-ajc-14020` not fitted.
- **North stand, 1962-66 and 1968:** front on the vertical x 157.1 to 204.9 at z -36.8 +/- 1.5 (model -38.8), aisles at **x 157, 173, 188.6, 204.5** (model 174.7 and 190.1: 1.5 m too far east), back at z -63.5 to -64.5, back corners **x 148.8 and 212.4** (model 150.2, 214.4). In 14085 the top-west corner reads x 146.7 (14.7 m up): a ramp with a white edge beam runs up the stand's west side there, outside the seats, from the track's level to the top; the model has none. Top row 14.7 m (model 14.9). Four mouths with white cheek walls at about a third of the way up (SAW both).

## 6. South curve

- **Wall behind the top walk** (`gta-va1158`, SAW, TIFF, at boards E and F): a man standing at its foot is 145 px, the wall 410 px: **4.9 +/- 0.5 m above the top walk** to the top of the parapet, the cornice at 3.9 m. Brick panels between pilasters with caps and white feet, a cornice band with a round medallion over each pilaster, a plain parapet about 1 m above it, raised blocks at intervals; thin flagpoles on top; a long bowed pipe frame on struts (about five panels long). Model: `parapet: 2.8`.
- **Where that wall is:** on the 1968 vertical its shadow's edge lies on the seats at z 122.3 to 123.1 (x 168 to 199). A wall on the model's rim (z 128 to 131) would be only 2.2 to 3 m above the model's top row to cast it; a 4.9 m wall must stand at about **z 135.5**: on the line of the North Avenue front (model `front25` z 136.6), 4 to 5 m behind the model's rim. So the photographs are reconciled if the top walk and the last rows reach back to the front wall, and not if the rim is where the model has it. Which of the two (more rows, or a wide walk) I did not see.
- **Flagpole** (`gta-va200a`, SAW): foot at **(199.7, 97.5) +/- 1**; its shadow runs to (198.3, 53.0): 44.5 m, 1.8 deg west of north, so local noon; the sun at 36.1 deg on 22 November at 33.78 N: **32.3 +/- 1.5 m** high. Model: (205, 91), 24 m. Proposed: `at: [199.7, 97.5], h: 32`. (Seen 1962-66 by the survey; its first year is not in my photographs.)
- **South scoreboard, 1968** (SAW vertical, by its shadow): the same pattern as the north one: body **12.2 m** wide, a raised centre 4.4 m wide; the shadow's tip is at z 99.2 on the level, so the top is **23 +/- 1.5 m above the field** if it stands at z 131 (25.6 at 134.4). The shadow's centre is at x 183.3 on the seats, which puts the board at about **x 184 +/- 1.5**, 5 m east of the stand's centre line (179); the model has 177 and 10 m wide. I could not find the board itself on the vertical to confirm the x: treat as probable. Proposed: `w: 12.2`, and check x against a ground photograph before moving it.
- **Pavilions, North Avenue front:** not measured (no fit of mine covers them).

## 7. Fences, track, goalposts, the low buildings

- **Track** (SAW): 1949-51: the model's inner oval drawn through the fit lies on the kerb all the way round (`compare/gta-va195j-overlay.jpg`): right. 1968: the cinders' inner edge is at x **148.1** on the west and **212.7** on the east (model 147.5, 215.3): the east straight's inner edge is 2.6 m further in. Not checked for 1947-66 beyond 1949-51.
- **Fence** (SAW 14085, 1962-66): chain-link on posts about 3 m apart on the track's inner kerb, about 1.2 m high (half a man), number boards about 1 m square on it. Model: a board rail to 1969. Proposed: `fence56` ends and a chain-link `fence` starts by 1962-66.
- **End zones, 1962-66** (SAW 14085): hatched in a diamond lattice (both diagonals), a 2 m limit line of dashes outside the sideline.
- **Goalposts:** see 2 (H, before September 1955).
- **Two low buildings north of the west stand** (SAW vertical 1968, roofs taken at 4 m): A, light flat roof, **x 125 to 131, z -99.5 to -89.3**, with a lower part east of it x 131.2 to 137.2, z -98.9 to -92.4; B, dark roof, **x 127.8 to 137.1, z -87.4 to -71.5**, with a lighter part south of it x 121.3 to 137.1, z -71.5 to -64. First seen: lawn in 1949-51 (SAW 195j: nothing there), built by 1956-58 (READ `gta-va199a`).
- **Athletic Association building** (SAW vertical): roof **x 109.3 to 136.1, z -124.3 to -106.4**, a raised cross-shaped upper roof. Model 111.5..139.5: about 3 m too far east. In 14085 it is white, two storeys, flat.

## Not measured
`gsu-ajc-14020`, `-14094`, `gta-va199a`, `gta-va188e`, `gta-va195f`, `gta-va1155`, `-1157`, `-1146`, `-1133`, the Lane Brothers prints of 1947: opened by the survey, not fitted by me. So: the press deck of 1956, the roof scoreboard of 1956-58, the pavilions, the east deck's fenced south walk, the west towers' drum in detail, the temporary seats.
