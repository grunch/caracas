/**
 * Los árboles del plano de 1936 y el monte del valle antes de la ciudad (datos/arboles.bin, ver
 * specs/02): un árbol por instancia (copa en cuatro masas + tronco). Los del monte (silvestres) mueren
 * cuando su lugar se urbaniza y solo se ven en color.
 * - Son 37 mil, y enteros (90 triángulos cada uno) pesaban más que todas las casas. Van repartidos en grupos
 *   por baldosa de LADO_BALDOSA_ARBOLES_M y por vida (nace, muere, silvestre), y cada grupo tiene dos mallas
 *   instanciadas que comparten sus instancias: la de cerca, con el árbol entero, y la de lejos, con la copa en
 *   20 triángulos y sin tronco (cuando el árbol mide pocos píxeles: distanciaDeDetalle). `actualizar` prende, de
 *   cada grupo, la que toca: ninguna si en la época que se mira no vive, o si es monte y se mira en tinta.
 *   three.js saltea además los grupos que quedan fuera de la vista. En el mapa de sombras las dos tiran con la
 *   copa simple, la de cerca con una lámina como tronco (userData.geometriaDeSombra), y, en modo liviano, solo cerca
 *   de la cámara (userData.sombraCorta).
 * - Follaje con sombra fría, medios verdes y puntas al sol. En tinta, papel
 *   con la sombra rayada y el contorno a pluma (specs/04).
 * - Comparte con la ciudad los uniforms de tinta/color, la ola, las épocas y el relieve (ciudad.U): se
 *   apoyan en el suelo, suben con la misma ola y aparecen cuando nace su lugar.
 */
import { pedirBytes } from './datos-compactos.js'
import {
  InstancedMesh, ShaderMaterial, IcosahedronGeometry, CylinderGeometry, BufferAttribute, BufferGeometry,
  InstancedBufferAttribute, Matrix4, Group, Sphere, Vector2, Vector3, Vector4,
} from 'three'
import { seVeEntre, esferaSobreRelieve, alturasBajo } from './baldosas.js'
import { suprimirArbolesDeHitos } from './hitos/suprimir-arboles.js'
import { SIN_LINEA_DE_TIEMPO } from './epocas.js'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLSL_RELIEVE, UNIFORMS_RELIEVE } from './relieve.js'
import { GLSL_EPOCAS } from './shader/epocas.js'
import { GLSL_SOMBRA, UNIFORMS_DE_LUZ, uniformsDeLuz } from './shader/sombra.js'
import { SIN_ALCANCE_M } from './luz.js'
import { DETALLE } from './calidad.js'

// (2 km. Con 1 km el detalle se elige más fino y el centro de 1946 baja otros 0,4 M de triángulos, pero las
// llamadas del valle pasan de 778 a 1.111: medido en #614, 1.1; queda para cuando se junten llamadas, 1.5)
export const LADO_BALDOSA_ARBOLES_M = 2048
export const DIST_DETALLE_M = 1200 // más lejos que esto, siempre la copa simple (el fragment ya lo aplana desde ahí)
const ALTO_DE_ARBOL = 3 // en radios: hasta dónde llega la copa más alta, con sus bultos
const MARGEN_RELIEVE_M = 15
// el árbol entero (90 triángulos) solo se distingue de la copa simple (20) cuando mide bastantes píxeles: uno
// de este alto, a esta altura en pantalla. Antes el corte era fijo (DIST_DETALLE_M), y a 1.200 m un árbol de
// 10 m mide 10 px en una ventana de 800: los árboles eran el 61–77 % de los triángulos del cuadro (#614, 1.1)
const ALTO_DE_REFERENCIA_M = 10
// (cuántos píxeles: por nivel de calidad, `pixelesDeArbol` en la tabla DETALLE de src/calidad.js)

/**
 * Hasta qué distancia (m) un árbol se dibuja entero: mientras uno de ALTO_DE_REFERENCIA_M mida al menos
 * `pixeles` (los del nivel de calidad; sin decirlo, los del completo) en una vista de `altoPx` píxeles de alto y `fov` grados, y nunca más allá de
 * DIST_DETALLE_M. Sin el tamaño de la vista, DIST_DETALLE_M.
 */
export function distanciaDeDetalle({ fov, altoPx, pixeles = DETALLE.completo.pixelesDeArbol } = {}) {
  if (!(altoPx > 0) || !(fov > 0)) return DIST_DETALLE_M
  const pixelesPorMetroAUnMetro = altoPx / (2 * Math.tan((fov * Math.PI) / 360))
  return Math.min(DIST_DETALLE_M, (ALTO_DE_REFERENCIA_M * pixelesPorMetroAUnMetro) / pixeles)
}

/** La distancia de un punto `[x, y, z]` a una caja `{ x0, x1, y0, y1, z0, z1 }`: 0 si está adentro. */
export function distanciaACaja([x, y, z], { x0, x1, y0, y1, z0, z1 }) {
  const fuera = (v, a, b) => Math.max(a - v, 0, v - b)
  return Math.hypot(fuera(x, x0, x1), fuera(y, y0, y1), fuera(z, z0, z1))
}

const BYTES_POR_ARBOL = 8 // 4 × Uint16 LE: x, y (px del mosaico), radio (dm), vida (nace + 8·muere + 64·silvestre)
const DM_POR_M = 10

/**
 * arboles.bin → { n, x, y (px), radio (m), nace, muere (épocas; muere = 0: no muere), silvestre (0/1) }.
 * Los silvestres son el monte del valle antes de la ciudad: mueren cuando su lugar se urbaniza.
 */
export function decodificarArboles(buffer) {
  if (buffer.byteLength % BYTES_POR_ARBOL !== 0) throw new Error(`arboles: ${buffer.byteLength} bytes no es múltiplo de 8 bytes`)
  const n = buffer.byteLength / BYTES_POR_ARBOL
  const v = new DataView(buffer)
  const datos = {
    n, x: new Uint16Array(n), y: new Uint16Array(n), radio: new Float32Array(n),
    nace: new Uint16Array(n), muere: new Uint16Array(n), silvestre: new Uint8Array(n),
  }
  for (let i = 0; i < n; i++) {
    const o = i * BYTES_POR_ARBOL
    datos.x[i] = v.getUint16(o, true)
    datos.y[i] = v.getUint16(o + 2, true)
    datos.radio[i] = v.getUint16(o + 4, true) / DM_POR_M
    const vida = v.getUint16(o + 6, true)
    datos.nace[i] = vida & 7
    datos.muere[i] = (vida >> 3) & 7
    datos.silvestre[i] = (vida >> 6) & 1
  }
  return datos
}

/** Del plano al mundo: posiciones (x, z), radios, nace, muere, silvestre y una semilla estable (0–65535) por árbol. */
export function instanciasArboles({ n, x, y, radio, nace, muere, silvestre }, coords) {
  const posiciones = new Float32Array(n * 2)
  const semillas = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const p = coords.aMundo(x[i], y[i])
    posiciones[i * 2] = p.x
    posiciones[i * 2 + 1] = p.z
    semillas[i] = (((x[i] * 73856093) ^ (y[i] * 19349663)) >>> 0) % 65536
  }
  return {
    posiciones, radios: Float32Array.from(radio), nace: Float32Array.from(nace), semillas,
    muere: muere ? Float32Array.from(muere) : new Float32Array(n),
    silvestre: silvestre ? Float32Array.from(silvestre) : new Float32Array(n),
  }
}

// Un vértice justo arriba para la percha de las guacamayas. Normales radiales
// para redondear la luz sin subdividir las veinte caras de cada masa.
function follaje(r, alto, y, lado = 0, giro = 0) {
  const g = new IcosahedronGeometry(1).rotateZ(Math.atan(2 / (1 + Math.sqrt(5))))
  g.setAttribute('normal', g.attributes.position.clone())
  g.deleteAttribute('uv')
  g.setAttribute('aParte', new BufferAttribute(new Float32Array(g.attributes.position.count), 1))
  return mergeVertices(g).scale(r, alto, r).translate(lado, y, 0).rotateY(giro)
}

/** Una cima y tres brazos escalonados en el presupuesto de la copa original (80 caras). */
function geometriaArbol() {
  // (el grueso de los troncos de las fotos de hacia 1904 y 1930: docs/vegetacion.md)
  const tronco = new CylinderGeometry(.045, .085, 1.65, 5, 1, true).translate(0, .525, 0)
  tronco.deleteAttribute('uv')
  tronco.setAttribute('aParte', new BufferAttribute(new Float32Array(tronco.attributes.position.count).fill(1), 1))
  return mergeGeometries([
    follaje(.72, .65, 1.95),
    follaje(.56, .49, 1.44, .44),
    follaje(.59, .60, 1.67, .41, 2.05),
    follaje(.52, .54, 1.54, .48, 4.28),
    tronco,
  ])
}

/** La copa sola, sin subdividir (20 triángulos): el árbol de lejos. */
function geometriaArbolLejos() {
  return follaje(1, .85, 1.75)
}

/** Lo que tira sombra de un árbol cercano: la copa de lejos y el tronco en una lámina que el vértice pone de frente al sol. */
function geometriaDeSombra() {
  const tronco = new BufferGeometry()
  tronco.setAttribute('position', new BufferAttribute(new Float32Array([-.08, -.3, 0, .08, -.3, 0, -.05, 1.3, 0, .05, 1.3, 0]), 3))
  tronco.setAttribute('normal', new BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), 3))
  tronco.setAttribute('aParte', new BufferAttribute(new Float32Array(4).fill(1), 1))
  tronco.setIndex([0, 1, 2, 1, 3, 2])
  return mergeGeometries([geometriaArbolLejos(), tronco])
}

/**
 * Los árboles agrupados por baldosa y por vida: [{ id, nace, muere, silvestre, indices }], en un orden
 * estable. Los de un grupo se prenden y se apagan juntos.
 */
export function gruposDeArboles({ posiciones, nace, muere, silvestre }, lado = LADO_BALDOSA_ARBOLES_M) {
  const porClave = new Map()
  for (let k = 0; k < nace.length; k++) {
    const i = Math.floor(posiciones[k * 2] / lado), j = Math.floor(posiciones[k * 2 + 1] / lado)
    const id = `${i},${j}|${nace[k]}-${muere[k]}${silvestre[k] ? 's' : ''}`
    const grupo = porClave.get(id)
    if (grupo) grupo.indices.push(k)
    else porClave.set(id, { id, nace: nace[k], muere: muere[k], silvestre: Boolean(silvestre[k]), indices: [k] })
  }
  return [...porClave.values()]
}

/**
 * Qué malla de un grupo se dibuja: 'cerca', 'lejos' o null. `epocas`: de qué época a cuál va la ola; `color`:
 * cuánto color hay (0 = tinta); `distancia`: metros de la cámara al árbol más cercano que puede tener el grupo
 * (a su caja); `distDetalle`: hasta dónde se dibujan enteros (distanciaDeDetalle; sin él, DIST_DETALLE_M).
 */
export function detalleDeGrupo({ nace, muere, silvestre }, { epocas, color, distancia, distDetalle = DIST_DETALLE_M }) {
  if (!seVeEntre(nace, muere, epocas[0], epocas[1])) return null
  if (silvestre && !(color > 0)) return null // el monte solo se ve en color
  return distancia < distDetalle ? 'cerca' : 'lejos'
}

/** Con cuánta cercanía (0…1, cercaDe) empiezan a recogerse las masas: para entonces ya brotaron las hojas (src/graficos/follaje.js). */
export const SE_RECOGE_DESDE = 0.45

const VERTICE = /* glsl */ `
  uniform float uOla, uAnchoOla, uColor;
  ${GLSL_EPOCAS}
  ${GLSL_RELIEVE}
  attribute vec4 aArbol; // nace, muere (0 = no muere), semilla, silvestre
  attribute float aParte; // 0 follaje, 1 madera, 2 hojas, 3 matas del pie, 4 hojas recortadas (src/graficos/follaje.js)
  // el árbol que se tiene al lado lo dibuja src/graficos/follaje.js y este le deja el lugar: 1 a su lado, 0 desde el
  // alcance (x: hasta dónde está entero, y: desde dónde no hay; 0 = nadie lo reemplaza)
  uniform vec3 uOjoCerca; uniform vec2 uAlcanceCerca;
  varying float vCerca;
  #ifdef RAMAJE
  attribute vec3 aRama; // el eje de cada pieza (src/graficos/bosque-cerca.js)
  #endif
  float cercaDe(vec3 pie) {
    if (uAlcanceCerca.y <= 0.) return 0.;
    return smoothstep(.35, 1., uColor) * (1. - smoothstep(uAlcanceCerca.x, uAlcanceCerca.y, distance(pie, uOjoCerca)));
  }
  #ifdef SOMBRA_CORTA
  uniform vec4 uSombraCorta; // el ojo de la vista (xyz) y hasta cuántos metros tira sombra un árbol (w): src/acabado.js
  uniform vec3 uSol;
  varying vec3 vDesdeElSol; // el punto visto desde el sol, con el medio de la copa en el origen: xy en metros, z = radio
  #endif
  varying vec3 vNormal, vMundo; flat varying float vParte, vSemilla, vSilvestre; varying float vAltura;
  float azar(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
  void main() {
    vec3 centro = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vec3 pie = vec3(centro.x, sueloEn(centro.xz), centro.z);
    float cerca = 0.;
    #ifdef SOMBRA_CORTA
    // en el mapa de sombras, el árbol que queda más lejos que el alcance no tira (una baldosa mide 2 km: el
    // grupo puede estar a tiro y este árbol no); en 3D, desde su pie en el suelo, como el descarte por grupo
    if (distance(pie, uSombraCorta.xyz) > uSombraCorta.w) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    #else
    cerca = cercaDe(pie);
    #endif
    vCerca = smoothstep(${SE_RECOGE_DESDE}, 1., cerca);
    float radio = length(instanceMatrix[0].xyz);
    float dist = length(centro.xz);
    float s = aArbol.z;
    // sube con la ola, como las casas; y en la línea de tiempo, crece cuando nace su lugar
    float sube = smoothstep(0.0, 1.0, (uOla - dist - azar(s) * 60.0) / uAnchoOla);
    // los del monte mueren cuando su lugar se urbaniza, y solo se ven en color
    float nacio = vivoEn(aArbol.xy, epocaAqui(dist)) * mix(1.0, uColor, aArbol.w);
    vec3 p = position;
    vec3 n = normal;
    #ifdef SOMBRA_CORTA
    if (aParte > .5) p.x = 0.; // el tronco sigue su eje y abajo se abre de frente al sol
    #endif
    vAltura = p.y;
    // las masas y los penachos se recogen hasta un punto, detrás de las hojas; las ramas y las matas, hasta su eje
    #ifdef RAMAJE
    p = mix(p, aParte == 1. || aParte == 3. ? aRama : vec3(0., 1.7, 0.), vCerca);
    #else
    // el tronco queda dentro del de cerca
    p = aParte < .5 ? mix(p, vec3(0., 1.7, 0.), vCerca) : p - n * .036 * vCerca;
    #endif
    // Una deformación continua para todas las piezas, también las ramas.
    // En (0,2.6,0) se conserva exactamente altoDeCopa de guacamayas/perchas.js.
    if (aParte > 2.5 && aParte < 3.5) {
      if (azar(s * 1.8) > .12 + .7 * aArbol.w) p = vec3(0.); // pocas en la ciudad, donde las fotos muestran tierra
    } else {
      p.xz += .07 * vec2(sin(1.7 * s), cos(2.9 * s)) * sin(3.1416 * clamp(p.y / 2.6, 0., 1.)); // ningún tronco es recto
      float cima = .16 * sin(s) * sin(1.7*s) + .1 * sin(7. + 2.3*s);
      float brazo = sin(s + 3.*p.x + 2.*p.z);
      p.y += cima * smoothstep(1.55, 2.6, p.y) + .15 * brazo * length(p.xz);
      p.y *= .9 + .25 * azar(s * 3.1);
      p.xz *= vec2(.95 + .05*sin(s), .94 + .06*cos(2.*s));
    }
    float giro = azar(s * 1.3) * 6.2832;
    mat2 r = mat2(cos(giro), -sin(giro), sin(giro), cos(giro));
    p.xz = r * p.xz;
    n.xz = r * n.xz;
    vec3 mundo = centro + p * radio * sube * nacio;
    mundo.y += pie.y;
    vMundo = (modelMatrix * vec4(mundo, 1.0)).xyz;
    vNormal = normalize(mat3(modelMatrix) * n);
    vParte = aParte;
    vSemilla = s;
    vSilvestre = aArbol.w;
    #ifdef SOMBRA_CORTA
    vec3 ladoDelSol = normalize(vec3(uSol.z, 0., 1e-5 - uSol.x));
    if (aParte > .5) vMundo.xz += ladoDelSol.xz * position.x * radio * sube * nacio;
    vec3 enCopa = mundo - pie - vec3(0., 1.75 * radio * sube * nacio, 0.);
    vDesdeElSol = vec3(dot(enCopa, ladoDelSol), dot(enCopa, cross(uSol, ladoDelSol)), radio * sube * nacio);
    #endif
    gl_Position = projectionMatrix * viewMatrix * vec4(vMundo, 1.0);
  }`

/**
 * La sombra de la copa: ramilletes con huecos por donde pasa el sol y el borde deshecho, en vez del polígono de su
 * geometría. El dibujo está fijo en la copa vista desde el sol, así que la atraviesa entera y no se mueve con la cámara.
 * Con un texel del mapa (uSombra.z, en metros) demasiado grueso para los huecos, la sombra va llena.
 */
const FRAGMENTO_DE_SOMBRA = /* glsl */ `
  uniform vec4 uSombra;
  flat varying float vParte, vSemilla;
  varying vec3 vDesdeElSol;
  void main() {
    float fino = 1. - smoothstep(.16, .34, uSombra.z);
    if (vParte < .5 && fino > 0.) {
      vec2 q = vDesdeElSol.xy * 5.4 + vSemilla * vec2(.37, .71);
      float hojas = sin(q.x + 1.6 * sin(q.y * .83)) * sin(q.y * 1.13 + 1.8 * sin(q.x * .71)) + .3 * sin(2.3 * q.x - 1.9 * q.y);
      float borde = smoothstep(.5, 1., length(vDesdeElSol.xy) / max(.01, vDesdeElSol.z));
      if (hojas > mix(1.4, mix(.52, -.35, borde), fino)) discard;
    }
    gl_FragColor = vec4(1.0);
  }`

const FRAGMENTO = /* glsl */ `
  uniform float uColor;
  varying vec3 vNormal, vMundo; flat varying float vParte, vSemilla, vSilvestre; varying float vAltura, vCerca;
  ${GLSL_SOMBRA}
  float azar3(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vMundo);
    float sol = solEn(vMundo, normalize(N + 1.5 * uSol));
    // Pinceladas de luz fijas sobre las hojas, filtradas por su tamaño en pantalla.
    vec3 q = vMundo * vec3(17., 29., 21.);
    float detalle = 1. - smoothstep(.02, .13, distance(cameraPosition, vMundo) * uVista.y);
    vec3 brote = sin(q + 2.*sin(q.yzx*.61));
    float manchas = detalle * dot(brote, vec3(.37,.26,.33));
    float luz = (.5 + .5*dot(N, uSol) + (vParte == 1. ? 0. : .22) * manchas) * mix(.62, 1., sol);
    float tono = vParte == 1. ? 0. : step(.5, luz) + step(.78, luz);
    float vuelta = 1. - abs(dot(N, V));
    float borde = step(.62 + .16 * azar3(floor(vMundo * 1.3)), vuelta);

    // Luz rasante en las puntas y rebote del cielo dentro de la copa.
    float alto = smoothstep(.9, 2.5, vAltura);
    float claro = luz * .74 + .26 * alto;
    if (vParte > 1.5) claro += .085;
    float seco = fract(vSemilla * .377) * (.62 + .38*vSilvestre);
    vec3 sombra = vec3(.016,.048,.028);
    vec3 medio = mix(vec3(.046,.16,.058), vec3(.14,.20,.042), seco);
    vec3 punta = mix(vec3(.25,.40,.085), vec3(.48,.45,.105), seco);
    vec3 verde = mix(sombra, medio, smoothstep(.14,.61,claro));
    verde = mix(verde, punta, smoothstep(.54,.96,claro));
    verde *= .85 + .3 * fract(vSemilla * .618);
    if (vParte < .5) verde *= 1. - .5 * vCerca;
    // el sol que atraviesa la copa al mirar hacia él, más por la orilla (las hojas de src/graficos/follaje.js tienen el suyo)
    verde += pow(max(0., dot(-V, uSol)), 1.5) * (.1 + .6 * vuelta) * vec3(.2, .27, .03);
    vec3 madera = mix(vec3(.05,.037,.029), vec3(.25,.19,.14), luz);
    // en las fotos de hacia 1900 y 1903 hay troncos oscuros y otros casi blancos
    madera = mix(madera, mix(vec3(.1,.095,.085), vec3(.46,.43,.375), luz), .7 * smoothstep(.55, 1., fract(vSemilla * .271)));
    vec3 enColor = vParte == 1. ? madera : verde;
    // De lejos el contraste entre caras se pierde antes de que empiece a parpadear.
    float lejos = smoothstep(1200., 4500., distance(cameraPosition, vMundo));
    enColor = mix(enColor, medio, .8 * lejos);

    // tinta: papel, la sombra rayada en diagonal (más tupida en la sombra), contorno a pluma
    vec3 papel = vec3(0.80, 0.69, 0.50), tinta = vec3(0.024, 0.015, 0.011);
    float diag = fract((gl_FragCoord.x + gl_FragCoord.y) / 4.0);
    float raya = tono < 0.5 ? step(0.45, diag) : tono < 1.5 ? step(0.75, diag) : 0.0;
    float pluma = max(max(raya, borde), min(1., vParte));
    vec3 enTinta = mix(papel, tinta, pluma * 0.9);

    gl_FragColor = vec4(mix(enTinta, enColor, uColor), 1.0);
    // Una pieza que se recoge (vCerca) llega a ser más fina que una muestra, y lo que se interpola tan afuera de su
    // triángulo puede no ser un número: ese píxel saldría negro.
    if ((floatBitsToUint(gl_FragColor.g) & 0x7f800000u) == 0x7f800000u) gl_FragColor.rgb = medio;
    #include <colorspace_fragment>
  }`

/** Una geometría con los atributos de `base` (compartidos, no copiados) y las instancias de un grupo. */
function geometriaDeGrupo(base, arbol) {
  const g = new BufferGeometry()
  for (const [nombre, atributo] of Object.entries(base.attributes)) g.setAttribute(nombre, atributo)
  if (base.index) g.setIndex(base.index)
  return g.setAttribute('aArbol', arbol)
}

/**
 * Los árboles: un grupo ('arboles') con dos mallas instanciadas por cada grupo de árboles (userData.grupos).
 * `U` son los uniforms de la ciudad (crearMaterialCiudad), compartidos. El grupo lleva además `material` y
 * `customDepthMaterial` (los de todas sus mallas), `count` (cuántos árboles) y `actualizar(...)`.
 */
export function crearArboles({ datos, coords, U }) {
  const instancias = instanciasArboles(datos, coords)
  const { posiciones, radios, nace, muere, semillas, silvestre } = instancias
  const [entero, simple, sombra] = [geometriaArbol(), geometriaArbolLejos(), geometriaDeSombra()]

  const comunes = ['uColor', 'uOla', 'uAnchoOla', 'uEpocaDe', 'uEpocaA', 'uOlaEpoca',
    ...UNIFORMS_RELIEVE]
  // el sol y el mapa de sombras son los de la ciudad; sin ellos (un U a medias), los de respaldo: el sol de
  // siempre y el mapa apagado (el sampler de sombra necesita su entrada aunque no se lea)
  const luz = Object.fromEntries(UNIFORMS_DE_LUZ.filter((k) => U[k]).map((k) => [k, U[k]]))
  const cerca = { uOjoCerca: { value: new Vector3() }, uAlcanceCerca: { value: new Vector2() } }
  const uniforms = { ...cerca, ...uniformsDeLuz(), ...Object.fromEntries(comunes.map((k) => [k, U[k]])), ...luz }
  const material = new ShaderMaterial({ uniforms, vertexShader: VERTICE, fragmentShader: FRAGMENTO })
  // vistos desde el sol (src/acabado.js): el mismo vértice, sin color
  // (con su alcance: uSombraCorta lo pone el acabado en cada cuadro; sin límite, uno que no se alcanza)
  const materialDeSombra = new ShaderMaterial({
    uniforms: { ...uniforms, uSombraCorta: { value: new Vector4(0, 0, 0, SIN_ALCANCE_M) } },
    defines: { SOMBRA_CORTA: '' },
    vertexShader: VERTICE, fragmentShader: FRAGMENTO_DE_SOMBRA,
  })

  const grupo = new Group()
  grupo.name = 'arboles'
  const m = new Matrix4()
  const grupos = gruposDeArboles(instancias).map(({ indices, ...vida }) => {
    const arbol = new InstancedBufferAttribute(new Float32Array(indices.length * 4), 4)
    let [x0, x1, z0, z1, alto] = [Infinity, -Infinity, Infinity, -Infinity, 0]
    const crear = (base, nombre) => {
      const malla = new InstancedMesh(geometriaDeGrupo(base, arbol), material, indices.length)
      malla.customDepthMaterial = materialDeSombra
      malla.castShadow = true
      malla.name = `arboles ${vida.id} · ${nombre}`
      return malla
    }
    const cerca = crear(entero, 'cerca')
    const lejos = crear(simple, 'lejos')
    // desde el sol basta la copa simple con su tronco (src/acabado.js): 22 triángulos de sombra por árbol en vez de
    // 90, y en modo liviano solo cerca de la cámara (sombraCorta, ALCANCE_SOMBRA_ARBOLES_LIVIANO_M en src/luz.js)
    cerca.userData.geometriaDeSombra = geometriaDeGrupo(sombra, arbol)
    cerca.userData.sombraCorta = lejos.userData.sombraCorta = true
    indices.forEach((k, n) => {
      const [x, z, r] = [posiciones[k * 2], posiciones[k * 2 + 1], radios[k]]
      arbol.array.set([nace[k], muere[k], semillas[k], silvestre[k]], n * 4)
      cerca.setMatrixAt(n, m.makeScale(r, r, r).setPosition(x, 0, z))
      x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); z0 = Math.min(z0, z - r); z1 = Math.max(z1, z + r)
      alto = Math.max(alto, r * ALTO_DE_ARBOL)
    })
    // las dos mallas comparten las instancias: una sola copia de las matrices
    lejos.instanceMatrix = cerca.instanceMatrix
    cerca.instanceMatrix.needsUpdate = true
    // la esfera del grupo sobre la hoja lisa; `actualizar` la apoya en el relieve, donde el shader lo dibuja
    const esfera = { centro: [(x0 + x1) / 2, alto / 2, (z0 + z1) / 2], radio: Math.hypot(x1 - x0, alto, z1 - z0) / 2 }
    lejos.visible = false
    grupo.add(cerca, lejos)
    // la caja de sus árboles en la hoja lisa (`actualizar` le pone las alturas del relieve): de ella sale la
    // distancia con que se elige el detalle. Con la esfera, mirar una baldosa desde 1 km de alto era estar
    // «dentro» del grupo, y todos sus árboles iban enteros
    const caja = { x0, x1, z0, z1, y0: 0, y1: alto }
    return { ...vida, cuantos: indices.length, cerca, lejos, esfera, apoyada: null, caja, alto }
  })

  let relieveVisto
  const ojo = new Vector3()
  /**
   * Prende de cada grupo la malla que toca para lo que se mira (detalleDeGrupo). `camara`: la de la vista;
   * `epocas`: [de, a]; `color`: uColor; `alturaEn(x, z)`: la altura a la que el shader sube el suelo (null: la
   * hoja lisa); `altoPx`: el alto de la vista en píxeles, con el que el detalle se elige por lo que mide un árbol
   * en pantalla (distanciaDeDetalle; sin él, el corte fijo). Devuelve cuántos árboles quedan de cerca y de lejos.
   */
  grupo.actualizar = ({ camara, epocas = [SIN_LINEA_DE_TIEMPO, SIN_LINEA_DE_TIEMPO], color = 0, alturaEn = null, altoPx = null, pixeles = undefined }) => {
    ojo.setFromMatrixPosition(camara.matrixWorld)
    const punto = [ojo.x, ojo.y, ojo.z]
    const distDetalle = distanciaDeDetalle({ fov: camara.fov, altoPx, pixeles })
    const cuenta = { cerca: 0, lejos: 0 }
    for (const g of grupos) {
      if (!g.apoyada || alturaEn !== relieveVisto) {
        const { yMin, yMax } = alturaEn ? alturasBajo(g.esfera, alturaEn) : { yMin: 0, yMax: 0 }
        const e = esferaSobreRelieve(g.esfera, yMin, yMax, alturaEn ? MARGEN_RELIEVE_M : 0)
        g.apoyada = new Sphere(new Vector3(...e.centro), e.radio)
        g.cerca.boundingSphere = g.lejos.boundingSphere = g.apoyada
        g.caja = { ...g.caja, y0: yMin, y1: yMax + g.alto }
      }
      const detalle = detalleDeGrupo(g, { epocas, color, distancia: distanciaACaja(punto, g.caja), distDetalle })
      g.cerca.visible = detalle === 'cerca'
      g.lejos.visible = detalle === 'lejos'
      if (detalle) cuenta[detalle] += g.cuantos
    }
    relieveVisto = alturaEn
    return cuenta
  }
  Object.assign(grupo, { material, customDepthMaterial: materialDeSombra, castShadow: true, count: datos.n })
  grupo.userData.grupos = grupos
  return grupo
}

/** Descarga arboles.bin y arma la malla (null si el dato no está: los árboles son opcionales). */
export async function cargarArboles(url, { señal, ...opciones }) {
  // (`señal`: una AbortSignal para cortar la descarga de quien abandona el pedido, #663)
  const bytes = await pedirBytes(url, (u) => fetch(u, { signal: señal })) // el compacto si el release lo trae (src/datos-compactos.js)
  return crearArboles({ ...opciones, datos: suprimirArbolesDeHitos(decodificarArboles(bytes), opciones.reservas ?? []) })
}
