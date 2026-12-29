# shared/render: realistic surfaces for three.js, to use again

Copy this folder into any three.js project (made with r170, WebGL 2, no build step, `three` as a bare import). It knows nothing of
the stadium: no names, places or dates. The Flats runs these same files, so there is one copy to improve.

See all of it: serve the site and open `shared/render/demo.html` (`?view=0` to `5`; drag, wheel).

**What it costs** (`tools/cost.cjs`, 27 December 2026, in The Flats, on a MacBook Pro with an Iris Plus 640; before these surfaces and the new light → with them):

| | before | with |
|---|---|---|
| Whole picture at a phone's size, three views | 40 / 37 / 54 ms | 50 / 38 / 66 ms |
| Turned by hand at a phone's size | 33 a second | 29 a second |
| Graphics memory asked for, phone's size, 2026 | 192 MB | 239 MB |
| Graphics memory asked for, desktop, 2026 | 483 MB | 544 MB |

The next day, with 302 more buildings, planted woods, haze, more parked cars and people traced further out: 50 ms, 23 to 25 a second turned (on a busy computer), 245 MB.
With measured streets and halls, drawn stand-ins for trees and a finer ground: 56 ms, 23 to 32 a second, 264 MB (busy again).
The turning figure is one quiet pair of runs; the others were drowned by other work on the computer. **No real phone has been tried.** Parts taken out one at a time gave no clear
winner: the cost is spread over all of them. So a cheaper form means fewer pixels, or a simpler shader for the whole surface, not one line taken out.

## What is here

| File | What it does | Use |
|---|---|---|
| `surface.js` | Concrete, stone, timber, steel: joints, runs, dirt, pores, in metres. No texture | `finish(material, paving, dirt, cast)` |
| `brick.js` | Running bond with real joints, uneven bricks, damp foot | `bond(material, { mortar, vary, dark, foot })` |
| `windows.js` | Windows set back in a wall, with jambs, blinds and the sun's shadow on the glass. No geometry | `windows(bond(material), { bay, storey, w, h, back })` |
| `turf.js` | Grass or carpet with blades, wear, a mower's bands | `turf(material, { worn, mown })` |
| `rows.js` | Benches, legs and their shade on plain steps | `rowsMaterial({ tread, rise, kind, aisle })` on `stepsGeometry(...)` |
| `people.js` | A seated crowd, traced on those steps by the shader | `rowsMaterial({ crowd: 0.85, clothes })` |
| `loose.js` | Cinders, clay, sand, worn asphalt laid in a band, with the drag's marks and painted lanes following its bend | `loose(material, { rake, worn, damp, marks })` on `loopBand(inner, outer, y)`; `loopKerb` for its edge |
| `woods.js` | Where to plant distant trees: clumps and clearings, by rule | `plant({ box, from, reach, gap, open, keep })` gives places and random numbers |
| `standins.js` | Far trees: each kind photographed once from four heights, then drawn as one card that turns to the eye and is lit by its own facing | `pictures(THREE, renderer, shapes, { leaves, bark, px })`, `cards(THREE)` |
| `elevations.js` | Fronts drawn as flat pictures (windows, doors, arches) with stone, glass, frame and depth in one sheet, so a wall has real reveals without geometry | `elevations(THREE, parts, { ppm, size, gap })`, `ELEVATIONS` in the shader |
| `netting.js` | Wire fences and nets: real wires near, their mean beyond | `netBand(runs, y0, y1)` with `netting(material, { cell, wire, dense })` |
| `contact.js` | Soft dark places under feet and bodies, one draw | `new ContactShade(400)` |
| `edge.js` | A low wall that climbs with steps, along any line | `edgeWall(nose, line, out, { h, t, foot })` |
| `rings.js` | An outline moved in or out: parapets, copings, soffits | `insetRing(ring, 0.3)`, null where it is too narrow |
| `tools/` | Pictures, counts and comparisons (below) | |

The other half is light. In this repository it is `shared/engine/`: `light.js`, `atmosphere.js`, `sky.js`, `skyvis.js`, `post.js`. Take it along if
the project is out of doors. A good surface under flat light still looks false. By eye, not by a test, the order of gain is: light and contact shade, then
true colours, then edges with thickness, then fine detail.

`finish`, `bond`, `turf` and `rowsMaterial` each take the material's `onBeforeCompile`, so one of them to a material. `windows` keeps
what was there and goes last.

## The rules that did the most

1. **Let every pattern fade to its own mean before it is as small as a pixel.** Lines are averaged exactly over the pixel (`line`,
   `upTo` in `surface.js`), not cut off at a distance. This is what stops moire and shimmer.
2. **Work in metres.** Then a brick is a brick on every wall, and a photograph can be measured against it.
3. **Match the parts, not the average.** Brick with the right mean was bright orange close up. Clay, share of dark bricks and
   mortar are three numbers. For a crowd: mean, spread, and share of pixels under 30.
4. **Darken first.** Roofs were invisible under any pattern until their colour came down by a third. Most things in the
   open are darker than one paints them.
5. **What is painted on a surface must replace that surface's light too**: normal, sun, shade, metal. People drawn on a bench but lit as the
   bench went black.
6. **No cloth under about 4% albedo.** Black in a photograph has its shade in it already.
7. **Give every edge thickness**: a parapet with a back, a coping, a window set back. At a glance it matters more than texture.
8. **Set things down**: shade under feet, dirt at a wall's foot, a darker strip beside a parapet.
9. **Fill the ground round the subject.** Empty lawns round a finished thing looked falser than any poor texture. Neighbouring buildings, trees in clumps, parked cars and dark roofs did more for the
   far view than any work on the subject itself.
10. **What the shader hides, hide from the sun too.** A thing dropped by year or distance in its own shader still casts a shadow until its `customDepthMaterial` has the same rule. Long phantom
   shadows lay over lawns for days before anyone saw why.
   And let an open sheet (a stand's steps, a roof) cast with both sides, `shadowSide: THREE.DoubleSide`: with one, a sun behind the stand shone through its treads in stripes.
11. **Do not invent detail.** Made-up plant on roofs and pale corner stones both looked wrong and were taken out.

## Each piece: what went wrong, what it cannot do, how to better it

**surface.js.** Cost: several noises a pixel. The wear that suits a wall reads as blots on a roof, so it is weaker on level faces. Object
coordinates: a stretched mesh stretches its marks, and slanted faces are read from the nearest side.
*Better:* one small noise texture in place of the hashes; wear led by real corners and ledges.

**brick.js.** Faint moire can still be seen on walls seen aslant in half-size pictures. Soldier courses, arches and corners are not worked out.
*Better:* filter along the pixel's real footprint, not its box; test in motion.

**windows.js.** For flat, upright walls with their own normals: not for smooth-shaded curves. It counts bays from the mesh's origin, so place the origin
to suit, and make each wall a whole number of bays long, or a window is cut by a corner. The glass shows only the environment map: no rooms. This is a shorter version, written for this folder, of
the wall shader in `gatech/js/buildings.js`, which has rooms, arches and lit windows.
*Better:* bays given per wall in an attribute; the rooms brought over.

**turf.js.** Making the blades took 1 s in node on a busy laptop; once, but at a bad moment. Blades have no height: at eye level by one's
feet it is a picture of grass.
*Better:* make the texture at build time; add real blades in the first few metres. Paint on grass should be compared with `pl.g`, the blade's
height, so that tips take it and gaps stay green.

**rows.js.** Benches stand in the shader only: against the sky, or on the top row, their outline is missing. Straight stands only (curved and cut
stands: `gatech/js/stadium.js`). Everything on it (aisles, benches, people) follows one rule, `benchAt`; draw figures near by with the same one.
What made aluminium benches read as real beside a photograph: treads and risers nearly as pale as the boards, and dark T-shaped brackets every 1.2 m. Those
brackets, not the shade, are the pattern one sees from afar.
The shade between rows can be counted twice, once here and once by the picture's own contact shade: weaken one. (Done: this one is soft, and a fifth of the sun is thrown back into the shaded steps.)
Old boards are not brown: weathered planks on concrete photograph as pale grey, a little darker than the steps. Four kinds of seat are in it (`kind`). Aisles are 1.1 m; in every photograph from 1932
on they are 1.05 to 1.1 m, narrower than one draws them by feel. From below, a ray that climbs as fast as the steps do never meets them and the tracing
turned to noise: such rays (`d.x - d.y < 0.02`) get the plain underside. Look at every stand from underneath as well. Rain does not run down through rows of seats: use `wearLevel`, not `wear`, on steps.
*Better:* real benches for the first ten metres, the shader beyond.

**people.js.** Up to 25 ellipsoid tests a pixel, so dearest when it fills the screen. No head stands above the top row, nobody cheers, and close up they are
rounded bodies without faces: use figures or cards within some 30 m. Seen from the foot of a slope one sees only heads, five or six rows
behind the step that the pixel shows; the first version began at that step and had no heads.
Measured against a photograph of a full stand in sun (2007), as brightness percentiles of crops of one size: a crowd far off is about a sixth as bright as its clothes, half of it is under a tenth of a
white wall, and the gaps between people are nearly black. Clothes in their true colours looked pale and flat until that was put in. Two shins instead of one lap made the bodies read as seated people. People
are traced until a pixel covers 0.42 m; beyond that it is a mean with a spread. `fanSuit()` says how many in dark tops wear an open jacket, white shirt and tie: give it by year.
At the foot of a stand nobody hides the front row's laps: a rule for heads that is right higher up left the first rows empty.
Where a stand's ends are slanted, the count along the row (`along`) shifts from row to row: tell `fans()` by how much (`lean`), or the people smear into streaks beside every bend.
*Better:* a strip above the top row to carry its heads; arms and a raised pose.

**loose.js.** The band needs two lines with as many points each. Its colour is its mean: a cinder track measured about as dark as asphalt, not brown.
*Better:* spikes' marks and puddles near the camera; a ragged edge where it meets grass.

**woods.js.** A rule, not a map: use it only beyond what one models from evidence, and say so. The far edge thins out, or it draws a line.
*Better:* a second kind of cover (roofs of a town) in the clearings.

**standins.js.** Clear the picture to nothing and divide its small copies by their alpha, or every tree gets a dark outline far off. Push the card back from the sun by half its width when the shadow map is
drawn, or it shades itself. `patch(sh, { foot })` names the attribute that holds the ground's height under a card. *Better:* more directions round the tree; it turns to the eye, so two crowns side by side can look alike (half are mirrored).

**elevations.js.** The relief must stop at the stone and the glass: brick joints ran over sills and lintels until it did. Draw only what a picture shows, and leave a wall no picture shows plain.
*Better:* two sides at a corner share a jamb.

**netting.js.** A net seen flat on far away is a grey film: that is right, its strength is wire over cell. *Better:* the posts.

**contact.js.** Round blobs. It draws over whatever lies within its slope offset.
*Better:* stretch the blob along the shoe; fade by the sun when there is a sharp shadow as well.

**edge.js.** Height and thickness are yours to give: measure them.

**rings.js.** Gives null for narrow outlines and over 80 points; have a plain edge ready. Thick parapets on every far building
cost 0.4 million triangles for an edge finer than a pixel: near ones only.

## Light: what was learned

These are in `shared/engine/`. `light.js`, `atmosphere.js`, `post.js` and `skyvis.js` need only three.js (and `light.js`); `sky.js` also takes
`util.js`. `light.js` and `atmosphere.js` patch the shader chunks of r170 and stop with an error where a chunk has changed.

- **A lower sun gained the most and cost nothing.** Half an hour later in the day laid long shadows over everything.
- **Contact shade must darken the sky's light only.** Each opaque pixel writes the sun's share of its light into the picture's alpha, and the shade
  leaves that part alone. Haze must write 1, or far corners go dark through it. *Better:* a target of its own, if glass shows faults.
- **Two sizes of contact shade**, 0.8 m and 4.5 m: joints, and the foot of a wall. It does not cure a large flat surface in shade.
  Not watched in motion. On a phone it is worked out once, for a picture that stands still.
- **A shadow's edge widens with the distance from what casts it** (`sunSoft`: 12 looks for the caster, 16 for the edge). Near shadow map
  and computers only. *Better:* the wide map too.
- **White needs a long shoulder.** White paint came from 231 down to about 205 of 255 and its grain came back. The cost: lamps at night are a little
  grey. *Better:* let the curve reach white far above white.
- **Muted sky**: measure it in a photograph. The first was far too blue.
- **Light sent up by a coloured floor**: right, but hardly seen. *Better:* read the ground's colour from a small map.
- **Shade that stops the field looking black** came from more sky light (0.54 to 0.60) and a weaker contact shade on near ground, not from the grass's colour.
- **Haze from above** looked like fog lying on the ground. Three things cured most of it: a layer some 120 m deep with a soft top instead of a low slab, a bluer tint than the sky's horizon, and far less of the
  sun's colour in it. Measure it in a photograph with distances in it: trees at hand, at 1-2 km, the horizon.
- **Far ground turned into a sea**: noise that repeats in rows and a small normal map left on at a distance. Turn each scale its own way, fade the normals out, and add slopes that face the sun.
- **A dark roof looks pale at a flat view** if its roughness is low. Slate and tar want 0.8 and more.
- **A brick wall's mean must be the same near and far.** Mortar has its own colour (not the brick's, lighter); work the share of joint and brick so that the average stays. Walls near by were half as bright as
  the same walls far off.
- **A lit room needs a little glow from any side**, or a window seen aslant at night is a hole.
- **Still wrong:** clouds near the sun are flat.

## Things that cost hours

- A surface that ignores its shader usually has a second mesh lying over it. Look for that first, instanced meshes too.
- `cast` is a reserved word in GLSL 3.00, and every building vanished. No backticks in a GLSL comment inside a JS template.
- A noise texture may lie between 0.3 and 0.7, and a sum of channels closer still: stretch it after adding, or nothing shows.
- Two materials with different text need different `customProgramCacheKey`s, or one gets the other's shader.
- Joining pieces of shader: end each with a new line. A `#define` stuck to a brace stopped the first demo.
- Editing files while a page loads them gives half of each. Take pictures from a copy of the code.
- The first picture after a load can be black. Draw a few before keeping one.
- A detail that does not show may face the wrong way. Check its side before its size.
- If a thing changes by date or state, look one step to each side of every change.
- Cracks drawn as contour lines of noise close into loops and look like nothing real. Not kept.
- Asphalt pictures carry a violet cast, and blue sky light in the shade doubles it. Take most of the colour out of the picture and tint it yourself.
- A fan of triangles from a bent line folds where the line is hollow, and the folds show as black slits. Wind every triangle by itself, then work out the normals.
- **A test tool that builds the model at the origin quietly drops everything given in map coordinates** (cuts, measured aisles). It passed for days without
  testing them. Check that a tool really applies what it is there to check.
- Rows round a sharp bend: places along the row must grow with depth, or benches and aisles shear.
- **Hidden parts sink tens of metres, not centimetres**: a kerb sunk by its own height still showed on every slope.
- **Draw a map's line in one stroke.** Painted segment by segment, each join left a sliver that belonged to no year, and it showed in every year.
- **A bank of earth between crooked edges**: a grid whose height comes from the distance to each edge. Fans of triangles between the edges fold.
- **To name what a pixel shows**, hide the objects one at a time and see which one changes it. A ray cast from the camera misses what a shader moved or discarded.
- Compare a photograph **at its own hour** before blaming a material, and compare numbers of crops of one size, not impressions.
- Today's roof colours, measured from the air, are wrong for old years: slate and tar were darker before pale membranes came.
- **Solving a photograph's camera:** let uncertain heights float with a weak pull. A survey's roof height is a middle value, not the eave one clicks on; one metre wrong in it turned a good fit into a bad one.
- **A scanned aerial may be stretched**: fit the ratio of its two scales freely (two yearbook prints were 12 and 22 % off). One held square put a wall 4 m too high.
- **One far wall does not fix a camera's distance**: the lens makes up for it. Use things at several depths, and check a known pair on the ground.
- **Work out a photograph's sun from a shadow in it** before judging tones, and blur the picture to the photograph's sharpness before judging contrast.
- **Lay the whole scene over an aerial from straight above, side by side, before calling a year right.** Seats and streets hide the joints; one look from above showed a corner, a building and several yards that were
  wrong after weeks of views from the ground.
- **After changing a shared level or origin, list everything that is placed by it**, loaded models too.
- **Lay flat things on the drawn triangles**, not on the smooth height they stand for: neither under nor over. A street needs points across it where the ground is crowned.
- **Ways from a map run to each other's middle lines.** Cut them at each other's edges (kerbs, lines, crossings, walks), and round the corner between two edges.
- A thing made from two dated ways takes its year from the ways, not from a point beside them.
- **A shape that no mesh owns is in the ground's own maps.** Paint the ground one colour: if the shape goes, that is it. Strokes in a map of years need round joints, the later year must win where two overlap, and a
  soft rim passes through every lower value: give two meanings two channels.
- **A levelled pad has the shape of what stands on it.** A rectangle under a round bowl pulled the street corners down.
- A canvas smaller than its plane smears its edge outward in the small copies: cut it off in the shader.
- Functions that use the scene's lights go directly before `main`.
- A test camera must set up the shadow map as the page does, and must not have the page's shift of the picture (`setViewOffset`) when it is laid over a photograph.
- Before correcting a pose, print the state and speed: a man leaning back was braking, and right.

### Timing, where it went wrong

- **A build that is suddenly faster may have a shader that failed.** Two files put back to old versions "saved" 20 ms each; both had broken a shader and drew less. Look at the
  errors, then at the picture, then at the number.
- **Tracing people before benches, and stopping at the first person met, saved nothing** (66 → 66 ms), though it is much less work on paper. Not kept.
- Other work on the computer, and a warm processor held to 61% of its speed, moved the middle time by a third. Take the fastest, and time two builds by turns.
- Events made by script did not turn the model, and the test timed a picture that stood still. Check that the camera moved.
- Know what the copy you compare with really is: one folder here was an old snapshot, not the last commit.

## Tools

- `shoot.cjs`: a page through given cameras, one browser at a time. It takes a **solved camera** (JSON), so the model can be laid beside the photograph
  from the very same spot. This found more faults than anything else.
- `sheet.py`: pictures side by side. `tone.py`: the numbers of a patch in each, averaged in linear light.
- `cost.cjs`: one whole picture in ms, graphics memory asked for, pictures a second while turned, and errors.
- `soft.mjs`: pictures and triangle counts of a model in seconds, with no browser. Best for joins, holes and wrong sides.
- `clash.mjs`: seats or standing places with something solid through them.
- `which_mesh.js`: names the mesh behind each part of a view. Use it first when something looks wrong: half the faults were in another mesh than the one suspected.
- `sticks.py`: movement as stick figures. Judge it there first; it takes seconds.

The way of working: solve the camera of a photograph, draw the same view, lay the two side by side, name the largest difference, change one thing, draw again. Give several
people or agents one subject each and separate files, and look at every picture yourself before joining their work.

**Tiled noise from the air.** One tile read along the world's axes shows as a grid from some 30 m up, whatever its picture. Read it twice, each turned to its own angle, at sizes that share no measure, and let the finest
fade out by `fwidth`. **Dirt by size:** `finish(mat, paving, dirt)` with 0.3 is right on a pier and blotchy on a long wall; use about 0.12 there.

- Small dark parts under pale benches (brackets, legs) read as black ticks from afar: keep them within a third of the bench's own tone.
- Clear screens: a transparent sheet throws a whole shadow unless `castShadow` is set to false on it. Set it where every mesh passes last: one place that turned shadows on for all undid it for screens and nets alike.

## What to do next, the most useful first

1. Time it on a real phone, and give the surfaces a cheaper form for the time a view is turned.
2. Real geometry within ten metres (benches, blades, faces), these shaders beyond.
3. A strip of heads above the top row.
4. Measured materials: colours here come from photographs and the eye, not from an instrument.
