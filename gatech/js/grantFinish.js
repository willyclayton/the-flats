// Metre-space finishes keep the same course height across differently sized
// instances. Project in the kit's axes, before the field bearing is applied.
export function tileKit(material) {
  if (!material.map) return;
  material.map.anisotropy = 4;
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      vec3 pKit = (instanceMatrix * vec4(position,1.)).xyz;
      vec3 nKit = abs(normalize(mat3(instanceMatrix)*normal));
      vMapUv = (nKit.y>.72 ? pKit.xz : vec2(nKit.x>nKit.z ? pKit.z : pKit.x, -pKit.y))/1.22;
    `);
  };
}

// Faint form joints, runoff, aggregate and board grain on native surfaces.
// Fade fine marks near the pixel footprint to avoid shimmer in orbit.
export const weather = `
float speck(vec2 p) {
  vec3 a = fract(p.xyx*.1031);
  a += dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float aged(vec3 p) {
  vec3 n = abs(cross(dFdx(p),dFdy(p)));
  vec2 q = n.y>max(n.x,n.z) ? p.xz : vec2(n.x>n.z?p.z:p.x,p.y);
  float footprint = length(fwidth(q));
  float edge = abs(fract(q.y/.18+.5)-.5);
  float form = smoothstep(.0,.046,edge)*.19+.81;
  float runoff = speck(floor(q*vec2(8.,.35)));
  float grain = speck(floor(q*vec2(7.,160.)));
  float tone = .88+.13*runoff+.09*grain;
  return mix(tone*form,1.,smoothstep(.006,.105,footprint));
}
`;

export function finish(mat, paving=false) {
  mat.customProgramCacheKey = () => 'grant-finish-'+paving;
  mat.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vStone;\n'+sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvStone=position;');
    sh.fragmentShader = 'varying vec3 vStone;\n'+weather+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      diffuseColor.rgb *= aged(vStone);
      ${paving ? `
        vec2 joint = abs(fract(vStone.xz/3.+.5)-.5);
        diffuseColor.rgb *= .67+.33*smoothstep(.001,.008,min(joint.x,joint.y));
        diffuseColor.rgb *= .89+.12*speck(floor(vStone.xz/3.));
      ` : ''}
    `);
  };
  return mat;
}
