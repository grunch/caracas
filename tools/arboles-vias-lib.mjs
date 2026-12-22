// Lógica pura de tools/arboles-vias.mjs: los árboles que tapan el tren (#554).
//
// Por época, se retira todo árbol cuya copa quede a menos de medio ancho de vía más `MARGEN_M` de la línea de una ruta
// con tren en esa época (src/trenes/rutas.js y src/trenes/servicio.js) o del lecho de una vía de los hitos en pie en
// esa época (src/hitos/datos/ferrocarriles*.js), aunque ese año no corra tren: la losa de piedra se ve igual. Un árbol
// que vive más épocas que la vía no muere: queda en una instancia por tramo de vida, como los que tapa un hito que
// muere (src/hitos/suprimir-arboles.js).
import { RUTAS } from '../src/trenes/rutas.js'
import { rutasConTren } from '../src/trenes/servicio.js'
import { VIAS } from '../src/hitos/datos/ferrocarriles-vias.js'
import { VIAS_1889 } from '../src/hitos/datos/ferrocarriles-vias-1889.js'
import { VIAS_1911 } from '../src/hitos/datos/ferrocarriles-vias-1911.js'
import { ANCHO_LECHO_M, huellas1911, placa1936 } from '../src/hitos/datos/ferrocarriles.js'
import { EPOCAS_DE_VIDA, mascaraDeEpocas, vidaDeEpocas, desempacarVida, tramosDeVida } from '../src/vida.js'

/** El medio ancho de la vía: el del lecho de piedra de los hitos (2,5 m, el signo del plano de 1936). */
export const SEMIANCHO_VIA_M = ANCHO_LECHO_M / 2
/**
 * Lo que la copa (su radio en arboles.bin) tiene que quedar fuera del borde del lecho. Suma tres cosas:
 * - el coche más ancho de src/trenes/modelos.js (2,8 m, el eléctrico de La Guaira) sobresale 0,15 m del lecho por lado;
 * - la copa dibujada (src/arboles.js) se abolla hasta un 26 % más allá de su radio: con la mediana del radio (1,8 m) y
 *   su percentil 90 (3,6 m), de 0,5 a 0,9 m;
 * - la copa está en alto (de 0,9 a 2,6 radios sobre el suelo): vista de costado, como en las capturas de
 *   docs/capturas/trenes-554 (cabeceo 0,42), la de un árbol a un par de metros de la vía cruza delante del tren. Con
 *   1,5 m, en Palo Grande en 1911 quedaba uno con la copa a 2,9 m del lecho tapando la unión de la locomotora con el
 *   primer coche.
 * Con 3 m se retiran 18, 69, 87 y 87 árboles en 1889, 1911, 1936 y 1946 (de 33 a 50 mil por época).
 */
export const MARGEN_M = 3
const NINGUNA = -1

/** Por época, una línea por ruta con tren: `[{ nace: e, muere: e + 1, puntos, ocultos }]`. */
export function lineasDeRutas(rutas = RUTAS, conTren = rutasConTren) {
  return Array.from({ length: EPOCAS_DE_VIDA }, (_, e) => conTren(e, rutas)
    .map((r) => ({ nace: e, muere: e + 1, puntos: r.puntos, ocultos: r.ocultos ?? [] }))).flat()
}

/** Las vidas de las vías de los hitos, como las ponen los patios (ferrocarriles.js) y las líneas (ferrocarriles-lineas.js). */
const VIDA_DE_PLANO = Object.freeze({ 1889: [3, 4], 1911: [4, 5], 1936: [5, 0] })

/** Las vías de los hitos con su vida: `[{ nace, muere, puntos, ocultos: [] }]`. */
export function lineasDeHitos() {
  const linea = ([nace, muere]) => (puntos) => ({ nace, muere, puntos, ocultos: [] })
  // Eje del trazo entre los dos anillos homólogos de cada huella. Solo se despeja el contorno.
  const borde = (año, [exterior, interior]) => {
    const puntos = []
    for (let i = 0; i < exterior.length; i += 2) {
      puntos.push([(exterior[i] + interior[i]) / 2, (exterior[i + 1] + interior[i + 1]) / 2])
    }
    return { ...linea(VIDA_DE_PLANO[año])([...puntos, puntos[0]]), contorno: true }
  }
  return [
    ...huellas1911.map(h => borde(1911, h)),
    borde(1936, placa1936),
    ...Object.values(VIAS).flatMap((porPlano) => Object.entries(porPlano).flatMap(([año, vias]) => vias.map(linea(VIDA_DE_PLANO[año])))),
    ...Object.values(VIAS_1889).flatMap((vias) => vias.map(linea(VIDA_DE_PLANO[1889]))),
    ...Object.values(VIAS_1911).flatMap((vias) => vias.map(linea(VIDA_DE_PLANO[1911]))),
  ]
}

/** Distancia (px) del punto al segmento a-b. */
function aSegmento(x, y, [ax, ay], [bx, by]) {
  const [dx, dy] = [bx - ax, by - ay]
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(ax + t * dx - x, ay + t * dy - y)
}

/** Los lados dibujados de una línea: `[[a, b]]`, sin los ocultos (`{ desde, hasta }`, índices de puntos: el túnel). */
function lados({ puntos, ocultos }) {
  const oculto = new Set(ocultos.map(({ desde, hasta }) => `${Math.min(desde, hasta)},${Math.max(desde, hasta)}`))
  return puntos.slice(1).map((b, i) => [puntos[i], b, i]).filter(([, , i]) => !oculto.has(`${i},${i + 1}`))
}

/** Metros entre el borde de la copa de un árbol ({ x, y, r } en px) y el borde del lecho de una línea; negativo si lo pisa. */
export function holguraM({ x, y, r }, linea, metro) {
  const d = Math.min(Infinity, ...lados(linea).map(([a, b]) => aSegmento(x, y, a, b)))
  return (d - r) * metro - SEMIANCHO_VIA_M
}

/** El árbol sin las épocas de la máscara `quitadas`: una instancia por tramo de vida que le quede (ninguna, si nada). */
export function sinEpocas(arbol, quitadas) {
  const enPie = mascaraDeEpocas(arbol.nace, arbol.muere || EPOCAS_DE_VIDA)
  const vida = vidaDeEpocas(enPie & ~quitadas, arbol.muere === 0, NINGUNA)
  if (vida === NINGUNA) return []
  const { nace, muere, hueco } = desempacarVida(vida)
  return tramosDeVida(nace, muere, hueco).map((tramo) => ({ ...arbol, ...tramo }))
}

/** Los lados de todas las líneas en una rejilla de `celda` px, cada uno en las celdas de su caja agrandada `alcance` px. */
function rejillaDeLados(lineas, celda, alcance) {
  const rejilla = new Map()
  for (const linea of lineas) {
    const tapa = mascaraDeEpocas(linea.nace, linea.muere || EPOCAS_DE_VIDA)
    for (const [a, b] of lados(linea)) {
      const [i0, i1] = [Math.min(a[0], b[0]) - alcance, Math.max(a[0], b[0]) + alcance].map((v) => Math.floor(v / celda))
      const [j0, j1] = [Math.min(a[1], b[1]) - alcance, Math.max(a[1], b[1]) + alcance].map((v) => Math.floor(v / celda))
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const clave = `${i},${j}`
        if (!rejilla.has(clave)) rejilla.set(clave, [])
        rejilla.get(clave).push({ a, b, tapa })
      }
    }
  }
  return rejilla
}

/**
 * [{ x, y, r (px), nace, muere, silvestre }] → { arboles, retiradosPorEpoca }: sin las épocas en que la copa cae a
 * menos de `MARGEN_M` del lecho de alguna línea en pie. Un árbol que pierde épocas del medio queda en una instancia
 * por tramo (el mismo lugar, radio y especie); uno que las pierde todas, no queda. `retiradosPorEpoca[e]`: cuántos
 * árboles que estaban en pie en la época e dejan de estarlo.
 */
export function retirarArbolesDeVias(arboles, lineas, { metro, margenM = MARGEN_M }) {
  const retiradosPorEpoca = new Array(EPOCAS_DE_VIDA).fill(0)
  const radioMax = arboles.reduce((max, a) => Math.max(max, a.r), 0)
  const alcance = radioMax + (SEMIANCHO_VIA_M + margenM) / metro
  const celda = 64
  const rejilla = rejillaDeLados(lineas, celda, alcance)
  const salida = []
  for (const arbol of arboles) {
    const { x, y, r, nace, muere } = arbol
    const limite = r + (SEMIANCHO_VIA_M + margenM) / metro
    let tapadas = 0
    for (const { a, b, tapa } of rejilla.get(`${Math.floor(x / celda)},${Math.floor(y / celda)}`) ?? []) {
      if ((tapadas & tapa) !== tapa && aSegmento(x, y, a, b) < limite) tapadas |= tapa
    }
    const enPie = mascaraDeEpocas(nace, muere || EPOCAS_DE_VIDA)
    const quitadas = enPie & tapadas
    if (!quitadas) {
      salida.push(arbol)
      continue
    }
    for (let e = 0; e < EPOCAS_DE_VIDA; e++) if ((quitadas >> e) & 1) retiradosPorEpoca[e]++
    salida.push(...sinEpocas(arbol, quitadas))
  }
  return { arboles: salida, retiradosPorEpoca }
}
