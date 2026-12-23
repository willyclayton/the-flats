// node tests/grant_model.mjs
import {parts} from '../tools/grant_model.mjs';
import assert from 'node:assert/strict';
for(const p of parts) {
  assert(p.xyz.flat().every(Number.isFinite),p.name);
  assert.equal(p.faces.length,p.tones.length);
  assert(p.faces.every(f=>f.every(i=>i>=0 && i<p.xyz.length)),p.name);
}
function season(y) {
  return parts.filter(p=>p.y<=y && y<p.g);
}
for (const [name,start,end] of [['grand11',1911,1913],['cover15',1915,1947],['front25',1925,1986],
  ['press47',1947,1967],['west67',1967,2003],['W2 2003',2003,99999],['South video board',2009,99999]]) {
  for(let year=1911;year<=2026;year++)
    assert.equal(season(year).some(p=>p.name===name),year>=start && year<end,name+' '+year);
}
for (const year of [2003,2023,2024,2026]) {
  const bowl = season(year).filter(p=>!p.part && /^[WEN]2 /.test(p.name));
  assert.equal(bowl.length,3);
  for(const p of bowl) assert(p.xyz.every(v=>v[2]>5),p.name+' skirt');
  const xs = bowl.find(p=>p.name.startsWith('N2')).xyz.map(v=>v[0]);
  assert(Math.abs(Math.min(...xs)+74)<0.6);
  assert(Math.abs(Math.max(...xs)-(year<2024 ? 22 : -10))<0.6);
  assert.equal(season(year).filter(p=>p.part==='Press gallery').length,2);
}
console.log('Grant Field mesh, season and upper-deck checks passed');

import {occupancy} from '../gatech/js/data/grantAttendance.js';
assert.equal(occupancy[2020],0.2);
for (const rate of Object.values(occupancy)) assert(rate>0 && rate<=1);
for(const [id,year] of [['westRemnant',1947],['east86',1986],['Bill Moore Student Success Center',1992],['southPA29',1929]]) {
  assert(!season(year-1).some(p=>p.name===id));
  assert(season(year).some(p=>p.name===id));
}
assert.equal(season(1929).filter(p=>p.part==='Six floodlights').length,8);
assert(!season(1986).some(p=>p.name==='east24'));
assert(!season(1952).some(p=>p.name.startsWith('temporaryNorth')));
