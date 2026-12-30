import { isDeepStrictEqual } from 'node:util'
import { EPOCAS } from './capturas-referencia-lib.mjs'

export const semilla = 1101
export const formatos = {
  escritorio: { ancho: 1280, alto: 720, perfil: 'completo' },
  movil: { ancho: 390, alto: 844, perfil: 'liviano' },
}

// Metros respecto de la plaza. Las cámaras y los segundos son datos de control:
// no se recalculan a partir del código de marcha que queremos contrastar.
export function planEscala({ inverso = false } = {}) {
  const tomas = []
  function agregar(id, año, vista, extra = {}) {
    tomas.push({ id, lugar: id, año, epoca: EPOCAS.find(e => e.año === año).indice,
      camara: vista.dist ? 'orbital' : 'a-pie', vista, modo: 'color', t: 0, ...extra })
  }
  agregar('mercado-frontal', 1772, { x: -4, z: 15, yaw: -.17 })
  agregar('torre-oblicua', 1772, { x: 51.866, z: -36.866, yaw: -.96185 })
  agregar('pendiente', 1889, { x: 106.34, z: -170.56, yaw: -1.77421 })
  agregar('estacion-frontal', 1911, { x: -998, z: -138, yaw: -.17, dist: 40, pitch: .32 })
  agregar('plaza-contraluz', 1911, { x: -9, z: 28, dist: 40, yaw: Math.atan2(-1.38, -.72), pitch: .32 })
  agregar('plaza-rasante', 1911, { x: -9, z: 37, yaw: 0 })
  // El actor 0 llega al final de 24 m a 1,08 m/s con ocho segundos de adelanto.
  const parada = 24 / 1.08 - 8
  for (const [etapa, dt] of [['paso', -1], ['frenada', -.15], ['parada', 0], ['giro', 2], ['arranque', 3.1]]) {
    agregar('marcha-' + etapa, 1911, { x: -6.6, z: 35.8, yaw: .56 },
      { lugar: 'plaza', actor: 0, etapa, t: parada + dt })
  }
  for (const [i, dist] of [95, 65, 40, 65, 95].entries()) {
    agregar('distancia-' + i, 1911, { x: -9.5, z: 31, dist, yaw: .2, pitch: .56 },
      { lugar: 'acercamiento', t: parada })
  }
  agregar('valle', 1946, { x: 0, z: 0, dist: 2500, yaw: 0, pitch: 1 })
  return inverso ? tomas.reverse() : tomas
}

export function validarToma(toma, estado) {
  if (estado.epoca !== toma.epoca || estado.pendientes !== false) throw new Error('Escena incompleta ' + toma.id)
  if (toma.vista.dist && toma.vista.dist < 40) throw new Error('El mapa limita la distancia a 40 m')
  if (toma.actor != null && !estado.actores.some(a =>
    a.id === toma.actor && a.lugar === toma.lugar && a.tipo === 'persona')) {
    throw new Error('Falta el peatón de ' + toma.id)
  }
}

// Comparar los datos del modelo sin tolerancia. El ráster se evalúa aparte.
export function compararEscala(a, b) {
  const diferencias = []
  const guion = planEscala()
  if ([a,b].some(lista => lista.length !== guion.length)) diferencias.push('cantidad de tomas')
  for (const toma of guion) {
    const pares = [a,b].map(lista => lista.filter(t => t.id === toma.id))
    if (pares.some(lista => lista.length !== 1)) {
      diferencias.push(toma.id + ' · ausente o repetida')
      continue
    }
    const [antes, despues] = pares.map(([t]) => t)
    for (const t of [antes, despues]) validarToma(toma, { ...t, epoca: t.epoca.indice })
    for (const campo of ['semilla', 't', 'modo', 'perfil', 'camara', 'vista', 'posicion', 'objetivo',
      'fov', 'resolucion', 'actores']) {
      if (!isDeepStrictEqual(antes[campo], despues[campo])) diferencias.push(toma.id + ' · ' + campo)
    }
  }
  return diferencias
}
