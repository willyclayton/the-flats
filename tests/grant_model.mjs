// node tests/grant_model.mjs
import {parts,outlines} from '../tools/grant_model.mjs';
import {STADIUM} from '../gatech/js/data/history.js';
import assert from 'node:assert/strict';
for(const p of parts) {
  assert(p.xyz.flat().every(Number.isFinite),p.name);
  assert.equal(p.faces.length,p.tones.length);
  assert(p.faces.every(f=>f.every(i=>i>=0 && i<p.xyz.length)),p.name);
}
function season(y) {
  return parts.filter(p=>p.y<=y && y<p.g);
}
for (const [name,start,end] of [['grand11',1908,1913],['cover15',1914,1926],['track71',1971,1986],['board82',1982,1986],['suites92a',1992,2000],['front25',1925,1986],
  ['press47',1947,1967],['west47',1947,1985],['west47 b',1985,2000],['west03',2000,99999],['west67',1967,1986],['west67 b',1986,99999],['east62',1962,1986],['east62 b',1986,2003],['east62 c',2003,99999],['N2 2003',2003,2024],['South video board',2009,99999]]) {
  for(let year=1911;year<=2026;year++)
    assert.equal(season(year).some(p=>p.name===name),year>=start && year<end,name+' '+year);
}
for (const year of [2003,2023,2024,2026]) {
  const bowl = season(year).filter(p=>!p.part && /^(west67|east62|N2 )/.test(p.name));
  assert.equal(bowl.length,3);
  for(const p of bowl) assert(p.xyz.every(v=>v[2]>5),p.name+' skirt');
  // the north deck: its wing's far corner at the west, the end the county's photographs show at the east
  const xs = bowl.find(p=>p.name.startsWith('N2')).xyz.map(v=>v[0]);
  assert(Math.abs(Math.min(...xs)+82.7)<0.6,'N2 west '+Math.min(...xs));
  assert(Math.abs(Math.max(...xs)-(year<2024 ? 41 : 19))<0.6,'N2 east '+Math.max(...xs));
  // (two rows of suites and the press box at the deck's front)
  assert.equal(season(year).filter(p=>p.part==='Press gallery').length,3);
}
console.log('Grant Field mesh, season and upper-deck checks passed');

import {occupancy} from '../gatech/js/data/grantAttendance.js';
assert.equal(occupancy[2020],0.2);
for (const rate of Object.values(occupancy)) assert(rate>0 && rate<=1);
for(const [id,year] of [['westRemnant',1947],['east86',1986],['Bill Moore Student Success Center',1992],['southPA29',1929]]) {
  assert(!season(year-1).some(p=>p.name===id));
  assert(season(year).some(p=>p.name===id));
}
// (three masts a side: no photograph shows the fourth of the 1929 caption)
assert.equal(season(1929).filter(p=>p.part==='Eight floodlights').length,6);
assert(!season(1986).some(p=>p.name==='east24'));
assert(!season(1952).some(p=>p.name.startsWith('temporaryNorth')));

// (the lower stands: east, its bend to the south-east, south, north, and the north-west)
for (const [y,lower,upper] of [[2001,0,0],[2002,5,0],[2003,5,2],[2023,5,2],[2024,5,2],[2026,5,2]]) {
  const visible = outlines.filter(p=>p.from<=y && y<p.to);
  assert.equal(visible.filter(p=>p.kind==='stand').length,lower);
  assert.equal(visible.filter(p=>p.kind==='deck').length,upper);
  for(const p of visible) {
    assert(p.ring.length>=4);
    assert(p.ring.flat().every(Number.isFinite));
    // (the north stand ends in cuts through its rows, at the corner's walkway and at the way out in the north-west, where no corner of a row
    // need lie: exact along its front, and within a row and a half, 1.1 m, along the rest)
    const s = STADIUM.stands.find(s=>(s.key||s.side)+s.y===p.id), exact = s.ring ? s.line.length : p.ring.length;
    // (two stands of one side and year, the east one and its bend, carry the same name)
    const seats = season(y).filter(m=>!m.part && m.name===s.side+' '+p.from), seat = {xyz:seats.flatMap(m=>m.xyz)};
    assert(seats.length,p.id);
    // (and a way out cut through the front wall takes its corners with it: there the nearest is half its width off)
    const open = (x,z)=>(s.voms?.at||[]).some(([a,b,o])=>o?.tunnel && Math.hypot(a-177-x,b-14-z)<(s.voms.w/2)+0.7);
    p.ring.forEach(([x,z],i)=>assert(seat.xyz.some(v=>Math.hypot(v[0]-x,v[1]+z)<(open(x,z) ? 2.2 : i<exact ? 0.001 : 1.1)),p.id));
  }
}
console.log('Modern Blueprint footprints match stand geometry');

// The isolated Blender export is centered at zero. In the browser the same
// geometry must include the field translation and independently handle winding.
const THREE = await import('three');
const {buildBowl} = await import('../gatech/js/stadium.js');
for(const ez of [-1,1]) {
  const frame = new THREE.Group(), plan = [];
  frame.position.set(177,-18,14);
  frame.rotation.y = Math.atan2(-ez,0);
  buildBowl(STADIUM.stands,frame,()=>{},new THREE.MeshBasicMaterial(),{cx:177,cz:14,ex:0,ez},plan);
  // (every line is given on the map, so the front rows are the same whichever way the field is wound)
  for (const [id,x,z] of [['E032002',211.2,-30.25],['ES032002',211.2,70],['N032002',211.2,-30.25],['N032002',207.4,-45.4],['N22024',196,-75.9],['N22003',218,-75.9],['S032002',203,73.8],['NW2003',143.7,-57.3],['NU2002',186.5,-64.4]])
    assert(plan.find(p=>p.id===id).ring.some(q=>Math.hypot(q[0]-x,q[1]-z)<1e-6),id+' '+ez);
}
console.log('World translation and both field windings passed');

// Count linked duplicates at their full rendered cost, even the kits too
// far apart to see together. No requests or WebGL required.
const {readFileSync} = await import('node:fs');
const asset = file=>readFileSync(new URL('../gatech/models/'+file,import.meta.url));
const manifest = asset('models.json');
const kits = JSON.parse(manifest);
let bytes=manifest.length, peak=0;
for (const k of kits) {
  const buf=asset(k.file);
  bytes+=buf.length;
  assert.equal(k.mode,'add');
  assert(k.from<k.to && k.distance>0);
  assert.equal(buf.toString('ascii',0,4),'glTF');
  assert.equal(buf.readUInt32LE(8),buf.length);
  const doc=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)));
  assert(!doc.extensionsUsed?.includes('KHR_draco_mesh_compression'));
  assert(doc.images.every(img=>img.bufferView!==undefined));
  assert(doc.materials.every(mat=>mat.pbrMetallicRoughness.baseColorTexture));
  k.tris=0;
  for (const node of doc.nodes) if(node.mesh!==undefined)
    for(const p of doc.meshes[node.mesh].primitives)
      k.tris+=doc.accessors[p.indices??p.attributes.POSITION].count/3;
  assert(k.tris>0);
}
const {Models}=await import('../gatech/js/models.js');
const loader=new Models(new THREE.Group(),()=>[0,0,0]);
await loader.load([...kits,{file:'replacement.glb',from:2025}]);
loader.fetch=m=>{m.obj=new THREE.Group();m.state='ready';};
const replacement=loader.list.pop();
for(let y=1911;y<=2026;y++){
  const expected=kits.filter(k=>y>=k.from&&y<k.to);
  // Include the north apron, paint and a margin for the pitch.
  const triangles=season(y).filter(p=>p.part!=='Bench planks').reduce((n,p)=>n+p.faces.length,3200)
    +expected.reduce((n,k)=>n+k.tris,0);
  peak=Math.max(peak,triangles);
  assert(triangles<300000,y);
  loader.show(y,new THREE.Vector3());
  loader.show(y);
  assert.equal(loader.at(y),null);
  for(const m of loader.list.filter(k=>k.obj?.visible))
    assert(y>=m.from&&y<m.to,m.file);
  loader.show(y,new THREE.Vector3(0,500,0));
  assert(!loader.list.some(m=>m.obj?.visible));
}
loader.list.push(replacement);
loader.show(2026,new THREE.Vector3());
loader.show(2026);
assert.equal(loader.at(2026),replacement);
assert.deepEqual(loader.list.filter(m=>m.obj?.visible),[replacement]);
assert(bytes<15000000);
console.log(kits.length,'kits,',bytes,'bytes, conservative peak',peak,'triangles');
