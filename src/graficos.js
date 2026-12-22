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
