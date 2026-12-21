/**
 * La ciudad levantada: las huellas de las casas (polígonos en píxeles del plano) en una sola
 * geometría, cada una con sus paredes y su techo de verdad (src/techos.js y src/alzado.js): tejados a
 * dos aguas con la cumbrera paralela a la calle, alas alrededor de patios en las casas de patio
 * (src/alas.js), azoteas, zinc.
 *
 * Cada vértice lleva aInfo = (distancia de su casa a la plaza, semilla, estilo, pisos) para la ola y
 * el estilo; aAncla = del vértice al centroide de su casa, en pasos de PASO_ANCLA_M: la altura del terreno a la que sube entera;
 * aPared = (metros desde la esquina de arranque de su pared, largo de esa pared, alto de piso): las
 * coordenadas con las que el shader dibuja la fachada (src/shader/fachada.js; largo 0 = sin vanos); y
 * aTecho = (s a lo largo del alero, t bajando desde la cumbrera, largo del faldón): las del
 * tejado (src/shader/techo.js; cubierta 0 = pared).
 *
 * aHistoria = el estilo y los pisos de su casa en cada época (empacarHistoria): el shader elige los de
 * la época que rige. Si con las épocas cambia la forma del techo (otra cubierta, otros pisos), la casa
 * va una vez por etapa (etapasDe, src/techos.js), cada una con su vida; si solo cambia la fachada, es
 * la misma geometría y el shader le sube el pretil o le quita el alero.
 *
 * Datos (ciudad.pak): vertices Float32 [px, py, …]; techos Uint32 de a 4:
 * [primer vértice, cuántos, empacarTecho({pisos, estilo}), semilla]; vida Uint32: nace + 8 · muere;
 * historia (opcional) Uint8 de a 6: por techo, un byte por época = estilo + 16·pisos (specs/02);
 * marcos y alas (opcionales, Float32): el marco del lote de cada casa que da a la calle y las alas de
 * las casas de patio (src/alas.js); vuelos (opcional, Uint8): por techo, los centímetros que puede volar su
 * alero sin entrar en la calzada de 1772 (tools/geo/epocas.py, vuelos_1772), 255 = sin tope.
 *
 * Este módulo no usa three.js: corre también en un worker (src/ciudad-trabajador.js), para no congelar la
 * página mientras se levantan las casas. La BufferGeometry se arma en src/ciudad-geometria.js.
 */
import { simplificarAdentro, rectanguloMinimo, areaConSigno, crearIndice } from './poligono.js'
import { planDeTecho, elegirFrente, etapasDe, LADO_LIBRE } from './techos.js'
import { alzarCasa } from './alzado.js'
import { leerMarcos, planDeAlas, esDePatio } from './alas.js'
import { desempacarVida, enPieEntre, tramosDeVida } from './vida.js'
import { PASO_ANCLA_M, anclaDeVertice, pasoDeAncla } from './ancla.js'
import { compactarPosiciones, FINOS_POR_PASO } from './posicion-compacta.js'

export { PASO_ANCLA_M, anclaDeVertice }

export const SIN_TOPE = 255 // en la parte "vuelos" del pak: el alero de esa casa no tiene tope
const CERCA_M = 2 // una vecina a más de esto de la huella no queda donde iría el alero (el más largo, 0,8 m)
export const TOLERANCIA_HUELLA_M = 0.6 // los dientes del trazado a píxeles que se le quitan a cada huella
const A_LA_LINEA_M = 1.5 // los vértices de la huella a menos de esto de la línea de fachada se llevan a ella
const SONDAS_M = [2, 4] // a qué distancia de cada lado se mira si hay calle o hay vecino (las calles miden 5 m o más)
const SONDAS_A_LO_LARGO = [0.2, 0.5, 0.8]

export const empacarTecho = ({ pisos, estilo }) => ((estilo & 0xff) << 8) | (pisos & 0xff)
export const desempacarTecho = (v) => ({ pisos: v & 0xff, estilo: (v >> 8) & 0xff })

export const EPOCAS_HISTORIA = 6 // un byte por época de la línea de tiempo: estilo + 16·pisos
/** Los 6 bytes de la historia de una casa → 2 números de 3 bytes (exactos en Float32): el atributo aHistoria. */
export function empacarHistoria(b) {
  const par = [b[0] + 256 * b[1] + 65536 * b[2], b[3] + 256 * b[4] + 65536 * b[5]]
  if (b.length > 6) par.push(b[6])
  return par
}
/** Espejo de enEpoca() del shader (src/shader/vertice.js): estilo y pisos en la época e (se redondea y se acota). */
export function historiaEnEpoca([h0, h1, ultimo], e) {
  const k = Math.min(EPOCAS_HISTORIA - 1, Math.max(0, Math.round(e)))
  const byte = ultimo && Math.round(e) >= 6 ? ultimo : Math.floor((k < 3 ? h0 : h1) / 256 ** (k % 3)) % 256
  return { estilo: byte % 16, pisos: Math.floor(byte / 16) }
}

/** El anillo del techo que empieza en el vértice `inicio` del pak, en metros del mundo. */
export function anilloDelPak(vertices, inicio, cuantos, coords) {
  const anillo = []
  for (let k = 0; k < cuantos; k++) {
    const { x, z } = coords.aMundo(vertices[(inicio + k) * 2], vertices[(inicio + k) * 2 + 1])
    anillo.push([x, z])
  }
  return anillo
}

/** El centro de una casa: el promedio de su anillo (de él sale su baldosa, src/baldosas.js, y la ola). */
export const centroDelAnillo = (anillo) => anillo.reduce((s, p) => [s[0] + p[0] / anillo.length, s[1] + p[1] / anillo.length], [0, 0])

/** Las casas del pak, con su huella en metros (la original y la simplificada) y su vida. */
function leerCasas({ vertices, techos, vida = null, historia = null, historia1946 = null, marcos = null, alas = null, vuelos = null, paletas = null }, coords, tolerancia) {
  const conMarco = leerMarcos({ marcos, alas }, coords)
  if (historia && historia.length !== (techos.length / 4) * EPOCAS_HISTORIA) {
    throw new Error(`ciudad: la historia trae ${historia.length} bytes y hacen falta ${EPOCAS_HISTORIA} por techo`)
  }
  if (historia1946 && (!historia || historia1946.length !== techos.length / 4 || historia1946.some(b => b < 16))) {
    throw new Error('ciudad: historia1946 inválida')
  }
  const casas = []
  for (let t = 0; t < techos.length; t += 4) {
    const [inicio, cuantos] = [techos[t], techos[t + 1]]
    const anillo = anilloDelPak(vertices, inicio, cuantos, coords)
    const v = vida ? vida[t / 4] : 0
    const centro = centroDelAnillo(anillo)
    // nace, muere y el hueco de épocas que le dejaron los hitos (src/vida.js): las etapas se parten en él
    const casa = { ...desempacarTecho(techos[t + 2]), semilla: techos[t + 3], ...desempacarVida(v) }
    // "vuelos" (opcional): centímetros que puede volar el alero; SIN_TOPE (o sin la parte), lo que diga el estilo
    const vuelo = vuelos && vuelos[t / 4] !== SIN_TOPE ? vuelos[t / 4] / 100 : Infinity
    const marco = conMarco.get(t / 4) ?? null
    const base = historia?.subarray((t / 4) * EPOCAS_HISTORIA, (t / 4 + 1) * EPOCAS_HISTORIA)
    const bytes = historia1946 ? [...base, historia1946[t / 4]] : base
    casas.push({
      ...casa, paleta:paletas?.[t/4]??0, vuelo, centro, huella: cuantos >= 3 ? simplificarAdentro(anillo, tolerancia) : null, marco,
      etapas: etapasDe(casa, bytes, { conAlas: Boolean(marco?.alas.length) }),
      // sin historia (datos viejos, la ciudad de demostración), todas las épocas valen lo de `techos`
      historia: empacarHistoria(bytes ?? Array(EPOCAS_HISTORIA).fill((casa.estilo & 15) + 16 * Math.min(casa.pisos, 15))),
    })
  }
  return casas
}

/**
 * Qué parte de lo que hay justo afuera de cada lado del rectángulo está sin casas (0..1): los lados
 * van en orden v0, u1, v1, u0, con la normal hacia afuera.
 */
function ladosLibres(rect, indice, propia, cuenta = null) {
  const { u, v, esquinas } = rect
  const normales = [[-v[0], -v[1]], u, v, [-u[0], -u[1]]]
  return normales.map((n, k) => {
    const [a, b] = [esquinas[k], esquinas[(k + 1) % 4]]
    let libres = 0
    for (const t of SONDAS_A_LO_LARGO) {
      for (const d of SONDAS_M) {
        if (!indice.ocupado(a[0] + (b[0] - a[0]) * t + n[0] * d, a[1] + (b[1] - a[1]) * t + n[1] * d, propia, cuenta)) libres++
      }
    }
    return libres / (SONDAS_A_LO_LARGO.length * SONDAS_M.length)
  })
}

/**
 * El marco del lote: origen en la esquina izquierda del frente, `eu` a lo largo del frente y `ev`
 * hacia el fondo (unitarios, en el mundo). `frente` es el índice del lado (v0, u1, v1, u0).
 */
export function marcoDelLote(rect, frente) {
  const { u, v, esquinas, ancho, fondo } = rect
  const menos = (p) => [-p[0], -p[1]]
  const [eu, ev] = [[u, v], [v, menos(u)], [menos(u), menos(v)], [menos(v), u]][frente]
  const deFrente = frente % 2 === 0
  return { origen: esquinas[frente], eu, ev, ancho: deFrente ? ancho : fondo, fondo: deFrente ? fondo : ancho }
}

const VERTICES_POR_CASA = 128 // para reservar de entrada; si hacen falta más, los búferes crecen
const CAMPOS = { posiciones: 3, normales: 3, info: 4, vidas: 2, anclas: 2, paredes: 3, cubiertas: 4, historias: 2 }

/** Los búferes de la geometría, escritos en su lugar (un push por número sobre un array común cuesta el doble). */
function crearBuferes(capacidad) {
  const b = { vertices: 0, capacidad, triangulos: 0, indices: new Uint32Array(capacidad * 2) }
  for (const [nombre, tamaño] of Object.entries(CAMPOS)) b[nombre] = new Float32Array(capacidad * tamaño)
  return b
}

const agrandado = (viejo, largo) => { const nuevo = new viejo.constructor(largo); nuevo.set(viejo); return nuevo }

function crecer(b) {
  b.capacidad *= 2
  for (const [nombre, tamaño] of Object.entries(CAMPOS)) b[nombre] = agrandado(b[nombre], b.capacidad * tamaño)
}

/** Lo que escribe src/alzado.js, llevado del marco del lote al mundo y a los búferes de la geometría. */
function escritor(b, casa, etapa, { origen: o, eu, ev }) {
  const dist = Math.hypot(casa.centro[0], casa.centro[1])
  const semilla = casa.semilla & 0xffff
  return {
    vertice(pu, pv, y, n, pared, techo) {
      if (b.vertices === b.capacidad) crecer(b)
      const k = b.vertices++
      b.posiciones[k * 3] = o[0] + pu * eu[0] + pv * ev[0]
      b.posiciones[k * 3 + 1] = y
      b.posiciones[k * 3 + 2] = o[1] + pu * eu[1] + pv * ev[1]
      b.normales[k * 3] = n[0] * eu[0] + n[2] * ev[0]
      b.normales[k * 3 + 1] = n[1]
      b.normales[k * 3 + 2] = n[0] * eu[1] + n[2] * ev[1]
      b.info.set([dist, semilla, etapa.estilo+256*(casa.paleta??0), etapa.pisos + 256 * (casa.historia[2] ?? 0)], k * 4)
      b.vidas[k * 2] = etapa.nace
      b.vidas[k * 2 + 1] = etapa.muere
      b.historias[k * 2] = casa.historia[0]
      b.historias[k * 2 + 1] = casa.historia[1]
      b.anclas[k * 2] = casa.centro[0]
      b.anclas[k * 2 + 1] = casa.centro[1]
      b.paredes.set(pared, k * 3)
      b.cubiertas.set(techo, k * 4)
      return k
    },
    // agrega el triángulo con el giro que haga que su cara mire hacia n
    triangulo(i, j, k, n) {
      const m = [n[0] * eu[0] + n[2] * ev[0], n[1], n[0] * eu[1] + n[2] * ev[1]]
      const p = b.posiciones
      const e1 = [p[j * 3] - p[i * 3], p[j * 3 + 1] - p[i * 3 + 1], p[j * 3 + 2] - p[i * 3 + 2]]
      const e2 = [p[k * 3] - p[i * 3], p[k * 3 + 1] - p[i * 3 + 1], p[k * 3 + 2] - p[i * 3 + 2]]
      const cruz = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]
      const derecho = cruz[0] * m[0] + cruz[1] * m[1] + cruz[2] * m[2] >= 0
      if ((b.triangulos + 1) * 3 > b.indices.length) b.indices = agrandado(b.indices, b.indices.length * 2)
      b.indices.set(derecho ? [i, j, k] : [i, k, j], b.triangulos++ * 3)
    },
  }
}

/**
 * La huella con su frente derecho: los vértices a menos de A_LA_LINEA_M de la línea de fachada (v = 0) se
 * llevan a ella, y lo mismo con los otros lados que dan a una calle. Así el alero y la cumbrera corren
 * seguidos por la cuadra, sin los dientes del trazado. Si lo que queda no es un polígono, la huella como vino.
 */
export function alinearHuella(anillo, ancho, fondo, calles = {}, { soloAdentro = false } = {}) {
  // soloAdentro (T33j.6f): solo se llevan a la línea los vértices que la pasan hacia la calle; los que quedan detrás
  // se quedan (en una calle angosta de 1772, correrlos adelantaba el techo sobre la calzada)
  const cerca = (x, linea, afuera) => Math.abs(x - linea) < A_LA_LINEA_M && (!soloAdentro || afuera)
  const llevado = anillo.map(([u, v]) => [
    calles.izq && cerca(u, 0, u < 0) ? 0 : calles.der && cerca(u, ancho, u > ancho) ? ancho : u,
    cerca(v, 0, v < 0) ? 0 : calles.fondo && cerca(v, fondo, v > fondo) ? fondo : v,
  ])
  // fuera los repetidos (dos vértices llevados a la misma esquina) y, después, los que quedan en medio de un tramo recto
  const unicos = llevado.filter((p, k) => {
    const a = llevado[(k + llevado.length - 1) % llevado.length]
    return Math.hypot(p[0] - a[0], p[1] - a[1]) >= 1e-4
  })
  const n = unicos.length
  const limpio = unicos.filter((p, k) => {
    const [a, b] = [unicos[(k + n - 1) % n], unicos[(k + 1) % n]]
    return Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) > 1e-6 || (p[0] - a[0]) * (b[0] - p[0]) + (p[1] - a[1]) * (b[1] - p[1]) < 0
  })
  return limpio.length >= 3 && Math.abs(areaConSigno(limpio)) > 0.5 * Math.abs(areaConSigno(anillo)) ? limpio : anillo
}

/**
 * La casa en el marco que trae el dato (tools/geo/alas.py): el frente sobre la línea de fachada de su
 * cuadra. Con alas, el rectángulo del lote es el del dato (sin los salientes de la huella, que cubren las
 * alas del borde); sin alas (casa simple, o la etapa en que la casa ya no es de patio), el de la huella entera.
 */
function proyectarEnMarco(casa, conAlas = casa.marco.alas.length > 0, ahora = null) {
  const { eu, ev, calles, crujia } = casa.marco
  const alas = conAlas ? casa.marco.alas : []
  let { origen: o, ancho, fondo } = casa.marco
  let anillo = casa.huella.map(([x, z]) => [(x - o[0]) * eu[0] + (z - o[1]) * eu[1], (x - o[0]) * ev[0] + (z - o[1]) * ev[1]])
  if (!alas.length) {
    let [u0, u1, v0, v1] = [Infinity, -Infinity, Infinity, -Infinity]
    for (const [u, v] of anillo) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v) }
    if (Math.abs(v0) < A_LA_LINEA_M) v0 = 0 // el frente, en la línea de fachada
    if (!(u1 - u0 > 1e-3) || !(v1 - v0 > 1e-3)) return null
    o = [o[0] + u0 * eu[0] + v0 * ev[0], o[1] + u0 * eu[1] + v0 * ev[1]]
    anillo = anillo.map(([u, v]) => [u - u0, v - v0])
    ancho = u1 - u0
    fondo = v1 - v0
  }
  // solo hacia adentro (T33j.6f/6h): la línea de la cuadra es la del marco de vectorizar, de antes de la alineación
  // de la fase 5; correr hacia ella los vértices de detrás adelantaba el techo sobre la calle o sobre la vecina
  anillo = alinearHuella(anillo, ancho, fondo, calles, { soloAdentro: true })
  // qué lados dan de verdad a la calle (T33j.6h): el dato dice cuáles, pero el marco es de vectorizar y la fase 5
  // movió casas; un lado con una casa de su época delante no lleva alero
  const libres = ahora ? libresDelMarco(o, eu, ev, ancho, fondo, calles, ahora) : calles
  return {
    marco: { origen: o, eu, ev, ancho, fondo }, anillo, libres, alas, crujia,
    lleno: Math.min(1, Math.abs(areaConSigno(anillo)) / (ancho * fondo)),
  }
}

/** Los lados del marco (frente, der, fondo, izq) que dan a la calle: libres de casas de su época (`ahora`). */
function libresDelMarco(o, eu, ev, ancho, fondo, calles, { indice, numero, cuenta }) {
  const p = (u, v) => [o[0] + u * eu[0] + v * ev[0], o[1] + u * eu[1] + v * ev[1]]
  const rect = { u: eu, v: ev, esquinas: [p(0, 0), p(ancho, 0), p(ancho, fondo), p(0, fondo)] }
  const [frente, der, alFondo, izq] = ladosLibres(rect, indice, numero, cuenta).map((x) => x >= LADO_LIBRE)
  return { frente, der: Boolean(calles.der) && der, fondo: Boolean(calles.fondo) && alFondo, izq: Boolean(calles.izq) && izq }
}

/** El frente y el marco del lote de una casa, con su huella en ese marco; null si no da un polígono. */
function proyectar(casa, numero, indice, ahora = null) {
  if (casa.huella && casa.marco) {
    const lote = proyectarEnMarco(casa, undefined, ahora)
    // para las etapas en que no es de patio, el rectángulo de la huella entera: el techo cubre también sus salientes
    // En los solares generados con historia completa, el patio y los árboles
    // permanecen aunque se reforme la cubierta.
    if (casa.paleta && casa.historia.length === 3) return lote
    return lote && lote.alas.length ? { ...lote, entero: proyectarEnMarco(casa, false, ahora) } : lote
  }
  const rect = casa.huella && rectanguloMinimo(casa.huella)
  if (!rect || rect.area < 1e-6) return null
  const libres = casa.muere === 0 ? ladosLibres(rect, indice, numero) : [1, 1, 1, 1]
  const frente = elegirFrente([rect.ancho, rect.fondo, rect.ancho, rect.fondo], libres)
  const marco = marcoDelLote(rect, frente)
  const { origen: o, eu, ev } = marco
  const anillo = casa.huella.map(([x, z]) => [(x - o[0]) * eu[0] + (z - o[1]) * eu[1], (x - o[0]) * ev[0] + (z - o[1]) * ev[1]])
  const esLibre = (k) => libres[(frente + k) % 4] >= LADO_LIBRE
  return { marco, anillo, libres: { der: esLibre(1), fondo: esLibre(2), izq: esLibre(3) }, lleno: Math.abs(areaConSigno(casa.huella)) / rect.area }
}

/** El plan del techo de una etapa de la casa: con sus alas si es de patio en esa etapa; si no, el de siempre. */
function planDeEtapa(casa, etapa, { marco, libres, lleno, alas, crujia }) {
  const comun = {
    ancho: marco.ancho, fondo: marco.fondo, estilo: etapa.estilo, pisos: etapa.pisos, semilla: casa.semilla, nace: etapa.nace,
    conAlero: etapa.conAlero, conPretil: etapa.conPretil,
  }
  const plan = alas?.length ? planDeAlas({ ...comun, alas }) : planDeTecho({ ...comun, libres, lleno, crujia })
  // el alero no pasa el tope de la casa: en una calle angosta de 1772 entraría en la calzada (T33j.6f)
  return plan.alero > casa.vuelo ? { ...plan, alero: casa.vuelo } : plan
}

/** El lote con que se levanta una etapa: el de las alas si en ella la casa es de patio; si no, el de la huella entera. */
const loteDeEtapa = (casa, etapa, lote) => (lote.entero && !esDePatio(etapa.estilo, casa.semilla, etapa.nace) ? lote.entero : lote)

/**
 * Lo que no depende de qué casas se levantan: las casas leídas del pak y los dos índices espaciales con que
 * cada una mira a sus vecinas. Se hace una vez y sirve para levantar la ciudad entera o por partes (extruirCasas).
 */
export function prepararCasas(datos, coords, { tolerancia = TOLERANCIA_HUELLA_M } = {}) {
  const casas = leerCasas(datos, coords, tolerancia)
  // las casas que mueren (las de la fundación) se enciman con las que vienen después: no cuentan como vecinas
  const indice = crearIndice(casas.map((c) => (c.muere === 0 ? c.huella : null)))
  // todas las casas, para ver qué lados de un marco están libres de casas de su época (T33j.6h)
  const todas = crearIndice(casas.map((c) => c.huella))
  return { casas, indice, todas }
}

/**
 * Levanta las casas de `preparado` (prepararCasas) y devuelve arrays planos (posiciones, normales, info, vidas,
 * anclas, paredes, cubiertas, historias, indices). `numeros`: cuáles (por su número en el pak; todas si falta),
 * en ese orden. `quiere(tramo)`: de cada casa, solo los tramos de épocas ({ nace, muere }) para los que da true.
 */
export function extruirCasas({ casas, indice, todas }, { numeros = null, quiere = null } = {}) {
  // ¿la casa n vive en algún momento del tramo de épocas [desde, hasta)? (sin contar las épocas que un hito le
  // tapa: donde el hito está en pie, la casa no es vecina de nadie)
  const viveEn = (n, desde, hasta) => enPieEntre(casas[n], desde, hasta)
  // Las épocas en que la casa n aparece o desaparece: su nace y su muere y, si un hito le dejó un hueco, también
  // los bordes del hueco. Sin ellos, un tramo que cruza el hueco la daría por presente todo el rato y la vecina
  // se quedaría sin volar el alero justo donde no hay nadie (#466).
  const bordesDe = (n) => {
    const casa = casas[n]
    if (!casa.hueco) return [casa.nace, casa.muere]
    return tramosDeVida(casa.nace, casa.muere, casa.hueco).flatMap(({ nace, muere }) => [nace, muere])
  }
  // las casas de la fundación (nacen en la época 0 y mueren) se enciman con lo que viene después: no son vecinas;
  // las demás cuentan en el tramo en que conviven (revisión de #147)
  const cuentaComoVecina = (n) => !(casas[n].nace === 0 && casas[n].muere > 0)
  const cuales = numeros ?? casas.map((_, n) => n)
  const b = crearBuferes(Math.max(64, cuales.length * VERTICES_POR_CASA))
  // qué puntos alrededor de la huella (a 0,1 y 0,8 m de cada lado, a lo largo) están ocupados por las casas que
  // cuenta(n) deja: el entorno donde puede ir un alero, como una cadena para comparar tramos de épocas
  const entorno = (casa, numero, cuenta) => {
    const h = casa.huella
    const giro = areaConSigno(h) > 0 ? 1 : -1
    let firma = ''
    for (let k = 0; k < h.length; k++) {
      const [p, q] = [h[k], h[(k + 1) % h.length]]
      const largo = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
      const n = [((q[1] - p[1]) / largo) * giro, (-(q[0] - p[0]) / largo) * giro]   // hacia afuera
      for (const t of [0.1, 0.5, 0.9]) {
        for (const d of [0.1, 0.8]) {
          firma += todas.ocupado(p[0] + (q[0] - p[0]) * t + n[0] * d, p[1] + (q[1] - p[1]) * t + n[1] * d, numero, cuenta) ? '1' : '0'
        }
      }
    }
    return firma
  }
  for (const numero of cuales) {
    const casa = casas[numero]
    if (!casa.huella) continue
    // las vecinas que pueden quedar donde iría un alero, y las épocas en que nacen o mueren: cada etapa se parte ahí,
    // para que la casa vuele donde, en ese tramo de épocas, no hay otra (revisión de #147)
    const xs = casa.huella.map((p) => p[0]), zs = casa.huella.map((p) => p[1])
    const vecinas = [...todas.cerca(Math.min(...xs) - CERCA_M, Math.min(...zs) - CERCA_M, Math.max(...xs) + CERCA_M, Math.max(...zs) + CERCA_M)]
      .filter((n) => n !== numero && cuentaComoVecina(n))
    for (const etapa of casa.etapas) {
      const fin = etapa.muere || Infinity
      const cortes = new Set([etapa.nace])
      for (const n of vecinas) for (const e of bordesDe(n)) if (e > etapa.nace && e < fin) cortes.add(e)
      // un corte solo cuenta si cambia lo que hay alrededor de la casa (los puntos donde iría un alero): los tramos
      // seguidos con el mismo entorno se juntan y no duplican geometría
      const ordenados = [...cortes].sort((a, b) => a - b)
      const firmas = ordenados.map((desde, k) => entorno(casa, numero, (n) => viveEn(n, desde, ordenados[k + 1] ?? fin) && cuentaComoVecina(n)))
      const bordes = ordenados.filter((_, k) => k === 0 || firmas[k] !== firmas[k - 1])
      bordes.forEach((desde, k) => {
        const hasta = bordes[k + 1] ?? fin
        const cuenta = (n) => viveEn(n, desde, hasta) && cuentaComoVecina(n)
        const lote = proyectar(casa, numero, indice, { indice: todas, numero, cuenta })
        const suyo = lote && loteDeEtapa(casa, etapa, lote)
        if (!suyo) return
        const tramo = { ...etapa, nace: desde, muere: hasta === Infinity ? 0 : hasta }
        if (quiere && !quiere(tramo)) return
        const { origen: o, eu, ev } = suyo.marco
        // otra casa del tramo en un punto del marco del lote: ahí no vuela el alero (T33j.6h)
        const ocupado = (u, v) => todas.ocupado(o[0] + u * eu[0] + v * ev[0], o[1] + u * eu[1] + v * ev[1], numero, cuenta)
        alzarCasa({ anillo: suyo.anillo, plan: planDeEtapa(casa, tramo, suyo), libres: suyo.libres, ocupado }, escritor(b, casa, tramo, suyo.marco))
      })
    }
  }

  const salida = {}
  for (const [nombre, tamaño] of Object.entries(CAMPOS)) salida[nombre] = b[nombre].slice(0, b.vertices * tamaño)
  const indices = b.indices.subarray(0, b.triangulos * 3)
  return { ...salida, indices: b.vertices > 65535 ? indices.slice() : new Uint16Array(indices) }
}

/** Las casas del pak, levantadas todas de una vez. */
export function extruirTechos(datos, coords, opciones) {
  return extruirCasas(prepararCasas(datos, coords, opciones))
}

const MAX_I16 = 32767

/**
 * Las anclas (metros del mundo) como desplazamiento desde cada vértice, en pasos de pasoDeAncla(paso)
 * (src/ancla.js). `null` si alguna no cabe en 16 bits con ese paso.
 */
function anclasRelativas(anclas, { enteros, finos, origen, paso }) {
  const destino = new Int16Array(anclas.length)
  const pasoAncla = pasoDeAncla(paso)
  // un ancla que no es un número no cabe con ningún paso: es un dato roto, y se dice
  if (!anclas.every(Number.isFinite)) throw new Error('ciudad: hay un ancla que no es un número')
  for (let k = 0; k < anclas.length / 2; k++) {
    for (const [c, eje] of [[0, 0], [1, 2]]) {
      // desde el vértice como queda en la GPU (src/posicion-compacta.js), no desde el original
      const vertice = origen[eje] + (enteros[k * 3 + eje] + finos[k * 3 + eje] / FINOS_POR_PASO) * paso
      const pasos = Math.round((anclas[k * 2 + c] - vertice) / pasoAncla)
      if (Math.abs(pasos) > MAX_I16) return null
      destino[k * 2 + c] = pasos
    }
  }
  return destino
}

/** Los atributos de la geometría: de qué array de extruirCasas sale cada uno, cuántos números por vértice y su tipo. */
export const ATRIBUTOS = Object.freeze({
  // en enteros desde el origen de la baldosa, y su fracción en un byte por eje (src/posicion-compacta.js): la
  // malla lleva el origen y el paso
  position: { campo: 'posiciones', n: 3, Tipo: Int16Array, compacta: 'enteros' },
  aFino: { campo: 'posiciones', n: 3, Tipo: Uint8Array, compacta: 'finos' },
  // las normales en un byte por componente y la vida en bytes: son millones de vértices
  normal: { campo: 'normales', n: 3, Tipo: Int8Array, normalizado: true },
  // aInfo.w conserva los pisos en el byte bajo y guarda la reforma de 1946 en el alto (0 si falta).
  // aInfo.z: 4 bits de estilo, 4 de cubierta, 8 de paleta.
  // distancia a la plaza (en metros enteros: de ella sale cuándo pasa la ola), semilla (16 bits), estilo y pisos
  aInfo: { campo: 'info', n: 4, Tipo: Uint16Array },
  aVida: { campo: 'vidas', n: 2, Tipo: Uint8Array },
  // (relativa al vértice, en pasos de pasoDeAncla: anclasRelativas)
  aAncla: { campo: 'anclas', n: 2, Tipo: Int16Array, relativa: true },
  // (aPared y aTecho quedan en Float32: el shader sortea los vanos y las tejas con el largo de la pared y del
  // faldón, y redondearlos, por ejemplo a medios floats, cambia el sorteo: salen otras fachadas)
  aPared: { campo: 'paredes', n: 3, Tipo: Float32Array },
  aTecho: { campo: 'cubiertas', n: 3, Tipo: Float32Array },
  aHistoria: { campo: 'historias', n: 2, Tipo: Float32Array },
})

/** La esfera que envuelve los puntos, como la de three.js: el centro de su caja y el radio hasta el más lejano. */
export function esferaDe(posiciones) {
  if (!posiciones.length) return { centro: [0, 0, 0], radio: 0 }
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]
  for (let k = 0; k < posiciones.length; k++) {
    const v = posiciones[k]
    if (v < min[k % 3]) min[k % 3] = v
    if (v > max[k % 3]) max[k % 3] = v
  }
  const centro = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2]
  let lejos2 = 0
  for (let k = 0; k < posiciones.length; k += 3) {
    const dx = posiciones[k] - centro[0], dy = posiciones[k + 1] - centro[1], dz = posiciones[k + 2] - centro[2]
    lejos2 = Math.max(lejos2, dx * dx + dy * dy + dz * dz)
  }
  return { centro, radio: Math.sqrt(lejos2) }
}

/**
 * Lo que da extruirCasas, listo para la GPU: cada atributo en su tipo final (ATRIBUTOS), los índices y la esfera
 * que lo envuelve. Es lo que viaja del worker a la página: solo arrays tipados y números.
 */
export function paqueteDeGeometria(crudo) {
  const atributos = {}
  // el paso que le alcanza a la posición casi siempre le alcanza al ancla; si una casa enorme no cabe, se dobla
  // hasta que quepa (el alcance del ancla crece con él) en vez de dejar la baldosa sin cargar
  let compacta = compactarPosiciones(crudo.posiciones)
  let anclas = anclasRelativas(crudo.anclas, compacta)
  while (!anclas) {
    compacta = compactarPosiciones(crudo.posiciones, { pasoMinimo: compacta.paso * 2 })
    anclas = anclasRelativas(crudo.anclas, compacta)
  }
  for (const [nombre, { campo, Tipo, normalizado, relativa, compacta: esPosicion }] of Object.entries(ATRIBUTOS)) {
    const origen = crudo[campo]
    if (esPosicion) { atributos[nombre] = compacta[esPosicion]; continue }
    // El tipo de cubierta cabe en cuatro bits. Los tres valores que
    // determinan el dibujo de las tejas siguen siendo Float32 exactos.
    if (nombre === 'aTecho') {
      const techo = new Float32Array(origen.length / 4 * 3)
      for (let i = 0, j = 0; i < origen.length; i += 4) {
        techo[j++] = origen[i]
        techo[j++] = origen[i+1]
        techo[j++] = origen[i+2]
        atributos.aInfo[i+2] |= origen[i+3] << 4
      }
      atributos.aTecho = techo
      continue
    }
    if (Tipo === Float32Array) { atributos[nombre] = origen; continue }
    if (relativa) { atributos[nombre] = anclas; continue }
    const destino = new Tipo(origen.length)
    if (normalizado) for (let k = 0; k < origen.length; k++) destino[k] = Math.round(origen[k] * 127)
    else for (let k = 0; k < origen.length; k++) destino[k] = Math.round(origen[k])
    atributos[nombre] = destino
  }
  return { atributos, indices: crudo.indices, esfera: esferaDe(crudo.posiciones), origen: compacta.origen, paso: compacta.paso }
}

/** Los búferes de un paquete, para transferirlos sin copia (postMessage). */
export const transferiblesDe = ({ atributos, indices }) => [...Object.values(atributos), indices].map((a) => a.buffer)
