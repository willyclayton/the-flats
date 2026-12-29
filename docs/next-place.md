# The next place: how to do this again in far less time

Written 28 December 2026, from several weeks on one stadium, for doing the same to other buildings and grounds in another project. It says what to do
first, what to skip and what to take along. The reasons and the single cases are in the documents named at the end. **Add to it whenever something new is learned.**

## In one minute

1. **Measure everything before drawing anything.** Nearly all the lost time went into drawing from a guess, looking at it from the ground, and correcting it by eye.
   Every part that was first measured (survey, aerial, photograph with its camera solved) was right the first time to about half a metre.
2. **Compare from straight above, beside the aerial, on the first day.** That one picture showed more faults than weeks of views from the ground.
3. **Date by a sheet of all years**, not by the year a source happens to name.
4. **Light, shade and variety make it look real; more geometry does not.** Bring `shared/engine/` and `shared/render/` along and do not touch them until the shapes are right.
5. **Finish one place in every respect** before the next, with the check list below.

## The order of work, for one place

| Step | Do | Tool | Done when |
|---|---|---|---|
| 1 Frame | one origin, x east, z south, metres; one zero for heights, and write down how each source's heights turn into it | `tools/measure/place.json` | a corner of a known building agrees in aerial, survey and map to 0.5 m |
| 2 Fetch | raw lidar of the whole site, every aerial year at 0.1-0.15 m a pixel, old maps, **every photograph one can find, with its date and licence** | `lidar_get.py`, `aerial_crop.py` | one folder; nothing more is fetched one at a time later |
| 3 Date | a sheet of all years for each yard or roof; note the first and the last year each thing is seen | `aerial.py years` | a table of thing by year |
| 4 Measure | height map with figures; sections across every wall, stair, ramp; corners off the enlarged aerial | `height_map.py`, `section.py`, `aerial.py grid`, `pitch` | a table of corners and heights, **written into the evidence file before any code** |
| 5 Prove the numbers | lay the fitted lines over the aerial | `aerial.py rows` | they fall on it |
| 6 Draw | data in a table, one general routine to draw it | | |
| 7 Check from above | render from straight above, no haze, beside the aerial | `aerial.py beside` | nothing differs by more than 0.5 m |
| 8 Check from a photograph | solve its camera, render the same view at the same hour | `photofit.py`, `shoot.cjs` | the largest difference left is a small one |
| 9 Look | light, surfaces, trees, people | `shared/render/README.md` | tones agree with the photograph's numbers |
| 10 Other years | the same shots of every year before and after the change | | the years one did not mean to change have not changed |

Steps 2-5 take little machine time and no rendering. Do them for the **whole** site at once: the survey, the sheets and the ground are shared by all its buildings.

## What cost the most, and what to do instead

- **Drawing the ground last.** Pavements, walls, gates and stands were placed on a smooth ground map, then all moved when the real levels came. Take the ground first: a grid of 1-2 m from the
  survey's ground points, with levels of its own for terraces, decks and ramps, and one function that everybody asks for the height *of a year*.
- **One shape for all years.** Today's survey does not hold for 1950. Keep a surface for each period with a first year and an area, and give the function no default year: a call that forgot the year got the old ground without a word.
- **Special routines for each stand or wing.** Four ways to draw a stand meant four sets of faults. One routine with a front line of any number of points, a rake, walks, aisles, openings and ends drew them all, and cured faults in years nobody had touched.
- **Round shapes that are not round.** The bowl's "curves" are straight pieces turning 22.5° at a time. Look at the enlarged aerial before fitting an arc.
- **Trusting a source's class or date.** Raised decks are "building" in the survey, seats partly "ground". A plan's date is not the date it was built; the first aerial compared is not the first year a thing stood
  (a whole south side was dated 2003 for want of a look at the aerial of 2000 and a photograph of 1990).
- **Views from the ground as the only check.** They flatter. From above one sees doubled buildings, missing yards, roads through walls.
- **Judging tones by eye.** Compare numbers of patches of one size, at the photograph's own hour and sharpness.
- **Slow renders, one at a time.** Six pictures took two or three minutes on this computer. Ask one load of the page for six views, and measure on paper while it runs. Check geometry without a browser (`soft.mjs`, tests in node).
- **A shader that failed quietly.** Read the page's errors after every run before looking at the picture.

- **Pictures taken before the page has settled.** The render tool photographed the crowd while it was still being seated and showed faults no visitor sees, and hid the real ones. Wait for the slowest part to say it is ready.
- **Walls on a coarse ground grid.** Where a wall holds one level over another, give the node beside it the **lower** side's height and lay the upper terrace as a sheet of its own. Otherwise the slope between two nodes comes out in front of the wall.
- **Counting along a line that leans.** Aisles and seats counted along a stand's front run askew where it bends, unless everything that steps from row to row is told the lean. A hole cut by such a count leaks round the corner: cut it by the count in its own piece, by plain geometry in the next.
- **Looking for a fault in the wrong mesh.** Ask first which mesh a pixel belongs to (`shared/render/tools/which_mesh.js`), then print that mesh's own numbers, and only then suspect the shader.
- **One outline, two buildings.** A record from a single aerial joined a building of 1982 to one of 1996. A numbered list of buildings (Fact Books, insurance lists) dates what an aerial only shows; an oblique of the early years shows what was not there yet.
- **Leaving the lens free when the photograph says what it was.** Read the EXIF first (`tools/measure/photo.py lens`) and hold the fit near it.
  One wall's points lie nearly in one plane, and lens and distance trade: ours came to 35° for 40° and stood 19 m wrong, with small errors everywhere. **Add one far tower with a surveyed height**; it settles both at once.
  A skyline that is too tall all over means the camera is wrong, not the city; so does a camera that lands inside the model.
- **Coming late to the one good photograph.** One sharp picture of the *empty* stand corrected rows, walls, colours, signs, lamps and skyline in one sitting. Look for that picture for each side of a place on the first day, solve it, and set it beside the render with one command
  (`tools/measure/photo.py beside`) after every change.
- **Measuring high things on a leaning aerial.** Mouths of a deck were metres out; the survey's points had them right.
- **Laying one paving over another.** Two sheets within a few centimetres flicker. Divide the ground into zones that touch and do not overlap.
- **Taking an aerial's year for the season.** Pictures flown in January to March show the paint, turf and building sites of the year before.
- **Old add-ons doubling new measured pieces.** After measuring a part, look for whatever else still draws it (an earlier model file put a second set of lamps on ours). Paint all add-ons magenta once and look.
- **Counting and lettering by guess.** Rows are counted on the photograph, letters traced off a 0.1 m aerial, names read off enlarged crops: minutes each, and right.
- **A printed table of heights, 2 m a cell, is the fastest survey tool there is.** One look at the numbers of a block (`height_map.py`) gave every roof, parapet, well and ramp of it at once, faster and safer than a coloured picture.

**Learnt at the south end (28 December 2026):**

- **An unset camera clock looks like a date.** 1 January, a few minutes after noon or midnight, means nobody set it. It put a gold band of names three years too early here. Date a picture by what stands in it and by the year its camera model came out (`photo.py lens` prints the model).
- **A thing that stands symmetrically hides a mirrored axis.** Lay one lopsided thing (letters, a sign, a stair) over a photograph before building on a frame. Place everything by the map's x and z, never by a frame's own.
- **Solve one good camera, then read everything through it** by laying sight lines on known planes (the front of a building, the top of a wall). Much faster than fitting its pieces one by one.
- **A solved camera belongs to one size of its picture.** Scale the pixels before using another copy: forgetting it put things 40 m off.
- **The survey sees no ground under a deck, and takes seats for ground.** Give such floors as planes, out to the retaining wall, and past any wall by one step of the grid: otherwise the slope between two nodes comes out in front of it.
- **Before giving a last year, read what the next picture no longer shows.** The notes of the photo survey already said that the bank was gone in 1995.
- **After changing a generator, run it.** An unchanged picture after an edit is mostly a file that was not made again.

### Learnt from one aerial over the whole plot

- **Do this first, not last: one aerial of each era laid over the model seen from straight above, the whole plot in one picture.** After many rounds of work on single parts it showed in one look a car park drawn as lawn,
  a missing wood, a street stub drawn as grass, and stairs standing five years too early. Work on parts never asked those questions.
- **Before dating a surface, look at the one spot in every aerial side by side**, with a metre grid on each. A stair "surely as old as the ramp beside it" was fifteen years younger.
- Trees need a last year as well as a first. Cars, where a photograph counts them, make a place look right for little work; leave out those a match day would clear.
- When no picture gives a wall's height, its shadow beside that of a wall one knows gives it. Not which side is the higher ground: then do not draw it.

**Sheets of paving, the rules that ended the flicker and the cracks:**
- Two surfaces that lie together are **cut out of each other**, not laid one over the other. Three centimetres apart look right from near and tear into patches from across the field.
- Where they must overlap, both take their heights from the same grid of points, joined by the same triangles; the same formula at different corners is not the same surface.
- Never fill an outline as a fan from its first point: it folds over as soon as the shape is not convex. Triangulate it.
- A level goes one grid step past the wall that holds it, and the upper side is a sheet of its own. Two meshes of ground overlap by a hand at their rim, or light comes through in dots.
- What meets a kerb must ask the kerb **as drawn** (tapers, mitres, corners), not as mapped: every green sliver was the difference of the two.

**Surfaces from the air:** one small tile of noise read straight shows as a grid at a distance. Read it twice, turned to two angles, at sizes that share no measure. Stains tuned on a small piece are blots on a long wall.

### Learnt from looking at every era from the same few places

- One sheet of nine eras finds what no comparison with a photograph does: it shows what is wrong in *every* year (a shader's fault) beside what is wrong in one (the data's).
- A fault seen in every year is in the code: find it once. The white shards on one roof were on every roof fitted to the survey.
- Before curing something odd, read its heights and its source. Of five oddities in 1908 and 1915 two were true: a bank in its own shade, and streets the map really ends there.
- What today's survey measures and nobody dated (plant on the roofs) needs a rule for the old years from the first day, written as a rule.
- Open sheets (a stand's steps, a roof) must cast shadows from both sides.

### Learnt from pressing everything and sitting in every seat

- Test from where a visitor is. The field was hidden by one's neighbours only from a seat, never in a view from above, and only in the picture drawn for slow machines. Look at each fallback from a seat as well.
- A list of steps shows where the evidence is thin. For each step write down source and words; where nothing changed, say so and do not make up a change.
- A piece known "by 1919" starts in 1919. The older one stays until then.
- Check a record against a second source: the media guide's list of venues showed that four seasons had been drawn with games that were played across town.
- People on foot: smooth the path first and then set a party side by side along it; sideways steps on a sharp corner send the outer one through a wall or at a run. Walk each round once in advance and drop it if anybody touches a wall or hurries.
- `floorAt` takes the year third and `heightAt` fourth. Mixed up, they give heights that look right and are not.
- A time budget for a frame works only if every single step in it is short. The longest step is what is felt.
- The browser's back entry keeps its old address: read the state it brings, not the address.
- A crowd's noise is many voices laid over one another with the high notes taken off. Filtered noise with a tone in it is heard as a whistle.

## How exact each source is

| Source | Good to | Beware |
|---|---|---|
| USGS lidar 2018, raw points | 0.1 m in height, 0.3 m in place | half-hidden places have no points: a dash is not a level |
| County orthophotos 0.1-0.15 m | 0.2-0.5 m on the ground | high things lean by metres, differently each year; pick the year that leans least and fix heights by the survey |
| A photograph with its camera solved | 0.3-1 m | one far wall does not fix the distance: use points at several depths; a scan can be stretched by 10-20 %; a roof height a metre wrong spoils the fit |
| USGS and insurance maps | 2-5 m | shape and order, not metres |
| A text | a year, a number | no shape: say "placed" |

Buildings that stand today: lidar gives eaves, ridge and ground, the aerial the outline, one street photograph a facade the windows. Buildings that are gone: an old oblique with a solved camera, tied to neighbours that still stand.

## For a whole campus

- **Sort first.** (a) stands today and in the survey: nearly automatic, outline and roof planes from the points; (b) stands today but was altered: the same, plus a sheet of years; (c) gone: photograph by photograph.
  Do all of (a) by one program and check them on one contact sheet; keep hand work for (c) and for the few places people walk up to.
- **Set the detail by how near one comes.** A full facade within some 60 m of where one can stand, brick and window bands to 300 m, a plain block with the right roof tone beyond.
- **A facade is data, not a model**: bays, floors, window size, sill, stone bands, a door; one shader draws it (`elevations.js`). A few numbers a building, a few minutes each once the photograph is squared up.
- **Give helpers whole subjects, not steps**: one takes one building from fetching to a table of numbers with its pictures. Only one person or agent changes the drawing code. Look at each table's overlay oneself before drawing.
- **Tests that pay:** the drawn heights against the survey (median and spread by part), outline points against drawn corners, triangles by year, the same shots before and after.
- **Watch the phone from the start:** graphics memory was the limit (a lost picture at about 440 MB), then heat. Large ground maps and trim on far buildings were the two big spenders.

- **A ray from a photograph is a direction, not a place.** Without a known plane it put a platform 125 m away 3-4 m off. If the thing still stands, ask the survey first (a metre grid of greatest heights, printed as text); use the photograph for what it looks like.
- **Before comparing, write down where the photographer stood and which way they looked**, and check it with one thing that is only on one side. One picture was read as the wrong end of a stand.
- **Take a colour from the sunlit and the shaded side together.** Steel noted as navy from a picture taken in shade was slate grey: blue sky colours every shadow.
- **Measure cost in pairs, old and new in turn, twice.** One reading alone said 81 ms and 10 pictures a second; it was the computer that was busy. In turn both versions gave 59-60 ms.
- **Arrive in every year, do not only step to it.** A cloud layer first made in 1962 froze the page there; stepping through the years never showed it. And three.js's loop ends for good at the first thrown error: catch and log it round each frame.
- **Look from the odd places too**: under each stand, at a corner seat, beside a walker, behind the press box. From the usual views none of the noise, the hidden fields or the black collars showed.
- **Ask with a ray whether a seat sees the field**, and give the next one that does. It costs one ray a point; test first against what hid the last seat.
- **The background of a picture atlas is seen**: at a distance its colour bleeds into the parts beside it. Fill it with the neighbour's colour, not black.
- **A photograph can lengthen a thing's life** as well as begin it: a fence thought gone was in a picture of five years later.
- **A hint shown on a press can be put away by that same press.** Show it after the event is over.
- **Long reckonings in small steps, by the clock**: the first play of a year took a third of a second or more in one frame, the walkers' ground as much. Yield by work done (cells marked), not by pieces; start while the years are still running; check that the result is the same to the byte.
- **Where one stands in the shade the eye gets used to it.** One shade for the view from outside and for under the stands is wrong for one of them.
- **A tour is one movement.** A close-up for each change, with the way back between, read as cuts and zooms. One slow turn round the whole, the years changing by the same clock, distance eased over the ring: 22 changes in about a minute. Measure it: never backwards, no jump between two frames, no change of distance one can see.
- **Choosing a year must not move the camera.** The view is the visitor's; only their own press on a place moves it.
- **"On the field" means at the play**, not at its middle: some ten metres behind the ball, facing the way it goes, and on to the next spot as soon as a play is over, not when the next begins.
- **Whatever drives where one can stand will drive through the eye.** A vehicle over the eye is not drawn (`people.js`). Find such things by running the clock in steps from one place, at desktop size: small windows have less traffic.

## What to take along

| Folder | What it is |
|---|---|
| `shared/render/` | surfaces: seating rows, brick, concrete, turf, trees, crowds, netting, edges. Its README has every fault and cure |
| `shared/engine/` | light, soft shadows, sky, haze, contact shade, final picture |
| `shared/app/` | the page's shell, camera, back key, frame rate counter |
| `tools/measure/`, `tools/aerial_crop.py`, `tools/photofit.py`, `tools/stamp.py` | measuring, registering, publishing |

To read with it: `docs/playbook.md` (the loop step by step, section 8 the pitfalls), `docs/mapping-findings.md` (maps and dates), `docs/look.md` (light), `evidence/grant-field/present-day.md` (one place measured from beginning to end, as an example).

## Rules that kept it honest

No guessed date and no guessed shape. What no source shows is not drawn, and the evidence file says so. Write the number down with its source the minute it is read; whatever was only remembered had to be measured again.
