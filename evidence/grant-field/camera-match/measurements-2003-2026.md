# Measurements 2003-2026 (agent d)

**Corrected 28 December 2026** by a photograph of 2009-12 (`../fits/cm-o1-2010.json`, `../present-day.md` section 19): the lower east stand has 27 rows and ends at x 231.3, where the club's white wall stands; what is said below of x 235 and of rows "not counted" is replaced by it.

Frame: x east, z south, metres from Tech Tower; h = metres above the field (model y = h - 17.84).
SAW = read off pixels through a fitted camera or a registered vertical; READ = from a caption or text.
"Fit" = a camera in `fits/`; its median miss is in pixels on its control points. Errors are my honest estimate
of the measured thing, not the fit's residual. Looking south, east is on the LEFT of a picture.

The repo's data files were being changed by others while I worked (`git status` showed `gatech/js/data/history.js`, `gatech/js/data/stadium.js`,
`gatech/js/stadium.js` modified on 24 Dec; not by me). "What the model draws" is what my renders showed at the time of each render.

## The fits

| fit | picture | year | camera (x, z, h) | control | median miss | good for |
|---|---|---|---|---|---|---|
| `fits/cm35f7-2018.json` | yb/2018/cm_35f70dfc0271 | 22 Sep 2018 | 196.6, 75.7, 3.5 (south stand) | 8 pts (numerals, decks) | 2.2 px | north end, N deck, NW pole, west gantry |
| `fits/cm3254-2007.json` | yb/2007/cm_3254e08d8b70 | 2007 | 148.4, -82.8, 25.2 (north deck) | numerals, decks | 4.5 px (2-3 px at the south end; lens distortion likely) | south board, Wardlaw front |
| `fits/cm0584-2007.json` | yb/2007/cm_058476e73c9f | 2007 | 244.6, 65.9, 28.3 (east deck; depth of the camera weak, +-8 m) | 2 numerals, 4 deck corners | 2.2 px | west stand front-on: press box, suites, gantries, mouths, wall |
| `fits/cm4ccc-2008.json` | yb/2008/cm_4ccc1a34ad43 | 2008 | 234.2, 31.2, 15.4 (east deck front) | 5 numerals, 3 west mouths | 2.6 px (numerals up to 5 px) | NW corner, north wall, west wall |
| `fits/cmd47f-2016.json` | yb/2016/cm_d47f1756fe9b | 2016 | 100.9, 38.3, 29.6 (west deck) | 18 pts | 2.8 px | east stand front-on |
| `fits/cmc5a0-2020.json` | yb/2020/cm_c5a04808d222 | 31 Oct 2020 | 157.5, -95.3, 30.5 (north deck) | 14 pts incl. crossbar | 2.0 px | south board, Wardlaw front, east lower stand |
| `fits/hsr-fig20.json` | HSR 2020 fig. 20 (photos/c/dl_hsr/img/i-004.jpg, 816 px) | undated, 2003-08 (old board, N deck built) | 407, -170, 235 (aircraft, ENE) | 18 numerals, 3 deck corners | 2.1 px | all corners at once; coarse (1 px = 0.4-0.6 m), edges of the frame weaker |

Tried and dropped: yb/2005/cm_d07557937ad9 (very wide lens, field unpainted, no good control: used by eye only).
Not fitted (looked at only): 2012 cm_19cad798a9ba, cm_7e3f9363b298; 2023 cm_52ba85d251c8; 2024 cm_7937a5624e17.
Verticals: the county's photographs 2003, 2005, 2007, 2010, 2012, 2015, 2018, 2020, 2022 at 0.15 m/px (things at height lean:
at 37 m the north deck's rim moves up to 4 m between years). Lidar 2018 (`gatech/data/lidar.json`, 1.5 m grid, smoothed).

---

## 1. The corners

### 1a. North-west: a block of lower seats turned 45 degrees, over a way onto the field
- Years seen: 2005 (cm_d0755, by eye: dark opening under seats at the NW corner), 2003-08 (fig20: crowd unbroken from the
  west lower stand round to the north stand), 2008 (cm4ccc fit), 2018 (vertical, lidar).
- Plan (vertical 2018, +-1 m): seats with rows at about 45 degrees fill the corner between the west stand's north end and the
  north lower stand; free south-west edge from (120, -64.5) to (133, -51.5); it meets the north stand along a bend from about
  (138.5, -56) to (137, -73); its back runs under the north deck's wing. Lidar: 4.7 m at (133, -56.5), 7.5 at (130, -60),
  9.4 at (124, -62), about 10-12 at the back (grid smoothed, +-1 m).
- Under its front: a dark opening about 8 m wide and 3.5 m high (2008 fit: x 133-141 if the face is at z -54, x 137-145
  if at z -50; floor h 0 to 1, head h 4.2-5.0; +-1.5 m). The vertical shows the paved way at x 138-142, z -55 to -48.
  A concrete lintel band and then crowd directly above it.
- Model: a grey paved wedge (`groundNW03`) and no seats; the north lower stand stops at about x 147 with a mitre.
- Proposed (shape from the 2018 vertical and lidar, `how: 'measured'`, src lidar + fulton + cm_4ccc1a34ad43):
  `{ id: 'cornerNW03', kind: 'stand', y: 2003, how: 'measured', src: ['lidar', 'fulton', 'cm_4ccc1a34ad43'], ring: [[133, -51.5], [138.5, -56], [137, -73], [128, -72], [120, -64.5]], y0: 4.5, top: 10.5, rows: 'not counted', under: { way: [[134, -55], [142, -48]], h: 3.5 } }`
  The first year is the bowl's (2003: fig20 is undated; the first dated picture is 2005).

### 1b. North-west: the ramp at the west stand's north end, and the service yard
- 2008 fit (plane z -52 assumed; each 4 m of depth moves x by 6 m): a white-sided ramp rising west along the north end of the
  west stand, parapet top h 13.4 at x 128 to 16.4 at x 104; lower edge 11.0 at x 119.5 to 13.7 at x 106.
- fig20 (plane x 106): the same white structure, top edge h 16.4-17.9 for z -50 to -73, lower edge 12-13; three dark panels in it.
- Lidar 2018: at x 100.7-103.7 the surface climbs from 9.3 (z -70) to 14.4 (z -58) and on up to the deck concourse:
  an open ramp along x 100-106 (z -72 to -50). West of it (x 97.7) ground at 8.7-9.9.
- Vertical 2018: dark yard with plant at x 105-128, z -70 to -52 (lidar 3.3-6 at x 120-131, z -58 to -52).
- I could not separate "stair tower" from "ramp": what is SEEN is a ramp with white parapets, not a tower. Error +-2 m.
- Model: a small platform on posts and grass. Proposal: none exact; the form needs a closer picture (HSR i-070, i-082/083 show it).

### 1c. North-east: the upper seats come down to a low block (missing in the model)
- Seen: fig20 (2003-08), 2018 (cm35f7 fit; vertical; lidar).
- The north deck's seats continue down in front of the main front line at its east end: x 200 to 219.5, front edge
  z -62 (+-0.7), front h 10.4-11.5 (cm35f7, plane z -62; lidar 10.6-11.7 at z -62.5, 12.0-12.8 at z -64), rising to meet
  the deck's front (z -75.9, h 18.5): rake about 0.5.
- West of it a platform x 185.6-200, z -69 to -63 (vertical 2018; height not measured).
- Model: the deck's front is uniform at z -75.9, h 18.5, on open stilts.
- Proposed: `{ side: 'N', key: 'N2low', y: 2003, how: 'measured', src: ['lidar', 'fulton', 'cm_35f70dfc0271'], line: [[219.5, -62], [200, -62]], y0: 11.0, to: { z: -75.9, y: 18.5 } }`  (rows not counted).

### 1d. North-east at field level
- Vertical 2012/2018/2022: the east lower stand's rows turn the corner as a fan of short facets between z -44 and -58
  (x 207-225), not one mitre. Lidar: 4.6 at (213, -55), 6.5 at (216, -58).
- The way onto the field: 2018 fit: dark mouth x 202.7-205.4, h 0.7-2.7 at z -45.4; the vertical shows a white cover
  x 203-206.6, z -52 to -45. Model: tunnel at x 204.8, 3.7 wide (agrees); the cover is not drawn.
- (Done otherwise, 28 December 2026: the cover is a look of `cornerNE`, from 2008; the north-west corner is the bent north stand itself, not `cornerNW03`. See `../present-day.md`.)
- Proposed: draw the cover: `{ id: 'coverNE03', kind: 'cover', y: 2003, how: 'measured', src: ['fulton'], ring: [[203, -52], [206.6, -52], [206.6, -45], [203, -45]], y0: 2.7 }` (its height is the mouth's head, 2.7 +-0.5; its form from above only).

### 1e. South-east: three facets, and a higher block behind
- Vertical 2018 (+-0.7 m): south stand rows (E-W) end at a bend from (207.5, 74.3) to (215.5, 90); then one facet with rows at
  45 degrees, front (207.5, 74.3)-(210.5, 71.3), back edge (215.5, 90)-(228.5, 76.5); then the east stand's rows from a bend
  (210.5, 71.3)-(228.5, 76.5). Model: two faces meeting on one mitre line.
- Behind the facet a separate white block of rows facing north-west: about (225.5, 83), (231, 79), (236.5, 81.5), (238, 92.5),
  (232, 93.5), (224.5, 87.5). Lidar ridge 9.2-9.3 m at x 229.7-231.2, z 86-89 (east stand top 6.7, south stand top 5.5).
  What it stands on is not seen.
- Proposed: `mitre` of S03 and E03 replaced by a 45-degree facet with the two bend lines above; the higher block:
  `{ id: 'cornerSE03', kind: 'stand', y: 2003, how: 'measured', src: ['fulton', 'lidar'], ring: [[225.5, 83], [231, 79], [236.5, 81.5], [238, 92.5], [232, 93.5], [224.5, 87.5]], y0: 6.7, top: 9.3 }`.

### 1f. South-west
- Vertical 2018: the west lower stand ends at z 76.5-77; the south stand's west end is slanted from (145, 73) to (140, 88);
  between them pale paving x 139.5-144.5. Lidar: a strip at field level (0.6-0.9) runs on south at x 130-138 from z 78 to at least z 98.
- Ramp: a U-shaped ramp x 100-105.5, z 81.5-98, and a landing x 105.5-110, z 77-97 (vertical).
- SW pole head seen at (107-111, 97-100) on the vertical (leaning image); model base (110.2, 101.8): within 2 m.
- Model `walkSW03` stops at z 84. Proposed: `ring: [[140.6, 68], [145.4, 73.4], [141.2, 84], [138, 98], [130, 98], [133, 84]]` (lidar; +-1.5 m).
- 2007 fit (cm3254) seemed to show a flat deck 10.3-11.3 m up at x 120-136, z 85-97; the vertical shows only shadow and
  trees there. Not confirmed: do not draw.

## 2. Boards

### 2a. The old south board (to 2008)
- 2007 fit (plane z 90, +-1.5 m): a free-standing stack in front of the Wardlaw's north face: x 168.8-189.0 (20.2 m);
  top 34.2 (header band 32.0-34.2); screen x 173.9-185.1 (11.2 m), h 20.3-28.6 (8.3 m); a lettered strip below to 19.0;
  two legs to 14.2. White advert panels each side of the screen.
- fig20: x 173-192.5, top 31-33, screen bottom about 20.5-21, legs to 15 (frame edge: x weaker). Vertical 2007: x 169.5-188, z 88.5-91.
- READ (audit f): "24 x 32 ft" to 2009: does not match the 11.2 x 8.3 m screen seen (36.7 x 27.2 ft). The READ size may be of something else.
- Model 2007: a small dark blank board above the roof only.
- Proposed: `{ id: 'boardS03', kind: 'board', y: 2003, g: 2009, how: 'measured', src: ['cm_3254e08d8b70', 'fulton'], at: [178.9, 89.7], w: 20.2, y0: 19.0, h: 15.2, screen: { w: 11.2, y0: 20.3, h: 8.3 }, legs: 2, legsTo: 14.2 }`
  (first year: standing on fig20 and the 2005 picture by eye; whether it is older than 2003 is the earlier era's question).

### 2b. The south board 2009 on
- 2012 (cm_7e3f, SAW, no fit): a screen with a header ("GEORGIA TECH", script sign, "YELLOW JACKETS"), a score strip and a
  "NATIONAL CHAMPIONS 1917, 1928, 1952, 1990" strip under it, on two legs; fixed advert panels: three to the left, four to the
  right (one under a mascot head); white parapet lettered "WELCOME TO BOBBY DODD STADIUM" (west) and "AT HISTORIC GRANT FIELD" (east);
  base wall with "Georgia Tech" in gold letters and round vents. Vertical 2012: board top x 168.5-194.5, z 92-93.5.
- 2020 fit (plane z 90, +-0.7 m): screen x 172.2-190.1 (17.9 m), h 20.5-31.3 (10.8 m); script sign above to 34.4;
  small panels x 190.6-195.0 and 166.8-171.5, h 23.9-31.2; LED panels x 195.5-209.8 and 151.9-166.7, h 23.8-27.2;
  white lettered parapet x 142.5-218, h 21.6-23.5; LED ribbons x 194.5-218.1 and 144.1-167.5, h 13.4-15.7;
  base wall h about 6 to 11.5, lettered "GEORGIA INSTITUTE OF TECHNOLOGY" x 164-198 at h 9.7.
- READ (audit f): 60 x 40 ft = 18.3 x 12.2 m: agrees in width with the 17.9 m seen; seen height 10.8 m.
- Model 2020: a board of about the right place with "GT", two tan panels each side; no ribbons, no parapet lettering, no base-wall lettering.
- Proposed 2020 values as above: `screen: { x: [172.2, 190.1], y0: 20.5, h: 10.8 }`, `wings: [[151.9, 166.7], [195.5, 209.8]], wingY: [23.8, 27.2]`,
  `ribbons: [[144.1, 167.5], [194.5, 218.1]], ribbonY: [13.4, 15.7]`.

### 2c. The box on the north deck's rim
- Verticals: absent 2005 and 2007 (rim clear); present 2010, 2012, 2015, 2018, 2020, 2022. White, 7.6-7.8 m wide (E-W), 3.5-4 m deep.
  Its x moves with the lean of each photograph: 171-178.8 (2010), 172-179.6 (2012), 176.8-184.4 (2015), 168.5-176 (2018), 173.5-181 (2020), 175-182.6 (2022).
- 2018 fit (no lean; plane z -110): x 174.6-181.0, top 38.9 m (2.8 m above the rim), +-0.6 m.
- Model: x 168-177 from 2012 (the 2018 vertical's leaning image).
- Proposed: x 174-181.5 (w 7.5), top 38.9; first year "by 2010 (county photograph); not there in 2007".

### 2d. North: glazed level and ribbon under the deck's front
- 2018 fit: dark glazed band h 12.1-15.5 along x about 140-200 below the deck's fascia; fascia/ribbon h 15.5-17.2, lit x 151-182,
  dark to x 200. 2008 fit (plane z -75.9, coarser): glazed band 13.9-17.0, fascia 17.0-18.2 at x 125-139. So +-1.5 m between the two.
- 2012 (cm_19cad, by eye): a lettered band on the deck's front; the Edge Center white behind the north-east corner.
- Model: stilts and sky under the deck; no ribbon.
- Proposed: `{ id: 'clubN03', kind: 'box', y: 2003, how: 'measured', src: ['cm_35f70dfc0271', 'cm_4ccc1a34ad43'], line: [[140, -74.5], [200, -74.5]], y0: 12.1, h: 3.4, glass: true }`
  and a ribbon x 151-182, h 15.5-17.2 (seen 2018; 2012 by eye; first year not seen).

### 2e. West: the press box at the deck's front is still there in 2007
- 2007 fit (cm0584, plane x 107.3, +-0.5 m in h, +-1.5 m in z): a white box z -1.7 to 46.3: roof band h 23.7-24.8, glazing 22.6-23.7,
  white lettered board 21.4-22.6 ("WELCOME TO BOBBY DODD STADIUM AT HISTORIC GRANT FIELD"); under it an open tier 19.4-20.8;
  a dark blue band 18.4-19.4 the whole length of the stand; glazed suites 17.0-18.5 (plane x 110.9); a pale ledge 15.8-17.0 (z 6-33).
- Dark boards in the deck's fascia each side: z 49.4-61.2, h 22.7-24.1 and z -18.3 to -5.6, h 22.7-23.7.
- fig20: the fascia is blue with the white box in the middle.
- Model 2007: `pressbox67` ends in 1992 (z 1.0-45.0, h 21.7-25.0: the same box); in 2007 it draws a brown band and two rows of dark glass (13.9-18.95).
- Proposed: keep the box after 1992: `{ id: 'pressbox92', kind: 'box', on: 'west03', y: 1992, how: 'measured', src: ['cm_058476e73c9f'], from: 0.4, to: 0.745, o0: 31.3, w: 4, y0: 21.4, h: 3.4 }`
  seen 2007 (and on fig20); later years not seen by me. Suites: one glazed row at 17.0-18.5 is all the picture resolves (1 px = 0.2 m).

### 2f. East: boards under the deck's front
- 2016 fit: a red LED board z 63.2-72.3 (9.1 m), h 8.3-9.8 at the south end of the deck's front; a twin at the north end (seen, not located).
- READ (audit f): two 24 ft (7.3 m) boards on the east. Seen 9.1 m +-1.

## 3. Wardlaw front (2007 and 2020)
- 2007 fit: parapet top about 24.8 (27.0 east / 22.6 west on a picture with roll: +-2 m), x 139.8-218.1; glazing 20.5-24.3 and 16.3-18.4;
  white base wall top 12.4-13.6 with round openings and "Georgia Tech"; south stand top 6.9.
- 2020 fit: see 2b. Wardlaw roof on verticals x 141-219.
- Edge Center (2003-2024), Fanning Center (2026): not measured (no picture fitted; verticals show the Edge blocks at x 220-250 north-east). Not seen: Fanning.

## 4. Decks and walls
- East deck mouths (2016 fit): all eight of the model's (z -40.1, -25.6, -11, 8.6, 22.4, 42, 56.6, 71.1) fall on the picture's within 1 m. No change.
- West deck mouths (2007 fit, on the rake): z 72.4, 54.0, 35.3, 15.5, -3.3, -22.0, -41.1 at x 102, h 26.5 (+-1.5 m). Model 71.5 to -42.5 at 19 m: agrees.
- West lower stand mouths (2007 fit): z 57.7, 33.8, 9.5, -14.8, -38.8 at x 115.5, h 11.0 (+-1.5 m), white hoods. The render put the model's within about 2 m of these.
- East lower stand (verticals 2005-2022): gold chairs z -9.5 to 37.5, mouths z -1.5, 14, 30: the model's (-9 to 37.9; -1.1, 13.9, 29.5) agree.
- East lower stand under the deck: seats seen beyond the model's top (x 227.5, h 6.6): to x 232-234.6, h 7.5-8.3 (2016 fit, shadow hides more) and
  x 235-237.5, h 8.1-9.3 (2020 fit, oblique); dark band above to the deck's fascia (h 9.7-11.8 at x 232). +-1.5 m.
  Model: 19 rows, then a pale plain wall (`concourseE02`). Proposed: rows 19 -> about 28 (to x 235, h 8.5: `how: 'measured'`, rows not counted), wall dark.
- Brick field wall: east side 2005 (cm_d0755, by eye: dark red wall the length of the east stand), west side 2007 (fit: top h 1.0-1.6,
  face about 1.5 m, x 140.6; grass edge x 141-143), west 2008 (top 1.4), east 2016 (brick with pale coping). North end 2008: a WHITE wall
  with advert boards, top h 2.0 (+-0.5). Model: no wall drawn on any side.
  Proposed: `{ id: 'wallW03', kind: 'wall', y: 2003, how: 'measured', src: ['cm_058476e73c9f'], line: [[140.6, -50], [140.6, 77]], y0: 0, h: 1.4, look: 'brick' }`,
  the same on the east (x 210.4, z -45 to 72; height not measured, by eye the same), north `look: 'white'`, h 2.0. First year: seen 2005; not checked earlier.
- West deck from Fowler St, the Techwood gallery, the north deck's back, stair towers: not measured (no picture fitted).

## 5. Lights
- West gantries 2007 (cm0584, plane x 93; at x 97 the heights fall 1 m): banks z 54.6-65.4, 15.9-27.5, -22.9 to -11.1
  (10.8-11.8 m wide), lamps h 40.0-47.1 (S 40.6-46.4, mid 41.2-46.9, N 39.9-47.1); legs seen down to 34.6 behind the rim.
  Four full rows of lamps and part of a fifth (rows 6 px apart: fairly clear, not certain). Each bank on two raking white trussed legs with catwalks.
  2018 fit (oblique): north bank top 46.2-47.7, bottom 40.1-41.3.
  Model: centres -18, 20, 57.5 (seen -17.0, 21.7, 60.0), w 9.5 (seen 11-11.8), lamps [14, 6], straight X-braced towers.
  Proposed: `gantries98 ... lamps: [14, 4], at: [[93, -17, 11.4, 32.6], [93, 21.7, 11.4, 32.6], [93, 60, 11.4, 32.6]]` (columns not counted: 14 kept); raking legs.
- LED gantries 2020 on: 2023 and 2024 night pictures show bright LED heads; not measured.
- East racks (2016 fit): open X-braced white frames about 7 m wide from the rim to 30-35 m, centres about -17, 25, 56.5 (model -20, 23, 57). No change; lamps not resolved.
- Corner poles: NW head x 105.6-108.2 at z -73.6, h 41.0-43.6 (2018 fit); fig20: head 43.4-46.4, foot at h about 9 (ground).
  SW (fig20): head top 44.1 at (110.2, 98), foot on ground at h 11. SE (fig20, frame edge, +-3 m): head 33.5-38.9 at (233, 92), foot at h 14-17.
  NE: seen standing in 2005 (cm_d0755, by eye) north of the east deck. Heads: a flat bank of lamps on cross-arms; count not resolved on any picture I fitted
  (2012 cm_7e3f shows the SW head close: several rows of lamps on a rectangular frame).
  First year: NE by 2005 (picture); NW, SW, SE on fig20 (undated 2003-08). The 2003 and 2005 verticals are too soft to show a pole.

## 6. Field
- 2005 (summer): bare worn grass, no paint to check.
- fig20 (undated 2003-08): gold "GEORGIA TECH" in both end zones, two GT marks and two triangular marks. `fieldPaint.js` has the four marks from 2007.
  If fig20 is earlier than 2007 the marks start earlier: its date is not known to me, so no change.
- 2007 (cm3254, cm0584): gold end-zone letters, four marks: agrees.
- 2008 (cm4ccc): GT marks and an "ACC" word mark, gold end zones, white numerals: agrees in layout.
- 2016 (cmd47f): one mark at midfield (interlocking GT); the model's mark is of a different drawing.
- 2020 (cmc5a0): gold "GEORGIA TECH" letters with a pale edge on green, GT at midfield, small ACC marks near the 25s (model: no ACC marks).
- Goalposts on the 2007 vertical at (177, -44) and (177, 67.5).

## 7. Drawn from the fitted photographs, 27 December 2026

Each was compared with its photograph through that photograph's own camera (`tests/photo_match.js render`).

- Sideline walls: unbroken brick, top 2.2 m west and 1.9 m east (measured again on cm0584, cmc5a0 and cmd47f; the 1.4 m of section 4 was low). The first
  rows look into them, so no seat with its eye under 2.4 m is offered from 2002 (`lowest`, `explore.js`).
- East side: the lower stand runs on under the deck to x 235, 8.3 m up (cmd47f, cmc5a0, 1.5 m). Its rows there are **not counted**: the lower stand's tread and
  rise are used. A club with a balcony stands at both ends of the deck; the red lit boards over it (2016, 2018) are taken to be the two 24 ft boards
  recorded in 2009. Their words cannot be read and are not drawn. The two blue ribbons drawn there before were these boards, wrongly placed.
- East lamp racks: white by 2013; when they were painted is not recorded.
- Field: an artificial strip round the grass with round corners, 2007-17; worn sidelines; end-zone letters white in 2014, gold in 2015, gold edged white in 2016.
- South end: near-white base wall, a brick block stepping down past its west end; the scoreboard's 2007 face (its advertisements left plain); a row of
  19 arch-topped plaques 2005-08; white end walls before the north and south stands, 2007-12.
- Seen but left open: how the west suites looked in 2007; the towers beyond the block are plain. Tech Tower and a brick chimney show over the west deck
  in 2007-08: the campus was cut on purpose, so they are not drawn.
