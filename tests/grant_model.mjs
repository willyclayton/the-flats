// node tests/grant_model.mjs
import {parts,outlines} from '../tools/grant_model.mjs';
import assert from 'node:assert/strict';
for(const p of parts) {
  assert(p.xyz.flat().every(Number.isFinite),p.name);
  assert.equal(p.faces.length,p.tones.length);
  assert(p.faces.every(f=>f.every(i=>i>=0 && i<p.xyz.length)),p.name);
}
function season(y) {
  return parts.filter(p=>p.y<=y && y<p.g);
}
for (const [name,start,end] of [['grand11',1908,1913],['cover15',1915,1925],['track71',1971,1986],['board82',1982,1986],['suites92a',1992,2003],['front25',1925,1986],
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
assert.equal(season(1929).filter(p=>p.part==='Eight floodlights').length,8);
assert(!season(1986).some(p=>p.name==='east24'));
assert(!season(1952).some(p=>p.name.startsWith('temporaryNorth')));

for (const [y,lower,upper] of [[2001,0,0],[2002,3,0],[2003,4,3],[2023,4,3],[2024,4,3],[2026,4,3]]) {
  const visible = outlines.filter(p=>p.from<=y && y<p.to);
  assert.equal(visible.filter(p=>p.kind==='stand').length,lower);
  assert.equal(visible.filter(p=>p.kind==='deck').length,upper);
  for(const p of visible) {
    assert.equal(p.ring.length,4);
    assert(p.ring.flat().every(Number.isFinite));
    const side = p.id[1]==='0' ? p.id[0] : p.id.slice(0,2);
    const seat = season(y).find(m=>!m.part && m.name===side+' '+p.from);
    for(const [x,z] of p.ring)
      assert(seat.xyz.some(v=>Math.hypot(v[0]-x,v[1]+z)<0.001),p.id);
  }
}
console.log('Modern Blueprint footprints match stand geometry');

// The isolated Blender export is centered at zero. In the browser the same
// geometry must include the field translation and independently handle winding.
const THREE = await import('three');
const {buildBowl} = await import('../gatech/js/stadium.js');
const {STADIUM} = await import('../gatech/js/data/history.js');
for(const ez of [-1,1]) {
  const frame = new THREE.Group(), plan = [];
  frame.position.set(177,-18,14);
  frame.rotation.y = Math.atan2(-ez,0);
  buildBowl(STADIUM.stands,frame,()=>{},new THREE.MeshBasicMaterial(),{cx:177,cz:14,ex:0,ez},plan);
  const first = id=>plan.find(p=>p.id===id).ring[0];
  assert(Math.abs(first('W032003')[0]-145)<1e-6);
  assert(Math.abs(first('E032002')[0]-209)<1e-6);
  assert(Math.abs(first('N22024')[1]+70)<1e-6);
  assert(Math.abs(first('S032002')[1]-70)<1e-6);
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
