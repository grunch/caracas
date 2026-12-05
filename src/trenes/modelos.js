/**
 * Los modelos de los trenes (#554, T82.TREN.4): geometría hecha en código, de bajo detalle, una por tipo de vehículo
 * (locomotora, ténder, coche) y línea. Cada tren es «estándar de su época», como decidió el dueño en #554 («Cómo se
 * ve cada tren»), y no copia ninguna locomotora concreta ni usa imágenes:
 *   - La Guaira–Caracas: locomotora tanque inglesa chica de los años 1880, sin ténder, con chimenea alta y cabina
 *     abierta, y coches cortos de madera con techo curvo.
 *   - Central: también tanque, pero con el tanque montado sobre la caldera, más larga y baja, de otro color.
 *     Desde 1928 la línea va electrificada (ELECTRIFICACION): en 1936 y 1946 la tira una eléctrica genérica, de
 *     caja alargada con pantógrafo y sin chimenea, con proporciones de las de su época (la referencia es la figura
 *     6 de la FAC, un dibujo de Brown Boveri; no se copia ni se usa la imagen).
 *   - Gran Ferrocarril: alemán de los años 1890, con ténder, caldera larga y cabina cerrada, y coches largos de
 *     costados rectos sobre bogies.
 *
 * Cada vehículo va a lo largo de +x (el frente, donde avanza), centrado en x y z, con las ruedas sobre el riel
 * (y = 0). Su largo de tope a tope es el de src/trenes/movimiento.js (TRENES), y eso lo cuida un test. Medidas,
 * proporciones y colores son **ilustrativos**, sin fuente. Atributos: position, normal y aColor (color lineal).
 */
import { BoxGeometry, CylinderGeometry, PlaneGeometry, BufferAttribute, Color } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { TRENES } from './movimiento.js'

/** El tope de triángulos de un tren entero (locomotora, ténder y coches): «unos pocos miles» (#554). */
export const TOPE_TRIANGULOS_TREN = 5000

const congelar = (v) => (v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

/**
 * Colores (sRGB, en hexadecimal) y medidas de cada línea. Acordes al plano entintado del sitio: tonos apagados de
 * pintura de época, que en tinta salen rayados como los hitos oscuros.
 */
export const ESTILOS = congelar({
  nota: 'Colores, medidas y proporciones ilustrativos, sin fuente: un tren genérico de su época, no una locomotora concreta.',
  'la-guaira': {
    anchoM: 2.2,
    locomotora: { cuerpo: 0x34503a, negro: 0x1e1b18, rojo: 0x8a2f22, bronce: 0xa8843f },
    coche: { cuerpo: 0x74462a, techo: 0x5b544c, ventana: 0x231c16, bastidor: 0x1e1b18 },
    electrica: { cuerpo: 0x4f5843, techo: 0x5b544c, ventana: 0x231c16, negro: 0x1e1b18, rojo: 0x8a2f22 },
  },
  central: {
    anchoM: 2.3,
    locomotora: { cuerpo: 0x6a2a22, negro: 0x1e1b18, rojo: 0x8f6a2c, bronce: 0xb08c48 },
    coche: { cuerpo: 0x3f5a4a, techo: 0x4c4943, ventana: 0x1d1d18, bastidor: 0x1e1b18 },
  },
  'gran-ferrocarril': {
    anchoM: 2.8,
    locomotora: { cuerpo: 0x24221f, negro: 0x151312, rojo: 0x8e2a1f, bronce: 0x9c8a62 },
    tender: { cuerpo: 0x24221f, negro: 0x151312, rojo: 0x8e2a1f },
    coche: { cuerpo: 0x2f4a3b, techo: 0x55524b, ventana: 0x1b1a16, bastidor: 0x1e1b18 },
  },
})

/**
 * Desde qué año cada línea va eléctrica. Solo La Guaira–Caracas: «El servicio eléctrico en la línea comenzó a
 * operar el 9 abril 1928 y fue oficialmente inaugurado el 1 de mayo» (docs/evidencias/rieles.json, fuente «lcs»).
 * La referencia de proporciones de la eléctrica: la figura 6 de la FAC (dibujo de Brown Boveri).
 */
export const ELECTRIFICACION = congelar({
  'la-guaira': {
    año: 1928,
    fuente: 'https://web.archive.org/web/2025/http://www.tramz.com/ve/lc/lcs.html',
    referencia: 'https://fundaayc.com/2019/12/08/algo-mas-sobre-la-postal-no-190/',
  },
})

/** 'electrica' si la línea ya va electrificada en el año; si no, 'vapor'. */
export const traccion = (linea, año) => (año >= (ELECTRIFICACION[linea]?.año ?? Infinity) ? 'electrica' : 'vapor')

const LADOS_RUEDA = 10
const LADOS_CALDERA = 14

// --- piezas: cada una con su color, sin uv, lista para fusionar ---
function pintar(g, color) {
  g.deleteAttribute('uv')
  const c = new Color(color) // de sRGB al espacio lineal de trabajo
  const n = g.attributes.position.count
  const a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3)
  return g.setAttribute('aColor', new BufferAttribute(a, 3))
}
/** Una caja de largo (x) × alto (y) × ancho (z), centrada en (x, z) y con la base en y. */
const caja = (largo, alto, ancho, x, y, z, color) => pintar(new BoxGeometry(largo, alto, ancho).translate(x, y + alto / 2, z), color)
/** Un cilindro acostado a lo largo de x, con el eje en (y, z). */
const tubo = (radio, largo, x, y, z, color, lados = LADOS_CALDERA) =>
  pintar(new CylinderGeometry(radio, radio, largo, lados).rotateZ(Math.PI / 2).translate(x, y, z), color)
/** Un cilindro de pie, con la base en y (arriba, radio `rArriba`). */
const poste = (rArriba, rAbajo, alto, x, y, z, color, lados = LADOS_RUEDA) =>
  pintar(new CylinderGeometry(rArriba, rAbajo, alto, lados).translate(x, y + alto / 2, z), color)
/** Una rueda sobre el riel, en x y del lado z. */
const rueda = (radio, x, z, color) =>
  pintar(new CylinderGeometry(radio, radio, 0.12, LADOS_RUEDA).rotateX(Math.PI / 2).translate(x, radio, z), color)
/** Un par de ruedas (un eje), a los dos lados. */
const eje = (radio, x, trocha, color) => [rueda(radio, x, trocha / 2, color), rueda(radio, x, -trocha / 2, color)]
/** Un techo curvo: un arco de cilindro a lo largo de x, de ancho `ancho` y flecha `flecha`, con los aleros en y. */
function techoCurvo(largo, ancho, flecha, x, y, color) {
  const w = ancho / 2
  const r = (w * w + flecha * flecha) / (2 * flecha)
  const a = Math.asin(w / r)
  const g = new CylinderGeometry(r, r, largo, 8, 1, true, Math.PI / 2 - a, 2 * a).rotateZ(Math.PI / 2)
  return pintar(g.translate(x, y - r * Math.cos(a), 0), color)
}
/** Ventanas en fila a un lado (z), cada una un plano que mira hacia afuera. */
const ventanas = (n, ancho, alto, x0, x1, y, z, color) => Array.from({ length: n }, (_, k) => {
  const x = n === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * k) / (n - 1)
  return pintar(new PlaneGeometry(ancho, alto).rotateY(z > 0 ? 0 : Math.PI).translate(x, y + alto / 2, z), color)
})
/** Los topes de un extremo (sx = +1 adelante, −1 atrás), que marcan el largo del vehículo. */
const topes = (largo, sx, y, separacion, color) => [1, -1].map((sz) => caja(0.3, 0.22, 0.22, sx * (largo / 2 - 0.15), y, (sz * separacion) / 2, color))
/** Las vigas de testa de los dos extremos, detrás de los topes. */
const testas = (largo, ancho, y, color) => [1, -1].map((sx) => caja(0.16, 0.38, ancho, sx * (largo / 2 - 0.38), y, 0, color))

// --- los vehículos ---

/** La tanque de La Guaira: chica, tanques a los lados de la caldera, chimenea alta, cabina abierta y carbonera. */
function tanqueLaGuaira(L, ancho, c) {
  const trocha = ancho * 0.7
  return [
    caja(L - 0.8, 0.35, ancho * 0.82, 0, 0.55, 0, c.negro),
    ...testas(L, ancho * 0.9, 0.45, c.rojo),
    ...[1, -1].flatMap((sx) => topes(L, sx, 0.55, ancho * 0.6, c.negro)),
    ...[-1.35, 0, 1.35].flatMap((x) => eje(0.5, x, trocha, c.cuerpo)),
    tubo(0.62, 3.2, 0.9, 1.6, 0, c.cuerpo),
    tubo(0.65, 0.7, 2.7, 1.6, 0, c.negro),
    poste(0.2, 0.17, 1.3, 2.8, 2.15, 0, c.negro),
    poste(0.29, 0.2, 0.2, 2.8, 3.45, 0, c.negro),
    poste(0.22, 0.28, 0.45, 1.0, 2.15, 0, c.bronce),
    ...[1, -1].map((s) => caja(2.4, 0.95, 0.36, 1.0, 0.9, s * (ancho / 2 - 0.18), c.cuerpo)),
    // la cabina abierta: frente con sus ventanillas, costados bajos, dos postes atrás y el techo curvo
    caja(0.1, 1.5, ancho * 0.95, -0.85, 0.9, 0, c.cuerpo),
    ...[1, -1].map((s) => caja(1.4, 0.65, 0.06, -1.6, 0.9, s * (ancho / 2 - 0.08), c.cuerpo)),
    ...[1, -1].map((s) => caja(0.1, 1.5, 0.1, -2.3, 0.9, s * (ancho / 2 - 0.1), c.negro)),
    techoCurvo(1.75, ancho, 0.22, -1.55, 2.5, c.negro),
    caja(0.6, 0.95, ancho * 0.9, -2.65, 0.9, 0, c.cuerpo),
    caja(0.5, 0.14, ancho * 0.8, -2.65, 1.85, 0, c.negro),
  ]
}

/** La tanque del Central: el tanque montado sobre la caldera, larga y baja, chimenea corta con capuchón. */
function tanqueCentral(L, ancho, c) {
  const trocha = ancho * 0.68
  return [
    caja(L - 0.8, 0.32, ancho * 0.82, 0, 0.5, 0, c.negro),
    ...testas(L, ancho * 0.9, 0.42, c.negro),
    ...[1, -1].flatMap((sx) => topes(L, sx, 0.5, ancho * 0.6, c.negro)),
    ...[-1.6, -0.4, 0.8, 2.0].flatMap((x) => eje(0.44, x, trocha, c.negro)),
    tubo(0.55, 4.2, 0.7, 1.55, 0, c.negro),
    tubo(0.78, 2.6, 0.7, 1.8, 0, c.cuerpo),
    tubo(0.58, 0.6, 3.05, 1.55, 0, c.negro),
    poste(0.22, 0.22, 0.6, 3.1, 2.1, 0, c.negro),
    poste(0.36, 0.22, 0.32, 3.1, 2.7, 0, c.negro),
    poste(0.18, 0.24, 0.3, 2.25, 2.1, 0, c.bronce),
    // la cabina, con techo y costados enteros pero sin cerrar atrás; la carbonera detrás
    caja(1.5, 1.75, ancho * 0.95, -1.65, 0.82, 0, c.cuerpo),
    ...[1, -1].map((s) => caja(0.5, 0.5, 0.02, -1.55, 1.85, s * ancho * 0.48, c.negro)),
    techoCurvo(1.7, ancho, 0.16, -1.65, 2.6, c.negro),
    caja(0.7, 0.9, ancho * 0.9, -2.85, 0.82, 0, c.cuerpo),
  ]
}

/** La del Gran Ferrocarril: caldera larga, dos domos, cabina cerrada, bastidor rojo y bisel delantero. */
function locomotoraAlemana(L, ancho, c) {
  const trocha = ancho * 0.56
  return [
    caja(L - 0.8, 0.4, ancho * 0.6, 0, 0.7, 0, c.rojo),
    ...testas(L, ancho * 0.85, 0.6, c.rojo),
    ...[1, -1].flatMap((sx) => topes(L, sx, 0.72, ancho * 0.6, c.negro)),
    ...eje(0.45, 3.9, trocha, c.rojo),
    ...[-1.5, 0.15, 1.8].flatMap((x) => eje(0.75, x, trocha, c.rojo)),
    tubo(0.8, 5.4, 1.1, 2.05, 0, c.cuerpo),
    tubo(0.83, 1.0, 4.1, 2.05, 0, c.negro),
    poste(0.24, 0.22, 0.85, 4.2, 2.75, 0, c.negro),
    poste(0.34, 0.24, 0.24, 4.2, 3.6, 0, c.negro),
    ...[2.6, 0.2].map((x) => poste(0.24, 0.32, 0.55, x, 2.75, 0, c.cuerpo)),
    ...[1, -1].map((s) => caja(5.0, 0.06, 0.32, 1.4, 1.5, s * (ancho / 2 - 0.16), c.negro)),
    // la cabina cerrada, con ventanas a los lados y al frente
    caja(2.0, 2.2, ancho * 0.95, -3.0, 1.1, 0, c.cuerpo),
    ...[1, -1].flatMap((s) => ventanas(2, 0.5, 0.55, -3.5, -2.6, 2.3, s * ancho * 0.48, c.negro)),
    techoCurvo(2.3, ancho * 0.98, 0.22, -3.0, 3.3, c.negro),
  ]
}

function tenderAleman(L, ancho, c) {
  const trocha = ancho * 0.56
  return [
    caja(L - 0.8, 0.35, ancho * 0.6, 0, 0.62, 0, c.rojo),
    ...testas(L, ancho * 0.85, 0.55, c.rojo),
    ...[1, -1].flatMap((sx) => topes(L, sx, 0.66, ancho * 0.6, c.negro)),
    ...[-1.7, 0, 1.7].flatMap((x) => eje(0.48, x, trocha, c.rojo)),
    caja(L - 1.0, 1.5, ancho * 0.92, 0, 0.97, 0, c.cuerpo),
    caja(L - 1.6, 0.28, ancho * 0.8, 0.2, 2.47, 0, c.negro),
  ]
}

/**
 * La eléctrica de La Guaira (1928): bastidor sobre dos bogies, una caja de cabina alargada con los extremos
 * achaflanados, ventanas de frente y de costado, y el pantógrafo en el medio del techo.
 */
function electricaLaGuaira(L, ancho, c) {
  const trocha = ancho * 0.7
  const largo = L - 0.8
  const bogie = (x) => [caja(2.0, 0.28, ancho * 0.66, x, 0.4, 0, c.negro), ...[-0.65, 0.65].flatMap((d) => eje(0.42, x + d, trocha, c.negro))]
  const pantografo = [
    ...[1, -1].map((s) => caja(0.9, 0.05, 0.05, s * 0.3, 3.05, 0, c.negro)), // los brazos bajos, abiertos
    ...[1, -1].map((s) => pintar(new BoxGeometry(0.05, 0.75, 0.05).rotateZ(s * 0.65).translate(s * 0.22, 3.4, 0), c.negro)),
    caja(0.12, 0.05, 1.3, 0, 3.7, 0, c.negro), // el frotador, a lo ancho
    ...[1, -1].map((s) => caja(0.3, 0.12, 0.12, 0, 2.9, s * 0.45, c.negro)), // los aisladores
  ]
  return [
    caja(largo, 0.3, ancho * 0.86, 0, 0.72, 0, c.negro),
    ...testas(L, ancho * 0.9, 0.6, c.rojo),
    ...[1, -1].flatMap((sx) => topes(L, sx, 0.68, ancho * 0.6, c.negro)),
    ...bogie(-1.6), ...bogie(1.6),
    caja(largo - 1.2, 1.85, ancho * 0.94, 0, 1.02, 0, c.cuerpo),
    ...[1, -1].map((sx) => caja(0.5, 1.5, ancho * 0.8, sx * (largo / 2 - 0.35), 1.02, 0, c.cuerpo)), // los chaflanes
    techoCurvo(largo - 1.0, ancho * 0.94, 0.16, 0, 2.87, c.techo),
    ...[1, -1].flatMap((s) => ventanas(3, 0.5, 0.55, -1.4, 1.4, 1.95, s * ancho * 0.475, c.ventana)),
    ...[1, -1].flatMap((sx) => [0.35, -0.35].map((z) => pintar(new PlaneGeometry(0.45, 0.5).rotateY(sx * Math.PI / 2).translate(sx * (largo / 2 - 0.09), 2.0, z), c.ventana))),
    ...pantografo,
  ]
}

/** Un coche corto de dos ejes, de madera y techo curvo (La Guaira y el Central). */
function cocheDosEjes(L, ancho, c, { flecha, ventanasPorLado }) {
  const trocha = ancho * 0.66
  const largo = L - 0.8
  return [
    caja(largo, 0.25, ancho * 0.8, 0, 0.62, 0, c.bastidor),
    ...testas(L, ancho * 0.85, 0.5, c.bastidor),
    ...[1, -1].flatMap((sx) => topes(L, sx, 0.58, ancho * 0.6, c.bastidor)),
    ...[-L * 0.28, L * 0.28].flatMap((x) => eje(0.42, x, trocha, c.bastidor)),
    caja(largo - 0.4, 1.85, ancho * 0.96, 0, 0.87, 0, c.cuerpo),
    techoCurvo(largo, ancho, flecha, 0, 2.72, c.techo),
    ...[1, -1].flatMap((s) => ventanas(ventanasPorLado, 0.55, 0.6, -largo / 2 + 0.8, largo / 2 - 0.8, 1.75, s * ancho * 0.481, c.ventana)),
  ]
}

/** Un coche largo de bogies, costados rectos y linterna en el techo (Gran Ferrocarril). */
function cocheDeBogies(L, ancho, c) {
  const trocha = ancho * 0.56
  const largo = L - 0.8
  const bogie = (x) => [caja(2.2, 0.3, ancho * 0.6, x, 0.42, 0, c.bastidor), ...[-0.8, 0.8].flatMap((d) => eje(0.42, x + d, trocha, c.bastidor))]
  return [
    caja(largo, 0.3, ancho * 0.84, 0, 0.84, 0, c.bastidor),
    ...testas(L, ancho * 0.85, 0.7, c.bastidor),
    ...[1, -1].flatMap((sx) => topes(L, sx, 0.76, ancho * 0.6, c.bastidor)),
    ...bogie(-L * 0.33), ...bogie(L * 0.33),
    caja(largo - 0.3, 2.1, ancho * 0.98, 0, 1.14, 0, c.cuerpo),
    caja(largo - 0.1, 0.16, ancho, 0, 3.24, 0, c.techo),
    caja(largo - 2.0, 0.3, ancho * 0.45, 0, 3.4, 0, c.techo),
    ...[1, -1].flatMap((s) => ventanas(8, 0.6, 0.7, -largo / 2 + 0.9, largo / 2 - 0.9, 2.05, s * ancho * 0.495, c.ventana)),
  ]
}

const CONSTRUCTORES = {
  'la-guaira': {
    locomotora: tanqueLaGuaira,
    coche: (L, a, c) => cocheDosEjes(L, a, c, { flecha: 0.3, ventanasPorLado: 5 }),
  },
  central: {
    locomotora: tanqueCentral,
    coche: (L, a, c) => cocheDosEjes(L, a, c, { flecha: 0.18, ventanasPorLado: 6 }),
  },
  'gran-ferrocarril': { locomotora: locomotoraAlemana, tender: tenderAleman, coche: cocheDeBogies },
}

/**
 * La geometría de un vehículo (`tipo`: locomotora, tender o coche) de la línea en el año (por omisión, a vapor),
 * con el largo de TRENES.
 */
export function geometriaVehiculo(linea, tipo, año = 0) {
  const vehiculo = TRENES[linea]?.vehiculos.find((v) => v.tipo === tipo)
  const construir = CONSTRUCTORES[linea]?.[tipo]
  if (!vehiculo || !construir) throw new Error(`trenes: la línea «${linea}» no lleva vehículo «${tipo}»`)
  const estilo = ESTILOS[linea]
  const electrica = tipo === 'locomotora' && traccion(linea, año) === 'electrica'
  const piezas = electrica ? electricaLaGuaira(vehiculo.largoM, estilo.anchoM, estilo.electrica)
    : construir(vehiculo.largoM, estilo.anchoM, estilo[tipo])
  return mergeGeometries(piezas)
}

/** Una geometría por tipo de vehículo del tren de la línea en el año, en el orden en que aparece cada tipo. */
export const geometriasDeTren = (linea, año = 0) => [...new Set(TRENES[linea].vehiculos.map((v) => v.tipo))]
  .map((tipo) => ({ tipo, largoM: TRENES[linea].vehiculos.find((v) => v.tipo === tipo).largoM, geometria: geometriaVehiculo(linea, tipo, año) }))

/** Los triángulos de una geometría. */
export const triangulos = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3
