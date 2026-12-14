/**
 * Los modelos de los tranvías (#735): geometría hecha en código, de bajo detalle. En 1889, coche de madera con
 * tiro de caballos/mulas **sin pértiga** (tracción animal; la electrificación es de 1906–1908). En 1911, coche
 * eléctrico con pértiga. Ilustrativos, sin copiar un vehículo concreto (referencia visual: Allen Morrison).
 * Cada vehículo a lo largo de +x, ruedas sobre el riel (y = 0). Atributos: position, normal, aColor.
 */
import { BoxGeometry, CylinderGeometry, PlaneGeometry, BufferAttribute, Color } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { TRANVIAS, traccionDe } from './movimiento.js'

export const TOPE_TRIANGULOS_TRANVIA = 2500

const congelar = (v) => (v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

export const ESTILOS = congelar({
  nota: 'Colores y proporciones ilustrativos, sin fuente: un coche genérico de su época.',
  animal: {
    anchoM: 2.1,
    coche: { cuerpo: 0x6e4a2e, techo: 0x4a4540, ventana: 0x1e1814, bastidor: 0x1e1b18, rojo: 0x7a2e22 },
    tiro: { pelo: 0x5a4030, crin: 0x2a1e16, arnes: 0x1e1b18, pata: 0x3a2a20 },
  },
  electrico: {
    anchoM: 2.2,
    coche: { cuerpo: 0x3d4a3a, techo: 0x4c4943, ventana: 0x1d1d18, bastidor: 0x1e1b18, rojo: 0x8a2f22, negro: 0x151312 },
  },
})

const LADOS_RUEDA = 10

function pintar(g, color) {
  g.deleteAttribute('uv')
  const c = new Color(color)
  const n = g.attributes.position.count
  const a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3)
  return g.setAttribute('aColor', new BufferAttribute(a, 3))
}
const caja = (largo, alto, ancho, x, y, z, color) => pintar(new BoxGeometry(largo, alto, ancho).translate(x, y + alto / 2, z), color)
const poste = (rArriba, rAbajo, alto, x, y, z, color, lados = LADOS_RUEDA) =>
  pintar(new CylinderGeometry(rArriba, rAbajo, alto, lados).translate(x, y + alto / 2, z), color)
const rueda = (radio, x, z, color) =>
  pintar(new CylinderGeometry(radio, radio, 0.12, LADOS_RUEDA).rotateX(Math.PI / 2).translate(x, radio, z), color)
const eje = (radio, x, trocha, color) => [rueda(radio, x, trocha / 2, color), rueda(radio, x, -trocha / 2, color)]
function techoCurvo(largo, ancho, flecha, x, y, color) {
  const w = ancho / 2
  const r = (w * w + flecha * flecha) / (2 * flecha)
  const a = Math.asin(w / r)
  const g = new CylinderGeometry(r, r, largo, 8, 1, true, Math.PI / 2 - a, 2 * a).rotateZ(Math.PI / 2)
  return pintar(g.translate(x, y - r * Math.cos(a), 0), color)
}
const ventanas = (n, ancho, alto, x0, x1, y, z, color) => Array.from({ length: n }, (_, k) => {
  const x = n === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * k) / (n - 1)
  return pintar(new PlaneGeometry(ancho, alto).rotateY(z > 0 ? 0 : Math.PI).translate(x, y + alto / 2, z), color)
})
const topes = (largo, sx, y, separacion, color) => [1, -1].map((sz) => caja(0.25, 0.2, 0.2, sx * (largo / 2 - 0.12), y, (sz * separacion) / 2, color))

/** Coche de caballos: abierto a los costados bajos, techo curvo, sin pértiga. */
function cocheAnimal(L, ancho, c) {
  const trocha = ancho * 0.68
  const largo = L - 0.6
  return [
    caja(largo, 0.22, ancho * 0.82, 0, 0.55, 0, c.bastidor),
    ...[1, -1].flatMap((sx) => topes(L, sx, 0.55, ancho * 0.55, c.bastidor)),
    ...[-L * 0.28, L * 0.28].flatMap((x) => eje(0.38, x, trocha, c.bastidor)),
    caja(largo - 0.3, 1.35, ancho * 0.95, 0, 0.77, 0, c.cuerpo),
    ...[1, -1].map((s) => caja(largo - 0.5, 0.55, 0.06, 0, 0.77, s * (ancho / 2 - 0.05), c.cuerpo)),
    techoCurvo(largo + 0.1, ancho, 0.22, 0, 2.35, c.techo),
    ...[1, -1].flatMap((s) => ventanas(4, 0.45, 0.5, -largo / 2 + 0.7, largo / 2 - 0.7, 1.55, s * ancho * 0.48, c.ventana)),
    // bancos / plataforma del cochero adelante (sin pértiga)
    caja(0.5, 0.9, ancho * 0.7, L / 2 - 0.55, 0.77, 0, c.cuerpo),
  ]
}

/** Pareja de caballos/mulas delante del coche, a lo largo de +x (el frente). */
function tiroAnimal(L, ancho, c) {
  const caballo = (x) => {
    const z = 0
    return [
      caja(1.35, 0.85, 0.45, x, 0.85, z, c.pelo), // cuerpo
      caja(0.45, 0.45, 0.4, x + 0.75, 1.35, z, c.pelo), // cuello/cabeza
      caja(0.2, 0.25, 0.35, x + 0.95, 1.45, z, c.crin),
      ...[-0.45, 0.35].flatMap((dx) => [1, -1].map((sz) => caja(0.14, 0.85, 0.12, x + dx, 0, sz * 0.18, c.pata))),
      caja(0.5, 0.2, 0.35, x - 0.7, 1.4, z, c.crin), // grupa
    ]
  }
  return [
    ...caballo(0.7),
    ...caballo(-0.7),
    // lanza / arneses hacia el coche (atrás, −x)
    caja(L * 0.7, 0.06, 0.06, -0.2, 1.0, 0.2, c.arnes),
    caja(L * 0.7, 0.06, 0.06, -0.2, 1.0, -0.2, c.arnes),
    caja(0.3, 0.08, ancho * 0.5, -L / 2 + 0.2, 0.95, 0, c.arnes),
  ]
}

/** Coche eléctrico cerrado con pértiga (sin catenaria dibujada). */
function cocheElectrico(L, ancho, c) {
  const trocha = ancho * 0.7
  const largo = L - 0.7
  const pertiga = [
    // base en el techo, brazo inclinado hacia atrás (+x atrás del avance: la pértiga suele ir atrás)
    caja(0.2, 0.12, 0.2, -0.4, 2.85, 0, c.negro),
    pintar(new BoxGeometry(0.06, 2.2, 0.06).rotateZ(-0.55).translate(-0.9, 3.7, 0), c.negro),
    caja(0.08, 0.08, 0.35, -1.85, 4.55, 0, c.negro), // frotador
  ]
  return [
    caja(largo, 0.28, ancho * 0.84, 0, 0.7, 0, c.bastidor),
    ...[1, -1].flatMap((sx) => topes(L, sx, 0.65, ancho * 0.55, c.bastidor)),
    ...[-L * 0.28, L * 0.28].flatMap((x) => eje(0.4, x, trocha, c.bastidor)),
    caja(largo - 0.2, 1.9, ancho * 0.96, 0, 0.98, 0, c.cuerpo),
    ...[1, -1].map((sx) => caja(0.45, 1.6, ancho * 0.85, sx * (largo / 2 - 0.3), 0.98, 0, c.cuerpo)),
    techoCurvo(largo - 0.3, ancho * 0.94, 0.14, 0, 2.88, c.techo),
    ...[1, -1].flatMap((s) => ventanas(5, 0.5, 0.55, -largo / 2 + 0.85, largo / 2 - 0.85, 1.85, s * ancho * 0.485, c.ventana)),
    ...[1, -1].flatMap((sx) => [0.3, -0.3].map((z) => pintar(
      new PlaneGeometry(0.4, 0.45).rotateY(sx * Math.PI / 2).translate(sx * (largo / 2 - 0.08), 1.95, z), c.ventana,
    ))),
    caja(0.2, 0.25, ancho * 0.5, L / 2 - 0.35, 0.55, 0, c.rojo), // farol / testera
    ...pertiga,
  ]
}

const CONSTRUCTORES = {
  animal: { coche: cocheAnimal, tiro: tiroAnimal },
  electrico: { coche: cocheElectrico },
}

export function geometriaVehiculo(traccion, tipo) {
  const vehiculo = TRANVIAS[traccion]?.vehiculos.find((v) => v.tipo === tipo)
  const construir = CONSTRUCTORES[traccion]?.[tipo]
  if (!vehiculo || !construir) throw new Error(`tranvías: la tracción «${traccion}» no lleva «${tipo}»`)
  const estilo = ESTILOS[traccion]
  return mergeGeometries(construir(vehiculo.largoM, estilo.anchoM, estilo[tipo] ?? estilo.coche))
}

export const geometriasDeTranvia = (año) => {
  const traccion = traccionDe(año)
  return [...new Set(TRANVIAS[traccion].vehiculos.map((v) => v.tipo))]
    .map((tipo) => ({
      tipo,
      largoM: TRANVIAS[traccion].vehiculos.find((v) => v.tipo === tipo).largoM,
      geometria: geometriaVehiculo(traccion, tipo),
    }))
}

export const triangulos = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3

export { traccionDe }
