// Run from the root with Node 24. Cross-reference actual objects, chronology
// records and reported games. A season with no match is deliberately blank.
import {parts} from './grant_model.mjs';
import {occupancy} from '../gatech/js/data/grantAttendance.js';
import {readFileSync, writeFileSync} from 'node:fs';
const dir = 'evidence/grant-field/';
const records = JSON.parse(readFileSync(dir+'chronology.json'));
const games = readFileSync(dir+'attendance.csv','utf8').trim().split('\n').slice(1).map(line=>{
  const cells=line.split(',');
  return {year:+cells[0],crowd:+cells.at(-2)};
});
const rows = [['year','surface','reported_games','mean_reported','largest_reported','crowd_fraction_used','added_to_scene','removed_from_scene','active_model_groups','chronology_records_starting','source_links']];
let previous = new Set();
for(let y=1903;y<=2026;y++){
  const live = new Set(parts.filter(p=>p.y<=y && p.g>y).map(p=>p.name));
  const crowds = games.filter(g=>g.year===y).map(g=>g.crowd);
  const changes = records.filter(r=>r.from===y && !r.feature.includes('Peters Park'));
  const surface = y<1913 ? '' : y<1971 ? 'Grass' : y<1995 ? 'Artificial' : y<2020 ? 'Grass' : 'Legion NXT';
  rows.push([y,surface,crowds.length || '',
    crowds.length ? Math.round(crowds.reduce((a,b)=>a+b,0)/crowds.length) : '',
    crowds.length ? Math.max(...crowds) : '',occupancy[y] ?? '',
    [...live].filter(n=>!previous.has(n)),[...previous].filter(n=>!live.has(n)),[...live],
    changes.map(r=>r.what),[...new Set(changes.flatMap(r=>r.sources.map(s=>s.url)))]]);
  previous=live;
}
const cell = val=>'"'+String(Array.isArray(val)?val.join(' | '):val).replaceAll('"','""')+'"';
writeFileSync(dir+'seasons.csv',rows.map(row=>row.map(cell).join(',')).join('\n')+'\n');
