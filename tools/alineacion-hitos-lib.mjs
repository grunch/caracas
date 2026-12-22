/**
 * La medida de tools/alineacion-hitos.mjs, sin efectos (#961, R3 y R13 de specs/13): cuánto se sale o se hunde un hito
 * respecto de la línea de fachada de las casas de su frente, y qué casas quedan entre el hito y la calle.
 *
 * Cada `PASO_M` del eje de una calle se traza una perpendicular y se mira a qué distancia del eje empieza el hito y a qué
 * distancia empiezan las casas del mismo lado. El eje solo sirve de regla: la línea es la mediana de las vecinas, así que
 * el error de calce del eje se cancela en `saleM` (no en `hitoM`, que es la distancia al propio eje).
 */

/** La tolerancia de fachada de R3. */
export const TOLERANCIA_M = 0.5
/** Hasta dónde se busca el frente a cada lado del eje: más lejos, el hito no da a esa calle. */
export const ALCANCE_M = 20
/** Mitad del núcleo de calzada que se dibuja (NUCLEO_M de tools/calles-epoca-lib.mjs). */
export const MEDIA_CALZADA_M = 2
export const PASO_M = 1
/** Menos frente que esto es una esquina que roza la perpendicular, no una fachada ni una línea. */
export const FRENTE_MINIMO_M = 4
/** Lo que una falla registrada puede moverse sin contar como peor (redondeo). */
const HOLGURA_M = 0.1
/** Dos tramos siguen derecho si comparten extremo (a menos de esto, m) y giran menos que el ángulo. */
const JUNTA_M = 3
const GIRO_MAXIMO_RAD = Math.PI / 12

const redondear = (v) => Math.round(v * 10) / 10 + 0
const mediana = (vs) => { const o = [...vs].sort((a, b) => a - b); return o[Math.floor(o.length / 2)] }
const cajaDe = (ps) => [
  Math.min(...ps.map((p) => p[0])), Math.min(...ps.map((p) => p[1])),
  Math.max(...ps.map((p) => p[0])), Math.max(...ps.map((p) => p[1])),
]
const seTocan = (a, b, m) => a[0] <= b[2] + m && b[0] <= a[2] + m && a[1] <= b[3] + m && b[1] <= a[3] + m

/** Las perpendiculares del eje: [{x, y, nx, ny}], en metros, con la normal a la izquierda del avance. */
function perpendiculares(puntos) {
  return puntos.slice(1).flatMap(([bx, by], k) => {
    const [ax, ay] = puntos[k]
    const largo = Math.hypot(bx - ax, by - ay)
    if (!(largo > 0)) return []
    const [ux, uy] = [(bx - ax) / largo, (by - ay) / largo]
    return Array.from({ length: Math.floor(largo / PASO_M) }, (_, i) => {
      const s = (i + 0.5) * PASO_M
      return { x: ax + ux * s, y: ay + uy * s, nx: -uy, ny: ux }
    })
  })
}

/** Lo más cerca (con signo, hacia `lado`) que la perpendicular corta el polígono, o null si no lo corta al alcance. */
function primerCorte({ x, y, nx, ny }, lado, poligono) {
  const [dx, dy] = [nx * lado, ny * lado]
  let cerca = Infinity
  for (let i = 0; i < poligono.length; i++) {
    const [ax, ay] = poligono[i]
    const [bx, by] = poligono[(i + 1) % poligono.length]
    // a cada lado de la recta: el producto cruzado con la dirección cambia de signo
    const ca = (ax - x) * dy - (ay - y) * dx
    const cb = (bx - x) * dy - (by - y) * dx
    if (ca > 0 === cb > 0) continue
    const t = ca / (ca - cb)
    cerca = Math.min(cerca, (ax + (bx - ax) * t - x) * dx + (ay + (by - ay) * t - y) * dy)
  }
  return Math.abs(cerca) <= ALCANCE_M ? cerca : null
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

/** La distancia de la primera casa en cada perpendicular: [{techo, m} | null]. */
const primerasCasas = (rayos, lado, casas) => rayos.map((r) => casas.reduce((mejor, { techo, puntos }) => {
  const m = primerCorte(r, lado, puntos)
  return m !== null && m > -MEDIA_CALZADA_M && (!mejor || m < mejor.m) ? { techo, m } : mejor
}, null))

/**
 * Los frentes de un hito: [{tramo, frenteM, hitoM, lineaM, saleM, delante: [{techo, frenteM}]}], uno por calle a la que
 * da. `hitoM` es lo más cerca que llega al eje (negativo si lo cruza); `saleM`, cuánto pasa de la línea (negativo si se
 * hunde), null sin vecinas. Entradas en píxeles del plano: `poligonos` del hito, `triangulos` de techo de la época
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
    const delHito = rayos.map((r) => planta.reduce((mejor, p) => {
      const m = primerCorte(r, lado, p)
      return m !== null && (mejor === null || m < mejor) ? m : mejor
    }, null))
    const suyos = delHito.filter((m) => m !== null)
    if (suyos.length * PASO_M < FRENTE_MINIMO_M) return []

    const casas = primerasCasas(rayos, lado, cercaDe(eje.puntos))
    const lineaDe = (ms) => (ms.length * PASO_M >= FRENTE_MINIMO_M ? mediana(ms) : null)
    const linea = lineaDe(casas.filter((c, i) => c && delHito[i] === null).map((c) => c.m))
      ?? lineaDe(continuaciones(eje, ejesM, lado).flatMap((s) => primerasCasas(perpendiculares(s.puntos), s.lado, cercaDe(s.puntos)))
        .filter(Boolean).map((c) => c.m))
    const delante = casas.reduce((por, c, i) => (c && delHito[i] !== null && c.m < delHito[i] ? por.set(c.techo, (por.get(c.techo) ?? 0) + PASO_M) : por), new Map())
    const hitoM = Math.min(...suyos)
    return [{
      tramo: eje.tramo, frenteM: suyos.length * PASO_M, hitoM: redondear(hitoM),
      lineaM: linea === null ? null : redondear(linea), saleM: linea === null ? null : redondear(linea - hitoM),
      delante: [...delante].map(([techo, frenteM]) => ({ techo, frenteM })).sort((p, q) => q.frenteM - p.frenteM || p.techo - q.techo),
    }]
  })
}

/** Las fallas de un frente: «sale», «hundido», «calzada» (entra en el núcleo de la calle) y «casa delante». */
export const clasificar = ({ hitoM, saleM, delante }) => [
  ...(saleM !== null && saleM > TOLERANCIA_M ? ['sale'] : []),
  ...(saleM !== null && saleM < -TOLERANCIA_M ? ['hundido'] : []),
  ...(hitoM < MEDIA_CALZADA_M ? ['calzada'] : []),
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
export const entradaDeRegistro = (f) => ({ clave: claveDe(f), fallas: f.fallas, saleM: f.saleM, hitoM: f.hitoM, delanteM: metrosTapados(f) })

/**
 * Las filas (frentesDeHito con hito, año y fallas) contra el registro de lo que ya fallaba (entradaDeRegistro):
 * `nuevas`, las que no están o empeoraron; `resueltas`, las claves registradas que ya no fallan y hay que sacar.
 * `hitoM` solo cuenta si el frente ya entra en la calzada: fuera de ella manda la línea de las vecinas.
 */
export function compararConRegistro(filas, registro) {
  const porClave = new Map(registro.map((r) => [r.clave, r]))
  const conFalla = filas.filter((f) => f.fallas.length)
  const cubierta = (f) => {
    const r = porClave.get(claveDe(f))
    return r && f.fallas.every((x) => r.fallas.includes(x))
      && Math.abs(f.saleM ?? 0) <= Math.abs(r.saleM ?? 0) + HOLGURA_M
      && (!f.fallas.includes('calzada') || f.hitoM >= r.hitoM - HOLGURA_M)
      && metrosTapados(f) <= r.delanteM + HOLGURA_M
  }
  const vivas = new Set(conFalla.map(claveDe))
  return { nuevas: conFalla.filter((f) => !cubierta(f)), resueltas: registro.map((r) => r.clave).filter((c) => !vivas.has(c)) }
}
