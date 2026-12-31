import { conversar } from './charla.js'
import { prepararAsiento, reservar, sentarse } from './asiento.js'
import { evitarCruces } from './vecinos.js'
import { anclajesDeBanco } from '../../hitos/datos/plaza-bolivar.js'

// Los accesos salen del paseo a más de 2,5 m de su eje y terminan a 75 cm
// del banco. La franja se mantiene dentro del damero, fuera de las jardineras,
// las vías del perímetro y el pedestal. Todo se expresa en el marco de la plaza.
export function destinos(epoca) {
  if (epoca !== 4) return []
  return anclajesDeBanco(epoca).filter((_, i) => i % 3 === 1).map(plaza => {
    const [x, , z] = plaza.acceso
    const giro = plaza.giro - Math.PI
    const largo = 1.85
    const u = x - largo * Math.sin(giro), v = z - largo * Math.cos(giro)
    const dx = Math.abs(u) > 10 ? Math.sign(u) * (33 - Math.abs(u)) : 0
    const dz = Math.abs(v) > 10 ? Math.sign(v) * (33 - Math.abs(v)) : 0
    const entrada = { x: u + dx, z: v + dz, largo: Math.hypot(dx, dz), giro: Math.atan2(-dx, -dz) }
    return { x: u, z: v, largo, giro, plaza, entrada }
  })
}

export function transitable(ruta, paso, mundo) {
  if (!paso) return false
  if (paso.id !== undefined && ruta.rejilla === paso.id) return ruta.libre
  ruta.rejilla = paso.id
  const n = Math.max(1, Math.ceil(ruta.largo / .08))
  const dx = Math.sin(ruta.giro) * ruta.largo
  const dz = Math.cos(ruta.giro) * ruta.largo
  if (ruta.entrada && !transitable(ruta.entrada, paso, mundo)) return ruta.libre = false
  ruta.libre = true
  for (let i = 0; i <= n; i++) {
    const [x, z] = mundo(ruta.x + i * dx / n, ruta.z + i * dz / n)
    if (!paso.libre(x, z)) {
      ruta.libre = false
      break
    }
  }
  return ruta.libre
}

// Primero se orienta el pie interior y luego se recoge el exterior.
// Los dos apoyos se calculan antes de deshacer el giro del cuerpo.
function pivotar(lado, t, angulo, curva) {
  const u = Math.max(0, Math.min(1, t * 2 - Number(lado * curva < 0)))
  const f = u * u * (3 - 2 * u)
  const giro = curva * f - angulo
  const c = Math.cos(giro), s = Math.sin(giro)
  return { x: lado * .09 * c + .055 * s, z: .055 * c - lado * .09 * s,
    alza: .078 * Math.sin(Math.PI * f), giro }
}

// Dos tramos de ida y sus inversos. El reloj es absoluto para poder repetir
// una captura en cualquier orden, sin avanzar el resto de la simulación.
function prepararRuta(a) {
  const { entrada, giro, k } = a
  const velocidad = 1.08 + .07 * (k % 5)
  const delta = giro - entrada.giro
  const curva = Math.atan2(Math.sin(delta), Math.cos(delta))
  const inverso = r => ({ ...r, x: r.x + r.largo * Math.sin(r.giro),
    z: r.z + r.largo * Math.cos(r.giro), giro: r.giro + Math.PI })
  const tramos = [entrada, a, inverso(a), inverso(entrada)].map((r, i) => ({
    x: r.x, z: r.z, k, largo: r.largo, giro: r.giro,
    pivotar: i % 2 ? undefined : pivotar,
    viraje: [curva, Math.PI, -curva, Math.PI][i],
    segundos: r.largo / velocidad + 2.5,
  }))
  const visita = prepararAsiento(a, tramos[2])
  visita.ida.entrada = entrada
  const periodo = tramos[0].segundos + visita.total + tramos[3].segundos
  const inicio = tramos[0].segundos - (k * 3.73 + 8) % (tramos[1].segundos * 2)
  return { tramos, periodo, inicio, visita }
}

function relojDeVisita(a, t) {
  const { inicio, periodo, tramos } = a.ruta
  return (t + inicio) % periodo - tramos[0].segundos
}

function visitar(a, t, caminar) {
  const { visita, tramos } = a.ruta
  const u = relojDeVisita(a, t)
  if (u < 0) return caminar(tramos[0], t, u + tramos[0].segundos)
  if (u < visita.total) return sentarse(a, u, caminar, t)
  return caminar(tramos[3], t, u - visita.total)
}

// Un caminante de cada paseo cardinal puede desviarse. Conserva su identidad.
// No se agrega población a la plaza ni se cambia el trayecto de referencia (k=0).
const paseos = new Map([[1, [1, 5]], [2, [4, 6]], [6, [3, 7]], [9, [0, 2]]])
export function crearPaseo(epoca, base, mundo, semilla = 1101, visibles = []) {
  function pose(a, t, caminar) {
    return a.ruta ? visitar(a, t, caminar) : conversar(a, caminar(a,t), t, semilla)
  }
  const presentes = new Set(visibles.map(v => v.a))
  const rutas = destinos(epoca)
  const candidatas = base.map(a => {
    const par = paseos.get(a.k)
    if (!par || a.estacion !== false || !rutas.length) return a
    const indice = par[(semilla ^ (a.k >>> 1)) & 1]
    const visitante = { ...a, ...rutas[indice], tiempo: undefined, pose: undefined }
    visitante.ruta = prepararRuta(visitante)
    return visitante
  })
  let anterior, lista
  function validar(paso, reanudar) {
    if (!paso || !rutas.length) return base
    // El módulo puede llegar cuando ya hay actores en pantalla. Terminar
    // su trayecto simple hasta que dejen de verse antes de cambiarlo.
    for (const a of presentes) if (!reanudar && !visibles.some(v => v.a === a)) {
      presentes.delete(a)
      anterior = undefined
    }
    if (lista && anterior === paso.id && anterior !== undefined) return lista
    anterior = paso.id
    const nuevas = []
    for (const [i, a] of candidatas.entries()) {
      if (presentes.has(base[i])) nuevas.push(base[i])
      else if (!a.plaza || transitable(a.ruta.visita.ida, paso, mundo)) nuevas.push(a)
      // Al aparecer un obstáculo, retirar el ramal completo. Nunca saltar
      // al otro lado de una barrera en mitad de una visita.
      else if (!lista || lista.includes(base[i])) nuevas.push(base[i])
    }
    lista = nuevas
    return lista
  }
  const reservas = new Map()
  const visitas = []
  function recorridos(paso, t = 0, reanudar = false) {
    const validos = validar(paso, reanudar)
    visitas.length = 0
    for (const a of validos) if (a.ruta) {
      const u = relojDeVisita(a, t)
      if (u >= 0 && u < a.ruta.visita.total) visitas.push(a)
    }
    reservar(reservas, visitas)
    if (reservas.size === visitas.length) return validos
    return validos.filter(a => !visitas.includes(a) || reservas.get(a.plaza.id) === a)
  }
  function liberar() {
    reservas.clear()
    visitas.length = 0
  }
  return { recorridos, pose, evitarCruces, reservas, liberar }
}
