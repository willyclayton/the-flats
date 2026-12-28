// Which places for people have something solid through them. Runs in the page's console or in node.
//   clash(THREE, scene, [[x, y, z], ...], { skip: /tree|sky/ })  ->  [{ mesh, count, first }], the worst first
// y: what the feet or the seat stand on. Straight up from 0.55 m to 1.3 m, and 0.3 m to eight sides at 0.95 m. It also names walls that merely touch
// the last place in a row: every line it prints wants a picture before anything is moved.
export function clash(THREE, scene, places, { skip = null, up = [0.55, 0.75], round = [0.95, 0.3], cell = 2 } = {}) {
  scene.updateMatrixWorld(true);
  const grid = new Map(), key = (x, z) => x + ',' + z, M = new THREE.Matrix4(), I = new THREE.Vector3(), ray = new THREE.Ray();
  for (const [x, , z] of places) grid.set(key(Math.floor(x / cell), Math.floor(z / cell)), []);
  const take = (m, W) => { const P = m.geometry.attributes.position, X = m.geometry.index, n = X ? X.count : P.count;
    for (let i = 0; i + 2 < n; i += 3) { const t = [0, 1, 2].map((j) => new THREE.Vector3().fromBufferAttribute(P, X ? X.getX(i + j) : i + j).applyMatrix4(W)), lo = (a) => Math.min(t[0][a], t[1][a], t[2][a]), hi = (a) => Math.max(t[0][a], t[1][a], t[2][a]);
      if ((hi('x') - lo('x')) * (hi('z') - lo('z')) > 40000) continue;                     // (the ground)
      for (let x = Math.floor(lo('x') / cell); x <= Math.floor(hi('x') / cell); x++) for (let z = Math.floor(lo('z') / cell); z <= Math.floor(hi('z') / cell); z++) grid.get(key(x, z))?.push([t, m]); } };
  scene.traverseVisible((m) => { if (!m.isMesh || !m.geometry.attributes.position || skip?.test(m.name)) return; if (m.isInstancedMesh) for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); take(m, M.premultiply(m.matrixWorld)); } else take(m, m.matrixWorld); });
  const ways = [...Array(8)].map((_, i) => new THREE.Vector3(Math.cos(i * Math.PI / 4), 0, Math.sin(i * Math.PI / 4))), Y = new THREE.Vector3(0, 1, 0), found = new Map();
  const meets = (p, h, d, far, t) => { ray.origin.set(p[0], p[1] + h, p[2]); ray.direction.copy(d); return ray.intersectTriangle(t[0], t[1], t[2], false, I) && I.distanceTo(ray.origin) < far; };
  for (const p of places) { const seen = new Set(); for (const [t, m] of grid.get(key(Math.floor(p[0] / cell), Math.floor(p[2] / cell)))) if (!seen.has(m) && (meets(p, up[0], Y, up[1], t) || ways.some((d) => meets(p, round[0], d, round[1], t)))) seen.add(m);
    for (const m of seen) { const r = found.get(m) ?? { mesh: m.name || m.parent?.name || m.type, count: 0, first: p }; r.count++; found.set(m, r); } }
  return [...found.values()].sort((a, b) => b.count - a.count);
}
