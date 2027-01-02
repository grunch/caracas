/**
 * El árbol que se tiene al lado: tronco con raíces, ramas que se afinan hasta perderse en la copa y gajos de hojas
 * recortadas que cuelgan, con huecos por donde se ve el cielo. Ocupa el mismo lugar que la copa de src/arboles.js y
 * comparte su giro, su deformación, su suelo y sus épocas; las masas de aquella se recogen cuando estas hojas ya brotaron
 * (uOjoCerca, uAlcanceCerca), así que no hay salto al acercarse.
 * El grueso del tronco y de las ramas, la caída de los gajos y los huecos están medidos en fotos de Caracas de hacia 1904
 * y 1930 (docs/vegetacion.md). La forma es interpretativa y no nombra una especie.
 * Llega aparte, con src/graficos/bosque-cerca.js.
 */
import { BufferGeometry, CustomBlending, DoubleSide, Float32BufferAttribute, InstancedBufferAttribute, InstancedMesh, OneFactor, ShaderMaterial, Vector2, Vector3, ZeroFactor } from 'three'
import { GLSL_SOMBRA } from '../shader/sombra.js'
import { BORDE_HOJAS, PIE_DEL_GAJO, sorteo, texturaDeHojas, VARIEDADES } from './hojas.js'

export const PARTE = Object.freeze({ MADERA: 1, MATAS: 3, HOJAS: 4 })
/** Cuánto crece una pieza con la cercanía (cercaDe, 0…1) y cuánto puede demorarse un gajo. */
export const BROTE = Object.freeze({ ritmo: 2.4, azar: 0.6 })
/** Las cuatro masas de la copa de src/arboles.js: radio, medio alto, altura, distancia al eje y rumbo. */
export const MASAS = [[0.72, 0.65, 1.95, 0, 0], [0.56, 0.49, 1.44, 0.44, 0], [0.59, 0.6, 1.67, 0.41, 2.05], [0.52, 0.54, 1.54, 0.48, 4.28]]
  .map(([r, alto, y, lado, giro]) => ({ r, alto, centro: new Vector3(lado * Math.cos(giro), y, -lado * Math.sin(giro)) }))
const MECHONES = [17, 9, 11, 8] // por masa, además de los de las puntas de sus ramas
/**
 * Las dos copas salen de los mismos nudos y del mismo sorteo. La media lleva la mitad de los gajos, más grandes, y sin las
 * ramitas ni las matas. gajos: cuántos de los de cada nudo; medio: medio lado de un gajo, en radios del árbol; lo demás,
 * los lados de la madera (0: sin ella). El tronco y las maestras son iguales en las dos: si no, saltan al cambiar de copa.
 */
export const DETALLE_DE_COPA = Object.freeze({
  cerca: Object.freeze({ gajos: 4, medio: 0.176, tronco: 10, maestra: 5, rama: 3, matas: true }),
  media: Object.freeze({ gajos: 2, medio: 0.23, tronco: 10, maestra: 5, rama: 0, matas: false }),
})
const POR_MECHON = 4 // rumbos que se sortean en cada nudo, los mismos en las dos copas: entre mechón y mechón queda el hueco
const TOPE_Y = 2.72
const NUDO_MAS_LEJOS = 0.74 // del eje: más afuera, los gajos se achican para caber en el radio y cuelgan solos
const ENTRE_NUDOS = 0.27 // lo más lejos que nace un mechón de otro, en radios: así la copa es una sola pieza
const PODA = 0.3 // qué parte de sus mechones le falta al árbol más ralo
const SIN_PODAR = 2.3 // desde qué altura no se pierde ninguno: ahí se paran las guacamayas
const SE_TOCAN = Object.freeze({ cerca: 0.26, media: 0.3 }) // entre los centros de dos gajos vecinos, en radios: más lejos, el de afuera cuelga suelto
// el tronco, de abajo hacia arriba: altura, radio, cuánto salen las raíces y corrimiento del eje
// (arriba se pierde dentro de la rama del medio, que nace de dentro de él: así no se ve dónde termina)
const TRONCO = [[-0.34, 0.12, 0.09, 0, 0], [0, 0.077, 0.032, 0, 0], [0.1, 0.073, 0.011, 0.004, 0], [0.45, 0.066, 0.003, 0.014, -0.008], [0.84, 0.054, 0, 0.02, -0.014], [1.06, 0, 0, 0.02, -0.014]]
const RAICES = [1, -0.55, 0.35, -0.9, 0.95, 0.1, -1, 0.7, -0.35, -0.8] // cuánto sobresale o se hunde el pie a cada lado
const SALIDAS = [0.82, 0.6, 0.7, 0.66] // a qué altura deja el tronco la rama de cada masa
// desde cuánta cobertura se pinta el borde de una hoja: con muestras, todo lo que tape alguna; sin ellas, desde la mitad
const CORTE = Object.freeze({ conMuestras: 0.02, sinMuestras: 0.5 })
const SURCOS = { tronco: 9, maestra: 4, rama: 1 } // de la corteza, a cada media vuelta

const en = (p, { centro, r, alto }) => Math.hypot((p.x - centro.x) / r, (p.y - centro.y) / alto, (p.z - centro.z) / r)
const elMasCercano = (p, puntos) => puntos.reduce((a, b) => (b.distanceTo(p) < a.distanceTo(p) ? b : a))

/**
 * En qué orden pierde sus mechones un árbol ralo, para que lo que le queda sea siempre una sola copa, de cerca y a media
 * distancia. Pone en cada uno `poda`: le falta al árbol que pierde más que esa parte. Se calcula aquí y no en el shader,
 * donde el sorteo sale distinto en cada tarjeta de video y dejaba gajos flotando.
 */
function ordenarPoda(mechones, azar) {
  const seTocan = (a, b, copa) => a.centros[copa].some((p) => b.centros[copa].some((q) => p.distanceTo(q) < SE_TOCAN[copa]))
  const redes = Object.keys(SE_TOCAN).map((copa) => mechones.map((a) => mechones.flatMap((b, j) => (a !== b && seTocan(a, b, copa) ? [j] : []))))
  const partesSin = (vecinos, i, faltan) => {
    const visto = Uint8Array.from(faltan)
    let partes = 0
    visto[i] = 1
    for (let j = 0; j < visto.length; j++) {
      if (visto[j]) continue
      partes++
      visto[j] = 1
      for (const pila = [j]; pila.length;) for (const k of vecinos[pila.pop()]) if (!visto[k]) { visto[k] = 1; pila.push(k) }
    }
    return partes
  }
  const faltan = new Uint8Array(mechones.length)
  for (let k = 1; k <= PODA * mechones.length; k++) {
    const partes = mechones.map(({ nudo }, i) => (faltan[i] || nudo.y > SIN_PODAR ? Infinity : redes.reduce((n, red) => n + partesSin(red, i, faltan), azar())))
    const sale = partes.indexOf(Math.min(...partes))
    mechones[sale].poda = k / mechones.length
    faltan[sale] = 1
  }
}

/** La geometría de un árbol, en radios: la comparten todos los que están cerca. */
export function copaDeHojas(detalle = DETALLE_DE_COPA.cerca) {
  const azar = sorteo(1843)
  const pos = [], nor = [], parte = [], rama = [], enMedia = [], uvs = [], indices = []
  const V = (x, y, z) => new Vector3(x, y, z)
  const suelto = (k) => V(azar() - 0.5, azar() - 0.5, azar() - 0.5).multiplyScalar(k)
  // `media`: cuánto mide esa pieza, en veces lo que aquí, en la copa a media distancia (0: allá no está)
  const vertice = (p, n, tipo, eje, u, v, media) => {
    const largo = n.length() || 1
    pos.push(p.x, p.y, p.z); nor.push(n.x / largo, n.y / largo, n.z / largo)
    parte.push(tipo); rama.push(eje.x, eje.y, eje.z); uvs.push(u, v); enMedia.push(media)
  }

  /** Madera que pasa por `puntos` con esos `radios` y termina en punta en el último; `raiz`: cuánto salen las raíces en cada anillo. */
  function madera(puntos, radios, lados, surcos, { raiz = [], media = 1 } = {}) {
    if (!lados) return
    const inicio = parte.length, eje = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0)
    const grueso = (k, i) => (radios[k] ?? 0) + (raiz[k] ?? 0) * RAICES[i % RAICES.length], ultimo = puntos.length - 1
    puntos.slice(0, -1).forEach((p, k) => {
      const [antes, despues] = [Math.max(k - 1, 0), k + 1]
      eje.copy(puntos[despues]).sub(puntos[antes])
      const tramo = eje.length()
      eje.divideScalar(tramo)
      a.set(1, 0, 0).addScaledVector(eje, -eje.x).normalize(); b.crossVectors(eje, a)
      for (let i = 0; i < lados; i++) {
        const t = (i * 2 * Math.PI) / lados
        const n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t))
        const q = p.clone().addScaledVector(n, grueso(k, i))
        vertice(q, n.addScaledVector(eje, (grueso(antes, i) - grueso(despues, i)) / tramo), PARTE.MADERA, p, i / lados, surcos, media)
      }
    })
    vertice(puntos[ultimo], eje, PARTE.MADERA, puntos[ultimo], 0.5, surcos, media)
    for (let k = 0; k < ultimo; k++) for (let i = 0; i < lados; i++) {
      const q = inicio + k * lados, j = (i + 1) % lados
      if (k + 1 === ultimo) indices.push(q + i, q + lados, q + j)
      else indices.push(q + i, q + lados + i, q + j, q + j, q + lados + i, q + lados + j)
    }
  }

  /** Una lámina de hojas de semiejes `u` y `v`, que brota de su pie. Devuelve sus triángulos. */
  function lamina(centro, u, v, tipo, normalEn, media) {
    const inicio = parte.length, pie = centro.clone().addScaledVector(v, PIE_DEL_GAJO)
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const p = centro.clone().addScaledVector(u, i * BORDE_HOJAS).addScaledVector(v, j * BORDE_HOJAS)
      vertice(p, normalEn(p), tipo, pie, (1 + i * BORDE_HOJAS) / 2, (1 + j * BORDE_HOJAS) / 2, media)
    }
    return [0, 1, 2, 0, 2, 3].map((k) => inicio + k)
  }

  const entre = (p, q) => [0, 0.25, 0.5, 0.75].map((t) => p.clone().lerp(q, t))
  const adentro = (nudo) => {
    const cabe = Math.min(1, NUDO_MAS_LEJOS / Math.hypot(nudo.x, nudo.z))
    return nudo.set(nudo.x * cabe, nudo.y, nudo.z * cabe)
  }
  madera(TRONCO.map(([y, , , x, z]) => V(x, y, z)), TRONCO.map(([, r]) => r), detalle.tronco, SURCOS.tronco, { raiz: TRONCO.map(([, , sale]) => sale) })
  // las ramas salen de dentro del tronco a distintas alturas y se pierden dentro de su masa
  const ramas = MASAS.map(({ centro, r, alto }, m) => {
    const sale = V(0.02, SALIDAS[m], -0.014), codo = sale.clone().addScaledVector(V(centro.x, 0, centro.z).normalize(), 0.13).add(V(0, 0.27, 0))
    const nudo = centro.clone().add(V(0, -0.25 * alto, 0))
    const medio = codo.clone().lerp(nudo, 0.5).add(V(0.045 * Math.sin(3 * m), 0.03, 0.045 * Math.cos(3 * m)))
    const fin = centro.clone().add(V(0.06 * Math.cos(m), 0.55 * alto, 0.06 * Math.sin(m)))
    madera([sale, codo, medio, nudo, fin], m ? [0.035, 0.031, 0.025, 0.017] : [0.046, 0.04, 0.031, 0.019], detalle.maestra, SURCOS.maestra)
    const puntas = [fin], apoyos = [...entre(medio, nudo), ...entre(nudo, fin)]
    for (const [k, donde] of [0.25, 0.65, 1].entries()) {
      const t = m + k * 2.094 + 0.5 * (azar() - 0.5), brote = medio.clone().lerp(nudo, donde)
      const punta = adentro(centro.clone().add(V(0.74 * r * Math.cos(t), (0.1 + 0.5 * azar()) * alto, 0.74 * r * Math.sin(t))))
      const quiebre = brote.clone().lerp(punta, 0.45).add(V(0, 0.08, 0))
      madera([brote, quiebre, punta], [0.016, 0.011], detalle.rama, SURCOS.rama, { media: 0 })
      puntas.push(punta)
      apoyos.push(...entre(brote, quiebre), ...entre(quiebre, punta))
    }
    return { puntas, apoyos } // apoyos: de dónde puede salir otra ramita
  })

  // matas del pie: gajos bajos alrededor del tronco (el shader decide qué árboles las llevan)
  for (let k = 0; k < 7; k++) {
    const t = ((k + 0.6 * azar()) * 2 * Math.PI) / 7, x = Math.cos(t), z = Math.sin(t), medio = 0.065 * (0.75 + 0.5 * azar()), cae = 0.7 * (0.6 + 0.6 * azar())
    const v = V(x * Math.sin(cae), Math.cos(cae), z * Math.sin(cae)).multiplyScalar(medio), lejos = 0.08 + 0.07 * azar()
    const centro = V(lejos * x, -0.015, lejos * z).addScaledVector(v, -PIE_DEL_GAJO)
    if (detalle.matas) indices.push(...lamina(centro, V(-z, 0, x).multiplyScalar(medio), v, PARTE.MATAS, () => V(0.5 * x, 0.9, 0.5 * z), 0))
  }

  const medioDeCopa = V(0, 1.75, 0), copa = [], mechones = []
  const haciaFuera = (p, { centro, r, alto }) => p.clone().sub(centro).divide(V(r, alto, r)).normalize()
  /** Cuánto puede medir el gajo que nace en `nudo` (ejes `u` y `v`) sin que una punta salga del radio del árbol ni pase de su cima. */
  function cabe(nudo, u, v, medio) {
    const alcanza = ([i, j]) => {
      const punta = nudo.clone().addScaledVector(u, i * medio).addScaledVector(v, (j - PIE_DEL_GAJO) * medio)
      return Math.hypot(punta.x, punta.z) < 0.995 && punta.y < TOPE_Y
    }
    while (![[-1, -1], [1, -1], [1, 1], [-1, 1]].every(alcanza)) medio *= 0.94
    return medio
  }
  /** El gajo número `k` de `mechon`, con rumbo `v` y que mira hacia `mira`; `porte`: si es de los grandes. */
  function gajo(mechon, v, mira, masa, porte, k) {
    const { nudo } = mechon
    mira.addScaledVector(v, -mira.dot(v)).normalize()
    const u = V(0, 0, 0).crossVectors(v, mira)
    const mide = ({ gajos, medio }) => (k % (POR_MECHON / gajos) === 0 ? cabe(nudo, u, v, porte * medio) : 0) // 0: esa copa no lo lleva
    // siempre los de las dos copas: así pierden los mismos mechones y en el mismo orden
    for (const copa of Object.keys(mechon.centros)) {
      const suyo = mide(DETALLE_DE_COPA[copa])
      if (suyo) mechon.centros[copa].push(nudo.clone().addScaledVector(v, -PIE_DEL_GAJO * suyo))
    }
    const medio = mide(detalle)
    if (!medio) return
    const media = mide(DETALLE_DE_COPA.media) / medio
    for (const w of [u, v]) w.multiplyScalar(medio)
    const centro = nudo.clone().addScaledVector(v, -PIE_DEL_GAJO)
    copa.push({ mechon, lejos: centro.distanceTo(medioDeCopa), tris: lamina(centro, u, v, PARTE.HOJAS, (p) => haciaFuera(p, masa).addScaledVector(mira, 0.4), media) })
  }
  /** Los gajos de un nudo: se abren alrededor de `n` y caen por su peso, como tejas sobre los de abajo. */
  function mechon(nudo, n, masa) {
    const cae = V(0, -1, 0).addScaledVector(n, n.y), giro = 6.2832 * azar()
    if (cae.lengthSq() < 0.08) cae.set(Math.cos(giro), -0.15, Math.sin(giro))
    cae.normalize()
    const alLado = V(0, 0, 0).crossVectors(n, cae).normalize(), este = { nudo, centros: { cerca: [], media: [] }, poda: 1 }
    mechones.push(este)
    for (let k = 0; k < POR_MECHON; k++) {
      const t = giro + ((k + 0.5 * azar()) * 2 * Math.PI) / POR_MECHON
      const v = n.clone().multiplyScalar(0.45).addScaledVector(cae, 0.45 + 0.6 * Math.cos(t)).addScaledVector(alLado, 0.75 * Math.sin(t)).add(suelto(0.3)).normalize()
      gajo(este, v, n.clone().add(V(0, 0.25, 0)).add(suelto(0.88)), masa, 0.82 + 0.4 * azar(), k)
    }
  }
  /** Una ramita hasta `nudo` desde la madera más cercana, y su mechón: ninguno flota ni cuelga lejos de los demás. */
  function brotar(nudo, n, m) {
    const otro = elMasCercano(nudo, mechones.map((x) => x.nudo)), lejos = otro.distanceTo(nudo)
    if (lejos > ENTRE_NUDOS) nudo.lerp(otro, 1 - ENTRE_NUDOS / lejos)
    madera([elMasCercano(nudo, ramas[m].apoyos), nudo], [0.009], detalle.rama, SURCOS.rama, { media: 0 })
    mechon(nudo, n, MASAS[m])
  }
  MASAS.forEach((masa, m) => {
    for (const punta of ramas[m].puntas) mechon(punta, haciaFuera(punta, masa), masa)
    let nudo, n
    for (let k = 0; k < MECHONES[m]; k++) {
      for (let intento = 0; intento < 6; intento++) {
        // de la cima hasta un poco más abajo de la mitad: por debajo se ven las ramas
        const h = 1 - (1.6 * (k + azar())) / MECHONES[m], t = k * 2.39996 + 0.7 * azar() + intento, q = Math.sqrt(Math.max(0, 1 - h * h))
        n = V(q * Math.cos(t), h, q * Math.sin(t))
        nudo = n.clone().multiply(V(masa.r, masa.alto, masa.r)).multiplyScalar(0.58 + 0.28 * Math.sqrt(azar())).add(masa.centro)
        if (MASAS.every((otra) => otra === masa || en(nudo, otra) > 0.5)) break
      }
      brotar(adentro(nudo), n, m)
    }
  })
  brotar(V(0, 2.38, 0), V(0, 1, 0), 0) // donde se para la guacamaya
  ordenarPoda(mechones, azar)
  const poda = new Float32Array(parte.length).fill(1)
  // de afuera hacia adentro: los de adelante tapan a los demás antes de que se pinten
  for (const { tris, mechon } of copa.sort((a, b) => b.lejos - a.lejos)) {
    indices.push(...tris)
    for (const i of tris) poda[i] = mechon.poda
  }

  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3))
  g.setAttribute('aParte', new Float32BufferAttribute(parte, 1))
  g.setAttribute('aRama', new Float32BufferAttribute(rama, 3))
  g.setAttribute('aPoda', new Float32BufferAttribute(poda, 1))
  g.setAttribute('aMedia', new Float32BufferAttribute(detalle === DETALLE_DE_COPA.media ? enMedia.map(() => 1) : enMedia, 1))
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  g.setIndex(indices)
  return g
}

/** Un trozo de shader sin importar los espacios: al construir, tools/rendimiento/glsl-min.mjs los quita. */
const sinEspacios = (trozo) => new RegExp(trozo.match(/\w+|[^\s\w]/g).map((t) => t.replace(/[^\w]/g, '\\$&')).join('\\s*'))

function cambiar(codigo, pares) {
  return pares.reduce((previo, [antes, despues]) => {
    const lugar = sinEspacios(antes)
    if (!lugar.test(previo)) throw new Error(`follaje: el shader de los árboles ya no tiene «${antes}»`)
    return previo.replace(lugar, () => despues)
  }, codigo)
}

// solEn también en el vértice: la copa tiene una docena de capas, y leer el mapa en cada píxel de cada una costaba más que
// el árbol entero de antes (el rayado en tinta, que mira el píxel, se queda en el fragmento)
const SOL_EN_EL_VERTICE = GLSL_SOMBRA.slice(0, GLSL_SOMBRA.indexOf('float rayadoSombra'))

// el de las masas de src/arboles.js: las hojas traen el suyo
const CONTRALUZ_DE_MASA = 'verde += pow(max(0., dot(-V, uSol)), 1.5) * (.1 + .6 * vuelta) * vec3(.2, .27, .03);'

const vec3 = (...v) => `vec3(${v.map((t) => t.toFixed(3)).join(', ')})`
const ESPESOR = /* glsl */ `
  // cuánto de un elipsoide (centro c, semiejes e, en radios del árbol) recorre el rayo que sale de p hacia d
  float cuerda(vec3 p, vec3 d, vec3 c, vec3 e) {
    vec3 q = (p - c) / e, h = d / e;
    float a = dot(h, h), b = dot(q, h), D = b * b - a * (dot(q, q) - 1.);
    if (D <= 0.) return 0.;
    D = sqrt(D);
    return (max(0., D - b) - max(0., -D - b)) / a;
  }
  float copaHacia(vec3 p, vec3 d) {
    return ${MASAS.map(({ r, alto, centro: c }) => `cuerda(p, d, ${vec3(c.x, c.y, c.z)}, ${vec3(r, alto, r)})`).join(' + ')};
  }`

/** El material de los árboles de src/arboles.js, con las hojas recortadas, la copa que se tapa a sí misma, el contraluz y la corteza. */
export function materialDeFollaje({ uniforms, vertexShader, fragmentShader }, tHojas) {
  return new ShaderMaterial({
    uniforms: { ...uniforms, tHojas: { value: tHojas }, uCorte: { value: CORTE.conMuestras }, uAlcanceJunto: { value: new Vector2(0, 1) } }, side: DoubleSide, defines: { FOLLAJE: '' },
    // la cobertura reparte las muestras del borde de cada hoja; el alfa del cuadro queda como estaba
    alphaToCoverage: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    vertexShader: cambiar(vertexShader, [
      ['void main() {', /* glsl */ `attribute vec3 aRama; attribute float aPoda, aMedia;
  uniform vec2 uAlcanceJunto; // hasta dónde están todos los gajos y desde dónde queda la copa media, en metros al ojo
  varying vec2 vHoja; flat varying float vGajo; varying vec2 vLuz; // vLuz: el sol y el cielo que llegan, 0…1
  ${SOL_EN_EL_VERTICE}
  ${ESPESOR}
  void main() {`],
      ['p = aParte < .5 ? mix(p, vec3(0., 1.7, 0.), vCerca) : p - n * .036 * vCerca;', /* glsl */ `// la madera y las matas crecen parejas desde su eje; los gajos, cada uno a su tiempo
    float tarda = aParte > 3.5 ? ${BROTE.azar} * azar(aRama.x * 7. + aRama.z * 3. + s) : 0.;
    float junto = 1. - smoothstep(uAlcanceJunto.x, uAlcanceJunto.y, distance(pie, uOjoCerca));
    float brota = clamp(cerca * ${BROTE.ritmo} - tarda, 0., 1.) * mix(aMedia, 1., clamp(junto * ${BROTE.ritmo} - tarda, 0., 1.));
    // hay árboles más ralos que otros, como en las fotos
    if (aPoda < ${PODA} * smoothstep(.35, 1., azar(s * 4.7))) brota = 0.;
    p = aRama + (p - aRama) * brota;
    vec3 enRadios = p;
    // una hoja no crece con su árbol: los grandes llevan la chica
    float variedad = floor(min(azar(s * 2.7) + .9 * smoothstep(2.4, 3.4, radio), .999) * ${VARIEDADES}.);
    vHoja = vec2((uv.x + variedad) / ${VARIEDADES}., uv.y);
    vGajo = azar(dot(aRama, vec3(5.3, 2.9, 7.1)) + mod(s, 97.));`],
      ['vParte = aParte;', /* glsl */ `vParte = aParte > 2.5 ? 4. : aParte; // las matas también son hojas recortadas
    vLuz = vec2(1.);
    if (aParte > 3.5) {
      // La copa se tapa a sí misma según cuánto follaje atraviesa la luz. Su sombra simple en el mapa no sabe de hojas: se
      // mira el mapa donde el rayo sale de ella.
      vec2 alSol = uSol.xz * r;
      vec3 haciaElSol = vec3(alSol.x, uSol.y, alSol.y);
      float sale = radio * cuerda(enRadios, haciaElSol, vec3(0., 1.8, 0.), vec3(1.15, 1.05, 1.15));
      vLuz = vec2(exp(-1.6 * copaHacia(enRadios, haciaElSol)) * solEn(vMundo + uSol * sale, uSol), exp(-.8 * copaHacia(enRadios, vec3(0., 1., 0.))));
    } else if (aParte > 2.5) vLuz = vec2(solEn(vMundo, uSol), .2 + .8 * uv.y);`],
    ]),
    fragmentShader: cambiar(fragmentShader, [
      ['void main() {', /* glsl */ `uniform sampler2D tHojas; uniform float uCorte;
  varying vec2 vHoja; flat varying float vGajo; varying vec2 vLuz;
  // la corteza a la vuelta (t) y a lo largo (y), con n surcos por media vuelta: 0 en el surco, 1 en la placa
  float placa(float t, float y, float n) {
    float fase = n * t + .9 * sin(1.9 * y + mod(vSemilla, 6.28)) + .5 * sin(4.3 * y + 3. * t);
    return smoothstep(.04, .5, abs(sin(fase))) * (.8 + .2 * sin(8.5 * y + 3. * sin(2. * fase)));
  }
  void main() {
    // de lejos, un nivel más gruesa: una hoja de un píxel titila al caminar
    vec4 lamina = texture2D(tHojas, vHoja, smoothstep(.02, .065, distance(cameraPosition, vMundo) * uVista.y));
    bool esHoja = vParte > 3.5;
    float cubre = 1.;
    // las derivadas, antes de descartar: después ya no valen en los píxeles vecinos, que son los del borde de la hoja
    vec2 alX = dFdx(vHoja), alY = dFdy(vHoja);
    vec3 enX = dFdx(vMundo), enY = dFdy(vMundo), cara = cross(enX, enY);
    float filo = fwidth(lamina.a);
    // las dos mitades del limbo miran a lados distintos del nervio
    vec3 alLado = sign(alX.x * alY.y - alY.x * alX.y) * (enX * alY.y - enY * alX.y);
    if (esHoja) {
      cubre = clamp((lamina.a - .5) / max(filo, .004) + .5, 0., 1.);
      // de canto, la lámina se funde antes de quedar en un haz de rayas
      cubre *= smoothstep(.07, .16, abs(dot(cara, cameraPosition - vMundo)) / max(length(cara) * distance(cameraPosition, vMundo), 1e-12));
      if (cubre < uCorte) discard;
    }`],
      ['float sol = solEn(vMundo, normalize(N + 1.5 * uSol));', /* glsl */ `float sol, surco = 1., fina = 0., vuelto = atan(N.z, N.x);
    if (esHoja) {
      N = normalize(N + alLado / max(length(alLado), 1e-12) * (lamina.b - .5) * .7 + (lamina.g - .5) * vec3(.5, .2, -.5));
      sol = vLuz.x;
    } else {
      // surcos a lo largo de la corteza, con relieve, que se apagan antes de ser más finos que un píxel
      fina = 1. - smoothstep(.006, .03, distance(cameraPosition, vMundo) * uVista.y);
      float n = floor(vHoja.y + .5);
      surco = placa(vuelto, vMundo.y, n);
      N = normalize(N - 3.1 * fina * (placa(vuelto + .02, vMundo.y, n) - surco) * vec3(-sin(vuelto), 0., cos(vuelto)));
      sol = solEn(vMundo, normalize(N + 1.5 * uSol));
    }`],
      ['* mix(.62, 1., sol);', '* (esHoja ? mix(.34, 1., sol) * mix(.5, 1., vLuz.y) : mix(.62, 1., sol));'],
      [CONTRALUZ_DE_MASA, ''],
      ['vec3 enColor = vParte == 1. ? madera : verde;', /* glsl */ `if (esHoja) {
      verde *= (.62 + .76 * lamina.r) * (.8 + .4 * lamina.g) * (.85 + .3 * vGajo);
      // unos gajos más fríos y algunas hojas viejas, más secas
      verde.rb *= mix(vec2(1.), vec2(.84, 1.18), smoothstep(0., .35, .35 - vGajo));
      verde = mix(verde, verde * vec3(1.28, 1.08, .62), .6 * smoothstep(.72, 1., lamina.g));
      verde = mix(vec3(dot(verde, vec3(.213, .715, .072))), verde, .9);
      // el sol que atraviesa el limbo, al mirar hacia él
      float contra = pow(max(0., dot(-V, uSol)), 1.5) * (.35 + .65 * smoothstep(-.5, .7, dot(N, uSol)));
      verde += sol * contra * vec3(.2, .27, .03) * (.55 + .9 * (1. - lamina.r));
    } else {
      madera *= 1. + fina * (.7 * surco - .58 + .14 * sin(2.3 * vMundo.y + 2. * vuelto + vSemilla) * sin(3. * vuelto - 1.7 * vMundo.y));
      madera *= 1. - vCerca * .4 * (1. - smoothstep(-.05, .35, vAltura));
    }
    vec3 enColor = vParte == 1. ? madera : verde;`],
      ['gl_FragColor = vec4(mix(enTinta, enColor, uColor), 1.0);', 'gl_FragColor = vec4(mix(enTinta, enColor, uColor), cubre);'],
    ]),
  })
}

let comun = null // la lámina y las dos copas, iguales para el bosque de siempre y el de 1946
/** Arma por trozos lo que comparten los bosques. Hay que esperarla antes de `crearFollaje`. */
export const prepararFollaje = () => (comun ??= texturaDeHojas().then(async (lamina) => {
  const cerca = copaDeHojas()
  await new Promise((seguir) => setTimeout(seguir))
  return { cerca, media: copaDeHojas(DETALLE_DE_COPA.media), lamina }
}))

/**
 * Las dos mallas instanciadas, vacías, con lo que dio prepararFollaje: src/graficos/bosque-cerca.js les pone sus árboles.
 * Comparten el material. `limites`: cuántos árboles caben en cada una. Al dibujarse apagan su `userData.porCompilar`.
 */
export function crearFollaje(original, limites, { lamina, ...copas }) {
  const material = materialDeFollaje(original, lamina), { uCorte } = material.uniforms
  const malla = (nombre, copa, limite) => {
    const geo = new BufferGeometry().setIndex(copa.index)
    for (const [cual, atributo] of Object.entries(copa.attributes)) geo.setAttribute(cual, atributo)
    geo.setAttribute('aArbol', new InstancedBufferAttribute(new Float32Array(limite * 4), 4))
    const m = Object.assign(new InstancedMesh(geo, material, limite), { name: nombre, visible: false, frustumCulled: false, count: 0 })
    m.onBeforeRender = (renderer) => {
      m.userData.porCompilar = false
      const muestras = renderer.getRenderTarget()?.samples ?? (renderer.getContextAttributes().antialias ? 4 : 0)
      uCorte.value = muestras > 0 ? CORTE.conMuestras : CORTE.sinMuestras
    }
    return m
  }
  return { material, cerca: malla('follaje', copas.cerca, limites.cerca), media: malla('follaje-medio', copas.media, limites.media) }
}
