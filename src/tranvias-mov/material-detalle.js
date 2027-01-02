/**
 * El material de los tranvías de cerca y su sombra en la calle. La luz, la tinta y las sombras que recibe son las de la ciudad.
 * El coche no entra en el mapa de sombras, que se dibuja una vez y se guarda: como se mueve, la sombra de su techo se
 * calcula aquí, siguiendo el rayo del sol hasta el alero, tanto para la gente que va dentro como para la calle.
 * Por instancia, `aTren` = (opacidad, distancia a la plaza, metros andados, marcha: 0 parado, 1 andando).
 * `forma`: las medidas de cada modelo (formas.js). Con `tiro`, los vértices siguen a los huesos del caballo.
 */
import { Color, DoubleSide, ShaderMaterial } from 'three'
import { LUZ_CIUDAD } from '../hitos/material.js'
import { GLSL_SOMBRA, UNIFORMS_DE_LUZ, uniformsDeLuz } from '../shader/sombra.js'
import { ELECTRICO } from './formas.js'
import { PASO_POS } from './modelo/malla.js'

const n = (v) => v.toFixed(5)
const comun = ({ largo, medioAlero, punta, techoX }) => /* glsl */ `
  // 1 dentro del contorno del techo, que es recto con las puntas redondeadas
  float dentroDelTecho(vec2 q, float suave) {
    vec2 d = max(abs(q - vec2(${n(techoX)}, 0.0)) - vec2(${n(largo / 2 - punta)}, ${n(medioAlero - punta)}), 0.0);
    return 1.0 - smoothstep(1.0 - suave, 1.0 + suave, length(d) / ${n(punta)});
  }`

const ENTRADA = /* glsl */ `
  uniform float uOla, uAnchoOla;
  attribute vec4 aTren;
  varying vec3 vMundo, vLocal; varying float vOpacidad;
  flat varying vec3 vSol;`
const COLOCAR = /* glsl */ `
    float sube = smoothstep(0.0, 1.0, (uOla - aTren.y) / uAnchoOla);
    if (sube < 0.01 || aTren.x < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    vOpacidad = aTren.x;
    vSol = transpose(mat3(instanceMatrix)) * uSol;`

/** Las ruedas giran con lo andado. */
const ruedas = ({ mediaBatalla, radioRueda }) => /* glsl */ `
    if (eje > 0.5) {
      float x = eje < 1.5 ? ${n(mediaBatalla)} : ${n(-mediaBatalla)}, a = -aTren.z / ${n(radioRueda)};
      mat2 g = mat2(cos(a), sin(a), -sin(a), cos(a));
      p.xy = g * (p.xy - vec2(x, ${n(radioRueda)})) + vec2(x, ${n(radioRueda)});
      N.xy = g * N.xy;
    }`

/** Los caballos: cada vértice, con uno o dos huesos que giran en el plano del costado. Parados, todos vuelven al reposo. */
const HUESOS_DECL = ({ tiro }) => (tiro ? /* glsl */ `
  uniform highp sampler2D tHuesos;
  attribute vec4 aHue;
  vec3 hueso(float h) {
    float f = fract(aTren.z / ${n(tiro.zancada)} + aHue.w / 256.0) * ${n(tiro.cuadros)};
    int i = int(f) % ${tiro.cuadros};
    return aTren.w * mix(texelFetch(tHuesos, ivec2(int(h), i), 0).xyz, texelFetch(tHuesos, ivec2(int(h), (i + 1) % ${tiro.cuadros}), 0).xyz, fract(f));
  }
  void mover(vec3 h, vec2 p, vec2 v, float peso, inout vec2 pf, inout vec2 vf) {
    mat2 g = mat2(cos(h.x), sin(h.x), -sin(h.x), cos(h.x));
    pf += peso * (g * p + h.yz); vf += peso * (g * v);
  }` : '')
const huesos = ({ tiro }) => /* glsl */ `
    {
      float peso = aHue.z / 255.0;
      vec2 q = p.xy - vec2(${n(tiro.x)}, 0.0), pf = vec2(0.0), vf = vec2(0.0);
      mover(hueso(aHue.x), q, N.xy, 1.0 - peso, pf, vf);
      if (peso > 0.0) mover(hueso(aHue.y), q, N.xy, peso, pf, vf);
      p.xy = pf + vec2(${n(tiro.x)}, 0.0); N.xy = vf;
    }`

const vertice = (forma) => /* glsl */ `
  ${ENTRADA}
  uniform vec3 uSol;
  attribute vec4 aPos, aNor, aCol;
  varying vec3 vNormal, vColor; varying float vCielo, vBrillo;
  ${HUESOS_DECL(forma)}
  void main() {
    ${COLOCAR}
    vec3 p = aPos.xyz * ${n(PASO_POS)}, N = aNor.xyz / 127.0;
    float eje = floor(aPos.w / 256.0);
    ${forma.tiro ? huesos(forma) : ruedas(forma)}
    vLocal = p; vCielo = (aPos.w - 256.0 * eje) / 255.0; vBrillo = aNor.w / 127.0; vColor = mix(vec3(0.022), vec3(1.0), pow(aCol.rgb, vec3(2.2))); // un piso para lo negro, que si no se empasta
    vNormal = mat3(instanceMatrix) * N;
    vec4 mundo = instanceMatrix * vec4(p.x, p.y * sube, p.z, 1.0);
    vMundo = mundo.xyz;
    gl_Position = projectionMatrix * viewMatrix * mundo;
  }`

const fragmento = (forma) => /* glsl */ `
  uniform float uColor; uniform vec3 uLuzSol, uCielo, uTierra, uPapel;
  varying vec3 vNormal, vMundo, vLocal, vColor; varying float vOpacidad, vCielo, vBrillo;
  flat varying vec3 vSol;
  ${GLSL_SOMBRA}
  ${comun(forma)}
  void main() {
    float umbral = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    if (vOpacidad < 0.999 && umbral >= vOpacidad) discard;
    vec3 N = normalize(vNormal), V = normalize(cameraPosition - vMundo);
    if (dot(N, V) < -0.2) N = -N;
    float sol = solEn(vMundo, N);
    if (vLocal.y < ${n(forma.alero - 0.02)} && vSol.y > 0.05) sol *= 1.0 - dentroDelTecho((vLocal + vSol * (${n(forma.alero + 0.05)} - vLocal.y) / vSol.y).xz, 0.03);
    float nl = max(dot(N, uSol), 0.0), nv = max(dot(N, V), 0.0);
    vec3 ambiente = mix(uTierra, uCielo, N.y * 0.5 + 0.5) * mix(0.5, 1.3, sqrt(vCielo)), directa = uLuzSol * nl;
    vec3 enColor = vColor * (ambiente + directa * sol);
    // el barniz, el latón y el vidrio: un reflejo del cielo y otro del sol
    vec3 F = vec3(0.04) + (1.0 - 0.04) * pow(1.0 - nv, 5.0) * vBrillo, R = reflect(-V, N);
    enColor += F * vBrillo * mix(uTierra * 0.5, uCielo, smoothstep(-0.25, 0.55, R.y)) * mix(0.1, 1.0, vCielo);
    float filo = mix(8.0, 90.0, vBrillo);
    enColor += F * vBrillo * uLuzSol * pow(max(dot(N, normalize(V + uSol)), 0.0), filo) * (filo + 8.0) / 25.13 * nl * sol;
    enColor *= luzDeColor(sol * smoothstep(0.0, 0.35, nl)) * 0.3183; // de refilón el tono cambia de a poco: en un lomo redondo, un salto se ve como una mancha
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

/**
 * La sombra del techo y del cuerpo del coche: la caja del cuerpo, arrastrada por el suelo entre dos alturas (maciza abajo,
 * abierta arriba). Tres cajas apenas distintas dan el borde suave.
 */
const SOMBRA_COCHE = ({ cuerpo: [medioLargo, medioAncho, maciza], alero, techoX }) => /* glsl */ `
  float barrido(vec2 q, vec2 paso, float desde, float hasta) {
    vec2 v = paso + vec2(1e-4);
    float n = 0.0;
    for (int i = -1; i < 2; i++) {
      vec2 medio = vec2(${n(medioLargo)}, ${n(medioAncho)}) + 0.035 * float(i), a = (-medio - q) / v, b = (medio - q) / v, entra = min(a, b), sale = max(a, b);
      n += step(max(max(entra.x, entra.y), desde), min(min(sale.x, sale.y), hasta));
    }
    return n / 3.0;
  }
  float sombraCoche(vec2 p, vec2 paso) {
    vec2 q = p - vec2(${n(techoX)}, 0.0);
    return max(dentroDelTecho(p + paso * ${n(alero)}, 0.05), max(barrido(q, paso, 0.5, ${n(maciza)}), 0.75 * barrido(q, paso, ${n(maciza)}, 1.95)));
  }`

/** Lo que el coche le quita de cielo a la calle por estar encima. */
const bajoElCoche = ({ bajo }) => /* glsl */ `
    }
    vec2 d = max(abs(vLocal.xz) - vec2(${n(bajo[0])}, ${n(bajo[1])}), 0.0);
    float bajo = 0.55 * exp(-dot(d, d) * 2.2);`

/**
 * La de los caballos: cada uno son unos cuantos husos (barril, cuello, cabeza, cola y patas) proyectados sobre la calle. La
 * del coche, que dibuja su propio plano, se descuenta para que juntas den la más oscura de las dos.
 */
const HUSOS = [[-0.56, 1.12, 0.42, 1.06, 0.27], [0.45, 1.2, 0.95, 1.56, 0.115], [1.0, 1.58, 1.27, 1.25, 0.075], [-0.88, 1.2, -0.93, 0.62, 0.045]]
const PATAS = [[0.35, 0.4, 0.25, 0.13], [0.35, 0.4, 0.75, -0.13], [-0.55, -0.64, 0, 0.13], [-0.55, -0.64, 0.5, -0.13]] // arriba, casco, cuándo pisa, lado
const sombraDelTiro = ({ tiro }) => /* glsl */ `
      float delCoche = tapa;
      tapa = 0.0;
      for (int c = 0; c < 2; c++) {
        float lado = c == 0 ? ${n(-tiro.z)} : ${n(tiro.z)}, fase = vPaso.x + (c == 0 ? ${n(tiro.fases[0])} : ${n(tiro.fases[1])});
        ${HUSOS.map(([x0, y0, x1, y1, r]) => `tapa = max(tapa, huso(vec3(${n(x0 + tiro.x)}, ${n(y0)}, lado), vec3(${n(x1 + tiro.x)}, ${n(y1)}, lado), ${n(r)}, paso));`).join('\n        ')}
        ${PATAS.map(([x0, x1, pisa, z]) => `tapa = max(tapa, huso(vec3(${n(x0 + tiro.x)}, 0.85, lado - ${n(z)}), vec3(${n(x1 + tiro.x)} + vPaso.y * 0.38 * cos(6.2832 * (fase - ${n(pisa)})), 0.03, lado - ${n(z)}), 0.05, paso));`).join('\n        ')}
      }
      tapa = max(tapa - delCoche, 0.0) / (1.0 - 0.56 * delCoche);
    }
    float bajo = 0.0;
    for (int c = 0; c < 2; c++) {
      vec2 d = max(abs(vLocal.xz - vec2(${n(tiro.x - 0.1)}, c == 0 ? ${n(-tiro.z)} : ${n(tiro.z)})) - vec2(0.55, 0.05), 0.0);
      bajo = max(bajo, 0.3 * exp(-dot(d, d) * 7.0));
    }`

const verticeCalle = (forma) => /* glsl */ `
  ${ENTRADA}
  uniform vec3 uSol;
  flat varying vec2 vPaso;
  void main() {
    ${COLOCAR}
    vPaso = vec2(fract(aTren.z / ${n(forma.tiro?.zancada ?? 1)}), aTren.w);
    vLocal = position;
    vec4 mundo = instanceMatrix * vec4(position, 1.0);
    vMundo = mundo.xyz;
    gl_Position = projectionMatrix * viewMatrix * mundo;
  }`

const fragmentoCalle = (forma) => /* glsl */ `
  uniform float uColor;
  varying vec3 vMundo, vLocal; varying float vOpacidad;
  flat varying vec3 vSol;
  flat varying vec2 vPaso;
  ${GLSL_SOMBRA}
  ${comun(forma)}
  ${SOMBRA_COCHE(forma)}
  // un tramo grueso del cuerpo, llevado al suelo por el rayo del sol
  float huso(vec3 a, vec3 b, float r, vec2 paso) {
    vec2 p = vLocal.xz - (a.xz - paso * a.y), e = b.xz - a.xz - paso * (b.y - a.y);
    return 1.0 - smoothstep(r * 0.86, r * 1.14 + 0.01, length(p - e * clamp(dot(p, e) / dot(e, e), 0.0, 1.0)));
  }
  void main() {
    float alSol = solEn(vMundo, vec3(0.0, 1.0, 0.0)), tapa = 0.0;
    if (vSol.y > 0.05) {
      vec2 paso = vSol.xz / vSol.y;
      tapa = sombraCoche(vLocal.xz, paso);
      ${forma.tiro ? sombraDelTiro(forma) : bajoElCoche(forma)}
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

/** `huesos`: la textura del paso, solo para el tiro. */
export const crearMaterialDetalle = (U = {}, forma = ELECTRICO, huesos = null) => new ShaderMaterial({
  uniforms: { ...uniforms(U), ...(huesos && { tHuesos: { value: huesos } }) },
  vertexShader: vertice(forma), fragmentShader: fragmento(forma), side: DoubleSide,
})

export const crearMaterialCalle = (U = {}, forma = ELECTRICO) => new ShaderMaterial({
  uniforms: uniforms(U), vertexShader: verticeCalle(forma), fragmentShader: fragmentoCalle(forma),
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
})
