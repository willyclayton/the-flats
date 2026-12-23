// What The Flats keeps of the whole-campus model (gatech-history) it was cut from: the stadium's
// own block and what faces it, in full; Downtown's and Midtown's tall buildings, as scenery.
// Metres: x east, z south of Tech Tower. tools/trim_flats.mjs cut the data files by the same rule.
export const BLOCK = { x0: 50, z0: -140, x1: 310, z1: 235 };
// a building beyond the block stays only as part of Downtown or Midtown: at least this tall (metres,
// walls and roof: three storeys up; it was 25 until the evening of 23 December 2026, and the towers
// stood on a lawn), and Midtown's or the Connector's side (east) or Downtown's (south)
export const SKY_MIN = 9;
export const onSkyline = (x, z) => x > 400 || z > 300;
// the middle of today's field, and how far from it the ground is kept in full
export const FIELD = { x: 180.5, z: 24.7 };
export const NEAR = 420;

export const inBlock = (x, z) => x > BLOCK.x0 && x < BLOCK.x1 && z > BLOCK.z0 && z < BLOCK.z1;
export const nearField = (x, z, r = NEAR) => Math.hypot(x - FIELD.x, z - FIELD.z) < r;

// the records to keep (a building's parts go with it); those of the skyline marked `sky`
export function keepRecords(records) {
  const top = new Map();
  for (const r of records) { const k = r.partOf || r.id; top.set(k, Math.max(top.get(k) || 0, r.h + (r.rise || 0))); }
  const keep = new Map();
  for (const r of records) if (!r.partOf) keep.set(r.id, inBlock(r.cx, r.cz) ? 1 : top.get(r.id) >= SKY_MIN && onSkyline(r.cx, r.cz) && !r.schematic ? 2 : 0);
  return records.filter((r) => {
    const k = keep.get(r.partOf || r.id);
    if (k === 2) r.sky = true;
    return !!k;
  });
}
