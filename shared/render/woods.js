// Where to plant a wood or the trees of a town, as seen from the air: crowns close together, in clumps with clearings between.
// By rule, for scenery at a distance: it says nothing of where a real tree stood. Returns places and eight numbers of each tree's own.
//  box { x0, z0, x1, z1 }: what is not planted (the part one models tree by tree); from, reach: metres outside it where planting starts and ends
//  gap: metres from crown to crown; open: the share of clearings; keep(x, z): false where nothing may stand (roads, buildings)
export function plant({ box, from = 0, reach = 400, gap = 13, open = 0.3, seed = 1, keep = () => true }) {
  const h = (i, j, k) => { let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k + seed * 31, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296; };
  // (smooth noise, for the clearings)
  const s = (t) => t * t * (3 - 2 * t), soft = (x, z, k) => { const i = Math.floor(x), j = Math.floor(z), u = s(x - i), v = s(z - j); return (h(i, j, k) * (1 - u) + h(i + 1, j, k) * u) * (1 - v) + (h(i, j + 1, k) * (1 - u) + h(i + 1, j + 1, k) * u) * v; };
  const out = [], i0 = Math.floor((box.x0 - reach) / gap), i1 = Math.ceil((box.x1 + reach) / gap), j0 = Math.floor((box.z0 - reach) / gap), j1 = Math.ceil((box.z1 + reach) / gap);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const x = (i + 0.5 + (h(i, j, 1) - 0.5) * 0.9) * gap, z = (j + 0.5 + (h(i, j, 2) - 0.5) * 0.9) * gap;
    const away = Math.hypot(Math.max(box.x0 - x, x - box.x1, 0), Math.max(box.z0 - z, z - box.z1, 0));
    if (away < from || away > reach) continue;
    // (clearings some 60 m and 25 m wide; thinner toward the far edge, so that it has no line)
    const wood = soft(x / 62, z / 62, 3) * 0.6 + soft(x / 26, z / 26, 4) * 0.4;
    if (wood < 0.2 + open * 0.75 || h(i, j, 5) < 0.1 + 0.75 * Math.max(0, (away / reach - 0.7) / 0.3) || !keep(x, z)) continue;
    out.push({ x, z, away, a: h(i, j, 6), b: h(i, j, 7), c: h(i, j, 8), d: h(i, j, 9), e: h(i, j, 10), f: h(i, j, 11) });
  }
  return out;
}
