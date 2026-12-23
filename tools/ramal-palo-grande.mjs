// Calle medida en el DCN. Reserva del generador, sin añadir una planta al visor
// ni retirar la manzana completa. La vía de 1911 tiene otro calce.
import { contornoDeEje } from '../src/hitos/datos/caminos-1889.js'
import { ejesDCN } from '../src/hitos/datos/tranvias-dcn.js'
import { NUCLEO_DE_CALZADA_M } from './solar-hitos.mjs'
import { sinArbolesBajoTechos, cortarArbolesBajoTechos } from './manzanas-arboles-lib.mjs'

export function reservasDeRamal(epoca) {
  if (epoca !== 5 && epoca !== 6) return []
  const eje = ejesDCN.paloGrande
  // Incluir en la calle ambos cruces, para que el peatón no choque con el
  // cierre plano de la reserva al entrar o salir de la última sección.
  const prolongar = ([x,y], [u,v]) => {
    const k = NUCLEO_DE_CALZADA_M / Math.hypot(x-u,y-v) // medio ancho a 0,5 m/px
    return [x + k*(x-u), y + k*(y-v)]
  }
  const completo = [prolongar(eje[0], eje[1]), ...eje, prolongar(eje.at(-1), eje.at(-2))]
  return [{ nace: 5, muere: 0, planta: [contornoDeEje(completo, NUCLEO_DE_CALZADA_M / 2)] }]
}

// arbolesParaManzanas añade al final los árboles propios, también los de
// patios heredados. Hay que filtrar el binario y el informe que hereda 1946.
export function despejarArbolado(manzanas, arboles, epoca, reservas = reservasDeRamal(epoca)) {
  const via = reservas.flatMap(r => r.planta)
  return {
    manzanas: sinArbolesBajoTechos(manzanas, via),
    arboles: cortarArbolesBajoTechos(arboles, via, epoca),
  }
}
