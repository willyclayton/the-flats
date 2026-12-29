# Render and interaction checks

Headless Chromium through Playwright. Each script serves the repository itself
(`page.route`, no server needed), opens `gatech/?still=2` (render on demand) and
writes its screenshots to the current folder, so run them from a scratch folder:

    cd /tmp/scratch && node ~/the-flats/tests/probe.js "gatech/?still=2&year=1953&at=stands" seat.png ""

| Script | What it checks |
| --- | --- |
| `explore_test.js [phone] [1\|2\|3]` | What a visitor presses: the years, a seat, the field, back out, night, the crowd, Compare, the photographs; that nothing scrolls and every control can be tapped. Run the parts side by side |
| `strollers_test.js [years]` | The people on foot: nobody in a wall, on the field or a carriageway, nobody faster than a brisk walk, and what they cost a frame |
| `probe.js <path> <out.png> "<js>"` | Load a page, run a snippet with `app`, render, screenshot (the general tool) |
| `eye.sh <out.png> <x> <z> <yawDeg> [year] [pitch]` | A view at eye level in walk mode (0 = north, 90 = west) |
| `stamp_test.js` | An old copy of the page reloads itself once; a current one does not |
| `photo_match.js heights\|render\|rings <fit.json> [out]` | The model against a photograph (guidebook 4.14): control-point heights from the model; the scene through a fitted camera at the photograph's size; outlines for an overlay |
| `perf_frame.js [phone\|desktop\|both] [parts\|foot\|soak]` | Frame times, triangles and draw calls in the six fixed views of `?bench` (guidebook 8.4), a picture of each; this machine's times only compare builds. `soak`: one view held 90 s, rested, measured again (8.12; 20 minutes here) |
| `perf_gc.js` / `perf_phone.js` | Load time, triangles by mesh, JS heap after GC (desktop / as an iPhone 13) |

`perf_*` need `--js-flags=--expose-gc` (set in the scripts). See
`docs/campus-guidebook.md`, section 7.
- `signal_queue.js`: the arithmetic of vehicles queueing at signals (a port of `people.js` `PLACE`; no browser). Guidebook 5.21.
