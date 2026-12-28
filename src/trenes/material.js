/**
 * El material de los trenes (#554, T82.TREN.4): el de los hitos en pequeño (src/hitos/material.js), instanciado.
 * Comparte con la ciudad la tinta y el color y la ola (U), y la luz es la misma. En tinta, papel con lo oscuro rayado
 * a pluma; en color, el tono del vértice bajo el sol. El fundido (el borde del plano, la maniobra) es un punteado
 * que se va comiendo el tren, como una plancha que se borra: sin transparencia ni orden de dibujo.
 * Por instancia, `aTren` = (opacidad, distancia a la plaza): con opacidad 0 (el túnel) el vehículo no se dibuja.
 */
import { ShaderMaterial, DoubleSide, Color, Vector3 } from 'three'
import { LUZ_CIUDAD } from '../hitos/material.js'
import { vectorSol } from '../luz.js'

const VERTICE = /* glsl */ `
  uniform float uOla, uAnchoOla;
  attribute vec3 aColor;
  attribute vec2 aTren;
  varying vec3 vNormal, vMundo, vColor; varying float vOpacidad;
  void main() {
    float sube = smoothstep(0.0, 1.0, (uOla - aTren.y) / uAnchoOla);
    // escondido (el túnel) o la ciudad todavía acostada: fuera de la vista, sin costar un fragmento
    if (sube < 0.01 || aTren.x < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    vec3 p = vec3(position.x, position.y * sube, position.z);
    vec4 mundo = modelMatrix * instanceMatrix * vec4(p, 1.0);
    vMundo = mundo.xyz;
    vNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
    vColor = aColor;
    vOpacidad = aTren.x;
    gl_Position = projectionMatrix * viewMatrix * mundo;
  }`

const FRAGMENTO = /* glsl */ `
  uniform float uColor; uniform vec3 uSol, uLuzSol, uCielo, uTierra, uPapel;
  varying vec3 vNormal, vMundo, vColor; varying float vOpacidad;
  void main() {
    // el fundido: un punteado estable en pantalla (ruido de gradiente entrelazado)
    float umbral = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    if (vOpacidad < 0.999 && umbral >= vOpacidad) discard;
    vec3 N = normalize(vNormal);
    if (dot(N, normalize(cameraPosition - vMundo)) < 0.0) N = -N;
    vec3 ambiente = mix(uTierra, uCielo, N.y * 0.5 + 0.5), directa = uLuzSol * max(dot(N, uSol), 0.0);
    vec3 enColor = vColor * (ambiente + directa) * 0.3183;
    // tinta: lo oscuro rayado en diagonal, más tupido cuanto más oscuro, y la cara en sombra con una raya fina
    float oscuro = 1.0 - smoothstep(0.03, 0.42, dot(vColor, vec3(0.3, 0.5, 0.2)));
    float diag = fract((gl_FragCoord.x + gl_FragCoord.y) / 4.0);
    float otra = fract((gl_FragCoord.x - gl_FragCoord.y) / 4.0);
    float sombra = 1.0 - smoothstep(-0.1, 0.25, dot(N, uSol));
    float raya = max(step(1.0 - 0.75 * oscuro, diag), 0.55 * sombra * step(0.72, otra));
    vec3 enTinta = mix(uPapel * (ambiente + directa) * 0.3183, vec3(0.024, 0.015, 0.011), raya * 0.85);
    gl_FragColor = vec4(mix(enTinta, enColor, uColor), 1.0);
    #include <colorspace_fragment>
  }`

const luz = ([color, intensidad]) => new Color(color).multiplyScalar(intensidad)
const respaldo = (U, k, v) => U?.[k] ?? { value: v }

/** `U`: los uniforms de la ciudad (uColor, uOla, uAnchoOla), compartidos; sin ellos, la ciudad en pie y en tinta. */
export function crearMaterialTrenes(U = {}) {
  return new ShaderMaterial({
    uniforms: {
      uColor: respaldo(U, 'uColor', 0),
      uOla: respaldo(U, 'uOla', 1e6),
      uAnchoOla: respaldo(U, 'uAnchoOla', 1),
      uSol: respaldo(U, 'uSol', new Vector3(...vectorSol())),
      uLuzSol: U.uLuzSol ?? { value: luz(LUZ_CIUDAD.sol) },
      uCielo: { value: luz(LUZ_CIUDAD.cielo) },
      uTierra: { value: luz(LUZ_CIUDAD.tierra) },
      uPapel: { value: new Color(0xf1e6cd) },
    },
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    side: DoubleSide,
  })
}
