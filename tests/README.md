# Render and interaction checks

Headless Chromium through Playwright. Each script serves the repository itself
(`page.route`, no server needed), opens `gatech/?still=2` (render on demand) and
writes its screenshots to the current folder, so run them from a scratch folder:

    cd /tmp/scratch && node ~/the-flats/tests/tour_test.js stadium tour

| Script | What it checks |
| --- | --- |
| `node compare_test.js` | Checks the paused opening, years, divider, keyboard, mobile layouts, game day and historical jumps. Set CHROMIUM for a system Chromium executable. |
| `bash scene.sh` | Scene panel, foliage, golden hour and orbit controls. Writes scene.png |
| `probe.js <path> <out.png> "<js>"` | Load a page, run a snippet with `app`, render, screenshot (the general tool) |
| `eye.sh <out.png> <x> <z> <yawDeg> [year] [pitch]` | A view at eye level in walk mode (0 = north, 90 = west) |
| `tour_test.js main\|full\|stadium <prefix>` | Every tour stop: are the buildings it adds on screen, does the clock only go forward; a screenshot per stop |
| `mouse_nav.js` | The map with a mouse (guidebook 6.33): a drag keeps the ground under the pointer, no turn, no card; a right-drag turns, a Shift-drag tilts, the wheel zooms, a click opens a card |
| `touch_test.js` | Map gestures with real multi-touch: drag, flick, pinch, twist, tilt, taps |
| `toolbar_test.js` | The toolbar fits the window at widths 390–1920 (no sideways scrolling, every button inside), the time of day in the toolbar or under More, never both |
| `stamp_test.js` | An old copy of the page reloads itself once; a current one does not |
| `photo_match.js heights\|render\|rings <fit.json> [out]` | The model against a photograph (guidebook 4.14): control-point heights from the model; the scene through a fitted camera at the photograph's size; outlines for an overlay |
| `perf_frame.js [phone\|desktop\|both] [parts\|foot\|soak]` | Frame times, triangles and draw calls in the six fixed views of `?bench` (guidebook 8.4), a picture of each; this machine's times only compare builds. `soak`: one view held 90 s, rested, measured again (8.12; 20 minutes here) |
| `perf_gc.js` / `perf_phone.js` | Load time, triangles by mesh, JS heap after GC (desktop / as an iPhone 13) |

`perf_*` need `--js-flags=--expose-gc` (set in the scripts). See
`docs/campus-guidebook.md`, section 7.
- `signal_queue.js`: the arithmetic of vehicles queueing at signals (a port of `people.js` `PLACE`; no browser). Guidebook 5.21.
