/**
 * La medida de tools/alineacion-hitos.mjs, sin efectos (#961, R3 y R13 de specs/13): cuánto se sale o se hunde un hito
 * respecto de la línea de fachada de las casas de su frente, y qué casas quedan entre el hito y la calle.
 *
 * Cada `PASO_M` del eje de una calle se traza una perpendicular y se mira a qué distancia del eje empieza el hito y a qué
 * distancia empiezan las casas del mismo lado. El eje solo sirve de regla: la línea es la mediana de las vecinas, así que
 * el error de calce del eje se cancela en `saleM` (no en `hitoM`, que es la distancia al propio eje).
 */

import { CUBIERTA } from '../src/techos.js'

/** La tolerancia de fachada de R3. */
export const TOLERANCIA_M = 0.5
/** Hasta dónde se busca el frente a cada lado del eje: más lejos, el hito no da a esa calle. */
export const ALCANCE_M = 20
/** Mitad del núcleo de calzada que se dibuja (NUCLEO_M de tools/calles-epoca-lib.mjs). */
export const MEDIA_CALZADA_M = 2
export const PASO_M = 1
/** Menos frente que esto es una esquina que roza la perpendicular, no una fachada ni una línea. */
export const FRENTE_MINIMO_M = 4
/** Lo que una falla registrada puede moverse sin contar como peor (redondeo), en décimas de metro. */
const HOLGURA_DM = 1
/** Ruido de coma flotante al comparar con una tolerancia (m). */
const RUIDO_M = 1e-6
/** Dos tramos siguen derecho si comparten extremo (a menos de esto, m) y giran menos que el ángulo. */
const JUNTA_M = 3
const GIRO_MAXIMO_RAD = Math.PI / 12

const enDecimas = (v) => Math.round(v * 10)
const redondear = (v) => (v === null ? null : enDecimas(v) / 10 + 0)
const mediana = (vs) => { const o = [...vs].sort((a, b) => a - b); return o[Math.floor(o.length / 2)] }
const cajaDe = (ps) => [
  Math.min(...ps.map((p) => p[0])), Math.min(...ps.map((p) => p[1])),
  Math.max(...ps.map((p) => p[0])), Math.max(...ps.map((p) => p[1])),
]
const seTocan = (a, b, m) => a[0] <= b[2] + m && b[0] <= a[2] + m && a[1] <= b[3] + m && b[1] <= a[3] + m

/** Las cubiertas sin las dos caras del alero: el vuelo sobresale hasta 0,8 m de la pared, y la línea de fachada es la pared. */
export const sinVuelo = (triangulos) => triangulos.filter(({ tipo }) => tipo !== CUBIERTA.ALERO && tipo < CUBIERTA.VOLADA)

/** ¿La caja de unos puntos toca `caja` ([x0, y0, x1, y1])? Un eje largo la atraviesa sin tener vértices adentro. */
export const tocaCaja = (puntos, caja) => seTocan(cajaDe(puntos), caja, 0)

/**
 * Las perpendiculares del eje: [{x, y, nx, ny}], en metros, con la normal a la izquierda del avance. Una cada PASO_M a lo
 * largo de todo el eje, no de cada segmento: la densidad de vértices no cambia cuántas hay.
 */
function perpendiculares(puntos) {
  const { rayos } = puntos.slice(1).reduce(({ rayos, desde }, [bx, by], k) => {
    const [ax, ay] = puntos[k]
    const largo = Math.hypot(bx - ax, by - ay)
    if (!(largo > 0)) return { rayos, desde }
    const [ux, uy] = [(bx - ax) / largo, (by - ay) / largo]
    const cuantos = Math.max(0, Math.ceil((largo - desde) / PASO_M - RUIDO_M))
    const nuevos = Array.from({ length: cuantos }, (_, i) => {
      const s = desde + i * PASO_M
      return { x: ax + ux * s, y: ay + uy * s, nx: -uy, ny: ux }
    })
    return { rayos: [...rayos, ...nuevos], desde: desde + cuantos * PASO_M - largo }
  }, { rayos: [], desde: PASO_M / 2 })
  return rayos
}

/**
 * Lo más cerca (con signo, hacia `lado`) que la perpendicular corta el polígono, negativo si cruza el eje; null si no lo
 * corta al alcance o si queda entero al otro lado de la calle.
 */
function primerCorte({ x, y, nx, ny }, lado, poligono) {
  const [dx, dy] = [nx * lado, ny * lado]
  let [cerca, lejos] = [Infinity, -Infinity]
  for (let i = 0; i < poligono.length; i++) {
    const [ax, ay] = poligono[i]
    const [bx, by] = poligono[(i + 1) % poligono.length]
    // a cada lado de la recta: el producto cruzado con la dirección cambia de signo
    const ca = (ax - x) * dy - (ay - y) * dx
    const cb = (bx - x) * dy - (by - y) * dx
    if (ca > 0 === cb > 0) continue
    const t = ca / (ca - cb)
    const m = (ax + (bx - ax) * t - x) * dx + (ay + (by - ay) * t - y) * dy
    cerca = Math.min(cerca, m)
    lejos = Math.max(lejos, m)
  }
  return cerca <= ALCANCE_M && lejos > 0 ? cerca : null
}

const enMetros = (ps, metro) => ps.map(([x, y]) => [x * metro, y * metro])

/** El tramo cuyo extremo sigue derecho desde un extremo de `a`: [{puntos, lado}] con el lado traducido a su avance. */
function continuaciones(a, ejes, lado) {
  const salida = (ps, final) => {
    const [p, q] = final ? [ps.at(-1), ps.at(-2)] : [ps[0], ps[1]]
    return { p, rumbo: Math.atan2(p[1] - q[1], p[0] - q[0]) } // hacia afuera del tramo
  }
  return ejes.filter((b) => b !== a).flatMap((b) => [true, false].flatMap((finA) => [true, false].flatMap((finB) => {
    const [ea, eb] = [salida(a.puntos, finA), salida(b.puntos, finB)]
    if (Math.hypot(ea.p[0] - eb.p[0], ea.p[1] - eb.p[1]) > JUNTA_M) return []
    const giro = Math.abs(Math.atan2(Math.sin(ea.rumbo - eb.rumbo), Math.cos(ea.rumbo - eb.rumbo)))
    if (Math.PI - giro > GIRO_MAXIMO_RAD) return []
    return [{ puntos: b.puntos, lado: finA === finB ? -lado : lado }] // cabeza con cabeza: el avance se invierte
  })))
}

/** Las casas que corta cada perpendicular, de la más cercana a la más lejana y cada techo una vez: [[{techo, m}]]. */
const casasPorRayo = (rayos, lado, casas) => rayos.map((r) => {
  const porTecho = casas.reduce((por, { techo, puntos }) => {
    const m = primerCorte(r, lado, puntos)
    return m !== null && m > -MEDIA_CALZADA_M && m < (por.get(techo) ?? Infinity) ? por.set(techo, m) : por
  }, new Map())
  return [...porTecho].map(([techo, m]) => ({ techo, m })).sort((p, q) => p.m - q.m)
})

/**
 * Los frentes de un hito: [{tramo, frenteM, hitoM, lineaM, saleM, delante: [{techo, frenteM}]}], uno por calle a la que
 * da. `hitoM` es lo más cerca que llega al eje (negativo si lo cruza); `saleM`, cuánto pasa de la línea (negativo si se
 * hunde), null sin vecinas. Las medidas van sin redondear (redondearFrente, para mostrarlas). Entradas en píxeles del plano: `poligonos` del hito, `triangulos` de techo de la época
 * [{techo, puntos}] y `ejes` [{tramo, puntos}]; `metro`, m por px.
 */
export function frentesDeHito({ poligonos, triangulos, ejes, metro }) {
  const planta = poligonos.map((p) => enMetros(p, metro))
  const caja = cajaDe(planta.flat())
  const ejesM = ejes.map((e) => ({ tramo: e.tramo, puntos: enMetros(e.puntos, metro) }))
    .filter((e) => seTocan(cajaDe(e.puntos), caja, ALCANCE_M * 10))
  const casasM = triangulos.map(({ techo, puntos }) => ({ techo, puntos: enMetros(puntos, metro) }))
  const cercaDe = (puntos) => { const c = cajaDe(puntos); return casasM.filter((t) => seTocan(cajaDe(t.puntos), c, ALCANCE_M)) }

  return ejesM.filter((e) => seTocan(cajaDe(e.puntos), caja, ALCANCE_M)).flatMap((eje) => {
    const rayos = perpendiculares(eje.puntos)
    // el lado del hito: donde está la mayor parte de su fondo, que no cambia porque la fachada cruce el eje
    const fondo = (lado) => rayos.reduce((s, r) => s + Math.max(0, ...planta.flat().map(([x, y]) => ((x - r.x) * r.nx + (y - r.y) * r.ny) * lado)), 0)
    const lado = fondo(1) >= fondo(-1) ? 1 : -1
    const corteDelHito = (r, l) => planta.reduce((mejor, p) => {
      const m = primerCorte(r, l, p)
      return m !== null && (mejor === null || m < mejor) ? m : mejor
    }, null)
    const delHito = rayos.map((r) => corteDelHito(r, lado))
    const suyos = delHito.filter((m) => m !== null)
    if (suyos.length * PASO_M < FRENTE_MINIMO_M) return []

    const casas = casasPorRayo(rayos, lado, cercaDe(eje.puntos))
    const lineaDe = (ms) => (ms.length * PASO_M >= FRENTE_MINIMO_M ? mediana(ms) : null)
    const local = lineaDe(casas.filter((c, i) => c.length && delHito[i] === null).map(([c]) => c.m))
    const linea = local ?? lineaDe(continuaciones(eje, ejesM, lado).flatMap((s) =>
        // las casas que tapan al hito también en el tramo que sigue no son vecinas suyas
        casasPorRayo(perpendiculares(s.puntos).filter((r) => corteDelHito(r, s.lado) === null), s.lado, cercaDe(s.puntos)))
        .filter((c) => c.length).map(([c]) => c.m))
    const delante = casas.flatMap((cs, i) => (delHito[i] === null ? [] : cs.filter((c) => c.m < delHito[i])))
      .reduce((por, { techo }) => por.set(techo, (por.get(techo) ?? 0) + PASO_M), new Map())
    const hitoM = Math.min(...suyos)
    return [{
      ...(local === null && linea !== null ? { lineaDeContinuacion: true } : {}),
      tramo: eje.tramo, frenteM: suyos.length * PASO_M, hitoM, lineaM: linea, saleM: linea === null ? null : linea - hitoM,
      delante: [...delante].map(([techo, frenteM]) => ({ techo, frenteM })).sort((p, q) => q.frenteM - p.frenteM || p.techo - q.techo),
    }]
  })
}

/** Un frente con sus medidas a la décima, para mostrarlo o guardarlo. */
export const redondearFrente = (f) => ({ ...f, hitoM: redondear(f.hitoM), lineaM: redondear(f.lineaM), saleM: redondear(f.saleM) })

/** Las fallas de un frente: «sale», «hundido», «calzada» (entra en el núcleo de la calle) y «casa delante». */
export const clasificar = ({ hitoM, saleM, delante }) => [
  ...(saleM !== null && saleM > TOLERANCIA_M + RUIDO_M ? ['sale'] : []),
  ...(saleM !== null && saleM < -TOLERANCIA_M - RUIDO_M ? ['hundido'] : []),
  ...(hitoM < MEDIA_CALZADA_M - RUIDO_M ? ['calzada'] : []),
  ...(delante.length ? ['casa delante'] : []),
]

/** Las plantas en pie en una época, una por hito: las de un hito con varias (cuerpos o etapas) se miden juntas. */
export function plantasEnPie(plantas, estaEnPie) {
  const porHito = new Map()
  for (const p of plantas.filter(estaEnPie)) porHito.set(p.id, [...(porHito.get(p.id) ?? []), ...p.planta])
  return [...porHito].map(([id, planta]) => ({ id, planta }))
}

export const claveDe = ({ hito, año, tramo }) => `${hito}·${año}·${tramo}`

const metrosTapados = ({ delante }) => delante.reduce((s, d) => s + d.frenteM, 0)

/** Lo que el registro guarda de un frente que falla: cada medida que puede empeorar por su cuenta. */
export const entradaDeRegistro = (f) => ({ clave: claveDe(f), fallas: f.fallas, saleM: redondear(f.saleM), hitoM: redondear(f.hitoM), delanteM: metrosTapados(f) })

/**
 * Las filas (frentesDeHito con hito, año y fallas) contra el registro de lo que ya fallaba (entradaDeRegistro):
 * `nuevas`, las que no están o empeoraron; `resueltas`, las claves registradas que ya no fallan y hay que sacar.
 * `saleM` solo cuenta si el frente falla por alineación: dentro de la tolerancia no hay nada que empeore.
 * `hitoM` solo cuenta si el frente ya entra en la calzada: fuera de ella manda la línea de las vecinas.
 */
export function compararConRegistro(filas, registro) {
  const porClave = new Map(registro.map((r) => [r.clave, r]))
  const conFalla = filas.filter((f) => f.fallas.length)
  const cubierta = (f) => {
    const r = porClave.get(claveDe(f))
    return r && f.fallas.every((x) => r.fallas.includes(x))
      && (!f.fallas.some((x) => x === 'sale' || x === 'hundido')
        || Math.abs(enDecimas(f.saleM ?? 0)) <= Math.abs(enDecimas(r.saleM ?? 0)) + HOLGURA_DM)
      && (!f.fallas.includes('calzada') || enDecimas(f.hitoM) >= enDecimas(r.hitoM) - HOLGURA_DM)
      && metrosTapados(f) <= r.delanteM
  }
  const vivas = new Set(conFalla.map(claveDe))
  return { nuevas: conFalla.filter((f) => !cubierta(f)), resueltas: registro.map((r) => r.clave).filter((c) => !vivas.has(c)) }
}
