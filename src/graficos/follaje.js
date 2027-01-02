/**
 * El árbol que se tiene al lado: tronco con raíces, ramas que se afinan hasta perderse en la copa y gajos de hojas
 * recortadas que cuelgan, con huecos por donde se ve el cielo. Ocupa el mismo lugar que la copa de src/arboles.js y
 * comparte su giro, su deformación, su suelo y sus épocas; las masas de aquella se recogen cuando estas hojas ya brotaron
 * (uOjoCerca, uAlcanceCerca), así que no hay salto al acercarse.
 * El grueso del tronco y de las ramas, la caída de los gajos y los huecos están medidos en fotos de Caracas de hacia 1904
 * y 1930 (docs/vegetacion.md). La forma es interpretativa y no nombra una especie.
 * Llega aparte, con src/graficos/bosque-cerca.js.
 */
import { BufferGeometry, CustomBlending, DoubleSide, Float32BufferAttribute, InstancedBufferAttribute, InstancedMesh, OneFactor, ShaderMaterial, Vector3, ZeroFactor } from 'three'
import { GLSL_SOMBRA } from '../shader/sombra.js'
import { BORDE_HOJAS, PIE_DEL_GAJO, sorteo, texturaDeHojas, VARIEDADES } from './hojas.js'

export const PARTE = Object.freeze({ MADERA: 1, MATAS: 3, HOJAS: 4 })
/** Cuánto crece una pieza con la cercanía (cercaDe, 0…1) y cuánto puede demorarse un gajo. */
export const BROTE = Object.freeze({ ritmo: 2.4, azar: 0.6 })
/** Las cuatro masas de la copa de src/arboles.js: radio, medio alto, altura, distancia al eje y rumbo. */
export const MASAS = [[0.72, 0.65, 1.95, 0, 0], [0.56, 0.49, 1.44, 0.44, 0], [0.59, 0.6, 1.67, 0.41, 2.05], [0.52, 0.54, 1.54, 0.48, 4.28]]
  .map(([r, alto, y, lado, giro]) => ({ r, alto, centro: new Vector3(lado * Math.cos(giro), y, -lado * Math.sin(giro)) }))
const MECHONES = [17, 9, 11, 8] // por masa, además de los de las puntas de sus ramas
const POR_MECHON = 4 // gajos que nacen del mismo nudo: entre mechón y mechón queda el hueco
const TAMAÑO = 0.176 // medio lado de un gajo, en radios del árbol
const TOPE_Y = 2.72
const NUDO_MAS_LEJOS = 0.74 // del eje: más afuera, los gajos se achican para caber en el radio y cuelgan solos
const ENTRE_NUDOS = 0.27 // lo más lejos que nace un mechón de otro, en radios: así la copa es una sola pieza
const PODA = 0.3 // qué parte de sus mechones le falta al árbol más ralo
const SIN_PODAR = 2.3 // desde qué altura no se pierde ninguno: ahí se paran las guacamayas
const SE_TOCAN = 0.26 // entre los centros de dos gajos vecinos, en radios: más lejos, el de afuera cuelga suelto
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
 * En qué orden pierde sus mechones un árbol ralo, para que lo que le queda sea siempre una sola copa. Pone en cada uno
 * `poda`: le falta al árbol que pierde más que esa parte. Se calcula aquí y no en el shader, donde el sorteo sale distinto
 * en cada tarjeta de video y dejaba gajos flotando.
 */
function ordenarPoda(mechones, azar) {
  const seTocan = (a, b) => a.centros.some((p) => b.centros.some((q) => p.distanceTo(q) < SE_TOCAN))
  const vecinos = mechones.map((a) => mechones.flatMap((b, j) => (a !== b && seTocan(a, b) ? [j] : [])))
  const partesSin = (i, faltan) => {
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
    const partes = mechones.map(({ nudo }, i) => (faltan[i] || nudo.y > SIN_PODAR ? Infinity : partesSin(i, faltan) + azar()))
    const sale = partes.indexOf(Math.min(...partes))
    mechones[sale].poda = k / mechones.length
    faltan[sale] = 1
  }
}

/** La geometría de un árbol, en radios: la comparten todos los que están cerca. */
export function copaDeHojas() {
  const azar = sorteo(1843)
  const pos = [], nor = [], parte = [], rama = [], uvs = [], indices = []
  const V = (x, y, z) => new Vector3(x, y, z)
  const suelto = (k) => V(azar() - 0.5, azar() - 0.5, azar() - 0.5).multiplyScalar(k)
  const vertice = (p, n, tipo, eje, u, v) => {
    const largo = n.length() || 1
    pos.push(p.x, p.y, p.z); nor.push(n.x / largo, n.y / largo, n.z / largo)
    parte.push(tipo); rama.push(eje.x, eje.y, eje.z); uvs.push(u, v)
  }

  /** Madera que pasa por `puntos` con esos `radios` y termina en punta en el último; `raiz`: cuánto salen las raíces en cada anillo. */
  function madera(puntos, radios, lados, surcos, raiz = []) {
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
        vertice(q, n.addScaledVector(eje, (grueso(antes, i) - grueso(despues, i)) / tramo), PARTE.MADERA, p, i / lados, surcos)
      }
    })
    vertice(puntos[ultimo], eje, PARTE.MADERA, puntos[ultimo], 0.5, surcos)
    for (let k = 0; k < ultimo; k++) for (let i = 0; i < lados; i++) {
      const q = inicio + k * lados, j = (i + 1) % lados
      if (k + 1 === ultimo) indices.push(q + i, q + lados, q + j)
      else indices.push(q + i, q + lados + i, q + j, q + j, q + lados + i, q + lados + j)
    }
  }

  /** Una lámina de hojas de semiejes `u` y `v`, que brota de su pie. Devuelve sus triángulos. */
  function lamina(centro, u, v, tipo, normalEn) {
    const inicio = parte.length, pie = centro.clone().addScaledVector(v, PIE_DEL_GAJO)
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const p = centro.clone().addScaledVector(u, i * BORDE_HOJAS).addScaledVector(v, j * BORDE_HOJAS)
      vertice(p, normalEn(p), tipo, pie, (1 + i * BORDE_HOJAS) / 2, (1 + j * BORDE_HOJAS) / 2)
    }
    return [0, 1, 2, 0, 2, 3].map((k) => inicio + k)
  }

  const entre = (p, q) => [0, 0.25, 0.5, 0.75].map((t) => p.clone().lerp(q, t))
  const adentro = (nudo) => {
    const cabe = Math.min(1, NUDO_MAS_LEJOS / Math.hypot(nudo.x, nudo.z))
    return nudo.set(nudo.x * cabe, nudo.y, nudo.z * cabe)
  }
  madera(TRONCO.map(([y, , , x, z]) => V(x, y, z)), TRONCO.map(([, r]) => r), RAICES.length, SURCOS.tronco, TRONCO.map(([, , sale]) => sale))
  // las ramas salen de dentro del tronco a distintas alturas y se pierden dentro de su masa
  const ramas = MASAS.map(({ centro, r, alto }, m) => {
    const sale = V(0.02, SALIDAS[m], -0.014), codo = sale.clone().addScaledVector(V(centro.x, 0, centro.z).normalize(), 0.13).add(V(0, 0.27, 0))
    const nudo = centro.clone().add(V(0, -0.25 * alto, 0))
    const medio = codo.clone().lerp(nudo, 0.5).add(V(0.045 * Math.sin(3 * m), 0.03, 0.045 * Math.cos(3 * m)))
    const fin = centro.clone().add(V(0.06 * Math.cos(m), 0.55 * alto, 0.06 * Math.sin(m)))
    madera([sale, codo, medio, nudo, fin], m ? [0.035, 0.031, 0.025, 0.017] : [0.046, 0.04, 0.031, 0.019], 5, SURCOS.maestra)
    const puntas = [fin], apoyos = [...entre(medio, nudo), ...entre(nudo, fin)]
    for (const [k, donde] of [0.25, 0.65, 1].entries()) {
      const t = m + k * 2.094 + 0.5 * (azar() - 0.5), brote = medio.clone().lerp(nudo, donde)
      const punta = adentro(centro.clone().add(V(0.74 * r * Math.cos(t), (0.1 + 0.5 * azar()) * alto, 0.74 * r * Math.sin(t))))
      const quiebre = brote.clone().lerp(punta, 0.45).add(V(0, 0.08, 0))
      madera([brote, quiebre, punta], [0.016, 0.011], 3, SURCOS.rama)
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
    indices.push(...lamina(centro, V(-z, 0, x).multiplyScalar(medio), v, PARTE.MATAS, () => V(0.5 * x, 0.9, 0.5 * z)))
  }

  const medioDeCopa = V(0, 1.75, 0), copa = [], mechones = []
  const haciaFuera = (p, { centro, r, alto }) => p.clone().sub(centro).divide(V(r, alto, r)).normalize()
  /** Un gajo de `mechon`, con rumbo `v` y que mira hacia `mira`. */
  function gajo(mechon, v, mira, masa) {
    const { nudo } = mechon
    const medio = TAMAÑO * (0.82 + 0.4 * azar())
    mira.addScaledVector(v, -mira.dot(v)).normalize()
    const u = V(0, 0, 0).crossVectors(v, mira).multiplyScalar(medio)
    v.multiplyScalar(medio)
    const centro = nudo.clone().addScaledVector(v, -PIE_DEL_GAJO)
    // que ninguna punta salga del radio del árbol ni pase de su cima: se acorta, sin soltarse de su nudo
    const alcanza = ([i, j]) => {
      const punta = centro.clone().addScaledVector(u, i).addScaledVector(v, j)
      return Math.hypot(punta.x, punta.z) < 0.995 && punta.y < TOPE_Y
    }
    while (![[-1, -1], [1, -1], [1, 1], [-1, 1]].every(alcanza)) {
      for (const w of [u, v]) w.multiplyScalar(0.94)
      centro.copy(nudo).addScaledVector(v, -PIE_DEL_GAJO)
    }
    mechon.centros.push(centro)
    copa.push({ mechon, lejos: centro.distanceTo(medioDeCopa), tris: lamina(centro, u, v, PARTE.HOJAS, (p) => haciaFuera(p, masa).addScaledVector(mira, 0.4)) })
  }
  /** Los gajos de un nudo: se abren alrededor de `n` y caen por su peso, como tejas sobre los de abajo. */
  function mechon(nudo, n, masa) {
    const cae = V(0, -1, 0).addScaledVector(n, n.y), giro = 6.2832 * azar()
    if (cae.lengthSq() < 0.08) cae.set(Math.cos(giro), -0.15, Math.sin(giro))
    cae.normalize()
    const alLado = V(0, 0, 0).crossVectors(n, cae).normalize(), este = { nudo, centros: [], poda: 1 }
    mechones.push(este)
    for (let k = 0; k < POR_MECHON; k++) {
      const t = giro + ((k + 0.5 * azar()) * 2 * Math.PI) / POR_MECHON
      const v = n.clone().multiplyScalar(0.45).addScaledVector(cae, 0.45 + 0.6 * Math.cos(t)).addScaledVector(alLado, 0.75 * Math.sin(t)).add(suelto(0.3)).normalize()
      gajo(este, v, n.clone().add(V(0, 0.25, 0)).add(suelto(0.88)), masa)
    }
  }
  /** Una ramita hasta `nudo` desde la madera más cercana, y su mechón: ninguno flota ni cuelga lejos de los demás. */
  function brotar(nudo, n, m) {
    const otro = elMasCercano(nudo, mechones.map((x) => x.nudo)), lejos = otro.distanceTo(nudo)
    if (lejos > ENTRE_NUDOS) nudo.lerp(otro, 1 - ENTRE_NUDOS / lejos)
    madera([elMasCercano(nudo, ramas[m].apoyos), nudo], [0.009], 3, SURCOS.rama)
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
    uniforms: { ...uniforms, tHojas: { value: tHojas }, uCorte: { value: CORTE.conMuestras } }, side: DoubleSide, defines: { FOLLAJE: '' },
    // la cobertura reparte las muestras del borde de cada hoja; el alfa del cuadro queda como estaba
    alphaToCoverage: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    vertexShader: cambiar(vertexShader, [
      ['void main() {', /* glsl */ `attribute vec3 aRama; attribute float aPoda;
  varying vec2 vHoja; flat varying float vGajo; varying vec2 vLuz; // vLuz: el sol y el cielo que llegan, 0…1
  ${SOL_EN_EL_VERTICE}
  ${ESPESOR}
  void main() {`],
      ['p = aParte < .5 ? mix(p, vec3(0., 1.7, 0.), vCerca) : p - n * .036 * vCerca;', /* glsl */ `// la madera y las matas crecen parejas desde su eje; los gajos, cada uno a su tiempo
    float brota = clamp(cerca * ${BROTE.ritmo} - (aParte > 3.5 ? ${BROTE.azar} * azar(aRama.x * 7. + aRama.z * 3. + s) : 0.), 0., 1.);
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
    vec4 lamina = texture2D(tHojas, vHoja);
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

let comun = null // la lámina y la malla, iguales para el bosque de siempre y el de 1946
/** Arma por trozos lo que comparten los bosques. Hay que esperarla antes de `crearFollaje`. */
export const prepararFollaje = () => (comun ??= texturaDeHojas().then((lamina) => ({ copa: copaDeHojas(), lamina })))

/**
 * La malla instanciada, vacía, con lo que dio prepararFollaje: src/graficos/bosque-cerca.js le pone los árboles más cercanos.
 * `userData.compilado` avisa que ya pasó por un cuadro.
 */
export function crearFollaje(original, limite, { copa, lamina }) {
  const geo = new BufferGeometry().setIndex(copa.index)
  for (const [nombre, atributo] of Object.entries(copa.attributes)) geo.setAttribute(nombre, atributo)
  geo.setAttribute('aArbol', new InstancedBufferAttribute(new Float32Array(limite * 4), 4))
  const malla = new InstancedMesh(geo, materialDeFollaje(original, lamina), limite), { uCorte } = malla.material.uniforms
  malla.name = 'follaje'
  malla.visible = malla.frustumCulled = false
  malla.count = 0
  malla.onBeforeRender = (renderer) => {
    malla.userData.compilado = true
    const muestras = renderer.getRenderTarget()?.samples ?? (renderer.getContextAttributes().antialias ? 4 : 0)
    uCorte.value = muestras > 0 ? CORTE.conMuestras : CORTE.sinMuestras
  }
  return malla
}
