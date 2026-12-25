// What was worn here, by year: read off photographs (evidence/grant-field/game-day.md, "What was worn"). Between two
// photographed years the nearer look is kept. Hues before 1938 are not known: prints show dark, light and mid tones only.
const NAVY = '#1c2748', WHITE = '#eeeeea', GOLD = '#bfa66a', LEATHER = '#4a2f1f', TAN = '#8f7d5c', BLACK = '#1a1a1c';
// The cut and the cloth. Read off photographs of players here: the wool, the leather patches (1917, 1923), the quilted knickers, belts
// and ankle boots (1917, 1921); open mesh, bloused over the belt, white elbow pads, wrist bands and towels (1978-85); a black
// strap or brace at a knee, dirt and grass (1956, 1965, 2009). What is only general for its time, and in no photograph found of this field, is marked GENERAL.
// (gear: the share of men with each thing, or [lighter men, linemen]; which man has it is by lot, and every share is a guess)
// GENERAL for all years: the pads' exact edges, the hems, collars and socks' heights to the inch, how shiny or worn the cloth is.
const early = (o) => ({ helmet: 'leather', shell: LEATHER, sleeve: 1.62, pads: 0.28, jersey: '#262a33', pants: TAN, socks: '#22252c', shoes: '#1d1712', cloth: 'wool', bulk: 0.92, heavy: 0.6, ease: 0.05, loose: 0.03, slack: 0.075, thigh: 0.03, knee: 0.05, hem: 1.6, sock: 1.55, boot: 0.3, vee: 0.05, belt: '#2c2017', satin: 0.92, soil: 0.75, gear: {}, ...o });
// GENERAL: durene as the cloth, satin backs to the trousers, the wrist and elbow bands
const mid = (o) => ({ cloth: 'durene', bulk: 0.96, heavy: 0.75, satin: 0.5, thigh: 0.04, knee: 0.045, hem: 1.68, sock: 1.6, boot: 0.26, vee: 0.02, sideWide: 0.12, side2: '#d8cfae', soil: 0.7, plate: '#d6d4cc', gear: { WRIST: 0.12, ELBOW: [0.05, 0.35] }, ...o });
// GENERAL: eye black, taped shoes (SPAT)
const seventies = (o) => ({ cloth: 'mesh', satin: 0.5, thigh: 0.045, knee: 0.04, hem: 1.6, sock: 1.55, boot: 0.1, vee: 0.09, sideWide: 0.12, soil: 0.2, turf: true, metal: 0.45, gear: { WRIST: [0.5, 0.4], ELBOW: [0.35, 0.6], TOWEL: [0.25, 0.05], BLACK: 0.3, SPAT: 0.15, BRACE: [0.05, 0.3] }, ...o });
// GENERAL: the stretch cloth, gloves' shares, long undersleeves, eye black, taped shoes, tights, visors, low socks
const late = (o) => ({ cloth: 'stretch', out: true, satin: 0.55, thigh: 0.03, knee: 0.025, hem: 1.56, sock: 1.7, boot: 0.1, vee: 0.09, sideWide: 0.1, soil: 0.45, metal: 0.45, under: NAVY, gear: { GLOVES: [0.6, 0.85], WRIST: [0.35, 0.3], ELBOW: [0.12, 0.35], TOWEL: [0.3, 0.05], UNDER: [0.2, 0.12], BLACK: 0.25, SPAT: [0.2, 0.3], BRACE: [0, 0.4], TIGHTS: [0.35, 0.3], VISOR: [0.25, 0], LOWSOCK: 0.25 }, ...o });
const AMBER = '#ae8a4a';
const JET = { laces: '#d9d8d2', trim: '#8d8f94', side2: WHITE, word: true, helmet: 'cage', mask: '#2a2a2e', shell: '#b99f5f', decal: WHITE, decalEdge: BLACK, sleeve: 0.8, pads: 1, jersey: '#17191a', num: WHITE, edge: GOLD, numbers: 3, bands: '#dccb9a', pants: AMBER, side: '#17191a', socks: WHITE, sole: '#c9c8c2', shoes: '#e4e4e0' };
const TECH = [
  [1905, early({ hoops: '#a89c80', nHoops: 3 })],                                        // (first seen 1912)
  // (leather on the wool, and on how many, from the squads' photographs: a dark bib over a pale belly on some in 1917 and 1920, none
  // in 1919; brown patches on all in 1921; broad pale ones in 1923, on about half the men in 1925; plain again by 1927)
  [1917, early({ socks: '#d8d2c2', patch: 2, gear: { PATCH: 0.4 } })],
  [1919, early({ socks: '#d8d2c2' })],
  [1920, early({ socks: '#d8d2c2', patch: 2, gear: { PATCH: 0.5 } })],
  [1921, early({ socks: '#d8d2c2', patch: 3, gear: { PATCH: 1 } })],
  [1922, early({ socks: '#d8d2c2', patch: 1, gear: { PATCH: 0.95 } })],                       // white stockings, 1924-29
  [1924, early({ patch: 1, num: WHITE, numbers: 1, socks: '#d8d2c2', gear: { PATCH: 0.95 } })],                  // numbers on the back
  [1925, early({ patch: 1, num: WHITE, numbers: 1, socks: '#d8d2c2', gear: { PATCH: 0.5 } })],
  [1926, early({ num: WHITE, numbers: 1, socks: '#d8d2c2' })],
  [1932, early({ jersey: WHITE, num: BLACK, pants: '#2b2b30', socks: '#d8d2c2', pads: 0.6, slack: 0.02, collar: BLACK, bands: BLACK, nBands: 1, bandAt: -0.02 })],
  // (a mid tone with white numbers on the chest in the squads of 1933 and 1934; its hue is the colour print's of 1938. Bare calves over low
  // socks: 1934, the portrait of 1939, the bench of 1945)
  [1933, early({ sock: 2.33, laces: '#b9b2a0', jersey: '#a67f4e', num: WHITE, pants: '#a88f5e', socks: WHITE, pads: 0.7, slack: 0.025, cloth: 'durene', satin: 0.5, shell: '#3d2a1e' })],
  [1946, early({ sock: 2.33, laces: '#d9d8d2', jersey: WHITE, num: BLACK, bands: BLACK, nBands: 2, sleeve: 1.05, pants: '#a88f5e', socks: WHITE, pads: 0.7, slack: 0.025, cloth: 'durene', satin: 0.5, shell: '#3d2a1e' })],      // (the squad of 1946: white, dark numbers and bands)
  [1947, mid({ side2: '#cbbf96', helmet: 'shell', shell: '#b39f73', sleeve: 1.05, pads: 0.75, jersey: WHITE, num: '#1b1c22', bands: '#1b1c22', nBands: 3, pants: '#b3a272', side: '#1b1c22', socks: WHITE, shoes: BLACK })],
  [1954, mid({ side2: '#cbbf96', helmet: 'shell', shell: '#b8a478', sleeve: 1.0, pads: 0.8, jersey: WHITE, num: '#191b25', bands: '#191b25', nBands: 3, pants: '#baad7e', side: '#191b25', socks: WHITE, shoes: BLACK })],
  [1957, mid({ side2: '#cbbf96', helmet: 'bars1', mask: '#d6d4cc', shell: '#b8a478', sleeve: 0.95, pads: 0.85, jersey: WHITE, num: '#191b25', numbers: 3, bands: '#191b25', nBands: 3, pants: '#baad7e', side: '#191b25', socks: WHITE, shoes: BLACK })],
  [1965, mid({ side2: '#cbbf96', helmet: 'bars2', mask: '#dcdad4', shell: WHITE, stripe: '#191b25', stripes: 2, sleeve: 0.92, pads: 0.9, jersey: WHITE, num: '#191b25', numbers: 3, bands: '#191b25', nBands: 3, pants: '#baad7e', side: '#191b25', socks: WHITE, shoes: BLACK })],
  [1967, mid({ side2: '#cbbf96', metal: 0.4, helmet: 'bars2', mask: '#c9c7c0', shell: GOLD, stripe: '#191b25', stripes: 2, decal: WHITE, decalEdge: '#191b25', sleeve: 0.9, pads: 0.9, jersey: WHITE, num: '#191b25', numbers: 3, bands: '#191b25', nBands: 2, pants: '#baad7e', side: '#191b25', socks: WHITE, shoes: BLACK })],
  [1969, seventies({ metal: 0, side2: BLACK, helmet: 'cage', mask: '#cfcdc6', shell: WHITE, stripe: BLACK, stripes: 2, decal: '#b3975a', sleeve: 0.86, pads: 0.95, jersey: '#ad9465', num: WHITE, edge: BLACK, numbers: 3, pants: WHITE, side: '#ad9465', socks: WHITE, shoes: BLACK })],
  // (1973-80 and 1982-86 from the yearbooks' colour plates and Technique, 12 November 1976: white over amber gold, then black over it;
  // 1981: a dark jersey at home in December; 1987: navy)
  [1972, seventies({ laces: BLACK, trim: '#2a2c36', side2: '#d9d2b8', word: false, helmet: 'cage', mask: '#55565c', shell: '#ad9558', stripe: WHITE, decal: WHITE, decalEdge: NAVY, sleeve: 0.84, pads: 0.95, jersey: WHITE, num: '#191f36', numbers: 3, bands: '#191f36', pants: AMBER, side: '#191f36', socks: WHITE, shoes: '#dedcd4' })],
  [1974, seventies({ laces: BLACK, trim: '#2a2c36', side2: WHITE, word: false, helmet: 'cage', mask: '#8b8c8c', shell: '#b1935a', decal: WHITE, decalEdge: NAVY, sleeve: 0.84, pads: 0.95, jersey: WHITE, num: '#191f36', numbers: 3, bands: '#191f36', pants: AMBER, side: '#191f36', socks: WHITE, shoes: '#dedcd4' })],
  [1981, seventies(JET)],
  [1987, seventies({ ...JET, jersey: NAVY, side: NAVY, pants: '#bd9445' })],
  [1989, seventies({ side: NAVY, side2: '#d9a640', word: true, helmet: 'cage', mask: NAVY, shell: '#c1985a', decal: WHITE, decalEdge: NAVY, sleeve: 0.76, pads: 1.05, jersey: NAVY, num: WHITE, edge: '#d9a640', numbers: 3, pants: WHITE, socks: WHITE, shoes: BLACK })],
  [1995, late({ out: false, cloth: 'mesh', gear: seventies({}).gear, word: true, sideWide: 0.12, side2: '#c0b77e', helmet: 'cage', mask: NAVY, shell: '#aba073', decal: WHITE, decalEdge: NAVY, sleeve: 0.72, pads: 1.05, jersey: '#c0b77e', num: NAVY, edge: WHITE, numbers: 3, pants: WHITE, side: NAVY, socks: WHITE, shoes: BLACK })],
  [1998, late({ out: false, cloth: 'mesh', gear: seventies({}).gear, word: true, sideWide: 0.12, side2: WHITE, helmet: 'cage', mask: '#20253a', shell: '#b9a76f', decal: WHITE, decalEdge: NAVY, sleeve: 0.7, pads: 1, jersey: WHITE, num: '#b79b56', edge: NAVY, numbers: 3, pants: '#c4b67c', side: NAVY, socks: WHITE, shoes: BLACK })],
  [2003, late({ out: false, cloth: 'mesh', gear: seventies({}).gear, word: true, sideWide: 0.12, helmet: 'cage', mask: '#20253a', shell: '#bfae78', decal: WHITE, decalEdge: NAVY, sleeve: 0.62, pads: 0.95, jersey: '#bcb280', num: NAVY, edge: WHITE, numbers: 3, pants: WHITE, side: NAVY, socks: WHITE, sole: '#c9c8c2', shoes: '#dcdcd8' })],
  [2008, late({ yoke: true, under: '#b9a05c', helmet: 'cage', mask: '#20253a', shell: '#c6b78a', decal: WHITE, decalEdge: NAVY, sleeve: 0.58, pads: 0.9, jersey: WHITE, num: '#222937', edge: '#b9a05c', numbers: 3, pants: '#cdb878', side: '#e4d9ac', socks: WHITE, sole: '#c9c8c2', shoes: '#dcdcd8', gloves: '#e6e6e2' })],
  [2009, late({ yoke: true, under: '#b9a05c', helmet: 'cage', mask: '#20253a', shell: '#c6b78a', decal: WHITE, decalEdge: NAVY, sleeve: 0.58, pads: 0.9, jersey: WHITE, num: '#222937', edge: '#b9a05c', numbers: 3, pants: WHITE, side: '#b9a05c', socks: WHITE, sole: '#c9c8c2', shoes: '#dcdcd8', gloves: '#e6e6e2' })],      // (white trousers on 10 September: Technique, 18 September 2009)
  [2010, late({ yoke: true, under: '#b9a05c', helmet: 'cage', mask: '#20253a', shell: '#c6b78a', decal: WHITE, decalEdge: NAVY, sleeve: 0.58, pads: 0.9, jersey: WHITE, num: '#222937', edge: '#b9a05c', numbers: 3, pants: '#cdb878', side: '#e4d9ac', socks: WHITE, sole: '#c9c8c2', shoes: '#dcdcd8', gloves: '#e6e6e2' })],
  // (GENERAL: this helmet's shape)
  [2015, late({ metal: 0, helmet: 'late', mask: '#dcdcd8', shell: WHITE, decal: '#b9a15c', decalEdge: NAVY, sleeve: 0.52, pads: 0.85, jersey: WHITE, num: NAVY, numbers: 3, pants: WHITE, side: '#b9a15c', socks: WHITE, sole: '#c9c8c2', shoes: '#e4e4e0', gloves: '#e6e6e2' })],     // (the white-out of 24 October)
  [2016, late({ helmet: 'late', mask: '#20253a', shell: '#c6b78a', decal: WHITE, decalEdge: NAVY, sleeve: 0.5, pads: 0.85, jersey: WHITE, num: NAVY, numbers: 3, pants: '#cdb878', side: NAVY, socks: WHITE, sole: '#c9c8c2', shoes: '#e4e4e0', gloves: '#e6e6e2' })],
  [2022, late({ metal: 0, helmet: 'late', mask: '#dcdcd8', shell: WHITE, decal: '#b9a15c', decalEdge: NAVY, sleeve: 0.46, pads: 0.8, jersey: '#b8a162', num: NAVY, edge: WHITE, numbers: 3, pants: WHITE, side: NAVY, socks: WHITE, sole: '#d2d1cc', shoes: '#e8e8e4', gloves: '#e6e6e2' })],
  [2024, late({ helmet: 'late', mask: '#dcdcd8', shell: '#c9b26a', decal: WHITE, decalEdge: NAVY, sleeve: 0.46, pads: 0.8, jersey: WHITE, num: '#b99c50', edge: NAVY, numbers: 3, pants: '#1d2a50', side: '#c4a95c', side2: WHITE, socks: WHITE, sole: '#d2d1cc', shoes: '#e8e8e4', gloves: '#e6e6e2' })],      // (Technique, 15 November 2024)
  [2025, late({ metal: 0, helmet: 'late', mask: '#dcdcd8', shell: WHITE, decal: '#b9a15c', decalEdge: NAVY, sleeve: 0.46, pads: 0.8, jersey: WHITE, num: '#b99c50', edge: NAVY, numbers: 3, bands: NAVY, nBands: 1, pants: '#c9b066', socks: WHITE, sole: '#d2d1cc', shoes: '#e8e8e4', gloves: '#e6e6e2' })],
];
// the guests of a documented play, where a picture shows them (or their team near that year)
const GUESTS = {
  1952: { shell: '#e2e0da', stripe: '#7e1c2b', jersey: '#7e1c2b', num: WHITE, bands: undefined, pants: '#d8d6ce', side: '#7e1c2b', sideWide: 0.055 },      // (tones from the yearbook of 1953 and, below, 1963; crimson is inferred)
  1962: { shell: '#7e1c2b', stripe: WHITE, jersey: '#7e1c2b', num: WHITE, bands: undefined, pants: '#d8d6ce', side: '#7e1c2b', sideWide: 0.055 },
  1976: { shell: '#b59a55', decal: undefined, stripe: undefined, jersey: '#1f2f55', num: WHITE, edge: undefined, bands: undefined, pants: '#b8a263', side: undefined },
  1990: { shell: '#bf5942', decal: undefined, stripe: undefined, mask: '#e2e0da', jersey: WHITE, num: '#c4602f', edge: undefined, pants: WHITE, side: '#c4602f' },
  1999: { side2: BLACK, shell: '#7b1923', decal: undefined, mask: '#1a1a1c', jersey: '#a2162d', num: WHITE, edge: BLACK, pants: '#a9abb0', side: '#a2162d' },
  2008: { shell: '#a9945a', decal: undefined, mask: '#a9945a', jersey: WHITE, num: '#6c1f33', edge: undefined, pants: '#b29c5f', side: '#6c1f33', gloves: '#6c1f33' },
  2009: { shell: '#c4602f', decal: undefined, mask: '#d8d6d0', jersey: '#43306b', num: WHITE, edge: undefined, pants: '#43306b', side: '#c4602f', gloves: '#c4602f' },
  2015: { shell: '#a9945a', decal: undefined, mask: '#a9945a', jersey: '#6c1f33', num: WHITE, edge: undefined, pants: '#a9945a', side: '#6c1f33', gloves: '#6c1f33' },
  2023: { shell: '#e8e8e4', decal: undefined, mask: '#e8e8e4', jersey: WHITE, num: '#6f9fce', edge: NAVY, pants: '#7fa9d6', side: undefined, gloves: '#7fa9d6' },
  2024: { shell: '#e8e8e4', decal: undefined, mask: '#e8e8e4', jersey: '#cf4f22', num: WHITE, edge: '#1e4a35', pants: '#cf4f22', side: '#1e4a35', side2: WHITE, gloves: '#1e4a35' },
};
// any other guest: the kit of the year in a tone that tells the two apart, and no team's in particular
const plain = (k, y) => { const light = parseInt(k.jersey.slice(1, 3), 16) > 150 && parseInt(k.jersey.slice(5, 7), 16) > 90; return { jersey: light ? (y < 1932 ? '#3a2623' : '#6e2027') : y < 1932 ? '#6d5a48' : WHITE, num: k.num && (light ? WHITE : '#6e2027'), shell: y < 1947 ? k.shell : '#d8d6d0', stripe: y < 1947 ? undefined : '#6e2027', stripes: 1, decal: undefined, edge: undefined, bands: undefined, mask: '#9a9a98', pants: y < 1947 ? '#93805f' : '#cfcdc6', side: y < 1947 ? undefined : '#6e2027', hoops: undefined, socks: y < 1947 ? '#3a2623' : WHITE, gloves: k.gloves }; };
export function kitsOf(year) {
  const tech = TECH.findLast(([y]) => y <= year)?.[1] ?? TECH[0][1];
  return { tech, guests: { ...tech, word: false, yoke: false, patch: 0, collar: undefined, side2: undefined, belt: undefined, gear: { ...tech.gear, PATCH: 0 }, trim: undefined, metal: 0, under: undefined, ...(GUESTS[year] || plain(tech, year)) }, numbers: year >= 1924, whiteOnly: year < 1970 };
}
// the officials: white shirts and knickers in the twenties and thirties, stripes by 1944, black trousers by 2012 (when between, not known)
// (1939 and 1944: three pale hoops to the socks, 1999 still; 1944: a black collar and placket, a small dark cap, bare heads among them; white caps in 1956)
export const OFFICIALS = (y) => ({ helmet: 'cap', gear: { HAT: y < 1950 ? 0.5 : 1 }, pads: 0, official: y >= 1941 ? (y < 1950 ? 2 : 1) : 0, turned: true, collar: y >= 1941 ? BLACK : undefined, long: y >= 2008, sleeve: y < 1950 ? 1.6 : 0.95, shell: y < 1950 ? '#26241f' : y < 1990 ? '#e8e6e0' : BLACK, jersey: '#e9e8e4', bands: BLACK, pants: y < 2008 ? '#e4e2da' : BLACK, socks: BLACK, hoops: y >= 1939 && y < 2008 ? '#e4e2da' : undefined, nHoops: 3, shoes: BLACK, laces: y < 1960 ? BLACK : WHITE, sock: 1.5, hem: 1.6, slack: 0.07, cloth: 'shirt', belt: BLACK, slim: true });
// the coaches: white shirts and dark ties (1947), a felt hat (1950, and with a tie still in 1978); pale polo shirts with a dark collar,
// headsets and dark caps (1981); a dark striped one over khaki (1990); navy, and white caps (1996). GENERAL: before 1947 (sweaters), and since 2000
export const COACH = (y) => ({ helmet: y < 1939 ? 'none' : 'cap', hat: y >= 1939 && y < 1980 ? 'hat.m.fedora' : undefined, gear: y < 1980 ? { HAT: 0.35 } : { HAT: 0.7, SET: 0.5 }, pads: 0, long: true, turned: y >= 1939, tie: y >= 1939 && y < 1980, sleeve: y < 1980 ? 1.62 : 0.7,
  shell: y < 1980 ? '#4d4438' : y < 1995 ? NAVY : '#e8e6e0', jersey: y < 1939 ? '#3a3a40' : y < 1980 ? '#e6e4de' : y < 1988 ? '#e2dfd4' : NAVY, collar: y >= 1980 && y < 1988 ? NAVY : undefined, bands: y >= 1988 && y < 1995 ? '#d9d6cc' : undefined, hooped: y >= 1988 && y < 1995, pants: y < 1980 ? '#4a4640' : '#b9a878', shoes: y < 1980 ? '#26211c' : '#dedcd6', sole: y < 1980 ? undefined : '#c9c8c2', cloth: 'shirt', out: false, slack: 0.05, bulk: 1.02 });
// the vendors of about 1930-1950, after two pictures taken here: a dark cap and jacket under a white bib apron with a plain dark disc,
// a wooden crate of bottles (1939); shirt sleeves and a light vest, a long white box on a strap (1941). Other years: no picture was
// found, and plain white with a tray stands in
export const VENDOR = (y) => y >= 1930 && y <= 1950 ? { helmet: 'tray', vend: 'crate', gear: { HAT: 0.75, BOX: 0.35 }, pads: 0, long: true, turned: true, sleeve: 1.62, jersey: '#2b2a2c', shell: '#26241f', pants: '#34322f', shoes: '#26211c' }
  : { helmet: 'tray', pads: 0, long: true, sleeve: y < 1950 ? 1.62 : 0.8, jersey: '#e6e4dc', stripe: y < 1960 ? '#8a7a55' : '#b32a26', pants: y < 1960 ? '#dedbd0' : '#2a2c34', shoes: '#26211c' };
// (men with megaphones in 1935 and 1950, women from 1959, in navy and white by 1990; the tops' cut is GENERAL)
export const CHEER = (y) => y < 1935 ? null : y < 1959 ? { helmet: 'none', pads: 0, long: true, sleeve: 1.62, jersey: '#e6e3d8', pants: '#e8e6de', shoes: '#e8e6de', slim: true } : { helmet: 'none', body: 'body.fSkirt', head: y < 1970 ? 'head.f1' : 'head.f2', pads: 0, long: true, sleeve: 0.42, side: NAVY, bands: y < 1980 ? NAVY : '#c9a13a', jersey: y < 1980 ? '#e8e5da' : NAVY, pants: y < 1980 ? '#c9b06a' : WHITE, shoes: '#eeeeea' };
