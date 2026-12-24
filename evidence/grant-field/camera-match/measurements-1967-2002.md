# Camera matching, 1967 to 2002: measurements

Frame: x east, z south, metres from Tech Tower. Heights are above the field (field level y = -17.84 in the fit files).
SAW = I looked at the pixels. READ = from a caption or text. "Model" = the repo's data and code as they stood on
24 December 2026 about 18:00 (commit ea2104f plus the coordinator's uncommitted edits). Nothing in the repo was changed.

## The cameras

| id | date | fit | median miss | use |
|---|---|---|---|---|
| `gta-va494` | 25 July 1967 (READ, on the print) | `fits/gta-va494.json`, camera x 250, z 79, 30 m above the field (rear of the east deck's south end), f 3626 px on the half-size scan | **7.3 px = 0.3 m** at the west stand | good: west deck, gantries, press level |
| `gta-va495` | 25 July 1967 (READ) | `fits/gta-va495.json` | 20 to 25 px, ill-conditioned | **not used for numbers**; form of the gantries only |
| `gsu-ajc-9736` | 26 Aug 1989 (READ) | the repo's own fit, copied unchanged | 6.75 px | **see the warning below** |
| `gsu-ajc-5253` | 27 June 1990 (READ) | `fits/gsu-ajc-5253.json`, camera x 134, z -334, 220 m above the field, 20.5 deg down, f 3016 | **7.3 px = about 1 m**; two points at the east stands' north end miss by 43 to 49 px and are skipped, so the north end is good to 3 to 4 m only | good at the south end and the west stand |
| `gta-vaua316-940` | September 1995 (READ, slide mount) | `fits/gta-vaua316-940.json`, camera x 172, z -58, 12.8 m above the field (the top of the north stand), f 1016 | **3.3 px = 0.4 m** at the Wardlaw; but the goal crossbar comes out 6 px too narrow, so scale is good to about 8 % | Wardlaw |
| `gta-vaua316-937` | September 1995 | `fits/gta-vaua316-937.json` | 2.1 px, **not independent** (control taken from 940) | ends of the Wardlaw's walls only |
| `gta-vaua316-939` | September 1995 | `fits/gta-vaua316-939.json` | **8 px, rough**: the camera it gives stands about 10 m behind any place a person could stand | heights at the west stand only, checked on the deck's front edge (reads 23.1, is 23.5) |
| `gta-vaua316-1166` | September 1995 | not a photofit solve: `work/n1166.py`, a camera of assumed height on the Wardlaw solved on the north stand's plan | across: 2 to 8 px | heights of the north stand, +/- 1 m |

Side-by-sides with the model through each camera: `compare/<id>.jpg` (va494 against the model of 1968, 9736 of 1989, 5253 of 1990, 937/939/940 of 1995).

**Warning on `gsu-ajc-9736` (the fit already in the repo).** Its control puts the west deck's stair mouths at x 102.96, 26.1 m
(row 7). The photographs show the mouths at the deck's very front (below, B1). Re-solved with the mouths at x 106.7, 23.9 m the
median miss rises to 15 px and the camera is 6.8 m above the field; as it stands the camera is 3.1 m above the field. Neither is
where a standing photographer's lens is (about 1.6 m), and all its control is on one far stand. Its numbers are good along
the stand (z) and as ratios at one place; not as absolute heights. The mouths' z (71.5 ... -42.5) hold on va494 too (7.3 px).

---

## A. Wardlaw Center, north front (1988 to today)

Seen: `gsu-ajc-5253` (27 June 1990), `gta-vaua316-940`, `-937` (Sept 1995), `-1191` (1996, small), county vertical of 2000. All SAW.
Method: each horizontal edge of the front was picked on 940 (low, from the north stand) and on 5253 (220 m up), and the z and
height that satisfy both were solved (`work/wl.py`). One pixel in either picture moves z by 0.3 m and the height by 0.1 to 0.2 m;
with the 8 % scale doubt of 940 the heights above about 15 m are **+/- 1 m**, the wall top **+/- 0.4 m**, z **+/- 1.5 m**.

| level (SAW 1995; the same bands on the 1990 aerial) | height above field | z of its face |
|---|---|---|
| ground at the wall foot (hedge 1 m high in 1995) | 0 | 90 to 91 |
| row of small square windows in the wall, about 3 m apart | 7.7 | 91 |
| **top of the blank base wall** | **10.2** (937: 9.9 to 10.8) | **91.3** |
| glazing C (lowest storey, behind posts, set back in shadow) | 10.2 to 12.7 | about 93 |
| pale spandrel | 12.7 to 15.0 | 92.8 to 93.1 |
| glazing B | 15.0 to 16.8 | 92.6 to 92.8 |
| pale spandrel | 16.8 to 18.0 | 92.4 |
| glazing A (top storey) | 18.0 to 21.0 | 92.3 |
| parapet band | 21.0 to **23.3** (5253 alone: 23.3 to 24.2) | 94.0 |
| round emblem discs standing on the parapet, 1995 (14 or so, about 6 m apart) | to 24.7 | |

- **Plan.** Base wall: x **138.8 to 222.6** (937; 940 gives the east end 222.4), 84 m long, at z 91.3. Upper storeys: x **142 to 218.6**.
  The county vertical of 2000 has the roof's north edge at z about 90 for x 147 to 174 and 192 to 219, a centre recess x 174 to 192.
  OpenStreetMap's outline (the model's) has the north wall at z 94.0 to 95.2 from x 142.9 to 215.1: **about 3 m too far south and 12 m too short for the base wall**.
- **Setbacks ("terraced").** Not resolved. All three storeys solve to z 92.3 to 93.1 and the parapet to 94.0, which is inside the +/- 1.5 m.
  What is SAW: the lowest storey (C) is recessed in shadow behind posts in 1990; the storeys do not step by more than about 1.5 m each.
- **West end** of the building is red brick (SAW 937); the front bands are pale concrete with dark glass.
- **Scoreboard, June 1990** (5253, SAW): a dark box on the roof at the centre, x 175.5 to 185.7 (10 m wide), from the roof (23.4) to **32 m** (if it stands at z 96; +/- 1.5), a round emblem on it, a banner hung below it on the front between 16 and 22 m.
- **Scoreboard, September 1995** (940, SAW; widths 18 +/- 1 m because of the scale doubt): a stack in the centre of the front, standing in front of the glazing:
  main dark board x **170.7 to 189.7**, **17.0 to 24.8 m** (advertising panels at its ends, "NATIONAL CHAMPIONS 1917 1928 1952 1990" along its foot);
  top block x 174.7 to 184.5, 24.8 to 28.9 m (GT emblem, "HOME OF THE 1996 CENTENNIAL OLYMPIC VILLAGE"); loudspeaker rack to **31.4 m**;
  two columns at x 175.4 and 184.5 from the wall top (9.9) to 17; a strip board x 169.4 to 191.2 at 8.8 to 9.9 on the wall top; a tunnel door in the wall x 177 to 183.4, to 3.5 m.
  The brief's x 178 to 186 is the top block; the board itself is twice as wide. The 2000 vertical's recess x 174 to 192 agrees.
- **In front of the wall, June 1990** (5253, SAW): a bed of dark shrubs or small trees against the base wall, hiding its lower 5 m in the view;
  two wing walls running out from the base wall's ends, falling from about 6.6 m at (218, 91) and 7.5 m at (145, 91) to about 1 m at **(212, 79.5)** and **(150, 81.6)**;
  between their feet a pale low wall or kerb, seen at (202, 83), (191, 87.6), (177, 87.3), (164, 85) if it is 1 m high. That is a shallow V with its point
  toward the building, or a straight wall with a falling top: **one view, not resolved**. A paved path on the centre line from the wall to the field.
  In September 1995 the grass runs to a hedge at the foot of the full-height wall; the bed is not there (SAW 940).
- **South corners.** 1990: a concrete frame beyond the south-west corner, about x 125 to 135, z 109 to 127, some 8 m high (5253, ground plane assumed, +/- 3 m).
  1995 and 1999: a concrete block with two small square windows and a railed roof terrace people stand on, with ramp walls, between the east stand's south end and the base wall (SAW 940, `gsu-ajc-12463`); not measured.
  1999: two brick gate piers with pointed pale caps at the top of that ramp, and a round light pole at the south-east corner (SAW `gsu-ajc-12463`); not located.
- **Model now:** `'Wardlaw Center': { y: 1988, lv: 4, look: 'brick' }` on the OSM outline: a brick building with a pale front of two glazed bands whose top is about 19.5 m
  above the field (26 px below the photograph's parapet in `compare/gta-vaua316-940.jpg`), a plain dark board on the roof, no base wall longer than the building, no emblems, no stack, no bed.
- **Proposed** (history.js keeps the record; the front needs pieces of its own, in the style of data/stadium.js):
```js
// Wardlaw Center's north front, measured on two cameras (fits gta-vaua316-940, gsu-ajc-5253): +/- 1 m up, +/- 1.5 m in z
{ id: 'wardlawWall88', kind: 'wall', y: 1988, how: 'measured', src: ['gta-vaua316-940', 'gta-vaua316-937', 'gsu-ajc-5253'], line: [[138.8, 91.3], [222.6, 91.3]], y0: 0, h: 10.2 },   // pale, a row of 0.6 m square windows at 7.7 m, 3 m apart
{ id: 'wardlawFront88', kind: 'box', y: 1988, how: 'measured', src: [same], line: [[142, 92.5], [218.6, 92.5]], y0: 10.2, h: 23.3,
  bands: [[10.2, 12.7, 'glass'], [12.7, 15.0, 'pale'], [15.0, 16.8, 'glass'], [16.8, 18.0, 'pale'], [18.0, 21.0, 'glass'], [21.0, 23.3, 'pale']] },
{ id: 'wardlawBoard90', kind: 'board', y: 1990, g: 1995, how: 'measured', src: ['gsu-ajc-5253'], at: [180.6, 96], w: 10, y0: 23.4, h: 32 },      // first seen 27 June 1990, on the roof; gone by Sept 1995
{ id: 'wardlawBoard95', kind: 'board', y: 1995, how: 'measured', src: ['gta-vaua316-940'], at: [180.2, 91.5], w: 18, y0: 17.0, h: 24.8,          // first seen Sept 1995; its end not recorded by me (the 2000 vertical still has the recess)
  top: { w: 9.8, y0: 24.8, h: 28.9 }, rack: 31.4, legs: [175.4, 184.5] },
{ id: 'wardlawBed90', kind: 'ground', y: 1990, g: 1995, how: 'measured', src: ['gsu-ajc-5253'], ring: [[218, 91], [212, 79.5], [191, 87.6], [177, 87.3], [150, 81.6], [145, 91]] },  // seen 1990, not 1995; its field edge is one view only
```
  and in history.js: the Wardlaw's height 23.3 m above the field at the front (`h`), not four generic storeys; its dates for the board are "seen by", not built.

## B. West stand: between the decks

### B1. The deck's stair mouths are at its front edge
- SAW `gta-va494` (1967), `gta-va495`, `gsu-ajc-9736` (1989), `gta-vaua316-939` (1995), county vertical of 2000. Seven mouths; each is a pit with white cheek walls
  whose front ends are about one row behind the front fascia; on the 2000 vertical the pits lie x 101 to 105.5 (the front edge is 107.3).
- Fit va494 with the cheek fronts at x 106.7, 23.9 m: 7.3 px. Error of the pit's place up the deck: +/- 1 row at the front, its length 4.5 +/- 1 m.
- Model: `voms: { rail: true, row: 7, rows: 6, ... }` on `west67` (pits from x 103 back to 99). In `compare/gta-va494.jpg` the model's pits sit visibly higher up the deck than the photograph's.
- **Proposed:** `voms: { rail: true, row: 2, rows: 7, at: alongZ(107.3, [-42.5, -23.5, -4.5, 14.5, 33.5, 52.5, 71.5]) }` (z unchanged).

### B2. Levels, 1967 to 1991 (va494, 7.3 px; heights hardly depend on the x assumed: 0.3 m between x 107 and 111)
| what (SAW 25 July 1967) | height |
|---|---|
| deck front fascia | 22.8 to 23.6 (from above); its underside seen from the field in 1989 about 21.7 |
| press box hung at the deck front, z **-3 +/- 1.5 to 44.5 +/- 1**: pale band, roof | 21.5/22.3 to 24.0/25.4 |
| a continuous white floor edge the whole length of the stand | 18.7 to 19.6 (1967); by ratio on 9736 in 1989: **18.0 to 18.9** |
| a second pale band the whole length (edge of the floor behind the lower stand's top walk) | **15.7 to 16.8** |
| between and behind the bands | dark; nothing is seen through (no building behind shows in the gap) |
- Model: `pressbox67` y0 21.7, h 3.3 from 0.4 to 0.745 of the stand (z 1.8 to 46.5): agrees within error; `pressfloor67` y0 17.5, h 18.7: 0.5 m low; no lower band;
  and in `compare/gta-va494.jpg` and `compare/gsu-ajc-9736.jpg` the model shows the red brick of the building behind through the gap between the decks, which no photograph does.
- **Proposed:** `{ id: 'pressfloor67', ..., y0: 18.0, h: 19.2 }` (+/- 0.4); add `{ id: 'pressfloor67a', kind: 'wall', plan: false, y: 1967, g: 1992, how: 'measured', src: ['gta-va494'], line: [[110.9, -50], [110.9, 84]], w: 4, y0: 15.7, h: 16.8 }`;
  and a dark back wall behind them from 13.9 to 21.7 m the length of the stand (`line: [[106, -50], [106, 84]]`, placed: its x is not seen), so that nothing shows through.

### B3. Suites, seen September 1995 (939, rough fit: +/- 0.7 m; checked on the deck edge, which reads 0.4 m low)
| what (SAW, at z about -24, north of the press box) | height |
|---|---|
| deck front edge, top | 23.1 (true 23.5) |
| white fascia, bottom | 21.8 |
| **upper suite glazing** (dark, full height to the fascia) | **18.4 to 21.6** |
| navy and white band | 18.0 to 18.4 |
| **lower suite glazing** | **15.3 to 18.0** |
| white wall below it, down to the lower stand's top rows | 14.0 to 15.2 |
- Both glazed levels run the whole length of the stand, north and south of the press box (SAW).
- **The white press box was still there in September 1995**, projecting in the centre in front of the upper level, z **-1 to 48** (+/- 3): white roof slab at about 23.2 to 24, a glazed band 21.7 to 23,
  and below it a white band the whole width lettered WELCOME TO BOBBY DODD STADIUM AT HISTORIC GRANT FIELD, 20.5 to 21.7. Open tiers (camera decks) under it. On the 2000 vertical a roof edge at x 106.5 from z -5 to 47 is consistent with it still standing (SMALL).
- Model: `suites92a` up 0, h 2.5 and `suites92b` up 2.55, h 2.5 on the lower stand's top (about 13.9 to 16.4 and 16.45 to 18.95): **about 1.5 to 2.5 m too low, and a gap is left under the deck**; `press67` and `pressbox67` end in 1992, so the model of 1995 has no press box (`compare/gta-vaua316-939.jpg`).
- **Proposed:**
```js
// suites as seen in September 1995 (fit gta-vaua316-939, +/- 0.7 m): a white sill wall, two glazed levels, the upper one up to the deck
suites92a: up: 1.4, h: 2.7      // glazing 15.3 to 18.0 over a white wall 13.9 to 15.2
suites92b: up: 4.5, h: 3.2      // glazing 18.4 to 21.6
{ id: 'pressbox67', ..., g: 2000 /* seen Sept 1995; the end is not recorded: last evidence the county vertical of 2000 (weak) */, from: 0.38, to: 0.76, y0: 21.7, h: 2.3 },
{ id: 'presssign92', kind: 'wall', plan: false, y: 1995, g: 2000, how: 'measured', src: ['gta-vaua316-939'], line: [[106.5, -1], [106.5, 48]], y0: 20.5, h: 21.7 },   // white, the WELCOME lettering; first seen 1995 (not on the 1989 print)
```
  (How the suites were between 1992 and 1995 no photograph of mine shows; 1992 itself is the repo's READ date.)

## C. Floodlights

### C1. West deck gantries (three; frames up 25 July 1967, no lamps yet)
SAW va494 (front, 7.3 px), va495 (three-quarter), 9736 (1989), 5253 (1990, above), 939 (1995, three-quarter from the north-east, very clear), county vertical 2012.
**Form:** two short stub posts on the rear rim; from their tops two heavy girders run **forward and up at about 20 degrees** to the field side, tied by three
cross-beams and two X-braced panels, a handrail and steps along the north girder; at the girders' forward tips two **vertical posts**; on the posts the lamp frame,
wider than the posts are apart, leaning forward, with three catwalks and rails behind and a ladder on the north post. There is no level base frame and there are no steep raked legs.

| part | measured (va494 unless said) | error | model `gantry()` + `gantries67` |
|---|---|---|---|
| rear feet (tops of the stubs), at the rim x 88.2 | 35.8 to 36.0 m (rim parapet 34.3 to 34.5) | 0.3 | base frame level at 34.2, from x 86 to 93 |
| girders: run forward | **8.1 m** (6.1 to 8.6 on the three; 8.0 to 8.6 on the middle and north) to x about 96.5 (2012 vertical: braced frame x 89.5 to 97.5) | 1 | 7 m level, then legs leaning 3 m |
| girders: rise | **2.8 to 3.0 m**, tips at 38.5 to 38.8 | 0.3 | legs rise 7.9 m |
| girders apart | **9.5 to 9.7 m** | 0.4 | 9 |
| posts | from the tips (38.7) to the lamp frame's foot | | none |
| lamp frame foot | **41.0 to 41.2 m** | 0.4 | 42.1 |
| lamp frame top | **45.9 to 46.1 m** (the repo's note has the survey's top at 46.6) | 0.4 | 48.1 |
| lamp frame width | **11.3 to 11.6 m**, 8 bays, about 1 m beyond each post | 0.4 | 12 |
| lean | about 10 deg forward (0.9 +/- 0.5 m in 5 m, 9736; va498 side view) | 6 deg | 0.17 rad: keep |
| lamp frame in plan | x about 96.5 to 98 (2012 vertical: 97.5 to 99) | 1.5 | 94.2 |
| centres along the stand | z 58.4, 20.5 to 21.2, -18.1 to -16.9 | 1.5 | 57.5, 20, -18: keep |
| lamps, 26 Aug 1989 | 3 tiers of about 13 | | [13, 3]: keep |
| lamps, **Sept 1995** | **6 rows** (three tiers of two), about 12 to 14 a row, the bank now starting at the girder tips (about 39.3 to 46) | | [13, 3] until 1998 |

**Proposed** (origin moved to the girder tips, base level = the rim):
```js
{ id: 'gantries67', ..., g: 1995, lamps: [13, 3], at: [[96.5, -18, 6.8, 34.3], [96.5, 20.5, 6.8, 34.3], [96.5, 57.5, 6.8, 34.3]] },
{ id: 'gantries98', ..., y: 1995 /* six rows seen September 1995 (slide gta-vaua316-939); three rows on 26 August 1989; the year between is not recorded */, lamps: [14, 6], ... },
// gantry(): W = 9.6, back = -8.1, y1 = 1.6 (stub posts at z = back), girders from [x, 1.6, -8.1] to [x, 4.4, 0] (no level base, no raked legs),
// posts [x, 4.4, 0] to [x, h, 0], cross-beams at z = -8.1, -4 and 0, X-bracing in the two panels between the girders, handrail on one girder,
// lamp frame bw = 11.4, bh = 5.0 on the posts (foot h = 6.8 above the rim = 41.1 m), lean 0.17; from 1995 the bank fills from 5.0 to 11.7 above the rim.
```

### C2. East deck racks
SAW 5253 (1990): three white racks on the rear rim, centres z about 61, 21, -19 (+/- 3), tops 31 to 34 m (+/- 3: the aerial's weak corner). SAW 940 (1995): the south one, white, a two-legged frame.
Model `racks62` at z 57, 23, -20, top by the survey: **no change**; the photographs are not sharp enough to count lamps after 1968.

## D. North end

### D1. Steel north stand of 1958 (to 2001)
SAW `gta-vaua316-1166` (Sept 1995, from the Wardlaw), 5253 (1990), county vertical 2000, `gsu-ajc-10270` (1978), Blueprint 1970 p. 2.
- **Height** (1166, `work/n1166.py`; the plan is the control, so this is +/- 1 m): front rail top 1.3 to 1.8, **rear top edge 10.2 to 10.9 m** at z -64.3, the same at the west corner (x 149.4) and the centre;
  the front edge of the raised wings 5.4 to 5.9 m at z -52.5; a stair mouth's front 6.6 to 7.0 m at z -53.6, its hood 9 m.
  So the rise is **0.29 +/- 0.04 m a row** on 0.76 m treads (33 rows deep), not 0.4. The aerial of 1990 gives the rear edge 9 to 13 m (+/- 4): no conflict.
- Model: `north58f` and `north58` riser 0.4, y0 5.69 and 8.89: rear edge about 14.9 m, **4 m too high**.
- **Proposed:** `north58f: riser: 0.3`; `north58: y0: 4.7, riser: 0.3`; `north58splay*: y0: 4.7, riser: 0.3`; `north58wing*: y0: 7.1, riser: 0.3` (rear edge 10.6 m).
- **Seats:** dark planks in 1969 and 1978 (SAW Blueprint 1970, `gsu-ajc-10270`: wooden planks on steel, seat numbers painted, a plank-floored aisle); **pale aluminium by September 1995** (SAW 1166), white on the 2000 vertical.
  The model's comment has them "bright by 2000, the change not recorded": the evidence moves that to **by 1995**.
- **Mouths:** four, white hooded pits at z about -58.5 to -53.6, at the plan's x (SAW 1166): agrees. Four white aisles.
- **Sign behind the top centre:** Sept 1995: a board **12.2 m wide (x 175.6 to 187.8), 1.1 m high, 13.0 to 14.1 m** above the field, on about six white posts standing 2.5 m above the rear edge;
  its west half red with the Coca-Cola script, its east half white lettered GA TECH; a small board under it (SAW 1166). June 1990: a dark box in the same place, x 176.5 to 189.5 (SAW 5253, its height not resolved). The 2000 vertical: still there, x 177 to 190, z -66 to -64.
  Model: `boardN66` (w 12.2, h 4.5, y0 15) from 1966 to 1969 only; nothing behind the north stand from 1969 to 2001. Its y0 15 sits on the model's too-high rear edge: with the edge at 10.6 it wants checking too (I did not re-measure the 1960s board).
  **Proposed:** `{ id: 'boardN90', kind: 'board', y: 1990, g: 2001, how: 'measured', src: ['gta-vaua316-1166', 'gsu-ajc-5253'], at: [181.7, -65], w: 12.2, h: 1.1, up: 13.0 }` (seen 1990 to 2000; red and white from 1995).
- **Wings:** the splayed ends stand on steel columns, open beneath, with a white raking fascia beam at the foot of each wing (SAW 1166, west wing): agrees with the model's frame.

### D2. Behind the north stand
- June 1990 (5253): the gymnasium right behind it, a flat pale roof (x about 165 to 200) and the big dark main roof north of that; a lane with vehicles between the gymnasium and the west side.
- September 1995 (942, 943, SAW): the gymnasium is **gone, bare earth** being graded; 2000 vertical: a **car park** x 150 to 195, z -128 to -67 with a small monument plaza at x 165 to 185, z -135 to -128.
  (Check the model's end year of the gymnasium against "gone by September 1995"; history.js has `heisman g: 1995`: agrees.)
- North-west, beyond the west stand's north end, Sept 1995 (1166, SAW): a white two-storey flat-roofed building with a cornice, and in front of it a low wing with a hipped red tile roof and a round window in its gable. Not located by me (the photo agent's findings place the white building at x 111 to 138, z -122 to -107).

### D3. Edge Center (1982 to 2024)
- 2000 vertical (SAW): west block x 200 to 222, z -132 to -67, flat roof with plant and a square skylight at (213, -100); east part x 222 to 249, z -130 to -55, with **two skewed walls** meeting in a point about (232 to 250, -125 to -100),
  a light court x 236 to 242, z -90 to -75, and a lower south part x 222 to 238, z -67 to -55. The model's two rings match this plan to about 2 m but have no skew and no court.
- 1990 aerial (SAW): the west block is the taller slab (ribbon windows, 4 storeys counted on its west face, weak), the east part lower with a stepped roof. Heights **not measured** (the aerial's weak corner). Sept 1995 (1166): tan concrete, a ribbon of windows under the roof.
- **Proposed:** nothing with numbers; the model's "three storeys, flat" is not contradicted, the skewed walls and the court are missing.

## E. East stand, Techwood Drive side
**Not seen from the street in any photograph of 1967 to 2002 that I had.** From above in 1990 (5253): the deck's rear rim with the three racks, nothing of the gallery or piers. No measurement; no change proposed.
East deck front in Sept 1995 (940, SAW): white hooded mouths, a banner of gold, white and black stripes on the front fascia at the south end; the deck's front edge and rear rim at the repo's places fit to 10 to 13 px.

## F. Field surround
- **1967** (va494, SAW): the track still round the field (its surface not told); temporary bleacher rows on the track in front of the west stand's wall; yard markers "40", "39" as small boards on the west sideline; a south goal with a raking support below the crossbar (two-post type).
- **1978** (`gsu-ajc-10270`, SAW): synthetic turf with yard lines, a **single-stem goal with a curved neck** at the north end, a track with lanes round it, pipe rails and a small white railed platform at the north stand's foot.
- **1985** (`cm_35aebadba191`, SAW): track of six lanes or more with white lane lines, chain-link fence between track and field, yellow single-stem goal, south curve with its board: as the model's `track71`, `fence69`, `board82`.
- **June 1990** (5253, SAW): **no track; a pale paved apron all round the field** between the stands' walls and the turf, its width not measured (it fills the space between the walls and the turf, as the model's rings of 2000 do). Model: grass there until `apronW00/E00/S00` (y 2000).
  **Proposed:** `apronW00, apronE00, apronS00: y: 1990` with the note "seen 27 June 1990; laid after the track came out (1985-86), the year not recorded".
- **1990 games** (`gsu-ajc-9062`, `-9066`, SAW): green synthetic turf with white and yellow markings; a dark wall or pad at the field's edge beside the stand's end.
- **September 1995** (940, 937, 1166, SAW): **natural grass being laid** (sod on the south half, bare sand base on the north half): the change from turf to grass is this month's; cars and trucks parked on the paved east apron; a low chain-link fence and benches on the west sideline;
  yellow single-stem south goal, crossbar 5.64 m (18 ft 6 in, used as control), uprights to about 9 m.
- **1999** (`gsu-ajc-12460`, `-12466`, `-12467`, SAW by the photo agent; `-12463`, `-12472` SAW by me): grass; white field wall with two gold bands, white chain-link fence in front; a white steel lattice frame behind an end line.
- South curve's last years and the south end in 1986-87: **no photograph**.

## G. West stand ramps (1947, still standing)
- County vertical of 2000 (SAW): **north ramp** a round-ended deck from the stand's end (z -52) to z **-71.5**, x **101.3 to 106.7** (5.4 m wide), its round end centred (104.0, -68.8), a dark line down its middle from z -56 to -69 (a centre wall: two runs side by side).
  1990 aerial: its round end at (105.4, -65.8) +/- 3 if 8 m up. 1967 prints va498, va490 (SAW): a round concrete drum end lettered SEC 1 at the deck's north end.
  **South ramp**: a white deck x 101.5 to 105 (its west edge under trees: width at least 3.5 m), z 79 to 97.
- Height of the ramp decks: **not measured** (no fitted view).
- Model: `rampN47 at: [106.5, -69], w: 7, len: 12`; `rampS47 at: [103, 89], w: 10, len: 18`; deck 3.4 m above the highest ground.
- **Proposed:** `rampN47: at: [104, -62], w: 5.4, len: 19.5` (centre of a capsule z -71.5 to -52; 2.5 m further west, 1.6 m narrower, 7.5 m longer); `rampS47: at: [103.3, 88], w: 5 /* >= 3.5 seen */, len: 18`. Plan error 1.5 m.

## H. 2001-02 rebuilding
No photograph between the county verticals of 2000 and 2003. Nothing measured; nothing proposed.

## I. Benches of the old stands
- SAW `gta-vaua316-939` (Sept 1995): the west lower stand's benches are **bright metal planks** (silver-grey, the same as the deck's), on the whole stand. SAW 940: the east lower stand's rows are the same pale grey.
  SAW 1985 (`cm_35aebadba191`): tan. Between 1985 and 1995 no picture of mine shows empty benches (1989 and 1990 are full of people or too far).
- Model: `west47` (SEAT.concrete) to 2000, `west03` (SEAT.aluminium) from 2000, "the change is not recorded".
- **Proposed:** the bright benches from **1995** ("seen by September 1995"), keeping the south end's change where the county photograph of 2000 puts it:
  `[[1947, 1995, SEAT.concrete, 79.5], [1995, 2000, SEAT.aluminium, 79.5], [2000, undefined, SEAT.aluminium, 77.5]]`. The same question for the east lower stand: bright by September 1995.

## Smaller things seen
- 1995 (939): the deck front fascia is white; the lower stand's stair boxes are white-walled with gold caps; a railed platform on the cross-aisle near z -40.
- 1995 (1166): the west stand's north end has a white return wall; trucks stand on the paved apron at the north-east corner.
- 1996 (`gta-vaua316-1191`, SAW small): a temporary white screen with coloured sails in front of the Wardlaw and a scaffold tower; paved ground and a chain-link pen at the north end.
