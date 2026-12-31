/** La visita normal usa los acabados nuevos. Los comparadores conservan su punto de partida. */
export function elegirGraficos(params, minimo) {
  const visita = params.get('torre') !== '1' && params.get('laboratorio') !== '1'
  const experimental = params.has('graficos') ? params.get('graficos') === 'experimental' : visita
  const detalle = params.has('detallecasas') ? params.get('detallecasas') === '1' : visita && experimental
  return Object.freeze({
    modo: experimental ? 'experimental' : 'clasico',
    detalleColonial: !minimo && detalle,
  })
}

/** 0 mantiene el acabado previo, 1 reserva los motivos grandes y 2 añade el grano fino.
 * El laboratorio y el comparador miden sus propias capas sobre una base común. */
export function nivelSuperficies(params, { minimo, liviano }) {
  if (minimo || params.get('torre') === '1' || params.get('laboratorio') === '1') return 0
  if (elegirGraficos(params, minimo).modo !== 'experimental') return 0
  return liviano ? 1 : 2
}

const SIN_ZONA = Object.freeze(['capture', 'vitrina', 'quieto'])

/** ¿Lleva la visita el botón «Gráficos» y el detalle por zona (src/graficos/zona.js)? Las capturas y los comparadores
 * no, salvo que lo pidan con `?detalleZona=1`. `?detalleZona=0` lo apaga siempre. */
export function usaDetalleDeZona(params, modo = import.meta.env?.VITE_DETALLE) {
  if (modo === "apagado") return false
  if (params.has('detalleZona')) return params.get('detalleZona') !== '0'
  return !SIN_ZONA.some((p) => params.has(p)) && params.get('torre') !== '1' && params.get('laboratorio') !== '1'
}
