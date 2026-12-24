// Grant Field, piece by piece and era by era, in the model's frame (x east, z south, metres from
// Tech Tower). The dates' sources are in evidence/grant-field/chronology.md; the shapes' sources
// are named on each piece (`src`: ids in evidence/grant-field/, see its catalogues):
//   a49     the vertical aerial photograph of 1 March 1949 (Georgia State University Library),
//           registered to the frame on 34 points (median residual 0.6 m): rectified/1949-gsu-aerial
//   bp52    The Blue Print 1952, p. 6: the oblique aerial photograph (img/bp1952-p6-aerial)
//   bp61    The Blue Print 1961: the east stand from the west press box
//   bp74    The Blue Print 1974: the oblique aerial from the south-east
//   al25    Georgia Tech Alumnus, 1925: the photograph of the North Avenue entrance
//           (img/alum1925-north-ave-entrance)
//   sb11    the Sanborn fire-insurance map of 1911, sheet 48 (rectified/1911-sanborn)
//   hsr     the Historic Structures Report of 2020 (rows, treads, risers, the stands' parts)
//   lidar   the 2018 lidar survey (data/lidar.json `stadium`): the three stands that still stand (the west
//           stand of 1947 and both decks): front edge, rake, top and length read off its cross-sections
//           (evidence/grant-field/accuracy-audit.md, 9)
//   fulton  Fulton County's aerial photographs of 2000, 2018 and 2022 (not redistributed)
// `how` says how far to trust the shape: 'measured' (traced on a registered picture, within about
// 2 m), 'counted' (its parts counted on a photograph, set on a measured line), 'placed' (the
// sources say it stood and roughly where; its size here is not from a picture: to be replaced).
// The stands built in 2002-03 are STADIUM in history.js (measured by the 2018 lidar survey). The west
// stand of 1947 and the decks of 1962 and 1967 were not rebuilt then: they are here, for all their years.
//
// A stand: `line` is its front row (points, or { arc: [cx, cz, r, bearing0, bearing1] } with
// bearings in degrees clockwise from north), then rows, tread and riser (metres), y0 (the front
// row's floor above the field), walks (cross-aisles: after which row, how wide), what its back is,
// the aisles' spacing along the front row and the point they are counted from (mark), and its
// vomitories (after which row, how many rows deep, how far apart).
import { SEAT, BACK } from '../stadium.js';

// the front rows of the three stands of the horseshoe, on the aerial of 1949 (the west one between the
// aerial's 140.5 and the survey's 140.8)
const XW = 140.6, XE = 220.3;
// the quarter-mile track on the aerial of 1949: straights from z -31 to 84, the ends half ellipses (the
// south one flatter than a half circle); its outer edge is the front of the stands
const TRACK49 = { inner: [{ arc: [181.4, -31, 33.9, 270, 450], rz: 25 }, { arc: [181.4, 84, 33.9, 90, 270], rz: 22 }],
  outer: [{ arc: [180.45, -31, 39.85, 270, 450], rz: 32.5 }, { arc: [180.45, 88, 39.85, 90, 270], rz: 23.5 }] };
const shiftX = (ring, dx) => ring.map((q) => ({ ...q, arc: [q.arc[0] + dx, ...q.arc.slice(1)] }));

// the steel north stand's frame: columns at the front and the back of its raised part, clear of the track beneath
// (measured aisles and stair mouths: the places along a stand, off the county's photographs)
const alongZ = (x, zs) => zs.map((z) => [x, z]), alongX = (z, xs) => xs.map((x) => [x, z]);
const NFRAME = { cols: [0.03, 0.97], rear: false, rail: false };
export const GRANT_FIELD = {
  centre: [180.5, 24.7],
  // the football field, era by era (its paint: fieldPaint.js). Moved north and west with the new
  // grass before the 2002 season (audit/e, f and g)
  // (before 1947 the field lay a little to the west: the texts say the field and the track were
  // moved east for the new west stand, by how much is not recorded)
  fields: [
    { y: 1913, g: 1947, c: [179, 24.7], how: 'placed' },
    { y: 1947, g: 1971, c: [180.5, 24.7], how: 'measured', src: ['a49', 'bp52'] },
    { y: 1971, g: 1995, c: [180.5, 24.7], synthetic: '#4a7a38', how: 'placed', src: ['GTAA 2020 turf'] },
    { y: 1995, g: 2002, c: [180.5, 24.7], how: 'placed', src: ['GTAA 2020 turf'] },
  ],
  pieces: [
    // ------------------------------------------------ the athletic field on the map of 1911
    // (wooden stands built by students from 1905: these are the ones the map of 1911 draws; they
    // went when the county graded the field and the first concrete stand was built, from 1913)
    { id: 'grand11', kind: 'stand', y: 1908, g: 1913, how: 'measured', src: ['sb11', 'map 1908'], line: [[138.5, 71], [136.5, 48], [144, 37.5]], centre: [170, 60],
      rows: 10, tread: 0.8, riser: 0.42, y0: 0.5, front: 0.8, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 12 },
    { id: 'grandroof11', kind: 'roof', on: 'grand11', y: 1911, g: 1913, w: 8, up: 3.4, posts: 4.5 },
    { id: 'court11', kind: 'stand', y: 1911, g: 1913, how: 'measured', src: ['sb11'], line: [[138, 73], [138.5, 89.5], [129.5, 89.5], [129.5, 79]], centre: [134, 82],
      rows: 3, tread: 0.75, riser: 0.35, y0: 0.1, front: 0.4, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 30 },
    { id: 'north11', kind: 'stand', y: 1908, g: 1913, how: 'measured', src: ['sb11', 'map 1908'], line: [[183, 18.5], [217, 18.5]], centre: [200, 60],
      rows: 11, tread: 0.8, riser: 0.4, y0: 0.3, front: 0.7, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 11 },
    { id: 'east11', kind: 'stand', y: 1908, g: 1913, how: 'measured', src: ['sb11', 'map 1908'], line: [[248, 40], [248, 82]], centre: [200, 60],
      rows: 6, tread: 0.8, riser: 0.4, y0: 0.3, front: 0.7, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 14 },

    // Documented temporary configurations only, without assuming continuous use.
    ...[1925,1944,1945,1950].map(y => ({ id: 'temporaryNorth'+y, kind: 'stand', y, g:y+1, how:'placed',
      src:['hsr','Alumnus 1950'], line:[[149,-62],[211,-62]], rows:y===1950?20:y===1925?10:12,
      seat:SEAT.timber, back:BACK.boards, tread:0.72, riser:0.36, aisle:12.4, parapet:0 })),
    // the wooden stand that joined the west stand to the south curve (hsr; 'joined the west and south stands',
    // 1944): the west stand's front carried straight on to the curve's end, as the audit of 1925-46 reads
    // the aerial of 1945 (not the diagonal first drawn). Its rows are the west stand's; in timber by the text
    { id:'woodLink25', kind:'stand', y:1925, g:1947, how:'placed', src:['hsr'],
      line:[[XW-9.1,62],[XW-9.1,79.5]], rows:23, tread:0.762, riser:0.356, y0:0.1, front:1.1, seat:SEAT.timber, back:BACK.boards, parapet:0, aisle:27 },
    { id: 'westStairs', kind: 'original', y: 1914, g: 1947, rows: 23, how: 'placed', src: ['hsr'] },
    { id: 'westRemnant', kind: 'original', y: 1947, rows: 18, how: 'placed', src: ['hsr'] },
    // Eight 80 ft towers, four a side (caption of 1929); lattice masts with two rows of four lamps on
    // the pictures of 1932 and 1945. Which four places each side: an even spread, not measured.
    // On the east the photographs of November 1935, 1939, 1941 and 1946 (Lane Brothers and the AJC at Georgia State,
    // Georgia Tech Archives) show three, not four: square lattice masts standing on the stand's rim, about 13 m above
    // it, behind the first, third and fifth mouths from the north (where the towers of 1947 stand). On the west
    // two are seen in 1939-43 on a frame that does not reach the stand's ends: the caption's four are kept there.
    { id:'earlyLights29', kind:'lights', style:'early', y:1929, g:1947, how:'placed',
      src:['Technique 1929','Alumnus 1931'], at:[-36,-6,24,54].map(z=>[112,z,24.4]) },
    { id:'earlyLightsE29', kind:'lights', style:'early', y:1929, g:1935, how:'placed',
      src:['Technique 1929','Alumnus 1931'], at:[-36,-6,24,54].map(z=>[248,z,24.4]) },
    { id:'earlyLightsE35', kind:'lights', style:'early', y:1935, g:1947, how:'counted',
      src:['gsu-lane-15412','gsu-ajc-12661','gsu-ajc-8639'], at:[-15,23,57].map(z=>[245,z,13,11]) },
    { id: 'southPA29', kind: 'speaker', y: 1929, g: 1940, how: 'counted', src: ['alum51024_p11_106_168'] },
    // ------------------------------------------------ the first concrete stand, 1913-1947 (west)
    // 22-24 rows of 30 in by 14 in, the first row 44-48 in above the field, about 5,500 seats (hsr);
    // its front stood 30 ft behind the front of the stand of 1947, which was built over it. Half
    // was ready for 1914 and the whole by 1915: which half is not recorded, so one piece
    { id: 'west13', kind: 'stand', y: 1914, g: 1947, how: 'placed', src: ['hsr'], line: [[XW - 9.1, -46], [XW - 9.1, 62]],
      rows: 23, tread: 0.762, riser: 0.356, y0: 0.1, front: 1.1, seat: SEAT.concrete, back: BACK.wall, endBack: BACK.wall, bay: 5.1, aisle: 27 },
    // its timber cover of twenty-one bays over the top third: last seen in 1920, gone on the panorama of
    // 14 November 1925. It stopped short of the north end (Blue Print 1918, 1920); by how much is a guess
    { id: 'cover15', kind: 'roof', on: 'west13', y: 1915, g: 1925, how: 'counted', src: ['hsr'], from: 0.1, w: 6.5, up: 3.2, posts: 4.63 },
    // the press box of 1920: a small wooden hut on top of that roof, near its middle (gta-vac002-416)
    { id: 'presshut20', kind: 'hut', y: 1920, g: 1925, how: 'placed', src: ['gta-vac002-416'], at: [109.5, 8], w: 2.6, len: 6, h: 2.4, up: 3.5, on: 'west13' },
    // the wooden east stand of 1913-14 (hsr: "entirely of wood"), until the concrete one of 1924:
    // its size is not recorded
    { id: 'east14', kind: 'stand', y: 1914, g: 1924, how: 'placed', src: ['hsr'], line: [[XE + 1, 60], [XE + 1, -20]],
      rows: 14, tread: 0.76, riser: 0.36, y0: 0.3, front: 0.8, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 13 },

    // ------------------------------------------------ the horseshoe: east 1924, south 1925
    // east: seventeen rows, a cross-aisle, the vomitories' mouths behind it, twenty rows more (37 counted
    // on the photograph of 1932, bp1933: 16-17 and 20-21). The aerial of 1949 gives the depth (26.2 m),
    // the walk (x 232.4) and the length (z -48 to 79.5), so the tread is 26 in; the rise is not recorded.
    // On Techwood Drive an arcade of round arches (about 4.8 m apart, bp52: 22 open and three blind)
    ...[ [1924,1986,SEAT.dark], [1986,2002,SEAT.aluminium] ].map(([y,g,seat]) => ({
      id: y === 1924 ? 'east24' : 'east86', kind: 'stand', y, g, how: 'measured', src: ['a49', 'bp1933', 'bp52', 'bp61'], line: [[XE, 79.5], [XE, -48]],
      rows: 37, tread: 0.66, riser: 0.29, y0: 0.3, front: 1.2, walks: [{ after: 17, w: 1.6 }], seat, back: BACK.arcade, endBack: BACK.wall, bay: 4.82,
      // (twelve aisles 9.75 m apart and a mouth on every second one, as the aerial of 1949 and the county's
      // photograph of 2000 have them: "13 sections ... about 6 vomitories at every second aisle", bp52)
      aisle: 9.75, aisles: alongZ(XE, [-40.75, -31, -21.25, -11.5, -1.75, 8, 17.75, 27.5, 37.25, 47, 56.75, 66.5, 76.25]),
      voms: { row: 17, rows: 6, at: alongZ(XE, [-31, -11.5, 8, 27.5, 47, 66.5]) } })),
    // south: the front row is a half ellipse (13 points traced on the aerial of 1949 fit one to 1.5 m, a
    // half circle only to 2.5: the end was flatter than a semicircle) that runs on straight to the side
    // stands at z 79.5; the rows follow it and are cut off by the outer wall (a circle, 15 points to
    // 1.5 m) and by a wall along x 120 at the west, so the stand is 27 m deep at its ends and 20 m at
    // the middle. 21 rows, the cross-aisle, 12 more (counted in 1929); the tread as the east stand's
    { id: 'south25', kind: 'stand', y: 1925, g: 1985.95, how: 'measured', src: ['a49', 'bp52'], line: [[XE, 79.5], { arc: [179.5, 88, 39.8, 90, 270], rz: 23.5 }, [XW, 79.5]], centre: [180, 60],
      rim: [{ arc: [177.2, 62.4, 68.8, 80, 236.3] }, [120, 99.5], [120, 79]], rows: 33, tread: 0.66, riser: 0.29, y0: 0.3, front: 1.2, walks: [{ after: 21, w: 1.6 }], parapet: 2.8, seat: SEAT.dark, back: BACK.arcade, bay: 4.2,
      aisle: 12.2, mark: [186.6, 111.5], voms: { row: 21, rows: 5, every: 12.2, h: 2 } },
    // the North Avenue front of the horseshoe (1925): a straight stuccoed wall of round-arched
    // gateways between two Mission-gabled towers (the alumni office in the east one). Plan from
    // the 1949 aerial (the towers 147..153 x 134..138 and 202.5..209 x 133..137); the heights
    // counted off the 1925 photograph of the entrance (a gate 3.7 m wide, the parapet about
    // 8.5 m, the towers a third higher); eleven gateways. The curved gable profile follows al25.
    // It went with the south stand (the end of the front itself is not recorded)
    { id: 'front25', kind: 'wall', y: 1925, g: 1985.95, how: 'measured', src: ['a49', 'al25'], line: [[153, 136.6], [202.5, 136.6]], ground: true,
      w: 0.6, h: 8.5, look: BACK.gates, bay: 4.5 },
    { id: 'towerW25', kind: 'wall', y: 1925, g: 1985.95, how: 'measured', src: ['a49', 'al25'], line: [[147, 134], [153, 134]], ground: true, w: 4, h: 11.5, look: BACK.stucco, bay: 6 },
    { id: 'towerE25', kind: 'wall', y: 1925, g: 1985.95, how: 'measured', src: ['a49', 'al25'], line: [[202.5, 133], [209, 133]], ground: true, w: 4, h: 11.5, look: BACK.stucco, bay: 6.5 },
    // the cinder track (on the drawing of the grounds published in 1915, in use in 1916), until the field was moved in 1946-47
    // (its place is not measured: the inner edge of the oval of 1949, 1.5 m to the west with the field; the outer
    // edge where the stands of 1924-25 have their feet, which have not moved)
    { id: 'track25', kind: 'track', y: 1915, g: 1947, how: 'placed', inner: shiftX(TRACK49.inner, -1.5), outer: TRACK49.outer },

    // ------------------------------------------------ the west stand of 1947 (it still stands)
    // 25 rows, the cross-aisle, 12 steeper rows with the five vomitories (hsr: the lower two thirds at a
    // lower slope than the upper third), a walk along the top and over it a press level on cantilevered
    // beams with a flat roof (the photographers' deck); ten sections; a tight round ramp at each end;
    // three light masts on the roof (bp52). Plan from the aerial of 1949: z -50 to 79.5, the seats to
    // x 120, the mouths 116-120 at z -37, -13.5, 11.5 and 35, the gallery 106-115.6. Heights from the
    // survey of 2018: the first row 1 m above the field, 0.41 m a metre to the cross-aisle (x 120),
    // 0.52 above it, seen up to x 111 at 13.9 m, where the deck of 1967 covers it. The same stand to
    // this day (it was not rebuilt). Its benches are as bright as the decks' in the county's photograph of
    // 2000 (tan in a photograph of 1985; the change is not recorded), and the survey has its south end at
    // z 77.5, two metres short of the aerial of 1949
    ...[[1947, 2000, SEAT.concrete, 79.5], [2000, undefined, SEAT.aluminium, 77.5]].map(([y, g, seat, south]) => ({
      id: y === 1947 ? 'west47' : 'west03', kind: 'stand', y, g, how: 'measured', src: ['a49', 'lidar', 'fulton', 'bp52', 'hsr'], line: [[XW, -50], [XW, south]],
      rows: 37, tread: 0.76, riser: 0.32, steeper: { from: 25, riser: 0.4 }, y0: 0.1, front: 0.6, walks: [{ after: 25, w: 1.3 }], topWalk: 5.5, seat, back: BACK.wall, bay: 4.8,
      // (ten aisles 11.7 m apart, eleven sections; the five mouths 3 m wide and 5 m deep on the cross-aisle
      // at the first, third, fifth, seventh and ninth aisle: the county's photograph of 2018, to 0.3 m)
      aisle: 11.7, aisles: alongZ(XW, [-37.8, -26.1, -14.4, -2.7, 9, 20.7, 32.4, 44.1, 55.8, 67.5]),
      voms: { row: 25, rows: 6, at: alongZ(XW, [-37.8, -14.4, 9, 32.4, 55.8]) } })),
    { id: 'press47', kind: 'box', open: true, on: 'west47', y: 1947, g: 1966.9, how: 'measured', src: ['a49', 'bp52', 'alum1958-crowd-b'], o0: 25, w: 9.6, y0: 16, h: 4.2, bay: 5 },
    // a second deck on its roof, over the middle of the stand: not there in the winter of 1951-52,
    // there in the season of 1956 (its length off the photograph of 1958)
    { id: 'pressdeck56', kind: 'box', open: true, on: 'west47', y: 1956, g: 1966.9, how: 'placed', src: ['alum1958-crowd-b'], from: 0.42, to: 0.67, o0: 27.8, w: 5, y0: 20.2, h: 2.8, bay: 3.5 },
    { id: 'rampN47', kind: 'ramp', y: 1947, how: 'measured', src: ['a49'], at: [106.5, -69], w: 7, len: 12, top: 13 },
    { id: 'rampS47', kind: 'ramp', y: 1947, how: 'measured', src: ['a49'], at: [103, 89], w: 10, len: 18, top: 13 },
    // the sprint straight: the track's west side carried on north to Third Street (a49): read at x 142 to 150, a metre
    // and a half off the straight it continues (140.5 to 147.5, read to half a metre), so drawn on that
    { id: 'chute47', kind: 'strip', y: 1947, g: 1958, how: 'measured', src: ['a49'], ring: [[140.5, -131], [147.5, -131], [147.5, -31], [140.5, -31]] },
    { id: 'masts47', kind: 'lights', style: 'pylon', y: 1947, g: 1966.9, how: 'counted', src: ['bp52'], at: [[108, 50.5, 14.2, 20.2], [108, 15.5, 14.2, 20.2], [108, -19.5, 14.2, 20.2]] },
    // the quarter-mile track with concrete kerbs, laid 1946-47; from 1971 with a dark surface and white
    // lanes, as on the colour photograph of 11 October 1985, the last sight of it (yb/1985)
    { id: 'track71', kind: 'track', lanes: 6, y: 1971, g: 1985.95, how: 'measured', src: ['a49', 'cm_35aebadba191'], ...TRACK49 },
    // the fence between the field and the track: a low rail in the pictures of 1956 to 1964, wire in 1969-85
    { id: 'fence56', kind: 'fence', y: 1956, g: 1969, how: 'counted', src: ['alum1958-crowd-a'], ...TRACK49, h: 1, board: true },
    { id: 'fence69', kind: 'fence', y: 1969, g: 1985.95, how: 'counted', src: ['cm_35aebadba191'], ...TRACK49, h: 1.2 },
    // the tall flagpole inside the south-east curve (1958, 1964, 1985): its place is by eye
    { id: 'flag58', kind: 'flagpole', y: 1958, g: 1985.95, how: 'placed', src: ['alum1958-crowd-a', 'cm_35aebadba191'], at: [205, 91], h: 24 },
    // the scoreboards of the south stand: a dark board with a raised centre by autumn 1958, seen to about
    // 1973, and the one of 1982 with a white and a red panel and the loudspeakers on top (yb/1985).
    // Nobody's advertising is drawn. Sizes scaled off the photographs, about 1 m either way
    { id: 'board58', kind: 'board', style: 'wings', y: 1958, g: 1982, how: 'counted', src: ['alum1958-crowd-a'], at: [177, 134.4], w: 10, h: 4.5, on: 'south25', up: 3.6 },
    { id: 'board82', kind: 'board', style: 'panels', y: 1982, g: 1985.95, how: 'counted', src: ['cm_35aebadba191'], at: [178.6, 134.4], w: 15.9, h: 5.6, on: 'south25', up: 3.4 },
    // the press box on the east stand's rim (1932, 1936, 1938, 1945; last noted 1951)
    { id: 'pressE32', kind: 'hut', y: 1932, g: 1952, how: 'measured', src: ['bp1933', '1945 aerial'], at: [244.5, 37.35], w: 3, len: 11.5, h: 2.6, up: 1, on: 'east24' },
    { id: 'track47', kind: 'track', y: 1947, g: 1971, how: 'measured', src: ['a49'], ...TRACK49 },
    // steel floodlight towers behind the east stand: three (their shadows on bp52, all three on the aerial
    // of 1957, two on bp61; taken down for the deck). Their height is not measured
    // (three lattice towers stand behind the full east stand on a photograph the library dates 1947: Lane Brothers 1909
    // at Georgia State; their form on a commencement print of 1950-55)
    { id: 'towers50', kind: 'lights', y: 1947, g: 1962, how: 'measured', src: ['bp52', 'bp61', 'bp1957'], at: [[248.5, -15, 34], [248.5, 23, 34], [248.5, 57, 34]] },

    // ------------------------------------------------ 1958-1967: the north stand and the decks
    // the permanent north stand of 1958, over the track's north curve (bp74: a straight stand up to the
    // gymnasium's wall). Its plan off the county's photograph of 2000: the front 48 m wide (x 157.2 to
    // 205.5, z -38.8), the sides straight for ten rows, then splayed out to x 150.2 and 214.4 and straight
    // again to the back at z -64.3; an aisle at each end of the front block and at x 174.5 and 189.7; four
    // stair mouths 1.7 m wide at z -58.5 to -53.6, just outside those aisles, at x 156.6, 172.8, 191.9 and
    // 207.8 (four sections and four mouths in a note of 1962 too). Rows are not counted: as many 30 in treads as that depth holds; the rise is not recorded.
    // Dark plank benches (a photograph of 1969; bright
    // by 2000, the change not recorded). A steel stand that reached over the track (Alumnus 1958; still
    // over it in 1980): the curve passes under its upper rows, so from the eleventh row up it is drawn
    // as a deck on its frame, open beneath
    { id: 'north58f', kind: 'stand', y: 1958, g: 2001, how: 'measured', src: ['fulton', 'bp74'], line: [[157.2, -38.8], [205.5, -38.8]], centre: [180.5, 24.7],
      rows: 10, tread: 0.76, riser: 0.4, y0: 0.5, front: 1.2, topWalk: 0, parapet: 0, seat: SEAT.dark, back: BACK.steel, bay: 6, aisles: alongX(-38.8, [174.7, 190.1]), plan: false },
    { id: 'north58', kind: 'stand', deck: true, frame: NFRAME, y: 1958, g: 2001, how: 'measured', src: ['fulton', 'bp74'], line: [[157.2, -46.4], [205.5, -46.4]], centre: [180.5, 24.7],
      rows: 23, tread: 0.76, riser: 0.4, y0: 5.69, front: 0.01, seat: SEAT.dark, back: BACK.steel, bay: 6, aisles: alongX(-46.4, [174.7, 190.1]),
      voms: { row: 9, rows: 6, w: 1.8, at: alongX(-46.4, [172.75, 191.85]) } },
    ...[[157.2, 150.2, 'W', 156.2], [205.5, 214.4, 'E', 207.8]].flatMap(([x, out, side, mouth]) => [
      { id: 'north58splay' + side, kind: 'stand', y: 1958, g: 2001, how: 'measured', src: ['fulton'], line: side === 'W' ? [[x - 0.1, -46.4], [x, -46.4]] : [[x, -46.4], [x + 0.1, -46.4]],
        skew: side === 'W' ? [Math.abs(out - x) / 6.08, 0] : [0, Math.abs(out - x) / 6.08], centre: [180.5, 24.7],
        deck: true, frame: NFRAME, rows: 8, tread: 0.76, riser: 0.4, y0: 5.69, front: 0.01, topWalk: 0, parapet: 0, seat: SEAT.dark, back: BACK.steel, bay: 6, aisle: 60, plan: false },
      { id: 'north58wing' + side, kind: 'stand', y: 1958, g: 2001, how: 'measured', src: ['fulton'], line: [[Math.min(x, out), -52.48], [Math.max(x, out), -52.48]], centre: [180.5, 24.7],
        deck: true, frame: NFRAME, rows: 15, tread: 0.76, riser: 0.4, y0: 8.89, front: 0.01, seat: SEAT.dark, back: BACK.steel, bay: 6, aisle: 60,
        voms: { row: 1, rows: 6, w: 1.6, at: alongX(-52.48, [mouth]) } }]),
    // the steel upper deck over the east stand, 1962: it still stands, so its size is the survey's of
    // 2018: the front edge at x 230.9, the first row 12.1 m above the field, 0.655 m a metre up to
    // 24.9 m at x 251, from z -48.5 to 78.5. Thirty rows and eight sections (hsr)
    { id: 'east62', kind: 'stand', deck: true, y: 1962, how: 'measured', src: ['lidar', 'hsr', 'bp74'], line: [[230.9, 78.5], [230.9, -48.5]],
      rows: 30, tread: 0.67, riser: 0.44, y0: 10.15, front: 1.1, seat: SEAT.aluminium, back: BACK.steel, bay: 7.9375, aisle: 15.875,
      // (eight mouths, an aisle through each, not evenly spaced: 14.6, 14.6, 19.6, 13.8, 19.6, 14.6, 14.6 m apart on
      // the county's photographs of 2000, 2010 and 2022 alike; that of 2018 is joined across the deck. Where the whole
      // set lies is good to 1.5 m: a deck 20 m up leans on a photograph)
      aisles: alongZ(230.9, [-40.1, -25.6, -11, 8.6, 22.4, 42, 56.6, 71.1]), voms: { rail: true, row: 10, rows: 6, at: alongZ(230.9, [-40.1, -25.6, -11, 8.6, 22.4, 42, 56.6, 71.1]) } },
    // its lamp racks along the deck's rear top (bp74: "along the rear top of both upper decks";
    // three in view): the 2018 survey has three banks 12 m long at x 251, z -20, 23 and 57; the
    // county's photographs from 2006 their shadows on Techwood Drive (2000-2005 too coarse there).
    // That these are the racks of 1962 is not shown: placed from 1963 by bp74 (guidebook 4.23.1)
    // Their form on a game photograph of 1962-66 (the deck up, the west stand still one tier: AJC negative 14020 at
    // Georgia State) and the vertical of 22 November 1968: an open braced trestle on the rear rail, a platform,
    // two rows of about ten large floodlights, a ladder; narrow white frames from Techwood Drive in 2013. The top
    // is the survey's (33.2 m above the field). Rows and lamps after 1968 are not resolved on any picture.
    { id: 'racks62', kind: 'lights', style: 'trestle', y: 1963, how: 'measured', src: ['bp74', 'lidar', 'fulton'], lamps: [10, 2],
      at: [[250.4, -20.0, 5.8, 24.4], [250.4, 23.0, 5.8, 24.4], [250.4, 57.0, 5.8, 24.4]] },
    // the west upper deck of 1967 (twelve bays, seven vomitories: hsr), over Fowler Street: it still
    // stands, so its size is the survey's of 2018: the front edge at x 107.3, the first row 23.9 m above
    // the field, 0.6 m a metre up to 34 m at x 91, a walk behind to x 86, from z -51 to 84.5. Its rows
    // are not recorded: 26 fit the 7,339 seats it added and that depth, at a 24 in tread
    { id: 'west67', kind: 'stand', deck: true, y: 1967, how: 'measured', src: ['lidar', 'hsr'], line: [[107.3, -51], [107.3, 84.5]],
      rows: 26, tread: 0.62, riser: 0.37, y0: 22.4, front: 1.1, topWalk: 3, seat: SEAT.aluminium, back: BACK.steel, bay: 11.29, aisle: 19,
      // (seven mouths 19 m apart, an aisle through each: the county's photographs of 2010 and 2022 for the spacing.
      // Their place along the deck from two photographs taken from the ground, which do not lean as an aerial does:
      // the camera of the AJC's print of 26 August 1989 solved on the stand (fits/gsu-ajc-9736.json: 7 px with the
      // south mouth at z 71.5, 22 px at 73.5), and the front view of 25 July 1967, where the south mouth is 0.69 of
      // a spacing from the deck's south end)
      aisles: alongZ(107.3, [-42.5, -23.5, -4.5, 14.5, 33.5, 52.5, 71.5]), voms: { rail: true, row: 7, rows: 6, at: alongZ(107.3, [-42.5, -23.5, -4.5, 14.5, 33.5, 52.5, 71.5]) } },
    // the press level of 1967 "between the present lower West Stands and the new double-deck" (Alumnus
    // 1966), and the 32 suites and new press level ready for the 1992 season (audit/e): on the
    // walk behind the stand's top row, the upper level set back: the survey steps up there from 14 m at
    // x 111 to 16 and 18 m before the deck's edge at 107. Their depth is not recorded
    ...[0, 2.55].flatMap((up) => [[1992, 2000, 'west47'], [2000, undefined, 'west03']].map(([y, g, on]) => ({ id: (y === 1992 ? 'suites92' : 'suites03') + (up ? 'b' : 'a'), kind: 'box', on, y, g, how: 'placed', src: ['hsr', 'lidar'], o0: up ? 31.3 : 29.7, w: 4, up, h: 2.5, bay: 2.4 }))),
    // Measured through the camera of the AJC's print of 26 August 1989 (fits/gsu-ajc-9736.json, good to 1 m): a
    // press box slung at the deck's front edge from z 1 to 45, 21.7 to 25 m above the field, a band of windows over
    // a white band lettered WELCOME TO BOBBY DODD STADIUM AT HISTORIC GRANT FIELD (the lettering is not drawn); a
    // floor's white edge the whole length at 17.5 to 18.7 m; behind the stand's top row a white wall from z 8 to
    // 34.5 only, open floors either side. The slung box is on the front view of 25 July 1967 too.
    { id: 'press67', kind: 'box', on: 'west47', y: 1967, g: 1992, how: 'measured', src: ['hsr', 'gsu-ajc-9736'], from: 0.455, to: 0.663, o0: 29.7, w: 4, h: 2.6, bay: 2.4 },
    { id: 'pressbox67', kind: 'box', on: 'west47', y: 1967, g: 1992, how: 'measured', src: ['gsu-ajc-9736', 'gta-va494'], from: 0.4, to: 0.745, o0: 31.3, w: 4, y0: 21.7, h: 3.3, bay: 2.4 },
    { id: 'pressfloor67', kind: 'wall', plan: false, y: 1967, g: 1992, how: 'measured', src: ['gsu-ajc-9736'], line: [[109.3, -50], [109.3, 84]], w: 5, y0: 17.5, h: 18.7 },
    // its three lamp gantries behind the deck's top row: on every county photograph from 2000 to
    // 2022 (white lattice frames and their shadows) where the 2018 survey has them, 12 m long, their
    // lamps' top at y 28.8, standing on the top rows (guidebook 4.23.1); hsr counts three in 1967
    // Their form on the progress prints of 25 July and 28 August 1967 (Georgia Tech Archives) and the colour print
    // of 26 August 1989 (AJC at Georgia State): a braced frame over the top rows, raked to the field, a lamp frame
    // 12 m wide leaning forward, three catwalks behind. Three tiers of about thirteen lamps in 1969 and 1989; a
    // denser white bank on the photograph of 2007 (the lighting was replaced in 1998: hsr), about six by fourteen;
    // LED fixtures in two rows round the frame's top on the photograph of 2025 (fitted 2020: hsr).
    { id: 'gantries67', kind: 'lights', style: 'gantry', y: 1967, g: 1998, how: 'measured', src: ['hsr', 'lidar', 'fulton'], lamps: [13, 3],
      at: [[93.0, -18.0, 9.5, 32.6], [93.0, 20.0, 9.5, 32.6], [93.0, 57.5, 9.5, 32.6]] },
    { id: 'gantries98', kind: 'lights', style: 'gantry', y: 1998, g: 2020, how: 'measured', src: ['hsr', 'lidar', 'fulton'], lamps: [14, 6],
      at: [[93.0, -18.0, 9.5, 32.6], [93.0, 20.0, 9.5, 32.6], [93.0, 57.5, 9.5, 32.6]] },
    { id: 'gantries20', kind: 'lights', style: 'gantry', y: 2020, how: 'measured', src: ['hsr', 'lidar', 'fulton'], lamps: [16, 2], led: true,
      at: [[93.0, -18.0, 9.5, 32.6], [93.0, 20.0, 9.5, 32.6], [93.0, 57.5, 9.5, 32.6]] },

    // ------------------------------------------------ 2003 on: the corners of today's bowl
    // four steel poles with a cluster of lamp heads, one at each corner: first seen on the county's
    // photograph of 2005 (2003's is too coarse to tell; not on that of 2000), on every one to 2021
    // and on the survey of 2018 (tops at y 26.8, 25.5, 17.1, 15.3); 2022's shows the north-west
    // pole, the others are unclear (shadows), so all are kept (guidebook 4.23.1). From the model's
    // ground to the measured top
    // under the east deck since the lower stand was rebuilt shallower in 2002: the room between its back
    // and the Techwood front (that front is drawn from a photograph). What is inside is not recorded: a
    // plain block, so that the deck does not stand over open grass
    { id: 'concourseE02', kind: 'wall', y: 2002, how: 'placed', src: ['fulton'], line: [[237.6, 78.5], [237.6, -48.5]], w: 19.6, h: 9.2, look: BACK.wall, bay: 7.9375, plan: false },
    // the ground between the stands, off the survey of 2018 (paved on the county's photographs): at the
    // north-west a slope from the field's corner up to the walk behind the west stand, 0.29 m a metre; at
    // the south-west an opening at the field's level between the west and south stands
    { id: 'groundNW03', kind: 'ground', y: 2003, how: 'measured', src: ['lidar', 'fulton'],
      ring: [[140.6, -50, 0.5], [111, -50, 9.1], [108, -53, 9.9], [108, -66, 9.9], [114.6, -71.6, 8]] },
    { id: 'groundSW03', kind: 'ground', y: 2003, how: 'measured', src: ['lidar', 'fulton'],
      ring: [[140.8, 77.5], [125, 77.5], [125, 93], [140.8, 93]] },
    // the paved way onto the field between the west stand and the south stand's slanted end (photograph of 2018)
    { id: 'walkSW03', kind: 'ground', y: 2003, how: 'measured', src: ['fulton'], ring: [[140.6, 68], [145.4, 73.4], [141.2, 84], [140.6, 84]] },
    // the paved apron round the field after the track was taken up, on the county's photograph of 2000
    // (cars parked on it); what lay there from 1986 is not recorded
    { id: 'apronW00', kind: 'ground', y: 2000, g: 2002, how: 'measured', src: ['fulton'], ring: [[140.6, -39], [148.7, -39], [148.7, 84.7], [140.6, 84.7]] },
    { id: 'apronE00', kind: 'ground', y: 2000, g: 2002, how: 'measured', src: ['fulton'], ring: [[212.3, -39], [220.3, -39], [220.3, 84.7], [212.3, 84.7]] },
    { id: 'apronS00', kind: 'ground', y: 2000, g: 2002, how: 'measured', src: ['fulton'], ring: [[140.6, 84.7], [220.3, 84.7], [220.3, 89.5], [140.6, 89.5]] },
    { id: 'poles05', kind: 'lights', style: 'pole', y: 2005, how: 'measured', src: ['lidar', 'fulton'],
      at: [[107.3, -73.6, 36.9], [110.2, 101.8, 34.8], [233.8, 93.0, 33.0], [224.5, -54.8, 31.2]] },
  ],
};
