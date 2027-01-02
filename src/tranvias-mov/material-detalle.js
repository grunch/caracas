/**
 * El material del tranvía de cerca y su sombra en la calle. La luz, la tinta y las sombras que recibe son las de la ciudad.
 * El coche no entra en el mapa de sombras, que se dibuja una vez y se guarda: como se mueve, la sombra de su techo se
 * calcula aquí, siguiendo el rayo del sol hasta el alero, tanto para la gente que va dentro como para la calle.
 * Por instancia, `aTren` = (opacidad, distancia a la plaza, metros andados).
 */
import { Color, DoubleSide, ShaderMaterial } from 'three'
import { LUZ_CIUDAD } from '../hitos/material.js'
import { GLSL_SOMBRA, UNIFORMS_DE_LUZ, uniformsDeLuz } from '../shader/sombra.js'
import { ALERO_M, LARGO_M, MEDIA_BATALLA_M, MEDIO_ALERO_M, RADIO_RUEDA_M } from './modelo/datos.js'
import { PASO_POS } from './modelo/malla.js'

const n = (v) => v.toFixed(5)
const COMUN = /* glsl */ `
  // 1 dentro del contorno del techo, que es recto con las puntas redondas
  float dentroDelTecho(vec2 q, float suave) {
    float k = length(vec2(max(abs(q.x) - ${n(LARGO_M / 2 - MEDIO_ALERO_M)}, 0.0), q.y)) / ${n(MEDIO_ALERO_M)};
    return 1.0 - smoothstep(1.0 - suave, 1.0 + suave, k);
  }`

const ENTRADA = /* glsl */ `
  uniform float uOla, uAnchoOla;
  attribute vec3 aTren;
  varying vec3 vMundo, vLocal; varying float vOpacidad;
  flat varying vec3 vSol;`
const COLOCAR = /* glsl */ `
    float sube = smoothstep(0.0, 1.0, (uOla - aTren.y) / uAnchoOla);
    if (sube < 0.01 || aTren.x < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    vOpacidad = aTren.x;
    vSol = transpose(mat3(instanceMatrix)) * uSol;`

const VERTICE = /* glsl */ `
  ${ENTRADA}
  uniform vec3 uSol;
  attribute vec4 aPos, aNor, aCol;
  varying vec3 vNormal, vColor; varying float vCielo, vBrillo;
  void main() {
    ${COLOCAR}
    vec3 p = aPos.xyz * ${n(PASO_POS)}, N = aNor.xyz / 127.0;
    float eje = floor(aPos.w / 256.0);
    if (eje > 0.5) { // las ruedas
      float x = eje < 1.5 ? ${n(MEDIA_BATALLA_M)} : ${n(-MEDIA_BATALLA_M)}, a = -aTren.z / ${n(RADIO_RUEDA_M)};
      mat2 g = mat2(cos(a), sin(a), -sin(a), cos(a));
      p.xy = g * (p.xy - vec2(x, ${n(RADIO_RUEDA_M)})) + vec2(x, ${n(RADIO_RUEDA_M)});
      N.xy = g * N.xy;
    }
    vLocal = p; vCielo = (aPos.w - 256.0 * eje) / 255.0; vBrillo = aNor.w / 127.0; vColor = mix(vec3(0.022), vec3(1.0), pow(aCol.rgb, vec3(2.2))); // un piso para lo negro, que si no se empasta
    vNormal = mat3(instanceMatrix) * N;
    vec4 mundo = instanceMatrix * vec4(p.x, p.y * sube, p.z, 1.0);
    vMundo = mundo.xyz;
    gl_Position = projectionMatrix * viewMatrix * mundo;
  }`

const FRAGMENTO = /* glsl */ `
  uniform float uColor; uniform vec3 uLuzSol, uCielo, uTierra, uPapel;
  varying vec3 vNormal, vMundo, vLocal, vColor; varying float vOpacidad, vCielo, vBrillo;
  flat varying vec3 vSol;
  ${GLSL_SOMBRA}
  ${COMUN}
  void main() {
    float umbral = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    if (vOpacidad < 0.999 && umbral >= vOpacidad) discard;
    vec3 N = normalize(vNormal), V = normalize(cameraPosition - vMundo);
    if (dot(N, V) < -0.2) N = -N;
    float sol = solEn(vMundo, N);
    if (vLocal.y < ${n(ALERO_M - 0.02)} && vSol.y > 0.05) sol *= 1.0 - dentroDelTecho((vLocal + vSol * (${n(ALERO_M + 0.05)} - vLocal.y) / vSol.y).xz, 0.03);
    float nl = max(dot(N, uSol), 0.0), nv = max(dot(N, V), 0.0);
    vec3 ambiente = mix(uTierra, uCielo, N.y * 0.5 + 0.5) * mix(0.5, 1.3, sqrt(vCielo)), directa = uLuzSol * nl;
    vec3 enColor = vColor * (ambiente + directa * sol);
    // el barniz, el latón y el vidrio: un reflejo del cielo y otro del sol
    vec3 F = vec3(0.04) + (1.0 - 0.04) * pow(1.0 - nv, 5.0) * vBrillo, R = reflect(-V, N);
    enColor += F * vBrillo * mix(uTierra * 0.5, uCielo, smoothstep(-0.25, 0.55, R.y)) * mix(0.1, 1.0, vCielo);
    float filo = mix(8.0, 90.0, vBrillo);
    enColor += F * vBrillo * uLuzSol * pow(max(dot(N, normalize(V + uSol)), 0.0), filo) * (filo + 8.0) / 25.13 * nl * sol;
    enColor *= luzDeColor(sol) * 0.3183;
    float oscuro = 1.0 - smoothstep(0.03, 0.42, dot(vColor, vec3(0.3, 0.5, 0.2)));
    float diag = fract((gl_FragCoord.x + gl_FragCoord.y) / 4.0), otra = fract((gl_FragCoord.x - gl_FragCoord.y) / 4.0);
    float raya = max(step(1.0 - 0.6 * oscuro, diag), 0.35 * (1.0 - smoothstep(-0.1, 0.25, dot(N, uSol))) * step(0.72, otra));
    float arrojada = rayadoSombra((1.0 - sol) * step(0.0, dot(N, uSol)), vMundo, 0.0);
    vec3 enTinta = mix(uPapel * (ambiente + directa) * 0.3183, TINTA_SOMBRA, clamp(max(raya * 0.85, 0.6 * arrojada), 0.0, 1.0));
    gl_FragColor = vec4(mix(enTinta, enColor, uColor), 1.0);
    #include <colorspace_fragment>
  }`

const VERTICE_CALLE = /* glsl */ `
  ${ENTRADA}
  uniform vec3 uSol;
  void main() {
    ${COLOCAR}
    vLocal = position;
    vec4 mundo = instanceMatrix * vec4(position, 1.0);
    vMundo = mundo.xyz;
    gl_Position = projectionMatrix * viewMatrix * mundo;
  }`

const FRAGMENTO_CALLE = /* glsl */ `
  uniform float uColor;
  varying vec3 vMundo, vLocal; varying float vOpacidad;
  flat varying vec3 vSol;
  ${GLSL_SOMBRA}
  ${COMUN}
  void main() {
    float alSol = solEn(vMundo, vec3(0.0, 1.0, 0.0)), tapa = 0.0;
    if (vSol.y > 0.05) {
      vec2 paso = vSol.xz / vSol.y;
      tapa = dentroDelTecho(vLocal.xz + paso * ${n(ALERO_M)}, 0.05);
      for (int i = 0; i < 6; i++) { // el cuerpo, por capas
        vec2 q = abs(vLocal.xz + paso * (0.6 + 0.26 * float(i)));
        tapa = max(tapa, (1.0 - smoothstep(3.42, 3.52, q.x)) * (1.0 - smoothstep(0.93, 1.0, q.y)) * (i < 4 ? 1.0 : 0.75));
      }
    }
    vec2 d = max(abs(vLocal.xz) - vec2(2.9, 0.45), 0.0); // lo que el propio coche le quita de cielo a la calle
    float bajo = 0.55 * exp(-dot(d, d) * 2.2);
    float tinta = rayadoSombra(tapa * alSol, vMundo, 1.0);
    float a = mix(tinta, 1.0 - (1.0 - 0.56 * tapa * alSol) * (1.0 - bajo), uColor) * vOpacidad;
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(TINTA_SOMBRA, vec3(0.020, 0.024, 0.036), uColor), a);
    #include <colorspace_fragment>
  }`

const luz = ([color, intensidad]) => new Color(color).multiplyScalar(intensidad)

function uniforms(U) {
  const deLuz = uniformsDeLuz()
  return {
    ...Object.fromEntries(UNIFORMS_DE_LUZ.map((k) => [k, U[k] ?? deLuz[k]])),
    uColor: U.uColor ?? { value: 0 }, uOla: U.uOla ?? { value: 1e6 }, uAnchoOla: U.uAnchoOla ?? { value: 1 },
    uLuzSol: U.uLuzSol ?? { value: luz(LUZ_CIUDAD.sol) }, uCielo: { value: luz(LUZ_CIUDAD.cielo) }, uTierra: { value: luz(LUZ_CIUDAD.tierra) },
    uPapel: { value: new Color(0xf1e6cd) },
  }
}

export const crearMaterialDetalle = (U = {}) => new ShaderMaterial({ uniforms: uniforms(U), vertexShader: VERTICE, fragmentShader: FRAGMENTO, side: DoubleSide })

export const crearMaterialCalle = (U = {}) => new ShaderMaterial({
  uniforms: uniforms(U), vertexShader: VERTICE_CALLE, fragmentShader: FRAGMENTO_CALLE,
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
})
