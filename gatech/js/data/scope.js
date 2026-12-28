// What The Flats keeps of the whole-campus model (gatech-history) it was cut from: the stadium's
// own block and what faces it, in full; Downtown's and Midtown's tall buildings, as scenery.
// (27 December 2026, the owner: "map could literally be the stadium and the surrounding blocks": the ground, streets, trees, cars
// and people end at AROUND, and of the city beyond only what rises over the stands stays: skyline.js.)
// Metres: x east, z south of Tech Tower. tools/trim_flats.mjs cut the data files by the same rule.
import { SKYLINE } from './skyline.js';
export const BLOCK = { x0: 50, z0: -140, x1: 310, z1: 235 };
// a building beyond the block stays only as part of Downtown or Midtown: at least this tall (metres,
// walls and roof: three storeys up; it was 25 until the evening of 23 December 2026, and the towers
// stood on a lawn), and Midtown's or the Connector's side (east) or Downtown's (south)
export const SKY_MIN = 9;
export const onSkyline = (x, z) => x > 400 || z > 300;
// the middle of today's field, and how far from it the ground is kept in full
export const FIELD = { x: 180.5, z: 24.7 };
export const NEAR = 420;

// the stadium and the blocks round it: Fowler Street's far side to the Connector's bank, Fifth Street to beyond North Avenue
export const AROUND = { x0: -90, z0: -290, x1: 440, z1: 340 };
export const inAround = (x, z, d = 0) => x > AROUND.x0 - d && x < AROUND.x1 + d && z > AROUND.z0 - d && z < AROUND.z1 + d;

export const inBlock = (x, z) => x > BLOCK.x0 && x < BLOCK.x1 && z > BLOCK.z0 && z < BLOCK.z1;
export const nearField = (x, z, r = NEAR) => Math.hypot(x - FIELD.x, z - FIELD.z) < r;

// the records to keep (a building's parts go with it); those of the skyline marked `sky`, those round the block `near`
// (cut away on 23 December 2026 and put back on the 28th: from the stands one saw lawns where they stood. tools/add_near.mjs)
export function keepRecords(records, seen = SKYLINE) {
  const top = new Map();
  for (const r of records) { const k = r.partOf || r.id; top.set(k, Math.max(top.get(k) || 0, r.h + (r.rise || 0))); }
  const keep = new Map();
  for (const r of records) if (!r.partOf) keep.set(r.id, inBlock(r.cx, r.cz) ? 1 : r.schematic ? 0 : inAround(r.cx, r.cz) ? 3 : top.get(r.id) >= SKY_MIN && onSkyline(r.cx, r.cz) && (!seen || seen.has(r.id)) ? 2 : 0);
  return records.filter((r) => {
    const k = keep.get(r.partOf || r.id);
    if (k === 2) r.sky = true; else if (k === 3) r.near = true;
    return !!k;
  });
}
