import * as THREE from 'three';
import { SURFACE } from './surface.js';

// Windows in a plain wall, set back in its thickness: seen aslant one looks at the jamb, the sill or the head, and the sun throws
// the edge of the opening on the glass. No geometry and no texture. For flat upright walls whose normals are their own (a box, an extrusion),
// on a mesh that may be moved and turned, not stretched. y 0 is the ground.
//  bay, storey: metres from one window to the next; w, h: the opening; sill: its foot above the floor; back: how deep it is set;
//  first: height of the lowest floor; top: no windows above; frame: linear colour; blinds: the share with one drawn part way
export function windows(mat, { bay = 3, storey = 3.6, w = 1.3, h = 1.9, sill = 0.9, back = 0.16, first = 0, top = 1e3, frame = [0.55, 0.53, 0.48], blinds = 0.35 } = {}) {
  const f = (v) => v.toFixed(3), was = mat.onBeforeCompile, key = [bay, storey, w, h, sill, back, first, top, frame, blinds].join();
  mat.onBeforeCompile = (sh, r) => {
    was?.call(mat, sh, r);      // (after `finish` or `bond`: the wall between the windows stays as they made it)
    const has = sh.fragmentShader.includes('float speck(');
    sh.vertexShader = 'varying vec3 vWa, vWn, vWe; varying mat3 vWt;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWa = position; vWn = normal; vWt = mat3(modelMatrix); vWe = transpose(vWt) * (cameraPosition - modelMatrix[3].xyz);');
    sh.fragmentShader = 'varying vec3 vWa, vWn, vWe; varying mat3 vWt; float gGlass = 0.0, gOpen = 0.0;\n' + (has ? '' : SURFACE) + sh.fragmentShader.replace('#include <roughnessmap_fragment>', `
      if (abs(vWn.y) < 0.3) {
        vec3 N = normalize(vec3(vWn.x, 0.0, vWn.z)), T = vec3(-N.z, 0.0, N.x), V = normalize(vWa - vWe), d = vec3(dot(V, T), V.y, max(-dot(V, N), 0.03));
        vec2 q = vec2(dot(vWa, T), vWa.y - ${f(first)}), a = max(fwidth(q), 1e-4), size = vec2(${f(bay)}, ${f(storey)}), half_ = vec2(${f(w / 2)}, ${f(h / 2)});
        vec2 cell = floor(q / size), at = vec2(q.x - (cell.x + 0.5) * size.x, q.y - cell.y * size.y - ${f(sill + h / 2)});
        if (cell.y >= 0.0 && (cell.y + 1.0) * size.y + ${f(first)} <= ${f(top)}) {
          // (each edge softened over one pixel; a window smaller than a few pixels goes over to its share of the wall)
          vec2 e = 1.0 - smoothstep(half_ - a * 0.5, half_ + a * 0.5, abs(at)); float open = e.x * e.y, far = smoothstep(0.25, 0.7, max(a.x / size.x, a.y / size.y));
          vec2 g = at + clamp(d.xy / d.z, -2.5, 2.5) * ${f(back)}, i = 1.0 - smoothstep(half_ - a * 0.5, half_ + a * 0.5, abs(g)); float in_ = i.x * i.y, side = open * (1.0 - in_);
          float shad = 0.0;
          #if NUM_DIR_LIGHTS > 0
          { vec3 L = transpose(vWt) * (vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz; float ln = dot(L, N), across = dot(L, T);
            if (ln > 0.02) { vec2 so = min(vec2(abs(across), max(L.y, 0.0)) / ln, vec2(6.0)) * ${f(back)};
              shad = max(smoothstep(half_.y - so.y - a.y, half_.y - so.y + a.y, g.y), smoothstep(half_.x - so.x - a.x, half_.x - so.x + a.x, g.x * sign(across))); } }
          #endif
          float one = speck(cell + N.xz * 17.0), two = speck(cell + 31.0), thin = 1.0 - smoothstep(0.03, 0.09, max(a.x, a.y));
          vec2 fr = smoothstep(half_ - 0.06 - a * 0.5, half_ - 0.06 + a * 0.5, abs(g)); float bar = max(max(fr.x, fr.y), 1.0 - smoothstep(0.02, 0.02 + a.y, abs(g.y))) * mix(0.35, 1.0, thin);
          vec3 glass = vec3(0.018, 0.022, 0.026) * (0.5 + one);
          float drop = half_.y * (1.0 - 2.0 * mix(0.15, 0.9, fract(one * 19.7))), blind = step(1.0 - ${f(blinds)}, two) * smoothstep(drop - a.y, drop + a.y, g.y);
          glass = mix(glass, vec3(0.42, 0.38, 0.3) * (0.7 + 0.5 * one), blind * 0.85);
          glass *= 1.0 - 0.45 * smoothstep(half_.y - 0.3, half_.y, g.y) - 0.23 * smoothstep(half_.x - 0.11, half_.x, abs(g.x));   // (shade in the corners)
          vec3 sash = mix(glass, vec3(${frame.map(f)}), bar) * (1.0 - 0.6 * shad);
          // (a sill lies in the sky's light, a head hangs in shade)
          vec3 jamb = diffuseColor.rgb * (abs(g.y) > half_.y && abs(g.y) - half_.y > abs(g.x) - half_.x ? (g.y < 0.0 ? 1.05 : 0.35) : 0.6);
          vec3 seen = mix(mix(diffuseColor.rgb, jamb, side), sash, open * in_);
          // the ledge under it and its drip on the wall
          float ledge = (1.0 - smoothstep(half_.x + 0.08, half_.x + 0.08 + a.x, abs(at.x))) * (1.0 - smoothstep(0.05, 0.05 + a.y, abs(at.y + half_.y + 0.05)));
          seen *= 1.0 + 0.25 * ledge * thin; seen *= 1.0 - 0.3 * thin * (1.0 - smoothstep(half_.x, half_.x + 0.1, abs(at.x))) * step(at.y, -half_.y - 0.1) * exp((at.y + half_.y + 0.1) * 6.0);
          float share = ${f((w * h) / (bay * storey))}; diffuseColor.rgb = mix(seen, mix(diffuseColor.rgb, vec3(0.05), share), far);
          gGlass = mix(open * in_ * (1.0 - bar) * (1.0 - blind), share, far); gOpen = mix(open, share, far);
        }
      }
      #include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.12, gGlass);`)
      // (the glass is smooth whatever the wall's relief)
      .replace('#include <lights_physical_fragment>', 'normal = normalize(mix(normal, normalize(mat3(viewMatrix) * (vWt * vWn)), gOpen));\n#include <lights_physical_fragment>');
  };
  const before = mat.customProgramCacheKey;
  mat.customProgramCacheKey = () => 'windows1-' + key + (before ? before.call(mat) : '');
  return mat;
}
