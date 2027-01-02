/**
 * Los modelos de los tranvías (#735): geometría hecha en código, de bajo detalle, para verlos de lejos o
 * si no bajan los de Blender (detalle.js). En 1889, coche abierto con dos caballos a la par y **sin pértiga** (la
 * electrificación es de 1906–1908), con las medidas y los colores del de Blender. En 1911, coche eléctrico con pértiga.
 * Cada vehículo a lo largo de +x, ruedas sobre el riel (y = 0). Atributos: position, normal, aColor.
 */
import { BoxGeometry, CylinderGeometry, PlaneGeometry, BufferAttribute, Color } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { TRANVIAS, traccionDe } from './movimiento.js'
import {
  ALERO_M, CABALLO_X_M, CABALLO_Y_M, GANCHO_M, MEDIA_BATALLA_M, MEDIO_ALERO_M, MEDIO_ANCHO_M, PISO_M, RADIO_RUEDA_M,
} from './modelo/datos-1889.js'

export const TOPE_TRIANGULOS_TRANVIA = 2500

const congelar = (v) => (v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

export const ESTILOS = congelar({
  nota: 'Colores ilustrativos: las fotos de la época son en blanco y negro. Proporciones estimadas de ellas.',
  animal: {
    anchoM: 2 * MEDIO_ALERO_M,
    coche: { claro: 0xe6dcc0, tablero: 0xc99a3f, techo: 0xcfc8b6, madera: 0x5d3d25, bastidor: 0x2e2a27, rojo: 0x9a3a28, ropa: [0x2c2f38, 0xe4dac2, 0x3b3638, 0xd9c7c0], piel: 0x8d5a3c },
    tiro: { pelo: [0xcfcac0, 0x5d3a26], crin: [0x8f8a84, 0x1e1714], pata: [0x8b867f, 0x1f1814], arnes: 0x2a1d16, lanza: 0x6a4a30 },
  },
  electrico: {
    anchoM: 2.2,
    coche: { cuerpo: 0x7a5330, techo: 0xd0c9b6, ventana: 0x1d1d18, bastidor: 0x1e1b18, rojo: 0x8a2f22, negro: 0x151312 },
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

/** Un tramo de cuerpo: un prisma que va de `a` a `b` [x, y, z] y se afina del radio `ra` al `rb`; `plano` lo aprieta de costado. */
function tramo([ax, ay, az], [bx, by, bz], ra, rb, color, { plano = 1, lados = 7 } = {}) {
  const [dx, dy] = [bx - ax, by - ay]
  const largo = Math.hypot(dx, dy)
  const g = new CylinderGeometry(rb, ra, largo, lados, 2).scale(1, 1, plano).rotateZ(Math.atan2(dy, dx) - Math.PI / 2)
  return pintar(g.translate((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2), color)
}

/** Coche de caballos: abierto, de cuatro bancos, con una plataforma y un salpicadero claro en cada punta. */
function cocheAnimal(L, ancho, c) {
  const medio = MEDIO_ANCHO_M
  const postes = [-1.17, -0.39, 0.39, 1.17]
  const sentado = (x, z, k) => [caja(0.24, 0.55, 0.4, x - 0.05, PISO_M + 0.44, z, c.ropa[k % 4]), caja(0.45, 0.16, 0.34, x + 0.2, PISO_M + 0.44, z, c.ropa[k % 4]), caja(0.19, 0.26, 0.17, x - 0.04, PISO_M + 1.04, z, c.piel)]
  const dePie = (x, y, z, color) => [caja(0.24, 1.45, 0.36, x, y, z, color), caja(0.2, 0.3, 0.18, x, y + 1.47, z, c.piel)]
  return [
    caja(4.3, 0.14, 1.42, 0, PISO_M - 0.14, 0, c.claro),
    caja(3.6, 0.16, 0.9, 0, PISO_M - 0.3, 0, c.bastidor),
    ...[MEDIA_BATALLA_M, -MEDIA_BATALLA_M].flatMap((x) => eje(RADIO_RUEDA_M, x, 0.75, c.bastidor)),
    ...[1, -1].flatMap((s) => [caja(3.24, 0.05, 0.24, 0, 0.3, s * 0.93, c.claro), caja(2.48, 0.2, 0.03, 0, ALERO_M - 0.2, s * (medio - 0.02), c.claro)]),
    ...postes.flatMap((x) => [1, -1].map((s) => caja(0.06, ALERO_M - PISO_M, 0.06, x, PISO_M, s * (medio - 0.05), c.claro))),
    ...postes.flatMap((x) => [caja(0.36, 0.05, 1.32, x, PISO_M + 0.4, 0, c.madera), caja(0.05, 0.3, 1.32, x - 0.22, PISO_M + 0.58, 0, c.madera)]),
    ...[1, -1].flatMap((s) => [caja(0.05, 0.74, 1.4, s * 2.08, PISO_M - 0.04, 0, c.claro), caja(0.02, 0.48, 1.1, s * 2.11, PISO_M + 0.1, 0, c.tablero)]),
    techoCurvo(2.6, ancho, 0.24, 0, ALERO_M, c.techo),
    ...[1, -1].map((s) => techoCurvo((L - 2.6) / 2, ancho * 0.94, 0.19, s * (L + 2.6) / 4, ALERO_M - 0.01, c.techo)),
    ...[[-1.17, 0.46], [-1.17, -0.46], [-0.39, 0], [-0.39, 0.46], [0.39, -0.46], [0.39, 0], [1.17, 0.46]].flatMap(([x, z], k) => sentado(x, z, k)),
    ...dePie(1.7, PISO_M, 0, c.ropa[0]),
    ...dePie(-0.78, 0.33, 0.97, c.ropa[1]),
  ]
}

/** Los dos caballos a la par, con la lanza entre ellos, sus colleras y sus tirantes. */
function tiroAnimal(L, ancho, c) {
  const caballo = (z, k) => {
    const en = (x, y, dz = 0) => [x + CABALLO_X_M, y, z + dz]
    const pata = (x0, y0, x1, x2, dz) => [tramo(en(x0, y0, dz), en(x1, 0.48, dz), 0.1, 0.045, c.pelo[k], { lados: 5 }), tramo(en(x1, 0.5, dz), en(x2, 0, dz), 0.042, 0.05, c.pata[k], { lados: 5 })]
    return [
      tramo(en(-0.84, 1.13), en(-0.4, 1.1), 0.17, 0.3, c.pelo[k], { plano: 0.84 }),
      tramo(en(-0.41, 1.1), en(0.34, 1.07), 0.3, 0.31, c.pelo[k], { plano: 0.84 }),
      tramo(en(0.33, 1.07), en(0.64, 1.07), 0.31, 0.12, c.pelo[k], { plano: 0.72 }),
      tramo(en(0.42, 1.16), en(0.98, 1.6), 0.24, 0.1, c.pelo[k], { plano: 0.58 }),
      tramo(en(0.95, 1.64), en(1.3, 1.2), 0.12, 0.055, c.pelo[k], { plano: 0.75 }),
      ...[1, -1].map((s) => tramo(en(0.96, 1.68, s * 0.045), en(0.93, 1.84, s * 0.06), 0.03, 0.006, c.crin[k], { lados: 4 })),
      tramo(en(0.4, 1.43), en(0.96, 1.72), 0.03, 0.03, c.crin[k], { lados: 4 }),
      tramo(en(-0.86, 1.25), en(-0.94, 0.62), 0.05, 0.03, c.crin[k], { lados: 5 }),
      ...pata(0.36, 0.95, 0.48, 0.5, 0.14), ...pata(0.34, 0.95, 0.24, 0.1, -0.14),
      ...pata(-0.56, 1.0, -0.72, -0.86, 0.14), ...pata(-0.52, 1.0, -0.6, -0.4, -0.14),
      tramo(en(0.44, 1.34), en(0.52, 1.4), 0.27, 0.25, c.arnes, { plano: 0.68 }),
      ...[1, -1].map((s) => tramo(en(0.5, 1.05, s * 0.27), en(-1.2, 0.56, s * 0.28), 0.018, 0.018, c.arnes, { lados: 4 })),
    ]
  }
  return [
    ...caballo(-CABALLO_Y_M, 0),
    ...caballo(CABALLO_Y_M, 1),
    tramo([GANCHO_M, 0.5, 0], [CABALLO_X_M + 0.82, 0.7, 0], 0.035, 0.035, c.lanza, { lados: 5 }),
    caja(0.05, 0.05, 1.04, CABALLO_X_M - 1.4, 0.53, 0, c.lanza),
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
