/**
 * El movimiento de los tranvías (#735): con una ruta de src/tranvias-mov/rutas.js y el tiempo, dónde va cada
 * vehículo (el tiro de caballos y el coche, o solo el coche eléctrico), hacia dónde mira y si se ve. Lógica pura,
 * sin three.js. Ciclo: espera en el arranque → ida → extremo → vuelta. Todo es ilustrativo: no hay fuente de
 * horarios ni velocidades (#735). Más lento que los trenes; en 1889, al paso de un animal.
 *
 * No entra en el JS de entrada (tests/unit/tranvias-mov-movimiento.test.js).
 */
import { METRO } from '../hitos/datos/marco.js'
import { traccionDe } from './servicio.js'
import { ENTRE_CENTROS_M, LARGO_M, LARGO_TIRO_M } from './modelo/datos-1889.js'

const congelar = (v) => (Array.isArray(v) ? Object.freeze(v.map(congelar)) : v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

/**
 * Velocidades de crucero (km/h), ilustrativas. Animal: el paso de un caballo, que es como anda el modelo. Eléctrico: más lento que el
 * tren de vapor de vía angosta del sitio (20–30 km/h).
 */
export const VELOCIDADES = congelar({
  nota: 'Velocidades ilustrativas, sin fuente: plausibles para un coche de tranvía urbano de 1880–1940.',
  animal: { llanoKmh: 6 },
  electrico: { llanoKmh: 15 },
})

/**
 * Composición por tracción. El tiro (dos caballos a la par) va delante del coche en 1889; el eléctrico es un solo
 * coche. Largos estimados (docs/tranvia-modelo.md). `holguraM`: lo que hay entre un vehículo y el siguiente.
 */
export const TRANVIAS = congelar({
  nota: 'Composición ilustrativa, con largos estimados de fotos: el de 1889 sigue una postal de un coche Stephenson del Tranvía Bolívar y el eléctrico, la foto de fábrica del n.º 35 (docs/tranvia-modelo.md).',
  animal: { holguraM: ENTRE_CENTROS_M - (LARGO_TIRO_M + LARGO_M) / 2, vehiculos: [{ tipo: 'tiro', largoM: LARGO_TIRO_M }, { tipo: 'coche', largoM: LARGO_M }] },
  electrico: { holguraM: 0, vehiculos: [{ tipo: 'coche', largoM: 8 }] },
})

export const MARCHA = congelar({
  nota: 'Aceleración, frenado y esperas ilustrativos, sin fuente de horarios.',
  aceleracion: 0.15,
  frenado: 0.25,
  esperaEstacionS: 25,
  esperaExtremoS: 15,
  fundidoS: 2.5,
  fundidoBordeM: 40,
})

const PASO_M = 1
const PASO_CADENA_M = 0.5
const UMBRAL_OPACIDAD = 1e-4

const suave = (x) => {
  const t = Math.min(1, Math.max(0, x))
  const v = t * t * (3 - 2 * t)
  return v < UMBRAL_OPACIDAD ? 0 : v > 1 - UMBRAL_OPACIDAD ? 1 : v
}

const composicionDe = (año) => TRANVIAS[traccionDe(año)]

const abscisasDe = (puntos) => puntos.reduce((acc, p, i) => (i === 0 ? [0]
  : [...acc, acc[i - 1] + Math.hypot(p[0] - puntos[i - 1][0], p[1] - puntos[i - 1][1]) * METRO]), [])

function ladoDe(abscisas, s) {
  let [lo, hi] = [0, abscisas.length - 2]
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1
    if (abscisas[m] <= s) lo = m
    else hi = m - 1
  }
  return lo
}

export function puntoEn(plan, s) {
  const { abscisas, ruta: { puntos } } = plan
  const t = Math.min(plan.largoM, Math.max(0, s))
  const i = ladoDe(abscisas, t)
  const [a, b] = [puntos[i], puntos[i + 1]]
  const f = (t - abscisas[i]) / (abscisas[i + 1] - abscisas[i])
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, s: t }
}

const distanciaM = (p, q) => Math.hypot(p.x - q.x, p.y - q.y) * METRO

function enganchar(plan, s0, d, sentido) {
  const p0 = puntoEn(plan, s0)
  const limite = sentido > 0 ? plan.largoM : 0
  let previo = s0
  for (let s = s0 + sentido * PASO_CADENA_M; sentido > 0 ? s < limite : s > limite; s += sentido * PASO_CADENA_M) {
    if (distanciaM(p0, puntoEn(plan, s)) >= d) return biseccion(plan, p0, d, previo, s)
    previo = s
  }
  return distanciaM(p0, puntoEn(plan, limite)) >= d ? biseccion(plan, p0, d, previo, limite) : limite
}

function biseccion(plan, p0, d, cerca, lejos) {
  let [a, b] = [cerca, lejos]
  for (let k = 0; k < 40; k++) {
    const m = (a + b) / 2
    if (distanciaM(p0, puntoEn(plan, m)) < d) a = m
    else b = m
  }
  return (a + b) / 2
}

const enganches = (vehiculos, holgura) => vehiculos.slice(1).map((v, k) => (vehiculos[k].largoM + v.largoM) / 2 + holgura)
const cadena = (plan, s0, sentido) => plan.enganches.reduce((acc, d) => [...acc, enganchar(plan, acc.at(-1), d, sentido)], [s0])

const cabe = (plan, s0, sentido) => {
  const ss = cadena(plan, s0, sentido)
  return ss.slice(1).every((s, k) => distanciaM(puntoEn(plan, ss[k]), puntoEn(plan, s)) >= plan.enganches[k] - 1e-6)
}

/**
 * Por dónde va la cabeza al salir de una punta. El coche se queda donde llegó y el tiro pasa al otro lado, como se hacía
 * al final de la línea: la cabeza queda un enganche más allá del último vehículo.
 */
function salida(plan, punta) {
  const sentido = punta === 0 ? 1 : -1
  const otra = plan.largoM - punta
  const llegada = cadena(plan, punta, sentido)
  const primera = [...plan.enganches].reverse().reduce((s, d) => enganchar(plan, s, d, sentido), llegada.at(-1))
  for (let s = primera; (otra - s) * sentido > 0; s += sentido * 0.01) {
    if (cabe(plan, s, -sentido)) return s
  }
  throw new Error(`movimiento: el tranvía no cabe en la ruta ${plan.ruta.id}`)
}

function marcha(vmax, desde, hasta) {
  const largo = Math.abs(hasta - desde)
  const sentido = Math.sign(hasta - desde)
  const n = Math.max(2, Math.ceil(largo / PASO_M))
  const ds = largo / n
  const ss = Array.from({ length: n + 1 }, (_, k) => desde + sentido * ds * k)
  const lim = ss.map(() => vmax)
  const v = lim.map(() => 0)
  for (let k = 1; k < n; k++) v[k] = Math.min(lim[k], Math.sqrt(v[k - 1] ** 2 + 2 * MARCHA.aceleracion * ds))
  for (let k = n - 1; k > 0; k--) v[k] = Math.min(v[k], Math.sqrt(v[k + 1] ** 2 + 2 * MARCHA.frenado * ds))
  // sin copiar el arreglo en cada metro: con rutas de kilómetros, eso sumaba ~110 ms al cambiar a 1911
  const ts = [0]
  for (let k = 1; k <= n; k++) ts.push(ts[k - 1] + (2 * ds) / (v[k - 1] + v[k]))
  return { ss, vs: v, ts }
}

export function planDeViaje(ruta) {
  const comp = composicionDe(ruta.año)
  if (!comp) throw new Error(`movimiento: no hay composición para el año ${ruta.año}`)
  const abscisas = abscisasDe(ruta.puntos)
  const base = { ruta, abscisas, largoM: abscisas.at(-1), enganches: enganches(comp.vehiculos, comp.holguraM), traccion: traccionDe(ruta.año) }
  const largoVeh = base.enganches.reduce((a, b) => a + b, 0)
  if (base.largoM < Math.max(largoVeh * 2, 40)) {
    throw new Error(`movimiento: la ruta ${ruta.id} es demasiado corta (${base.largoM} m)`)
  }
  const salidaIda = salida(base, 0)
  const salidaVuelta = salida(base, base.largoM)
  const vmax = VELOCIDADES[base.traccion].llanoKmh / 3.6
  const fases = []
  let t = 0
  const agregar = (fase) => {
    fases.push({ ...fase, t0: t, t1: t + fase.duracion })
    t += fase.duracion
  }
  agregar({ fase: 'estacion', duracion: MARCHA.esperaEstacionS, velocidad: 0, sentido: 0, sAntes: 0, sDespues: salidaIda })
  for (const [sentido, desde, hasta] of [[1, salidaIda, base.largoM], [-1, salidaVuelta, 0]]) {
    const m = marcha(vmax, desde, hasta)
    agregar({ fase: sentido > 0 ? 'ida' : 'vuelta', duracion: m.ts.at(-1), sentido, ...m })
    if (sentido > 0) {
      agregar({ fase: 'extremo', duracion: MARCHA.esperaExtremoS, velocidad: 0, sentido: 0, sAntes: base.largoM, sDespues: salidaVuelta })
    }
  }
  const plan = { ...base, fases, periodo: t, borde: ruta.fin?.tipo === 'borde', vehiculos: comp.vehiculos }
  return congelar({ ...plan, tQuieto: tiempoQuieto(plan) })
}

function enMarcha(f, dt) {
  const { ts, ss, vs } = f
  let [lo, hi] = [0, ts.length - 1]
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1
    if (ts[m] <= dt) lo = m
    else hi = m
  }
  const lapso = ts[hi] - ts[lo]
  const tau = Math.min(lapso, Math.max(0, dt - ts[lo]))
  const [v0, v1] = [vs[lo], vs[hi]]
  const velocidad = v0 + ((v1 - v0) * tau) / lapso
  const avance = v0 * tau + ((v1 - v0) * tau * tau) / (2 * lapso)
  return { s: ss[lo] + Math.sign(ss[hi] - ss[lo]) * avance, velocidad }
}

const faseEn = (fases, t) => fases.find((f) => t < f.t1) ?? fases.at(-1)

function cabeza(f, t) {
  const dt = t - f.t0
  if (f.fase === 'ida' || f.fase === 'vuelta') return { ...enMarcha(f, dt), sentido: f.sentido, maniobra: 1 }
  const antes = dt < f.duracion / 2
  const sentidoAntes = f.fase === 'estacion' ? -1 : 1
  const maniobra = suave(Math.abs(dt - f.duracion / 2) / MARCHA.fundidoS)
  return { s: antes ? f.sAntes : f.sDespues, velocidad: 0, sentido: antes ? sentidoAntes : -sentidoAntes, maniobra }
}

function rumbo(plan, s, largo, sentido) {
  const [a, b] = [puntoEn(plan, s - (sentido * largo) / 2), puntoEn(plan, s + (sentido * largo) / 2)]
  return Math.atan2(b.y - a.y, b.x - a.x)
}

export function estadoEn(plan, t) {
  const tc = ((t % plan.periodo) + plan.periodo) % plan.periodo
  const f = faseEn(plan.fases, tc)
  const c = cabeza(f, tc)
  const ss = cadena(plan, c.s, -c.sentido)
  const delante = Math.max(...ss)
  const borde = plan.borde ? suave((plan.largoM - delante) / MARCHA.fundidoBordeM) : 1
  const opacidad = Math.min(borde, c.maniobra)
  return congelar({
    t,
    fase: f.fase,
    sentido: c.sentido,
    velocidad: c.velocidad,
    vehiculos: ss.map((s, k) => ({
      tipo: plan.vehiculos[k].tipo,
      indice: k,
      s,
      ...(({ x, y }) => ({ x, y }))(puntoEn(plan, s)),
      rumbo: rumbo(plan, s, plan.vehiculos[k].largoM, c.sentido),
      visible: true,
      opacidad,
      borde,
      maniobra: c.maniobra,
    })),
  })
}

function tiempoQuieto(plan) {
  const ida = plan.fases.filter((f) => f.fase === 'ida')
  const [t0, t1] = [ida[0].t0, ida.at(-1).t1]
  for (let t = Math.ceil(t0); t < t1; t += 1) {
    const e = estadoEn(plan, t)
    if (e.vehiculos[0].s >= plan.largoM * 0.3 && e.velocidad > 0 && e.vehiculos.every((v) => v.opacidad === 1)) {
      return t
    }
  }
  return t0
}

export const estadoQuieto = (plan) => estadoEn(plan, plan.tQuieto)

export { traccionDe, composicionDe }
