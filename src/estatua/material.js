/**
 * El material del monumento a Bolívar de cerca: bronce oscuro con su pátina en lo hondo, sienita negra pulida, granito claro y
 * letras doradas, bajo el sol, las sombras y el cielo de la ciudad. En tinta, papel y pluma como los demás hitos. El vértice se
 * apoya en el relieve igual que la silueta de los hitos (src/hitos/material.js), para que al cambiar de una a otra no salte.
 */
import { Color, DoubleSide, ShaderMaterial, Vector2 } from 'three'
import { LEVANTE_M, LUZ_CIUDAD } from '../hitos/material.js'
import { GLSL_RELIEVE, UNIFORMS_RELIEVE } from '../relieve.js'
import { GLSL_SOMBRA, UNIFORMS_DE_LUZ, uniformsDeLuz } from '../shader/sombra.js'
import { PASO_POS } from './malla.js'

const PISO_PLAZA_M = 0.25 // el acabado de la terraza (src/hitos/plaza-bolivar.js)

const VERTICE = /* glsl */ `
  uniform float uOla, uAnchoOla;
  ${GLSL_RELIEVE}
  uniform vec2 uCentro;
  attribute vec4 aPos; // xyz en unidades de PASO_POS y cuánto cielo ve (0…255)
  attribute vec4 aNor; // la normal × 127 y el material
  attribute vec2 aUv;
  varying vec3 vNormal, vMundo, vLocal; varying vec2 vUv; varying float vCielo;
  flat varying float vMat;
  void main() {
    vLocal = aPos.xyz * ${PASO_POS.toFixed(9)};
    vec3 m = (modelMatrix * vec4(vLocal, 1.0)).xyz;
    vMundo = vec3(m.x, pisoDeHito(uCentro, uCentro, m.xz) + ${(LEVANTE_M + PISO_PLAZA_M).toFixed(2)} + vLocal.y, m.z);
    vNormal = mat3(modelMatrix) * (aNor.xyz / 127.0);
    vUv = aUv; vMat = aNor.w; vCielo = aPos.w / 255.0;
    gl_Position = projectionMatrix * viewMatrix * vec4(vMundo, 1.0);
  }`

const FRAGMENTO = /* glsl */ `
  uniform float uColor; uniform vec3 uLuzSol, uCielo, uTierra, uPapel;
  varying vec3 vNormal, vMundo, vLocal; varying vec2 vUv; varying float vCielo;
  flat varying float vMat;
  ${GLSL_SOMBRA}
#ifdef CON_NORMALES
  uniform sampler2D tNormales; uniform mat3 uGiro;
#endif
  float azar3(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  float ruido(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(azar3(i), azar3(i + vec3(1, 0, 0)), f.x), mix(azar3(i + vec3(0, 1, 0)), azar3(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(azar3(i + vec3(0, 0, 1)), azar3(i + vec3(1, 0, 1)), f.x), mix(azar3(i + vec3(0, 1, 1)), azar3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  void main() {
    vec3 N = normalize(vNormal), V = normalize(cameraPosition - vMundo);
#ifdef CON_NORMALES
    N = normalize(uGiro * (texture2D(tNormales, vUv).xyz * 2.0 - 1.0));
#endif
    if (dot(N, V) < -0.25) N = -N;
    bool bronce = vMat < 0.5, dorado = vMat > 2.5, claro = vMat > 1.5 && vMat < 2.5;
    float grano = 1.0 - smoothstep(0.3, 1.0, length(fwidth(vLocal)) * 160.0); // el moteado, mientras un píxel lo resuelva
    // difuso, reflejo de frente y cuán cerrado es el brillo de cada material
    vec3 tono = vec3(0.036, 0.039, 0.043), frente = vec3(0.045); float filo = 220.0, espejo = 0.75;
    if (bronce) {
      float mancha = ruido(vLocal * 5.0) * 0.6 + ruido(vLocal * 17.0) * 0.4, hondo = 1.0 - smoothstep(0.25, 0.8, vCielo);
      vec3 verdin = vec3(0.075, 0.105, 0.082);
      tono = mix(vec3(0.050, 0.043, 0.033), verdin, clamp(0.55 * hondo + 0.45 * smoothstep(0.5, 0.85, mancha) * (0.4 + 0.6 * max(N.y, 0.0)), 0.0, 0.8));
      frente = mix(vec3(0.20, 0.165, 0.115), vec3(0.07, 0.08, 0.065), hondo); filo = mix(26.0, 46.0, mancha); espejo = 0.5;
    } else if (dorado) {
      tono = vec3(0.40, 0.25, 0.07); frente = vec3(0.60, 0.42, 0.16); filo = 60.0; espejo = 0.7;
    } else if (claro) {
      tono = vec3(0.50, 0.515, 0.54) * mix(1.0, 0.78 + 0.44 * azar3(floor(vLocal * 170.0)), grano); frente = vec3(0.03); filo = 14.0; espejo = 0.15;
    } else {
      tono *= mix(1.0, 0.45 + 1.9 * pow(azar3(floor(vLocal * 210.0)), 3.0), grano);
    }
    float sol = solEn(vMundo, normalize(vNormal)), nl = max(dot(N, uSol), 0.0), nv = max(dot(N, V), 0.0);
    vec3 ambiente = mix(uTierra, uCielo, N.y * 0.5 + 0.5) * mix(0.35, 1.0, vCielo), directa = uLuzSol * nl;
    vec3 enColor = tono * (ambiente + directa * sol);
    vec3 F = frente + (1.0 - frente) * pow(1.0 - nv, 5.0) * espejo;
    vec3 R = reflect(-V, N), alrededor = mix(uTierra * 0.55, uCielo * 1.15, smoothstep(-0.25, 0.55, R.y));
    enColor += F * alrededor * mix(0.15, 1.0, vCielo);
    enColor += F * uLuzSol * pow(max(dot(N, normalize(V + uSol)), 0.0), filo) * (filo + 8.0) / 25.13 * nl * sol;
    enColor *= luzDeColor(sol) * 0.3183;
    // tinta: lo oscuro rayado, más tupido cuanto más oscuro; el bronce deja papel donde le da el sol
    float oscuro = claro ? 0.0 : dorado ? 0.3 : bronce ? mix(1.0, 0.45, nl * sol) : 0.9;
    float diag = fract((gl_FragCoord.x + gl_FragCoord.y) / 4.0), otra = fract((gl_FragCoord.x - gl_FragCoord.y) / 4.0);
    float raya = max(step(1.0 - 0.75 * oscuro, diag), 0.55 * (1.0 - smoothstep(-0.1, 0.25, dot(N, uSol))) * step(0.72, otra));
    float arrojada = rayadoSombra((1.0 - sol) * step(0.0, dot(N, uSol)), vMundo, 0.0);
    vec3 enTinta = mix(uPapel * (ambiente + directa) * 0.3183, TINTA_SOMBRA, clamp(max(raya * 0.85, arrojada), 0.0, 1.0));
    gl_FragColor = vec4(mix(enTinta, enColor, uColor), 1.0);
    #include <colorspace_fragment>
  }`

const luz = ([color, intensidad]) => new Color(color).multiplyScalar(intensidad)

/** `U`: los uniforms de la ciudad; `centro`: el del monumento en el mundo; `normales`: el relieve fino, si lo hay; `giro`: del marco del monumento al mundo. */
export function crearMaterialEstatua({ U, centro, normales = null, giro = null }) {
  const deLuz = uniformsDeLuz()
  return new ShaderMaterial({
    defines: normales ? { CON_NORMALES: 1 } : {},
    uniforms: {
      ...Object.fromEntries(UNIFORMS_RELIEVE.map((k) => [k, U[k]])),
      ...Object.fromEntries(UNIFORMS_DE_LUZ.map((k) => [k, U[k] ?? deLuz[k]])),
      uColor: U.uColor, uOla: U.uOla, uAnchoOla: U.uAnchoOla, uCentro: { value: new Vector2(centro.x, centro.z) },
      uLuzSol: U.uLuzSol ?? { value: luz(LUZ_CIUDAD.sol) }, uCielo: { value: luz(LUZ_CIUDAD.cielo) }, uTierra: { value: luz(LUZ_CIUDAD.tierra) },
      uPapel: { value: new Color(0xf1e6cd) },
      ...(normales ? { tNormales: { value: normales }, uGiro: { value: giro } } : {}),
    },
    vertexShader: VERTICE, fragmentShader: FRAGMENTO, side: DoubleSide,
  })
}

/** El monumento visto desde el sol, para el mapa de sombras (src/acabado.js). */
export const crearMaterialSombraEstatua = (material) => new ShaderMaterial({
  uniforms: material.uniforms, vertexShader: VERTICE, fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }', side: DoubleSide,
})
