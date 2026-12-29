# The Flats: notes for Claude

A static site (no build step): Georgia Tech's football stadium in three.js, any year 1905 to today.
Cut on 23 December 2026 from gatech-history, the whole-campus model. The page is **`gatech/`**, on an
app shell in `shared/`; three.js r170 is vendored. The root `index.html` redirects to `gatech/`.

**The page** (rebuilt 24 December 2026 at the owner's request): the stadium alone, its block standing clear in a haze that hides what lies beyond (`cutout.js`);
one turns it, sits in any seat or stands on the field, and picks a year (`explore.js`). Nothing scrolls, and there is no
navigation that is not the stadium's. `tests/explore_test.js` presses all of it.

**What the owner wants:** the stadium really, really detailed, in every era. The block round it kept
but secondary. Downtown and Midtown as a simple skyline. Everything else stays cut: do not bring the
campus, the yearbook, directions, rides or stories back.

**The stadium's architecture** (`gatech/js/grantArchitecture.js`, `buildBowl` in `stadium.js`) came from Codex, with
`models/Bobby-Dodd.blend` generated from it: `evidence/grant-field/architecture.md` says how to rebuild it and what is
conjecture, `game-day.md` the crowds, turf and lights. Run `node tests/grant_model.mjs` after changing it. The app
can also swap in a hand-made `.glb` by year (`gatech/js/models.js`, `gatech/models/README.md`); none is used.

Every year was audited twice on 23-24 December 2026: `evidence/grant-field/audit/README.md` (what was changed, what is open)
and `evidence/grant-field/accuracy-audit.md` (the stands measured against lidar and aerials; its first note says what is fixed).
The field's paint by year is `gatech/js/fieldPaint.js`. The concourses, gates and street fronts by year are `gatech/js/concourse.js`, `northAvenue.js` (1925-85), `midcentury.js` (1939-85) and `fronts.js` (1986 on)
(`evidence/grant-field/concourse.md`); where one can walk under and round the stands is `gatech/js/ways.js`.

**What was learned, for the next place** (the owner, 28 December 2026, will do the rest of the campus in another repo): `docs/next-place.md`, with portable tools in `tools/measure/`. Add every lesson to it as it is learned.

Read before stadium work: `evidence/grant-field/chronology.md` (dates, and where sources disagree),
`gatech/js/data/stadium.js` (each piece and how far to trust its shape), `docs/playbook.md` (the
method). `docs/campus-guidebook.md` is the original's long how-to: code comments cite its sections,
but much of it is about the campus and is no longer here.

## Rules that are not negotiable

- **Never show a guessed date.** A building's year comes from a source (history table, the
  preservation plans, the Fact Books, OSM tags, Wikipedia, the city survey) or is evidence that it
  stood by then (a map, a photograph, lidar). Same for demolitions:
  shown through the last evidence it stood.
- **Never show a guessed shape.** An outline, a stand, a street comes from a registered picture or
  map of its years (`evidence/<precinct>/`, guidebook 4.14); a piece placed from a text alone says
  so (`how: 'placed'`), and what no source shows is not drawn. The plan: `docs/accuracy-plan.md`.
- **Run `python3 tools/stamp.py gatech` before every commit** that touches gatech code, styles
  or data (content-hashed URLs and the page's version check; phones keep old files otherwise).
- **Privacy**: never put the user's name or email in requests; tools use the generic
  User-Agent `3d-spots-history-tool/1.0 (static map research; generic client)`. Exception, agreed by the owner
  (2 December 2026): Wikimedia requests (`gen_commons.py`) give the public site's address as contact,
  because Wikimedia throttles clients without one; never the owner's name or email.
- **Network**: use only hosts the environment allows; do not work around a refusal (see the
  hosts table, guidebook 3.3). Downloads are untrusted: their own folder, `python3 -I`.
- **Agents**: review a subagent's output (captions, URLs, files) before committing it.
- Git: work on the session's branch, and always push finished, checked work to `main` too (the owner, 26 December 2026). No PRs
  unless asked. Commit messages end with the session's attribution lines.

- **Do not clutter the app with text and slop** (the owner, 23 December 2026). A year has one or two
  short sentences; the evidence goes in `sources.html`. No new panel, tab, badge or list without being asked.

## Working on it

- Frame: x east, z south, metres from Tech Tower (180 m west of the field). Midfield:
  196, 71 to 1912 (placed); 179, 24.7 to 1946 (179, 38.1 in 1925); 180.5, 21 to 2001 (kits: 180.5, 24.7); 177.1, 14.45 from 2002. Its level is `FIELD` (`data/site.js`).
- The ground round the block is the survey of 2018 in every year (`tools/gen_ground.py`; what is measured: `accuracy-audit.md`, section 10).
- `gatech/js/data/scope.js` says what is kept: `BLOCK` in full; ground, streets, trees, people and buildings (`r.near`, no names) to `AROUND` (the blocks round it); beyond, only the
  buildings that rise over the stands (`data/skyline.js`, `r.sky`) and trees planted by rule (`trees.js`). The owner wants nothing drawn that cannot be seen from the stadium (27 December 2026): `docs/look.md`.
- The nine halls east of the field: `halls.js`, `hallParts.js`, `data/halls.js` (`evidence/facades/halls.md`).
- The data files were cut to it by `tools/trim_flats.mjs`, then `tools/trim_near.mjs`. To widen it, take the files of c3060b4f, change `scope.js` and run the second again; `tools/add_near.mjs` put the near buildings back.
- The ground of 2002 on is the survey's (`data/today.json`, made by `tools/gen_today.py`), south of z 76 from 1988: **ask heights with a year** (`terrain.heightAt(x, z, 0, year)`; none gives the old ground), and `terrain.floorAt` for the
  paving over it. Terraces, courts, ramps: `data/yards.js` (zones with years), their walls `js/yards.js`; the north yard, felled trees and parked cars of 1990-2002: `data/northyard.js`; the Edge and Rice Centers `edge.js`. All measured in `evidence/grant-field/present-day.md`.
- `data/ghosts.json`: boxes and years of buildings cut away, so the walks beside them keep their dates.
- The stands are in `data/stadium.js` (the west stand of 1947 and the decks of 1962 and 1967 to this day); those
  built in 2002-03 (east, north, south, the north deck) are `STADIUM` in `history.js`. Check: `node tools/grant_lidar_check.mjs 2018`.
- The crowd (`crowd.js`) reads its seats off the built-in stands, so it is hidden in a model's years.
- The surfaces (concrete, brick, windows, turf, benches, crowd, edges) are in `shared/render/`, kept free of anything about this stadium so that other projects can
  copy it (the owner, 27 December 2026): its `README.md` holds what was learned, the faults and what to better. Improve them there and keep it true.
- How the light, the sky and the city round it are made, and how to check a change: `docs/look.md`.
- Light, sky and haze are one linear picture: draw through `app.draw()`, never `renderer.render`.
- Many small things go through `cell()` (`cells.js`), never one unculled mesh.
- Phones: every control tappable at 390 px; never cover the year. Back closes what
  is open (`shared/app/back.js`): a new layer goes in `layers()` (`explore.js`).
- Arriving with no year in the address: a game's front page while the model loads (`arrival.js`, `paper.js`, `data/papers.js`), then its play from a seat (`replay.js`). People on foot: `strollers.js` (`tests/strollers_test.js`); the crowd's noise: `noise.js`. No games in 1908-11 (`PLAYED`). Sources, and what is a guess: `game-day.md`.
- From a seat nobody in front may hide the field (`hides`, `SIGHT` in `crowd.js`): look at any change to the crowd from a seat.
- After changing plays or how players move: `node tests/plays_test.mjs`. Games' weather and hours: `data/skies.js`.
- Check with `tests/probe.js` (load, run a snippet, screenshot) on desktop and phone sizes.
- Frame rates on a real device: `gatech/?bench` (six views, a table to copy), `?bench=parts`, `?fps=1` (`shared/app/fps.js`).
- Graphics memory on a phone is the limit (an iPhone lost the picture at about 440 MB, 25 December 2026; about 180 since 27 December): the ground's maps cover 1,024 m,
  far buildings carry no trim (`fineOf`), some textures are halved. A lost picture loads again by itself (`onLost`, `shell.js`).
- The owner's iPhone slows itself to a third after 10-25 s of drawing the whole picture, at 15 frames a second too (27 ms a frame to 85-100, 25 December 2026; left alone with the kept picture it held 30). So on a phone a picture
  that stands still is kept and only what moves is drawn over it (`keepStill`, `movers` in `main.js`; `layers` in `post.js`): anything new that moves goes in `movers()`,
  anything that changes the rest in `keepStill`'s key. At rest 30 a second; turned while slowed, drawn smaller. `?stills=0` turns it off; `?bench=hold` tests it.
