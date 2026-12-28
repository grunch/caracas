/**
 * El material de las guacamayas: cada vértice sigue a uno o dos huesos, que vienen ya en el mundo en una textura (una fila
 * por ave, src/guacamayas/postura.js), así que una sola llamada dibuja todas las aves de una malla.
 *
 * En color, la luz y las sombras de la ciudad, con lo que tiene una pluma: el envés pintado aparte, el sol que la atraviesa a
 * contraluz, un lustre suave; el pico y el ojo brillan. En tinta, papel y pluma, como lo demás. La opacidad es un punteado,
 * sin transparencia ni orden de dibujo.
 */
import { Color, DoubleSide, ShaderMaterial } from 'three'
import { LUZ_CIUDAD } from '../hitos/material.js'
import { GLSL_SOMBRA, UNIFORMS_DE_LUZ, uniformsDeLuz } from '../shader/sombra.js'
import { ENVES, HUESOS, PASO_POS } from './esqueleto-datos.js'

const LADO_COLOR = 768 // px de colores.webp: 2 × 2 especies
const NITIDEZ_MINIMA = 8 // px de esa textura que promedia, como mucho, un píxel: más, y un ave se tiñe del color de la de al lado

const VERTICE = /* glsl */ `
  uniform highp sampler2D tHuesos;
  attribute vec4 aPos; // xyz y cuánto cede a la carga del aire, en unidades de PASO_POS
  attribute vec4 aNor; // la normal × 127 y de qué es: 0 plumón, 1 pluma suelta, 2 pico, 3 ojo, 4 piel
  attribute vec2 aUv;
  attribute vec4 aHue; // dos huesos y el peso del segundo (0…255)
  attribute vec4 aAve; // fila de sus huesos, especie, opacidad, azar
  varying vec3 vNormal, vMundo; varying vec2 vUv;
  flat varying vec3 vAve; flat varying float vDeQue;
  float azar(float n) { return fract(sin(n * 12.9898) * 43758.5453); } // el mismo de src/arboles.js
  vec4 hueso(float h, int e) { return texelFetch(tHuesos, ivec2(int(h) * 3 + e, int(aAve.x)), 0); }
  void main() {
    vec4 ajuste = texelFetch(tHuesos, ivec2(${HUESOS.length * 3}, int(aAve.x)), 0); // carga, semilla y alto de la copa
    vec3 n = aNor.xyz / 127.0;
    vec4 p = vec4((aPos.xyz + n * aPos.w * ajuste.x) * ${PASO_POS.toFixed(9)}, 1.0);
    vec4 fx = hueso(aHue.x, 0), fy = hueso(aHue.x, 1), fz = hueso(aHue.x, 2);
    if (aHue.z > 0.0) {
      float peso = aHue.z / 255.0;
      fx = mix(fx, hueso(aHue.y, 0), peso); fy = mix(fy, hueso(aHue.y, 1), peso); fz = mix(fz, hueso(aHue.y, 2), peso);
    }
    vMundo = vec3(dot(fx, p), dot(fy, p), dot(fz, p));
    vMundo.y += ajuste.z * azar(ajuste.y * 3.1); // el alto que el árbol donde se posó sortea en su propio vértice
    vNormal = vec3(dot(fx.xyz, n), dot(fy.xyz, n), dot(fz.xyz, n));
    vUv = aUv; vAve = aAve.yzw; vDeQue = aNor.w;
    gl_Position = projectionMatrix * viewMatrix * vec4(vMundo, 1.0);
  }`

const FRAGMENTO = /* glsl */ `
  uniform sampler2D tPlumaje, tDetalle;
  uniform float uColor; uniform vec3 uLuzSol, uCielo, uTierra, uPapel;
  varying vec3 vNormal, vMundo; varying vec2 vUv;
  flat varying vec3 vAve; flat varying float vDeQue;
  ${GLSL_SOMBRA}
  void main() {
    float umbral = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    if (vAve.y < 0.999 && umbral >= vAve.y) discard;
    bool pluma = vDeQue > 0.5 && vDeQue < 1.5, pico = vDeQue > 1.5 && vDeQue < 2.5, ojo = vDeQue > 2.5 && vDeQue < 3.5;
    vec3 N = normalize(vNormal), V = normalize(cameraPosition - vMundo);
    vec2 uv = vUv, dx = dFdx(vUv), dy = dFdy(vUv);
    if (!gl_FrontFacing) { N = -N; if (pluma) uv.y += ${ENVES.toFixed(6)}; }
    // el color de su especie, y encima las barbas y los bordes de cada pluma
    vec2 cuadro = vec2(mod(vAve.x, 2.0), floor(vAve.x * 0.5));
    float ancha = max(length(dx), length(dy)) * ${(LADO_COLOR / 2).toFixed(1)}, acota = 0.5 * min(1.0, ${NITIDEZ_MINIMA.toFixed(1)} / max(ancha, 1e-4));
    vec3 tono = textureGrad(tPlumaje, (uv + cuadro) * 0.5, dx * acota, dy * acota).rgb;
    float detalle = textureGrad(tDetalle, uv, dx, dy).r * 1.35;
    tono *= detalle * (0.94 + 0.12 * vAve.z);
    float sol = solEn(vMundo, N), nl = dot(N, uSol);
    // el plumón no corta la luz de golpe, y una pluma abierta deja pasar la que le da por detrás
    vec3 ambiente = mix(uTierra, uCielo, N.y * 0.5 + 0.5), directa = uLuzSol * max(nl, 0.0) * sol;
    vec3 enColor = tono * (ambiente + directa);
    if (pluma && nl < 0.0) enColor += tono * mix(vec3(1.0), tono, 0.35) * uLuzSol * -nl * 0.42 * solEn(vMundo, -N);
    float roce = pow(1.0 - max(dot(N, V), 0.0), 4.0), brillo = max(dot(N, normalize(V + uSol)), 0.0);
    enColor += ojo ? uLuzSol * pow(brillo, 180.0) * 3.0 * sol + uCielo * (0.05 + 0.5 * roce)
      : pico ? uLuzSol * pow(brillo, 42.0) * 0.32 * sol + uCielo * 0.22 * roce
      : (uLuzSol * pow(brillo, 9.0) * 0.05 * sol + uCielo * 0.10 * roce) * (0.35 + tono);
    enColor *= luzDeColor(max(sol, pluma ? 0.6 : 0.0)) * 0.3183;
    // tinta: lo oscuro del plumaje rayado, más tupido cuanto más oscuro, y la cara en sombra con una raya fina
    float px = max(uVista.z, 1.0), oscuro = 1.0 - smoothstep(0.03, 0.40, dot(tono, vec3(0.3, 0.5, 0.2)));
    float diag = fract((gl_FragCoord.x + gl_FragCoord.y) / (4.0 * px)), otra = fract((gl_FragCoord.x - gl_FragCoord.y) / (4.0 * px));
    float raya = max(step(1.0 - 0.75 * oscuro, diag), 0.55 * (1.0 - smoothstep(-0.1, 0.25, nl * sol)) * step(0.72, otra));
    raya = max(raya, smoothstep(0.86, 0.6, detalle) * 0.7);
    vec3 enTinta = mix(uPapel * (ambiente + directa) * 0.3183, TINTA_SOMBRA, raya * 0.85);
    gl_FragColor = vec4(mix(enTinta, enColor, uColor), 1.0);
    #include <colorspace_fragment>
  }`

const luz = ([color, intensidad]) => new Color(color).multiplyScalar(intensidad)

/** `U`: los uniforms de la ciudad (tinta o color, el sol y su mapa de sombras); `huesos`, `color`, `detalle`: las texturas. */
export function crearMaterialGuacamayas({ U = {}, huesos, color, detalle }) {
  const deLuz = uniformsDeLuz()
  return new ShaderMaterial({
    uniforms: {
      ...Object.fromEntries(UNIFORMS_DE_LUZ.map((n) => [n, U[n] ?? deLuz[n]])),
      uColor: U.uColor ?? { value: 1 }, tHuesos: { value: huesos }, tPlumaje: { value: color }, tDetalle: { value: detalle },
      uLuzSol: U.uLuzSol ?? { value: luz(LUZ_CIUDAD.sol) }, uCielo: { value: luz(LUZ_CIUDAD.cielo) }, uTierra: { value: luz(LUZ_CIUDAD.tierra) }, uPapel: { value: new Color(0xf1e6cd) },
    },
    vertexShader: VERTICE, fragmentShader: FRAGMENTO, side: DoubleSide,
  })
}
