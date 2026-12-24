import { finish } from './grantFinish.js';
// Detail in stand coordinates (+z away from play). One draw per assembly.
// Sources and limits of the reconstruction in evidence/grant-field/architecture.md.
import * as THREE from 'three';

const steel = 0x586067, trim = 0xd6d3c9, glass = 0x263947, shadow = 0x26282b;
const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68 });
finish(material);
function assembly(name) {
  const pos = [], colors = [], indices = [];
  const cube = new THREE.BoxGeometry(), v = new THREE.Vector3(), color = new THREE.Color();
  function box(x,y,z,w,h,d,tone,angle = 0,roll = 0) {
    const base = pos.length / 3, c = Math.cos(angle), s = Math.sin(angle);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    color.setHex(tone);
    for (let i = 0; i < 24; i++) {
      v.fromBufferAttribute(cube.attributes.position,i);
      const dy = c*h*v.y-s*d*v.z;
      pos.push(x+cr*w*v.x-sr*dy, y+sr*w*v.x+cr*dy, z+s*h*v.y+c*d*v.z);
      colors.push(color.r,color.g,color.b);
    }
    for (const i of cube.index.array) indices.push(i+base);
  }
  function mesh() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const obj = new THREE.Mesh(geo,material);
    obj.name = name;
    return obj;
  }
  return { box, mesh };
}

export function deckFrame(p,len,depth,top) {
  const {box,mesh} = assembly('Rakers and guardrails');
  const start = p.y0 - 0.4, rise = top - 2.6 - start;
  const angle = -Math.atan2(rise,depth), length = Math.hypot(depth,rise);
  const bays = Math.max(1,Math.round(len/p.bay));
  // frame: { cols: where the columns stand (fractions of the depth), rear: false, rail: false }
  const F = p.frame || {}, cols = F.cols || (p.voms?.offset ? [0.15,0.37,0.65,0.91] : [0.37,0.91]);
  for (let i=0; i<=bays; i++) {
    const x = (len-0.5)*(i/bays-0.5);
    // Web and flanges follow the sloping underside of the slab.
    const deep = start > 9 ? 1.6 : 1;   // (a high deck's rakers are deeper)
    for (const [drop,w,h] of [[0.53*deep,0.14*deep,0.95*deep],[0.1,0.46*deep,0.1],[deep,0.46*deep,0.1]])
      box(x,start+rise/2-drop,depth/2,w,h,length,steel,angle);
    for (const f of cols) {
      const y = start+rise*f-0.65;
      // (a column's section grows with its height: one of 25 m as thin as one of 8 m reads as scaffolding)
      const t = Math.min(1.1,Math.max(0.46,y/22));
      box(x,(y-8)/2,depth*f,t,y+8,t*1.2,steel);
      box(x,y-0.7,depth*f,t+0.15,0.25,1.5,steel);
    }
    // each frame a braced bent: ties between its columns every storey, and one diagonal a storey
    if (F.rear !== false) for (let k=0; k<cols.length-1; k++) {
      const z0 = depth*cols[k], z1 = depth*cols[k+1], top = start+rise*cols[k]-2.2;
      for (let y=top, n=0; y>2.5; y-=5.8, n++) {
        box(x,y,(z0+z1)/2,0.3,0.4,z1-z0,steel);
        if (y-5.8>2.5 || n===0) { const h = Math.min(5.8,y-0.3); box(x,y-h/2,(z0+z1)/2,0.2,0.2,Math.hypot(z1-z0,h),steel,(n%2?1:-1)*Math.atan2(h,z1-z0)); }
      }
    }
  }
  for (const f of (F.cols || [0.37,0.91]))
    box(0,start+rise*f-1.7,depth*f,len,0.68,0.38,steel);
  // Rear stringers and bracing in the outer column line.
  const rear = depth*0.91, span = (len-0.5)/bays;
  const height = start+rise*0.91-1.7;
  for (let y=height-5.8; y>1 && F.rear!==false; y-=5.8) {
    box(0,y,rear,len,0.37,0.29,steel);
    for (let i=0;i<bays;i++) {
      if (i%3===1) continue;
      const x = (i+0.5-bays/2)*span;
      box(x,y+2.9,rear,Math.hypot(span,5.8),0.21,0.18,steel,0,
        (i%2 ? 1 : -1)*Math.atan2(5.8,span));
    }
  }
  if (F.rail===false) return mesh();
  for (const y of [0.45,0.95]) box(0,start+2.2+y,0.04,len,0.06,0.06,trim);
  for (let i=0; i<=bays*5; i++)
    box((len-0.1)*(i/(bays*5)-0.5),start+2.55,0.04,0.055,1.25,0.055,trim);
  for (const sign of [-1,1]) {
    const x = sign*(len/2-0.08);
    const run = p.rows*p.tread, climb = p.rows*p.riser;
    for (const h of [0.42,0.97])
      box(x,start+1.5+p.riser+climb/2+h,run/2,0.07,0.07,Math.hypot(run,climb),trim,-Math.atan2(climb,run));
    for (let j=0; j<p.rows; j+=2)
      box(x,start+2.1+(j+1)*p.riser,(j+0.3)*p.tread,0.06,1.24,0.06,trim);
  }
  if (p.voms) {
    const v = p.voms, z = v.row*p.tread, y = start+1.5+v.row*p.riser;
    for (let x=-Math.floor((len/2-1.75-(v.offset||0))/v.every)*v.every-(v.offset||0); x<len/2-1.75; x+=v.every) {
      for (const side of [-1,1]) box(x+side*1.63,y+1.29,z+1.45,0.24,2.58,2.9,trim);
      box(x,y+2.52,z+2.76,3.5,0.26,0.5,trim);
      const depth = v.rows*p.tread;
      box(x,y+1.22,z+depth-.09,3.04,2.57,0.16,shadow);
      box(x,y-.1,z+depth/2,3.1,.2,depth,0x696968);
      for (const sign of [-1,1]) {
        box(x+sign*1.59,y+1.28,z+depth/2,.16,2.58,depth,0x87847c);
        box(x+sign*1.42,y+.96,z+depth/2,.06,.06,depth,trim);
      }
    }
  }
  return mesh();
}

export function pressLevel(len,h,d,bay) {
  const {box,mesh} = assembly('Press gallery');
  box(0,h/2,d/2,len,h,d,0xaba89f);
  box(0,h*0.54,-0.06,len-0.4,h*0.61,0.14,glass);
  const n = Math.round(len/bay);
  for (let j=0;j<=n;j++)
    box((len-0.4)*(j/n-0.5),h*0.54,-0.16,0.11,h*0.64,0.12,trim);
  for (const y of [0.2*h,0.86*h]) box(0,y,-0.14,len,0.11,0.4,trim);
  box(0,h,d/2-0.26,len+0.48,0.21,d+0.92,trim);
  box(0,h+0.13,d/2,len-0.25,0.06,d-0.25,steel);
  return mesh();
}

// The press level of 1947-66: open to the field behind a concrete balcony, with cream partitions, a
// long desk, tapered beams and a thin roof (photographs of 1950, 1954, 1958 and 1964).
export function openGallery(len,h,d,bay) {
  const {box,mesh} = assembly('Open press gallery');
  const stone = 0xb9b4a8, cream = 0xd8d0bd;
  box(0,0.13,d/2,len,0.26,d,stone);
  box(0,0.62,0.09,len,1.1,0.18,stone);
  box(0,h/2,d-0.1,len,h,0.2,cream);
  box(0,h,d/2-0.3,len+0.5,0.2,d+1.2,trim);
  box(0,1.05,0.75,len-0.4,0.07,0.55,0x78503b);
  const n = Math.max(1,Math.round(len/bay));
  for (let j=0;j<=n;j++) {
    const x = (len-0.24)*(j/n-0.5);
    box(x,h/2,d*0.6,0.14,h,d*0.72,cream);
    box(x,h/2,0.3,0.16,h,0.2,steel);
    box(x,-0.45,d*0.55,0.42,1,d*0.8,stone,-0.12);
    if (j<n) box(x+len/n/2,h-0.22,1.6,1.5,0.09,0.3,0xfff5da);
  }
  for (const y of [0.5,0.98]) box(0,h+0.1+y,-0.6,len,0.055,0.055,trim);
  for (let j=0;j<=n*2;j++) box((len-0.1)*(j/(n*2)-0.5),h+0.6,-0.6,0.055,1,0.055,trim);
  return mesh();
}

// A wooden press hut with an open front, a white board below it and a dark flat roof.
export function pressHut(len,h,d,paint) {
  const {box,mesh} = assembly('Press hut');
  const wood = paint ?? 0x8b7a62;
  box(0,0.55,d/2-0.06,len,1.1,0.12,0xe4dfd2);
  box(0,h/2,-d/2+0.06,len,h,0.12,wood);
  for (const s of [-1,1]) box(s*(len/2-0.06),h/2,0,0.12,h,d,wood);
  box(0,0.06,0,len,0.12,d,wood);
  for (let j=1;j<Math.round(len/2.3);j++) box(len*(j/Math.round(len/2.3)-0.5),h/2,d/2-0.08,0.12,h,0.12,wood);
  box(0,h+0.08,0,len+0.7,0.18,d+0.7,0x3b3835);
  return mesh();
}

// Scoreboards: a front toward +z, the foot at y 0, on posts `leg` long. No lettering or advertising.
export function scoreboard(style,w,h,leg = 1) {
  const {box,mesh} = assembly('Scoreboard');
  if (style!=='stack') for (let x=-Math.floor(w/9.2)*2.3-2.3;x<=w/2;x+=4.6) for (const z of [-0.35,-1.1]) box(x,h*0.3-leg/2,z,0.18,h*0.6+leg,0.18,steel);
  const lamp = 0xffe9a8;
  if (style==='wings') {
    box(0,h/2+0.35,0,w*0.42,h*0.93,0.5,0x24382f);
    for (const s of [-1,1]) { box(s*w*0.355,h*0.45,0,w*0.29,h*0.5,0.44,0x24382f); for (const k of [-1,1]) box(s*w*0.355+k*0.4,h*0.42,0.24,0.5,0.85,0.05,lamp); }
    box(0,h*0.86,0.27,w*0.38,h*0.2,0.06,trim);
    for (const x of [-1.05,-0.4,0.4,1.05]) box(x,h*0.55,0.27,0.42,0.8,0.05,lamp);
    box(0,h*0.12,0,w*0.62,h*0.16,0.4,0x1d2c26);
  } else if (style==='stack') {
    // a dark stack with a header band, the screen low in its middle, pale advertising panels either side
    box(0,h/2,-0.2,w,h,0.9,0x15202e);
    box(0,h-1.1,0.3,w-0.4,2.2,0.12,0x24364c);
    box(0,1.3+4.15,0.3,11.2,8.3,0.12,0x1c334a);
    for (const s of [-1,1]) for (const y of [3.2,7.4]) box(s*(5.6+(w/2-5.6)/2),y,0.3,w/2-5.6-0.5,3.6,0.1,0xdedbd2);
    for (const s of [-1,1]) box(s*w*0.3,-leg/2,-0.2,0.9,leg,0.9,steel);
  } else if (style==='panels') {
    box(0,h/2,-0.1,w,h,0.5,0x16181a);
    box(-w/2+1.25,h/2,0.18,2.4,h-0.2,0.1,0xe8e5dc);
    box(w/2-1.5,h/2,0.18,2.9,h-0.2,0.1,0xa8322c);
    for (const y of [0.3,0.62]) for (const x of [-3.6,-2.9,-0.5,0.2,2.6,3.3]) box(x-0.2,h*y,0.18,0.46,0.8,0.05,lamp);
    for (const [x,y,a,b] of [[0,0.9,4,1.7],[0,2.6,2.6,1.5],[0,4.2,1.7,1.5]]) box(x,h+y,-0.1,a,b,1.2,0x8b8e8f);
  } else {
    box(0,h/2,0,w+0.5,h+0.5,0.8,0x1a2029);
    box(0,h/2,0.42,w,h,0.06,0x2c4660);
  }
  return mesh();
}

// Paired arched lights, three lower windows and the lobed Mission parapet in al25.
export function gateTower(w) {
  const {box,mesh} = assembly('North Avenue tower');
  for (const x of [-1,0,1]) {
    box(x,2,0.05,0.61,1.37,0.12,glass);
    box(x,1.28,0.12,0.82,0.1,0.24,trim);
  }
  for (const x of [-0.71,0.71]) {
    box(x,6.63,0.05,1.18,1.99,0.12,glass);
    for (let i=-6;i<=6;i++) {
      const h = Math.sqrt(0.59**2-(i*0.09)**2);
      box(x+i*0.09,7.62+h/2,0.05,0.091,h,0.12,glass);
    }
    box(x,6.54,0.45,1.21,0.08,1.18,steel,0.7);
  }
  for (const side of [-1,1]) box(side*(w/2-0.16),5,0.1,0.32,10,0.26,trim);
  return mesh();
}

const stucco = new THREE.MeshStandardMaterial({color:0xe5dfcf,roughness:0.93});
finish(stucco);
export function missionCrown(w) {
  const a = w/2, sh = new THREE.Shape();
  sh.moveTo(-a,0);
  sh.lineTo(-a,0.32);
  sh.bezierCurveTo(-0.6,0.32,-1.4,1.8,0,1.8);
  sh.bezierCurveTo(1.4,1.8,0.6,0.32,a,0.32);
  sh.lineTo(a,0);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh,{depth:0.32,bevelThickness:0.045,bevelSize:0.045,bevelSegments:2});
  return new THREE.Mesh(g,stucco);
}

export function arcade(len,h,d) {
  const sh = new THREE.Shape();
  sh.moveTo(0,0);
  for(let i=0;i<11;i++) {
    const x=(i+0.5)*len/11;
    sh.lineTo(x-1.85,0);
    sh.lineTo(x-1.85,3.65);
    sh.absarc(x,3.65,1.85,Math.PI,0,true);
    sh.lineTo(x+1.85,0);
  }
  sh.lineTo(len,0);
  sh.lineTo(len,h);
  sh.lineTo(0,h);
  sh.closePath();
  return new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),stucco);
}

// Steel catwalk above the brick bays along Techwood Drive (2012 east elevation).
export function eastElevation(len) {
  const {box,mesh} = assembly('Techwood elevation');
  const bays = 16, bay = len/bays;
  for (let i=0;i<bays;i++) {
    const x = (i+0.5)*bay-len/2;
    box(x,5,0,bay,20,0.4,0x934d3c);
    box(x,6,-0.24,bay*0.61,8,0.1,glass);
    box(x,11.85,-0.24,bay*0.61,2.2,0.1,glass);
    for (const s of [-1,1]) {
      box(x+s*bay*0.33,7.5,-0.31,0.33,11.5,0.38,trim);
      box(x+s*bay*0.1,11.85,-0.34,0.11,2.2,0.16,trim);
    }
    box(x,10.42,-0.34,bay*0.71,0.42,0.42,trim);
    box(x,18.6,-0.8,0.19,7,0.22,trim);
    for(let j=0;j<5;j++) box(x+bay*(j/5-0.5),16,-2,0.07,1.4,0.07,trim);
  }
  for(const y of [15,16,16.65]) box(0,y,-2,len,0.09,0.1,trim);
  box(0,15,-0.8,len,0.35,2.5,trim);
  // Return to the top of the brick wall under the outboard lighting banks.
  box(0,23.28,-1.8,len,0.32,4.9,steel);
  for (let i=0;i<=bays;i++) {
    const x=(i-bays/2)*bay;
    box(x,19.2,-0.3,0.25,8.4,0.24,trim);
    box(x,21.2,-2,0.18,5.3,0.2,trim,-0.73);
  }
  return mesh();
}

// South board and flanking panels, proportions from the 2012 Senior Day photograph.
export function southBoard() {
  const {box,mesh} = assembly('South video board');
  box(0,0,0,28,17,1.5,0x101e32);
  box(0,0,0.81,18.29,12.19,0.22,0x1c334a);      // (60 by 40 ft)
  for (const sign of [-1,1]) {
    // (the lit wings 14.5 m long, 23.8 to 27.2 m above the field, and small panels between them and the screen:
    // the photograph of 31 October 2020 through its camera)
    box(sign*21.8,-0.4,0,14.8,3.6,0.75,steel);
    box(sign*21.8,-0.4,0.4,14.4,3.4,0.1,0x1c334a);
    box(sign*11.7,1.65,0.4,4.5,7.3,0.1,[trim,0xb3a369][(sign+1)/2]);
    box(sign*11,0,0.81,0.22,16,0.13,0xb3a369);
    for(let j=0;j<4;j++) box(sign*(4+j*6),-6,-0.65,0.42,15,0.54,steel);
  }
  return mesh();
}

export function ribbon(len) {
  const {box,mesh} = assembly('Ribbon board');
  box(0,0,0,len,1.1,0.22,0x102643);
  for (const y of [-0.51,0.51]) box(0,y,-0.12,len,0.06,0.04,0xb3a369);
  return mesh();
}

// The same aisle centres the shader leaves clear. Half steps break up the
// tall risers and short lengths of rail leave a way through between sections.
export function aisleSteps(s) {
  const {box,mesh} = assembly('Aisle steps and rails');
  const spacing = s.aisle || 14, d = s.tread;
  const mit = Array.isArray(s.mitre) ? s.mitre : [s.mitre||0,s.mitre||0];
  let y = (s.y0||0)+(s.front ?? 1.1);
  for(let j=0; j<s.rows; j++) {
    const h = s.steeper && j>=s.steeper.from ? s.steeper.riser : s.riser, angle = -Math.atan2(h,d);
    y += h;
    const z = j*d + (s.walks||[]).filter((w) => w.after<=j).reduce((q,w) => q+w.w,0);
    // (measured aisles: s.aisleX, their places along the stand from its middle)
    const xs = [];
    if (s.aisleX) for (const x of s.aisleX) xs.push(x);
    else for(let x=s.voms?.offset ? 0 : spacing/2; x<s.len/2+Math.max(...mit)*j*d-0.7; x+=spacing) for(const side of [-1,1]) {
      if (x===0 && side<0) continue;
      if (x>=s.len/2+mit[side<0 ? 0 : 1]*j*d-0.7) continue;
      xs.push(x*side);
    }
    for (const u of xs) {
      if (s.mouthX?.some((m) => Math.abs(m.x-u)<m.w/2+0.6 && j>=m.row && j<m.row+m.rows)) continue;   // (a stair mouth here)
      box(u,y+h*0.235,z+d*0.74,1.22,h*0.5,d*0.5,0xaaa79d);
      if(j%4===0 && j+3<s.rows) {
        box(u,y+0.48,z+0.15,0.055,1,0.055,steel);
        box(u,y+h*2+0.48,z+2*d+0.15,0.055,1,0.055,steel);
        box(u,y+h+0.97,z+d+0.15,0.065,0.065,2.18*Math.hypot(d,h),steel,angle);
      }
    }
  }
  return mesh();
}

// The lattice is attached to the rotating lamp face. The back remains opaque.
export function lampFrame(w,h,leg) {
  const {box,mesh} = assembly('Floodlight lattice');
  box(0,0,-0.32,w+0.16,h+0.16,0.18,steel);
  const rows = Math.max(2,Math.round(h/0.95)), cols = Math.round(w/1.1);
  for(let i=0;i<=rows;i++) box(0,h*(i/rows-0.5),0.28,w+0.12,0.086,0.13,steel);
  for(let i=0;i<=cols;i++) box(w*(i/cols-0.5),0,0.28,0.085,h,0.13,steel);
  for(let i=0;i<=4;i++) {
    const x=(i/4-0.5)*(w-1.4);
    box(x,0,-0.51,0.13,h,0.25,trim);
    if (i===0 || i===4) {
      box(x,-h/2-leg/2,-0.4,0.2,leg+0.8,0.21,steel);
      box(x,-h/2-leg/2,-1.5,0.18,Math.hypot(leg,2.2),0.18,steel,Math.atan2(2.2,leg));
      box(x,-h/2-leg,-1.5,0.2,0.22,3.3,steel);
    }
  }
  return mesh();
}

// Only the stadium-facing elevation below the video board. The campus
// building renderer owns the volume behind this wall.
export function southGallery() {
  // The Wardlaw Center's north front through two cameras (September 1995 and 27 June 1990; 1 m up, 1.5 m in z): a
  // blank base wall 83.8 m long and 10.2 m high with a row of small square windows at 7.7 m; over it, 1.2 m back and
  // 76.6 m long, three glazed bands (10.2 to 12.7, 15 to 16.8, 18 to 21 m) between pale spandrels; the parapet's top
  // 23.3 m above the field. The origin is the middle of the base wall, 2.55 m behind its face.
  const {box,mesh} = assembly('South end glazing');
  const pale = 0xb7b2a5;
  box(0,5.1,0.8,83.8,10.2,3.5,pale);
  for (let x=-39;x<=39;x+=3) box(x,7.7,2.56,0.6,0.6,0.06,0x2a2f33);
  box(-0.4,16.75,-0.4,76.6,13.1,3.5,pale);
  for (const [a,b] of [[10.2,12.7],[15,16.8],[18,21]]) {
    box(-0.4,(a+b)/2,1.4,76.2,b-a,0.14,glass);
    for(let j=-20;j<=20;j++) box(-0.4+j*1.9,(a+b)/2,1.5,0.105,b-a,0.1,steel);
  }
  for(let i=-6;i<=6;i++) box(-0.4+i*6.1,11.45,1.75,0.39,2.5,0.4,trim);
  box(-0.4,23.2,-0.4,77,0.2,3.9,trim);
  return mesh();
}

// Centre marks on the south display, in the same navy and gold as the field.
export function boardLetters() {
  const {box,mesh} = assembly('Video board lettering');
  const gold = 0xb3a369;
  for (const y of [-3,3]) box(-2.65,y,0,5,0.9,0.15,gold);
  box(-4.7,0,0,0.9,6,0.15,gold);
  box(-0.6,-1.5,0,0.9,3,0.15,gold);
  box(-1.36,0,0,2.43,0.85,0.15,gold);
  box(3.65,2.9,0,6.3,0.95,0.15,gold);
  box(3.65,-0.5,0,1,5.9,0.15,gold);
  return mesh();
}

// HSR 2020, remnants below the 1947 west stand. A separate solid, with
// no seat attributes, so game day never populates the buried terraces.
export function originalWest(rows, buried) {
  const {box,mesh} = assembly(buried ? 'Surviving west terraces' : 'Original west stairs');
  const brick = 0x924c39, stone = 0xbdb6a8, tread = 0.762, rise = 0.3556;
  for (let r=0;r<rows;r++) {
    const h = 1.2+(r+1)*rise, z = (r+0.5)*tread;
    if (buried) box(0,h/2,z,108,h,tread,stone);
    for (const sign of [-1,1]) box(sign*54.12,h/2,z,0.24,h,tread,brick);
    if (r+1<rows) for (const x of [-40.5,-13.5,13.5,40.5])
      box(x,h+rise/4,z+tread/4,1.18,rise/2,tread/2,stone);
  }
  box(0,0.59,-0.12,108,1.18,0.24,brick);
  if (!buried) for (const x of [-27,0,27]) for(let i=0;i<8;i++) {
    const h = 1.55-i*rise/2;
    box(x,h/2,-0.17-i*0.31,1.48,h,0.31,brick);
    box(x,h,-0.17-i*0.31,1.5,0.055,0.32,stone);
  }
  return mesh();
}

export function southPA() {
  const {box,mesh} = assembly('South loudspeaker bank');
  box(0,0,0,11.4,0.15,0.52,steel);
  for (const side of [-1,1]) box(side*6.6,0.46,0,1.6,1.05,1.4,trim);
  for(let i=0;i<14;i++) {
    const x=(i-6.5)*0.81;
    for(let k=0;k<4;k++) box(x,0.45,0.24-k*0.17,0.2+k*0.15,0.2+k*0.15,0.18,steel);
    box(x,0.45,-0.365,0.56,0.56,0.04,shadow);
  }
  return mesh();
}
