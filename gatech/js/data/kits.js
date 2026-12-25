// What was worn here, by year: read off photographs (evidence/grant-field/game-day.md, "What was worn"). Between two
// photographed years the nearer look is kept. Hues before 1938 are not known: prints show dark, light and mid tones only.
const NAVY = '#1c2748', WHITE = '#eeeeea', GOLD = '#bfa66a', LEATHER = '#4a2f1f', TAN = '#8f7d5c', BLACK = '#1a1a1c';
const early = (o) => ({ helmet: 'leather', shell: LEATHER, sleeve: 1.62, pads: 0.35, jersey: '#262a33', pants: TAN, socks: '#22252c', shoes: '#1d1712', ...o });
const TECH = [
  [1905, early({ hoops: '#a89c80', nHoops: 3 })],                                        // (first seen 1912)
  [1920, early({ hoops: '#cfc6ae', nHoops: 0, socks: '#d8d2c2' })],                       // white stockings, 1924-29
  [1927, early({ num: WHITE, numbers: 1, socks: '#d8d2c2' })],                            // numbers on the back
  [1932, early({ jersey: WHITE, num: BLACK, pants: '#2b2b30', socks: '#d8d2c2', pads: 0.6 })],
  [1936, early({ jersey: '#a67f4e', num: WHITE, pants: '#a88f5e', socks: WHITE, pads: 0.7, shell: '#3d2a1e' })],   // the colour print of 1938
  [1947, { helmet: 'shell', shell: '#b39f73', sleeve: 1.05, pads: 0.75, jersey: WHITE, num: '#1b1c22', bands: '#1b1c22', nBands: 3, pants: '#b3a272', side: '#1b1c22', socks: WHITE, shoes: BLACK }],
  [1954, { helmet: 'shell', shell: '#b8a478', sleeve: 1.0, pads: 0.8, jersey: WHITE, num: '#191b25', bands: '#191b25', nBands: 3, pants: '#baad7e', side: '#191b25', socks: WHITE, shoes: BLACK }],
  [1957, { helmet: 'bars1', mask: '#d6d4cc', shell: '#b8a478', sleeve: 0.95, pads: 0.85, jersey: WHITE, num: '#191b25', numbers: 3, bands: '#191b25', nBands: 3, pants: '#baad7e', side: '#191b25', socks: WHITE, shoes: BLACK }],
  [1965, { helmet: 'bars2', mask: '#dcdad4', shell: WHITE, stripe: '#191b25', stripes: 2, sleeve: 0.92, pads: 0.9, jersey: WHITE, num: '#191b25', numbers: 3, bands: '#191b25', nBands: 3, pants: '#baad7e', side: '#191b25', socks: WHITE, shoes: BLACK }],
  [1967, { helmet: 'bars2', mask: '#c9c7c0', shell: GOLD, stripe: '#191b25', stripes: 2, decal: WHITE, decalEdge: '#191b25', sleeve: 0.9, pads: 0.9, jersey: WHITE, num: '#191b25', numbers: 3, bands: '#191b25', nBands: 2, pants: '#baad7e', side: '#191b25', socks: WHITE, shoes: BLACK }],
  [1969, { helmet: 'cage', mask: '#cfcdc6', shell: WHITE, stripe: BLACK, stripes: 2, decal: '#b3975a', sleeve: 0.86, pads: 0.95, jersey: '#ad9465', num: WHITE, edge: BLACK, numbers: 3, pants: WHITE, side: '#ad9465', socks: WHITE, shoes: BLACK }],
  [1972, { helmet: 'cage', mask: '#55565c', shell: '#ad9558', stripe: WHITE, decal: WHITE, decalEdge: NAVY, sleeve: 0.84, pads: 0.95, jersey: WHITE, num: '#191f36', numbers: 3, bands: '#191f36', pants: '#b7a46c', side: '#191f36', socks: WHITE, shoes: BLACK }],
  [1982, { helmet: 'cage', mask: '#2a2d3c', shell: '#b99f5f', decal: WHITE, decalEdge: NAVY, sleeve: 0.8, pads: 1, jersey: NAVY, num: WHITE, edge: GOLD, numbers: 3, bands: GOLD, pants: '#b9a56a', side: NAVY, socks: WHITE, shoes: '#e4e4e0' }],
  [1989, { helmet: 'cage', mask: NAVY, shell: '#c1985a', decal: WHITE, decalEdge: NAVY, sleeve: 0.76, pads: 1.05, jersey: NAVY, num: WHITE, edge: '#d9a640', numbers: 3, pants: WHITE, side: '#d9a640', socks: WHITE, shoes: BLACK }],
  [1995, { helmet: 'cage', mask: NAVY, shell: '#aba073', decal: WHITE, decalEdge: NAVY, sleeve: 0.72, pads: 1.05, jersey: '#c0b77e', num: NAVY, edge: WHITE, numbers: 3, pants: WHITE, side: NAVY, socks: WHITE, shoes: BLACK }],
  [1998, { helmet: 'cage', mask: '#20253a', shell: '#b9a76f', decal: WHITE, decalEdge: NAVY, sleeve: 0.7, pads: 1, jersey: WHITE, num: '#b79b56', edge: NAVY, numbers: 3, pants: '#c4b67c', side: NAVY, socks: WHITE, shoes: BLACK }],
  [2003, { helmet: 'cage', mask: '#20253a', shell: '#bfae78', decal: WHITE, decalEdge: NAVY, sleeve: 0.62, pads: 0.95, jersey: '#bcb280', num: NAVY, edge: WHITE, numbers: 3, pants: WHITE, side: NAVY, socks: WHITE, shoes: '#dcdcd8' }],
  [2008, { helmet: 'cage', mask: '#20253a', shell: '#c6b78a', decal: WHITE, decalEdge: NAVY, sleeve: 0.58, pads: 0.9, jersey: WHITE, num: '#222937', numbers: 3, pants: '#cdb878', side: '#e4d9ac', socks: WHITE, shoes: '#dcdcd8', gloves: '#e6e6e2' }],
  [2015, { helmet: 'cage', mask: '#dcdcd8', shell: WHITE, decal: '#b9a15c', decalEdge: NAVY, sleeve: 0.52, pads: 0.85, jersey: WHITE, num: NAVY, numbers: 3, pants: WHITE, side: '#b9a15c', socks: WHITE, shoes: '#e4e4e0', gloves: '#e6e6e2' }],     // (the white-out of 24 October)
  [2016, { helmet: 'cage', mask: '#20253a', shell: '#c6b78a', decal: WHITE, decalEdge: NAVY, sleeve: 0.5, pads: 0.85, jersey: WHITE, num: NAVY, numbers: 3, pants: '#cdb878', side: NAVY, socks: WHITE, shoes: '#e4e4e0', gloves: '#e6e6e2' }],
  [2022, { helmet: 'cage', mask: '#dcdcd8', shell: WHITE, decal: '#b9a15c', decalEdge: NAVY, sleeve: 0.46, pads: 0.8, jersey: '#b8a162', num: NAVY, edge: WHITE, numbers: 3, pants: WHITE, side: NAVY, socks: WHITE, shoes: '#e8e8e4', gloves: '#e6e6e2' }],
  [2025, { helmet: 'cage', mask: '#dcdcd8', shell: WHITE, decal: '#b9a15c', decalEdge: NAVY, sleeve: 0.46, pads: 0.8, jersey: WHITE, num: '#b99c50', edge: NAVY, numbers: 3, bands: NAVY, nBands: 1, pants: '#c9b066', socks: WHITE, shoes: '#e8e8e4', gloves: '#e6e6e2' }],
];
// the guests of a documented play, where a picture shows them (or their team near that year)
const GUESTS = {
  1962: { shell: '#7e1c2b', stripe: WHITE, jersey: '#7e1c2b', num: WHITE, bands: undefined, pants: '#d8d6ce', side: undefined },
  1976: { shell: '#b59a55', decal: undefined, stripe: undefined, jersey: '#1f2f55', num: WHITE, edge: undefined, bands: undefined, pants: '#b8a263', side: undefined },
  1990: { shell: '#bf5942', decal: undefined, stripe: undefined, mask: '#e2e0da', jersey: WHITE, num: '#c4602f', edge: undefined, pants: WHITE, side: '#c4602f' },
  1999: { shell: '#7b1923', decal: undefined, mask: '#1a1a1c', jersey: '#a2162d', num: WHITE, edge: BLACK, pants: '#a9abb0', side: '#a2162d' },
  2008: { shell: '#a9945a', decal: undefined, mask: '#a9945a', jersey: WHITE, num: '#6c1f33', edge: undefined, pants: '#b29c5f', side: '#6c1f33', gloves: '#6c1f33' },
  2009: { shell: '#c4602f', decal: undefined, mask: '#d8d6d0', jersey: '#43306b', num: WHITE, edge: undefined, pants: '#43306b', side: '#c4602f', gloves: '#c4602f' },
  2015: { shell: '#a9945a', decal: undefined, mask: '#a9945a', jersey: '#6c1f33', num: WHITE, edge: undefined, pants: '#a9945a', side: '#6c1f33', gloves: '#6c1f33' },
  2023: { shell: '#e8e8e4', decal: undefined, mask: '#e8e8e4', jersey: WHITE, num: '#6f9fce', edge: NAVY, pants: '#7fa9d6', side: undefined, gloves: '#7fa9d6' },
  2024: { shell: '#e8e8e4', decal: undefined, mask: '#e8e8e4', jersey: WHITE, num: '#c4602f', edge: '#1e4a35', pants: WHITE, side: '#c4602f', gloves: '#1e4a35' },
};
// any other guest: the kit of the year in a tone that tells the two apart, and no team's in particular
const plain = (k, y) => { const light = parseInt(k.jersey.slice(1, 3), 16) > 150 && parseInt(k.jersey.slice(5, 7), 16) > 90; return { jersey: light ? (y < 1932 ? '#3a2623' : '#6e2027') : y < 1932 ? '#6d5a48' : WHITE, num: k.num && (light ? WHITE : '#6e2027'), shell: y < 1947 ? k.shell : '#d8d6d0', stripe: y < 1947 ? undefined : '#6e2027', stripes: 1, decal: undefined, edge: undefined, bands: undefined, mask: '#9a9a98', pants: y < 1947 ? '#93805f' : '#cfcdc6', side: y < 1947 ? undefined : '#6e2027', hoops: undefined, socks: y < 1947 ? '#3a2623' : WHITE, gloves: k.gloves }; };
export function kitsOf(year) {
  const tech = TECH.findLast(([y]) => y <= year)?.[1] ?? TECH[0][1];
  return { tech, guests: { ...tech, ...(GUESTS[year] || plain(tech, year)) }, numbers: year >= 1924, whiteOnly: year < 1970 };
}
// the officials: white shirts and knickers in the twenties and thirties, stripes by 1944, black trousers by 2012 (when between, not known)
export const OFFICIALS = (y) => ({ helmet: 'cap', pads: 0, official: y >= 1941, long: y >= 2008, sleeve: y < 1950 ? 1.6 : 0.95, shell: y < 1941 ? '#33302e' : y < 1990 ? '#e8e6e0' : BLACK, jersey: '#e9e8e4', bands: BLACK, pants: y < 2008 ? '#e4e2da' : BLACK, socks: BLACK, shoes: BLACK, slim: true });
export const COACH = (y) => ({ helmet: y < 1970 ? 'none' : 'cap', pads: 0, long: true, sleeve: y < 1970 ? 1.62 : 0.7, shell: y < 1995 ? '#a78f55' : NAVY, jersey: y < 1970 ? '#3a3a40' : WHITE, pants: y < 1970 ? '#4a4640' : y < 1990 ? NAVY : '#b9a878', shoes: '#26211c' });
// (no picture of a vendor here was found: plain white and a tray, as such men wear; a stand-in, and noted as one)
export const VENDOR = (y) => ({ helmet: 'tray', pads: 0, long: true, sleeve: y < 1950 ? 1.62 : 0.8, jersey: '#e6e4dc', stripe: y < 1960 ? '#8a7a55' : '#b32a26', pants: y < 1960 ? '#dedbd0' : '#2a2c34', shoes: '#26211c' });
// (men with megaphones in 1935 and 1950, women from 1959, in navy and white by 1990)
export const CHEER = (y) => y < 1935 ? null : y < 1959 ? { helmet: 'none', pads: 0, long: true, sleeve: 1.62, jersey: '#e6e3d8', pants: '#e8e6de', shoes: '#e8e6de', slim: true } : { helmet: 'none', body: 'body.fSkirt', head: 'head.f2', pads: 0, long: true, sleeve: 0.5, jersey: y < 1980 ? '#e8e5da' : NAVY, pants: y < 1980 ? '#c9b06a' : WHITE, shoes: '#eeeeea' };
