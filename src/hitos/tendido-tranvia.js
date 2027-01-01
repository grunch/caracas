import { barra, caja, TONO } from './piezas.js'

/** El hilo de contacto y la ménsula, en metros. Las alturas y los grosores son estimados: las postales no dan medida. */
export const HILO = Object.freeze({ alto: 5.4, grosor: 0.04, entreHilos: 0.7 })
const POSTE = Object.freeze({ alto: 7, grosor: 0.18, enterrado: 0.6 })
const BRAZO = Object.freeze({ grosor: 0.09, vuelo: 0.9 }) // lo que la ménsula pasa del eje de la vía

/**
 * Los apoyos de un eje ([[a, b]…] en metros), repartidos por su largo en vanos iguales de `vano` metros como máximo:
 * [{ punto, rumbo }], con el rumbo unitario del tramo en que cae cada uno.
 */
export function apoyosDeEje(eje, vano) {
  if (!(vano > 0)) throw new Error(`tendido del tranvía: el vano tiene que ser positivo (vino ${vano})`)
  const tramos = eje.slice(1)
    .map(([x, y], i) => ({ desde: eje[i], d: [x - eje[i][0], y - eje[i][1]] }))
    .map((t) => ({ ...t, largo: Math.hypot(...t.d) }))
    .filter((t) => t.largo > 0)
  const total = tramos.reduce((suma, t) => suma + t.largo, 0)
  if (!(total > 0)) throw new Error('tendido del tranvía: el eje está sin largo')
  const vanos = Math.ceil(total / vano)
  return Array.from({ length: vanos + 1 }, (_, i) => {
    let falta = (total * i) / vanos
    const k = tramos.findIndex((t, j) => falta <= t.largo || j === tramos.length - 1 || ((falta -= t.largo), false))
    const { desde, d, largo } = tramos[k]
    const rumbo = [d[0] / largo, d[1] / largo]
    return { punto: [desde[0] + rumbo[0] * falta, desde[1] + rumbo[1] * falta], rumbo }
  })
}

const cajaDeHierro = (p, ancho, alto, fondo) => caja(p, { ancho, alto, fondo, color: TONO.HIERRO, flota: true })

/** Un poste con su ménsula sobre la vía y el tirante que la sostiene. `lado`: 1, a la derecha del rumbo; -1, a la izquierda. */
function apoyo(p, { lado, separacion }) {
  const punta = -lado * BRAZO.vuelo
  cajaDeHierro(p.en(0, -POSTE.enterrado, lado * separacion), POSTE.grosor, POSTE.alto + POSTE.enterrado, POSTE.grosor)
  cajaDeHierro(p.en(0, HILO.alto + HILO.grosor, (lado * separacion + punta) / 2), BRAZO.grosor, BRAZO.grosor, separacion + BRAZO.vuelo)
  barra(p, [0, POSTE.alto - 0.3, lado * separacion], [0, HILO.alto + BRAZO.grosor, punta], { radio: 0.025, lados: 3 })
}

/**
 * Tendido de un tramo de vía: postes de un solo lado, ménsula con tirante y dos hilos, como en las postales que cita
 * src/hitos/datos/tendido-tranvia.js. Cada vano va sobre la recta entre el terreno de sus dos apoyos; con
 * `rasanteUnica`, todo el tramo va sobre la de sus extremos (el tablero de un puente).
 */
export function tendidoTranvia(p, { puntos, lado, separacion, vano, rasanteUnica = false }) {
  const apoyos = apoyosDeEje(puntos, vano)
  const entero = p.rasante(puntos[0], puntos.at(-1))
  for (let i = 1; i < apoyos.length; i++) {
    const [{ punto: a, rumbo }, { punto: b, rumbo: ultimo }] = [apoyos[i - 1], apoyos[i]]
    const base = rasanteUnica ? entero : p.rasante(a, b)
    const d = [b[0] - a[0], b[1] - a[1]]
    const medio = base.en((a[0] + b[0]) / 2, HILO.alto, (a[1] + b[1]) / 2, -Math.atan2(d[1], d[0]))
    for (const corrido of [-HILO.entreHilos / 2, HILO.entreHilos / 2]) {
      cajaDeHierro(medio.en(0, 0, corrido), Math.hypot(...d), HILO.grosor, HILO.grosor)
    }
    apoyo(base.en(a[0], 0, a[1], -Math.atan2(rumbo[1], rumbo[0])), { lado, separacion })
    if (i === apoyos.length - 1) apoyo(base.en(b[0], 0, b[1], -Math.atan2(ultimo[1], ultimo[0])), { lado, separacion })
  }
}
