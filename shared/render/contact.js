import * as THREE from 'three';

// Soft dark places on the ground: one under each foot that is down, one under the body. What says that a figure stands on the ground
// and does not hang over it, where a shadow map is too coarse or the sun is hidden. One draw for all of them.
//   const shade = new ContactShade(400); scene.add(shade.mesh);
//   each frame: shade.begin(); shade.put(x, y, z, width, length, turn, strength) ...; shade.end();
// y: the ground there. A foot h metres up: strength 0.8 * clamp(1 - h / 0.3), and a little wider the higher it is.
export class ContactShade {
  constructor(most = 256) {
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    // (the strength travels in the matrix, as the height of a thing that has none)
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6,
      vertexShader: 'varying vec3 q; void main() { q = vec3(uv * 2.0 - 1.0, instanceMatrix[1][1]); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec3 q; void main() { float d = dot(q.xy, q.xy); if (d > 1.0) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, q.z * (1.0 - d) * (1.0 - d)); }' });
    this.most = most; this.mesh = new THREE.InstancedMesh(g, m, most); this.mesh.frustumCulled = false; this.mesh.raycast = () => {}; this.mesh.renderOrder = 4; this.mesh.count = 0;
    this.M = new THREE.Matrix4();
  }
  begin() { this.n = 0; }
  put(x, y, z, w, l, turn, k) {
    if (this.n >= this.most) return;
    const c = Math.cos(turn), s = Math.sin(turn);
    this.M.set(c * w, 0, s * l, x, 0, k, 0, y + 0.01, -s * w, 0, c * l, z, 0, 0, 0, 1); this.mesh.setMatrixAt(this.n++, this.M);
  }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; }
}
