import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,next){return next(s==='three'?new URL('../vendor/three/three.module.js',import.meta.url).href:s,c)}})
// Node 24+. Generate a metre-scale, field-centred mesh interchange for Blender.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const THREE = await import('three');
const {buildGrantField,buildBowl} = await import('../gatech/js/stadium.js');
const {GRANT_FIELD:data} = await import('../gatech/js/data/stadium.js');
const {STADIUM} = await import('../gatech/js/data/history.js');
const {obb} = await import('../gatech/js/buildings.js');
const osm = JSON.parse(readFileSync(new URL('../gatech/data/osm.json',import.meta.url)));
const F = obb(osm.areas.find(a=>a.name?.includes('Grant Field')).p[0].map(q=>q.map(x=>x/osm.scale)));
const world = new THREE.Group(), frame = new THREE.Group(), seats = new THREE.MeshStandardMaterial();
frame.rotation.y = Math.atan2(-F.ez,F.ex);
world.add(frame);
export const parts = [];
const pending = [];
function add(obj,y,g=99999) { pending.push([obj,y,g]); }
function emit(obj,y,g) {
  if (obj.userData.field) return; // Blender draws its own striped pitch.
  obj.userData.wake?.();
  obj.updateWorldMatrix(true,true);
  obj.traverse(m=>{
    if (m.userData.bank) {
      const bank = m.userData.bank;
      const pos = bank.getWorldPosition(new THREE.Vector3());
      const dir = bank.getWorldDirection(new THREE.Vector3());
      assert(pos.x*dir.x < 0 && dir.y < 0, obj.name+' must face down and inward');
    }
    if (!m.isMesh) return;
    const geo = m.geometry, {position:p,color,aRow,aLook} = geo.attributes;
    const xyz = [], faces = [], tones = [], v = new THREE.Vector3(), c = new THREE.Color();
    for(let i=0;i<p.count;i++) {
      v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);
      xyz.push([v.x,-v.z,v.y].map(x=>+x.toFixed(4)));
    }
    assert(xyz.length && xyz.flat().every(Number.isFinite),obj.name);
    for(let j=0;j<(geo.index?.count??p.count);j+=3) {
      const face = [j,j+1,j+2].map(k=>geo.index?geo.index.getX(k):k);
      faces.push(face);
      const i = face[0];
      let tone = color ? c.fromBufferAttribute(color,i).getHex() : m.material.color.getHex();
      if (aRow) {
        const seat = aLook.getX(i);
        tone = aRow.getY(i)===1 ? [0xcacccd,0xb69e7e,0x906e50,0x50483e][seat]
          : seat===2 ? 0x6d543d : aLook.getY(i)===7 || aLook.getY(i)===8 ? 0xddd9cf : 0x98948b;
      }
      tones.push(tone);
    }
    parts.push({name:obj.name,part:m.name,y,g,xyz,faces,tones});
    // Blender has no stadium shader. Split each tread at the shader's aisle and tunnel masks.
    if (aRow && !geo.index) {
      const boards = [], triangles = [], plan = geo.attributes.aPlan, along = geo.attributes.aAlong;
      for(let i=0;i+5<p.count;i+=6) {
        if(aRow.getY(i)!==1) continue;
        const L = k=>new THREE.Vector3(...xyz[i+k]);
        const a = L(0).lerp(L(1),0.68), b = L(2).lerp(L(5),0.68);
        const across = L(1).sub(L(0)).setZ(0).normalize().multiplyScalar(0.14);
        const lo = along.getX(i)*0.32+along.getX(i+1)*0.68;
        const hi = along.getX(i+2)*0.32+along.getX(i+5)*0.68;
        const aisle = plan.getX(i)||14, row = aRow.getX(i), every = plan.getW(i);
        const gap = every && row>=plan.getY(i) && row<plan.getY(i)+plan.getZ(i);
        for(let k=Math.round(lo/aisle);k<=Math.round(hi/aisle);k++) {
          const start = Math.max(lo,(k-0.5)*aisle+0.72), end = Math.min(hi,(k+0.5)*aisle-0.72);
          if(end-start<0.05) continue;
          const spans = [[start,end]];
          if(gap) for(let j=Math.ceil((start-1.75)/every);j*every<end+1.75;j++){
            const [left,right] = spans.pop();
            spans.push([left,j*every-1.75],[j*every+1.75,right]);
          }
          for(const [u,v] of spans) {
            if(v-u<0.05) continue;
            const base = boards.length;
            for(const h of [0.29,0.37]) for(const t of [u,v]) for(const sign of [-1,1]) {
              const q = a.clone().lerp(b,(t-lo)/(hi-lo)).addScaledVector(across,sign);
              boards.push([q.x,q.y,q.z+h]);
            }
            for(const f of [[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[0,4,5,1],[2,3,7,6]])
              triangles.push(f.map(j=>j+base));
          }
        }
      }
      if(boards.length) parts.push({name:obj.name,part:'Bench planks',y,g,xyz:boards,faces:triangles,
        tones:triangles.map(()=>[0xe1e0da,0x977956,0xa27b54,0x493a30][aLook.getX(0)])});
    }
  });
}
buildGrantField({data,terrain:{heightAt:()=>0},frame:world,origin:[F.cx,0,F.cz],add,seats});
export const outlines = [];
// (its aisles, mouths, cuts and the bend at the corner are given on the map: the stands are built in their place there, then brought to the middle)
world.position.set(F.cx,0,F.cz);
buildBowl(STADIUM.stands,frame,add,seats,F,outlines);
world.position.set(0,0,0);
for (const o of outlines) o.ring = o.ring.map(([x,z])=>[x-F.cx,z-F.cz]);
// The campus already supplies this building in the browser. Include its
// footprint in the isolated Blender export, without a second web mesh.
const center = osm.buildings.find(b=>b.id==='w42706711');
const ring = center.polys[0][0].map(([x,z])=>new THREE.Vector2(x/osm.scale-F.cx,F.cz-z/osm.scale));
const block = new THREE.Group();
block.name = 'Bill Moore Student Success Center';
const shell = new THREE.ExtrudeGeometry(new THREE.Shape(ring),{depth:16,bevelEnabled:false});
shell.rotateX(-Math.PI/2);
const brick = new THREE.Mesh(shell,new THREE.MeshStandardMaterial({color:0x904b39}));
block.add(brick);
const roof = new THREE.ExtrudeGeometry(new THREE.Shape(ring),{depth:0.34,bevelEnabled:false});
roof.rotateX(-Math.PI/2);
const coping = new THREE.Mesh(roof,new THREE.MeshStandardMaterial({color:0xbeb8ae}));
coping.position.y=16;
block.add(coping);
for (const y of [3,8,13]) {
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.18,2.4,63),new THREE.MeshStandardMaterial({color:0x34434c}));
  band.position.set(67.45-F.cx,y,20.9-F.cz);
  block.add(band);
}
add(block,1992);
for (const args of pending) emit(...args);
for(const [name,axis,sign] of [['west67',0,-1],['east62',0,1],['N2 ',1,1],['S ',1,-1]]) {
  const deck = parts.find(p=>p.name.startsWith(name) && !p.part);
  assert(deck.xyz.every(v=>sign*v[axis]>40),name);
}
if (import.meta.main) process.stdout.write(JSON.stringify({parts,cx:F.cx,cz:F.cz,fields:data.fields}));
