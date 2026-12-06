/**
 * Los solares vacíos bajo una marca (#566): una marca de edificio (sin `clase`, specs/13 R9) viva en una época tiene
 * que caer sobre algo que la represente en esa época: un techo de casa genérica (tools/cubiertas-lib.mjs), la planta
 * de un hito en pie o su recinto (`suprime`). Si no cae sobre nada, el usuario ve el nombre de un edificio sobre un
 * baldío. Eso solo se admite cuando el límite R9 de la marca en esa época lo dice con el tipo `solar vacío` y su
 * motivo (por ejemplo, un edificio en ruinas).
 *
 * Lógica pura: los triángulos y los polígonos van en píxeles del mosaico de 1936.
 */
import { visibleEn } from '../src/epocas.js'
import { puntoEnPoligono } from '../src/hitos/suprimir.js'

export const TIPO_SOLAR_VACIO = 'solar vacío'

/** ¿El punto [px, py] cae dentro del triángulo [[x, y, …] × 3]? Los bordes cuentan como dentro. */
export function puntoEnTriangulo([x, y], [a, b, c]) {
  const lado = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])
  const [d1, d2, d3] = [lado(a, b), lado(b, c), lado(c, a)]
  const hayNeg = d1 < 0 || d2 < 0 || d3 < 0
  const hayPos = d1 > 0 || d2 > 0 || d3 > 0
  return !(hayNeg && hayPos)
}

const vive = ({ nace, muere }, e) => visibleEn(nace ?? 0, muere ?? 0, e)

/**
 * Las marcas de edificio con su punto en píxeles: las que apuntan a un hito y no traen x/y toman las del hito, y la
 * época en que nacen si no traen la suya (como normalizarMarcas en src/marcas.js).
 */
export function marcasDeEdificio(filas, hitos) {
  const porId = new Map(hitos.map((h) => [h.id, h]))
  return filas.filter((f) => f.clase === undefined).map((f) => {
    const hito = f.hito ? porId.get(f.hito) : null
    return {
      id: f.id, hito: f.hito ?? null, punto: [f.x ?? hito?.x, f.y ?? hito?.y], nace: f.nace ?? hito?.nace ?? 1, muere: f.muere ?? 0,
    }
  })
}

/**
 * Los polígonos de hito en pie en la época `e`: la planta de cada etapa y su recinto. `plantas` es la salida de
 * hitosConPlanta() (src/hitos/plantas.js): [{ id, nace, muere, planta: [polígono], suprime: [polígono] }].
 */
export function recintosEnEpoca(plantas, e) {
  return plantas.filter((p) => vive(p, e)).flatMap((p) => [...p.planta, ...(p.suprime ?? [])].map((poligono) => ({ id: p.id, poligono })))
}

/**
 * Las huellas de las casas genéricas en pie en la época de `triangulos`: [{ techo, poligono }]. `huellaDe(techo)` da
 * el contorno de la casa en píxeles. Una marca que cae en el patio de una casa en pie no está sobre un baldío.
 */
export function huellasEnPie(triangulos, huellaDe) {
  return [...new Set(triangulos.map((t) => t.techo))].map((techo) => ({ techo, poligono: huellaDe(techo) }))
}

/**
 * ¿Qué hay bajo el punto? { techo: id de la casa cuyo techo o huella lo cubre, o null; hito: id del hito cuya planta
 * o recinto lo cubre, o null }.
 */
export function queHayBajo(punto, { triangulos, recintos, huellas = [] }) {
  const tri = triangulos.find((t) => puntoEnTriangulo(punto, t.puntos))
  const hue = tri ? null : huellas.find((h) => puntoEnPoligono(punto, h.poligono))
  const rec = recintos.find((r) => puntoEnPoligono(punto, r.poligono))
  return { techo: tri ? tri.techo : (hue ? hue.techo : null), hito: rec ? rec.id : null }
}

/**
 * Las marcas de edificio vivas en la época `epoca` que no caen sobre ningún techo, huella de casa ni recinto de hito:
 * [{ id, epoca }]. `triangulos` son los de cubiertasDeEpoca, `recintos` los de recintosEnEpoca y `huellas` las de
 * huellasEnPie, de esa misma época. Una marca que nombra su propio hito (`hito`) en pie en la época no se mide: la
 * marca va en el marco del modelo, que se dibuja al lado (`hitosEnPie`, ids de los hitos vivos en la época).
 */
export function solaresVaciosEnEpoca(marcas, { epoca, triangulos, recintos, huellas = [], hitosEnPie = new Set() }) {
  return marcas
    .filter((m) => vive(m, epoca))
    .filter((m) => !(m.hito && hitosEnPie.has(m.hito)))
    .filter((m) => {
      const { techo, hito } = queHayBajo(m.punto, { triangulos, recintos, huellas })
      return techo === null && hito === null
    })
    .map((m) => ({ id: m.id, epoca }))
}

/**
 * Los solares vacíos que no tienen su límite: [{ id, epoca, año }]. `limitesPorAño` es { [año]: [límite] } con las
 * listas `marcas` de specs/reglas/limites-<año>.json; el límite que admite el vacío es el de R9 con
 * `tipo: 'solar vacío'` y un `motivo` no vacío para ese elemento.
 */
export function solaresSinLimite(vacios, limitesPorAño, añoDeEpoca) {
  return vacios
    .map((v) => ({ ...v, año: añoDeEpoca[v.epoca] }))
    .filter(({ id, año }) => !(limitesPorAño[año] ?? []).some((l) =>
      l.regla === 'R9' && l.elemento === id && l.tipo === TIPO_SOLAR_VACIO && String(l.motivo ?? '').trim() !== ''))
}
