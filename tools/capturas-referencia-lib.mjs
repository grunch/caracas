/**
 * Las capturas de referencia (#824, T82.G00.5 del proyecto #819): cámaras fijas (aérea, oblicua, intermedia y a pie)
 * sobre escenas fijas, por época y modo, con un manifiesto que guarda todo lo que hace falta para repetir la toma y
 * compararla. Este módulo es la cuenta pura; el navegador lo maneja tests/e2e/capturas-referencia-pagina.mjs y el
 * guion es tests/e2e/capturas-referencia.mjs. G00.6 (#825) mide el rendimiento con estas mismas cámaras: la API
 * pública es CAMARAS, ESCENAS, resolverEscena, vistaDeCamara y planDeTomas.
 *
 * Mundo en metros con la Plaza Bolívar en el origen (src/coords.js). La cámara orbital del mapa (src/camara.js)
 * mira en la dirección (−sen yaw, −cos yaw): yaw 0 mira al norte (−z).
 */

/** Las épocas de la línea de tiempo (src/epocas.js: 1578, índice 0, no tiene botón). */
export const EPOCAS = Object.freeze([
  { indice: 1, año: 1772 }, { indice: 2, año: 1843 }, { indice: 3, año: 1889 },
  { indice: 4, año: 1911 }, { indice: 5, año: 1936 }, { indice: 6, año: 1946 },
].map(Object.freeze))

export const MODOS = Object.freeze(['tinta', 'color', 'hoy'])

/** El parámetro de la URL que fuerza cada perfil de calidad (src/calidad.js: ?pesado impide liviano y mínimo). */
export const PERFILES = Object.freeze({ completo: 'pesado', liviano: 'liviano', minimo: 'minimo' })

/**
 * Las cuatro cámaras. Orbitales: distancia al objetivo (m) e inclinación (rad; π/2 es cenital). La intermedia queda
 * por encima de los 12 m que deja la cámara del mapa. A pie: el modo a pie del sitio (src/a-pie-modo.js, ojos a
 * 1,6 m y FOV 60), parado a `alejamiento` metros de la esquina de la escena, o detrás del objetivo si no tiene.
 */
export const CAMARAS = Object.freeze({
  aerea: Object.freeze({ tipo: 'orbital', dist: 600, pitch: 1.45 }),
  oblicua: Object.freeze({ tipo: 'orbital', dist: 420, pitch: 0.62 }),
  intermedia: Object.freeze({ tipo: 'orbital', dist: 160, pitch: 0.35 }),
  'a-pie': Object.freeze({ tipo: 'a-pie', alejamiento: 14 }),
})

/**
 * Las tres manzanas del piloto (src/detalle-colonial-plan.js, PILOTO_COLONIAL; píxeles del mosaico de 1936). Copiadas
 * porque el guion corre en Node y aquel módulo importa JSON; tests/unit/capturas-referencia.test.js comprueba que
 * son las mismas.
 */
export const MANZANAS_PILOTO = Object.freeze({
  'U1772-0080': [[8804.926, 7177.362], [8850.839, 6921.014], [9035.975, 6955.786], [8986.062, 7216.633]],
  'U1772-0095': [[9094.898, 6749.251], [9137.991, 6497.003], [9390.107, 6543.511], [9342.907, 6798.433]],
  'U1772-0205': [[8633.142, 6663.802], [8686.434, 6414.912], [8932.468, 6462.707], [8875.451, 6711.978]],
})

const DEL_REGISTRO_1772 = 'unidad del registro de 1772 (tools/geo/referencias/1772-unidades.json); el tejido sigue en ' +
  'las épocas siguientes (T82.5, T82.6): se captura en todas y la propia captura avisa si sale vacía'

/**
 * Las escenas. `manzana`: el objetivo es su centro y la esquina, la que mira a la plaza. `marca`: el lugar y la vida
 * salen de la marca (src/marcas-datos.js, con su fuente). `vida`: declarada. `ajustes`: cámaras con otros valores.
 * `sinCamaras`: las cámaras que la escena no tiene, con el motivo.
 */
export const ESCENAS = Object.freeze([
  { id: 'la-torre', nombre: 'La Torre (U1772-0095), frente a la Catedral', manzana: 'U1772-0095', vida: { nace: 1, muere: 0, fuente: DEL_REGISTRO_1772 } },
  { id: 'u1772-0080', nombre: 'Manzana U1772-0080, al sur de la plaza', manzana: 'U1772-0080', vida: { nace: 1, muere: 0, fuente: DEL_REGISTRO_1772 } },
  { id: 'u1772-0205', nombre: 'Manzana U1772-0205, al noroeste de la plaza', manzana: 'U1772-0205', vida: { nace: 1, muere: 0, fuente: DEL_REGISTRO_1772 } },
  { id: 'plaza-bolivar', nombre: 'Plaza Bolívar, mirando a la Catedral', marca: 'plaza-bolivar', yaw: -Math.PI / 2 },
  {
    id: 'valle', nombre: 'El valle y el Ávila', objetivo: { x: 0, z: 0 }, yaw: 0,
    vida: { nace: 1, muere: 0, fuente: 'el relieve del valle (datos/relieve.bin) es el mismo en todas las épocas' },
    ajustes: { aerea: { dist: 9000, pitch: 1.5 }, oblicua: { dist: 7000, pitch: 0.8 }, intermedia: { dist: 1500, pitch: 0.8 } },
    sinCamaras: { 'a-pie': 'el valle no se ve a pie: lo cubre la toma a pie de la Plaza Bolívar' },
  },
  { id: 'la-pastora', nombre: 'La Pastora', marca: 'la-pastora', yaw: 0 },
  { id: 'el-paraiso', nombre: 'El Paraíso', marca: 'el-paraiso', yaw: 0 },
  { id: 'cano-amarillo', nombre: 'Estación de Caño Amarillo', marca: 'cano-amarillo', yaw: 0 },
  { id: 'puente-hierro', nombre: 'Puente de Hierro sobre el Guaire', marca: 'puente-hierro', yaw: 0 },
].map(Object.freeze))

/** Por dónde se empieza (#824). */
export const PRIORITARIAS = Object.freeze(['la-torre', 'u1772-0080', 'u1772-0205'])

/** La matriz de regresión de #819: qué escenas la cubren, o por qué las cámaras fijas no pueden. */
export const MATRIZ = Object.freeze([
  { fila: 'Valle, Ávila y Plaza Bolívar', escenas: ['valle', 'plaza-bolivar'] },
  { fila: 'La Torre, calle residencial y patio colonial', escenas: ['la-torre', 'u1772-0080', 'u1772-0205'] },
  { fila: 'La Pastora y El Paraíso', escenas: ['la-pastora', 'el-paraiso'] },
  { fila: 'Estaciones, vías, Guaire y puentes', escenas: ['cano-amarillo', 'puente-hierro'] },
  { fila: 'A pie, manejar, volar y recorrer', escenas: [], noCubierto: 'son recorridos, no escenas: la cámara a pie de cada escena es la toma fija de «a pie»; manejar, volar y el movimiento los prueban sus E2E' },
  { fila: 'Tinta, color, Hoy y línea de tiempo', escenas: [], noCubierto: 'no es una escena: cada toma va en el modo (--modos tinta,color,hoy) y la época (--años) que se pidan' },
  { fila: 'Carga lenta, sin recurso, pérdida de contexto', escenas: [], noCubierto: 'sin recurso: --sin-recurso marca la toma como incompleta; carga lenta y pérdida de contexto quedan para G13.4' },
].map(Object.freeze))

const sumar = (a, f) => a.reduce((s, v) => s + f(v), 0)

/** El centroide del área de un polígono [[x, y], …]. */
export function centroide(poligono) {
  const aristas = poligono.map((p, i) => [p, poligono[(i + 1) % poligono.length]])
  const cruz = ([a, b]) => a[0] * b[1] - b[0] * a[1]
  const area = sumar(aristas, cruz) / 2
  const cx = sumar(aristas, (ar) => (ar[0][0] + ar[1][0]) * cruz(ar)) / (6 * area)
  const cy = sumar(aristas, (ar) => (ar[0][1] + ar[1][1]) * cruz(ar)) / (6 * area)
  return [cx, cy]
}

/** El vértice del polígono más cercano a `punto`. */
export function esquinaMasCercana(poligono, [x, y]) {
  return poligono.reduce((mejor, p) => (Math.hypot(p[0] - x, p[1] - y) < Math.hypot(mejor[0] - x, mejor[1] - y) ? p : mejor))
}

/** El yaw de la cámara orbital que, desde `desde`, mira hacia `hacia` (puntos {x, z} del mundo). */
export const yawHacia = (desde, hacia) => Math.atan2(-(hacia.x - desde.x), -(hacia.z - desde.z))

/** La escena con su objetivo, su esquina (si es una manzana), su yaw y su vida, en el mundo. */
export function resolverEscena(escena, { aMundo, marcas = [] }) {
  if (escena.manzana) {
    const poligono = MANZANAS_PILOTO[escena.manzana]
    if (!poligono) throw new Error(`escena ${escena.id}: manzana desconocida ${escena.manzana}`)
    const objetivo = aMundo(...centroide(poligono))
    const esquinas = poligono.map(([px, py]) => aMundo(px, py))
    const esquina = esquinas.reduce((m, p) => (Math.hypot(p.x, p.z) < Math.hypot(m.x, m.z) ? p : m)) // la que mira a la plaza
    return Object.freeze({ ...escena, objetivo, esquina, yaw: yawHacia(esquina, objetivo) })
  }
  if (escena.marca) {
    const m = marcas.find((k) => k.id === escena.marca)
    if (!m) throw new Error(`escena ${escena.id}: no está la marca ${escena.marca}`)
    const vida = { nace: m.nace, muere: m.muere ?? 0, fuente: `marca ${m.id} (src/marcas-datos.js): ${m.fuente ?? 'sin fuente'}` }
    return Object.freeze({ ...escena, objetivo: { x: m.x, z: m.z }, yaw: escena.yaw ?? 0, vida })
  }
  return Object.freeze({ ...escena, yaw: escena.yaw ?? 0 })
}

/** La vista de una cámara sobre una escena resuelta: orbital { x, z, dist, yaw, pitch }; a pie { x, z, yaw }. */
export function vistaDeCamara(escena, nombre) {
  const base = CAMARAS[nombre]
  if (!base) throw new Error(`cámara desconocida: ${nombre} (hay ${Object.keys(CAMARAS).join(', ')})`)
  const camara = { ...base, ...escena.ajustes?.[nombre] }
  const { objetivo } = escena
  if (camara.tipo === 'orbital') return { x: objetivo.x, z: objetivo.z, dist: camara.dist, yaw: escena.yaw, pitch: camara.pitch }
  if (escena.esquina) {
    const { esquina } = escena
    const largo = Math.hypot(esquina.x - objetivo.x, esquina.z - objetivo.z)
    const pie = {
      x: esquina.x + ((esquina.x - objetivo.x) / largo) * camara.alejamiento,
      z: esquina.z + ((esquina.z - objetivo.z) / largo) * camara.alejamiento,
    }
    return { ...pie, yaw: yawHacia(pie, objetivo) }
  }
  // detrás del objetivo: la mirada va hacia (−sen yaw, −cos yaw)
  return {
    x: objetivo.x + Math.sin(escena.yaw) * camara.alejamiento,
    z: objetivo.z + Math.cos(escena.yaw) * camara.alejamiento,
    yaw: escena.yaw,
  }
}

/** Si lo que tiene vida { nace, muere } está en pie en la época `e` (como visibleEn de src/epocas.js). */
export const existeEn = ({ nace, muere }, e) => nace <= e && (muere === 0 || e < muere)

export const nombreDeArchivo = ({ epoca, modo, escena, camara }) => `${epoca.año}-${modo}-${escena}-${camara}.png`

const añoDeIndice = (i) => EPOCAS.find((e) => e.indice === i)?.año ?? `la época ${i}`

function motivoDeAusencia(escena, camara, epoca) {
  if (escena.sinCamaras?.[camara]) return escena.sinCamaras[camara]
  const { nace, muere, fuente } = escena.vida
  if (existeEn(escena.vida, epoca.indice)) return null
  const cuando = epoca.indice < nace ? `nace en ${añoDeIndice(nace)}` : `ya no está desde ${añoDeIndice(muere)}`
  return `${escena.nombre} no existe en ${epoca.año}: ${cuando} (${fuente})`
}

/** Las tomas, en orden de modo, época, escena y cámara: cada una con `existe` y, si no, su `motivo`. */
export function planDeTomas({ escenas, camaras, epocas, modos }) {
  return modos.flatMap((modo) => epocas.flatMap((epoca) => escenas.flatMap((escena) => camaras.map((camara) => {
    const motivo = motivoDeAusencia(escena, camara, epoca)
    const toma = { escena: escena.id, camara, modo, epoca }
    const archivo = nombreDeArchivo(toma)
    const base = { ...toma, id: archivo.replace(/\.png$/, ''), archivo }
    return Object.freeze(motivo ? { ...base, existe: false, motivo } : { ...base, existe: true, vista: vistaDeCamara(escena, camara) })
  }))))
}

const OPCIONES = Object.freeze({
  '--url': 'url', '--carpeta': 'carpeta', '--escenas': 'escenas', '--camaras': 'camaras', '--años': 'años',
  '--modos': 'modos', '--ancho': 'ancho', '--alto': 'alto', '--perfil': 'perfil', '--semilla': 'semilla',
  '--sin-recurso': 'sinRecurso', '--parametros': 'parametros',
})
const BANDERAS = Object.freeze({ '--gpu': 'gpu', '--interfaz': 'interfaz' })

function lista(texto, validos, que) {
  const pedidos = texto.split(',').map((s) => s.trim()).filter(Boolean)
  const malos = pedidos.filter((p) => !validos.includes(p))
  if (malos.length) throw new Error(`${que} desconocid${que.endsWith('s') ? 'os' : 'o'}: ${malos.join(', ')} (hay ${validos.join(', ')})`)
  return pedidos
}

function entero(texto, que, minimo) {
  const n = Number(texto)
  if (!Number.isInteger(n) || n < minimo) throw new Error(`${que}: «${texto}» no es un entero ≥ ${minimo}`)
  return n
}

/** Las opciones del guion. Lo desconocido es un error: nunca se captura otra cosa que lo pedido. */
export function leerArgumentos(argv) {
  const crudo = { sinRecurso: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (BANDERAS[a]) { crudo[BANDERAS[a]] = true; continue }
    if (!OPCIONES[a]) throw new Error(`opción desconocida: ${a}`)
    if (i + 1 >= argv.length) throw new Error(`${a} necesita un valor`)
    const v = argv[++i]
    if (OPCIONES[a] === 'sinRecurso') crudo.sinRecurso = [...crudo.sinRecurso, v]
    else crudo[OPCIONES[a]] = v
  }
  const ids = ESCENAS.map((e) => e.id)
  const años = EPOCAS.map((e) => String(e.año))
  return Object.freeze({
    url: crudo.url ?? 'http://localhost:5199/',
    carpeta: crudo.carpeta ?? 'test-results/capturas-referencia',
    escenas: crudo.escenas === 'todas' ? ids : crudo.escenas ? lista(crudo.escenas, ids, 'escenas') : [...PRIORITARIAS],
    camaras: crudo.camaras ? lista(crudo.camaras, Object.keys(CAMARAS), 'cámaras') : Object.keys(CAMARAS),
    años: (crudo.años ? lista(crudo.años, años, 'años') : años).map(Number),
    modos: crudo.modos ? lista(crudo.modos, MODOS, 'modos') : ['color'],
    ancho: crudo.ancho ? entero(crudo.ancho, 'ancho', 1) : 1280,
    alto: crudo.alto ? entero(crudo.alto, 'alto', 1) : 800,
    perfil: crudo.perfil ? lista(crudo.perfil, Object.keys(PERFILES), 'perfil')[0] : 'completo',
    semilla: crudo.semilla ? entero(crudo.semilla, 'semilla', 0) : 1,
    gpu: Boolean(crudo.gpu),
    interfaz: Boolean(crudo.interfaz),
    sinRecurso: crudo.sinRecurso,
    parametros: crudo.parametros ?? '',
  })
}

/** La URL de las tomas: sin intro, quieta (?capture), con los planos de época, sin service worker y con el perfil fijo. */
export const parametrosDeUrl = ({ perfil, parametros = '' }) =>
  `?capture&sinintro&planos&sinsw&${PERFILES[perfil]}${parametros ? `&${parametros}` : ''}`

/** mulberry32: la serie de Math.random de la página, fija para una semilla. */
export function crearAleatorio(semilla) {
  let s = semilla >>> 0
  return function aleatorio() {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** El guion que se inyecta antes que el sitio (addInitScript): Math.random con la serie de la semilla. */
export const guionDeSemilla = (semilla) => `window.Math.random = (${crearAleatorio.toString()})(${Number(semilla)})`

/** Umbrales de «escena vacía»: casi toda la imagen de un color, o sin variación. */
export const UMBRAL_VACIA = Object.freeze({ fraccionDominante: 0.97, desviacion: 4 })
const CUANTO = 16 // los colores se agrupan de a 16 niveles por canal para buscar el dominante

/** Media, desviación (de la luminancia) y fracción del color dominante de una imagen RGBA. */
export function estadisticasDeImagen(datos) {
  const n = datos.length / 4
  const cuenta = new Map()
  let suma = 0
  let suma2 = 0
  for (let i = 0; i < datos.length; i += 4) {
    const l = 0.2126 * datos[i] + 0.7152 * datos[i + 1] + 0.0722 * datos[i + 2]
    suma += l
    suma2 += l * l
    const clave = ((datos[i] / CUANTO) | 0) * 256 + ((datos[i + 1] / CUANTO) | 0) * 16 + ((datos[i + 2] / CUANTO) | 0)
    cuenta.set(clave, (cuenta.get(clave) ?? 0) + 1)
  }
  const media = suma / n
  const desviacion = Math.sqrt(Math.max(0, suma2 / n - media * media))
  const fraccionDominante = Math.max(...cuenta.values()) / n
  const vacia = fraccionDominante >= UMBRAL_VACIA.fraccionDominante || desviacion < UMBRAL_VACIA.desviacion
  return { media, desviacion, fraccionDominante, vacia }
}

/** Los avisos de una toma: incompleta (recurso ausente, carga u ola sin terminar) o vacía. */
export function avisosDeToma({ carga, imagen }) {
  const incompleta = (detalle) => ({ tipo: 'incompleta', detalle })
  return [
    ...Object.entries({
      listo: 'el visor no está listo', hitos: 'faltan los hitos', arboles: 'faltan los árboles',
      planoAlDia: 'falta el nivel solicitado del plano', planoCorrecto: 'falta el plano de la época',
      estable: 'la carga no se estabilizó a tiempo',
    }).filter(([k]) => carga[k] === false).map(([, mensaje]) => incompleta(mensaje)),
    ...carga.fallidos.map((f) => incompleta(`recurso ausente: ${f}`)),
    ...(carga.pendientes > 0 ? [incompleta(`${carga.pendientes} pedidos sin terminar`)] : []),
    ...(!carga.casasListas ? [incompleta('las casas no terminaron de llegar')] : []),
    ...(!carga.olaTerminada ? [incompleta('la ola no terminó')] : []),
    ...(imagen.vacia ? [{ tipo: 'vacia', detalle: `escena vacía: ${Math.round((imagen.fraccionDominante ?? 1) * 100)} % de un color` }] : []),
  ]
}

/** La entrada de una toma capturada. La época que el sitio tiene puesta tiene que ser la de la toma. */
export function entradaDeManifiesto({ toma, estado, carga, imagen, semilla }) {
  if (estado.epoca !== toma.epoca.indice) {
    throw new Error(`la toma ${toma.id} es de ${toma.epoca.año} y el sitio tiene puesta ${añoDeIndice(estado.epoca)}`)
  }
  return {
    id: toma.id, archivo: toma.archivo, existe: true, escena: toma.escena, camara: toma.camara, vista: toma.vista,
    plano: estado.plano, posicion: estado.posicion, objetivo: estado.objetivo, fov: estado.fov, resolucion: estado.resolucion,
    perfil: estado.perfil, modo: toma.modo, epoca: toma.epoca, semilla, aPie: estado.aPie ?? null,
    carga, imagen, avisos: avisosDeToma({ carga, imagen }),
  }
}

/** La entrada de una toma que existe pero no se pudo capturar (el sitio no puso su época, por ejemplo): sin imagen. */
export const entradaFallida = ({ toma, error, carga = null }) => ({
  id: toma.id, archivo: null, existe: true, escena: toma.escena, camara: toma.camara, vista: toma.vista, modo: toma.modo,
  epoca: toma.epoca, carga,
  avisos: [
    { tipo: 'incompleta', detalle: `no se pudo capturar: ${error}` },
    ...(carga?.fallidos ?? []).map((f) => ({ tipo: 'incompleta', detalle: `recurso ausente: ${f}` })),
  ],
})

/** El manifiesto de una corrida, con el resumen de lo capturado y sus avisos. */
export function armarManifiesto({ meta, tomas }) {
  const existen = tomas.filter((t) => t.existe)
  const con = (tipo) => existen.filter((t) => t.avisos.some((a) => a.tipo === tipo)).length
  return {
    version: 1, ...meta, tomas,
    resumen: {
      tomas: tomas.length, capturadas: existen.filter((t) => t.archivo).length, noAplica: tomas.length - existen.length,
      vacias: con('vacia'), incompletas: con('incompleta'),
    },
  }
}

/** Lo que tiene que repetirse entre dos corridas idénticas (no los tiempos ni la fecha). */
const CAMPOS_FIJOS = Object.freeze(['existe', 'vista', 'plano', 'posicion', 'objetivo', 'fov', 'resolucion', 'perfil', 'modo', 'epoca', 'semilla', 'aPie'])

const igual = (a, b) => {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-6
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const claves = new Set([...Object.keys(a), ...Object.keys(b)])
    return [...claves].every((k) => igual(a[k], b[k]))
  }
  return a === b
}

/** Las diferencias de parámetros entre dos manifiestos, toma por toma: [{ id, campo, a, b }]. */
export function compararManifiestos(a, b) {
  const deB = new Map(b.tomas.map((t) => [t.id, t]))
  const deA = new Map(a.tomas.map((t) => [t.id, t]))
  const faltan = (x, y, lado) => [...x.keys()].filter((id) => !y.has(id))
    .map((id) => ({ id, campo: 'toma', a: lado === 'a' ? 'presente' : 'ausente', b: lado === 'a' ? 'ausente' : 'presente' }))
  const distintas = a.tomas.filter((t) => deB.has(t.id)).flatMap((t) => CAMPOS_FIJOS
    .filter((c) => !igual(t[c], deB.get(t.id)[c])).map((c) => ({ id: t.id, campo: c, a: t[c], b: deB.get(t.id)[c] })))
  return [...faltan(deA, deB, 'a'), ...faltan(deB, deA, 'b'), ...distintas]
}

/** Píxel a píxel (RGBA): cuántos difieren en algún canal más que `tolerancia` (0–255). */
export function compararPixeles(a, b, { tolerancia = 0 } = {}) {
  if (a.length !== b.length) throw new Error(`las imágenes no tienen el mismo tamaño (${a.length / 4} y ${b.length / 4} píxeles)`)
  let distintos = 0
  let maxDiferencia = 0
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]), Math.abs(a[i + 3] - b[i + 3]))
    maxDiferencia = Math.max(maxDiferencia, d)
    if (d > tolerancia) distintos++
  }
  return { iguales: distintos === 0, distintos, fraccion: distintos / (a.length / 4), maxDiferencia }
}
