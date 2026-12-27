# Grant Field 1905-1946: what the photographs measure

Frame: x east, z south, metres from Tech Tower. Heights are above the field (absolute y -17.84).
SAW = I looked at the pixels. READ = from a caption or text. "Fit" names the file in `fits/`.
Nothing in the repo was changed. Proposed lines are in the style of `gatech/js/data/stadium.js`.

## The four cameras solved

| fit | picture | camera | median miss | what it is good for |
|---|---|---|---|---|
| `gsu-lane-13743` | Lane Brothers aerial, 1 Dec 1945 | x -8, z 90, 295 m up, 56 deg down, f 1943 px | 1.3 px = 0.31 m (max 4.2 px) | plan of everything, +-1 m inside the stands, +-2 m at the north and south ends (30-60 m beyond the control). Heights from lean only, +-1.5 m |
| `gta-67999` | Van Voorhees, 1939-43, from the east stand (scan is MIRRORED; measured on a flipped copy) | x 230.3, z 25, 7.8 m up, f 1416 px | 1.2 px (max 5.4) | heights and z on the west rim, +-0.5 m. Control borrows the 1945 field and the 1945 places of towers T2, T3 |
| `bp1933-high-view` | Blue Print 1933 (photo c.1932-33) | ASSUMED on Tech Tower: x 0, 40 m up; solved z 14.5, f 3568 px | 1.2 px on five east mouths | z and heights on the east rim, +-1 m (move the camera 25 m or 5 m up/down: under 0.5 m change). Useless for x |
| `gta-021347` | aerial, 14 Nov 1925 | x 116, z 499, 150 m up, 18 deg down | 1.5 px, but ILL-CONDITIONED (control nearly in one plane) | plan only, +-3 m near the field; heights +-25 %. Not to be used for anything finer |

Not solved (tried, residual 7-22 px, thrown away): `gsu-ajc-12682` (1939, from the roof at the north end). Its field marks could not be identified surely.
A warning for whoever reuses the tool: `photofit.py locate --y H --above -17.84` does NOT add the two; `--y` is absolute. Use `--y (H - 17.84)`.

---

## 1. West rim gallery, its two boxes and its towers (1939-1946)

**The model draws none of it.** In the render through `gta-67999` (compare/gta-67999.jpg) the west rim is bare: no roof, no posts, no booths, no boxes.

| thing | years seen | measured | source, plane, error |
|---|---|---|---|
| Gallery roof (flat, thin white fascia about 0.5 m) | 1939 (gsu-ajc-12682 SAW), 1941 (gsu-ajc-13502, 8632 SAW), 1939-43 (gta-67999, 67886 SAW), 1942 (gsu-lane-1844 SAW), 1 Dec 1945 (aerial SAW) | top 13.5-13.9 m, underside about 13.0 m; top row of seats 9.4 m (heads of the top row at 11.0), so about 3.6 m clear under it | gta-67999 on the vertical plane x 111; +-0.5 m |
| Its plan | 1945 | pale strip x 109.5..113.3 (3.8 m deep), z -42 to z 85 | 1945 aerial on the plane 13.7 m (it reads 1 m further west per 2.5 m of height error); z ends +-2 m, depth +-1 m |
| Its south end 1939-43 | | still running at z 72, the left edge of gta-67999 | SAW; end not in frame |
| Its north end 1939-42 | | not measured. gsu-lane-1844 (1942) SAW the slab reach to within a few metres of the raking north wall; gsu-ajc-8632 (1941) SAW the last bays stand on a dark (brick) enclosed block, lower stand beyond | see "unknown" below |
| Posts | 1941, 1939-43 | square white timber, with a plain cap, at z 69.0, 63.5, 52.6, 46.6, 41.9, 36.5, 31.3, 20.3: bay 5.5 m (+-0.3), two bays to each 11 m section. Section letters painted on them (D D E E F F going north, G beyond: gsu-ajc-13502, 8632 READ off the posts) | gta-67999, plane x 113; +-0.7 m each |
| Booths under the roof | 1941, 1939-43 | white boarded booths with doors between some posts (one panel at z 46.6); not continuous | SAW, not measured |
| South box (sign GEORGIA SPORTS NETWORK, gsu-ajc-13502 READ) | 1941, 1939-43; roof seen dark on the 1945 aerial | z 29.3..39.9 (10.6 m long), floor 13.6, roof 16.0 (2.4 m high); 1945 aerial: z 27.5..39, about 3 m deep | gta-67999 +-0.5 m; 1945 +-1 m |
| North box (sign WSB) | same | starts z 25.3 in 1939-43 and runs north; 1945 aerial z 11.5..23.5 (12 m), about 3 m deep; floor 13.2, roof 15.7 | same |
| Both boxes: form | | white board-and-batten, flat roof with an overhang all round, one open window band to the field (about six openings on WSB), newsreel cameras on tripods on the deck beside them | gsu-ajc-13502, 8632 SAW |
| West towers 1945 | 1 Dec 1945 | THREE, at z -15.8, 25.9, 59.6 (+-1.5), x 109-110 (the back edge of the deck); lamp racks 27.5-28.5 m above the field | 1945 aerial, foot and head both located |
| West towers 1939-43 | | T2 stands in the 4 m gap between the two boxes, T3 at z 59.5; rack 27.3..29.8 m, about 4.5 m wide by 2.5 m, TWO rows of four lamps (not three rows); mast square lattice about 1.3 m, hardly tapering, X-braced; top of rack about 15.7 m above the gallery roof | gta-67999 (the two towers' places were control, their heights half-weighted: the rack size and the two rows are free) |

What the model draws now: `earlyLights29`, four at z -36, -6, 24, 54, x 112, 24.4 m (from the ground at the rim: the render puts the racks about 4 m higher than the photograph, about 32.5 m above the field).

Proposed:
```js
// 1939-46, from the Lane Brothers aerial of 1 Dec 1945 (fit gsu-lane-13743, 0.3 m) and gta-67999 (heights +-0.5 m)
{ id:'earlyLightsW39', kind:'lights', style:'early', y:1939, g:1947, how:'measured', src:['gsu-lane-13743','gta-67999'],
  at:[-15.8,25.9,59.6].map(z=>[109.5,z,14.6,13.7]) },   // rack centre 28.3 m above the field; 2 rows of 4; rack 4.5 x 2.5 m
{ id:'gallery39', kind:'roof', on:'west13', y:1939, g:1947, how:'measured', src:['gsu-lane-13743','gta-67999','gsu-ajc-13502'],
  line:[[111.4,-42],[111.4,85]], w:3.8, top:13.7, under:13.0, posts:5.5, post:'square white timber', look:'flat' },
{ id:'boxWSB39', kind:'hut', y:1939, g:1947, how:'measured', src:['gsu-lane-13743','gta-67999','gsu-ajc-8632'], at:[111.3,17.5], w:3, len:12, h:2.4, base:13.3 },
{ id:'boxGSN39', kind:'hut', y:1939, g:1947, how:'measured', src:['gsu-lane-13743','gta-67999','gsu-ajc-13502'], at:[111.3,33.5], w:3, len:11, h:2.4, base:13.6 },
```
The start year 1939 is "seen by then" (gsu-ajc-12682, Duke game 1939): the year it was built is not in any picture I have. `earlyLights29` should end where this begins, or be marked as not seen: no photograph of mine shows four towers on the west in any year.

Unknown here: the gallery before the Duke game of 1939; where exactly its north end was in 1941 (a post count on gsu-ajc-8632 puts the tower north of the WSB box only about 8 m from the box and the roof's end about 25 m from it, which does NOT agree with the 1945 aerial's T1 at z -15.8 and strip end z -42; the count rests on a projective guess that the far bays are 5.5 m, so I trust the aerial and leave 1941 open); the depth of the booths.

## 2. East floodlight towers

| years | measured | source |
|---|---|---|
| c.1932-33 | THREE already, z -13.5, 25.0, 60.0 (+-1). Racks 28.5-31.5 m above the field = 16.5-18.5 m above the rim parapet (12-12.8 m). Two rows of four | bp1933-high-view, plane x 246 |
| 1935, 1939, 1941 | three (gsu-lane-15412, gsu-ajc-12661, gsu-ajc-8639 SAW; not measured) | |
| 1 Dec 1945 | z -14.5, 24.5, 58.5 (+-1), on the rim x 246-247; racks 27.5-30 m above the field | 1945 aerial |
| 1946 | three (gsu-lane-6358 SAW) | |

Form SAW (gsu-ajc-12661, 8639, gta-67938, 68093): square lattice mast about 1.3 m, X-braced, on a concrete base on the rim; rack a flat open frame on a small platform, two rows of four lamps.

Model: `earlyLightsE35` z -15, 23, 57 at x 245, 13 m above a rim 11 m: places right within 2 m; the height is about 4-5 m short. `earlyLightsE29` (four, 1929-35) is contradicted from c.1932.
```js
{ id:'earlyLightsE29', ..., g:1932 },   // or drop: four on the east are in no picture
{ id:'earlyLightsE35', kind:'lights', style:'early', y:1932, g:1947, how:'measured', src:['bp1933','gsu-lane-13743'],
  at:[-14,24.7,59].map(z=>[246.5,z,17,12]) },   // rack centre 29 m above the field, +-1.5
```

## 3. East press box

| form | years seen | measured |
|---|---|---|
| White box, light roof | 14 Nov 1925 (gta-021347 SAW) | about z 31-43 on the rim (+-5 m, weak fit) |
| One storey, dark pitched roof, open band, white apron | c.1932-33 (bp1933 SAW) | z 32.3..44.1; ridge 15.3, eave 14.3, apron 10.5..12.0 (its front wall stands on the rows below the rim); ridge 2.9 m above the parapet top; +-0.7 m |
| Same box, roof seen as hipped pantile, white stucco end wall with a door (south end), shutters hinged up over the open band | 1936 (gta-021242), 1939 (gsu-lane-1680), 1940 (gta-021258), 1941 (gsu-ajc-8639), 1946 (gsu-lane-6358): all SAW, not measured | |
| Same, 1945 | 1 Dec 1945 | roof z 31..43.3, x 242..247 (4.7 m deep), one rectangle |
| Two-storey gabled cabin with two rows of windows at the box's NORTH end, between it and tower T2 | only gta-67938, 67939 (1939-43, no day) SAW. NOT on gsu-ajc-8639 (1941), not on the 1945 aerial, not on gsu-lane-6358 (1946) | not measured; about 3-4 m long, eave about 2 m above the box's ridge (by eye) |

Model: `pressE32` at [244.5, 37.35], w 3, len 11.5, h 2.6, 1932-52. Length and place agree (z 31.6..43.1 against 31..43.3 and 32.3..44.1).
```js
{ id:'pressE32', ..., at:[244.5,37.5], w:4.7, len:12, h:3.3, up:1, roof:'hip', tile:true },   // depth from the 1945 aerial +-1 m; ridge 15.3 from bp1933
```
The cabin: its years inside 1939-43 are not known from these pictures, so it cannot be drawn with a date. Do not draw it for 1941 or 1945-46.

## 4. North end

| thing | years | measured | source, error |
|---|---|---|---|
| Field in 1925 | 14 Nov 1925 | centre x 176.5, z 38.1: about 14 m SOUTH of the field of 1945. Goalposts at z -7.3 and 83.5, uprights 5.8 m apart, about 6 m tall | gta-021347; +-3 m. Model midfield to 1946 is (179, 24.7) |
| Field in 1945 | 1 Dec 1945 | centre x 176.84, z 24.2 | 1945 aerial +-1 m (model 179, 24.7: 2 m east of what is seen) |
| Bleachers of 1925 | 14 Nov 1925 | front z about -30 (-27 at the east end, -35 at the west), x 137..215, about 17 m deep and 8 m high (about 23 rows) | gta-021347; +-3 m, height +-2 m. Model `temporaryNorth1925`: line z -62, x 149..211, 10 rows: 30 m too far north for the field of that day, and less than half as deep |
| Scoreboard of 1925 | 14 Nov 1925 | board about 8 m wide (x 171..179) by 4 m, behind the bleachers, its foot level with their top; its z not fixed | gta-021347; +-2 m |
| Frame gymnasium of 1925 | 14 Nov 1925 | basilica section: nave with two lean-to aisles. Ring about x 218..246, z -137..-95 (+-4 m); nave about 20 m wide; aisle eaves 4.2, nave eaves 7.8, ridge 11.7 m (+-25 %); south gable with a door and windows; white queue rails south of it at x 228-236 | gta-021347 SAW |
| Bleachers 1939-43 | | open steel-and-timber trestle, plank rows, standing right against the south wall of the concrete building at the north end, round into the north-east corner (gta-67579, 68101, 67951 SAW); about 15 rows counted on gta-021505 (1944, from behind) | not measured |
| Bleachers 1 Dec 1945 | | front at z -56 (+-2), x 150..205; back against the building's south wall at z -65.5..-67 (about 12 rows); a second small block in the corner about x 205..215, z -59..-47; people standing between it and the east stand's end | 1945 aerial. Model `temporaryNorth1945`: line z -62 rising north, which runs 5 m into the building |
| Scoreboard on the building's south parapet | 1939 (gsu-lane-1685, 1688), 1939-43 (gta-67579, 67651, 68101) | a raised attic band along the parapet, 0.875 of the facade's length and 0.094 of it high; in its middle a square Coca-Cola clock panel 0.11 of the facade wide, standing 0.03 above the band; four horn loudspeakers on top; left of the clock the score panels, right of it two rows of lettered panels (DOWN / YDS TO GO over PENALTY). The facade: five tall glazed bays between piers, solid end bays with small windows. If the facade is the 47 m of the model's gymnasium ring: band 41 x 4.4 m, clock 5.2 x 5.6 m, wall top 10.9 m and band top 15.3 m above the ground | gta-67651 (square-on), scaled on the facade's width only: +-10 %. Which building of the model this facade is, see "unknown" |
| North-east corner | 1945 | the armory: long dark pitched roof, a white three-storey block at its south end against the east stand. The model's ring and south block lie on it within about 3 m (overlay) | 1945 aerial SAW |

Proposed:
```js
{ id:'temporaryNorth1925', ..., line:[[137,-31],[215,-31]], rows:23 },       // +-3 m; and the field of 1925 at z 38.1
{ id:'temporaryNorth1945', ..., line:[[150,-56.5],[205,-56.5]], rows:12 },   // top against the south wall at z -65.5
```
The gymnasium's board is not drawn at all now; I give its proportions, not a line, because I could not fix which wall it is on (below).

## 5. The rest

| thing | years | seen / measured | source |
|---|---|---|---|
| North Avenue EAST tower | 1945, 1925 | roof x 212.8..219.4, z 133.7..139.1 (1945); x 211.8..219 (1925, weak) | 1945 aerial on the plane 11.5 m; the model's west tower drawn through the same camera lands on the photograph's west tower, the model's east tower lands 9.5 m WEST of the photograph's (work/v/tw45.png). +-1.5 m |
| North Avenue WEST tower | 1945 | roof x 147..154.5, z 134.8..139.9 | model 147..153, z 134..138: agrees |
| Front between them | 1945, 1925 | 58 m long, not 49.5; its line at z about 139 (+-1.5); eleven square-headed dark openings in 1925, pitch even | model `front25` x 153..202.5 at z 136.6 |
| South stand at its axis | 1945 | wall 110.4, mouths 128.7, crowd's outer edge 137.6 (at 12 m), ground beyond 139.6..140.4; people also sit 3.5 m in front of the wall (to 106.8) on the track | 1945 aerial, +-2 m (60 m beyond the control). In the render the model's upper bank stops well short of the front wall; the photograph's does not |
| West stand 1945 | | white front line x 129.6 (model 131.5), one straight bank z -42..85 with aisles every 10.5-11 m; no change of material seen at z 62 where the model starts a timber link | 1945 aerial +-1 m |
| West stand front 1939-43 | | white panelled wall, top 0.9 m at x 129.6 (gta-67999); from the field it reads taller, people's heads over it (gta-67886, 67890) | the render shows a RED BRICK front in 1941: white in every picture of 1939-43 |
| West stand north end 1939-43 | | white concrete end wall raking down to the front, a door and a window in it at the foot (gta-67891 SAW) | not measured |
| West stand c.1915 | | red brick front about 1.5 m with low brick boxes at the foot; brick south end wall raking with the tiers, a stair up beside it and a glazed arched door under the stair; roof on ONE row of slender posts with V brackets standing in the seats, covering about the upper half; 21-24 posts; the stand goes on north of the roof's end | gta-022213, gta-015613 SAW, counts +-2 |
| West stand 1920 | 30 Oct 1920 | roof still there over the southern part (gta-021331 SAW) | |
| Pale plane behind the west stand | 14 Nov 1925 | 10 m wide (x 107.5..117.3), about 100 m long: a roof or a terrace, cannot tell | gta-021347; the audit says the cover was gone by this day: open |
| Scoreboards of 1920 | 1920 | two boards on posts behind a white picket fence: a low wide one (score grid, BALL / DOWNS / QUARTER) and a taller one with advertising (HOWARD THEATRE, MURRAY); a full open bleacher right of them | gta-021329 SAW; place not fixed |
| Fences | 1910 | tall board fence with advertising hoardings (gta-022251) | SAW |
| | 1917-19 | tall vertical-board fence (gta-021500, 021502) | SAW |
| | 1927, 1934-46 | woven wire on steel posts between track and field, with a swing gate (gta-021314, gsu-ajc-8639, gsu-lane-9940) | SAW |
| Flagpoles on the east rim | 1945 | about 4.5 m tall, at z about -19 and -4 and on south | 1945 aerial +-1 m |
| East stand section letters | 1936-46 | placards on the stepped rim parapet, L northmost, A at the south end | gta-021242, 021330, 68000 READ |
| East stand profile | c.1932 | wall top to aisle 6.2 m, aisle to rim 5.1 m + parapet: 12.2 +-0.6 in all (model 11.6) | bp1933; rests on the mouths being at 6.43 |
| Timber grandstand | 1913 | pitched roof on posts with Y braces, about ten bays, vertical-board back, plank tiers over a boarded base about 2 m | gta-021395 SAW. Agrees with `grand11` + `grandroof11` in kind; no measure |
| `court11`, `north11`, `east11` | 1908-13 | no photograph of mine shows them | |

Proposed:
```js
{ id:'towerE25', ..., line:[[212.8,134.5],[219.4,134.5]], w:5.5, bay:6.6 },
{ id:'front25',  ..., line:[[154.5,139],[212.8,139]] },   // eleven gateways: bay 5.3
```

## Settled on 27 December 2026

- The pale plane behind the west stand in `gta-021347` (1925) is the first stand's timber roof.
- The scoreboard's facade is the south wall of the pool (the model's `poolfront39`, z -65.5), not the 47 m of the gymnasium's ring: five
  bays, the end bays and the small windows all agree. Scaled on the bays (46 px a metre on the 2,000 px print), heights from the parapet
  (12.05 m): clock panel x 176.5 to 180.5, 8.95 to 13.15 m; two name panels x 167.3 to 171.4; four digit slots x 171.8 to 175.9, 9.45 to
  11.45 m; DOWN and YDS TO GO over PENALTY, x 181 to 190; horns at x 173.3, 175.3, 181.5, 183.7. Good to 0.3 m. The band "41 x 4.4 m" above is the wall itself.
- The gallery is drawn at x 109.5 to 113.3 and agrees with `gta-67999` through its camera.
