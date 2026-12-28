// The Flats: Georgia Tech's football stadium year by year, 1905 to today.
//
// World frame: x = east, y = up, z = south (metres); origin = Tech Tower
// (33.77263 N, 84.39477 W), y = 0 at 298 m above sea level (the ground at
// Tech Tower). The map data (gatech/data/osm.json) and the heightmap
// (gatech/data/terrain.png) share this frame.

export const SITE = {
  name: 'The Flats',
  lat: 33.77263, lon: -84.39477,
  utcOffset: -5, timeZone: 'America/New_York',
  baseASL: 298,
};

// (the pitch's level, world y: what every stand is measured from. Cameras solved on photographs of 1961 and 1985 put it at -18.1 to -18.3, the survey of 2018 at -18.7)
export const FIELD = -18.14;

export const HEIGHTMAP = { url: 'data/terrain.png', cx: -150, cz: 250, size: 5632, enc: { off: -200, scale: 300 } };
// the lie of the land round the map, out to where the haze hides it (tools/gen_far.py: the same
// source as the map's own ground, 110 m a sample)
export const FARMAP = { url: 'data/far.png', cx: -150, cz: 250, size: 28160, enc: { off: -100, scale: 150 } };

// the clock runs from the first football on the Flats to today
export const YEAR0 = 1905, YEAR1 = 2026;

// The stadium's name in a year, and what it held. Sources, and where they disagree:
// evidence/grant-field/chronology.md. A span with no figure read for it shows none.
const NAMES = [[1913, 'The Flats'], [1988, 'Grant Field'], [2023, 'Bobby Dodd Stadium at Historic Grant Field'], [99999, 'Bobby Dodd Stadium at Hyundai Field']];
export const stadiumName = (y) => NAMES.find(([to]) => y < to)[1];
export const shortName = (n) => n.replace(/ at .*/, '');
const HOLDS = [[1915, 1924, 'about 5,600'], [1925, 1947, 'about 30,000'], [1947, 1958, 'about 40,000'], [1958, 1962, '44,000'], [1962, 1967, '52,300'], [1967, 1986, 'about 58,000'], [2002, 2003, '43,719'], [2003, 2024, '55,000'], [2024, 99999, '51,913']];
export const holds = (y) => HOLDS.find(([a, b]) => y >= a && y < b)?.[2] || '';

// (name: only the name changed that year: the page says so, but the row of years is of what was built)
export const MILESTONES = [
  { y: 1905, label: 'The Flats', text: 'The field is levelled by convict labour and students build wooden stands. Their size is not recorded. They are drawn from 1908, when a map shows them.' },
  { y: 1913, label: 'Grant Field', text: 'John W. Grant gives $15,000 for the first permanent stands: half are ready for 1914. The field is named for his son, Hugh Inman Grant.' },
  { y: 1925, label: 'The horseshoe', text: 'The south stand joins the east and west sides: a horseshoe for about 30,000, with a towered front on North Avenue.' },
  { y: 1947, label: 'New west stand', text: 'A new concrete west stand opens over the old one on 27 September 1947. It is still in use.' },
  { y: 1958, label: 'North stand', text: 'A permanent steel stand closes the north end.' },
  { y: 1962, label: 'East upper deck', text: 'A steel upper deck goes up over the east stand.' },
  { y: 1967, label: 'West upper deck', text: 'The west side gets its upper deck and a new press level.' },
  { y: 1986, label: 'South stand gone', text: 'The south stand comes down after the Georgia game of 30 November 1985. The Wardlaw Center goes up in its place.' },
  { y: 1988, name: true, label: 'Bobby Dodd', text: 'The stadium is renamed for the coach: Bobby Dodd Stadium at Historic Grant Field.' },
  { y: 2003, label: 'Rebuilt', text: 'The lower bowl is rebuilt for 2002 and the north upper deck follows in 2003: 55,000 seats.' },
  { y: 2023, name: true, label: 'Hyundai Field', text: 'The name becomes Bobby Dodd Stadium at Hyundai Field.' },
  { y: 2026, label: 'Today', text: 'Press a year below to see the stadium as it was.' },
];
