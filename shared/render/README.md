# shared/render: realistic surfaces for three.js, to use again

Copy this folder into any three.js project (made with r170, WebGL 2, no build step, `three` as a bare import). It knows nothing of
the stadium: no names, places or dates. The Flats runs these same files, so there is one copy to improve.

See all of it: serve the site and open `shared/render/demo.html` (`?view=0` to `5`; drag, wheel).

**Not measured, anywhere here: frame time, graphics memory and phones.** The notes on cost are counts of work, not timings. Time it on your
own weakest device before you rely on it.

## What is here

| File | What it does | Use |
|---|---|---|
| `surface.js` | Concrete, stone, timber, steel: joints, runs, dirt, pores, in metres. No texture | `finish(material, paving, dirt, cast)` |
| `brick.js` | Running bond with real joints, uneven bricks, damp foot | `bond(material, { mortar, vary, dark, foot })` |
| `windows.js` | Windows set back in a wall, with jambs, blinds and the sun's shadow on the glass. No geometry | `windows(bond(material), { bay, storey, w, h, back })` |
| `turf.js` | Grass or carpet with blades, wear, a mower's bands | `turf(material, { worn, mown })` |
| `rows.js` | Benches, legs and their shade on plain steps | `rowsMaterial({ tread, rise, kind, aisle })` on `stepsGeometry(...)` |
| `people.js` | A seated crowd, traced on those steps by the shader | `rowsMaterial({ crowd: 0.85, clothes })` |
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
9. **Do not invent detail.** Made-up plant on roofs and pale corner stones both looked wrong and were taken out.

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
*Better:* real benches for the first ten metres, the shader beyond.

**people.js.** Up to 20 ellipsoid tests a pixel, so dearest when it fills the screen. No head stands above the top row, nobody cheers, and close up they are
rounded bodies without faces: use figures or cards within some 30 m. Seen from the foot of a slope one sees only heads, five or six rows
behind the step that the pixel shows; the first version began at that step and had no heads.
*Better:* a strip above the top row to carry its heads; arms and a raised pose.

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
- **Still wrong:** grass in shade is too dark, and the haze still looks like fog from above.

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
- Before correcting a pose, print the state and speed: a man leaning back was braking, and right.

## Tools

- `shoot.cjs`: a page through given cameras, one browser at a time. It takes a **solved camera** (JSON), so the model can be laid beside the photograph
  from the very same spot. This found more faults than anything else.
- `sheet.py`: pictures side by side. `tone.py`: the numbers of a patch in each, averaged in linear light.
- `soft.mjs`: pictures and triangle counts of a model in seconds, with no browser. Best for joins, holes and wrong sides.
- `clash.mjs`: seats or standing places with something solid through them.
- `sticks.py`: movement as stick figures. Judge it there first; it takes seconds.

The way of working: solve the camera of a photograph, draw the same view, lay the two side by side, name the largest difference, change one thing, draw again. Give several
people or agents one subject each and separate files, and look at every picture yourself before joining their work.

## What to do next, the most useful first

1. Time every piece on a phone, and give each a cheaper form.
2. Real geometry within ten metres (benches, blades, faces), these shaders beyond.
3. A strip of heads above the top row.
4. Measured materials: colours here come from photographs and the eye, not from an instrument.
