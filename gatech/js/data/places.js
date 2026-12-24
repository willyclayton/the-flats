// Places: the stadium and the named buildings round it (for the list, the search and a click). A place
// carries a year: choosing it when its building is not standing sets the clock to a year it was.
import { HABS } from './habs.js';
const ph = ([src, page, credit, licence, year, cap, thumb]) => ({ src, page, credit, licence, year, cap, thumb });

export const GROUPS = [
  { id: 'field', name: 'The stadium' },
  { id: 'now', name: 'Around it' },
  { id: 'lost', name: 'Gone' },
];

// Stories for the landmarks: keyed by building number (n:), record id or name.
const STORIES = {
  'lost-knowles': { prio: 2, kind: 'tomb', view: { dist: 110, yaw: 150, pitch: 20 } },
  'n:29A': { prio: 3, kind: 'temple', desc: 'The Lyman Hall Laboratory of Chemistry, a two-storey red brick building of 1905–1906, named for Lyman Hall, president of the school from 1896 to 1905. The Emerson Building was added to it in 1925.' },
  'stadium': { prio: 1, kind: 'pyramid', name: 'The Flats', view: { dist: 300, yaw: 120, pitch: 24 },
    desc: 'Football has been played on this ground, “the Flats”, since about 1905, when it was levelled and students built wooden bleachers; the fire-insurance map of 1911 draws them. In 1913 the trustee John W. Grant gave $15,000 for a concrete stand on the west side (half was ready for 1914, the whole by 1915), and the field was named for his son Hugh Inman Grant, who had died in 1906 aged ten. The concrete east stand of 1924, with its arcade on Techwood Drive, and the curved south stand of 1925 made the horseshoe, with a cinder track round the field. Here Tech beat Cumberland 222–0 in 1916, and here President Roosevelt dedicated Techwood Homes in 1935. A new west stand was built over the old one in 1947; steel north stands followed in 1958, the east upper deck in 1962 and the west upper deck in 1967; the south stands came down for the Wardlaw Center after the 1985 season. Renamed Bobby Dodd Stadium at Historic Grant Field in 1988, it got new two-deck north stands in 2003; the field has been Hyundai Field since 2023. The stands before 2003 are drawn from the pictures of their years: an aerial photograph of 1949, The Blue Print of 1952 and the map of 1911. Where no picture has been measured yet (the wooden east stand of 1914–24, the length of the first west stand, the north stand of 1958) they are placed from the written record.',
    facts: [['First stands', 'wooden bleachers by 1905; the concrete west stand of 1913–15, given by John W. Grant'], ['Capacity', 'about 5,600 (1916), about 30,000 (1925), about 40,000 (1947), 44,000 (1958), 52,300 (1962), about 58,000 (1967), 55,000 (2003), 51,913 (2024). Sources differ on most of these'], ['Goalposts', 'photographs show braced timber posts in 1915–16, an H in 1925, 1929 and 1958, and a single post in 1971 (probably here) and 1985. Between those years the last known form is assumed; the position and width follow the college rules'], ['Names', 'Grant Field (1913–1988); Bobby Dodd Stadium at Historic Grant Field (1988–2023); Bobby Dodd Stadium at Hyundai Field (2023–)']] },
  'n:7': { prio: 3, kind: 'temple', desc: 'Built in 1925, Brown is the oldest residence hall still in use at Georgia Tech.' },
  'lost-heisman': { prio: 3, kind: 'tomb' },
  'lost-armory': { prio: 3, kind: 'tomb' },
  'n:16': { prio: 3, kind: 'temple', desc: 'Glenn and Towers halls went up in 1947 for the students who came back from the war; restored to their 1947 character in 2014.' },
  'n:191': { prio: 2, kind: 'temple', name: 'North Avenue Apartments', view: { dist: 240, yaw: 150, pitch: 26 },
    desc: 'Built for the 1996 Olympic Village. The halls became Georgia State University’s first dormitories, and Georgia Tech’s from 2007.' },
};

const groupFor = (r) => {
  return r.gone < 9999 ? 'lost' : 'now';
};

export function yearText(r) {
  if (r.nbhd === 'homepark') return 'not recorded (Home Park was built up from 1901; shown from 1925)';
  if (r.undated && r.seenHow === 'sanborn' && !r.mapBy) return `not recorded; standing by ${r.seenBy} (Sanborn fire-insurance map)`;
  if (r.undated && r.mapBy) return r.mapAfter ? `not recorded; between ${r.mapAfter} and ${r.mapBy} (USGS maps)` : `not recorded; standing by ${r.mapBy} (USGS map)`;
  if (r.undated && r.seenHow === 'aerial') return `not recorded; standing by ${r.seenBy} (aerial photograph)`;
  if (r.undated && r.seenHow === 'air49') return 'not recorded; standing by 1949 (aerial survey)';
  if (r.undated && r.seenHow === 'lidar') return 'not recorded; standing by 2018 (lidar survey)';
  if (r.undated && r.seenHow === 'record' && /^the Blue Print/.test(r.src || '')) return `not recorded; standing by ${r.seenBy} (Blue Print yearbook)`;
  if (r.undated && r.seenHow === 'record' && /campus map of 1908/.test(r.src || '')) return `not recorded; standing by ${r.seenBy} (students’ campus map)`;
  if (r.undated && r.seenHow === 'record' && /campus map of 1972/.test(r.src || '')) return `not recorded; standing by ${r.seenBy} (campus map)`;
  if (r.undated && r.seenHow === 'record' && /aerial photograph of/.test(r.src || '')) return `not recorded; standing by ${r.seenBy} (aerial photograph)`;
  if (r.undated) return r.seenBy ? `not recorded; standing by ${r.seenBy}` : 'not confirmed';
  if (r.tax) return `${r.built} (the county’s tax records)`;
  return r.yt || String(r.built);
}

export function placeFor(r, terrain) {
  const y = terrain.heightAt(r.cx, r.cz) + Math.min(r.h, 40) + 4;
  const facts = [['Built', yearText(r)]];
  if (r.gone < 9999) facts.push([r.swap ? 'Later' : 'Demolished', r.goneText || String(r.gone)]);
  if (r.inParts) facts.push(['Built in parts', r.inParts]);
  if (r.arch) facts.push(['Architects', r.arch]);
  // whose it is (the GT switch marks them on the map too)
  facts.push(['Georgia Tech building', r.campus && !r.sanborn ? (r.num ? `Yes, no. ${r.num}` : 'Yes') : r.techwood || r.clarkhowell ? 'No (Atlanta Housing Authority)' : 'No']);
  if (r.fullName && r.fullName !== r.name) facts.push(['Full name', r.fullName]);
  if (r.src) facts.push(['Date from', r.src]);
  if (r.about && r.about !== r.src) facts.push(['Described in', r.about]);
  if (r.outlineOn) facts.push(['Outline', r.outlineOn]);
  if (r.fac?.on) facts.push(['Windows drawn from', r.fac.on]);
  if (r.roofOn != null) facts.push(['Roof', r.roofPlanes ? `pitched, as on ${r.roofOn || 'the lidar survey of 2018'}; each slope, gable and deck that the lidar survey of 2018 measures is drawn where it measures it (what is smaller than a few square metres is not drawn)`
    : r.roofOn ? `pitched, as on ${r.roofOn}; drawn where the lidar survey of 2018 measures the pitch, at its eaves and ridge` : 'pitched, as the lidar survey of 2018 measured it']);
  if (r.lidar) facts.push(['Height', `${Math.round(r.zoneTop ?? r.h + (r.rise || 0))} m to the top of the roof, measured by USGS lidar (2018)`]);
  if (r.towerTop) facts.push(['Tower', `${Math.round(r.towerWalls)} m to the top of its walls, ${Math.round(r.towerTop)} m to the tip of the spire, measured by USGS lidar (2018); the top stage’s dormers and turrets as on a close photograph (Wikimedia Commons), at the heights the survey measured (to 29.6 m)`]);
  // (one short sentence, and whose word it is: the owner's rule, no walls of text, guidebook 6.41)
  const by = r.mapBy ? `on the USGS map of ${r.mapBy}${r.mapAfter ? `, not on that of ${r.mapAfter}` : ''}`
    : r.seenHow === 'sanborn' ? `on the fire-insurance map of ${r.seenBy}`
    : r.seenHow === 'aerial' ? `on the county’s aerial photograph of ${r.seenBy}`
    : r.seenHow === 'air49' ? 'on the aerial survey of 1949'
    : r.seenHow === 'lidar' ? 'in the lidar survey of 2018'
    : r.seenHow === 'gt' ? `on Georgia Tech’s map of ${r.seenBy}`
    : r.seenHow !== 'record' && r.seenBy ? `on OpenStreetMap in ${r.seenBy}` : '';
  const undated = r.nbhd === 'homepark' ? 'A Home Park house, year not recorded. Shown from 1925.'
    : r.maplost ? ''
    : by ? `Year not recorded. First seen ${by}.`
    : r.seenBy ? `Year not recorded. Standing by ${r.seenBy}.` : 'Year not recorded. Shown only today.';
  const desc = r.undated ? (r.note ? (r.note + ' ' + undated).trim() : undated)
    : r.tax ? `${r.note ? r.note + ' ' : ''}Built in ${r.built}, by county tax records${r.built < 1965 && r.built % 5 === 0 ? ' (may be an estimate)' : ''}.`
    : r.note || (r.campus ? `A Georgia Tech building of ${yearText(r)}.` : `Built in ${yearText(r)}.`);
  return {
    id: r.id, name: r.name || 'Building', group: groupFor(r), kind: r.lost || r.techwood || r.clarkhowell ? 'tomb' : 'feature', prio: 3,
    world: [r.cx, y, r.cz], view: { dist: Math.max(70, Math.sqrt(r.area) * 3 + r.h * 2.2), yaw: 160, pitch: 24 },
    desc, facts, year: r.built, gone: r.gone, rec: r.id,
    photos: (r.photos || []).map(ph),
  };
}

export function makePlaces(records, terrain, extras) {
  const out = [], used = new Set();
  const byKey = (r) => STORIES['n:' + r.num] || STORIES[r.id] || STORIES[r.fullName] || null;
  for (const r of records) {
    if (r.partOf || r.sky || !r.name || r.techwood || r.clarkhowell) continue;
    if (!r.campus && !byKey(r)) continue;
    // (the fire-insurance maps' unnamed buildings stay on the map but out of the list: a list of
    // "Georgia Tech building" tells the visitor nothing)
    if (r.sanborn && !byKey(r) && /^(Georgia Tech building|House|Building)$/.test(r.name)) continue;
    const key = r.name + '|' + r.built + '|' + r.num;
    if (used.has(key)) continue;
    used.add(key);
    const p = placeFor(r, terrain);
    const s = byKey(r);
    if (s) {
      Object.assign(p, { prio: s.prio, kind: s.kind, group: s.group || p.group });
      if (s.name) p.name = s.name;
      if (s.desc) p.desc = s.desc;
      if (s.view) p.view = s.view;
      if (s.facts) p.facts = [...p.facts.filter(([k]) => !s.facts.some(([k2]) => k2 === k)), ...s.facts];
    }
    out.push(p);
  }
  // places that are not one footprint
  const story = (id) => STORIES[id];
  const { field } = extras;
  if (field) out.push({ id: 'stadium', name: story('stadium').name, group: 'field', kind: 'pyramid', prio: 1, world: [field.cx, terrain.heightAt(field.cx, field.cz) + 20, field.cz], view: story('stadium').view, desc: story('stadium').desc, facts: story('stadium').facts, year: 1905, photos: [ph(HABS.aerial1940)] });
  return out;
}

