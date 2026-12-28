// Trees (or anything round and rough) far from the camera: one card each, two triangles, turned to the eye and wearing a picture of the
// real thing taken from that height, with a second picture of which way each leaf faces, so that sun and shade fall on its boughs as on
// the full model's. The pictures are taken once, from the models themselves, before the first frame.
//
//   const P = pictures(THREE, renderer, shapes, { leaves: { map, alphaMap }, bark: 0x4a3f36 });     shapes: [{ geo, W, H }], groups 0 bark, 1 leaves
//   mesh.geometry = cards(THREE), with instanced aBase (vec3, the foot), aDim (half width, height, 0, which shape) and aTint (vec3)
//   P.patch(shader)            in a material's onBeforeCompile, for the colours and for the shadows (a MeshDepthMaterial) alike
//
// What was learned: crossed cards show their flat feet and dark rims from above, and need three quads to do it. The dark rim of any such
// picture is its cleared colour bleeding in as it shrinks: clear it to nothing and divide by the alpha. The card casts its shadow from
// behind itself (`BACK` of its width), or it would draw a line of shade down its own middle.
export const LEVELS = 4, STEP = 28;                    // pictures from 0, 28, 56 and 84 degrees up
const IN = 0.95, BACK = 0.5;                           // (the picture keeps clear of its cell's edge)

export function pictures(THREE, renderer, shapes, { leaves, bark = 0x4a3f36, px = 128, test = 0.42 }) {
  const NV = shapes.length, target = (space) => { const t = new THREE.WebGLRenderTarget(NV * px, LEVELS * px, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, colorSpace: space }); t.scissorTest = true; return t; };
  const color = target(THREE.SRGBColorSpace), facing = target(THREE.NoColorSpace), side = THREE.DoubleSide;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000);
  const lie = (m, cut) => new THREE.ShaderMaterial({ side, uniforms: { tA: { value: leaves.alphaMap } }, vertexShader: 'varying vec3 vN; varying vec2 vU; void main() { vN = normalMatrix * normal; vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tA; varying vec3 vN; varying vec2 vU; void main() { ${cut ? `if (texture2D(tA, vU).g < ${test.toFixed(3)}) discard;` : ''} gl_FragColor = vec4(normalize(vN) * 0.5 + 0.5, 1.0); }` });
  const looks = [[color, [new THREE.MeshBasicMaterial({ color: bark, side }), new THREE.MeshBasicMaterial({ map: leaves.map, alphaMap: leaves.alphaMap, alphaTest: test, side, vertexColors: true })]], [facing, [lie(0, false), lie(0, true)]]];
  const mesh = new THREE.Mesh(shapes[0].geo, looks[0][1]); scene.add(mesh);
  const keep = { target: renderer.getRenderTarget(), color: renderer.getClearColor(new THREE.Color()), alpha: renderer.getClearAlpha(), auto: renderer.autoClear, shadow: renderer.shadowMap.autoUpdate };
  renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0x000000, 0); renderer.autoClear = false;
  for (const [rt, mats] of looks) {
    mesh.material = mats; rt.scissorTest = false; rt.viewport.set(0, 0, NV * px, LEVELS * px); renderer.setRenderTarget(rt); renderer.clear(); rt.scissorTest = true;
    shapes.forEach((s, i) => {
      mesh.geometry = s.geo;
      for (let l = 0; l < LEVELS; l++) {
        const e = l * STEP * Math.PI / 180, hh = (0.5 * s.H * Math.cos(e) + s.W * Math.sin(e)) / IN, w = s.W / IN;
        cam.left = -w; cam.right = w; cam.top = hh; cam.bottom = -hh; cam.position.set(0, s.H / 2 + 400 * Math.sin(e), 400 * Math.cos(e)); cam.up.set(0, 1, 0); cam.lookAt(0, s.H / 2, 0);
        cam.updateProjectionMatrix(); cam.updateMatrixWorld();
        rt.viewport.set(i * px, l * px, px, px); rt.scissor.set(i * px, l * px, px, px); renderer.setRenderTarget(rt); renderer.render(scene, cam);
      }
    });
    rt.scissorTest = false; rt.viewport.set(0, 0, NV * px, LEVELS * px);
  }
  renderer.setRenderTarget(keep.target); renderer.setClearColor(keep.color, keep.alpha); renderer.autoClear = keep.auto; renderer.shadowMap.autoUpdate = keep.shadow;
  for (const [, mats] of looks) for (const m of mats) m.dispose();

  // grown: a GLSL expression, how big the thing is (0: not drawn). foot: another, where it stands (aBase, or that lifted). Declares vTint, vC (where in the pictures), vR, vT (the card's right, and toward the eye)
  const patch = (sh, { grown = '1.0', foot = 'aBase' } = {}) => {
    sh.uniforms.tFacing = { value: facing.texture };
    const lit = sh.fragmentShader.includes('#include <normal_fragment_begin>');
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aBase, aTint; attribute vec4 aDim; varying vec3 vTint; varying vec2 vC; flat varying vec3 vCell; flat varying vec3 vR, vT;')
      .replace('#include <begin_vertex>', `
        float grown = ${grown};
        vec3 mid = ${foot} + vec3(0.0, 0.5 * aDim.y * grown, 0.0); bool sunward = projectionMatrix[3][3] > 0.5;      // (the shadow's camera: no perspective)
        vec3 toEye = sunward ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) : normalize(-(transpose(mat3(viewMatrix)) * viewMatrix[3].xyz) - mid);
        toEye = normalize(vec3(toEye.x, max(toEye.y, 0.0), toEye.z) + vec3(1e-4, 0.0, 1e-4));
        float up_ = asin(clamp(toEye.y, 0.0, 1.0)), at_ = clamp(up_ / ${(STEP * Math.PI / 180).toFixed(5)}, 0.0, ${(LEVELS - 1).toFixed(1)}), turn = fract(aBase.x * 0.37 + aBase.z * 0.73) < 0.5 ? -1.0 : 1.0;
        vT = toEye; vR = normalize(vec3(toEye.z, 0.0, -toEye.x)) * turn; vTint = aTint; vCell = vec3(aDim.w, min(floor(at_), ${(LEVELS - 2).toFixed(1)}), 0.0); vCell.z = smoothstep(0.25, 0.75, at_ - vCell.y);
        vC = position.xy * 0.5 + 0.5; if (sunward) mid -= toEye * aDim.x * ${BACK.toFixed(2)} * grown;
        vec3 transformed = mid + (vR * position.x * aDim.x + cross(toEye, vR) * turn * position.y * (0.5 * aDim.y * cos(up_) + aDim.x * sin(up_))) * grown / ${IN.toFixed(2)};`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTint; varying vec2 vC; flat varying vec3 vCell; flat varying vec3 vR, vT; uniform sampler2D tFacing;')
      .replace('#include <map_fragment>', `
        vec2 cellA = vec2((vC.x + vCell.x) / ${NV.toFixed(1)}, (vC.y + vCell.y) / ${LEVELS.toFixed(1)}), cellB = cellA + vec2(0.0, ${(1 / LEVELS).toFixed(6)});
        vec4 seen = mix(texture2D(map, cellA), texture2D(map, cellB), vCell.z); diffuseColor = vec4(seen.rgb / max(seen.a, 0.02) * vTint, seen.a);`);
    if (lit) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        { vec4 q = texture2D(tFacing, vCell.z < 0.5 ? cellA : cellB); vec3 n = q.rgb / max(q.a, 0.02) * 2.0 - 1.0; vec3 U = cross(vT, vR) * (dot(cross(vT, vR), vec3(0.0, 1.0, 0.0)) < 0.0 ? -1.0 : 1.0);
          normal = normalize((viewMatrix * vec4(vR * n.x + U * n.y + vT * n.z, 0.0)).xyz + 1e-5); nonPerturbedNormal = normal; }`);
  };
  return { map: color.texture, patch, targets: [color, facing] };
}

export function cards(THREE) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
  return g;
}
